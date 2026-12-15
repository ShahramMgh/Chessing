// Online play: lobby (open challenges), live games, clocks, Elo.
// ------------------------------------------------------------------
// The server is the referee: it validates every move with chess.js, runs the
// clocks, detects the end of the game and updates ratings. Clients receive
// live updates over Server-Sent Events (one stream for the lobby, one per game).
// No engine or AI runs on the server for online games.
import { randomBytes } from 'node:crypto';
import { Chess } from 'chess.js';
import { db, tx } from './db.js';
import { rate } from './elo.js';
import { requireUser, requireJson, publicUser } from './auth.js';

const ABORT_PLIES = 2; // a game can be aborted (no rating change) until both sides have moved

// ---- SSE helpers ----------------------------------------------------------------
function openStream(req, res) {
  res.setHeader('Content-Type', 'text/event-stream');
  res.setHeader('Cache-Control', 'no-cache, no-transform');
  res.setHeader('Connection', 'keep-alive');
  res.setHeader('X-Accel-Buffering', 'no');
  res.flushHeaders?.();
  const ping = setInterval(() => res.write(': ping\n\n'), 25_000);
  req.on('close', () => clearInterval(ping));
}
const send = (res, event, data) => res.write(`event: ${event}\ndata: ${JSON.stringify(data)}\n\n`);

// ---- lobby ----------------------------------------------------------------------
const seeks = new Map(); // seekId -> { id, user:{id,username,rating}, initial, increment, rated, color, createdAt }
const lobbyClients = new Map(); // userId -> Set(res)

function lobbySnapshot() {
  return {
    seeks: [...seeks.values()].sort((a, b) => a.createdAt - b.createdAt),
    online: lobbyClients.size,
  };
}
function broadcastLobby() {
  const snap = lobbySnapshot();
  for (const set of lobbyClients.values()) for (const res of set) send(res, 'lobby', snap);
}
function notifyUser(userId, event, data) {
  for (const res of lobbyClients.get(userId) || []) send(res, event, data);
}
function removeSeeksOf(userId) {
  let changed = false;
  for (const [id, s] of seeks) if (s.user.id === userId) changed = seeks.delete(id) || changed;
  return changed;
}

// ---- live games -----------------------------------------------------------------
const live = new Map(); // gameId -> game

const userBrief = (u) => ({ id: u.id, username: u.username, rating: u.rating });

function activeGameOf(userId) {
  for (const g of live.values()) {
    if (g.status === 'active' && (g.white.id === userId || g.black.id === userId)) return g;
  }
  return null;
}
export function userInActiveGame(userId) {
  return !!(userId && activeGameOf(userId));
}

function clocksNow(g) {
  const out = { white: g.whiteMs, black: g.blackMs };
  if (g.initial > 0 && g.status === 'active' && g.chess.history().length >= ABORT_PLIES) {
    const elapsed = Date.now() - g.turnStartedAt;
    if (g.chess.turn() === 'w') out.white = Math.max(0, out.white - elapsed);
    else out.black = Math.max(0, out.black - elapsed);
  }
  return out;
}

function gameState(g) {
  return {
    id: g.id,
    white: g.white,
    black: g.black,
    rated: !!g.rated,
    timeControl: { initial: g.initial, increment: g.increment },
    moves: g.chess.history(),
    fen: g.chess.fen(),
    turn: g.chess.turn(),
    clocks: g.initial > 0 ? clocksNow(g) : null,
    clockRunning: g.initial > 0 && g.status === 'active' && g.chess.history().length >= ABORT_PLIES,
    status: g.status,
    result: g.result,
    reason: g.reason,
    drawOffer: g.drawOffer,
    ratingChange: g.ratingChange || null,
    serverNow: Date.now(),
  };
}

function broadcastGame(g) {
  const state = gameState(g);
  for (const res of g.subscribers) send(res, 'state', state);
}

function persist(g) {
  db.prepare('UPDATE games SET moves = ?, white_ms = ?, black_ms = ? WHERE id = ?').run(
    g.chess.history().join(' '),
    g.whiteMs,
    g.blackMs,
    g.id
  );
}

function scheduleFlag(g) {
  clearTimeout(g.timer);
  if (!(g.initial > 0) || g.status !== 'active' || g.chess.history().length < ABORT_PLIES) return;
  const remaining = g.chess.turn() === 'w' ? g.whiteMs : g.blackMs;
  g.timer = setTimeout(() => onFlag(g), Math.max(0, remaining) + 50);
}

function onFlag(g) {
  if (g.status !== 'active') return;
  const c = clocksNow(g);
  const loser = g.chess.turn();
  if ((loser === 'w' ? c.white : c.black) > 0) return scheduleFlag(g); // spurious wake-up
  if (loser === 'w') g.whiteMs = 0;
  else g.blackMs = 0;
  // FIDE: a flag is a draw if the opponent cannot possibly checkmate.
  const winner = loser === 'w' ? 'b' : 'w';
  const draw = !canMate(g.chess, winner);
  endGame(g, draw ? '1/2-1/2' : winner === 'w' ? '1-0' : '0-1', draw ? 'timeout_vs_insufficient' : 'timeout');
}

/** Rough "can this side still deliver mate" test: anything beyond a lone minor piece counts. */
function canMate(chess, color) {
  const pieces = chess
    .board()
    .flat()
    .filter((p) => p && p.color === color && p.type !== 'k');
  if (pieces.length === 0) return false;
  if (pieces.length === 1 && (pieces[0].type === 'n' || pieces[0].type === 'b')) return false;
  return true;
}

function endGame(g, result, reason) {
  if (g.status !== 'active') return;
  clearTimeout(g.timer);
  const aborted = result === null;
  g.status = aborted ? 'aborted' : 'finished';
  g.result = result;
  g.reason = reason;
  g.drawOffer = null;

  tx(() => {
    let wAfter = null;
    let bAfter = null;
    if (!aborted) {
      const w = db.prepare('SELECT * FROM users WHERE id = ?').get(g.white.id);
      const b = db.prepare('SELECT * FROM users WHERE id = ?').get(g.black.id);
      const score = result === '1-0' ? 1 : result === '0-1' ? 0 : 0.5;
      const col = (s) => (s === 1 ? 'wins' : s === 0 ? 'losses' : 'draws');
      if (g.rated) {
        const r = rate({ rating: w.rating, games: w.games }, { rating: b.rating, games: b.games }, score);
        wAfter = r.white;
        bAfter = r.black;
        g.ratingChange = { white: wAfter - w.rating, black: bAfter - b.rating, whiteAfter: wAfter, blackAfter: bAfter };
      }
      db.prepare(
        `UPDATE users SET games = games + 1, ${col(score)} = ${col(score)} + 1,
         rating = COALESCE(?, rating), peak_rating = MAX(peak_rating, COALESCE(?, rating)) WHERE id = ?`
      ).run(wAfter, wAfter, w.id);
      db.prepare(
        `UPDATE users SET games = games + 1, ${col(1 - score)} = ${col(1 - score)} + 1,
         rating = COALESCE(?, rating), peak_rating = MAX(peak_rating, COALESCE(?, rating)) WHERE id = ?`
      ).run(bAfter, bAfter, b.id);
    }
    if (wAfter != null) {
      const hist = db.prepare("INSERT INTO rating_history (user_id, kind, rating) VALUES (?, 'game', ?)");
      hist.run(g.white.id, wAfter);
      hist.run(g.black.id, bAfter);
    }
    db.prepare(
      `UPDATE games SET status = ?, result = ?, reason = ?, moves = ?, white_ms = ?, black_ms = ?,
       white_rating_after = ?, black_rating_after = ?, ended_at = datetime('now') WHERE id = ?`
    ).run(g.status, result, reason, g.chess.history().join(' '), g.whiteMs, g.blackMs, wAfter, bAfter, g.id);
  });

  broadcastGame(g);
  // Keep finished games in memory briefly so late subscribers get the final state.
  setTimeout(() => live.delete(g.id), 10 * 60_000).unref();
}

function checkNaturalEnd(g) {
  const c = g.chess;
  if (c.isCheckmate()) return endGame(g, c.turn() === 'w' ? '0-1' : '1-0', 'checkmate');
  if (c.isStalemate()) return endGame(g, '1/2-1/2', 'stalemate');
  if (c.isInsufficientMaterial()) return endGame(g, '1/2-1/2', 'insufficient_material');
  if (c.isThreefoldRepetition()) return endGame(g, '1/2-1/2', 'threefold_repetition');
  if (c.isDraw()) return endGame(g, '1/2-1/2', 'fifty_moves');
}

function createGame(seek, accepter) {
  const creator = seek.user;
  let creatorWhite = seek.color === 'white' ? true : seek.color === 'black' ? false : Math.random() < 0.5;
  const white = creatorWhite ? creator : userBrief(accepter);
  const black = creatorWhite ? userBrief(accepter) : creator;
  const id = randomBytes(6).toString('base64url');
  const ms = seek.initial * 1000;
  db.prepare(
    `INSERT INTO games (id, white_id, black_id, rated, time_initial, time_increment, status, white_ms, black_ms,
     white_rating_before, black_rating_before) VALUES (?, ?, ?, ?, ?, ?, 'active', ?, ?, ?, ?)`
  ).run(id, white.id, black.id, seek.rated ? 1 : 0, seek.initial, seek.increment, ms, ms, white.rating, black.rating);
  const g = {
    id,
    white,
    black,
    rated: seek.rated,
    initial: seek.initial,
    increment: seek.increment,
    chess: new Chess(),
    whiteMs: ms,
    blackMs: ms,
    turnStartedAt: Date.now(),
    timer: null,
    drawOffer: null,
    status: 'active',
    result: null,
    reason: null,
    subscribers: new Set(),
  };
  live.set(id, g);
  return g;
}

/** After a restart, resume active games from the database (time while down is not charged). */
function restoreActiveGames() {
  const rows = db
    .prepare(
      `SELECT g.*, w.username AS wname, b.username AS bname FROM games g
       JOIN users w ON w.id = g.white_id JOIN users b ON b.id = g.black_id WHERE g.status = 'active'`
    )
    .all();
  for (const r of rows) {
    const chess = new Chess();
    for (const san of r.moves ? r.moves.split(' ') : []) chess.move(san);
    const g = {
      id: r.id,
      white: { id: r.white_id, username: r.wname, rating: r.white_rating_before },
      black: { id: r.black_id, username: r.bname, rating: r.black_rating_before },
      rated: !!r.rated,
      initial: r.time_initial,
      increment: r.time_increment,
      chess,
      whiteMs: r.white_ms,
      blackMs: r.black_ms,
      turnStartedAt: Date.now(),
      timer: null,
      drawOffer: null,
      status: 'active',
      result: null,
      reason: null,
      subscribers: new Set(),
    };
    live.set(g.id, g);
    scheduleFlag(g);
  }
}

function loadGame(id) {
  if (live.has(id)) return live.get(id);
  return null;
}

/** A finished game straight from the database (for history / analysis). */
function storedGame(id) {
  const r = db
    .prepare(
      `SELECT g.*, w.username AS wname, b.username AS bname FROM games g
       JOIN users w ON w.id = g.white_id JOIN users b ON b.id = g.black_id WHERE g.id = ?`
    )
    .get(id);
  if (!r) return null;
  const chess = new Chess();
  for (const san of r.moves ? r.moves.split(' ') : []) chess.move(san);
  return {
    id: r.id,
    white: { id: r.white_id, username: r.wname, rating: r.white_rating_before },
    black: { id: r.black_id, username: r.bname, rating: r.black_rating_before },
    rated: !!r.rated,
    timeControl: { initial: r.time_initial, increment: r.time_increment },
    moves: chess.history(),
    fen: chess.fen(),
    turn: chess.turn(),
    clocks: r.time_initial > 0 ? { white: r.white_ms, black: r.black_ms } : null,
    clockRunning: false,
    status: r.status,
    result: r.result,
    reason: r.reason,
    drawOffer: null,
    ratingChange:
      r.white_rating_after != null
        ? {
            white: r.white_rating_after - r.white_rating_before,
            black: r.black_rating_after - r.black_rating_before,
            whiteAfter: r.white_rating_after,
            blackAfter: r.black_rating_after,
          }
        : null,
    createdAt: r.created_at,
    endedAt: r.ended_at,
    serverNow: Date.now(),
  };
}

function colorOf(g, userId) {
  if (g.white.id === userId) return 'w';
  if (g.black.id === userId) return 'b';
  return null;
}

// ---- routes -------------------------------------------------------------------
export function mountGameRoutes(app) {
  restoreActiveGames();

  // Lobby stream: open challenges, online count, and "your game started" pings.
  app.get('/api/lobby/stream', requireUser, (req, res) => {
    openStream(req, res);
    const uid = req.user.id;
    if (!lobbyClients.has(uid)) lobbyClients.set(uid, new Set());
    lobbyClients.get(uid).add(res);
    send(res, 'lobby', lobbySnapshot());
    const active = activeGameOf(uid);
    if (active) send(res, 'start', { gameId: active.id });
    broadcastLobby();
    req.on('close', () => {
      const set = lobbyClients.get(uid);
      set?.delete(res);
      if (set && set.size === 0) {
        lobbyClients.delete(uid);
        if (removeSeeksOf(uid)) broadcastLobby(); // leaving the lobby withdraws your challenge
        else broadcastLobby();
      }
    });
  });

  app.post('/api/seeks', requireUser, requireJson, (req, res) => {
    const initial = Math.round(Number(req.body?.initial));
    const increment = Math.round(Number(req.body?.increment));
    const color = ['white', 'black', 'random'].includes(req.body?.color) ? req.body.color : 'random';
    if (!(initial >= 0 && initial <= 3 * 3600) || !(increment >= 0 && increment <= 180)) {
      return res.status(400).json({ error: 'bad_time_control' });
    }
    if (activeGameOf(req.user.id)) return res.status(409).json({ error: 'already_playing' });
    removeSeeksOf(req.user.id);
    const seek = {
      id: randomBytes(5).toString('base64url'),
      user: userBrief(req.user),
      initial,
      increment,
      rated: !!req.body?.rated,
      color,
      createdAt: Date.now(),
    };
    seeks.set(seek.id, seek);
    broadcastLobby();
    res.status(201).json({ seek });
  });

  app.delete('/api/seeks/mine', requireUser, (req, res) => {
    if (removeSeeksOf(req.user.id)) broadcastLobby();
    res.json({ ok: true });
  });

  app.post('/api/seeks/:id/accept', requireUser, requireJson, (req, res) => {
    const seek = seeks.get(req.params.id);
    if (!seek) return res.status(404).json({ error: 'seek_gone' });
    if (seek.user.id === req.user.id) return res.status(400).json({ error: 'own_seek' });
    if (activeGameOf(req.user.id) || activeGameOf(seek.user.id)) return res.status(409).json({ error: 'already_playing' });
    seeks.delete(seek.id);
    removeSeeksOf(req.user.id);
    const g = createGame(seek, req.user);
    broadcastLobby();
    notifyUser(seek.user.id, 'start', { gameId: g.id });
    res.status(201).json({ gameId: g.id });
  });

  app.get('/api/me/active', requireUser, (req, res) => {
    const g = activeGameOf(req.user.id);
    res.json({ gameId: g ? g.id : null });
  });

  app.get('/api/games/:id', (req, res) => {
    const g = loadGame(req.params.id);
    if (g) return res.json(gameState(g));
    const s = storedGame(req.params.id);
    if (!s) return res.status(404).json({ error: 'not_found' });
    res.json(s);
  });

  app.get('/api/games/:id/stream', (req, res) => {
    const g = loadGame(req.params.id);
    if (!g) {
      const s = storedGame(req.params.id);
      if (!s) return res.status(404).end();
      openStream(req, res);
      return send(res, 'state', s);
    }
    openStream(req, res);
    g.subscribers.add(res);
    send(res, 'state', gameState(g));
    req.on('close', () => g.subscribers.delete(res));
  });

  // Every action below: the game must be live and the user one of its players.
  const withPlayer = (handler) => (req, res) => {
    const g = loadGame(req.params.id);
    if (!g || g.status !== 'active') return res.status(409).json({ error: 'game_not_active' });
    const color = colorOf(g, req.user.id);
    if (!color) return res.status(403).json({ error: 'not_a_player' });
    handler(req, res, g, color);
  };

  app.post(
    '/api/games/:id/move',
    requireUser,
    requireJson,
    withPlayer((req, res, g, color) => {
      if (g.chess.turn() !== color) return res.status(409).json({ error: 'not_your_turn' });
      const { from, to, promotion } = req.body || {};
      let mv;
      try {
        mv = g.chess.move({ from: String(from), to: String(to), promotion: promotion ? String(promotion) : undefined });
      } catch {
        mv = null;
      }
      if (!mv) return res.status(400).json({ error: 'illegal_move' });

      // Clock: charge the mover, add the increment. Clocks start after both first moves.
      const plies = g.chess.history().length;
      if (g.initial > 0 && plies > ABORT_PLIES) {
        const elapsed = Date.now() - g.turnStartedAt;
        if (color === 'w') g.whiteMs = Math.max(0, g.whiteMs - elapsed) + g.increment * 1000;
        else g.blackMs = Math.max(0, g.blackMs - elapsed) + g.increment * 1000;
      }
      g.turnStartedAt = Date.now();
      if (g.drawOffer && g.drawOffer !== color) g.drawOffer = null; // a move declines an offer
      persist(g);
      checkNaturalEnd(g);
      if (g.status === 'active') {
        scheduleFlag(g);
        broadcastGame(g);
      }
      res.json({ ok: true });
    })
  );

  app.post(
    '/api/games/:id/resign',
    requireUser,
    requireJson,
    withPlayer((req, res, g, color) => {
      endGame(g, color === 'w' ? '0-1' : '1-0', 'resign');
      res.json({ ok: true });
    })
  );

  app.post(
    '/api/games/:id/abort',
    requireUser,
    requireJson,
    withPlayer((req, res, g) => {
      if (g.chess.history().length >= ABORT_PLIES) return res.status(409).json({ error: 'too_late_to_abort' });
      endGame(g, null, 'aborted');
      res.json({ ok: true });
    })
  );

  app.post(
    '/api/games/:id/draw',
    requireUser,
    requireJson,
    withPlayer((req, res, g, color) => {
      const action = req.body?.action;
      if (action === 'offer') {
        if (g.drawOffer && g.drawOffer !== color) endGame(g, '1/2-1/2', 'agreement');
        else {
          g.drawOffer = color;
          broadcastGame(g);
        }
      } else if (action === 'accept' && g.drawOffer && g.drawOffer !== color) {
        endGame(g, '1/2-1/2', 'agreement');
      } else if (action === 'decline' && g.drawOffer && g.drawOffer !== color) {
        g.drawOffer = null;
        broadcastGame(g);
      } else {
        return res.status(400).json({ error: 'bad_draw_action' });
      }
      res.json({ ok: true });
    })
  );

  // ---- history, profiles, leaderboard ----
  const listGames = (userId, limit = 30) =>
    db
      .prepare(
        `SELECT g.id, g.rated, g.time_initial, g.time_increment, g.status, g.result, g.reason, g.created_at, g.ended_at,
                g.white_rating_before, g.black_rating_before, g.white_rating_after, g.black_rating_after,
                w.username AS white, b.username AS black,
                (length(g.moves) - length(replace(g.moves, ' ', '')) + (g.moves <> '')) AS plies
         FROM games g JOIN users w ON w.id = g.white_id JOIN users b ON b.id = g.black_id
         WHERE (g.white_id = ? OR g.black_id = ?) AND g.status = 'finished'
         ORDER BY g.created_at DESC LIMIT ?`
      )
      .all(userId, userId, limit);

  app.get('/api/me/games', requireUser, (req, res) => res.json({ games: listGames(req.user.id) }));

  app.get('/api/users/:username', (req, res) => {
    const u = db.prepare('SELECT * FROM users WHERE username = ?').get(req.params.username);
    if (!u) return res.status(404).json({ error: 'not_found' });
    res.json({ user: publicUser(u), games: listGames(u.id, 20) });
  });

  // ?kind=game (default) ranks by game rating; ?kind=puzzle by puzzle rating.
  app.get('/api/leaderboard', (req, res) => {
    const puzzle = req.query.kind === 'puzzle';
    const rows = db
      .prepare(
        puzzle
          ? `SELECT username, avatar, rating, puzzle_rating, puzzle_peak, puzzle_count, puzzle_solved, streak_best, games
             FROM users WHERE puzzle_count > 0 ORDER BY puzzle_rating DESC, puzzle_count DESC LIMIT 100`
          : `SELECT username, avatar, rating, peak_rating, games, wins, losses, draws, puzzle_rating FROM users
             WHERE games > 0 ORDER BY rating DESC, games DESC LIMIT 100`
      )
      .all();
    res.json({ players: rows });
  });
}
