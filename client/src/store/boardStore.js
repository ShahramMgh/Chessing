import { create } from 'zustand';
import { Chess } from 'chess.js';

// The free analysis board: a tree of moves (main line + variations) from any
// starting position. Kept in this browser so a reload does not lose the work.
//
// node = { id, parent, children: [ids], san, uci, fen, ply }   (root: san null)
const KEY = 'cm_board_v1';
export const START_FEN = new Chess().fen();

let nextId = 1;
const newId = () => `n${nextId++}`;

function rootTree(fen) {
  const id = newId();
  return { rootId: id, nodes: { [id]: { id, parent: null, children: [], san: null, uci: null, fen, ply: 0 } }, currentId: id };
}

function plyOf(fen) {
  const [, turn, , , , full] = fen.split(' ');
  return (Number(full) - 1) * 2 + (turn === 'b' ? 1 : 0);
}

function load() {
  try {
    const saved = JSON.parse(localStorage.getItem(KEY) || 'null');
    if (saved?.nodes?.[saved.rootId] && saved.nodes[saved.currentId]) {
      nextId = Math.max(0, ...Object.keys(saved.nodes).map((k) => Number(k.slice(1)) || 0)) + 1;
      return saved;
    }
  } catch {
    /* start fresh */
  }
  return rootTree(START_FEN);
}

function save(st) {
  try {
    localStorage.setItem(KEY, JSON.stringify({ rootId: st.rootId, nodes: st.nodes, currentId: st.currentId }));
  } catch {
    /* storage full: the board still works */
  }
}

// Add a move as a child of `parentId` (or reuse the child that already has it).
function addMove(nodes, parentId, move) {
  const parent = nodes[parentId];
  const c = new Chess(parent.fen);
  let res;
  try {
    res = c.move(move);
  } catch {
    return null;
  }
  if (!res) return null;
  const uci = res.from + res.to + (res.promotion || '');
  const existing = parent.children.find((id) => nodes[id].uci === uci);
  if (existing) return { nodes, id: existing, res };
  const id = newId();
  const node = { id, parent: parentId, children: [], san: res.san, uci, fen: c.fen(), ply: parent.ply + 1 };
  return { nodes: { ...nodes, [id]: node, [parentId]: { ...parent, children: [...parent.children, id] } }, id, res };
}

export const useBoardStore = create((set, get) => ({
  ...load(),
  orientation: 'white',

  _commit(patch) {
    set(patch);
    save(get());
  },

  current() {
    const s = get();
    return s.nodes[s.currentId];
  },

  /** Play a move from the current node ({from,to,promotion} or SAN). Returns chess.js' move or null. */
  play(move) {
    const s = get();
    const r = addMove(s.nodes, s.currentId, typeof move === 'string' ? move : { promotion: 'q', ...move });
    if (!r) return null;
    get()._commit({ nodes: r.nodes, currentId: r.id });
    return r.res;
  },

  /** Play a list of UCI moves (an engine line) up to and including index `upto`. */
  playLine(uciMoves, upto = uciMoves.length - 1) {
    let { nodes, currentId } = get();
    for (const u of uciMoves.slice(0, upto + 1)) {
      const r = addMove(nodes, currentId, { from: u.slice(0, 2), to: u.slice(2, 4), promotion: u[4] || 'q' });
      if (!r) break;
      nodes = r.nodes;
      currentId = r.id;
    }
    get()._commit({ nodes, currentId });
  },

  goto(id) {
    if (get().nodes[id]) get()._commit({ currentId: id });
  },
  back() {
    const n = get().current();
    if (n.parent) get()._commit({ currentId: n.parent });
  },
  forward() {
    const n = get().current();
    if (n.children[0]) get()._commit({ currentId: n.children[0] });
  },
  first() {
    get()._commit({ currentId: get().rootId });
  },
  last() {
    const { nodes } = get();
    let n = get().current();
    while (n.children[0]) n = nodes[n.children[0]];
    get()._commit({ currentId: n.id });
  },

  /** Remove a move and everything after it. */
  remove(id) {
    const { nodes, rootId, currentId } = get();
    const n = nodes[id];
    if (!n || id === rootId) return;
    const drop = new Set();
    const walk = (x) => {
      drop.add(x);
      nodes[x].children.forEach(walk);
    };
    walk(id);
    const next = {};
    for (const [k, v] of Object.entries(nodes)) if (!drop.has(k)) next[k] = v;
    next[n.parent] = { ...next[n.parent], children: next[n.parent].children.filter((c) => c !== id) };
    get()._commit({ nodes: next, currentId: drop.has(currentId) ? n.parent : currentId });
  },

  /** Make a variation the main line at its branching point. */
  promote(id) {
    const { nodes } = get();
    let n = nodes[id];
    // climb to the first node that is not already its parent's main move
    while (n.parent && nodes[n.parent].children[0] === n.id) n = nodes[n.parent];
    if (!n.parent) return;
    const p = nodes[n.parent];
    const children = [n.id, ...p.children.filter((c) => c !== n.id)];
    get()._commit({ nodes: { ...nodes, [p.id]: { ...p, children } } });
  },

  /** Start over from a position (a FEN), optionally with moves (SAN) and a ply to show. */
  open({ fen = START_FEN, moves = [], ply = null } = {}) {
    const t = rootTree(fen);
    t.nodes[t.rootId].ply = plyOf(fen);
    let nodes = t.nodes;
    let at = t.rootId;
    const path = [at];
    for (const san of moves) {
      const r = addMove(nodes, at, san);
      if (!r) break;
      nodes = r.nodes;
      at = r.id;
      path.push(at);
    }
    const show = ply == null ? path[path.length - 1] : path[Math.max(0, Math.min(path.length - 1, ply))];
    get()._commit({ rootId: t.rootId, nodes, currentId: show });
  },

  /** Load a PGN (main line). Returns false if it does not parse. */
  loadPgn(pgn) {
    const c = new Chess();
    try {
      c.loadPgn(pgn.trim());
    } catch {
      return false;
    }
    const moves = c.history();
    const header = c.header?.() || c.getHeaders?.() || {};
    const fen = header.FEN || START_FEN;
    get().open({ fen, moves });
    return true;
  },

  /** Load a FEN. Returns false if it is not a legal position. */
  loadFen(fen) {
    try {
      new Chess(fen.trim());
    } catch {
      return false;
    }
    get().open({ fen: fen.trim() });
    return true;
  },

  flip() {
    set({ orientation: get().orientation === 'white' ? 'black' : 'white' });
  },
  setOrientation(orientation) {
    set({ orientation });
  },

  /** The path from the root to the current node: [root, ..., current]. */
  path() {
    const { nodes } = get();
    const out = [];
    let n = get().current();
    while (n) {
      out.unshift(n);
      n = n.parent ? nodes[n.parent] : null;
    }
    return out;
  },

  /** PGN of the whole tree, variations in parentheses. */
  pgn() {
    const { nodes, rootId } = get();
    const root = nodes[rootId];
    const num = (n, force) => {
      const moveNo = Math.floor(n.ply / 2) + 1; // n.ply is after the move
      const white = n.ply % 2 === 1;
      return white ? `${moveNo}. ` : force ? `${moveNo - 1}... ` : '';
    };
    const line = (parentId, force) => {
      const p = nodes[parentId];
      if (!p.children.length) return '';
      const [main, ...vars] = p.children.map((id) => nodes[id]);
      let out = num(main, force) + main.san;
      for (const v of vars) {
        const rest = line(v.id, false);
        out += ` (${num(v, true)}${v.san}${rest ? ' ' + rest : ''})`;
      }
      const rest = line(main.id, vars.length > 0);
      return rest ? `${out} ${rest}` : out;
    };
    const head = root.fen !== START_FEN ? `[SetUp "1"]\n[FEN "${root.fen}"]\n\n` : '';
    return head + line(rootId, true);
  },
}));
