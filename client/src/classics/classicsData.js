// Data access for the famous-games section: the list is fetched once per
// session; games and explanations on demand.
import { useEffect, useState } from 'react';
import { api } from '../lib/api.js';
import { analyzeGame } from '../analysis/gameAnalysis.js';
import { levelParams } from '../analysis/engineLevels.js';

// Finished move-by-move analyses are kept in this browser, per game and engine
// level, so a deep analysis runs once.
const CACHE_PREFIX = 'cm_classic_an:';
const CACHE_INDEX = 'cm_classic_an_index';
const CACHE_MAX = 15;
const BASE = new Set(['brilliant', 'good', 'inaccuracy', 'mistake', 'blunder']);

export function loadCachedClassic(id, level) {
  try {
    const v = JSON.parse(localStorage.getItem(`${CACHE_PREFIX}${id}:${level}`) || 'null');
    return v && v.version === 3 ? v : null;
  } catch {
    return null;
  }
}

function saveCachedClassic(id, level, data) {
  const key = `${CACHE_PREFIX}${id}:${level}`;
  try {
    const index = JSON.parse(localStorage.getItem(CACHE_INDEX) || '[]').filter((k) => k !== key);
    index.push(key);
    while (index.length > CACHE_MAX) localStorage.removeItem(index.shift());
    localStorage.setItem(key, JSON.stringify(data));
    localStorage.setItem(CACHE_INDEX, JSON.stringify(index));
  } catch {
    /* storage full: the analysis simply is not kept */
  }
}

/** What the server accepts for the professor's explanation (base qualities only). */
export function forServer(a) {
  if (!a) return null;
  const { curve, qualities, evals, keyMoments, accuracy, opening } = a;
  return { curve, qualities, evals, keyMoments, accuracy, opening };
}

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
export async function analyseClassic(gameId, sanMoves, level, onProgress, isCancelled) {
  const a = await analyzeGame(sanMoves, null, { ...levelParams(level), onProgress, isCancelled });
  if (!a) return null;
  const errors = a.moves
    .filter((m) => ['inaccuracy', 'mistake', 'blunder'].includes(m.quality))
    .sort((x, y) => y.winLoss - x.winLoss)
    .slice(0, 6);
  const shining = a.moves.filter((m) => m.grade === 'brilliant' || m.grade === 'great').slice(0, 3);
  const keyMoments = [...new Map([...errors, ...shining].map((m) => [m.ply, m])).values()]
    .sort((x, y) => x.ply - y.ply)
    .slice(0, 8)
    .map((m) => ({ ply: m.ply, quality: BASE.has(m.quality) ? m.quality : 'good', grade: m.grade, bestSan: m.bestSan, bestLineSan: m.bestLineSan }));
  const result = {
    version: 3,
    level,
    engine: a.engine,
    curve: a.whiteCurve,
    qualities: a.moves.map((m) => m.quality),
    evals: ['', ...a.moves.map((m) => compactEval(m.evalAfter))],
    keyMoments,
    accuracy: { w: a.accuracy.w, b: a.accuracy.b },
    opening: a.opening?.name || null,
    grades: { w: a.statsBySide.w.grades, b: a.statsBySide.b.grades },
    // Every move, for the move-by-move card and the board visuals.
    moves: a.moves.map((m) => ({
      ply: m.ply,
      color: m.color,
      san: m.san,
      from: m.from,
      to: m.to,
      quality: m.quality,
      grade: m.grade,
      isBest: m.isBest,
      accuracy: m.accuracy,
      winLoss: Math.round(m.winLoss * 10) / 10,
      evalBefore: m.evalBefore,
      evalAfter: m.evalAfter,
      bestUci: m.bestUci,
      bestSan: m.bestSan,
      bestLineSan: m.bestLineSan,
      replyLineSan: m.replyLineSan,
    })),
  };
  if (gameId) saveCachedClassic(gameId, level, result);
  return result;
}
