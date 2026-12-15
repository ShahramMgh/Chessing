// Profiles and statistics.
// ------------------------------------------------------------------
// - PATCH /api/me/profile              avatar, bio, country
// - POST  /api/me/training-games       a finished game vs Stockfish (+ engine summary)
// - POST  /api/analyses                engine summary of an online game, by one of its players
// - GET   /api/users/:username/profile everything the profile page shows: rating
//   history, results by colour and time control, accuracy trend and phases,
//   openings, puzzle themes, activity calendar, strengths and weaknesses.
import { Chess } from 'chess.js';
import { db } from './db.js';
import { requireUser, requireJson, publicUser } from './auth.js';
import { botById } from '../client/src/bots/roster.js';
import { detectOpening } from '../client/src/analysis/openings.js';

const AVATAR_SYMBOLS = ['K', 'Q', 'R', 'B', 'N', 'P', '🦁', '🦊', '🐉', '🦉', '🐺', '🦅', '🐯', '🐼', '⚡', '🔥', '🌙', '⭐'];
const AVATAR_PALETTES = ['aurora', 'lagoon', 'jade', 'sunset', 'gold', 'plum', 'steel', 'rose', 'lime', 'sky', 'ember', 'mint'];
const PHASES = ['opening', 'middlegame', 'endgame'];
const QUALITIES = ['brilliant', 'good', 'inaccuracy', 'mistake', 'blunder'];

const num = (v, lo, hi) => (Number.isFinite(+v) ? Math.max(lo, Math.min(hi, Math.round(+v))) : null);
const str = (v, max) => (typeof v === 'string' ? v.slice(0, max) : null);

/** Keep only the known, bounded fields of a client-sent analysis summary. */
function cleanSummary(s, color) {
  if (!s || typeof s !== 'object') return null;
  const out = {
    color,
    accuracy: num(s.accuracy, 0, 100),
    opponentAccuracy: num(s.opponentAccuracy, 0, 100),
    avgLoss: num(s.avgLoss, 0, 2000),
    moves: num(s.moves, 0, 600),
    counts: {},
    phases: {},
    opening: s.opening && typeof s.opening === 'object' ? { name: str(s.opening.name, 80), eco: str(s.opening.eco, 4) } : null,
  };
  if (out.accuracy == null) return null;
  for (const q of QUALITIES) out.counts[q] = num(s.counts?.[q], 0, 600) ?? 0;
  for (const p of PHASES) {
    const ph = s.phases?.[p];
    out.phases[p] = { accuracy: ph?.accuracy == null ? null : num(ph.accuracy, 0, 100), moves: num(ph?.moves, 0, 600) ?? 0 };
  }
  return out;
}

/** Replay SAN moves; returns the clean list or null when any move is illegal. */
function legalSan(text) {
  const tokens = String(text || '').trim().split(/\s+/).filter(Boolean);
  if (!tokens.length || tokens.length > 600) return null;
  const c = new Chess();
  try {
    for (const t of tokens) c.move(t);
  } catch {
    return null;
  }
  return c.history();
}

// Time-control category from the expected game length (initial + 40 increments).
function timeClass(initial, increment) {
  if (!initial) return 'unlimited';
  const est = initial + 40 * increment;
  if (est < 180) return 'bullet';
  if (est < 600) return 'blitz';
  if (est < 1800) return 'rapid';
  return 'classical';
}

const emptyWld = () => ({ games: 0, wins: 0, draws: 0, losses: 0 });
const addResult = (bucket, outcome) => {
  bucket.games++;
  bucket[outcome === 'win' ? 'wins' : outcome === 'loss' ? 'losses' : 'draws']++;
};
const scorePct = (b) => (b.games ? Math.round(((b.wins + b.draws / 2) / b.games) * 100) : null);
const avg = (xs) => (xs.length ? Math.round(xs.reduce((a, b) => a + b, 0) / xs.length) : null);

function buildProfile(u) {
  const id = u.id;

  // --- Rating history (starts at the account's first rating) ---
  const history = (kind) => {
    const rows = db.prepare('SELECT rating, at FROM rating_history WHERE user_id = ? AND kind = ? ORDER BY at, id').all(id, kind);
    return [{ rating: 1200, at: u.created_at }, ...rows];
  };

  // --- Online games ---
  const online = db
    .prepare(
      `SELECT g.*, w.username AS white_name, b.username AS black_name, w.avatar AS white_avatar, b.avatar AS black_avatar
       FROM games g JOIN users w ON w.id = g.white_id JOIN users b ON b.id = g.black_id
       WHERE (g.white_id = ? OR g.black_id = ?) AND g.status = 'finished' ORDER BY g.created_at DESC LIMIT 500`
    )
    .all(id, id);
  // --- Training games ---
  const training = db.prepare('SELECT * FROM training_games WHERE user_id = ? ORDER BY created_at DESC LIMIT 500').all(id);
  // --- Analyses (engine summaries) ---
  const analyses = new Map(
    db
      .prepare('SELECT source, game_id, summary, created_at FROM analyses WHERE user_id = ?')
      .all(id)
      .map((r) => [`${r.source}:${r.game_id}`, { ...JSON.parse(r.summary), at: r.created_at }])
  );

  // One unified list of games, newest first.
  const games = [
    ...online.map((g) => {
      const color = g.white_id === id ? 'w' : 'b';
      const outcome = g.result === '1/2-1/2' ? 'draw' : (g.result === '1-0') === (color === 'w') ? 'win' : 'loss';
      const a = analyses.get(`online:${g.id}`);
      const opening = a?.opening?.name || detectOpening(g.moves ? g.moves.split(' ') : [])?.name || null;
      const before = color === 'w' ? g.white_rating_before : g.black_rating_before;
      const after = color === 'w' ? g.white_rating_after : g.black_rating_after;
      return {
        source: 'online',
        id: g.id,
        at: g.ended_at || g.created_at,
        color,
        outcome,
        reason: g.reason,
        opponent: color === 'w' ? g.black_name : g.white_name,
        opponentAvatar: color === 'w' ? g.black_avatar : g.white_avatar,
        opponentRating: color === 'w' ? g.black_rating_before : g.white_rating_before,
        ratingDelta: g.rated && after != null && before != null ? after - before : null,
        timeClass: timeClass(g.time_initial, g.time_increment),
        timeControl: [g.time_initial, g.time_increment],
        plies: g.moves ? g.moves.split(' ').length : 0,
        opening,
        accuracy: a?.accuracy ?? null,
      };
    }),
    ...training.map((g) => {
      const a = analyses.get(`training:${g.id}`);
      return {
        source: 'training',
        id: String(g.id),
        at: g.created_at,
        color: g.color,
        outcome: g.result,
        reason: g.reason,
        opponent: botById(g.bot) ? `${botById(g.bot).name} 🤖` : `Stockfish ${g.level ?? ''}`.trim(),
        opponentRating: botById(g.bot)?.elo ?? undefined,
        opponentAvatar: botById(g.bot)?.avatar ?? undefined,
        level: g.level,
      bot: botById(g.bot) ? { id: g.bot, name: botById(g.bot).name, elo: botById(g.bot).elo, avatar: botById(g.bot).avatar } : null,
        timeClass: 'training',
        plies: g.moves.split(' ').length,
        opening: g.opening || a?.opening?.name || null,
        accuracy: a?.accuracy ?? null,
      };
    }),
  ].sort((a, b) => (a.at < b.at ? 1 : -1));

  // --- Results by colour and by time control ---
  const byColor = { w: emptyWld(), b: emptyWld() };
  const byTime = {};
  const overall = { online: emptyWld(), training: emptyWld() };
  for (const g of games) {
    addResult(byColor[g.color], g.outcome);
    addResult(overall[g.source], g.outcome);
    addResult((byTime[g.timeClass] ||= emptyWld()), g.outcome);
  }

  // --- Engine summaries: accuracy trend, phases, move quality, openings ---
  const analysed = games.filter((g) => analyses.has(`${g.source}:${g.id}`)).map((g) => ({ g, a: analyses.get(`${g.source}:${g.id}`) }));
  const trend = analysed
    .slice(0, 60)
    .reverse()
    .map(({ g, a }) => ({ at: g.at, accuracy: a.accuracy, source: g.source, outcome: g.outcome, id: g.id }));
  const phases = Object.fromEntries(
    PHASES.map((p) => [p, avg(analysed.map(({ a }) => a.phases?.[p]?.accuracy).filter((x) => x != null && x >= 0))])
  );
  const quality = Object.fromEntries(QUALITIES.map((q) => [q, analysed.reduce((s, { a }) => s + (a.counts?.[q] || 0), 0)]));
  const perGame = (q) => (analysed.length ? +(quality[q] / analysed.length).toFixed(2) : null);

  const openingMap = new Map();
  for (const g of games) {
    if (!g.opening) continue;
    const key = `${g.color}|${g.opening}`;
    const o = openingMap.get(key) || { name: g.opening, color: g.color, ...emptyWld(), acc: [] };
    addResult(o, g.outcome);
    if (g.accuracy != null) o.acc.push(g.accuracy);
    openingMap.set(key, o);
  }
  const openings = [...openingMap.values()]
    .map(({ acc, ...o }) => ({ ...o, score: scorePct(o), accuracy: avg(acc) }))
    .sort((a, b) => b.games - a.games)
    .slice(0, 12);

  // --- Puzzles ---
  const themeRows = db.prepare('SELECT themes, solved FROM puzzle_attempts WHERE user_id = ?').all(id);
  const themeStats = {};
  for (const r of themeRows)
    for (const t of r.themes.split(' ').filter(Boolean)) {
      const s = (themeStats[t] ||= { attempts: 0, solved: 0 });
      s.attempts++;
      s.solved += r.solved ? 1 : 0;
    }
  const IGNORE = new Set(['short', 'long', 'veryLong', 'oneMove', 'master', 'masterVsMaster', 'crushing', 'advantage', 'equality', 'middlegame', 'opening', 'endgame', 'mate']);
  const puzzleThemes = Object.entries(themeStats)
    .filter(([t, s]) => !IGNORE.has(t) && s.attempts >= 2)
    .map(([theme, s]) => ({ theme, attempts: s.attempts, rate: Math.round((s.solved / s.attempts) * 100) }))
    .sort((a, b) => b.attempts - a.attempts)
    .slice(0, 12);

  // --- Activity calendar (last 365 days): games + puzzles per UTC day ---
  const activity = {};
  const since = new Date(Date.now() - 365 * 86400000).toISOString().slice(0, 10);
  for (const g of games) {
    const d = String(g.at).slice(0, 10);
    if (d >= since) activity[d] = (activity[d] || 0) + 1;
  }
  for (const r of db
    .prepare("SELECT substr(at, 1, 10) AS d, count(*) AS n FROM puzzle_attempts WHERE user_id = ? AND at >= ? GROUP BY d")
    .all(id, since))
    activity[r.d] = (activity[r.d] || 0) + r.n;

  // --- Strengths and weaknesses (keys + numbers; the client words them) ---
  const insights = [];
  const phaseList = PHASES.filter((p) => phases[p] != null);
  if (analysed.length >= 3 && phaseList.length >= 2) {
    const best = phaseList.reduce((a, b) => (phases[b] > phases[a] ? b : a));
    const worst = phaseList.reduce((a, b) => (phases[b] < phases[a] ? b : a));
    if (phases[best] - phases[worst] >= 5) {
      insights.push({ kind: 'strength', key: 'phase', phase: best, value: phases[best] });
      insights.push({ kind: 'weakness', key: 'phase', phase: worst, value: phases[worst] });
    }
  }
  if (analysed.length >= 3) {
    const b = perGame('blunder');
    if (b >= 1) insights.push({ kind: 'weakness', key: 'blunders', value: b });
    else if (b <= 0.3) insights.push({ kind: 'strength', key: 'solid', value: b });
    const acc = avg(analysed.map(({ a }) => a.accuracy));
    if (acc >= 85) insights.push({ kind: 'strength', key: 'accuracy', value: acc });
  }
  const sw = scorePct(byColor.w);
  const sb = scorePct(byColor.b);
  if (byColor.w.games >= 4 && byColor.b.games >= 4 && Math.abs(sw - sb) >= 15) {
    insights.push({ kind: 'strength', key: 'color', color: sw > sb ? 'w' : 'b', value: Math.max(sw, sb) });
    insights.push({ kind: 'weakness', key: 'color', color: sw > sb ? 'b' : 'w', value: Math.min(sw, sb) });
  }
  const solidOpenings = openings.filter((o) => o.games >= 3);
  if (solidOpenings.length) {
    const best = solidOpenings.reduce((a, b) => (b.score > a.score ? b : a));
    const worst = solidOpenings.reduce((a, b) => (b.score < a.score ? b : a));
    if (best.score >= 60) insights.push({ kind: 'strength', key: 'opening', name: best.name, color: best.color, value: best.score });
    if (worst !== best && worst.score <= 40) insights.push({ kind: 'weakness', key: 'opening', name: worst.name, color: worst.color, value: worst.score });
  }
  const themed = puzzleThemes.filter((t) => t.attempts >= 4);
  if (themed.length) {
    const best = themed.reduce((a, b) => (b.rate > a.rate ? b : a));
    const worst = themed.reduce((a, b) => (b.rate < a.rate ? b : a));
    if (best.rate >= 75) insights.push({ kind: 'strength', key: 'theme', theme: best.theme, value: best.rate });
    if (worst !== best && worst.rate <= 55) insights.push({ kind: 'weakness', key: 'theme', theme: worst.theme, value: worst.rate });
  }

  return {
    user: publicUser(u),
    rank: db.prepare('SELECT count(*) + 1 AS r FROM users WHERE games > 0 AND rating > ?').get(u.rating).r,
    ratingHistory: { game: history('game'), puzzle: history('puzzle') },
    overall,
    byColor,
    byTime,
    accuracy: { average: avg(analysed.map(({ a }) => a.accuracy)), analysedGames: analysed.length, trend },
    phases,
    quality,
    blundersPerGame: perGame('blunder'),
    openings,
    puzzles: {
      rating: u.puzzle_rating,
      peak: u.puzzle_peak,
      attempts: u.puzzle_count,
      solved: u.puzzle_solved,
      bestStreak: u.streak_best,
      themes: puzzleThemes,
    },
    activity,
    insights,
    recent: games.slice(0, 25),
  };
}

export function mountProfileRoutes(app) {
  app.get('/api/users/:username/profile', (req, res) => {
    const u = db.prepare('SELECT * FROM users WHERE username = ?').get(req.params.username);
    if (!u) return res.status(404).json({ error: 'not_found' });
    res.json(buildProfile(u));
  });

  // A saved training game (public, like online games), for the analysis board.
  app.get('/api/training-games/:id', (req, res) => {
    const g = db
      .prepare('SELECT t.*, u.username FROM training_games t JOIN users u ON u.id = t.user_id WHERE t.id = ?')
      .get(Number(req.params.id) || 0);
    if (!g) return res.status(404).json({ error: 'not_found' });
    res.json({
      id: String(g.id),
      username: g.username,
      color: g.color,
      level: g.level,
      result: g.result,
      reason: g.reason,
      moves: g.moves.split(' '),
      opening: g.opening,
      createdAt: g.created_at,
    });
  });

  app.patch('/api/me/profile', requireUser, requireJson, (req, res) => {
    const { avatar, bio, country } = req.body || {};
    const patch = {};
    if (avatar !== undefined) {
      const [sym, pal] = String(avatar).split(':');
      if (avatar !== '' && !(AVATAR_SYMBOLS.includes(sym) && AVATAR_PALETTES.includes(pal)))
        return res.status(400).json({ error: 'invalid_avatar' });
      patch.avatar = String(avatar);
    }
    if (bio !== undefined) patch.bio = String(bio).replace(/\s+/g, ' ').trim().slice(0, 160);
    if (country !== undefined) {
      if (country !== '' && !/^[A-Z]{2}$/.test(country)) return res.status(400).json({ error: 'invalid_country' });
      patch.country = country;
    }
    const keys = Object.keys(patch);
    if (keys.length) db.prepare(`UPDATE users SET ${keys.map((k) => `${k} = ?`).join(', ')} WHERE id = ?`).run(...keys.map((k) => patch[k]), req.user.id);
    res.json({ user: publicUser(db.prepare('SELECT * FROM users WHERE id = ?').get(req.user.id)) });
  });

  app.post('/api/me/training-games', requireUser, requireJson, (req, res) => {
    const b = req.body || {};
    const color = b.color === 'w' || b.color === 'b' ? b.color : null;
    const result = ['win', 'loss', 'draw'].includes(b.result) ? b.result : null;
    const moves = legalSan(b.moves);
    if (!color || !result || !moves) return res.status(400).json({ error: 'invalid_game' });
    const info = db
      .prepare('INSERT INTO training_games (user_id, color, level, result, reason, moves, opening, bot) VALUES (?, ?, ?, ?, ?, ?, ?, ?)')
      .run(req.user.id, color, num(b.level, 0, 20), result, str(b.reason, 30), moves.join(' '), str(b.opening, 80) || detectOpening(moves)?.name || null, botById(str(b.bot, 24))?.id || null);
    const summary = cleanSummary(b.summary, color);
    if (summary)
      db.prepare("INSERT INTO analyses (source, game_id, user_id, summary) VALUES ('training', ?, ?, ?)").run(
        String(info.lastInsertRowid),
        req.user.id,
        JSON.stringify(summary)
      );
    res.json({ id: String(info.lastInsertRowid) });
  });

  app.post('/api/analyses', requireUser, requireJson, (req, res) => {
    const { source, gameId, summary } = req.body || {};
    if (source !== 'online') return res.status(400).json({ error: 'invalid_source' });
    const g = db.prepare("SELECT white_id, black_id FROM games WHERE id = ? AND status = 'finished'").get(String(gameId));
    if (!g) return res.status(404).json({ error: 'not_found' });
    const color = g.white_id === req.user.id ? 'w' : g.black_id === req.user.id ? 'b' : null;
    if (!color) return res.status(403).json({ error: 'not_a_player' });
    const clean = cleanSummary(summary, color);
    if (!clean || summary?.color !== color) return res.status(400).json({ error: 'invalid_summary' });
    db.prepare(
      `INSERT INTO analyses (source, game_id, user_id, summary) VALUES ('online', ?, ?, ?)
       ON CONFLICT (source, game_id, user_id) DO UPDATE SET summary = excluded.summary, created_at = datetime('now')`
    ).run(String(gameId), req.user.id, JSON.stringify(clean));
    res.json({ ok: true });
  });
}
