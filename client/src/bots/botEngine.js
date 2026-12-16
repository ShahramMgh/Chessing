// How a bot chooses its move.
//
// Stockfish (full strength) lists the best few candidate moves with scores.
// The bot then picks among them like a human of its rating would:
//  - weaker bots search shallower, tolerate bigger losses and sometimes blunder;
//  - each personality adds a preference (captures, checks, attacking the king,
//    trading down, quiet development...) that tilts the choice inside that
//    tolerance, so two bots of the same rating play recognisably differently;
//  - the opening comes from the bot's own repertoire while the game follows it.
import { Chess } from 'chess.js';
import { uciToMove } from '../engine/uci.js';

const VALUE = { p: 1, n: 3, b: 3, r: 5, q: 9, k: 0 };

/** Strength parameters derived from the bot's rating. */
export function strengthFor(elo) {
  const e = Math.max(300, Math.min(2900, elo));
  return {
    depth: Math.round(Math.max(1, Math.min(18, 1 + (e - 300) / 160))), // 400→2, 1200→7, 2000→12, 2800→17
    multipv: e >= 2600 ? 3 : e >= 1800 ? 4 : 6,
    // Largest loss (centipawns) the bot accepts for a move it "likes".
    tolerance: Math.max(0, Math.round((2500 - e) / 7)), // 400→300, 1200→186, 2000→71, 2500+→0
    // Chance of an outright blunder (random legal move) on any move.
    blunder: Math.max(0, Math.min(0.4, (1500 - e) / 2500)), // 400→0.4, 800→0.28, 1200→0.12, 1500+→0
    // Chance of seeing a forced mate it has.
    seesMate: Math.min(1, 0.35 + (e - 300) / 1500),
    // Randomness when picking among acceptable moves (higher = more random).
    temperature: Math.max(8, (2600 - e) / 6),
  };
}

// Style weights: how many centipawns a feature is "worth" to this personality.
const STYLES = {
  chaotic: { random: 1, flankPawn: 40, capture: 20 },
  greedy: { capture: 90, materialGain: 60 },
  aggressive: { check: 45, capture: 25, towardKing: 18, advance: 10, queenOut: 20 },
  solid: { castle: 70, retreat: 8, trade: 25, kingShield: 30, check: -10 },
  positional: { develop: 30, center: 20, castle: 40, quiet: 15, queenOut: -30 },
  trickster: { check: 40, attackBig: 45, capture: 10 },
  grinder: { trade: 45, kingActive: 30, castle: 25, pawnPush: 10 },
  tactician: { check: 25, capture: 25, attackBig: 25 },
  universal: { develop: 15, center: 10, castle: 20 },
  romantic: { check: 50, towardKing: 25, advance: 15, develop: 20, capture: 10, castle: -10 },
  hypermodern: { develop: 25, quiet: 25, castle: 35, center: -15, queenOut: -25 },
  machine: {},
};

/**
 * Choose the bot's move.
 * @param {object} bot      roster entry (elo, style, book)
 * @param {Chess}  game     current game (not modified)
 * @param {object} engine   StockfishEngine (analyze)
 * @returns {Promise<string|null>} SAN or {from,to,promotion} accepted by chess.js
 */
export async function chooseBotMove(bot, game, engine) {
  const book = bookMove(bot, game);
  if (book) return book;

  const st = strengthFor(bot.elo);
  const legal = game.moves({ verbose: true });
  if (!legal.length) return null;

  // Outright blunder: the weakest bots sometimes play almost anything.
  if (Math.random() < st.blunder) {
    const weights = legal.map((m) => 1 + (bot.style === 'greedy' && m.captured ? 4 : 0) + (m.captured ? 1 : 0));
    return pickWeighted(legal, weights);
  }

  const { lines } = await engine.analyze(game.fen(), { multipv: st.multipv, depth: st.depth });
  const cands = lines.filter((l) => l.move);
  if (!cands.length) return pickWeighted(legal, legal.map(() => 1));

  const best = cands[0].sortValue;
  // A forced mate: strong bots always take it, weak ones may overlook it.
  if (cands[0].mate > 0 && Math.random() < st.seesMate) return uciToMove(cands[0].move);

  const weights = STYLES[bot.style] || {};
  const scored = [];
  for (const c of cands) {
    const mv = verbose(game, c.move);
    if (!mv) continue;
    const loss = Math.max(0, best - c.sortValue);
    // Never "choose" to walk into a mate unless it is the only kind of move left.
    if (c.mate !== null && c.mate < 0 && best > -50000) continue;
    const bonus = styleBonus(mv, game, weights);
    if (loss > st.tolerance + Math.max(0, bonus)) continue;
    scored.push({ c, score: -loss + bonus });
  }
  if (!scored.length) return uciToMove(cands[0].move);

  // Soft choice: better-scored moves are likelier, never certain (except for the strongest).
  const top = Math.max(...scored.map((s) => s.score));
  const w = scored.map((s) => Math.exp((s.score - top) / st.temperature));
  return uciToMove(pickWeighted(scored, w).c.move);
}

/** Next move from the bot's repertoire if the game so far matches a book line. */
export function bookMove(bot, game) {
  if (!bot.book?.length) return null;
  const played = game.history();
  // Only from the normal start position (not a set-up position).
  try {
    const replay = new Chess();
    for (const m of played) replay.move(m);
    if (replay.fen() !== game.fen()) return null;
  } catch {
    return null;
  }
  const options = [];
  for (const line of bot.book) {
    const seq = line.split(/\s+/);
    if (seq.length <= played.length) continue;
    if (played.every((m, i) => m === seq[i])) options.push(seq[played.length]);
  }
  if (!options.length) return null;
  const san = options[Math.floor(Math.random() * options.length)];
  try {
    const probe = new Chess(game.fen());
    return probe.move(san) ? san : null;
  } catch {
    return null;
  }
}

function verbose(game, uci) {
  try {
    const probe = new Chess(game.fen());
    return probe.move(uciToMove(uci));
  } catch {
    return null;
  }
}

/** Personality preference for a move, in centipawns. */
function styleBonus(mv, game, w) {
  let b = 0;
  const me = mv.color;
  const rankOf = (sq) => Number(sq[1]);
  const fileOf = (sq) => sq.charCodeAt(0) - 97;
  const forward = me === 'w' ? rankOf(mv.to) - rankOf(mv.from) : rankOf(mv.from) - rankOf(mv.to);
  const ply = game.history().length;

  if (w.random) b += Math.random() * 60;
  if (mv.captured) {
    b += w.capture || 0;
    const gain = VALUE[mv.captured] - VALUE[mv.piece];
    if (gain > 0) b += (w.materialGain || 0) * gain / 3;
    if (Math.abs(gain) <= 0 && VALUE[mv.captured] >= 3) b += w.trade || 0; // even exchange
  }
  if (mv.san.includes('+')) b += w.check || 0;
  if (mv.flags.includes('k') || mv.flags.includes('q')) b += w.castle || 0;
  if (forward > 0) b += (w.advance || 0) * Math.min(forward, 3) / 3;
  if (forward < 0) b += w.retreat || 0;
  if (!mv.captured && !mv.san.includes('+')) b += w.quiet || 0;
  if (mv.piece === 'q' && ply < 12) b += w.queenOut || 0;
  if (mv.piece === 'p') {
    b += w.pawnPush || 0;
    if (fileOf(mv.to) <= 1 || fileOf(mv.to) >= 6) b += w.flankPawn || 0;
  }
  // Development: a minor piece leaving its home rank in the opening.
  const home = me === 'w' ? '1' : '8';
  if ((mv.piece === 'n' || mv.piece === 'b') && mv.from[1] === home && ply < 20) b += w.develop || 0;
  if (['d4', 'e4', 'd5', 'e5', 'c4', 'c5', 'f4', 'f5'].includes(mv.to) && ply < 24) b += w.center || 0;

  // Squares near the enemy king / own king.
  const after = new Chess(mv.after);
  const board = after.board();
  let enemyKing = null;
  let ownKing = null;
  for (const row of board)
    for (const p of row) {
      if (p?.type === 'k') (p.color === me ? (ownKing = p.square) : (enemyKing = p.square));
    }
  const dist = (a, c) => Math.max(Math.abs(fileOf(a) - fileOf(c)), Math.abs(rankOf(a) - rankOf(c)));
  if (enemyKing && w.towardKing && mv.piece !== 'k') {
    const closer = dist(mv.from, enemyKing) - dist(mv.to, enemyKing);
    if (closer > 0) b += w.towardKing * Math.min(closer, 3) / 2;
  }
  if (ownKing && w.kingShield && mv.piece === 'p' && dist(mv.from, ownKing) <= 1) b -= w.kingShield; // don't loosen the king
  if (w.kingActive && mv.piece === 'k' && countMaterial(board) <= 26 && enemyKing) {
    b += w.kingActive * (dist(mv.from, 'e4') > dist(mv.to, 'e4') ? 1 : 0);
  }
  // Attacking the queen or a rook with a cheaper piece (threats, traps).
  if (w.attackBig) {
    const hits = board
      .flat()
      .filter((p) => p && p.color !== me && VALUE[p.type] >= 5 && VALUE[p.type] > VALUE[mv.piece])
      .some((p) => after.attackers(p.square, me).includes(mv.to));
    if (hits) b += w.attackBig;
  }
  return b;
}

function countMaterial(board) {
  let n = 0;
  for (const row of board) for (const p of row) if (p && p.type !== 'p' && p.type !== 'k') n += VALUE[p.type];
  return n;
}

function pickWeighted(items, weights) {
  const total = weights.reduce((a, b) => a + b, 0);
  let r = Math.random() * total;
  for (let i = 0; i < items.length; i++) {
    r -= weights[i];
    if (r <= 0) return items[i];
  }
  return items[items.length - 1];
}

/**
 * Think time (ms) so a bot feels like a person across the board: quick in the
 * opening and on obvious recaptures, slower in complicated positions, now and
 * then a long think, and stronger bots take a little longer overall.
 */
export function botThinkMs(bot, game) {
  return humanThinkMs(game, 1500 + Math.min(1500, bot.elo * 0.6));
}

export function humanThinkMs(game, base) {
  const ply = game.history().length;
  const moves = game.moves({ verbose: true });
  const last = game.history({ verbose: true }).pop();
  let t = base * (0.65 + Math.random() * 0.7);
  if (ply < 8) t *= 0.45; // known opening moves come quickly
  else if (ply < 16) t *= 0.75;
  // An obvious recapture or a forced reply is played fast.
  const recapture = last?.captured && moves.some((m) => m.to === last.to && m.captured);
  if (moves.length <= 2) t *= 0.5;
  else if (recapture && Math.random() < 0.7) t *= 0.55;
  else if (moves.length > 35 || game.inCheck()) t *= 1.25; // lots to calculate
  if (ply >= 16 && Math.random() < 0.12) t *= 1.9; // the occasional deep think
  return Math.round(Math.max(700, Math.min(7000, t)));
}
