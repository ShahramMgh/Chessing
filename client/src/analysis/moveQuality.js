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
  const winLoss = Math.max(0, (winBefore - winAfter) * 100); // percentage points
  const cpLoss = Math.max(0, beforeCp - afterCp);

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

