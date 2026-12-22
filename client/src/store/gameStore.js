import { create } from 'zustand';
import { Chess } from 'chess.js';
import { getEngine, engineIsFast } from '../engine/stockfishEngine.js';
import { uciToMove } from '../engine/uci.js';
import { classifyMove, scoreToCp } from '../analysis/moveQuality.js';
import { extractFeatures } from '../analysis/positionFeatures.js';
import { evaluateTrigger, DEFAULT_TRIGGER_CONFIG } from '../analysis/coachTrigger.js';
import { getCourse, bookState, detectOpening } from '../analysis/openings.js';
import { loadLessonNotes } from '../openings/notes/index.js';
import { loadContent } from '../openings/content/index.js';
import { sideToMove, toWhiteScore, pvToSan, pvToArrows, nullMoveFen } from '../lib/chessUtils.js';
import { formatEval, getDict } from '../lib/i18n.js';
import { streamCoach } from '../api/coach.js';
import { sfx } from '../lib/sound.js';
import {
  loadProgress,
  updateProgress,
  recordLessonStart,
  recordLessonDepth,
  recordGameResult,
  recordHomework,
} from '../lib/progress.js';
import { analyzeGame, PASS_DEPTH, summarizeAnalysis } from '../analysis/gameAnalysis.js';
import { probeCandidates, runProbes } from '../analysis/questionProbes.js';
import { api } from '../lib/api.js';
import { learnerRating, useAuthStore } from './authStore.js';
import { botById, STYLE_LINES } from '../bots/roster.js';
import { chooseBotMove, botThinkMs, humanThinkMs } from '../bots/botEngine.js';
import { recordBotResult } from '../bots/botRecord.js';

// Division of labour, by design:
//   Stockfish decides — evaluations, best moves, move quality, threats, the
//   opponent's moves. The opening book decides the lesson's moves.
//   The LLM only EXPLAINS what Stockfish and the book have decided.

const ls = (k, d) => (typeof localStorage !== 'undefined' ? localStorage.getItem(k) : null) ?? d;
const savedLang = ls('cm_lang', 'en');
const savedSound = ls('cm_sound', 'on') !== 'off';
const savedFeedback = ls('cm_move_feedback', 'on') !== 'off';
const savedDepth = ls('cm_depth', 'fast') === 'deep' ? 'deep' : 'fast';
const savedRating = Number(ls('cm_rating', '1200')) || 1200;

// Depth budgets — shallow enough to feel instant, deep enough to be honest.
// The multi-threaded engine searches much deeper in the same time.
const FAST = engineIsFast();
const EVAL_DEPTH = FAST ? 18 : 14; // eval bar, move quality, plan baseline
const COACH_DEPTH = FAST ? { fast: 17, deep: 19 } : { fast: 14, deep: 16 }; // behind a coaching moment
const COACH_MULTIPV = 3;
const THREAT_DEPTH = FAST ? 15 : 12; // null-move scan for "the opponent threatens ..."
const THREAT_CP = 220; // swing (cp) that counts as a real threat worth warning about
const MAX_REPORTED_CP_LOSS = 1500; // mate swings are reported as "1500+" centipawns
// Fast mode only spends AI tokens on moves that teach something.
const FAST_COMMENT_QUALITIES = new Set(['brilliant', 'inaccuracy', 'mistake', 'blunder']);

const engine = getEngine();

// --- Non-reactive session scratch (kept out of React state to avoid re-renders) ---
let game = new Chess();
let gameId = 0; // bumps on every new game so stale async work can bail out
let preMove = null; // { fen, moverScore, bestUci, pv } — baseline for the next move's quality
let lastCoachedPly = -Infinity;
let prevFeatures = null;
let prevEvalCp = 0;
let turnEval = null; // { fen, white } eval of the position at the player's turn
let threatTimer = null;
let toastSeq = 0;
let noteSeq = 0;
let lessonDoneAnnounced = false;
let leftBookAnnounced = false;
const coachControllers = new Set();
let reviewAbort = null;

const START_STATS = () => ({
  playerMoves: 0,
  brilliant: 0,
  good: 0,
  inaccuracy: 0,
  mistake: 0,
  blunder: 0,
  winLossSum: 0,
  cpLossSum: 0,
});

const REVIEW_IDLE = () => ({ status: 'idle', done: 0, total: 0, text: '', keyMoments: [], analysis: null, error: null });

/** Analyse a FEN and also return the eval from White's perspective. */
async function analyzeWhite(fen, opts) {
  const result = await engine.analyze(fen, opts);
  const top = result.lines[0] || { cp: 0, mate: null, pv: [], move: null };
  const white = toWhiteScore(fen, { cp: top.cp, mate: top.mate });
  return { ...result, top, white };
}

/** The learner's last questions with the coach's answers, oldest first. */
function recentThread(notes, n = 3) {
  const pairs = [];
  for (let i = 0; i < notes.length; i++) {
    if (notes[i].kind !== 'question') continue;
    const ans = notes.slice(i + 1).find((x) => x.kind === 'answer' || x.kind === 'question');
    pairs.push({ q: String(notes[i].text || '').slice(0, 300), a: ans?.kind === 'answer' ? String(ans.text || '').slice(0, 400) : '' });
  }
  return pairs.slice(-n);
}

function abortAllCoach(reason) {
  for (const c of coachControllers) c.abort(reason);
  coachControllers.clear();
}

export const useGameStore = create((set, get) => ({
  // --- lifecycle ---
  engineReady: false,
  engineError: null,
  started: false,

  // --- game ---
  fen: game.fen(),
  history: [], // [{ san, from, to, color, quality }]
  lastMove: null, // { from, to }
  playerColor: 'w',
  status: 'menu', // 'menu' | 'playing' | 'over'
  result: null, // { outcome: 'win'|'loss'|'draw', reason }
  thinking: false,
  premoves: [], // [{ from, to }] queued while the opponent thinks
  botId: null, // opponent personality (null = plain Stockfish at `skill`)
  botSay: null, // { text, id } — the bot's latest chat line
  assist: { hints: 0, takebacks: 0, coached: false }, // help used this game (bot stars)
  botStars: null, // { earned, improved, record } after a bot game

  // --- settings ---
  mode: 'coached', // 'silent' | 'coached' | 'ask'
  skill: 5,
  lang: savedLang, // 'en' | 'fr' | 'fa'
  soundOn: savedSound,
  moveFeedback: savedFeedback, // professor comments on your moves
  depth: savedDepth, // 'fast' (essentials, fewer AI calls) | 'deep' (every move, concrete lines)
  declaredRating: savedRating, // your level when not signed in (signed in: your Elo)

  // --- lessons & openings ---
  lessonId: null, // course chosen for the next game (null = free game)
  activeLesson: null, // course being taught in the current game
  opening: null, // { name, eco } recognised from the moves played
  book: null, // bookState() for the active lesson
  bookArrow: null, // { from, to } next book move for the learner

  // --- hint (best-move arrow shown on demand) ---
  hintArrow: null, // { from, to } | null

  // --- opponent's threat, shown only when the player asks (Threats button) ---
  threat: null, // { from, to, square, san, message } | { none: true, message } | null

  // --- evaluation / feedback ---
  evalCp: 0,
  evalMate: null,
  toasts: [], // [{ id, key }]

  // --- the professor's notebook: every comment of this game, in order ---
  // [{ id, kind: 'move'|'plan'|'opening'|'answer'|'question'|'info', title, quality,
  //    text, streaming, preview, error }]
  notes: [],
  // arrows: the plan of ONE note, shown on the board only when the player asks
  coach: { arrows: [], arrowsNote: null, streaming: false },

  // --- post-game review ---
  review: REVIEW_IDLE(),

  // --- persistent progress ---
  progress: loadProgress(),

  // --- difficulty suggestion ---
  suggestion: null, // 'up' | 'down' | null

  // ---------------------------------------------------------------------
  //  Engine boot
  // ---------------------------------------------------------------------
  async initEngine() {
    if (get().engineReady) return;
    try {
      await engine.init();
      set({ engineReady: true });
    } catch (err) {
      console.error('[engine] init failed', err);
      set({ engineError: String(err?.message || err) });
    }
  },

  // ---------------------------------------------------------------------
  //  New game (free game, or an opening lesson when a course is selected)
  // ---------------------------------------------------------------------
  async newGame({ playerColor = 'w', skill, lessonId, botId } = {}) {
    const bot = botById(botId !== undefined ? botId : get().botId);
    // A bot game is a free game: no opening lesson.
    const chosen = bot ? null : lessonId !== undefined ? lessonId : get().lessonId;
    const course = chosen ? getCourse(chosen) : null;
    if (course) playerColor = course.side;

    // reset scratch
    game = new Chess();
    gameId++;
    preMove = null;
    lastCoachedPly = -Infinity;
    prevFeatures = null;
    prevEvalCp = 0;
    lessonDoneAnnounced = false;
    leftBookAnnounced = false;
    abortAllCoach('reset');
    if (reviewAbort) reviewAbort.abort('reset');

    let progress = get().progress;
    if (course) {
      const total = course.moves.split(' ').length;
      progress = updateProgress((p) => recordLessonStart(p, course.id, total));
    }

    const dict = getDict(get().lang);
    const notes = [];
    if (course) {
      notes.push(infoNote(`📖 ${dict.lessonStart}: ${course.name} (${course.eco})`));
    } else if (progress.homework?.text) {
      notes.push(infoNote(`📝 ${dict.homeworkReminder}`, progress.homework.text));
    }

    set({
      fen: game.fen(),
      history: [],
      lastMove: null,
      hintArrow: null,
      threat: null,
      playerColor,
      status: 'playing',
      result: null,
      thinking: false,
      premoves: [],
      evalCp: 0,
      evalMate: null,
      toasts: [],
      suggestion: null,
      stats: START_STATS(),
      skill: skill ?? get().skill,
      started: true,
      lessonId: course?.id || null,
      activeLesson: course?.id || null,
      botId: bot?.id || null,
      assist: { hints: 0, takebacks: 0, coached: get().mode !== 'silent' },
      botStars: null,
      botSay: bot ? { id: Date.now(), text: botLine(bot.lines.greet, get().lang) } : null,
      opening: null,
      book: course ? bookState(course.id, []) : null,
      bookArrow: null,
      notes,
      coach: { arrows: [], arrowsNote: null, streaming: false },
      review: REVIEW_IDLE(),
      progress,
    });

    await get().initEngine();
    if (!get().engineReady) return;

    if (playerColor === 'b') {
      // Engine (White) opens.
      await get()._engineMove();
    } else {
      await get()._analyzeForTurn();
    }
  },

  setMode(mode) {
    // Turning the professor on during a game counts as help for bot stars.
    set((st) => ({ mode, assist: st.status === 'playing' && mode !== 'silent' ? { ...st.assist, coached: true } : st.assist }));
  },

  setSkill(skill) {
    set({ skill: Math.max(0, Math.min(20, skill)) });
  },

  setLesson(lessonId) {
    set({ lessonId: lessonId || null });
  },

  setLang(lang) {
    try {
      localStorage.setItem('cm_lang', lang);
    } catch {
      /* ignore */
    }
    set({ lang });
  },

  setSoundOn(on) {
    try {
      localStorage.setItem('cm_sound', on ? 'on' : 'off');
    } catch {
      /* ignore */
    }
    set({ soundOn: on });
  },

  setMoveFeedback(on) {
    try {
      localStorage.setItem('cm_move_feedback', on ? 'on' : 'off');
    } catch {
      /* ignore */
    }
    set({ moveFeedback: on });
  },

  setDepth(depth) {
    const d = depth === 'deep' ? 'deep' : 'fast';
    try {
      localStorage.setItem('cm_depth', d);
    } catch {
      /* ignore */
    }
    set({ depth: d });
  },

  setDeclaredRating(r) {
    const v = Math.max(100, Math.min(3000, Math.round(Number(r) || 1200)));
    try {
      localStorage.setItem('cm_rating', String(v));
    } catch {
      /* ignore */
    }
    set({ declaredRating: v });
  },

  /** Fields every coach request carries: language, depth and the learner's level. */
  _coachContext() {
    const s = get();
    return { language: s.lang, depth: s.depth, rating: learnerRating(s.declaredRating) };
  },

  // Play the appropriate sound for a just-applied move (respecting the toggle).
  _moveSound(res) {
    if (!get().soundOn || !res) return;
    if (res.captured) sfx.capture();
    else sfx.move();
    if (game.inCheck()) sfx.check();
  },

  // Take back the last full move (your move + the engine's reply) so it is your
  // turn again at the earlier position.
  takeback() {
    const s = get();
    if (s.status !== 'playing' || s.thinking) return;
    if (game.turn() !== s.playerColor) return; // only on your own turn
    if (game.history().length < 2) return; // nothing meaningful to undo yet
    game.undo(); // engine's reply
    game.undo(); // your move
    // The coach's memory of the position is stale now: start fresh from here.
    prevFeatures = null;
    turnEval = null;
    lastCoachedPly = Math.min(lastCoachedPly, game.history().length);
    set((st) => ({ assist: { ...st.assist, takebacks: st.assist.takebacks + 1 } }));
    const verbose = game.history({ verbose: true });
    const last = verbose.length ? verbose[verbose.length - 1] : null;
    abortAllCoach('superseded');
    // Taking back a deviation puts the lesson back on the book line.
    if (s.activeLesson) {
      const bs = bookState(s.activeLesson, game.history());
      if (bs.status === 'in') leftBookAnnounced = false;
      if (bs.status !== 'done') lessonDoneAnnounced = false;
    }
    const dict = getDict(s.lang);
    set((st) => ({
      fen: game.fen(),
      history: buildHistory(st.history),
      lastMove: last ? { from: last.from, to: last.to } : null,
      hintArrow: null,
      threat: null,
      bookArrow: null,
      coach: { ...st.coach, arrows: [], arrowsNote: null },
      notes: [...st.notes.map(stopNote), infoNote(`↩ ${dict.tookBack}`)],
    }));
    if (get().soundOn) sfx.move();
    get()._analyzeForTurn();
  },

  // Show the engine's best move as an arrow on the board (a "hint").
  async hint() {
    const s = get();
    if (!s.engineReady || s.status !== 'playing' || s.thinking) return;
    if (game.turn() !== s.playerColor) return;
    if (s.hintArrow) return set({ hintArrow: null });
    set((st) => ({ assist: { ...st.assist, hints: st.assist.hints + 1 } }));
    const fen = game.fen();
    const res = await engine.analyze(fen, { depth: 14, multipv: 1 });
    // Position may have changed while analysing.
    if (game.fen() !== fen) return;
    const uci = res.bestmove || res.lines?.[0]?.move;
    const mv = uci && uciToMove(uci);
    if (!mv) return;
    set({ hintArrow: { from: mv.from, to: mv.to } });
    if (get().soundOn) sfx.hint();
  },

  // ---------------------------------------------------------------------
  //  Player move (called synchronously by react-chessboard; returns bool)
  // ---------------------------------------------------------------------
  onPlayerDrop(from, to) {
    const s = get();
    if (s.status !== 'playing' || s.thinking) return false;
    if (game.turn() !== s.playerColor) return false;

    const prevFen = game.fen();
    let moveResult;
    try {
      moveResult = game.move({ from, to, promotion: 'q' }); // auto-queen
    } catch {
      return false;
    }
    if (!moveResult) return false;

    // Reflect the move immediately for a snappy feel.
    set({
      fen: game.fen(),
      lastMove: { from, to },
      history: buildHistory(s.history),
      hintArrow: null,
      threat: null,
      bookArrow: null,
      coach: { ...s.coach, arrows: [], arrowsNote: null },
    });
    get()._moveSound(moveResult);

    // Everything else (quality, eval, engine reply, coaching) runs async.
    get()._afterPlayerMove(prevFen, moveResult);
    return true;
  },

  // Legal destination squares from a given square — used for click-to-move and
  // hover hints on the board. Only active on the player's own turn.
  setPremoves(premoves) {
    set({ premoves });
  },

  // Play the first queued premove now that it is our turn. Returns true if it
  // was played; an illegal one cancels the whole queue.
  _runPremove() {
    const [next, ...rest] = get().premoves;
    if (!next) return false;
    set({ premoves: rest });
    const ok = get().onPlayerDrop(next.from, next.to);
    if (!ok) set({ premoves: [] });
    return ok;
  },

  movesFrom(square) {
    const s = get();
    if (s.status !== 'playing' || s.thinking || game.turn() !== s.playerColor) return [];
    try {
      return game
        .moves({ square, verbose: true })
        .map((m) => ({ to: m.to, capture: !!m.captured || m.flags.includes('e') }));
    } catch {
      return [];
    }
  },

  // ---------------------------------------------------------------------
  //  Post-move pipeline
  // ---------------------------------------------------------------------
  async _afterPlayerMove(prevFen, moveResult) {
    if (!get().engineReady) return;
    const afterFen = game.fen();
    const myGame = gameId;

    try {
      // 1) Baseline eval (player perspective) — reuse cache when possible.
      let beforeScore;
      let bestUci;
      let bestPv;
      if (preMove && preMove.fen === prevFen) {
        beforeScore = preMove.moverScore;
        bestUci = preMove.bestUci;
        bestPv = preMove.pv;
      } else {
        const before = await engine.analyze(prevFen, { depth: EVAL_DEPTH, multipv: 1 });
        const top = before.lines[0] || { cp: 0, mate: null, move: null, pv: [] };
        beforeScore = { cp: top.cp, mate: top.mate };
        bestUci = top.move;
        bestPv = top.pv;
      }

      // 2) Eval after the move (analysis is from the opponent's perspective).
      const after = await analyzeWhite(afterFen, { depth: EVAL_DEPTH, multipv: 1 });
      if (myGame !== gameId) return;
      const afterMoverScore = { cp: negate(after.top.cp), mate: negate(after.top.mate) };

      set({ evalCp: after.white.cp ?? 0, evalMate: after.white.mate });

      // 3) Classify + record (Stockfish's verdict).
      const playedUci = moveResult.from + moveResult.to + (moveResult.promotion || '');
      const q = classifyMove({
        beforeScore,
        afterScore: afterMoverScore,
        isBestMove: !!bestUci && (bestUci === playedUci || bestUci.slice(0, 4) === playedUci.slice(0, 4)),
        playedMove: moveResult,
      });
      get()._recordQuality(q);
      if (q.key !== 'good' || q.isBest) get()._pushToast(q.key);
      if (q.key === 'blunder') get()._botReact('oops', 0.6);
      else if (afterMoverScore?.cp != null && afterMoverScore.cp < -400) get()._botReact('pressure', 0.15);

      // 4) Lesson bookkeeping: did the learner follow the book?
      const s = get();
      let bookInfo = null;
      if (s.activeLesson) {
        const wasInBook = s.book?.status === 'in';
        const bs = bookState(s.activeLesson, game.history());
        set({ book: bs });
        get()._saveLessonDepth(bs);
        if (wasInBook && bs.status === 'left' && !leftBookAnnounced) {
          leftBookAnnounced = true;
          bookInfo = { left: true, expectedSan: bs.expectedSan };
        } else if (wasInBook) {
          bookInfo = { followed: true };
        }
      }

      // 5) The professor's comment on the move. A book move in a lesson is
      // explained BEFORE it is played, so it needs no verdict afterwards.
      // Fast mode: only moves that teach something (errors, brilliancies).
      const worthIt = s.depth === 'deep' || FAST_COMMENT_QUALITIES.has(q.key);
      const wantsComment =
        bookInfo?.left || (!bookInfo?.followed && s.moveFeedback && s.mode !== 'silent' && worthIt);
      if (wantsComment) {
        lastCoachedPly = game.history().length;
        get()._commentMove({ prevFen, afterFen, moveResult, q, beforeScore, bestUci, bestPv, after, bookInfo });
      }

      // 6) Game over?
      if (game.isGameOver()) return get()._endGame();

      // 7) Engine replies.
      await get()._engineMove();
    } catch (err) {
      console.error('[pipeline] error', err);
      set({ thinking: false });
    }
  },

  async _engineMove() {
    set({ thinking: true });
    const myGame = gameId;
    try {
      const fen = game.fen();
      const startedAt = performance.now();
      const s = get();

      // In a lesson the opponent plays the book line, so the learner meets the
      // opening as it is really played. Out of book, Stockfish takes over.
      let move = null;
      if (s.activeLesson && s.book?.status === 'in' && s.book.nextSan) {
        move = s.book.nextSan;
      } else if (botById(s.botId)) {
        move = await chooseBotMove(botById(s.botId), game, engine);
      } else {
        const { bestmove } = await engine.chooseMove(fen, { skill: s.skill });
        if (bestmove) move = uciToMove(bestmove);
      }

      // Pause like a human before playing, so the move is easy to follow instead
      // of appearing instantly. The engine's own search time counts toward this.
      const bot = botById(s.botId);
      const target = bot ? botThinkMs(bot, game) : engineThinkMs(get().skill);
      const elapsed = performance.now() - startedAt;
      if (elapsed < target) await delay(target - elapsed);
      if (myGame !== gameId) return;

      if (move) {
        const res = game.move(move);
        if (res) {
          set((st) => ({
            fen: game.fen(),
            lastMove: { from: res.from, to: res.to },
            history: buildHistory(st.history),
          }));
          get()._moveSound(res);
          if (bot) {
            if (res.san.includes('+')) get()._botReact('check', 0.3);
            else if (res.captured && 'qrbn'.includes(res.captured)) get()._botReact('capture', 0.35);
          }
        }
      }
    } catch (err) {
      console.error('[engine] move error', err);
    } finally {
      if (myGame === gameId) set({ thinking: false });
    }

    if (myGame !== gameId) return;
    if (game.isGameOver()) return get()._endGame();
    if (get()._runPremove()) return;
    await get()._analyzeForTurn();
  },

  // Analyse the position when it is the player's turn: eval bar, plan baseline,
  // opening recognition, lesson guidance and coach-trigger evaluation.
  async _analyzeForTurn() {
    if (!get().engineReady) return;
    const fen = game.fen();
    const myGame = gameId;
    const analysis = await analyzeWhite(fen, { depth: EVAL_DEPTH, multipv: 1 });
    if (myGame !== gameId || game.fen() !== fen) return;

    set({ evalCp: analysis.white.cp ?? 0, evalMate: analysis.white.mate });
    turnEval = { fen, white: analysis.white };

    // Cache the baseline for the upcoming player move's quality check.
    preMove = {
      fen,
      moverScore: { cp: analysis.top.cp, mate: analysis.top.mate },
      bestUci: analysis.top.move,
      pv: analysis.top.pv,
    };

    const hist = game.history();
    const opening = detectOpening(hist);
    set({ opening: opening ? { name: opening.name, eco: opening.eco } : null });

    // Features + coaching decision (pure, cheap).
    const features = extractFeatures(fen, {
      lastMoveSan: lastSan(),
      inCheck: game.inCheck(),
    });
    const ply = hist.length;
    const whiteCp = analysis.white.cp ?? 0;
    const s = get();

    let lessonHandled = false;
    if (s.activeLesson) {
      const bs = bookState(s.activeLesson, hist);
      set({ book: bs });
      get()._saveLessonDepth(bs);
      if (bs.status === 'in' && bs.nextSan) {
        lessonHandled = true;
        const mv = sanToMove(fen, bs.nextSan);
        set({ bookArrow: mv });
        if (s.mode !== 'silent') get()._lessonNote(fen, bs);
      } else if (bs.status === 'done' && !lessonDoneAnnounced) {
        lessonHandled = true;
        lessonDoneAnnounced = true;
        if (s.mode !== 'silent') get()._lessonDoneNote();
        lastCoachedPly = ply;
      }
    }

    // No plan before a single move has been played: the starting position has
    // no features worth explaining, and models tend to invent some.
    if (!lessonHandled && s.mode === 'coached' && ply > 0) {
      const { trigger, reason } = evaluateTrigger({
        ply,
        lastCoachedPly,
        prevFeatures,
        features,
        prevEvalCp,
        evalCp: whiteCp,
        config: DEFAULT_TRIGGER_CONFIG,
      });
      // Fast mode skips routine check-ins and keeps only real turning points.
      if (trigger && (s.depth === 'deep' || reason !== 'periodic check-in')) {
        get().requestCoach({ reason });
      }
    }

    prevFeatures = features;
    prevEvalCp = whiteCp;
  },

  _saveLessonDepth(bs) {
    const id = get().activeLesson;
    if (!id || !bs) return;
    const progress = updateProgress((p) => recordLessonDepth(p, id, bs.index, bs.total));
    set({ progress });
  },

  // "What does my opponent threaten?" — only when the player asks (Threats
  // button). Null-move scan: let the opponent move twice and see what Stockfish
  // finds. Pressing again hides it. Counts as help (like a hint) for bot stars.
  async showThreats() {
    const st = get();
    if (st.threat) return get()._clearThreat();
    if (!st.engineReady || st.status !== 'playing' || st.thinking) return;
    if (game.turn() !== st.playerColor) return;
    const fen = game.fen();
    const dict = getDict(st.lang);
    set((s2) => ({ assist: { ...s2.assist, hints: s2.assist.hints + 1 } }));

    const none = (message) => {
      set({ threat: { none: true, message } });
      clearTimeout(threatTimer);
      threatTimer = setTimeout(() => get().threat?.none && set({ threat: null }), 2600);
    };
    // In check the threat is already on the board: answer the check first.
    if (game.inCheck()) return none(dict.threat.inCheck);
    const nf = nullMoveFen(fen);
    if (!nf) return none(dict.threat.none);

    let now = turnEval?.fen === fen ? turnEval.white : null;
    let na;
    try {
      if (!now) now = (await analyzeWhite(fen, { depth: EVAL_DEPTH, multipv: 1 })).white;
      na = await analyzeWhite(nf, { depth: THREAT_DEPTH, multipv: 1 });
    } catch {
      return;
    }
    if (game.fen() !== fen || get().status !== 'playing') return; // position moved on

    const top = na.top;
    const playerColor = get().playerColor;
    const swing = playerCpFromWhite(now, playerColor) - playerCpFromWhite(na.white, playerColor);
    const mateThreat = top?.mate != null && top.mate > 0; // opponent forces mate
    if (!top?.move || (!mateThreat && swing < THREAT_CP)) return none(dict.threat.none);

    const mv = uciToMove(top.move);
    let captured = null;
    let gaveCheck = false;
    let san = null;
    try {
      const c = new Chess(nf);
      const r = c.move(mv);
      if (r) {
        captured = r.captured || null;
        gaveCheck = c.inCheck();
        san = r.san;
      }
    } catch {
      /* ignore */
    }
    let message;
    if (mateThreat) message = dict.threat.mate;
    else if (captured) message = dict.threat.capture.replace('{piece}', dict.pieces[captured] || '');
    else if (gaveCheck) message = dict.threat.check;
    else message = dict.threat.general;
    clearTimeout(threatTimer);
    set({ threat: { from: mv.from, to: mv.to, square: captured ? mv.to : null, san, message } });
    if (get().soundOn) sfx.hint();
  },

  _clearThreat() {
    clearTimeout(threatTimer);
    set({ threat: null });
  },

  // Show / hide a note's plan arrows on the board (only while that note's
  // position is still the one on the board).
  toggleNoteArrows(id) {
    const st = get();
    if (st.coach.arrowsNote === id) return set({ coach: { ...st.coach, arrows: [], arrowsNote: null } });
    const note = st.notes.find((n) => n.id === id);
    if (!note?.arrows?.length || note.fen !== game.fen()) return;
    set({ coach: { ...st.coach, arrows: note.arrows, arrowsNote: id } });
  },

  // ---------------------------------------------------------------------
  //  The professor's notebook
  // ---------------------------------------------------------------------

  /**
   * Add a note and stream the LLM's explanation into it. `build` gathers the
   * Stockfish data (it may run the engine) and returns the request payload.
   */
  async _streamNote({ kind, title, quality = null, build, arrowsFrom = null }) {
    // Guests: no AI calls. Show one sign-in note (not repeated back to back).
    if (!useAuthStore.getState().user) {
      const notes = get().notes;
      if (notes[notes.length - 1]?.kind !== 'signin') {
        const text = getDict(get().lang).signInForCoach;
        set((st) => ({ notes: [...st.notes, { id: ++noteSeq, kind: 'signin', title: null, quality, text, streaming: false, preview: false, error: null }] }));
      }
      return;
    }
    const id = ++noteSeq;
    const myGame = gameId;
    const controller = new AbortController();
    coachControllers.add(controller);
    const timeout = setTimeout(() => controller.abort('timeout'), 120000);

    set((st) => ({
      notes: [...st.notes, { id, kind, title, quality, text: '', streaming: true, preview: false, error: null }],
    }));
    get()._syncStreaming();

    const patch = (fn) =>
      set((st) => ({ notes: st.notes.map((n) => (n.id === id ? { ...n, ...fn(n) } : n)) }));

    try {
      const payload = await build();
      if (controller.signal.aborted || myGame !== gameId) throw new Error('aborted');
      if (arrowsFrom) patch(() => ({ arrows: arrowsFrom(payload) || [], fen: payload._fen }));
      // The line the note suggests, for the little preview board.
      if (payload._line?.moves?.length) patch(() => ({ line: payload._line }));
      const { _arrows, _fen, _line, ...body } = payload; // client-only data stays here
      await streamCoach(
        { ...body, ...get()._coachContext() },
        (chunk) =>
          patch((n) => {
            let { text, preview } = n;
            // Control markers from the backend: \x01 = thinking begins (shown
            // dimmed), \x02 = answer begins (clear + show clean).
            for (const ch of chunk) {
              if (ch === '\u0001') {
                preview = true;
                text = '';
              } else if (ch === '\u0002') {
                preview = false;
                text = '';
              } else {
                text += ch;
              }
            }
            return { text, preview };
          }),
        controller.signal
      );
      patch(() => ({ streaming: false, preview: false }));
      const finalText = get().notes.find((n) => n.id === id)?.text;
    } catch (err) {
      const reason = controller.signal.reason;
      if (reason !== 'reset' && reason !== 'superseded' && err?.message !== 'aborted') {
        console.error('[coach] request failed', err);
        const dict = getDict(get().lang);
        patch(() => ({ streaming: false, error: reason === 'timeout' ? dict.coachTimeout : dict.coachError }));
      } else {
        patch(() => ({ streaming: false }));
      }
    } finally {
      clearTimeout(timeout);
      coachControllers.delete(controller);
      get()._syncStreaming();
    }
  },

  _syncStreaming() {
    const streaming = get().notes.some((n) => n.streaming);
    set((st) => ({ coach: { ...st.coach, streaming } }));
  },

  // Verdict on the move the learner just played (Stockfish judged; LLM explains).
  _commentMove({ prevFen, afterFen, moveResult, q, beforeScore, bestUci, bestPv, after, bookInfo }) {
    const s = get();
    const ply = game.history().length;
    const moveNumber = Math.ceil(ply / 2);
    const course = s.activeLesson ? getCourse(s.activeLesson) : null;
    const pv = bestPv?.length ? bestPv : bestUci ? [bestUci] : [];
    const label = `${moveNumber}${moveResult.color === 'w' ? '.' : '...'} ${moveResult.san}`;
    const historySnapshot = game.history();

    get()._streamNote({
      kind: 'move',
      title: label,
      quality: q.key,
      build: async () => ({
        _line: !q.isBest && pv.length ? { fen: prevFen, moves: pv.slice(0, 6), from: 'best' } : null,
        mode: 'move',
        playerColor: s.playerColor === 'w' ? 'white' : 'black',
        history: historySnapshot,
        opening: s.opening?.name || null,
        features: extractFeatures(afterFen, { lastMoveSan: moveResult.san }),
        move: {
          moveNumber,
          san: moveResult.san,
          quality: q.key,
          cpLoss: Math.min(Math.round(q.cpLoss), MAX_REPORTED_CP_LOSS),
          evalBefore: formatEval(toWhiteScore(prevFen, beforeScore)),
          evalAfter: formatEval(after.white),
          isBest: q.isBest,
          bestSan: pvToSan(prevFen, pv, 1)[0] || null,
          bestLineSan: pvToSan(prevFen, pv, 6),
          replyLineSan: pvToSan(afterFen, after.top.pv || [], 5),
          bookMove: bookInfo?.left ? bookInfo.expectedSan : null,
          lessonName: course?.name || null,
        },
      }),
    });
  },

  // Opening lesson: the hand-written note for the next book move, shown before
  // the learner plays it (fixed teaching content: no AI call, works for guests).
  async _lessonNote(fen, bs) {
    const id = get().activeLesson;
    const ply = game.history().length;
    const myGame = gameId;
    const notes = await loadLessonNotes(id);
    const s = get();
    if (myGame !== gameId || s.activeLesson !== id || game.fen() !== fen) return;
    const n = notes[ply];
    if (!n || n.san !== bs.nextSan) return; // no note: the gold arrow still shows the move
    get()._fixedNote({ kind: 'opening', title: bs.nextSan, text: n[s.lang] || n.en });
  },

  // End of the book line: the course's written ideas and plan for the learner's side.
  async _lessonDoneNote() {
    const s = get();
    const course = getCourse(s.activeLesson);
    const myGame = gameId;
    const content = await loadContent(s.activeLesson);
    if (myGame !== gameId || !course) return;
    const lang = get().lang;
    const tx = content?.text?.[lang] || content?.text?.en;
    const side = course.side;
    const parts = [...(tx?.ideas?.[side] || [])];
    const plan = tx?.plans?.[side === 'w' ? 0 : 1];
    if (plan) parts.push(plan);
    if (!parts.length) return;
    get()._fixedNote({ kind: 'opening', title: `🎓 ${getDict(lang).lessonComplete}`, text: parts.join('\n') });
  },

  // A note whose text is written in advance (no AI): appears at once.
  _fixedNote({ kind, title, text }) {
    set((st) => ({ notes: [...st.notes, { id: ++noteSeq, kind, title, quality: null, text, streaming: false, preview: false, error: null }] }));
  },

  // A plan at a key moment, or an answer to the learner's question.
  requestCoach({ reason = 'periodic check-in', userQuestion = null, kind, title } = {}) {
    if (!get().engineReady) return;
    const s = get();
    const dict = getDict(s.lang);
    const fen = game.fen();
    lastCoachedPly = game.history().length;
    const historySnapshot = game.history();
    const verboseSnapshot = userQuestion ? game.history({ verbose: true }) : [];
    // The conversation so far, so a follow-up ("I have no knight on c3") is understood.
    const thread = userQuestion ? recentThread(s.notes) : [];

    if (userQuestion) {
      set((st) => ({ notes: [...st.notes, { id: ++noteSeq, kind: 'question', title: '', text: userQuestion }] }));
    }

    return get()._streamNote({
      kind: kind || (userQuestion ? 'answer' : 'plan'),
      title: title || (userQuestion ? dict.notes.answer : `🎯 ${dict.notes.plan}`),
      // Plan arrows come straight from the engine's best line, so they are
      // inherently tactically validated (it IS the engine's chosen continuation).
      arrowsFrom: (p) => p._arrows,
      build: async () => {
        const analysis = await analyzeWhite(fen, { depth: COACH_DEPTH[get().depth], multipv: COACH_MULTIPV });
        // Moves the question names but nobody played: let Stockfish play them out.
        const probes = userQuestion
          ? await runProbes(probeCandidates(verboseSnapshot, fen, userQuestion), analyzeWhite, formatEval, COACH_DEPTH[get().depth])
          : [];
        const lines = analysis.lines.map((l, i) => ({
          rank: i + 1,
          moveSan: pvToSan(fen, l.pv, 1)[0] || (l.move ? l.move : '—'),
          evalText: formatEval(toWhiteScore(fen, { cp: l.cp, mate: l.mate })),
          pvSan: pvToSan(fen, l.pv, 6),
        }));
        return {
          _arrows: pvToArrows(fen, analysis.top.pv, 3),
          _fen: fen,
          _line: { fen, moves: (analysis.top.pv || []).slice(0, 6), from: 'plan' },
          features: extractFeatures(fen, { lastMoveSan: lastSan(), inCheck: game.inCheck() }),
          engine: {
            evalText: formatEval(analysis.white),
            evalCp: analysis.white.cp,
            turn: sideToMove(fen) === 'w' ? 'white' : 'black',
            lines,
          },
          playerColor: s.playerColor === 'w' ? 'white' : 'black',
          reason,
          mode: userQuestion ? 'ask' : 'coached',
          userQuestion: userQuestion || '',
          ...(userQuestion
            ? { fen, fenBefore: verboseSnapshot.at(-1)?.before || null, probes, thread }
            : {}),
          history: historySnapshot,
          opening: get().opening?.name || null,
        };
      },
    });
  },

  askCoach(question) {
    const q = (question || '').trim();
    if (!q) return;
    get().requestCoach({ reason: 'the learner asked a question', userQuestion: q });
  },

  // ---------------------------------------------------------------------
  //  Feedback helpers
  // ---------------------------------------------------------------------
  _recordQuality(q) {
    // annotate the last history entry
    const history = get().history.slice();
    if (history.length) history[history.length - 1] = { ...history[history.length - 1], quality: q.key };

    set((st) => ({
      history,
      stats: {
        ...st.stats,
        playerMoves: st.stats.playerMoves + 1,
        [q.key]: (st.stats[q.key] || 0) + 1,
        winLossSum: st.stats.winLossSum + q.winLoss,
        cpLossSum: st.stats.cpLossSum + q.cpLoss,
      },
    }));
  },

  _pushToast(key) {
    // Move-quality badges show in every mode (including "silent") — the plan
    // defines silent as "no coaching interruptions, but keep the badges".
    const id = ++toastSeq;
    set((st) => ({ toasts: [...st.toasts, { id, key }] }));
    setTimeout(() => {
      set((st) => ({ toasts: st.toasts.filter((t) => t.id !== id) }));
    }, 2200);
  },

  stats: START_STATS(),

  // ---------------------------------------------------------------------
  //  End of game
  // ---------------------------------------------------------------------
  resign() {
    if (get().status !== 'playing') return;
    set({
      status: 'over',
      result: { outcome: 'loss', reason: 'resign' },
      thinking: false,
      premoves: [],
      bookArrow: null,
      hintArrow: null,
      threat: null,
      coach: { ...get().coach, arrows: [], arrowsNote: null },
    });
    get()._afterGame();
  },

  _endGame() {
    let outcome = 'draw';
    let reason = 'draw';
    if (game.isCheckmate()) {
      reason = 'checkmate';
      // side to move is checkmated → the OTHER side won
      const loserIsPlayer = game.turn() === get().playerColor;
      outcome = loserIsPlayer ? 'loss' : 'win';
    } else if (game.isStalemate()) {
      reason = 'stalemate';
    } else if (game.isDraw()) {
      reason = 'draw';
    }
    set({
      status: 'over',
      result: { outcome, reason },
      thinking: false,
      premoves: [],
      bookArrow: null,
      hintArrow: null,
      threat: null,
      coach: { ...get().coach, arrows: [], arrowsNote: null },
    });
    if (get().soundOn) sfx.gameEnd();
    get()._afterGame();
  },

  // Bot chat: a style reaction now and then (never every move).
  _botReact(event, chance = 1) {
    const bot = botById(get().botId);
    if (!bot || Math.random() > chance) return;
    const variants = STYLE_LINES[bot.style]?.[event];
    const list = variants?.[get().lang] || variants?.en;
    if (!list?.length) return;
    set({ botSay: { id: Date.now(), text: list[Math.floor(Math.random() * list.length)] } });
  },

  _afterGame() {
    const bot = botById(get().botId);
    if (bot) {
      const outcome = get().result?.outcome; // the player's outcome
      const key = outcome === 'win' ? 'loss' : outcome === 'loss' ? 'win' : 'draw';
      set({ botSay: { id: Date.now(), text: botLine(bot.lines[key], get().lang) } });
      const stars = recordBotResult(bot.id, outcome, get().assist);
      set({ botStars: { ...stars, assist: get().assist } });
    }
    const progress = updateProgress((p) => recordGameResult(p, get().result?.outcome));
    set({ progress });
    get()._computeSuggestion();
    get().runReview();
  },

  /**
   * Post-game review. Stockfish evaluates every position of the game and
   * classifies every move; the LLM then turns those findings into a lesson.
   */
  async runReview() {
    const sanMoves = game.history();
    const myGame = gameId;
    if (sanMoves.length < 4) return set({ review: { ...REVIEW_IDLE(), status: 'skipped' } });
    if (reviewAbort) reviewAbort.abort('superseded');
    const controller = new AbortController();
    reviewAbort = controller;
    const s = get();
    const dict = getDict(s.lang);
    const cancelled = () => controller.signal.aborted || myGame !== gameId;

    // 1) Stockfish pass over every position, then move classification.
    set({ review: { ...REVIEW_IDLE(), status: 'analyzing', total: sanMoves.length + 1 } });
    let analysis;
    try {
      analysis = await analyzeGame(sanMoves, s.playerColor, {
        depth: PASS_DEPTH[s.depth],
        isCancelled: cancelled,
        onProgress: (done, total) => set((st) => ({ review: { ...st.review, done, total } })),
      });
    } catch (err) {
      console.error('[review] analysis failed', err);
      return set((st) => ({ review: { ...st.review, status: 'error', error: dict.reviewError } }));
    }
    if (!analysis || cancelled()) return;

    const course = s.activeLesson ? getCourse(s.activeLesson) : null;
    const bs = course ? bookState(course.id, sanMoves) : null;
    saveLastGame({ moves: sanMoves, playerColor: s.playerColor, result: get().result, skill: s.skill });
    set((st) => ({ review: { ...st.review, status: 'writing', keyMoments: analysis.keyMoments, analysis } }));
    // Signed in: keep the game and its engine summary for the profile statistics.
    if (useAuthStore.getState().user) {
      api('/api/me/training-games', {
        method: 'POST',
        body: {
          color: s.playerColor,
          level: s.skill,
          bot: s.botId || undefined,
          result: get().result?.outcome,
          reason: get().result?.reason,
          moves: sanMoves.join(' '),
          opening: analysis.opening?.name || null,
          summary: summarizeAnalysis(analysis, s.playerColor),
        },
      }).catch((err) => console.warn('[profile] could not save the game', err));
    }

    // 2) The professor writes the review from Stockfish's findings (signed-in players).
    if (!useAuthStore.getState().user) {
      return set((st) => ({ review: { ...st.review, status: 'done', text: dict.signInForCoach } }));
    }
    try {
      let text = '';
      await streamCoach(
        {
          mode: 'review',
          ...get()._coachContext(),
          playerColor: s.playerColor === 'w' ? 'white' : 'black',
          result: get().result,
          opponent: botById(s.botId) ? `${botById(s.botId).name} (bot, ~${botById(s.botId).elo} Elo)` : `Stockfish level ${s.skill}/20`,
          movesText: analysis.movesText,
          keyMoments: analysis.keyMoments,
          stats: analysis.stats,
          opening: analysis.opening?.name || null,
          lesson: course ? { name: course.name, depth: bs.index, total: bs.total } : null,
        },
        (chunk) => {
          // Reviews only show the final answer; drop any reasoning preview.
          for (const ch of chunk) {
            if (ch === '\u0001' || ch === '\u0002') text = '';
            else text += ch;
          }
          if (myGame === gameId) set((st) => ({ review: { ...st.review, text } }));
        },
        controller.signal
      );
      if (myGame !== gameId) return;
      set((st) => ({ review: { ...st.review, status: 'done' } }));
      saveLastGame({ moves: sanMoves, playerColor: s.playerColor, result: get().result, skill: s.skill, review: text });
      // The last line of the review is the training focus: keep it as homework.
      const lines = text.split('\n').map((l) => l.trim()).filter(Boolean);
      const homework = lines[lines.length - 1];
      if (homework) set({ progress: updateProgress((p) => recordHomework(p, homework)) });
    } catch (err) {
      if (controller.signal.aborted) return;
      console.error('[review] write failed', err);
      set((st) => ({ review: { ...st.review, status: 'error', error: dict.coachError } }));
    }
  },

  _computeSuggestion() {
    if (get().botId) return set({ suggestion: null }); // bots have a fixed strength
    const s = get().stats;
    const moves = s.playerMoves || 1;
    const badRate = (s.blunder + s.mistake) / moves;
    let suggestion = null;
    if (badRate > 0.25 && get().skill > 0) suggestion = 'down';
    else if (badRate < 0.08 && s.playerMoves >= 8 && get().skill < 20) suggestion = 'up';
    set({ suggestion });
  },

  applySuggestion() {
    const s = get();
    if (s.suggestion === 'up') get().setSkill(Math.min(20, s.skill + 3));
    else if (s.suggestion === 'down') get().setSkill(Math.max(0, s.skill - 3));
    set({ suggestion: null });
  },

  dismissSuggestion() {
    set({ suggestion: null });
  },
}));

// The last finished training game, kept so it can be opened on the analysis board
// (also after a page reload).
export function saveLastGame(g) {
  try {
    localStorage.setItem('cm_last_game', JSON.stringify({ ...g, date: new Date().toISOString() }));
  } catch {
    /* ignore */
  }
}
export function loadLastGame() {
  try {
    return JSON.parse(localStorage.getItem('cm_last_game') || 'null');
  } catch {
    return null;
  }
}

// --- small pure helpers over the module-scoped `game` ---

function infoNote(title, text = '') {
  return { id: ++noteSeq, kind: 'info', title, text, streaming: false, preview: false, error: null };
}

function stopNote(n) {
  return n.streaming ? { ...n, streaming: false } : n;
}

function sanToMove(fen, san) {
  try {
    const r = new Chess(fen).move(san);
    return r ? { from: r.from, to: r.to } : null;
  } catch {
    return null;
  }
}

function negate(v) {
  return v == null ? null : -v;
}

// Convert a White-perspective score into a single centipawn number from the
// player's point of view (positive = good for the player).
function botLine(line, lang) {
  return line?.[lang] || line?.en || '';
}

function playerCpFromWhite(whiteScore, playerColor) {
  const cp = scoreToCp(whiteScore);
  return playerColor === 'w' ? cp : -cp;
}

const delay = (ms) => new Promise((r) => setTimeout(r, ms));

// A natural, human-like "thinking" time (ms) before the engine plays: a base
// pause plus jitter so it varies move to move, a little longer at higher levels,
// and extra when the position is tense (the engine is in check).
function engineThinkMs(skill) {
  return humanThinkMs(game, 1700 + skill * 60); // same human rhythm as the bots
}

function lastSan() {
  const h = game.history();
  return h.length ? h[h.length - 1] : null;
}

function buildHistory(prev = []) {
  // Rebuild a lightweight, reactive history from chess.js verbose history,
  // preserving any quality annotations we already stored by index (moves only
  // ever append, so indices are stable).
  const verbose = game.history({ verbose: true });
  return verbose.map((m, i) => ({
    san: m.san,
    from: m.from,
    to: m.to,
    color: m.color,
    quality: prev[i]?.quality,
  }));
}
