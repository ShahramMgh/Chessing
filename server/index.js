import 'dotenv/config';
import express from 'express';
import { createHash } from 'node:crypto';
import { existsSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { getSystemPrompt, buildUserMessage, maxTokensFor, levelBand, cacheKeyFor } from './coachPrompt.js';
import { getCoachProvider } from './providers.js';
import { db } from './db.js';
import { sessionMiddleware, mountAuthRoutes, requireJson } from './auth.js';
import { mountGameRoutes, userInActiveGame } from './games.js';
import { mountPuzzleRoutes } from './puzzles.js';
import { mountProfileRoutes } from './profile.js';
import { mountClassicsRoutes } from './classics.js';
import { coachQuota, recordCoachCall, COACH_HOURLY_LIMIT, COACH_DAILY_LIMIT } from './quota.js';
import { mountTtsRoutes } from './tts.js';

const PORT = process.env.PORT || 3001;
const provider = getCoachProvider();

const app = express();
// Which proxies to trust for the client IP (rate limits): the Vite dev proxy locally,
// the nginx container on the Docker network in production (TRUST_PROXY=uniquelocal).
app.set('trust proxy', process.env.TRUST_PROXY || 'loopback');
app.use(express.json({ limit: '256kb' }));
app.use(sessionMiddleware);
// Cross-origin isolation: lets the browser run the multi-threaded Stockfish
// (SharedArrayBuffer). "credentialless" still allows the web fonts from CDNs.
app.use((req, res, next) => {
  res.setHeader('Cross-Origin-Opener-Policy', 'same-origin');
  res.setHeader('Cross-Origin-Embedder-Policy', 'credentialless');
  next();
});

mountAuthRoutes(app);
mountTtsRoutes(app);
mountGameRoutes(app);
mountPuzzleRoutes(app);
mountProfileRoutes(app);
mountClassicsRoutes(app, { getProvider: () => provider, recordUsage: (m, u) => recordUsage(m, u) });

// ---- token accounting per coaching mode (GET /api/usage) ----------------------
const usageStats = {};
function recordUsage(mode, u) {
  const s = (usageStats[mode] ||= { calls: 0, input: 0, cachedInput: 0, output: 0, cacheHits: 0 });
  const cached = u.prompt_tokens_details?.cached_tokens || 0;
  s.calls += 1;
  s.input += u.prompt_tokens || 0;
  s.cachedInput += cached;
  s.output += u.completion_tokens || 0;
  if (process.env.LOG_USAGE !== '0') {
    console.log(`[coach] ${mode}: in ${u.prompt_tokens} (cached ${cached}) · out ${u.completion_tokens}`);
  }
}
app.get('/api/usage', (_req, res) => res.json(usageStats));

app.get('/api/health', (_req, res) => {
  res.json({ ok: true, provider: provider.name, model: provider.model, coachEnabled: provider.enabled });
});

// ---- answer cache: repeated lesson steps / analysis explanations cost nothing ----
const cacheGet = db.prepare('SELECT response FROM llm_cache WHERE key = ?');
const cachePut = db.prepare('INSERT OR REPLACE INTO llm_cache (key, response) VALUES (?, ?)');
const sha = (s) => createHash('sha256').update(s).digest('hex');

/**
 * POST /api/coach
 * Streams the coach's explanation back as chunked plain text.
 * Body: { mode, language, depth: 'fast'|'deep', rating?, ...mode-specific data }
 * The learner's level comes from their account rating when signed in, else from `rating`.
 */
app.post('/api/coach', requireJson, async (req, res) => {
  res.setHeader('Content-Type', 'text/plain; charset=utf-8');
  res.setHeader('Cache-Control', 'no-cache, no-transform');
  res.setHeader('X-Accel-Buffering', 'no'); // disable proxy buffering

  const body = req.body || {};
  const lang = body.language;

  // The professor (and its cost) is for signed-in players only. Stockfish,
  // the eval bar and move badges keep working for guests in the browser.
  if (!req.user) {
    res.status(401);
    return res.end(SIGNIN_MESSAGE[lang] || SIGNIN_MESSAGE.en);
  }

  // Fair play: no AI help for a player while they have an online game in progress.
  if (userInActiveGame(req.user.id)) {
    res.status(403);
    return res.end(FAIR_PLAY_MESSAGE[lang] || FAIR_PLAY_MESSAGE.en);
  }

  res.flushHeaders?.();

  // Graceful degradation: with no provider the game still works; we just tell
  // the player (in their language) that the coach is offline.
  if (!provider.enabled || !provider.stream) {
    res.write(OFFLINE_MESSAGE[lang] || OFFLINE_MESSAGE.en);
    return res.end();
  }

  const depth = body.depth === 'deep' ? 'deep' : 'fast';
  // Shared, permanently cached explanations (puzzles) are written for club level.
  const band = body.mode === 'puzzle' ? 'club' : levelBand(req.user?.rating ?? body.rating);
  const system = getSystemPrompt(body.mode, { band, depth });
  const userMessage = buildUserMessage({ ...body, depth });

  const keySource = cacheKeyFor(body, system, userMessage);
  const cacheKey = keySource ? sha(`${provider.model}|${keySource}`) : null;
  if (cacheKey) {
    const hit = cacheGet.get(cacheKey);
    if (hit) {
      (usageStats[body.mode] ||= { calls: 0, input: 0, cachedInput: 0, output: 0, cacheHits: 0 }).cacheHits += 1;
      res.write('\u0002' + hit.response);
      return res.end();
    }
  }

  // Per-player limits on real LLM calls (cached answers above are free).
  const used = coachQuota(req.user.id);
  if (used.hour >= COACH_HOURLY_LIMIT || used.day >= COACH_DAILY_LIMIT) {
    res.write('\u0002' + (LIMIT_MESSAGE[lang] || LIMIT_MESSAGE.en));
    return res.end();
  }
  recordCoachCall.run(req.user.id, Date.now());

  const controller = new AbortController();
  // Abort the upstream LLM request only if the CLIENT actually disconnects
  // mid-stream. We must watch `res` (not `req`): in modern Node, `req`'s "close"
  // fires as soon as the small POST body is fully read.
  let finished = false;
  res.on('close', () => {
    if (!finished) controller.abort('client-closed');
  });

  let full = '';
  try {
    await provider.stream({
      system,
      userMessage,
      maxTokens: maxTokensFor(body.mode, depth),
      onUsage: (u) => recordUsage(body.mode || 'coached', u),
      onText: (delta) => {
        full += delta;
        res.write(delta);
      },
      signal: controller.signal,
    });
    finished = true;
    // Cache only the final answer: the text after the last ANSWER marker.
    const a = full.lastIndexOf('\u0002');
    const answer = a >= 0 ? full.slice(a + 1) : full.includes('\u0001') ? '' : full;
    if (cacheKey && answer.trim()) cachePut.run(cacheKey, answer);
    res.end();
  } catch (err) {
    finished = true;
    if (controller.signal.aborted) return; // client left; nothing to report
    console.error('[coach] error:', err?.status, err?.message || err);
    try {
      res.write(ERROR_MESSAGE[lang] || ERROR_MESSAGE.en);
    } catch {
      /* ignore */
    }
    res.end();
  }
});

const OFFLINE_MESSAGE = {
  en: 'The AI coach is not configured yet. Add DEEPINFRA_API_KEY (or ANTHROPIC_API_KEY / OPENAI_BASE_URL) to server/.env. The board, engine, eval bar and move badges still work.',
  fr: "Le coach IA n'est pas encore configuré. Ajoutez DEEPINFRA_API_KEY (ou ANTHROPIC_API_KEY / OPENAI_BASE_URL) dans server/.env. L'échiquier, le moteur, la barre d'évaluation et les badges fonctionnent toujours.",
  fa: 'مربی هوش مصنوعی هنوز تنظیم نشده است. کلید DEEPINFRA_API_KEY (یا ANTHROPIC_API_KEY / OPENAI_BASE_URL) را در فایل server/.env قرار دهید. صفحه، موتور، نوار ارزیابی و نشان‌های کیفیت حرکت همچنان کار می‌کنند.',
};

const ERROR_MESSAGE = {
  en: '\n\n[Could not reach the coach. Please try again later.]',
  fr: '\n\n[Impossible de joindre le coach. Réessayez plus tard.]',
  fa: '\n\n[خطا در ارتباط با مربی. لطفاً بعداً دوباره تلاش کنید.]',
};

// --- Per-player AI limits: see quota.js ---

// Remaining AI explanations for the signed-in player (shown in Settings).
app.get('/api/coach/quota', (req, res) => {
  if (!req.user) return res.json({ signedIn: false });
  const u = coachQuota(req.user.id);
  res.json({ signedIn: true, hourLeft: Math.max(0, COACH_HOURLY_LIMIT - u.hour), dayLeft: Math.max(0, COACH_DAILY_LIMIT - u.day), hourly: COACH_HOURLY_LIMIT, daily: COACH_DAILY_LIMIT });
});

const SIGNIN_MESSAGE = {
  en: "Sign in (it's free) to get Master Kian's explanations. Stockfish's evaluation and move badges keep working without an account.",
  fr: "Connecte-toi (c'est gratuit) pour recevoir les explications de Maître Kian. L'évaluation de Stockfish et les badges de coups restent disponibles sans compte.",
  fa: 'برای دریافت توضیحات استاد کیان وارد شو (رایگان است). ارزیابی استاکفیش و نشان‌های حرکت بدون حساب هم کار می‌کنند.',
};

const LIMIT_MESSAGE = {
  en: "You've reached today's limit of explanations from Master Kian. Stockfish keeps judging your moves; the professor is back soon.",
  fr: "Tu as atteint la limite d'explications de Maître Kian pour le moment. Stockfish continue de juger tes coups ; le professeur revient bientôt.",
  fa: 'به سقف توضیحات استاد کیان رسیدی. استاکفیش همچنان حرکت‌هایت را ارزیابی می‌کند؛ استاد به‌زودی برمی‌گردد.',
};

const FAIR_PLAY_MESSAGE = {
  en: 'The coach is unavailable while you have an online game in progress. Finish it, then analyse it with me.',
  fr: "Le coach n'est pas disponible pendant une partie en ligne. Termine-la, puis analysons-la ensemble.",
  fa: 'تا وقتی بازی آنلاین در جریان داری، مربی در دسترس نیست. بازی را تمام کن، بعد با هم تحلیلش می‌کنیم.',
};

// ---- production: serve the built client from the same origin ------------------
const dist = resolve(dirname(fileURLToPath(import.meta.url)), '../client/dist');
if (process.env.NODE_ENV === 'production' && existsSync(dist)) {
  app.use(express.static(dist));
  app.get(/^\/(?!api\/).*/, (_req, res) => res.sendFile(resolve(dist, 'index.html')));
}

app.listen(PORT, () => {
  console.log(`[chessmentor] backend on http://localhost:${PORT}`);
  console.log(
    `[chessmentor] coach provider: ${provider.name} | model: ${provider.model} | ${provider.enabled ? 'ENABLED' : 'DISABLED'}`
  );
});
