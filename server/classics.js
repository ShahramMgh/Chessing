// Famous games ("classics"): curated games of great players, with AI
// explanations generated once per game/language/depth and cached forever.
//
//   GET  /api/classics                    players + game list (no moves)
//   GET  /api/classics/:id                one game with moves
//   GET  /api/classics/:id/explain        cached explanation (anyone) or 404
//   POST /api/classics/:id/explain        generate it (signed-in, counts against the AI quota)
//
// The prompt is built from the STORED moves. The client only contributes its
// Stockfish numbers, which are checked against the stored game first.
import { readFileSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { Chess } from 'chess.js';
import { db } from './db.js';
import { requireJson } from './auth.js';
import { userInActiveGame } from './games.js';
import { overQuota, recordCoachCall } from './quota.js';
import { getSystemPrompt, buildUserMessage, maxTokensFor } from './coachPrompt.js';

const here = dirname(fileURLToPath(import.meta.url));
const DATA = JSON.parse(gunzipSync(readFileSync(join(here, 'classics/classics.json.gz'))).toString('utf8'));
const BY_ID = new Map(DATA.games.map((g) => [g.id, g]));
const LIST = DATA.games.map(({ moves, ...rest }) => ({ ...rest, plies: moves.split(' ').length }));

db.exec(`CREATE TABLE IF NOT EXISTS classic_explanations (
  game_id TEXT NOT NULL,
  lang TEXT NOT NULL,
  depth TEXT NOT NULL,
  kind TEXT NOT NULL,          -- 'story' | 'moment' | 'analysis'
  ply INTEGER NOT NULL DEFAULT 0,
  text TEXT NOT NULL,
  created_at INTEGER NOT NULL,
  PRIMARY KEY (game_id, lang, depth, kind, ply)
)`);
const selectRows = db.prepare('SELECT kind, ply, text FROM classic_explanations WHERE game_id = ? AND lang = ? AND depth = ?');
const insertRow = db.prepare(
  'INSERT OR REPLACE INTO classic_explanations (game_id, lang, depth, kind, ply, text, created_at) VALUES (?, ?, ?, ?, ?, ?, ?)'
);
const cachedLangs = db.prepare('SELECT DISTINCT game_id, lang, depth FROM classic_explanations WHERE kind = ?');

const LANGS = ['en', 'fr', 'fa'];
const QUALITIES = new Set(['brilliant', 'best', 'good', 'inaccuracy', 'mistake', 'blunder']);
const EVAL_RE = /^(#|[+\-−]?\d{1,3}(\.\d{1,2})?|[+\-−]?M\d{1,3}|#-?\d{1,3})$/;

// One generation per key at a time: concurrent requests share the same promise.
const inFlight = new Map();

function readCache(id, lang, depth) {
  const rows = selectRows.all(id, lang, depth);
  const story = rows.find((r) => r.kind === 'story');
  if (!story) return null;
  const moments = {};
  for (const r of rows) if (r.kind === 'moment') moments[r.ply] = r.text;
  const a = rows.find((r) => r.kind === 'analysis');
  let analysis = null;
  try {
    analysis = a ? JSON.parse(a.text) : null;
  } catch {
    analysis = null;
  }
  return { cached: true, story: story.text, moments, analysis };
}

/** Check the client's Stockfish data against the stored game; drop anything that doesn't fit. */
export function sanitizeAnalysis(game, input = {}) {
  const san = game.moves.split(' ');
  const plies = san.length;
  const fens = [];
  const replay = new Chess();
  fens.push(replay.fen());
  for (const m of san) {
    replay.move(m);
    fens.push(replay.fen());
  }

  const evals = Array.isArray(input.evals)
    ? input.evals.slice(0, plies + 1).map((e) => {
        const t = String(e ?? '').trim().slice(0, 8);
        return EVAL_RE.test(t) ? t : '';
      })
    : [];
  const curve = Array.isArray(input.curve)
    ? input.curve.slice(0, plies + 1).map((v) => Math.max(-10, Math.min(10, Number(v) || 0)))
    : [];
  const qualities = Array.isArray(input.qualities)
    ? input.qualities.slice(0, plies).map((q) => (QUALITIES.has(q) ? q : null))
    : [];

  const legalLine = (fen, line, max) => {
    const c = new Chess(fen);
    const out = [];
    for (const m of (Array.isArray(line) ? line : []).slice(0, max)) {
      try {
        out.push(c.move(String(m).slice(0, 10)).san);
      } catch {
        break;
      }
    }
    return out;
  };

  const seen = new Set();
  const keyMoments = (Array.isArray(input.keyMoments) ? input.keyMoments : [])
    .map((m) => {
      const ply = Math.trunc(Number(m?.ply));
      if (!(ply >= 1 && ply <= plies) || seen.has(ply) || !QUALITIES.has(m?.quality)) return null;
      seen.add(ply);
      const fenBefore = fens[ply - 1];
      const best = legalLine(fenBefore, [m.bestSan], 1)[0] || null;
      return {
        ply,
        quality: m.quality,
        bestSan: best && best !== san[ply - 1] ? best : null,
        bestLineSan: best ? legalLine(fenBefore, m.bestLineSan, 6) : [],
      };
    })
    .filter(Boolean)
    .sort((a, b) => a.ply - b.ply)
    .slice(0, 8);

  const pct = (v) => (Number.isFinite(Number(v)) ? Math.max(0, Math.min(100, Math.round(Number(v)))) : null);
  const accuracy = input.accuracy ? { w: pct(input.accuracy.w), b: pct(input.accuracy.b) } : null;
  const opening = typeof input.opening === 'string' ? input.opening.replace(/[^\p{L}\p{N} '’:,()./-]/gu, '').slice(0, 80) : null;

  return { evals, curve, qualities, keyMoments, accuracy, opening };
}

/** "STORY: ... MOMENT 12: ..." -> { story, moments } */
export function parseExplanation(text, plies) {
  const t = String(text || '').replace(/\r/g, '');
  const firstMoment = t.search(/^\s*\**MOMENT\s+\d+/im);
  const storyPart = firstMoment >= 0 ? t.slice(0, firstMoment) : t;
  const story = storyPart.replace(/^\s*\**STORY\**\s*:\s*/i, '').trim();
  const moments = {};
  for (const m of t.matchAll(/^\s*\**MOMENT\s+(\d+)\**\s*:\s*([\s\S]*?)(?=^\s*\**MOMENT\s+\d+|$(?![\s\S]))/gim)) {
    const ply = Number(m[1]);
    if (ply >= 1 && ply <= plies && m[2].trim()) moments[ply] = m[2].trim();
  }
  return { story, moments };
}

export function mountClassicsRoutes(app, { getProvider, recordUsage }) {
  app.get('/api/classics', (_req, res) => {
    const cached = {};
    for (const r of cachedLangs.all('story')) (cached[r.game_id] ||= []).push(`${r.lang}:${r.depth}`);
    res.set('Cache-Control', 'public, max-age=300');
    res.json({ players: DATA.players, games: LIST.map((g) => ({ ...g, explained: cached[g.id] || [] })) });
  });

  app.get('/api/classics/:id', (req, res) => {
    const g = BY_ID.get(req.params.id);
    if (!g) return res.status(404).json({ error: 'not_found' });
    res.json({ game: g, player: DATA.players.find((p) => p.id === g.player) || null });
  });

  app.get('/api/classics/:id/explain', (req, res) => {
    const g = BY_ID.get(req.params.id);
    if (!g) return res.status(404).json({ error: 'not_found' });
    const lang = LANGS.includes(req.query.lang) ? req.query.lang : 'en';
    const depth = req.query.depth === 'deep' ? 'deep' : 'fast';
    const hit = readCache(g.id, lang, depth);
    if (!hit) return res.status(404).json({ cached: false });
    res.json(hit);
  });

  app.post('/api/classics/:id/explain', requireJson, async (req, res) => {
    const g = BY_ID.get(req.params.id);
    if (!g) return res.status(404).json({ error: 'not_found' });
    if (!req.user) return res.status(401).json({ error: 'signin_required' });
    const lang = LANGS.includes(req.body?.lang) ? req.body.lang : 'en';
    const depth = req.body?.depth === 'deep' ? 'deep' : 'fast';

    const hit = readCache(g.id, lang, depth);
    if (hit) return res.json(hit); // free: someone already paid for it

    const key = `${g.id}|${lang}|${depth}`;
    if (inFlight.has(key)) {
      try {
        return res.json(await inFlight.get(key)); // shares the running generation, no second call
      } catch {
        return res.status(502).json({ error: 'generation_failed' });
      }
    }

    if (userInActiveGame(req.user.id)) return res.status(403).json({ error: 'fair_play' });
    if (overQuota(req.user.id)) return res.status(429).json({ error: 'quota' });
    const provider = getProvider();
    if (!provider?.enabled || !provider.stream) return res.status(503).json({ error: 'coach_offline' });

    const analysis = sanitizeAnalysis(g, req.body?.analysis);
    const job = (async () => {
      recordCoachCall.run(req.user.id, Date.now());
      const system = getSystemPrompt('classic', { band: 'club', depth });
      const userMessage = buildUserMessage({ mode: 'classic', language: lang, depth, game: g, analysis });
      let full = '';
      await provider.stream({
        system,
        userMessage,
        maxTokens: maxTokensFor('classic', depth),
        onUsage: (u) => recordUsage('classic', u),
        onText: (d) => {
          full += d;
        },
      });
      // The provider marks reasoning (\x01) and the answer (\x02): keep the answer.
      const a = full.lastIndexOf('\u0002');
      const answer = a >= 0 ? full.slice(a + 1) : full.includes('\u0001') ? '' : full;
      const { story, moments } = parseExplanation(answer, g.moves.split(' ').length);
      if (!story) throw new Error('empty explanation');
      const now = Date.now();
      const snapshot = JSON.stringify({ curve: analysis.curve, qualities: analysis.qualities, keyMoments: analysis.keyMoments, accuracy: analysis.accuracy, opening: analysis.opening, evals: analysis.evals });
      db.exec('BEGIN');
      try {
        insertRow.run(g.id, lang, depth, 'story', 0, story, now);
        for (const [ply, text] of Object.entries(moments)) insertRow.run(g.id, lang, depth, 'moment', Number(ply), text, now);
        insertRow.run(g.id, lang, depth, 'analysis', 0, snapshot, now);
        db.exec('COMMIT');
      } catch (e) {
        db.exec('ROLLBACK');
        throw e;
      }
      return readCache(g.id, lang, depth);
    })();
    inFlight.set(key, job);
    try {
      res.json({ ...(await job), cached: false });
    } catch (err) {
      console.error('[classics] explain failed:', err?.message || err);
      res.status(502).json({ error: 'generation_failed' });
    } finally {
      inFlight.delete(key);
    }
  });
}
