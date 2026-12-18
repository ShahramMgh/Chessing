// Ground a learner's question in Stockfish's verdict.
// ------------------------------------------------------------------
// "Why didn't the knight take b4?" is about a move that was NOT played. The
// language model cannot calculate it, so we find the moves the question is about
// (squares and SAN it names), let Stockfish play each one out, and send the
// result: how it compares with the move actually played, and the best reply.

import { Chess } from 'chess.js';

const SQUARE_RE = /(?<![a-z0-9])([a-h])([1-8])(?![0-9])/gi;
const SAN_RE = /(?<![A-Za-z0-9])(O-O-O|O-O|[KQRBN][a-h]?[1-8]?x?[a-h][1-8]|[a-h]x[a-h][1-8](?:=[QRBN])?|[a-h][1-8]=[QRBN])(?![0-9])/g;

/** Squares and SAN moves named in the question (lower-cased squares, as-written SAN). */
export function questionMentions(question = '') {
  const q = String(question);
  const squares = [...new Set([...q.matchAll(SQUARE_RE)].map((m) => (m[1] + m[2]).toLowerCase()))];
  const sans = [...new Set([...q.matchAll(SAN_RE)].map((m) => m[1]))];
  return { squares, sans };
}

const clean = (san) => san.replace(/[+#!?]/g, '');

/**
 * Candidate moves the question may be about, best match first.
 * @param {Array} verbose  game.history({ verbose: true })
 * @param {string} question
 * @param {number} [plies] how many earlier positions to search, besides the current one
 * @returns {Array<{ fen, uci, san, played: null | { uci, san } }>}
 */
export function probeCandidates(verbose, currentFen, question, plies = 2) {
  const { squares, sans } = questionMentions(question);
  if (!squares.length && !sans.length) return [];
  const wanted = new Set(sans.map(clean));

  // Positions: now, then before each of the last `plies` moves (with the move played there).
  const spots = [{ fen: currentFen, played: null, age: 0 }];
  for (let i = 1; i <= plies && verbose.length - i >= 0; i++) {
    const mv = verbose[verbose.length - i];
    if (!mv?.before) break;
    spots.push({ fen: mv.before, played: { uci: mv.from + mv.to + (mv.promotion || ''), san: mv.san }, age: i });
  }

  const scored = [];
  for (const spot of spots) {
    let moves;
    try {
      moves = new Chess(spot.fen).moves({ verbose: true });
    } catch {
      continue;
    }
    for (const m of moves) {
      const uci = m.from + m.to + (m.promotion || '');
      if (spot.played && uci === spot.played.uci) continue; // that one happened: it is the comparison
      let score = 0;
      if (wanted.has(clean(m.san))) score = 10;
      else if (squares.includes(m.from) && squares.includes(m.to)) score = 7;
      else if (squares.includes(m.to) && m.captured) score = 4;
      else if (squares.includes(m.to) && squares.length === 1) score = 2;
      if (!score) continue;
      // Prefer the position right before the last move: "why didn't Black ..." is the usual question.
      score -= spot.age === 1 ? 0 : spot.age === 0 ? 0.5 : 1;
      scored.push({ score, fen: spot.fen, uci, san: m.san, played: spot.played });
    }
  }
  scored.sort((a, b) => b.score - a.score);
  return scored.filter((c) => c.score >= 1.5).slice(0, 3);
}

/**
 * Let Stockfish judge each candidate against the move played in that position.
 * @param {Array} candidates  from probeCandidates
 * @param {(fen:string, opts:object)=>Promise<{white:object, top:object}>} analyzeWhite
 * @param {(score:object)=>string} formatEval
 * @param {number} depth
 */
export async function runProbes(candidates, analyzeWhite, formatEval, depth) {
  const memo = new Map();
  const judge = async (fen, uci) => {
    const c = new Chess(fen);
    try {
      c.move({ from: uci.slice(0, 2), to: uci.slice(2, 4), promotion: uci[4] });
    } catch {
      return null;
    }
    const after = c.fen();
    if (memo.has(after)) return memo.get(after);
    let out;
    if (c.isCheckmate()) out = { evalText: c.turn() === 'w' ? 'checkmate, Black wins' : 'checkmate, White wins', cp: c.turn() === 'w' ? -100000 : 100000, mate: 0, pv: [] };
    else if (c.isDraw() || c.isStalemate()) out = { evalText: '0.00', cp: 0, mate: null, pv: [] };
    else {
      const a = await analyzeWhite(after, { depth, multipv: 1 });
      out = { evalText: formatEval(a.white), cp: a.white.cp, mate: a.white.mate, pv: (a.top.pv || []).slice(0, 8) };
    }
    memo.set(after, out);
    return out;
  };

  const probes = [];
  for (const cand of candidates) {
    const mine = await judge(cand.fen, cand.uci);
    if (!mine) continue;
    const game = cand.played ? await judge(cand.fen, cand.played.uci) : null;
    probes.push({
      fen: cand.fen,
      move: cand.uci,
      evalAfter: mine.evalText,
      cpAfter: whiteCp(mine),
      reply: mine.pv,
      played: cand.played && game ? { move: cand.played.uci, evalAfter: game.evalText, cpAfter: whiteCp(game) } : null,
    });
  }
  return probes;
}

// A single White-view number for comparisons (mate counted as a huge score).
function whiteCp(e) {
  if (e.mate === 0) return e.cp; // checkmate on the board: cp already holds the sign
  if (e.mate != null) return e.mate > 0 ? 100000 - e.mate : -100000 - e.mate;
  return e.cp ?? 0;
}
