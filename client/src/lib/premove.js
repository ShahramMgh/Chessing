// Premoves: moves queued while the opponent is thinking, played the moment it
// is your turn again (if they are still legal then).
//
// The queue is shown on a "virtual" board where every queued move has already
// been made, so a second premove starts from where the first one lands.
// Targets are generous on purpose (the opponent may still move or capture):
// rays pass through enemy pieces, and stop ON your own piece (it may be taken,
// then you recapture there) but not beyond it.

const FILES = 'abcdefgh';
const sq = (f, r) => (f >= 0 && f < 8 && r >= 0 && r < 8 ? FILES[f] + (r + 1) : null);
const fr = (s) => [FILES.indexOf(s[0]), Number(s[1]) - 1];

/** FEN -> { squares: { e4: { color, type } }, rest } */
export function parseBoard(fen) {
  const [placement, ...rest] = fen.split(' ');
  const squares = {};
  placement.split('/').forEach((row, i) => {
    let f = 0;
    for (const ch of row) {
      if (/\d/.test(ch)) f += Number(ch);
      else {
        squares[FILES[f] + (8 - i)] = { color: ch === ch.toUpperCase() ? 'w' : 'b', type: ch.toLowerCase() };
        f += 1;
      }
    }
  });
  return { squares, rest };
}

export function boardToFen({ squares, rest }) {
  const rows = [];
  for (let r = 7; r >= 0; r--) {
    let row = '';
    let empty = 0;
    for (let f = 0; f < 8; f++) {
      const p = squares[FILES[f] + (r + 1)];
      if (!p) empty += 1;
      else {
        if (empty) row += empty;
        empty = 0;
        row += p.color === 'w' ? p.type.toUpperCase() : p.type;
      }
    }
    rows.push(row + (empty || ''));
  }
  return [rows.join('/'), ...rest].join(' ');
}

// Move a piece without any legality check (castling moves the rook too, a pawn
// on the last rank becomes a queen).
function applyRaw(board, from, to) {
  const p = board.squares[from];
  if (!p) return board;
  const squares = { ...board.squares };
  delete squares[from];
  squares[to] = p.type === 'p' && (to[1] === '8' || to[1] === '1') ? { ...p, type: 'q' } : p;
  if (p.type === 'k' && from[0] === 'e' && Math.abs(FILES.indexOf(to[0]) - 4) === 2) {
    const rank = from[1];
    const [rf, rt] = to[0] === 'g' ? ['h', 'f'] : ['a', 'd'];
    if (squares[rf + rank]) {
      squares[rt + rank] = squares[rf + rank];
      delete squares[rf + rank];
    }
  }
  return { ...board, squares };
}

/** The board with every queued premove made: what the player sees. */
export function virtualBoard(fen, queue = []) {
  let b = parseBoard(fen);
  for (const m of queue) b = applyRaw(b, m.from, m.to);
  return b;
}

export function virtualFen(fen, queue = []) {
  return queue.length ? boardToFen(virtualBoard(fen, queue)) : fen;
}

const KNIGHT = [[1, 2], [2, 1], [2, -1], [1, -2], [-1, -2], [-2, -1], [-2, 1], [-1, 2]];
const KING = [[1, 0], [1, 1], [0, 1], [-1, 1], [-1, 0], [-1, -1], [0, -1], [1, -1]];
const ROOK = [[1, 0], [-1, 0], [0, 1], [0, -1]];
const BISHOP = [[1, 1], [1, -1], [-1, 1], [-1, -1]];

/** Squares a premove from `from` may go to, on the virtual board. */
export function premoveTargets(board, from, color) {
  const p = board.squares[from];
  if (!p || p.color !== color) return [];
  const [f, r] = fr(from);
  const out = [];
  const own = (s) => board.squares[s]?.color === color;
  const add = (s) => s && out.push(s);

  if (p.type === 'p') {
    const dir = color === 'w' ? 1 : -1;
    const one = sq(f, r + dir);
    if (one && !own(one)) {
      add(one);
      const start = color === 'w' ? 1 : 6;
      const two = sq(f, r + 2 * dir);
      if (r === start && two && !own(two)) add(two);
    }
    add(sq(f - 1, r + dir));
    add(sq(f + 1, r + dir));
  } else if (p.type === 'n' || p.type === 'k') {
    for (const [df, dr] of p.type === 'n' ? KNIGHT : KING) add(sq(f + df, r + dr));
    if (p.type === 'k') {
      const home = color === 'w' ? 0 : 7;
      if (f === 4 && r === home) {
        const rook = (file) => board.squares[file + (home + 1)];
        if (rook('h')?.type === 'r' && rook('h').color === color) add(sq(6, home));
        if (rook('a')?.type === 'r' && rook('a').color === color) add(sq(2, home));
      }
    }
  } else {
    const dirs = p.type === 'r' ? ROOK : p.type === 'b' ? BISHOP : [...ROOK, ...BISHOP];
    for (const [df, dr] of dirs) {
      for (let i = 1; i < 8; i++) {
        const s = sq(f + df * i, r + dr * i);
        if (!s) break;
        out.push(s);
        if (own(s)) break;
      }
    }
  }
  return [...new Set(out)].filter((s) => s !== from).map((to) => ({ to, capture: false, premove: true }));
}

export const MAX_PREMOVES = 6;
