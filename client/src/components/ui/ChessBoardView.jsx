import { createContext, useContext, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import BoardAnnotations from './BoardAnnotations.jsx';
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
}) {
  const [selected, setSelected] = useState(null);
  const [hints, setHints] = useState([]);
  const { board, pieces, coords, animations, moveSpeed } = usePrefs();
  const colors = BOARDS[board] || BOARDS.green;
  const inCheck = useMemo(() => checkSquare(fen), [fen]);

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
  }, [fen]);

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
    return styles;
  }, [lastMove, selected, hints, markSquares, inCheck]);

  const grain = colors.texture
    ? { backgroundImage: 'repeating-linear-gradient(100deg, rgba(255,255,255,0.05) 0 2px, rgba(0,0,0,0.04) 2px 5px)' }
    : {};

  const tryMove = (from, to) => {
    const ok = interactive ? onMove(from, to) : false;
    setSelected(null);
    setHints([]);
    return ok;
  };

  const handleSquareClick = (square) => {
    if (!interactive) return;
    if (selected && hints.some((h) => h.to === square)) return tryMove(selected, square);
    const moves = legalTargets(square);
    if (moves.length) {
      setSelected(square);
      setHints(moves);
    } else {
      setSelected(null);
      setHints([]);
    }
  };

  return (
    <div
      ref={wrapRef}
      className={`board-ltr ${size ? '' : 'w-full'} ${framed ? 'rounded-2xl bg-gradient-to-b from-white/[0.06] to-transparent p-2 ring-1 ring-white/10' : ''}`}
      style={size ? { width: size, height: size } : undefined}
    >
      <div className="relative" style={{ width: boardWidth, height: boardWidth }}>
      <PieceFx.Provider value={fx}>
      <Chessboard
        position={fen}
        boardWidth={boardWidth}
        boardOrientation={orientation}
        arePiecesDraggable={interactive}
        onPieceDrop={(from, to) => tryMove(from, to)}
        onSquareClick={handleSquareClick}
        onPieceDragBegin={(_piece, square) => {
          if (!interactive) return;
          setSelected(square);
          setHints(legalTargets(square));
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
      </div>
    </div>
  );
}

const FRAMED_STYLE = { borderRadius: '10px', overflow: 'hidden', boxShadow: '0 30px 70px -20px rgba(0,0,0,0.7)' };
const FLAT_STYLE = { borderRadius: '6px', overflow: 'hidden' };
const tint = (c) => `linear-gradient(${c}, ${c})`;
// Put a new image layer on top of a square's existing overlay, if any.
const layer = (img, prev) => (prev?.backgroundImage ? `${img}, ${prev.backgroundImage}` : img);
