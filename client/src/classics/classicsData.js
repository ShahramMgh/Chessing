// Data access for the famous-games section: the list is fetched once per
// session; games and explanations on demand.
import { useEffect, useState } from 'react';
import { api } from '../lib/api.js';
import { analyzeGame } from '../analysis/gameAnalysis.js';

// Famous games deserve a deeper look than the quick post-game pass: shallow
// searches misjudge long combinations (e.g. Morphy's 15.Bxd7+ in the Opera Game).
const CLASSIC_DEPTH = { fast: 14, deep: 16 };

let listPromise = null;

export function loadClassics(force = false) {
  if (!listPromise || force) listPromise = api('/api/classics').catch((e) => ((listPromise = null), Promise.reject(e)));
  return listPromise;
}

export function useClassics() {
  const [data, setData] = useState(null);
  const [error, setError] = useState(null);
  useEffect(() => {
    let alive = true;
    loadClassics().then((d) => alive && setData(d), (e) => alive && setError(e));
    return () => {
      alive = false;
    };
  }, []);
  return { data, error };
}

/** "Fischer, Robert James" -> "Fischer"; "Carlsen,M" -> "Carlsen". */
export const surname = (name = '') => String(name).split(',')[0].trim();

/** "Fischer, Robert James" -> "Robert James Fischer". */
export function fullName(name = '') {
  const [last, first] = String(name).split(',').map((x) => x.trim());
  return first && first.length > 2 ? `${first} ${last}` : last;
}

export const resultLabel = (r) => (r === '1/2-1/2' ? '½–½' : r.replace('-', '–'));

/** Mate text from formatEval ("Mate in 3") -> compact "M3" the server accepts. */
function compactEval(t) {
  const s = String(t || '');
  if (s === '#' || /^[+-]?\d+(\.\d+)?$/.test(s)) return s;
  const m = s.match(/^(-?)\D*?(\d+)$/);
  return m ? `${m[1]}M${m[2]}` : '';
}

/**
 * Run Stockfish over a famous game and keep what the page and the server need:
 * eval curve, per-move quality, the key moments and both sides' accuracy.
 */
export async function analyseClassic(sanMoves, depth, onProgress, isCancelled) {
  const a = await analyzeGame(sanMoves, null, { depth: CLASSIC_DEPTH[depth] || CLASSIC_DEPTH.fast, onProgress, isCancelled });
  if (!a) return null;
  const errors = a.moves
    .filter((m) => ['inaccuracy', 'mistake', 'blunder'].includes(m.quality))
    .sort((x, y) => y.winLoss - x.winLoss)
    .slice(0, 6);
  const brilliant = a.moves.filter((m) => m.quality === 'brilliant').slice(0, 2);
  const keyMoments = [...new Map([...errors, ...brilliant].map((m) => [m.ply, m])).values()]
    .sort((x, y) => x.ply - y.ply)
    .slice(0, 8)
    .map((m) => ({ ply: m.ply, quality: m.quality, bestSan: m.bestSan, bestLineSan: m.bestLineSan }));
  return {
    curve: a.whiteCurve,
    qualities: a.moves.map((m) => m.quality),
    evals: ['', ...a.moves.map((m) => compactEval(m.evalAfter))],
    keyMoments,
    accuracy: { w: a.statsBySide.w.accuracy, b: a.statsBySide.b.accuracy },
    opening: a.opening?.name || null,
  };
}
