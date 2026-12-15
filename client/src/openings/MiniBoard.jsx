// A small static board (no interactivity) for opening cards: cheap to render
// dozens at once, and it follows the chosen board colours and piece set.
import { memo, useMemo } from 'react';
import { Chess } from 'chess.js';
import { usePrefs } from '../store/prefsStore.js';
import { BOARDS, pieceUrl } from '../lib/themes.js';

const FILES = 'abcdefgh';

/** FEN after playing the first `plies` SAN moves of a line. */
export function fenAfter(moves, plies = Infinity) {
  const g = new Chess();
  const list = Array.isArray(moves) ? moves : moves.split(' ');
  for (const san of list.slice(0, plies)) {
    try {
      g.move(san);
    } catch {
      break;
    }
  }
  return g.fen();
}

function MiniBoard({ fen, orientation = 'white', className = '' }) {
  const { board, pieces } = usePrefs();
  const colors = BOARDS[board] || BOARDS.green;
  const squares = useMemo(() => {
    const rows = new Chess(fen).board(); // rows[0] = rank 8
    const out = [];
    for (let r = 0; r < 8; r++) {
      for (let f = 0; f < 8; f++) {
        const rr = orientation === 'white' ? r : 7 - r;
        const ff = orientation === 'white' ? f : 7 - f;
        const p = rows[rr][ff];
        out.push({ key: FILES[ff] + (8 - rr), dark: (rr + ff) % 2 === 1, piece: p ? `${p.color}${p.type.toUpperCase()}` : null });
      }
    }
    return out;
  }, [fen, orientation]);

  return (
    <div dir="ltr" className={`grid aspect-square w-full grid-cols-8 overflow-hidden rounded-lg ring-1 ring-black/10 ${className}`}>
      {squares.map((sq) => (
        <div key={sq.key} style={{ background: sq.dark ? colors.dark : colors.light }} className="relative">
          {sq.piece && <img src={pieceUrl(pieces, sq.piece)} alt="" draggable={false} className="absolute inset-0 h-full w-full" loading="lazy" />}
        </div>
      ))}
    </div>
  );
}

export default memo(MiniBoard);
