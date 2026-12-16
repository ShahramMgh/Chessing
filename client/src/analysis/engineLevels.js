// How hard Stockfish works when it analyses a whole game (game review and
// famous games). Chosen in Settings, kept in this browser. Depth is in plies;
// the time cap stops one position from taking forever; two lines (MultiPV 2)
// let us see when a move was the only good one.
import { useEffect, useState } from 'react';
import { engineIsFast } from '../engine/stockfishEngine.js';

const FAST = engineIsFast();

export const ENGINE_LEVELS = {
  quick: FAST ? { depth: 14, multipv: 1, movetime: 1500 } : { depth: 11, multipv: 1, movetime: 1500 },
  standard: FAST ? { depth: 18, multipv: 2, movetime: 3000 } : { depth: 13, multipv: 2, movetime: 3000 },
  deep: FAST ? { depth: 21, multipv: 2, movetime: 6000 } : { depth: 15, multipv: 2, movetime: 6000 },
  max: FAST ? { depth: 24, multipv: 2, movetime: 12000 } : { depth: 17, multipv: 2, movetime: 12000 },
};
export const LEVEL_KEYS = Object.keys(ENGINE_LEVELS);
const KEY = 'cm_engine_level';

export function getEngineLevel() {
  try {
    const v = localStorage.getItem(KEY);
    return ENGINE_LEVELS[v] ? v : 'standard';
  } catch {
    return 'standard';
  }
}

export function setEngineLevel(v) {
  if (!ENGINE_LEVELS[v]) return;
  try {
    localStorage.setItem(KEY, v);
  } catch {
    /* ignore */
  }
  window.dispatchEvent(new CustomEvent('cm-engine-level', { detail: v }));
}

export const levelParams = (level) => ENGINE_LEVELS[level] || ENGINE_LEVELS.standard;

/** React: the current level, updated when Settings changes it. */
export function useEngineLevel() {
  const [level, setLevel] = useState(getEngineLevel);
  useEffect(() => {
    const on = (e) => setLevel(e.detail);
    window.addEventListener('cm-engine-level', on);
    return () => window.removeEventListener('cm-engine-level', on);
  }, []);
  return level;
}

/** Whether an analysis already done is at least as deep as this level asks. */
export function deepEnough(analysis, level) {
  const e = analysis?.engine;
  const p = levelParams(level);
  return !!e && (e.depth ?? 0) >= p.depth && (e.multipv ?? 1) >= p.multipv;
}
