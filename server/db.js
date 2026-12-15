// SQLite storage (Node's built-in node:sqlite — no native dependency).
// Holds accounts, sessions, online games and the AI answer cache.
import { DatabaseSync } from 'node:sqlite';
import { mkdirSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const file = resolve(here, process.env.DB_PATH || 'data/chessmentor.db');
mkdirSync(dirname(file), { recursive: true });

export const db = new DatabaseSync(file);
db.exec(`
  PRAGMA journal_mode = WAL;
  PRAGMA foreign_keys = ON;

  CREATE TABLE IF NOT EXISTS users (
    id            INTEGER PRIMARY KEY,
    username      TEXT NOT NULL UNIQUE COLLATE NOCASE,
    password_hash TEXT NOT NULL,
    rating        INTEGER NOT NULL DEFAULT 1200,
    peak_rating   INTEGER NOT NULL DEFAULT 1200,
    games         INTEGER NOT NULL DEFAULT 0,
    wins          INTEGER NOT NULL DEFAULT 0,
    losses        INTEGER NOT NULL DEFAULT 0,
    draws         INTEGER NOT NULL DEFAULT 0,
    created_at    TEXT NOT NULL DEFAULT (datetime('now'))
  );

  CREATE TABLE IF NOT EXISTS sessions (
    token_hash TEXT PRIMARY KEY,
    user_id    INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    expires_at INTEGER NOT NULL
  );

  CREATE TABLE IF NOT EXISTS games (
    id              TEXT PRIMARY KEY,
    white_id        INTEGER NOT NULL REFERENCES users(id),
    black_id        INTEGER NOT NULL REFERENCES users(id),
    rated           INTEGER NOT NULL,
    time_initial    INTEGER NOT NULL,   -- seconds; 0 = no clock
    time_increment  INTEGER NOT NULL,   -- seconds added per move
    status          TEXT NOT NULL,      -- 'active' | 'finished' | 'aborted'
    result          TEXT,               -- '1-0' | '0-1' | '1/2-1/2'
    reason          TEXT,               -- checkmate, resign, timeout, stalemate, draw, agreement, ...
    moves           TEXT NOT NULL DEFAULT '',
    white_ms        INTEGER,
    black_ms        INTEGER,
    white_rating_before INTEGER, black_rating_before INTEGER,
    white_rating_after  INTEGER, black_rating_after  INTEGER,
    created_at      TEXT NOT NULL DEFAULT (datetime('now')),
    ended_at        TEXT
  );
  CREATE INDEX IF NOT EXISTS games_white ON games(white_id);
  CREATE INDEX IF NOT EXISTS games_black ON games(black_id);

  CREATE TABLE IF NOT EXISTS llm_cache (
    key        TEXT PRIMARY KEY,   -- sha256 of the request
    response   TEXT NOT NULL,
    created_at TEXT NOT NULL DEFAULT (datetime('now'))
  );
`);

// --- Platform tables (profiles, history, training games, analyses, puzzles) ---
db.exec(`
  -- One row per rating change: online games ('game') and rated puzzles ('puzzle').
  CREATE TABLE IF NOT EXISTS rating_history (
    id      INTEGER PRIMARY KEY,
    user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    kind    TEXT NOT NULL,          -- 'game' | 'puzzle'
    rating  INTEGER NOT NULL,
    at      TEXT NOT NULL DEFAULT (datetime('now'))
  );
  CREATE INDEX IF NOT EXISTS rating_history_user ON rating_history(user_id, kind, at);

  -- Games against Stockfish in the training room (saved when signed in).
  CREATE TABLE IF NOT EXISTS training_games (
    id          INTEGER PRIMARY KEY,
    user_id     INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    color       TEXT NOT NULL,      -- 'w' | 'b'
    level       INTEGER,            -- Stockfish skill level
    result      TEXT NOT NULL,      -- 'win' | 'loss' | 'draw'
    reason      TEXT,
    moves       TEXT NOT NULL,
    opening     TEXT,
    created_at  TEXT NOT NULL DEFAULT (datetime('now'))
  );
  CREATE INDEX IF NOT EXISTS training_games_user ON training_games(user_id, created_at);

  -- Engine analysis summary of one game for one player (accuracy, move-quality
  -- counts, accuracy per phase). source: 'online' | 'training'.
  CREATE TABLE IF NOT EXISTS analyses (
    source     TEXT NOT NULL,
    game_id    TEXT NOT NULL,
    user_id    INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    summary    TEXT NOT NULL,       -- JSON
    created_at TEXT NOT NULL DEFAULT (datetime('now')),
    PRIMARY KEY (source, game_id, user_id)
  );

  CREATE TABLE IF NOT EXISTS puzzle_attempts (
    id            INTEGER PRIMARY KEY,
    user_id       INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    puzzle_id     TEXT NOT NULL,
    solved        INTEGER NOT NULL,
    rating_before INTEGER NOT NULL,
    rating_after  INTEGER NOT NULL,
    themes        TEXT NOT NULL DEFAULT '',
    ms            INTEGER,
    at            TEXT NOT NULL DEFAULT (datetime('now'))
  );
  CREATE INDEX IF NOT EXISTS puzzle_attempts_user ON puzzle_attempts(user_id, at);
`);

// Add columns to existing tables when an older database is opened.
function addColumn(table, column, definition) {
  const cols = db.prepare(`PRAGMA table_info(${table})`).all().map((c) => c.name);
  if (!cols.includes(column)) db.exec(`ALTER TABLE ${table} ADD COLUMN ${column} ${definition}`);
}
addColumn('users', 'avatar', "TEXT NOT NULL DEFAULT ''");
addColumn('users', 'bio', "TEXT NOT NULL DEFAULT ''");
addColumn('users', 'country', "TEXT NOT NULL DEFAULT ''");
addColumn('users', 'puzzle_rating', 'INTEGER NOT NULL DEFAULT 1200');
addColumn('users', 'puzzle_peak', 'INTEGER NOT NULL DEFAULT 1200');
addColumn('users', 'puzzle_count', 'INTEGER NOT NULL DEFAULT 0');
addColumn('users', 'puzzle_solved', 'INTEGER NOT NULL DEFAULT 0');
addColumn('users', 'streak_best', 'INTEGER NOT NULL DEFAULT 0');
addColumn('training_games', 'bot', "TEXT");

/** Run `fn` inside a transaction. */
export function tx(fn) {
  db.exec('BEGIN');
  try {
    const out = fn();
    db.exec('COMMIT');
    return out;
  } catch (err) {
    db.exec('ROLLBACK');
    throw err;
  }
}
