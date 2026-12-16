// Move-quality classification — engine-only, instant, no LLM involved.
//
// We convert centipawn evaluations into a win probability (a Lichess-style
// logistic model) and classify a move by how much win probability the mover
// gave up compared to the best available move. Win% is far more meaningful than
// raw centipawns: losing 200cp when you're already +900 barely matters, but
// losing 200cp near equality is a real blunder.

import { Chess } from 'chess.js';

const MATE_CP = 100000;

/** Piece values in pawns, for the light "was this a sacrifice?" heuristic. */
const PIECE_VALUE = { p: 1, n: 3, b: 3, r: 5, q: 9, k: 0 };

/**
 * Collapse a normalised score {cp, mate} into a single centipawn number.
 * Mate is treated as a huge value so it saturates the win-probability curve.
 * @param {{cp:number|null, mate:number|null}} score
 */
export function scoreToCp(score) {
  if (!score) return 0;
  if (score.mate != null) return score.mate > 0 ? MATE_CP : -MATE_CP;
  return Math.max(-MATE_CP, Math.min(MATE_CP, score.cp ?? 0));
}

/**
 * Win probability in [0,1] for the side the centipawns are measured from.
 * Constant is Lichess's fitted value.
 * @param {number} cp centipawns from the perspective of the side to move
 */
export function winProbability(cp) {
  return 1 / (1 + Math.exp(-0.00368208 * cp));
}

/**
 * Classify a played move.
 *
 * @param {object} args
 * @param {{cp:number|null,mate:number|null}} args.beforeScore best score available BEFORE the move, from the mover's perspective
 * @param {{cp:number|null,mate:number|null}} args.afterScore  score AFTER the move, already flipped to the mover's perspective
 * @param {boolean} args.isBestMove whether the played move matched the engine's #1 choice
 * @param {object} [args.playedMove] chess.js move object (has .piece, .captured)
 * @returns {{key:'brilliant'|'good'|'inaccuracy'|'mistake'|'blunder', winLoss:number, cpLoss:number, isBest:boolean}}
 */
export function classifyMove({ beforeScore, afterScore, isBestMove, playedMove }) {
  const beforeCp = scoreToCp(beforeScore);
  const afterCp = scoreToCp(afterScore);

  const winBefore = winProbability(beforeCp);
  const winAfter = winProbability(afterCp);
  // The engine's own first choice never loses anything: a gap between the two
  // evaluations is only search noise (the next position was searched apart).
  const winLoss = isBestMove ? 0 : Math.max(0, (winBefore - winAfter) * 100); // percentage points
  const cpLoss = isBestMove ? 0 : Math.max(0, beforeCp - afterCp);

  let key;
  if (winLoss >= 30) key = 'blunder';
  else if (winLoss >= 15) key = 'mistake';
  else if (winLoss >= 8) key = 'inaccuracy';
  else key = 'good';

  // Brilliant (as on chess.com): a real sacrifice that is also the engine's
  // choice (or within 1 point of win chance), leaves you at least equal, and is
  // played when you were not already winning easily. A capture that simply wins
  // material, or a safe trade, is never brilliant.
  if (
    key === 'good' &&
    (isBestMove || winLoss <= 1) &&
    afterCp >= -50 &&
    beforeCp <= 400 &&
    isSacrifice(playedMove)
  ) {
    key = 'brilliant';
  }

  return { key, winLoss, cpLoss, isBest: !!isBestMove };
}

/**
 * Did the move really give up material? Static exchange on the destination
 * square: the opponent captures with their cheapest piece, we may recapture,
 * and either side can stop when continuing would lose. A sacrifice is a move
 * that loses at least two pawns of material this way (a minor piece for a pawn,
 * the exchange or more), counting what the move itself captured.
 * @param {object} [move] chess.js move object (has .after, .piece, .captured, .to)
 */
export function isSacrifice(move) {
  if (!move?.after || !move.piece || move.piece === 'k') return false;
  const captured = move.captured ? PIECE_VALUE[move.captured] : 0;
  return captured - exchangeGain(move.after, move.to, PIECE_VALUE[move.piece]) <= -2;
}

/** Material the side to move can win by capturing on `square` (>= 0). */
function exchangeGain(fen, square, targetValue) {
  let c;
  try {
    c = new Chess(fen);
  } catch {
    return 0;
  }
  const gains = []; // value won by each capture in the sequence
  let onSquare = targetValue;
  for (let i = 0; i < 12; i++) {
    const caps = c.moves({ verbose: true }).filter((m) => m.to === square && m.captured);
    if (!caps.length) break;
    caps.sort((a, b) => PIECE_VALUE[a.piece] - PIECE_VALUE[b.piece] || (a.piece === 'k') - (b.piece === 'k'));
    const m = caps[0];
    gains.push(onSquare);
    onSquare = m.piece === 'k' ? 100 : PIECE_VALUE[m.piece] + (m.promotion ? PIECE_VALUE[m.promotion] - 1 : 0);
    c.move(m.san);
  }
  // Back up the sequence: each side only captures if it pays.
  let v = 0;
  for (let i = gains.length - 1; i >= 0; i--) v = Math.max(0, gains[i] - v);
  return v;
}


// ---------------------------------------------------------------------------
// Finer grades (as on chess.com) on top of the five base qualities above, and
// accuracy as lichess computes it. The base `quality` stays for older code;
// `grade` is what the review boards show.

/** Display order, best first. */
export const GRADE_ORDER = ['brilliant', 'great', 'best', 'excellent', 'good', 'book', 'inaccuracy', 'mistake', 'miss', 'blunder'];

/**
 * @param {object} a
 * @param {string} a.key        base quality from classifyMove
 * @param {number} a.winLoss    win chance lost, in points
 * @param {boolean} a.isBest    the engine's first choice
 * @param {number|null} a.gap   win points between the engine's best and second-best move (null without MultiPV 2)
 * @param {number|null} a.secondWin win chance (0..100) after the second-best move
 * @param {boolean} a.recapture the move takes back on the square the opponent just captured on
 * @param {number} a.legal      number of legal moves
 * @param {boolean} a.book      still inside known opening theory
 * @param {number} a.prevLoss   win points the opponent's previous move gave away
 */
export function gradeMove({ key, winLoss, isBest, gap, secondWin, recapture, legal, book, prevLoss }) {
  if (key === 'brilliant') return 'brilliant';
  if (key === 'blunder') return 'blunder';
  if (key === 'mistake' || key === 'inaccuracy') {
    // A chance the opponent handed over, and this move gave most of it back.
    if (prevLoss >= 15 && winLoss >= 10) return 'miss';
    return key;
  }
  if (book) return 'book';
  // The only good move: everything else is much worse, and it is not just a
  // forced recapture or the only legal move, and the game was not won anyway.
  if (isBest && gap != null && gap >= 15 && secondWin != null && secondWin < 85 && !recapture && legal > 1) return 'great';
  if (isBest || winLoss < 0.5) return 'best';
  if (winLoss < 2.5) return 'excellent';
  return 'good';
}

/** Lichess move accuracy from the win points lost (0..100). */
export function moveAccuracy(winLoss) {
  const a = 103.1668100711649 * Math.exp(-0.04354415386753951 * winLoss) - 3.166924740191411 + 1;
  return Math.max(0, Math.min(100, a));
}

const stdDev = (xs) => {
  const m = xs.reduce((a, b) => a + b, 0) / xs.length;
  return Math.sqrt(xs.reduce((a, b) => a + (b - m) ** 2, 0) / xs.length);
};

/**
 * Game accuracy per side, the lichess way: each move's accuracy, averaged with
 * weights that grow where the game was sharp (win chances moving a lot), then
 * blended with the harmonic mean so a few big errors count properly.
 * @param {number[]} whiteWin win chance for White (0..100) of every position, start included
 * @param {Array<{color:'w'|'b', winLoss:number}>} moves
 * @returns {{w:number|null, b:number|null}}
 */
export function gameAccuracy(whiteWin, moves) {
  const n = whiteWin.length;
  if (n < 2) return { w: null, b: null };
  const ws = Math.max(2, Math.min(8, Math.floor(n / 10)));
  const windows = [];
  for (let i = 0; i < Math.min(ws, n) - 2; i++) windows.push(whiteWin.slice(0, ws));
  for (let i = 0; i + ws <= n; i++) windows.push(whiteWin.slice(i, i + ws));
  const weights = windows.map((w) => Math.max(0.5, Math.min(12, stdDev(w))));
  const out = {};
  for (const side of ['w', 'b']) {
    let wsum = 0;
    let wacc = 0;
    let hsum = 0;
    let count = 0;
    moves.forEach((m, i) => {
      if (m.color !== side) return;
      const acc = moveAccuracy(m.winLoss);
      const w = weights[i] ?? 1;
      wsum += w;
      wacc += acc * w;
      hsum += 1 / Math.max(acc, 1);
      count++;
    });
    out[side] = count ? Math.round(((wacc / wsum + count / hsum) / 2) * 10) / 10 : null;
  }
  return out;
}
