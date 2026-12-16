// Visual insights for one move of a reviewed game, all from Stockfish's data
// and the rules of chess (no AI): what to draw on the board and a few short
// observations. Used by the review board's layers.
import { Chess } from 'chess.js';

const VALUE = { p: 1, n: 3, b: 3, r: 5, q: 9, k: 0 };
const SQUARES = [];
for (const r of '87654321') for (const f of 'abcdefgh') SQUARES.push(f + r);

export const QUALITY_BADGE = {
  brilliant: { text: '!!', color: '#14b8a6' },
  best: { text: '★', color: '#16a34a' },
  good: { text: '✓', color: '#65a30d' },
  inaccuracy: { text: '?!', color: '#ca8a04' },
  mistake: { text: '?', color: '#ea580c' },
  blunder: { text: '??', color: '#dc2626' },
};

export const COLORS = {
  best: 'rgba(34, 197, 94, 0.92)',
  threat: 'rgba(239, 68, 68, 0.9)',
  control: '#38bdf8',
  target: '#f59e0b',
  mine: 'rgba(56, 189, 248, 0.88)',
  theirs: 'rgba(244, 63, 94, 0.85)',
  capture: '#dc2626',
};

const safe = (fen) => {
  try {
    return new Chess(fen);
  } catch {
    return null;
  }
};

function material(c) {
  let w = 0;
  let b = 0;
  for (const row of c.board()) for (const p of row) if (p) (p.color === 'w' ? (w += VALUE[p.type]) : (b += VALUE[p.type]));
  return { w, b };
}

/** Squares the piece on `square` attacks in this position (any colour of target). */
function attacksOf(c, square) {
  const piece = c.get(square);
  if (!piece) return [];
  return SQUARES.filter((sq) => sq !== square && c.attackers(sq, piece.color).includes(square));
}

/** Play SAN moves from a FEN; returns verbose moves (stops at the first bad one). */
function playLine(fen, sans, max) {
  const c = safe(fen);
  if (!c) return [];
  const out = [];
  for (const san of (sans || []).slice(0, max)) {
    try {
      const m = c.move(san);
      out.push({ ...m, fenAfter: c.fen() });
    } catch {
      break;
    }
  }
  return out;
}

/**
 * @param {object} m   a reviewed move (from gameAnalysis: from, to, san, color, quality, isBest, bestUci, replyLineSan)
 * @param {string} fenBefore position before the move
 * @param {string} fenAfter  position after the move
 * @param {object} layers    { best, threat, control, line } booleans
 * @returns {{ annotations, notes: Array<{key, ...params}> }}
 */
export function moveInsights(m, fenBefore, fenAfter, layers) {
  const ann = { glows: [], control: [], rings: [], arrows: [], marks: [], badges: [] };
  const notes = [];
  const after = safe(fenAfter);
  if (!m || !after) return { annotations: ann, notes };

  // Always: the quality badge and a glow on the piece that moved.
  const qKey = m.quality === 'good' && m.isBest ? 'best' : m.quality;
  const badge = QUALITY_BADGE[qKey] || QUALITY_BADGE.good;
  ann.badges.push({ square: m.to, ...badge });
  ann.glows.push({ square: m.to, color: badge.color, pulse: qKey === 'brilliant' || qKey === 'best' });

  // The engine's better move (from the position before).
  if (layers.best && !m.isBest && m.bestUci) {
    ann.arrows.push({ from: m.bestUci.slice(0, 2), to: m.bestUci.slice(2, 4), color: COLORS.best, width: 15 });
  }

  // What the moved piece does now: squares it controls, pieces it attacks.
  const mover = after.get(m.to);
  if (mover) {
    const hits = attacksOf(after, m.to);
    const targets = hits.filter((sq) => {
      const p = after.get(sq);
      return p && p.color !== mover.color && p.type !== 'k';
    });
    if (layers.control) {
      for (const sq of hits) if (!targets.includes(sq)) ann.control.push({ square: sq, color: COLORS.control });
      for (const sq of targets) ann.rings.push({ square: sq, color: COLORS.target });
    }
    // Observations: attacks on pieces that are loose or worth more than the attacker.
    for (const sq of targets) {
      const p = after.get(sq);
      const defended = after.attackers(sq, p.color).length > 0;
      if (!defended || VALUE[p.type] > VALUE[mover.type]) notes.push({ key: defended ? 'attacksBig' : 'attacksLoose', piece: p.type, square: sq });
    }
    const before = safe(fenBefore);
    if (before && m.from && before.get(m.from)) {
      const was = attacksOf(before, m.from).length;
      const now = hits.length;
      if (now - was >= 3) notes.push({ key: 'moreSquares', n: now, was });
    }
  }

  // The opponent's best answer (the threat or the refutation) and the next moves.
  const line = playLine(fenAfter, m.replyLineSan, 4);
  const startMat = material(after);
  const side = m.color; // the side that just moved
  if (line.length) {
    const reply = line[0];
    const refutes = ['mistake', 'blunder'].includes(m.quality);
    if (layers.threat && (refutes || reply.captured || reply.san.includes('+'))) {
      // With the "next moves" layer on, the reply is already arrow 1 of the line.
      if (!layers.line) ann.arrows.push({ from: reply.from, to: reply.to, color: COLORS.threat, width: 14 });
      if (reply.captured) ann.rings.push({ square: reply.to, color: COLORS.threat });
    }
    if (layers.line) {
      line.forEach((mv, i) => {
        const mine = mv.color === side;
        ann.arrows.push({ from: mv.from, to: mv.to, color: mine ? COLORS.mine : COLORS.theirs, label: i + 1, width: 11, dashed: i > 0, opacity: 1 - i * 0.12 });
        if (mv.captured) ann.marks.push({ square: mv.to, color: COLORS.capture, text: '✕' });
      });
    }
    // Where the line wins material, and for whom.
    const endMat = material(safe(line[line.length - 1].fenAfter) || after);
    const gainForMover = side === 'w' ? endMat.w - endMat.b - (startMat.w - startMat.b) : endMat.b - endMat.w - (startMat.b - startMat.w);
    const firstCap = line.find((mv) => mv.captured);
    if (firstCap && Math.abs(gainForMover) >= 1) {
      const idx = line.indexOf(firstCap);
      notes.push({ key: gainForMover > 0 ? 'lineWins' : 'lineLoses', san: firstCap.san, n: idx + 1, pawns: Math.abs(gainForMover) });
    } else if (reply.san.includes('+') || reply.san.includes('#')) {
      notes.push({ key: 'replyCheck', san: reply.san });
    }
  }
  return { annotations: ann, notes: notes.slice(0, 3) };
}
