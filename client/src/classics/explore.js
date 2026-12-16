// "What if?" on a famous game: you play a different move, Stockfish judges it
// and shows what would happen (its best answer, the better move, mates).
import { Chess } from 'chess.js';
import { getEngine } from '../engine/stockfishEngine.js';
import { classifyMove, gradeMove, scoreToCp, winProbability } from '../analysis/moveQuality.js';
import { levelParams } from '../analysis/engineLevels.js';
import { pvToSan, toWhiteScore } from '../lib/chessUtils.js';
import { formatEval } from '../lib/i18n.js';

const negate = (s) => ({ cp: s.cp == null ? null : -s.cp, mate: s.mate == null ? null : -s.mate });
const memo = new Map();

async function look(fen, multipv, level) {
  const p = levelParams(level);
  // Live answers: the chosen depth, but never more than ~4 s a position.
  const opts = { depth: Math.min(p.depth, 22), multipv, movetime: Math.min(p.movetime, 4000) };
  const key = `${fen}|${opts.depth}|${multipv}`;
  if (memo.has(key)) return memo.get(key);
  const pos = new Chess(fen);
  let out;
  if (pos.isCheckmate()) out = { score: { cp: -100000, mate: null }, mated: true, pv: [], lines: [] };
  else if (pos.isDraw() || pos.isStalemate()) out = { score: { cp: 0, mate: null }, pv: [], lines: [], drawn: true };
  else {
    const e = getEngine();
    await e.init();
    const res = await e.analyze(fen, { ...opts, multipv: Math.min(multipv, pos.moves().length) });
    const top = res.lines[0] || { cp: 0, mate: null, pv: [] };
    out = { score: { cp: top.cp, mate: top.mate }, pv: top.pv || [], best: top.move, second: res.lines[1] ? { cp: res.lines[1].cp, mate: res.lines[1].mate } : null, legal: pos.moves().length };
  }
  memo.set(key, out);
  return out;
}

/** Text of an evaluation for White ("+1.2", "#", "Mate in 3"). */
function evalText(fen, r) {
  if (r.mated) return '#';
  return formatEval(toWhiteScore(fen, r.score));
}

/**
 * Judge a move you tried. mv is a chess.js verbose move (has before/after).
 * @returns {Promise<object>} grade, eval texts, better move and line, the
 *   engine's answer line, and mate info for the side that would be mated.
 */
export async function judgeTry(mv, level) {
  const before = await look(mv.before, 2, level);
  const after = await look(mv.after, 1, level);
  const isBest = !!before.best && before.best.slice(0, 4) === mv.from + mv.to;
  const q = classifyMove({ beforeScore: before.score, afterScore: negate(after.score), isBestMove: isBest, playedMove: mv });
  const bestWin = winProbability(scoreToCp(before.score)) * 100;
  const secondWin = before.second ? winProbability(scoreToCp(before.second)) * 100 : null;
  const grade = gradeMove({ key: q.key, winLoss: q.winLoss, isBest, gap: secondWin == null ? null : bestWin - secondWin, secondWin, recapture: false, legal: before.legal ?? 2, book: false, prevLoss: 0 });
  // Mate after the move: who mates, in how many moves (from the mover's view).
  let mate = null;
  if (after.mated) mate = { by: mv.color, in: 0 };
  else if (after.score.mate != null) mate = { by: after.score.mate > 0 ? (mv.color === 'w' ? 'b' : 'w') : mv.color, in: Math.abs(after.score.mate) };
  return {
    key: `${mv.before}|${mv.san}`,
    grade,
    quality: q.key,
    winLoss: q.winLoss,
    isBest,
    evalBefore: evalText(mv.before, before),
    evalAfter: evalText(mv.after, after),
    bestUci: before.best || null,
    bestSan: before.best ? pvToSan(mv.before, [before.best], 1)[0] : null,
    bestLineSan: pvToSan(mv.before, before.pv, 8),
    replyLineSan: pvToSan(mv.after, after.pv, 10),
    replyUci: after.pv.slice(0, 10),
    bestUciLine: before.pv.slice(0, 8),
    mate,
  };
}

/** SAN line from a FEN as UCI moves (for the preview board). */
export function sanToUci(fen, sans) {
  const c = new Chess(fen);
  const out = [];
  for (const s of sans || []) {
    try {
      const m = c.move(s);
      out.push(m.from + m.to + (m.promotion || ''));
    } catch {
      break;
    }
  }
  return out;
}
