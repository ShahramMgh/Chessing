// Tactics puzzles.
// ------------------------------------------------------------------
// Puzzles come from a curated subset of the Lichess puzzle database (CC0), see
// puzzles/SOURCE.md. Each puzzle: id, fen (BEFORE the opponent's first move),
// moves (UCI; the first is the opponent's move, then the solver's line), rating, themes.
//
// Signed-in users have a puzzle rating (Elo against the puzzle's rating), kept on
// the users row, with every change logged in rating_history (kind 'puzzle') and
// every attempt in puzzle_attempts (used by the profile's theme statistics).
// Anonymous users keep a rating in their browser; the client sends `rating`.
import { readFileSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { Chess } from 'chess.js';
import { db, tx } from './db.js';
import { requireUser, requireJson } from './auth.js';

const here = dirname(fileURLToPath(import.meta.url));
const RAW = JSON.parse(gunzipSync(readFileSync(resolve(here, 'puzzles/puzzles.json.gz'))).toString('utf8'));

// Sorted by rating so a rating window is a contiguous slice.
const ALL = RAW.map((p) => ({ id: p.id, fen: p.fen, moves: p.moves.split(' '), rating: p.rating, themes: p.themes.split(' ').filter(Boolean) })).sort(
  (a, b) => a.rating - b.rating
);
const BY_ID = new Map(ALL.map((p) => [p.id, p]));
const BY_THEME = new Map();
for (const p of ALL) for (const t of p.themes) (BY_THEME.get(t) || BY_THEME.set(t, []).get(t)).push(p);
const THEME_COUNTS = [...BY_THEME.entries()].map(([theme, list]) => ({ theme, count: list.length })).sort((a, b) => b.count - a.count);

const RATING_FLOOR = 400;
const kFor = (count) => (count < 20 ? 32 : 16);
/** New puzzle rating after an attempt (same formula as the client's local rating). */
export function ratePuzzle(userRating, puzzleRating, solved, count) {
  const expected = 1 / (1 + 10 ** ((puzzleRating - userRating) / 400));
  return Math.max(RATING_FLOOR, Math.round(userRating + kFor(count) * ((solved ? 1 : 0) - expected)));
}

const publicPuzzle = (p) => ({ id: p.id, fen: p.fen, moves: p.moves, rating: p.rating, themes: p.themes });

// First index with rating >= r.
function lowerBound(list, r) {
  let lo = 0;
  let hi = list.length;
  while (lo < hi) {
    const mid = (lo + hi) >> 1;
    if (list[mid].rating < r) lo = mid + 1;
    else hi = mid;
  }
  return lo;
}

/** A random puzzle near `rating`, avoiding `exclude`; the window widens until one is found. */
function pickPuzzle(list, rating, exclude) {
  if (!list?.length) return null;
  for (let w = 60; w <= 3200; w *= 2) {
    const lo = lowerBound(list, rating - w);
    const hi = lowerBound(list, rating + w + 1);
    if (hi <= lo) continue;
    // A few random probes first (cheap), then a scan of the window.
    for (let i = 0; i < 24; i++) {
      const p = list[lo + Math.floor(Math.random() * (hi - lo))];
      if (!exclude.has(p.id)) return p;
    }
    const free = list.slice(lo, hi).filter((p) => !exclude.has(p.id));
    if (free.length) return free[Math.floor(Math.random() * free.length)];
  }
  return null;
}

function dailyPuzzle(date = new Date()) {
  const day = date.toISOString().slice(0, 10);
  let h = 2166136261;
  for (const ch of day) h = Math.imul(h ^ ch.charCodeAt(0), 16777619) >>> 0;
  const lo = lowerBound(ALL, 1300);
  const hi = lowerBound(ALL, 1900);
  return { day, puzzle: ALL[lo + (h % (hi - lo))] };
}

/** The puzzle as the coach sees it: position after the opponent's move and the solution in SAN. */
export function puzzleForPrompt(id) {
  const p = BY_ID.get(String(id || ''));
  if (!p) return null;
  try {
    const c = new Chess(p.fen);
    const uci = (u) => ({ from: u.slice(0, 2), to: u.slice(2, 4), promotion: u[4] });
    const last = c.move(uci(p.moves[0]));
    const fen = c.fen();
    const solverColor = c.turn();
    const solutionSan = p.moves.slice(1).map((u) => c.move(uci(u)).san);
    return { id: p.id, rating: p.rating, themes: p.themes.join(' '), fen, solverColor, lastMoveSan: last.san, solutionSan };
  } catch {
    return null;
  }
}

const attemptedIds = (userId) => new Set(db.prepare('SELECT DISTINCT puzzle_id FROM puzzle_attempts WHERE user_id = ?').all(userId).map((r) => r.puzzle_id));

function puzzleStats(userId) {
  const u = db.prepare('SELECT puzzle_rating, puzzle_peak, puzzle_count, puzzle_solved, streak_best FROM users WHERE id = ?').get(userId);
  const history = db
    .prepare("SELECT rating FROM (SELECT id, rating FROM rating_history WHERE user_id = ? AND kind = 'puzzle' ORDER BY id DESC LIMIT 40) ORDER BY id")
    .all(userId)
    .map((r) => r.rating);
  return {
    rating: u.puzzle_rating,
    peak: u.puzzle_peak,
    count: u.puzzle_count,
    solved: u.puzzle_solved,
    streakBest: u.streak_best,
    history,
  };
}

export function mountPuzzleRoutes(app) {
  app.get('/api/puzzles/themes', (_req, res) => res.json({ themes: THEME_COUNTS, total: ALL.length }));

  app.get('/api/puzzles/daily', (req, res) => {
    const { day, puzzle } = dailyPuzzle();
    const attempted = req.user
      ? !!db.prepare('SELECT 1 FROM puzzle_attempts WHERE user_id = ? AND puzzle_id = ?').get(req.user.id, puzzle.id)
      : false;
    res.json({ day, attempted, puzzle: publicPuzzle(puzzle) });
  });

  app.get('/api/puzzles/next', (req, res) => {
    const theme = String(req.query.theme || '');
    const list = theme ? BY_THEME.get(theme) : ALL;
    if (!list) return res.status(404).json({ error: 'unknown_theme' });
    const asked = Number(req.query.rating);
    const rating = Number.isFinite(asked) && asked > 0 ? asked : req.user?.puzzle_rating ?? 1200;
    const exclude = new Set(String(req.query.exclude || '').split(',').filter(Boolean).slice(0, 500));
    if (req.user) for (const id of attemptedIds(req.user.id)) exclude.add(id);
    // A user who has done every puzzle in the window still gets one (repeats beat nothing).
    const p = pickPuzzle(list, rating, exclude) || pickPuzzle(list, rating, new Set());
    res.json({ puzzle: publicPuzzle(p) });
  });

  app.get('/api/puzzles/me', requireUser, (req, res) => res.json(puzzleStats(req.user.id)));

  app.post('/api/puzzles/streak', requireUser, requireJson, (req, res) => {
    const best = Math.max(0, Math.min(10000, Math.floor(Number(req.body?.best) || 0)));
    db.prepare('UPDATE users SET streak_best = MAX(streak_best, ?) WHERE id = ?').run(best, req.user.id);
    res.json({ streakBest: Math.max(best, req.user.streak_best || 0) });
  });

  app.get('/api/puzzles/:id', (req, res) => {
    const p = BY_ID.get(req.params.id);
    if (!p) return res.status(404).json({ error: 'not_found' });
    res.json({ puzzle: publicPuzzle(p) });
  });

  app.post('/api/puzzles/:id/attempt', requireUser, requireJson, (req, res) => {
    const p = BY_ID.get(req.params.id);
    if (!p) return res.status(404).json({ error: 'not_found' });
    const solved = req.body?.solved === true;
    const ms = Math.max(0, Math.min(3_600_000, Math.floor(Number(req.body?.ms) || 0)));
    const out = tx(() => {
      const u = db.prepare('SELECT puzzle_rating, puzzle_count FROM users WHERE id = ?').get(req.user.id);
      const seen = db.prepare('SELECT 1 FROM puzzle_attempts WHERE user_id = ? AND puzzle_id = ?').get(req.user.id, p.id);
      // Only the first attempt at a puzzle, in a rated mode, moves the rating.
      const rated = req.body?.rated === true && !seen;
      const before = u.puzzle_rating;
      const after = rated ? ratePuzzle(before, p.rating, solved, u.puzzle_count) : before;
      if (!seen) {
        db.prepare(
          'INSERT INTO puzzle_attempts (user_id, puzzle_id, solved, rating_before, rating_after, themes, ms) VALUES (?, ?, ?, ?, ?, ?, ?)'
        ).run(req.user.id, p.id, solved ? 1 : 0, before, after, p.themes.join(' '), ms);
      }
      if (rated) {
        db.prepare(
          `UPDATE users SET puzzle_rating = ?, puzzle_peak = MAX(puzzle_peak, ?), puzzle_count = puzzle_count + 1,
           puzzle_solved = puzzle_solved + ? WHERE id = ?`
        ).run(after, after, solved ? 1 : 0, req.user.id);
        db.prepare("INSERT INTO rating_history (user_id, kind, rating) VALUES (?, 'puzzle', ?)").run(req.user.id, after);
      }
      return { rated, ratingBefore: before, ratingAfter: after, delta: after - before };
    });
    res.json(out);
  });
}
