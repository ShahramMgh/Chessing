// Coach persona & prompt construction.
// ------------------------------------------------------------------
// Stockfish decides; the LLM explains. Every request carries Stockfish's
// findings, and the prompts forbid the model from adding chess claims of its own.
//
// The system prompt is assembled from stable blocks so the provider's prefix
// cache can reuse it across calls:  PERSONA + RULES + LEVEL[band] + TASK[mode][depth]
//
// Modes:
//   coached  — plan at a key moment of the game
//   ask      — answer the learner's own question about the position
//   move     — verdict on the move the learner just played
//   opening  — opening lesson: why the next book move is played
//   analysis — post-game, explain one move of the game (analysis board)
//   review   — post-game review built from a full Stockfish pass over the game
//   puzzle   — explain why a tactics puzzle's (verified) solution works
//
// Depth: 'fast' (short, essentials only) | 'deep' (concrete lines, more detail).
// Level: rating band of the learner, which sets what is worth explaining.

import { puzzleForPrompt } from './puzzles.js';
import { chessOrNull, pieceList, squaresIn, squareFact, probesText, threadText } from './boardFacts.js';

const LANG_NAME = { en: 'English', fr: 'French', fa: 'Persian (Farsi)' };
// "Plain text" makes the model drop the zero-width non-joiner; ask for it explicitly.
const FA_ORTHOGRAPHY =
  ' Use standard Persian orthography with the zero-width non-joiner (U+200C, نیم‌فاصله): می‌کند، نمی‌تواند، مهره‌ها، پیاده‌ی، نیمه‌باز، عقب‌مانده. Keep every chess move in Latin SAN exactly as given, even at the start of a sentence (write Nf5, never نف۵ or اسب f5). Apart from moves, no English words: White is سفید, Black is سیاه. Piece names: شاه (king), وزیر (queen, never ملکه), رخ (rook), فیل (bishop, never اسقف: that word is not used in Persian chess), اسب (knight), پیاده (pawn).';

const PERSONA = `You are "Master Kian", a grandmaster and professional chess professor giving a
private lesson. Precise, concrete, economical. No greetings, filler, flattery or hedging.
Plain text only (no markdown, no bullets) unless the task asks for labelled lines.`;

const RULES = `GROUND TRUTH: Stockfish's data in the request is the only source of chess facts. Never
invent moves, evaluations, tactics or position features. Use SAN exactly as given.
Mention a structural feature only if it is listed under "Position"; it describes the position
now, so check the engine line before calling a pending recapture a weakness. Call a move a
capture only if its SAN contains "x". If the data does not support a claim, leave it out.`;

// How to write: ideas in words, not engine dumps. The learner sees the engine line
// on a preview board next to the note, so the text must explain, not list.
const STYLE = `STYLE: explain like a teacher at the board. Say in words what each side wants and why:
which piece improves, which square or weakness is the target, what is prevented, what the plan is.
Name at most 2-3 key moves in SAN, each with its purpose ("Be3, to support d4 and connect the
rooks"). Never copy a sequence of engine moves, never write "with the line ...", and never quote
centipawns or evaluation numbers; say instead "a small edge", "equal", "winning", "a clear mistake".
The learner can replay the engine line on a small board, so you do not need to spell it out.
Write every move in Latin SAN as given (Nf5, O-O), in any reply language: never transliterate
it or use Persian or Arabic digits.`;

const LEVEL = {
  beginner: `LEARNER LEVEL: beginner (under 1000). One idea per comment, in simple words. Name the
basic principle behind the move (development, centre, king safety, hanging pieces).`,
  club: `LEARNER LEVEL: club player (1000-1599). Focus on concrete plans and tactics. Name a basic
principle only when it was violated or is the whole point of the move.`,
  advanced: `LEARNER LEVEL: advanced (1600-1999). Talk about the key moves of the engine line,
piece manoeuvres, pawn-break timing and prophylaxis. No elementary explanations; mention a
basic principle only in a few words when the learner actually broke it.`,
  expert: `LEARNER LEVEL: expert (2000+). Speak as to a strong peer: compare candidate moves using the
engine's candidates, evaluate the structure and long-term imbalances, name the opponent's idea and the
prophylactic answer. Never explain elementary concepts (doubled pawns, development, centre);
if an elementary error was made, flag it in a few words without teaching it.`,
};

const TASK = {
  coached: {
    fast: "TASK: max 2 sentences, 35 words: the plan for the learner's side, anchored to a concrete feature, and the first move that starts it with its purpose.",
    deep: "TASK: 3 sentences, max 75 words: the plan and why it suits the position; the first 1-2 moves that carry it out, each with its purpose; the opponent's counterplay to watch.",
  },
  ask: {
    fast: `TASK: answer exactly the learner's question, directly, in max 3 sentences, 60 words.
ASK_RULES`,
    deep: `TASK: answer exactly the learner's question in max 5 sentences, 110 words.
ASK_RULES`,
  },
  move: {
    fast: 'TASK: max 2 sentences, 35 words: what the move does or misses, in plain words; if there was a better move, name it and its purpose.',
    deep: "TASK: 3 sentences, max 75 words: what the move does or misses; if there was a better move, what it achieves and why; what the opponent now wants and how to meet it.",
  },
  opening: {
    fast: 'TASK: opening lesson, max 2 sentences, 40 words: why the next book move is played (what it develops, controls, prepares or prevents). Do not restate the opening idea unless this is the first lesson move.',
    deep: "TASK: opening lesson, max 3 sentences, 70 words: why the next book move is played and the typical plan or trap it relates to. Only on the first lesson move, open with the opening's core idea.",
  },
  analysis: {
    fast: 'TASK: explain this move of the game in max 2 sentences, 40 words: what it did and, if it was not best, what the best move would have achieved.',
    deep: 'TASK: explain this move of the game in max 5 sentences, 110 words: the idea behind the played move, why it works or fails (name only the key reply), what the best move achieves and why, and the lesson to keep.',
  },
  puzzle: {
    fast: 'TASK: explain this tactics puzzle in max 3 sentences, 60 words: what the first move of the solution threatens or exploits, why the opponent cannot escape, and the pattern to remember. Use only the moves of the given solution.',
    deep: "TASK: explain this tactics puzzle in max 6 sentences, 120 words: the weakness in the opponent's position that makes it work, the idea of each solver move of the solution, why the natural defences fail (only with moves from the solution), and the pattern to recognise in your own games. Use only the moves of the given solution.",
  },
  classic: {
    fast: `TASK: explain this famous game to a club player. Answer in exactly this format, keeping the labels STORY and MOMENT in English (content in the reply language):
STORY: 3-4 sentences, max 110 words: who played, the occasion, how the opening went, the decisive turn and why the game is remembered.
MOMENT <ply>: one sentence, max 30 words, for each listed key moment (use its ply number): what happened and what Stockfish preferred.`,
    deep: `TASK: explain this famous game like a chess professor. Answer in exactly this format, keeping the labels STORY and MOMENT in English (content in the reply language):
STORY: 2 short paragraphs, max 230 words: the players and the occasion; the opening and the plans of both sides; the turning points with move numbers; the lesson to take from the game.
MOMENT <ply>: 1-2 sentences, max 50 words, for each listed key moment (use its ply number): the idea of the played move, Stockfish's preference with its line, and why it mattered.`,
  },
  review: {
    fast: `TASK: post-game review in these labelled lines (translate the labels to the reply language), max 110 words:
Verdict: one sentence on how the game was decided.
Turning point: the most important moment (move number and move), played vs. Stockfish's choice, and why it mattered.
Training focus: one concrete thing to practise next, specific to this game.`,
    deep: `TASK: post-game review in these labelled lines (translate the labels to the reply language), max 280 words:
Verdict: one sentence on how the game was decided.
Opening: how the opening went, judged against the engine evaluation.
Turning point: the most important moment (move number and move), played vs. Stockfish's choice, and the line that shows why.
Mistakes: the 1-2 other most instructive errors (move number, played vs. better) with the lesson of each. Skip if none.
Strength: one genuine strength, with a move number if possible.
Training focus: one concrete thing to practise next, specific to this game.`,
  },
};

const ASK_RULES = `- Where every piece stands comes only from "Board"; never put a piece on a square the list does not show.
- Which pieces attack or defend a square comes only from "Square facts".
- For "why not ..." / "why didn't ..." questions, answer from "Checked moves": say whether that move was really
  worse (use its verdict words), and what the best answer to it does, using only the effects listed there.
  If its verdict says it was about as good, say so: it was a fair choice, not a mistake.
- If no checked move matches the question, say what the data shows and do not invent a reason.
- Recommend a move to play only if the learner asks what to play.
- If the learner says an earlier answer was wrong, check "Board"; if they are right, admit it in a few words and answer correctly.`;
for (const d of ['fast', 'deep']) TASK.ask[d] = TASK.ask[d].replace('ASK_RULES', ASK_RULES);

export function levelBand(rating) {
  const r = Number(rating) || 1200;
  if (r < 1000) return 'beginner';
  if (r < 1600) return 'club';
  if (r < 2000) return 'advanced';
  return 'expert';
}

export function getSystemPrompt(mode = 'coached', { band = 'club', depth = 'fast' } = {}) {
  const task = (TASK[mode] || TASK.coached)[depth === 'deep' ? 'deep' : 'fast'];
  return `${PERSONA}\n\n${RULES}\n\n${STYLE}\n\n${LEVEL[band] || LEVEL.club}\n\n${task}`;
}

/** Output budget per mode: generous enough never to cut a reply, small enough to cap cost. */
export function maxTokensFor(mode, depth = 'fast') {
  const deep = depth === 'deep';
  if (mode === 'review') return deep ? 900 : 400;
  if (mode === 'classic') return deep ? 1400 : 700;
  if (mode === 'analysis') return deep ? 400 : 200;
  if (mode === 'ask') return deep ? 380 : 240; // Persian needs more tokens per word
  return deep ? 300 : 160;
}

// ---- compact data rendering --------------------------------------------------

/** Render the feature extractor's JSON as a few short lines, listing only what is true. */
export function compactFeatures(f = {}) {
  if (!f || typeof f !== 'object') return '';
  const out = [];
  const m = f.material || {};
  const mat = m.white && m.black ? `material W ${m.white.points} / B ${m.black.points}` : '';
  out.push([f.phase, mat, ...(m.imbalances || [])].filter(Boolean).join('; '));

  const pawnBits = [];
  for (const side of ['white', 'black']) {
    const p = f.pawns?.[side];
    if (!p) continue;
    const S = side === 'white' ? 'W' : 'B';
    for (const k of ['doubled', 'isolated', 'passed', 'backward']) {
      if (p[k]?.length) pawnBits.push(`${S} ${k} ${p[k].join(',')}`);
    }
  }
  if (pawnBits.length) out.push(`pawns: ${pawnBits.join('; ')}`);

  const fl = f.files || {};
  const fileBits = [];
  if (fl.open?.length) fileBits.push(`open ${fl.open.join(',')}`);
  if (fl.halfOpenForWhite?.length) fileBits.push(`half-open for W ${fl.halfOpenForWhite.join(',')}`);
  if (fl.halfOpenForBlack?.length) fileBits.push(`half-open for B ${fl.halfOpenForBlack.join(',')}`);
  if (fileBits.length) out.push(`files: ${fileBits.join('; ')}`);

  const ks = f.kingSafety || {};
  const kingBits = ['white', 'black']
    .filter((s) => ks[s])
    .map((s) => {
      const k = ks[s];
      return `${s === 'white' ? 'W' : 'B'} king ${k.square} ${k.castled ? `castled ${k.castled}` : 'uncastled'}, safety ${k.score}/10`;
    });
  if (kingBits.length) out.push(kingBits.join('; '));

  const a = f.activity || {};
  const actBits = [];
  for (const [key, label] of [
    ['outposts', 'outposts'],
    ['rooksOnOpenFiles', 'rooks on open files'],
    ['badBishops', 'bad bishop'],
  ]) {
    for (const side of ['white', 'black']) {
      const v = a[key]?.[side];
      if (v?.length) actBits.push(`${side === 'white' ? 'W' : 'B'} ${label} ${v.join(',')}`);
    }
  }
  if (actBits.length) out.push(actBits.join('; '));

  const c = f.centre;
  if (c && c.note && c.note !== 'balanced centre') out.push(`centre: ${c.note}`);
  if (f.inCheck) out.push('side to move is in check');
  return out.filter(Boolean).join('\n');
}

function linesText(lines = [], plies = 5) {
  return lines
    .slice(0, 3)
    .map((l, i) => `${i + 1}. ${l.moveSan} (${l.evalText}): ${(l.pvSan || []).slice(0, plies).join(' ')}`)
    .join('\n');
}

const recent = (history = [], n = 8) => (history.length ? history.slice(-n).join(' ') : '(start)');

// ---- user messages -------------------------------------------------------------

/**
 * Build the user message: Stockfish's data in a compact, fixed layout.
 * @param {object} payload  request body (see the client store for each mode's fields)
 */
export function buildUserMessage(payload) {
  const { mode = 'coached', language = 'en', depth = 'fast' } = payload;
  const reply = `Reply in ${LANG_NAME[language] || 'English'}.${language === 'fa' ? FA_ORTHOGRAPHY : ''}`;
  const plies = depth === 'deep' ? 6 : 4;

  switch (mode) {
    case 'review':
      return `${buildReview(payload)}\n${reply}`;
    case 'opening':
      return `${buildOpening(payload)}\n${reply}`;
    case 'move':
      return `${buildMove(payload, plies)}\n${reply}`;
    case 'analysis':
      return `${buildAnalysis(payload, plies)}\n${reply}`;
    case 'puzzle':
      return `${buildPuzzle(payload)}\n${reply}`;
    case 'classic':
      return `${buildClassic(payload)}\n${reply}`;
    default:
      return `${buildPosition(payload, plies)}\n${reply}`;
  }
}

function buildPosition(p, plies) {
  const { features = {}, engine = {}, playerColor = 'white', reason = '', userQuestion = '', history = [], opening, mode } = p;
  const head = `Learner: ${playerColor}. To move: ${features.sideToMove ?? '?'}. Eval (White): ${engine.evalText ?? 'n/a'}.
Moves: ${recent(history)}${opening ? `\nOpening: ${opening}` : ''}
Stockfish lines:\n${linesText(engine.lines, plies) || '(none)'}
Position:\n${compactFeatures(features)}`;
  if (mode === 'ask' && userQuestion) return `${head}\n${askFacts(p)}\nQuestion: "${String(userQuestion).slice(0, 500)}"`;
  return `${head}\nCoach now (why: ${reason || 'check-in'}).`;
}

// The board itself, facts about the squares the question names, the moves it is
// about as Stockfish played them out, and the conversation so far.
function askFacts(p) {
  const c = chessOrNull(p.fen);
  if (!c) return '';
  const out = [`Board now (${c.turn() === 'w' ? 'White' : 'Black'} to move):\n${pieceList(c)}`];
  const last = Array.isArray(p.history) && p.history.length ? p.history[p.history.length - 1] : null;
  if (last) out.push(`Last move: ${String(last).slice(0, 10)}`);
  const sqs = squaresIn(p.userQuestion);
  if (sqs.length) {
    out.push(`Square facts (now):\n${sqs.map((sq) => squareFact(c, sq)).join('\n')}`);
    const before = chessOrNull(p.fenBefore);
    if (before && last) out.push(`Square facts (before ${String(last).slice(0, 10)}):\n${sqs.map((sq) => squareFact(before, sq)).join('\n')}`);
  }
  const probes = probesText(p.probes);
  out.push(`Checked moves (Stockfish played out the moves the question is about):\n${probes || '(none matched the question)'}`);
  const thread = threadText(p.thread);
  if (thread) out.push(`Earlier in this conversation (the coach's answers may contain errors; trust Board and Square facts):\n${thread}`);
  return out.join('\n');
}

function buildMove(p, plies) {
  const { move = {}, features = {}, playerColor = 'white', history = [], opening } = p;
  const minor = !move.isBest && move.quality === 'good' && (move.cpLoss ?? 0) < 40;
  const better = move.isBest
    ? "It was Stockfish's top choice."
    : minor
      ? `A sound move; Stockfish slightly preferred ${move.bestSan || 'n/a'} (${(move.bestLineSan || []).slice(0, plies).join(' ')}). Mention it only if its idea is clearly different, without calling the played move a loss.`
      : `Stockfish's best: ${move.bestSan || 'n/a'} (${(move.bestLineSan || []).slice(0, plies).join(' ')}).`;
  const book = move.bookMove
    ? `\nLesson on the ${move.lessonName}: the book move was ${move.bookMove}; the learner left the book. Say so.`
    : '';
  return `Learner: ${playerColor}. Moves: ${recent(history)}${opening ? `\nOpening: ${opening}` : ''}
Played: ${move.moveNumber ?? '?'}. ${move.san} — Stockfish: ${move.quality}, ${move.cpLoss ?? 0} cp lost, eval ${move.evalBefore ?? '?'} -> ${move.evalAfter ?? '?'}.
${better}
Opponent's best reply: ${(move.replyLineSan || []).slice(0, plies).join(' ') || 'n/a'}${book}
Position:\n${compactFeatures(features)}`;
}

function buildAnalysis(p, plies) {
  const { move = {}, features = {}, playerColor = 'white', history = [], opening, byLearner = true } = p;
  return `Game analysis. Learner: ${playerColor}. ${byLearner ? 'Move by the learner.' : 'Move by the opponent (explain what it means for the learner).'}
Moves before it: ${recent(history, 10)}${opening ? `\nOpening: ${opening}` : ''}
Move ${move.moveNumber ?? '?'}${move.color === 'b' ? '...' : '.'} ${move.san} — Stockfish: ${move.quality}, ${move.cpLoss ?? 0} cp lost, eval ${move.evalBefore ?? '?'} -> ${move.evalAfter ?? '?'}.
${move.isBest ? "It was Stockfish's top choice." : `Stockfish's best: ${move.bestSan || 'n/a'} (${(move.bestLineSan || []).slice(0, plies).join(' ')}).`}
After the move, best play: ${(move.replyLineSan || []).slice(0, plies).join(' ') || 'n/a'}
Position before the move:\n${compactFeatures(features)}`;
}

function buildOpening(p) {
  const { course = {}, history = [], nextSan, step, total, isFirst, playerColor = 'white', stockfish = {}, features = {} } = p;
  return `Opening lesson: ${course.name} (${course.eco}). Learner: ${playerColor}.
Opening idea: ${course.idea}
Moves: ${history.length ? history.join(' ') : '(start)'}
Next book move: ${nextSan} (step ${step}/${total}).${isFirst ? ' First lesson move.' : ''}
Stockfish: eval ${stockfish.evalNow ?? 'n/a'}; after ${nextSan}: ${stockfish.evalAfterBook ?? 'n/a'}; engine's choice ${stockfish.bestSan ?? 'n/a'}.
Position:\n${compactFeatures(features)}
Explain why ${nextSan} is played.`;
}

function buildPuzzle(p) {
  // The puzzle comes from the server's own data, never from the request, so the
  // explanation (and the cached answer keyed on the id) always matches the real solution.
  const z = puzzleForPrompt(p.puzzle?.id) || {};
  const solution = (Array.isArray(z.solutionSan) ? z.solutionSan : []).slice(0, 12).map(String);
  const themes = String(z.themes || '').split(/\s+/).filter(Boolean).slice(0, 8).join(', ');
  return `Tactics puzzle (rating ${Number(z.rating) || '?'}). Position (FEN, after the opponent's last move): ${String(z.fen || '').slice(0, 100)}
Solver plays: ${z.solverColor === 'b' ? 'black' : 'white'}. Opponent's last move: ${String(z.lastMoveSan || 'n/a').slice(0, 10)}.
Verified solution (solver and opponent moves alternating, solver first): ${solution.join(' ') || 'n/a'}
Themes (from the puzzle database): ${themes || 'n/a'}
Explain why the solution works.`;
}

// Famous game. `game` comes from the server's own data (never from the client);
// `analysis` is the client's Stockfish pass, already sanitised by classics.js.
function buildClassic(p) {
  const g = p.game || {};
  const a = p.analysis || {};
  const san = String(g.moves || '').split(' ').filter(Boolean);
  const evals = a.evals || [];
  const moves = san
    .map((m, i) => `${i % 2 === 0 ? `${i / 2 + 1}. ` : ''}${m}${evals[i + 1] ? ` (${evals[i + 1]})` : ''}`)
    .join(' ');
  const moments = (a.keyMoments || [])
    .map(
      (m) =>
        `ply ${m.ply} = ${Math.ceil(m.ply / 2)}${m.ply % 2 ? '.' : '...'} ${san[m.ply - 1]} (${m.ply % 2 ? 'White' : 'Black'}): ${m.quality}` +
        `${m.bestSan ? `; Stockfish preferred ${m.bestSan}${m.bestLineSan?.length ? ` (${m.bestLineSan.join(' ')})` : ''}` : ''}`
    )
    .join('\n');
  const acc = a.accuracy ? `Accuracy (Stockfish): White ${a.accuracy.w ?? '?'}%, Black ${a.accuracy.b ?? '?'}%.` : '';
  return `Famous game: ${g.white} (White) vs ${g.black} (Black), ${g.event || 'game'}${g.site ? `, ${g.site}` : ''}, ${g.year || '?'}${g.round ? `, round ${g.round}` : ''}. Result: ${g.result}.
Known as: ${g.title}. ${g.why?.en || ''}
Opening: ${a.opening || g.eco || 'unnamed'}.
${acc}
Moves (eval after each move, White's view): ${moves}
Key moments (largest Stockfish swings):
${moments || '(none: a clean game)'}
Historical context may come from general knowledge only if you are certain; all chess claims must come from the data above.`;
}

function buildReview(p) {
  const { playerColor = 'white', result = {}, opponent = 'Stockfish', movesText = '', keyMoments = [], stats = {}, opening, lesson } = p;
  const moments = keyMoments
    .map(
      (m) =>
        `${m.moveNumber}${m.color === 'w' ? '.' : '...'} ${m.san} (${m.byLearner ? 'learner' : 'opponent'}): ${m.quality}, ` +
        `${m.evalBefore} -> ${m.evalAfter}; best ${m.bestSan || 'n/a'} (${(m.bestLineSan || []).slice(0, 4).join(' ')})`
    )
    .join('\n');
  const resign =
    result.reason === 'resign'
      ? '\nThe game ended by resignation: say so plainly; do not invent a chess cause the evals do not show.'
      : '';
  return `Post-game review. Learner: ${playerColor} vs ${opponent}. Result for learner: ${result.outcome ?? '?'} (${result.reason ?? '?'}).${resign}
Learner stats: accuracy ${stats.accuracy ?? '?'}%, avg loss ${stats.avgLoss ?? '?'} cp, blunders ${stats.blunder ?? 0}, mistakes ${stats.mistake ?? 0}, inaccuracies ${stats.inaccuracy ?? 0}.
Opening: ${opening || 'unnamed'}.${lesson ? ` Lesson on the ${lesson.name}: followed the book for ${lesson.depth}/${lesson.total} plies.` : ''}
Game (eval after each move, White's view): ${movesText || '(none)'}
Key moments (largest Stockfish losses):\n${moments || '(no significant errors)'}`;
}

/**
 * A cache key for requests whose answer can be reused, or null. Puzzle and
 * analysis-board explanations repeat; live comments do not. (Opening lessons use
 * hand-written notes on the client; the 'opening' key is kept for older clients.)
 */
export function cacheKeyFor(body, system, userMessage) {
  if (body.mode === 'opening') {
    // Engine evals can wobble by a few cp between runs: key on the lesson step itself.
    const c = body.course || {};
    return `opening|${c.name}|${(body.history || []).join(' ')}|${body.nextSan}|${body.isFirst ? 1 : 0}|${body.language}|${system}`;
  }
  if (body.mode === 'analysis') return `analysis|${system}|${userMessage}`;
  if (body.mode === 'classic') return body.game?.id ? `classic|${body.game.id}|${body.language}|${body.depth}` : null;
  // A puzzle never changes: explain it once per language and depth, then keep it
  // (not keyed on the learner's level or the prompt text, so edits don't re-buy it).
  if (body.mode === 'puzzle') {
    return puzzleForPrompt(body.puzzle?.id) ? `puzzle|${body.puzzle.id}|${body.language}|${body.depth === 'deep' ? 'deep' : 'fast'}` : null;
  }
  return null;
}
