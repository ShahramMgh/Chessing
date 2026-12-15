import { create } from 'zustand';
import { api } from '../lib/api.js';
import { useAuthStore } from '../store/authStore.js';

// Puzzle rating & history. Signed-in users: the server is the source of truth.
// Anonymous users: a rating kept in this browser (same Elo formula as the server).
const LOCAL_KEY = 'cm_puzzle_v1';
const FLOOR = 400;

export function ratePuzzle(userRating, puzzleRating, solved, count) {
  const k = count < 20 ? 32 : 16;
  const expected = 1 / (1 + 10 ** ((puzzleRating - userRating) / 400));
  return Math.max(FLOOR, Math.round(userRating + k * ((solved ? 1 : 0) - expected)));
}

function loadLocal() {
  try {
    return {
      rating: 1200,
      peak: 1200,
      count: 0,
      solved: 0,
      streakBest: 0,
      rushBest: 0,
      history: [],
      seen: [],
      ...JSON.parse(localStorage.getItem(LOCAL_KEY) || '{}'),
    };
  } catch {
    return { rating: 1200, peak: 1200, count: 0, solved: 0, streakBest: 0, rushBest: 0, history: [], seen: [] };
  }
}
const saveLocal = (data) => localStorage.setItem(LOCAL_KEY, JSON.stringify(data));

// Rush best is kept per browser and per account (the server has no column for it).
const rushKey = () => `cm_rush_best_${useAuthStore.getState().user?.id ?? 'guest'}`;
// Decided from the session, not from load(): a screen may fetch before load() finishes.
const isSignedIn = () => !!useAuthStore.getState().user;

export const usePuzzleStore = create((set, get) => ({
  signedIn: false,
  rating: 1200,
  peak: 1200,
  count: 0,
  solved: 0,
  streakBest: 0,
  rushBest: 0,
  history: [],
  lastDelta: null, // { delta, key } for the +/- animation
  loaded: false,

  async load() {
    const user = useAuthStore.getState().user;
    const rushBest = Number(localStorage.getItem(rushKey())) || 0;
    if (user) {
      try {
        const me = await api('/api/puzzles/me');
        set({ signedIn: true, ...me, rushBest, loaded: true, lastDelta: null });
        return;
      } catch {
        /* fall through to local */
      }
    }
    const l = loadLocal();
    set({
      signedIn: false,
      rating: l.rating,
      peak: l.peak,
      count: l.count,
      solved: l.solved,
      streakBest: l.streakBest,
      rushBest: Math.max(rushBest, l.rushBest || 0),
      history: l.history,
      loaded: true,
      lastDelta: null,
    });
  },

  /** Fetch the next puzzle. `rating` overrides the adaptive target (streak/rush). */
  async next({ theme, rating } = {}) {
    const q = new URLSearchParams();
    if (theme) q.set('theme', theme);
    const local = isSignedIn() ? null : loadLocal();
    if (rating) q.set('rating', String(Math.round(rating)));
    else if (local) q.set('rating', String(local.rating));
    if (local) q.set('exclude', local.seen.slice(-300).join(','));
    const { puzzle } = await api(`/api/puzzles/next?${q}`);
    return puzzle;
  },

  async daily() {
    return api('/api/puzzles/daily');
  },

  async byId(id) {
    const { puzzle } = await api(`/api/puzzles/${encodeURIComponent(id)}`);
    return puzzle;
  },

  /** Report an attempt; returns the rating change (0 when unrated or repeated). */
  async report(puzzle, { solved, ms, rated }) {
    if (isSignedIn()) {
      try {
        const r = await api(`/api/puzzles/${puzzle.id}/attempt`, { method: 'POST', body: { solved, ms, rated } });
        if (r.rated) {
          set((s) => ({
            rating: r.ratingAfter,
            peak: Math.max(s.peak, r.ratingAfter),
            count: s.count + 1,
            solved: s.solved + (solved ? 1 : 0),
            history: [...s.history, r.ratingAfter].slice(-40),
            lastDelta: { delta: r.delta, key: Date.now() },
          }));
        }
        return r.delta;
      } catch {
        return 0;
      }
    }
    const l = loadLocal();
    const firstTime = !l.seen.includes(puzzle.id);
    l.seen = [...l.seen.filter((id) => id !== puzzle.id), puzzle.id].slice(-500);
    let delta = 0;
    if (rated && firstTime) {
      const after = ratePuzzle(l.rating, puzzle.rating, solved, l.count);
      delta = after - l.rating;
      l.rating = after;
      l.peak = Math.max(l.peak, after);
      l.count += 1;
      l.solved += solved ? 1 : 0;
      l.history = [...l.history, after].slice(-40);
      set({ rating: l.rating, peak: l.peak, count: l.count, solved: l.solved, history: l.history, lastDelta: { delta, key: Date.now() } });
    }
    saveLocal(l);
    return delta;
  },

  async saveStreak(n) {
    if (n <= get().streakBest) return false;
    set({ streakBest: n });
    if (isSignedIn()) await api('/api/puzzles/streak', { method: 'POST', body: { best: n } }).catch(() => {});
    else saveLocal({ ...loadLocal(), streakBest: n });
    return true;
  },

  saveRush(n) {
    if (n <= get().rushBest) return false;
    set({ rushBest: n });
    localStorage.setItem(rushKey(), String(n));
    return true;
  },
}));
