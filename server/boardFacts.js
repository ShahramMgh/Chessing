// Board facts for the coach, computed from FENs with chess.js.
// ------------------------------------------------------------------
// The language model cannot see the board. Everything it may say about where a
// piece stands, what attacks a square or what a reply threatens is written out
// here, so it never has to guess (the "knight on c3" that was never there).

import { Chess } from 'chess.js';

const LETTER = { k: 'K', q: 'Q', r: 'R', b: 'B', n: 'N', p: '' };
const NAME = { k: 'king', q: 'queen', r: 'rook', b: 'bishop', n: 'knight', p: 'pawn' };
const VALUE = { p: 1, n: 3, b: 3, r: 5, q: 9, k: 100 };
const SIDE = { w: 'White', b: 'Black' };
const SQUARE_RE = /(?<![a-z0-9])([a-h])([1-8])(?![0-9])/gi;

export function chessOrNull(fen) {
  if (typeof fen !== 'string' || fen.length > 100) return null;
  try {
    return new Chess(fen);
  } catch {
    return null;
  }
}

const label = (p, sq) => `${LETTER[p.type] || ''}${sq}`; // Nf3, e5 (pawns by square)

function pieces(c) {
  const out = [];
  for (const row of c.board()) for (const p of row) if (p) out.push(p);
  return out;
}

/** "White: Kg1 Qd1 ... pawns a2 b4; Black: ..." */
export function pieceList(c) {
  const order = 'kqrbnp';
  return ['w', 'b']
    .map((color) => {
      const mine = pieces(c)
        .filter((p) => p.color === color)
        .sort((a, b) => order.indexOf(a.type) - order.indexOf(b.type));
      const officers = mine.filter((p) => p.type !== 'p').map((p) => label(p, p.square));
      const pawns = mine.filter((p) => p.type === 'p').map((p) => p.square).sort();
      return `${SIDE[color]}: ${officers.join(' ')}${pawns.length ? `, pawns ${pawns.join(' ')}` : ''}`;
    })
    .join('\n');
}

/** Squares named in a question. */
export function squaresIn(text = '') {
  return [...new Set([...String(text).matchAll(SQUARE_RE)].map((m) => (m[1] + m[2]).toLowerCase()))].slice(0, 4);
}

const hitters = (c, sq, color) => c.attackers(sq, color).map((s) => label(c.get(s), s));

/** "b4: White pawn. Hit by White: none. Hit by Black: Nc6." */
export function squareFact(c, sq) {
  const p = c.get(sq);
  const who = p ? `${SIDE[p.color]} ${NAME[p.type]}` : 'empty';
  const w = hitters(c, sq, 'w');
  const b = hitters(c, sq, 'b');
  let note = '';
  if (p && p.type !== 'k') {
    const own = p.color === 'w' ? w : b;
    const enemy = p.color === 'w' ? b : w;
    if (enemy.length && !own.length) note = ` Not defended: it can be taken for free unless a tactic follows.`;
    else if (!own.length) note = ' Not defended (but not attacked).';
  }
  return `${sq}: ${who}. White pieces that hit it: ${w.join(' ') || 'none'}. Black pieces that hit it: ${b.join(' ') || 'none'}.${note}`;
}

/** Move-number prefix for the side to move in this FEN: "14." or "13...". */
export function numberPrefix(fen) {
  const [, turn, , , , full] = fen.split(' ');
  return `${full || '?'}${turn === 'b' ? '...' : '.'}`;
}

/** Play UCI moves from a FEN and return numbered SAN ("14.Nd4 Bc8 15.Nb3"); stops at the first illegal one. */
export function uciLineSan(fen, ucis = [], max = 6) {
  const c = chessOrNull(fen);
  if (!c) return '';
  const out = [];
  for (const u of ucis.slice(0, max)) {
    if (typeof u !== 'string' || !/^[a-h][1-8][a-h][1-8][qrbn]?$/.test(u)) break;
    const prefix = c.turn() === 'w' ? `${c.moveNumber()}.` : out.length ? '' : `${c.moveNumber()}...`;
    let m;
    try {
      m = c.move({ from: u.slice(0, 2), to: u.slice(2, 4), promotion: u[4] });
    } catch {
      break;
    }
    out.push(`${prefix}${m.san}`);
  }
  return out.join(' ');
}

/** What a move does on the board right after it is played: check, pieces it now hits, loose enemy pieces. */
export function moveEffect(c, m) {
  const mover = m.color;
  const enemy = mover === 'w' ? 'b' : 'w';
  const bits = [];
  if (m.captured) bits.push(`takes the ${NAME[m.captured]} on ${m.to}`);
  if (c.inCheck()) bits.push('gives check');
  const hits = pieces(c)
    .filter((p) => p.color === enemy && p.type !== 'k' && c.attackers(p.square, mover).includes(m.to))
    .sort((a, b) => VALUE[b.type] - VALUE[a.type])
    .map((p) => label(p, p.square));
  if (hits.length) bits.push(`the ${NAME[m.piece]} on ${m.to} now hits ${hits.join(', ')}`);
  const loose = pieces(c)
    .filter((p) => p.color === enemy && p.type !== 'k' && p.type !== 'p')
    .filter((p) => c.attackers(p.square, mover).length && !c.attackers(p.square, enemy).length)
    .map((p) => label(p, p.square));
  if (loose.length) bits.push(`${SIDE[enemy]} pieces attacked and undefended: ${loose.join(', ')}`);
  return bits.join('; ');
}

function verdict(diff) {
  // diff: how much better (+) or worse (-) the checked move is for its mover, in centipawns.
  if (diff >= 50) return 'better than the game move';
  if (diff > -40) return 'about as good as the game move';
  if (diff > -100) return 'slightly worse than the game move';
  if (diff > -250) return 'clearly worse than the game move';
  return 'much worse than the game move (it loses)';
}

/**
 * Render the client's Stockfish probes. Moves are re-played here with chess.js,
 * so only legal moves and their real consequences reach the prompt.
 */
export function probesText(probes = []) {
  if (!Array.isArray(probes)) return '';
  const out = [];
  for (const pr of probes.slice(0, 3)) {
    const c = chessOrNull(pr?.fen);
    if (!c || typeof pr.move !== 'string') continue;
    const mover = c.turn();
    const prefix = numberPrefix(pr.fen);
    let m;
    try {
      m = c.move({ from: pr.move.slice(0, 2), to: pr.move.slice(2, 4), promotion: pr.move[4] });
    } catch {
      continue;
    }
    const sign = mover === 'w' ? 1 : -1;
    const evalAfter = String(pr.evalAfter || '?').slice(0, 30);
    let line = `- ${prefix}${m.san} by ${SIDE[mover]} (${moveEffect(c, m) || 'quiet move'}). Eval after it (White's view): ${evalAfter}.`;
    if (pr.played && typeof pr.played.move === 'string') {
      const g = chessOrNull(pr.fen);
      let gm = null;
      try {
        gm = g?.move({ from: pr.played.move.slice(0, 2), to: pr.played.move.slice(2, 4), promotion: pr.played.move[4] });
      } catch {
        gm = null;
      }
      if (gm) {
        const diff = sign * ((Number(pr.cpAfter) || 0) - (Number(pr.played.cpAfter) || 0));
        const ge = moveEffect(g, gm);
        line += ` The game move was ${prefix}${gm.san}${ge ? ` (${ge})` : ''}, eval after it: ${String(pr.played.evalAfter || '?').slice(0, 30)}. So ${m.san} is ${verdict(diff)}.`;
      }
    }
    const reply = Array.isArray(pr.reply) ? pr.reply : [];
    if (reply.length) {
      line += ` Best answer to it: ${uciLineSan(c.fen(), reply, 6)}.`;
      const r = chessOrNull(c.fen());
      try {
        const rm = r.move({ from: reply[0].slice(0, 2), to: reply[0].slice(2, 4), promotion: reply[0][4] });
        const eff = moveEffect(r, rm);
        if (eff) line += ` After ${rm.san}: ${eff}.`;
      } catch {
        /* the reply line is optional */
      }
    }
    out.push(line);
  }
  return out.join('\n');
}

/** The learner's earlier questions with the coach's answers. */
export function threadText(thread = []) {
  if (!Array.isArray(thread)) return '';
  return thread
    .slice(-3)
    .map((t) => `Learner: "${String(t?.q || '').slice(0, 300)}"\nCoach: "${String(t?.a || '').slice(0, 400) || '(no answer)'}"`)
    .join('\n');
}
