// Full-game Stockfish analysis, shared by the post-game review and the
// move-by-move analysis board. Stockfish evaluates every position; every move is
// then classified from those numbers (no LLM involved here).
import { Chess } from 'chess.js';
import { getEngine, engineIsFast } from '../engine/stockfishEngine.js';
import { classifyMove, gradeMove, gameAccuracy, moveAccuracy, scoreToCp, winProbability } from './moveQuality.js';
import { detectOpening } from './openings.js';
import { toWhiteScore, pvToSan } from '../lib/chessUtils.js';
import { formatEval } from '../lib/i18n.js';

export const MAX_REPORTED_CP_LOSS = 1500; // mate swings are reported as "1500+" centipawns
const MATE_CP = 100000;

const negate = (v) => (v == null ? null : -v);
const GRADE_KEYS = ['brilliant', 'great', 'best', 'excellent', 'good', 'book', 'inaccuracy', 'mistake', 'miss', 'blunder'];
// Evaluations already computed in this tab (same position and settings).
const EVAL_MEMO = new Map();

/**
 * Game phase of a position: 'endgame' once little non-pawn material is left
 * (N/B = 3, R = 5, Q = 9; at most 26 points for both sides together),
 * 'opening' for the first 12 moves, otherwise 'middlegame'.
 */
export function phaseOf(fen, ply) {
  const pieces = fen.split(' ')[0];
  const value = { n: 3, b: 3, r: 5, q: 9 };
  let material = 0;
  for (const ch of pieces.toLowerCase()) material += value[ch] || 0;
  if (material <= 26) return 'endgame';
  return ply <= 24 ? 'opening' : 'middlegame';
}

/**
 * Compact per-player summary of an analysed game, stored on the server for the
 * profile statistics. `color` is the player's side.
 */
export function summarizeAnalysis(analysis, color) {
  const mine = analysis.statsBySide[color];
  const theirs = analysis.statsBySide[color === 'w' ? 'b' : 'w'];
  return {
    color,
    accuracy: mine.accuracy,
    opponentAccuracy: theirs.accuracy,
    avgLoss: mine.avgLoss,
    moves: mine.moves,
    counts: { brilliant: mine.brilliant, good: mine.good, inaccuracy: mine.inaccuracy, mistake: mine.mistake, blunder: mine.blunder },
    phases: mine.phases,
    opening: analysis.opening ? { name: analysis.opening.name, eco: analysis.opening.eco } : null,
  };
}

/** Depth of the per-position pass for each coaching depth. */
// Full-game pass: deeper with the multi-threaded engine (same wait for the learner).
export const PASS_DEPTH = engineIsFast() ? { fast: 15, deep: 18 } : { fast: 11, deep: 14 };

/**
 * @param {string[]} sanMoves         the game, in SAN
 * @param {'w'|'b'|null} learnerColor  whose moves are "the learner's" (null = both, e.g. spectating)
 * @param {{depth?:number, onProgress?:(done:number,total:number)=>void, isCancelled?:()=>boolean}} opts
 * @returns {Promise<null | {fens:string[], moves:object[], evals:object[], keyMoments:object[],
 *   stats:object, movesText:string, opening:{name,eco}|null, whiteCurve:number[]}>}
 */
export async function analyzeGame(sanMoves, learnerColor, opts = {}) {
  const { depth = PASS_DEPTH.fast, multipv = 1, movetime = null, onProgress, isCancelled } = opts;
  const engine = getEngine();
  await engine.init();

  const replay = new Chess();
  const fens = [replay.fen()];
  const verbose = [];
  for (const san of sanMoves) {
    const m = replay.move(san);
    verbose.push(m);
    fens.push(replay.fen());
  }

  // 1) One evaluation per position (side-to-move view). From the last position
  // back to the first, keeping the engine's memory: what it found at the end
  // (a mate, a won ending) then helps it judge the earlier moves correctly.
  const evals = new Array(fens.length);
  for (let k = 0; k < fens.length; k++) {
    const i = fens.length - 1 - k;
    if (isCancelled?.()) return null;
    const pos = new Chess(fens[i]);
    const legal = pos.moves().length;
    const memo = `${fens[i]}|${depth}|${multipv}|${movetime}`;
    if (pos.isCheckmate()) evals[i] = { score: { cp: -MATE_CP, mate: null }, pv: [], best: null, mated: true, legal: 0 };
    else if (pos.isDraw() || pos.isStalemate()) evals[i] = { score: { cp: 0, mate: null }, pv: [], best: null, legal };
    else if (EVAL_MEMO.has(memo)) evals[i] = EVAL_MEMO.get(memo);
    else {
      const res = await engine.analyze(fens[i], { depth, multipv: Math.min(multipv, legal), movetime, keepHash: k > 0 });
      const top = res.lines[0] || { cp: 0, mate: null, pv: [], move: null };
      const second = res.lines[1] || null;
      evals[i] = {
        score: { cp: top.cp, mate: top.mate },
        pv: top.pv || [],
        best: top.move,
        second: second ? { cp: second.cp, mate: second.mate } : null,
        depth: res.depth,
        legal,
      };
      if (EVAL_MEMO.size > 4000) EVAL_MEMO.clear();
      EVAL_MEMO.set(memo, evals[i]);
    }
    onProgress?.(k + 1, fens.length);
  }

  // White-perspective eval of position i, as text and as a clamped number for the graph.
  const whiteScore = (i) => (evals[i].mated ? null : toWhiteScore(fens[i], evals[i].score));
  const evalText = (i) => {
    if (evals[i].mated) return '#';
    return formatEval(whiteScore(i));
  };
  const whiteCurve = fens.map((fen, i) => {
    if (evals[i].mated) return new Chess(fen).turn() === 'w' ? -10 : 10;
    const s = whiteScore(i);
    if (s.mate != null) return s.mate > 0 ? 10 : -10;
    return Math.max(-10, Math.min(10, (s.cp || 0) / 100));
  });

  // 2) Classify every move.
  const bookPlies = detectOpening(sanMoves)?.plies || 0;
  let prevLoss = 0;
  const moves = verbose.map((m, i) => {
    const q = classifyMove({
      beforeScore: evals[i].score,
      afterScore: { cp: negate(evals[i + 1].score.cp), mate: negate(evals[i + 1].score.mate) },
      isBestMove: !!evals[i].best && evals[i].best.slice(0, 4) === m.from + m.to,
      playedMove: m,
    });
    const e = evals[i];
    const bestWin = winProbability(scoreToCp(e.score)) * 100;
    const secondWin = e.second ? winProbability(scoreToCp(e.second)) * 100 : null;
    const prev = verbose[i - 1];
    const grade = gradeMove({
      key: q.key,
      winLoss: q.winLoss,
      isBest: q.isBest,
      gap: secondWin == null ? null : bestWin - secondWin,
      secondWin,
      recapture: !!(prev?.captured && m.captured && prev.to === m.to),
      legal: e.legal ?? 2,
      book: i < bookPlies,
      prevLoss,
    });
    prevLoss = q.winLoss;
    return {
      ply: i + 1,
      moveNumber: Math.ceil((i + 1) / 2),
      color: m.color,
      san: m.san,
      from: m.from,
      to: m.to,
      byLearner: learnerColor ? m.color === learnerColor : true,
      phase: phaseOf(fens[i], i + 1),
      quality: q.key,
      grade,
      accuracy: Math.round(moveAccuracy(q.winLoss)),
      isBest: q.isBest,
      winLoss: q.winLoss,
      cpLoss: Math.min(Math.round(q.cpLoss), MAX_REPORTED_CP_LOSS),
      evalBefore: evalText(i),
      evalAfter: evalText(i + 1),
      bestUci: evals[i].best,
      bestSan: q.isBest ? m.san : pvToSan(fens[i], evals[i].pv, 1)[0] || null,
      bestLineSan: pvToSan(fens[i], evals[i].pv, 6),
      replyLineSan: pvToSan(fens[i + 1], evals[i + 1].pv, 6),
    };
  });

  const movesText = moves.map((m) => `${m.color === 'w' ? `${m.moveNumber}. ` : ''}${m.san} (${m.evalAfter})`).join(' ');

  const errors = (list, n) =>
    list
      .filter((m) => ['inaccuracy', 'mistake', 'blunder'].includes(m.quality))
      .sort((a, b) => b.winLoss - a.winLoss)
      .slice(0, n);
  const keyMoments = [
    ...errors(moves.filter((m) => m.byLearner), 4),
    ...errors(moves.filter((m) => !m.byLearner), 2),
  ].sort((a, b) => a.ply - b.ply);

  // Accuracy the lichess way (see gameAccuracy). Phases use the plain average
  // of move accuracies.
  const whiteWin = fens.map((fen, i) => {
    if (evals[i].mated) return new Chess(fen).turn() === 'w' ? 0 : 100;
    const s = whiteScore(i);
    return winProbability(scoreToCp(s)) * 100;
  });
  const sideAccuracy = gameAccuracy(whiteWin, moves);
  const accuracyOf = (list) =>
    list.length ? Math.round(list.reduce((a, m) => a + moveAccuracy(m.winLoss), 0) / list.length) : null;
  const gradeCounts = (list) => Object.fromEntries(GRADE_KEYS.map((g) => [g, list.filter((m) => m.grade === g).length]));
  const statsFor = (list) => {
    const count = (k) => list.filter((m) => m.quality === k).length;
    return {
      phases: Object.fromEntries(
        ['opening', 'middlegame', 'endgame'].map((ph) => {
          const part = list.filter((m) => m.phase === ph);
          return [ph, { accuracy: accuracyOf(part), moves: part.length }];
        })
      ),
      moves: list.length,
      accuracy: !list.length ? 0 : list.every((m) => m.color === list[0].color) ? Math.round(sideAccuracy[list[0].color] ?? 0) : accuracyOf(list),
      grades: gradeCounts(list),
      avgLoss: list.length ? Math.round(list.reduce((a, m) => a + m.cpLoss, 0) / list.length) : 0,
      brilliant: count('brilliant'),
      good: count('good'),
      inaccuracy: count('inaccuracy'),
      mistake: count('mistake'),
      blunder: count('blunder'),
    };
  };

  return {
    fens,
    moves,
    evals,
    keyMoments,
    stats: statsFor(moves.filter((m) => m.byLearner)),
    statsBySide: { w: statsFor(moves.filter((m) => m.color === 'w')), b: statsFor(moves.filter((m) => m.color === 'b')) },
    movesText,
    opening: detectOpening(sanMoves),
    whiteCurve,
    accuracy: sideAccuracy,
    engine: { depth, multipv, movetime },
  };
}
