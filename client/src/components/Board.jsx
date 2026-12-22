import { useMemo } from 'react';
import { useGameStore } from '../store/gameStore.js';
import ChessBoardView from './ui/ChessBoardView.jsx';
import { usePrefs } from '../store/prefsStore.js';

// Training board: a note's plan arrows (violet, on request), the lesson's next
// book move (gold), the hint (green, on request) and the threat (red, on request).
export default function Board({ size = null }) {
  const fen = useGameStore((s) => s.fen);
  const playerColor = useGameStore((s) => s.playerColor);
  const lastMove = useGameStore((s) => s.lastMove);
  const arrows = useGameStore((s) => s.coach.arrows);
  const hintArrow = useGameStore((s) => s.hintArrow);
  const bookArrow = useGameStore((s) => s.bookArrow);
  const threat = useGameStore((s) => s.threat);
  const onPlayerDrop = useGameStore((s) => s.onPlayerDrop);
  const movesFrom = useGameStore((s) => s.movesFrom);
  const status = useGameStore((s) => s.status);
  const premoves = useGameStore((s) => s.premoves);
  const setPremoves = useGameStore((s) => s.setPremoves);
  const premoveOn = usePrefs((p) => p.premove);
  const premove = useMemo(
    () => (premoveOn && status === 'playing' ? { color: playerColor, queue: premoves, onChange: setPremoves } : null),
    [premoveOn, status, playerColor, premoves, setPremoves]
  );

  const allArrows = useMemo(() => {
    const a = [...(arrows || [])];
    if (bookArrow) a.push([bookArrow.from, bookArrow.to, 'rgba(234, 179, 8, 0.95)']);
    if (hintArrow) a.push([hintArrow.from, hintArrow.to, 'rgba(34, 197, 94, 0.95)']);
    if (threat?.from) a.push([threat.from, threat.to, 'rgba(239, 68, 68, 0.92)']);
    return a;
  }, [arrows, bookArrow, hintArrow, threat]);

  const markSquares = useMemo(
    () =>
      threat?.square
        ? {
            [threat.square]: {
              backgroundImage: 'linear-gradient(rgba(239, 68, 68, 0.42), rgba(239, 68, 68, 0.42))',
              boxShadow: 'inset 0 0 0 3px rgba(239,68,68,0.85)',
            },
          }
        : null,
    [threat]
  );

  return (
    <ChessBoardView
      fen={fen}
      orientation={playerColor === 'w' ? 'white' : 'black'}
      arrows={allArrows}
      lastMove={lastMove}
      interactive
      legalTargets={movesFrom}
      onMove={onPlayerDrop}
      markSquares={markSquares}
      size={size}
      framed={!size}
      premove={premove}
    />
  );
}
