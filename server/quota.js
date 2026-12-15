// Per-player limits on real LLM calls (cached answers never count).
// Shared by the live coach (/api/coach) and the famous-games explanations.
import { db } from './db.js';

export const COACH_HOURLY_LIMIT = Number(process.env.COACH_HOURLY_LIMIT) || 60;
export const COACH_DAILY_LIMIT = Number(process.env.COACH_DAILY_LIMIT) || 300;

db.exec(`CREATE TABLE IF NOT EXISTS coach_calls (user_id INTEGER NOT NULL, at INTEGER NOT NULL);
         CREATE INDEX IF NOT EXISTS coach_calls_user ON coach_calls(user_id, at);`);

const insertCall = db.prepare('INSERT INTO coach_calls (user_id, at) VALUES (?, ?)');
const countCoachCalls = db.prepare('SELECT count(*) AS n FROM coach_calls WHERE user_id = ? AND at > ?');

/** Calls made by this player in the last hour and the last 24 hours. */
export function coachQuota(userId) {
  const now = Date.now();
  return { hour: countCoachCalls.get(userId, now - 3600_000).n, day: countCoachCalls.get(userId, now - 86400_000).n };
}

export function overQuota(userId) {
  const u = coachQuota(userId);
  return u.hour >= COACH_HOURLY_LIMIT || u.day >= COACH_DAILY_LIMIT;
}

export const recordCoachCall = { run: (userId, at = Date.now()) => insertCall.run(userId, at) };

setInterval(() => db.prepare('DELETE FROM coach_calls WHERE at < ?').run(Date.now() - 2 * 86400_000), 3600_000).unref();
