// Sounds while stepping through a game (famous games, review board):
// one step forward plays the move's own sound (move, capture, check, mate);
// stepping back or jumping plays a plain move sound. Follows the sound switch.
import { useEffect, useRef } from 'react';
import { sfx } from './sound.js';
import { useGameStore } from '../store/gameStore.js';

export function useMoveSounds(sanMoves, ply, { enabled = true } = {}) {
  const prev = useRef(ply);
  const soundOn = useGameStore((s) => s.soundOn);
  useEffect(() => {
    const from = prev.current;
    prev.current = ply;
    if (!enabled || !soundOn || from === ply || !sanMoves?.length) return;
    if (ply === from + 1 && ply >= 1) {
      const san = sanMoves[ply - 1] || '';
      if (san.includes('#')) sfx.gameEnd();
      else if (san.includes('+')) sfx.check();
      else if (san.includes('x')) sfx.capture();
      else sfx.move();
    } else {
      sfx.move();
    }
  }, [ply, sanMoves, enabled, soundOn]);
}
