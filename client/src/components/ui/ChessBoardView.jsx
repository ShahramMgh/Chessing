import { createContext, useContext, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import BoardAnnotations from './BoardAnnotations.jsx';
import BoardDrawing from './BoardDrawing.jsx';
import { useDrawStore, DRAW_COLORS, posKey } from '../../store/drawStore.js';
import { virtualBoard, virtualFen, premoveTargets, MAX_PREMOVES } from '../../lib/premove.js';
import { Chessboard } from 'react-chessboard';
import { Chess } from 'chess.js';
import { usePrefs } from '../../store/prefsStore.js';
import { BOARDS, PIECE_CODES, pieceUrl } from '../../lib/themes.js';

// Feedback drawn on the piece itself: a soft coloured outline that follows
// the piece's shape (square -> { color, pulse }).
const PieceFx = createContext(null);

function FxPiece({ set, code, square, squareWidth, isDragging }) {
  const fx = useContext(PieceFx)?.[square];
  const on = fx && !isDragging;
  return (
    <img
      src={pieceUrl(set, code)}
      alt=""
      draggable={false}
      className={on ? `piece-fx${fx.pulse ? ' piece-fx-pulse' : ''}` : undefined}
      style={{ width: squareWidth, height: squareWidth, display: 'block', ...(on ? { '--fx': fx.color } : null) }}
    />
  );
}

// Piece renderers for the chosen set (cached per set: react-chessboard compares by identity).
const pieceCache = {};
function piecesFor(set) {
  if (!pieceCache[set]) {
    pieceCache[set] = Object.fromEntries(
      PIECE_CODES.map((code) => [code, (p) => <FxPiece set={set} code={code} {...p} />])
    );
  }
  return pieceCache[set];
}

// The square of the king in check, if any.
function checkSquare(fen) {
  try {
    const c = new Chess(fen);
    if (!c.inCheck()) return null;
    const turn = c.turn();
    for (const row of c.board()) for (const p of row) if (p && p.type === 'k' && p.color === turn) return p.square;
  } catch {
    /* invalid or partial FEN: no highlight */
  }
  return null;
}

// A reusable board: drag-and-drop AND click-to-move, legal-move dots, last-move
// highlight and arrows. Used by training, online games and the analysis board.
// react-chessboard renders LTR, so it is wrapped to stay immune to RTL pages.
//
// Props:
//   fen, orientation ('white'|'black'), arrows ([[from,to,color]]), lastMove ({from,to})
//   interactive (bool), legalTargets(square) -> [{to, capture}], onMove(from,to) -> bool
//   markSquares ({ [square]: style }) extra square styles (e.g. a threatened piece)
//   annotations: teaching visuals drawn over the board (see BoardAnnotations.jsx)
//   drawable: the player can draw arrows, circles and squares (see drawStore.js)
//   premove: { color, queue: [{from,to}], onChange(queue) } lets that side queue
//            moves while the other side is to move; the owner plays them.
export default function ChessBoardView({
  fen,
  orientation = 'white',
  arrows = [],
  lastMove = null,
  interactive = false,
  legalTargets = () => [],
  onMove = () => false,
  markSquares = null,
  annotations = null,
  size = null,
  framed = true,
  drawable = true,
  premove = null,
}) {
  const [selected, setSelected] = useState(null);
  const [hints, setHints] = useState([]);
  const { board, pieces, coords, animations, moveSpeed } = usePrefs();
  const colors = BOARDS[board] || BOARDS.green;
  const inCheck = useMemo(() => checkSquare(fen), [fen]);

  // Premove mode: the other side is to move, so our moves are queued and shown
  // on a virtual board where they are already made.
  const queue = premove?.queue || [];
  const premoving = !!premove && (fen.split(' ')[1] || 'w') !== premove.color;
  const shownFen = useMemo(() => (premoving ? virtualFen(fen, queue) : fen), [premoving, fen, queue]);
  const vBoard = useMemo(() => (premoving ? virtualBoard(fen, queue) : null), [premoving, fen, queue]);
  const targetsOf = (square) =>
    premoving ? (queue.length >= MAX_PREMOVES ? [] : premoveTargets(vBoard, square, premove.color)) : legalTargets(square);
  const cancelPremoves = () => queue.length && premove.onChange([]);

  // The player's drawings for this position.
  const key = posKey(fen);
  const shapes = useDrawStore((st) => (drawable ? st.shapes[key] : null)) || NONE;
  const pen = useDrawStore((st) => st.pen) && drawable;
  const [preview, setPreview] = useState(null);
  useEffect(() => (drawable ? () => useDrawStore.getState().reset() : undefined), [drawable]);

  // Measure the framed wrapper so the board fills it exactly (react-chessboard
  // needs an explicit pixel width). The p-2 padding is 8px each side.
  // With `size` the parent decides (phone layout); otherwise measure before the
  // first paint and ignore 1px jitters, so the board never flashes or twitches.
  const pad = framed ? 16 : 0;
  const wrapRef = useRef(null);
  const [measured, setMeasured] = useState(0);
  useLayoutEffect(() => {
    if (size) return;
    const el = wrapRef.current;
    if (!el) return;
    const measure = () => {
      const w = Math.max(240, Math.floor(el.clientWidth - pad));
      setMeasured((old) => (Math.abs(old - w) < 2 ? old : w));
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, [size, pad]);
  const boardWidth = size ? Math.floor(size - pad) : measured || 240;

  // Clear any selection whenever the position changes.
  useEffect(() => {
    setSelected(null);
    setHints([]);
  }, [shownFen]);

  // Glows become outlines on the pieces; the rest is drawn over the board.
  const fx = useMemo(() => {
    if (!annotations?.glows?.length) return null;
    return Object.fromEntries(annotations.glows.map((g) => [g.square, { color: g.color, pulse: g.pulse }]));
  }, [annotations]);
  const drawn = useMemo(() => (annotations ? { ...annotations, glows: [] } : null), [annotations]);

  const squareStyles = useMemo(() => {
    const styles = {};
    if (lastMove) {
      // Overlays use backgroundImage only (never the `background` shorthand),
      // so they tint the square colour and combine with the dots below.
      const hl = { backgroundImage: tint('rgba(255, 214, 10, 0.38)') };
      styles[lastMove.from] = { ...hl };
      styles[lastMove.to] = { ...hl };
    }
    if (inCheck) styles[inCheck] = { ...styles[inCheck], animation: 'check-pulse 1.2s ease-in-out infinite', boxShadow: 'inset 0 0 22px 8px rgba(239,68,68,0.85)' };
    if (selected) styles[selected] = { ...styles[selected], backgroundImage: tint('rgba(255, 214, 10, 0.5)') };
    for (const h of hints) {
      styles[h.to] = h.capture
        ? { ...styles[h.to], backgroundImage: layer('radial-gradient(circle, transparent 58%, rgba(0,0,0,0.22) 59%)', styles[h.to]) }
        : { ...styles[h.to], backgroundImage: layer('radial-gradient(circle, rgba(0,0,0,0.2) 17%, transparent 18%)', styles[h.to]) };
    }
    for (const [sq, st] of Object.entries(markSquares || {})) styles[sq] = { ...styles[sq], ...st };
    // Queued premoves: both squares of each, in indigo.
    for (const m of premoving ? queue : []) {
      for (const sq of [m.from, m.to]) styles[sq] = { ...styles[sq], backgroundImage: layer(tint('rgba(99, 102, 241, 0.5)'), styles[sq]) };
    }
    // Filled squares drawn by the player sit under the pieces.
    for (const sh of shapes) {
      if (sh.kind !== 'square') continue;
      styles[sh.square] = { ...styles[sh.square], backgroundImage: layer(tint(sh.color.replace(/[\d.]+\)$/, '0.55)')), styles[sh.square]) };
    }
    return styles;
  }, [lastMove, selected, hints, markSquares, inCheck, premoving, queue, shapes]);

  const grain = colors.texture
    ? { backgroundImage: 'repeating-linear-gradient(100deg, rgba(255,255,255,0.05) 0 2px, rgba(0,0,0,0.04) 2px 5px)' }
    : {};

  const canAct = interactive || premoving;
  const tryMove = (from, to) => {
    let ok = false;
    if (premoving) {
      ok = targetsOf(from).some((h) => h.to === to);
      if (ok) premove.onChange([...queue, { from, to }]);
    } else if (interactive) ok = onMove(from, to);
    setSelected(null);
    setHints([]);
    return ok;
  };

  const handleSquareClick = (square) => {
    if (!canAct) return;
    if (selected && hints.some((h) => h.to === square)) return tryMove(selected, square);
    const moves = targetsOf(square);
    if (moves.length) {
      setSelected(square);
      setHints(moves);
    } else {
      setSelected(null);
      setHints([]);
      if (premoving) cancelPremoves(); // a click elsewhere cancels the queue
    }
  };

  // ---- drawing: right button (any time) or the pen (touch) ----
  const boardRef = useRef(null);
  const squareAt = (x, y) => {
    const r = boardRef.current?.getBoundingClientRect();
    if (!r) return null;
    const col = Math.floor(((x - r.left) / r.width) * 8);
    const row = Math.floor(((y - r.top) / r.height) * 8);
    if (col < 0 || col > 7 || row < 0 || row > 7) return null;
    return orientation === 'white' ? 'abcdefgh'[col] + (8 - row) : 'abcdefgh'[7 - col] + (row + 1);
  };
  const startDraw = (e, viaPen) => {
    const from = squareAt(e.clientX, e.clientY);
    if (!from) return;
    const st = useDrawStore.getState();
    const color = DRAW_COLORS[
      e.shiftKey && e.altKey ? 'yellow' : e.shiftKey ? 'red' : e.altKey ? 'blue' : st.color
    ];
    const fill = viaPen ? st.tool === 'square' : e.ctrlKey || e.metaKey;
    const shapeFor = (to) =>
      !to || to === from ? { kind: fill ? 'square' : 'circle', square: from, color } : { kind: 'arrow', from, to, color };
    setPreview(shapeFor(from));
    const move = (ev) => setPreview(shapeFor(squareAt(ev.clientX, ev.clientY)));
    const up = (ev) => {
      window.removeEventListener('pointermove', move);
      window.removeEventListener('pointerup', up);
      window.removeEventListener('pointercancel', cancel);
      setPreview(null);
      const to = squareAt(ev.clientX, ev.clientY);
      if (to) useDrawStore.getState().toggle(key, shapeFor(to));
    };
    const cancel = () => {
      window.removeEventListener('pointermove', move);
      window.removeEventListener('pointerup', up);
      window.removeEventListener('pointercancel', cancel);
      setPreview(null);
    };
    window.addEventListener('pointermove', move);
    window.addEventListener('pointerup', up);
    window.addEventListener('pointercancel', cancel);
  };
  const onPointerDownCapture = (e) => {
    if (!drawable) return;
    if (e.button === 2) {
      e.preventDefault();
      e.stopPropagation();
      if (premoving) cancelPremoves();
      setSelected(null);
      setHints([]);
      startDraw(e, false);
    } else if (e.button === 0 && shapes.length && !pen) {
      useDrawStore.getState().clear(key); // like lichess: a left click wipes the drawings
    }
  };

  return (
    <div
      ref={wrapRef}
      className={`board-ltr ${size ? '' : 'w-full'} ${framed ? 'rounded-2xl bg-gradient-to-b from-white/[0.06] to-transparent p-2 ring-1 ring-white/10' : ''}`}
      style={size ? { width: size, height: size } : undefined}
    >
      <div
        ref={boardRef}
        className="relative"
        style={{ width: boardWidth, height: boardWidth }}
        onPointerDownCapture={onPointerDownCapture}
        onContextMenu={drawable ? (e) => e.preventDefault() : undefined}
      >
      <PieceFx.Provider value={fx}>
      <Chessboard
        position={shownFen}
        boardWidth={boardWidth}
        boardOrientation={orientation}
        arePiecesDraggable={canAct && !pen}
        isDraggablePiece={({ piece }) => !premoving || piece[0] === premove.color}
        areArrowsAllowed={false}
        onPieceDrop={(from, to) => tryMove(from, to)}
        onSquareClick={handleSquareClick}
        onPieceDragBegin={(_piece, square) => {
          if (!canAct) return;
          setSelected(square);
          setHints(targetsOf(square));
        }}
        customArrows={arrows}
        customArrowColor="rgba(255, 170, 0, 0.85)"
        customSquareStyles={squareStyles}
        customPieces={piecesFor(pieces)}
        showBoardNotation={coords}
        customBoardStyle={framed ? FRAMED_STYLE : FLAT_STYLE}
        customDarkSquareStyle={{ backgroundColor: colors.dark, ...grain }}
        customLightSquareStyle={{ backgroundColor: colors.light, ...grain }}
        customDropSquareStyle={{ boxShadow: 'inset 0 0 0 4px rgba(255,255,255,0.75)' }}
        animationDuration={animations ? moveSpeed : 0}
      />
      </PieceFx.Provider>
      <BoardAnnotations annotations={drawn} orientation={orientation} />
      <BoardDrawing shapes={shapes} preview={preview} orientation={orientation} />
      {pen && (
        // The pen catches every touch, so a drag draws instead of moving a piece.
        <div
          className="absolute inset-0 z-30 cursor-crosshair"
          style={{ touchAction: 'none' }}
          onPointerDown={(e) => {
            e.preventDefault();
            startDraw(e, true);
          }}
        />
      )}
      </div>
    </div>
  );
}

const NONE = [];
const FRAMED_STYLE = { borderRadius: '10px', overflow: 'hidden', boxShadow: '0 30px 70px -20px rgba(0,0,0,0.7)' };
const FLAT_STYLE = { borderRadius: '6px', overflow: 'hidden' };
const tint = (c) => `linear-gradient(${c}, ${c})`;
// Put a new image layer on top of a square's existing overlay, if any.
const layer = (img, prev) => (prev?.backgroundImage ? `${img}, ${prev.backgroundImage}` : img);
