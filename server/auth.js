// Accounts and sessions.
// ------------------------------------------------------------------
// - Passwords: scrypt with a per-user random salt, compared in constant time.
// - Sessions: a random 256-bit token in an httpOnly, SameSite=Lax cookie; only
//   its SHA-256 hash is stored, so a leaked database cannot be used to log in.
// - Mutating requests must be JSON, which a cross-site HTML form cannot send,
//   so together with SameSite cookies this blocks CSRF.
// - Login attempts are rate-limited per IP + username.
import { randomBytes, scrypt as scryptCb, timingSafeEqual, createHash } from 'node:crypto';
import { promisify } from 'node:util';
import { db } from './db.js';
import { START_RATING } from './elo.js';

const scrypt = promisify(scryptCb);
const COOKIE = 'cm_session';
const SESSION_DAYS = 30;
const USERNAME_RE = /^[A-Za-z0-9_-]{3,20}$/;

const sha256 = (s) => createHash('sha256').update(s).digest('hex');

async function hashPassword(password) {
  const salt = randomBytes(16);
  const key = await scrypt(password, salt, 64);
  return `scrypt$${salt.toString('hex')}$${key.toString('hex')}`;
}

async function verifyPassword(password, stored) {
  const [scheme, saltHex, keyHex] = String(stored).split('$');
  if (scheme !== 'scrypt' || !saltHex || !keyHex) return false;
  const expected = Buffer.from(keyHex, 'hex');
  const key = await scrypt(password, Buffer.from(saltHex, 'hex'), expected.length);
  return timingSafeEqual(key, expected);
}

// A fixed hash to compare against when the username does not exist, so the
// response time does not reveal which usernames are registered.
const DUMMY_HASH = await hashPassword(randomBytes(12).toString('hex'));

function parseCookies(header = '') {
  const out = {};
  for (const part of header.split(';')) {
    const i = part.indexOf('=');
    if (i > 0) out[part.slice(0, i).trim()] = decodeURIComponent(part.slice(i + 1).trim());
  }
  return out;
}

function setSessionCookie(res, token) {
  const secure = process.env.NODE_ENV === 'production' ? '; Secure' : '';
  res.setHeader(
    'Set-Cookie',
    `${COOKIE}=${token}; HttpOnly; SameSite=Lax; Path=/; Max-Age=${SESSION_DAYS * 86400}${secure}`
  );
}

function clearSessionCookie(res) {
  res.setHeader('Set-Cookie', `${COOKIE}=; HttpOnly; SameSite=Lax; Path=/; Max-Age=0`);
}

function createSession(res, userId) {
  const token = randomBytes(32).toString('hex');
  db.prepare('INSERT INTO sessions (token_hash, user_id, expires_at) VALUES (?, ?, ?)').run(
    sha256(token),
    userId,
    Date.now() + SESSION_DAYS * 86400 * 1000
  );
  setSessionCookie(res, token);
}

/** Public view of a user row. */
export function publicUser(u) {
  if (!u) return null;
  return {
    id: u.id,
    username: u.username,
    rating: u.rating,
    peakRating: u.peak_rating,
    games: u.games,
    wins: u.wins,
    losses: u.losses,
    draws: u.draws,
    avatar: u.avatar || '',
    bio: u.bio || '',
    country: u.country || '',
    puzzleRating: u.puzzle_rating ?? 1200,
    puzzlePeak: u.puzzle_peak ?? 1200,
    puzzleCount: u.puzzle_count ?? 0,
    puzzleSolved: u.puzzle_solved ?? 0,
    streakBest: u.streak_best ?? 0,
    createdAt: u.created_at,
  };
}

/** Express middleware: attaches req.user (or null) from the session cookie. */
export function sessionMiddleware(req, _res, next) {
  req.user = null;
  const token = parseCookies(req.headers.cookie)[COOKIE];
  if (token && /^[a-f0-9]{64}$/.test(token)) {
    const row = db
      .prepare(
        `SELECT u.* FROM sessions s JOIN users u ON u.id = s.user_id
         WHERE s.token_hash = ? AND s.expires_at > ?`
      )
      .get(sha256(token), Date.now());
    if (row) req.user = row;
  }
  next();
}

export function requireUser(req, res, next) {
  if (!req.user) return res.status(401).json({ error: 'not_signed_in' });
  next();
}

/** Reject state-changing requests that are not JSON (CSRF guard). */
export function requireJson(req, res, next) {
  if (req.method !== 'GET' && req.method !== 'HEAD' && !req.is('application/json')) {
    return res.status(415).json({ error: 'json_required' });
  }
  next();
}

// ---- login rate limiting --------------------------------------------------------
const attempts = new Map(); // key -> { count, resetAt }
const MAX_ATTEMPTS = 10;
const WINDOW_MS = 15 * 60 * 1000;

function tooManyAttempts(key) {
  const now = Date.now();
  const a = attempts.get(key);
  if (!a || a.resetAt < now) {
    attempts.set(key, { count: 1, resetAt: now + WINDOW_MS });
    return false;
  }
  a.count += 1;
  return a.count > MAX_ATTEMPTS;
}

// ---- routes -------------------------------------------------------------------
export function mountAuthRoutes(app) {
  app.get('/api/auth/me', (req, res) => res.json({ user: publicUser(req.user) }));

  app.post('/api/auth/register', requireJson, async (req, res) => {
    const username = String(req.body?.username || '').trim();
    const password = String(req.body?.password || '');
    if (!USERNAME_RE.test(username)) return res.status(400).json({ error: 'invalid_username' });
    if (password.length < 8 || password.length > 200) return res.status(400).json({ error: 'weak_password' });
    if (tooManyAttempts(`register|${req.ip}`)) return res.status(429).json({ error: 'too_many_attempts' });

    const exists = db.prepare('SELECT 1 FROM users WHERE username = ?').get(username);
    if (exists) return res.status(409).json({ error: 'username_taken' });

    const hash = await hashPassword(password);
    const { lastInsertRowid } = db
      .prepare('INSERT INTO users (username, password_hash, rating, peak_rating) VALUES (?, ?, ?, ?)')
      .run(username, hash, START_RATING, START_RATING);
    createSession(res, Number(lastInsertRowid));
    const user = db.prepare('SELECT * FROM users WHERE id = ?').get(lastInsertRowid);
    res.status(201).json({ user: publicUser(user) });
  });

  app.post('/api/auth/login', requireJson, async (req, res) => {
    const username = String(req.body?.username || '').trim();
    const password = String(req.body?.password || '');
    if (tooManyAttempts(`login|${req.ip}|${username.toLowerCase()}`)) {
      return res.status(429).json({ error: 'too_many_attempts' });
    }
    const user = db.prepare('SELECT * FROM users WHERE username = ?').get(username);
    const ok = await verifyPassword(password, user ? user.password_hash : DUMMY_HASH);
    if (!user || !ok) return res.status(401).json({ error: 'bad_credentials' });
    createSession(res, user.id);
    res.json({ user: publicUser(user) });
  });

  app.post('/api/auth/logout', requireJson, (req, res) => {
    const token = parseCookies(req.headers.cookie)[COOKIE];
    if (token) db.prepare('DELETE FROM sessions WHERE token_hash = ?').run(sha256(token));
    clearSessionCookie(res);
    res.json({ ok: true });
  });

  // Housekeeping: drop expired sessions hourly.
  setInterval(() => db.prepare('DELETE FROM sessions WHERE expires_at < ?').run(Date.now()), 3600_000).unref();
}
