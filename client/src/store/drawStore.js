import { create } from 'zustand';

// Drawings the player makes on the board: arrows, circles and highlighted
// squares, in four colours. They belong to a position (the FEN's board, side to
// move and castling), so stepping back to a position shows its drawings again
// and making a move starts from a clean board.
//
//   mouse : right-click a square = circle, right-drag = arrow
//           Shift = red, Alt = blue, Shift+Alt = yellow, Ctrl/Cmd = fill the square
//           left-click on the board clears the drawings of the position
//   touch : the pen (✏️) turns taps into circles and drags into arrows
//
// shape = { kind: 'arrow', from, to, color } | { kind: 'circle'|'square', square, color }
export const DRAW_COLORS = {
  green: 'rgba(22, 163, 74, 0.82)',
  red: 'rgba(220, 38, 38, 0.82)',
  blue: 'rgba(37, 99, 235, 0.82)',
  yellow: 'rgba(234, 179, 8, 0.88)',
};
export const COLOR_KEYS = Object.keys(DRAW_COLORS);

export const posKey = (fen) => (fen || '').split(' ').slice(0, 3).join(' ');

const same = (a, b) =>
  a.kind === b.kind && (a.kind === 'arrow' ? a.from === b.from && a.to === b.to : a.square === b.square);

export const useDrawStore = create((set, get) => ({
  pen: false,
  color: 'green',
  tool: 'auto', // 'auto' (tap = circle, drag = arrow) | 'square' (tap fills a square)
  shapes: {}, // posKey -> shape[]
  undoStack: [], // [{ key, before }]

  setPen: (pen) => set({ pen }),
  setColor: (color) => set({ color }),
  setTool: (tool) => set({ tool }),

  _put(key, next) {
    const before = get().shapes[key] || [];
    set((s) => ({
      shapes: { ...s.shapes, [key]: next },
      undoStack: [...s.undoStack.slice(-49), { key, before }],
    }));
  },

  // Drawing the same shape again removes it; in another colour it recolours it.
  toggle(key, shape) {
    const list = get().shapes[key] || [];
    const i = list.findIndex((x) => same(x, shape));
    let next;
    if (i < 0) next = [...list, shape];
    else if (list[i].color === shape.color) next = list.filter((_, j) => j !== i);
    else next = list.map((x, j) => (j === i ? shape : x));
    get()._put(key, next);
  },

  clear(key) {
    if ((get().shapes[key] || []).length) get()._put(key, []);
  },

  undo() {
    const stack = get().undoStack;
    if (!stack.length) return;
    const { key, before } = stack[stack.length - 1];
    set((s) => ({ shapes: { ...s.shapes, [key]: before }, undoStack: stack.slice(0, -1) }));
  },

  // A new board screen starts empty.
  reset: () => set({ shapes: {}, undoStack: [], pen: false }),
}));
