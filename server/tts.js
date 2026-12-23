// The coach's voice: the teacher's notes read aloud by a neural voice on
// DeepInfra (English only for now). Natural or nothing: if the voice service
// fails, the client stays silent (no robotic browser fallback).
//
//   GET  /api/tts/status  -> { enabled, langs }
//   POST /api/tts { text, lang } -> audio/mpeg   (signed-in players)
//
// Chess notation is rewritten into words first ("Nxe5+" -> "knight takes e5,
// check"), so the voice sounds like a person talking. Audio is cached on disk
// by text, so replaying a note costs nothing.
import { createHash } from 'node:crypto';
import { mkdirSync, existsSync, readFileSync, writeFileSync, readdirSync, statSync, unlinkSync } from 'node:fs';
import { resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const KEY = () => (process.env.DEEPINFRA_API_KEY || '').trim();
const MODEL = process.env.TTS_MODEL || 'hexgrad/Kokoro-82M';
const VOICE = process.env.TTS_VOICE || 'af_heart';
const URL = (process.env.DEEPINFRA_BASE_URL || 'https://api.deepinfra.com/v1/openai').replace(/\/+$/, '') + '/audio/speech';
const LANGS = ['en'];
const MAX_CHARS = 1500;
const HOURLY = Number(process.env.TTS_HOURLY_LIMIT) || 120; // new syntheses per player per hour
// Next to the database, so it lives on the same persistent volume in production.
const CACHE_DIR = process.env.TTS_CACHE_DIR
  ? resolve(here, process.env.TTS_CACHE_DIR)
  : resolve(dirname(resolve(here, process.env.DB_PATH || 'data/chessmentor.db')), 'tts');
const CACHE_MAX_FILES = 3000;

const PIECE = { K: 'king', Q: 'queen', R: 'rook', B: 'bishop', N: 'knight' };

/** One SAN move in words: "Nbxd7+" -> "knight b takes d7, check". */
function sanWords(san) {
  const m = san.match(/^(O-O(?:-O)?|0-0(?:-0)?)([+#])?$/);
  if (m) return (m[1].length > 3 ? 'castles queenside' : 'castles') + (m[2] === '#' ? ', checkmate' : m[2] ? ', check' : '');
  const p = san.match(/^([KQRBN])?([a-h])?([1-8])?(x)?([a-h][1-8])(?:=?([QRBN]))?([+#])?$/);
  if (!p) return san;
  const [, piece, file, rank, x, to, promo, chk] = p;
  let w = piece ? PIECE[piece] : '';
  const from = (file || '') + (rank || '');
  if (piece && from) w += ` ${from}`;
  if (!piece && x) w = file || '';
  if (x) w += ' takes';
  w = `${w} ${to}`.trim();
  if (promo) w += `, promoting to a ${PIECE[promo]}`;
  if (chk === '#') w += ', checkmate';
  else if (chk === '+') w += ', check';
  return w;
}

/** Coach text -> what the voice should say. */
export function speakable(text) {
  let s = String(text || '')
    .replace(/[\u0000-\u0008\u000b-\u001f]/g, ' ')
    .replace(/```[\s\S]*?```/g, ' ')
    .replace(/^\s*#+\s*(.+?)\s*$/gm, '$1.') // markdown headings (a "#" after a move is mate)
    .replace(/[*_`>~]+/g, '')
    .replace(/\[(.*?)\]\((.*?)\)/g, '$1')
    .replace(/\p{Extended_Pictographic}\uFE0F?/gu, '')
    // "castling O-O" -> "castling" / "castling queenside"
    .replace(/\b(castl\w*)\s*\(?(O-O-O|0-0-0)\)?/gi, '$1 queenside')
    .replace(/\b(castl\w*)\s*\(?(O-O|0-0)\)?/gi, '$1')
    // move numbers: "12. Nf3" / "12... Nc6"
    .replace(/\b\d+\s*(?:\.{3}|…|\.)\s*(?=[KQRBNOa-h0])/g, '')
    // evaluations: "+1.2" / "-0.5" / "(+3)"
    .replace(/(^|[\s(])\+(\d+(?:\.\d+)?)/g, '$1plus $2')
    .replace(/(^|[\s(])[-−](\d+(?:\.\d+)?)(?=\b)/g, '$1minus $2');
  // SAN moves (a bare square like "e4" already reads well). Each move becomes
  // ⟦words⟧ so that moves in a row can be separated by a short pause.
  s = s.replace(
    /(?<![\w-])(O-O-O|O-O|0-0-0|0-0|[KQRBN][a-h]?[1-8]?x?[a-h][1-8](?:=?[QRBN])?[+#]?|[a-h]x[a-h][1-8](?:=?[QRBN])?[+#]?|[a-h][18]=[QRBN][+#]?|[a-h][1-8][+#])(?![\w-])/g,
    (mv) => `⟦${sanWords(mv)}⟧`
  );
  // Bare pawn moves next to other moves are part of the same line.
  for (let i = 0; i < 3; i++) {
    s = s.replace(/(?<![\w-⟦])([a-h][1-8])(?=\s+⟦)/g, '⟦$1⟧').replace(/⟧\s+([a-h][1-8])(?![\w-⟧])/g, '⟧ ⟦$1⟧');
  }
  s = s
    .replace(/⟧\s+⟦/g, ', ')
    .replace(/[⟦⟧]/g, '')
    .replace(/,\s*([.!?;:,])/g, '$1')
    .replace(/\s+/g, ' ')
    .trim();
  if (s.length > MAX_CHARS) s = s.slice(0, s.lastIndexOf('.', MAX_CHARS) + 1 || MAX_CHARS);
  return s;
}

// Simple per-player hourly limit on new syntheses (cached audio is free).
const recent = new Map(); // userId -> [timestamps]
function allow(userId) {
  const now = Date.now();
  const list = (recent.get(userId) || []).filter((t) => now - t < 3600_000);
  if (list.length >= HOURLY) return false;
  list.push(now);
  recent.set(userId, list);
  return true;
}

// Keep the cache from growing forever: drop the oldest files past the cap.
function prune() {
  try {
    const files = readdirSync(CACHE_DIR).map((f) => ({ f, t: statSync(resolve(CACHE_DIR, f)).mtimeMs }));
    if (files.length <= CACHE_MAX_FILES) return;
    files.sort((a, b) => a.t - b.t);
    for (const { f } of files.slice(0, files.length - CACHE_MAX_FILES)) unlinkSync(resolve(CACHE_DIR, f));
  } catch {
    /* best effort */
  }
}

export function mountTtsRoutes(app) {
  try {
    mkdirSync(CACHE_DIR, { recursive: true });
  } catch {
    /* cache is optional */
  }
  setInterval(prune, 6 * 3600_000).unref();

  app.get('/api/tts/status', (_req, res) => res.json({ enabled: !!KEY(), langs: LANGS }));

  app.post('/api/tts', async (req, res) => {
    const { text, lang } = req.body || {};
    if (!req.user) return res.status(401).json({ error: 'signin' });
    if (!KEY()) return res.status(503).json({ error: 'off' });
    if (!LANGS.includes(lang)) return res.status(400).json({ error: 'lang' });
    const say = speakable(text);
    if (!say) return res.status(400).json({ error: 'empty' });

    const id = createHash('sha256').update(`${MODEL}|${VOICE}|${say}`).digest('hex').slice(0, 40);
    const file = resolve(CACHE_DIR, `${id}.mp3`);
    res.setHeader('Content-Type', 'audio/mpeg');
    res.setHeader('Cache-Control', 'private, max-age=86400');
    if (existsSync(file)) return res.end(readFileSync(file));
    if (!allow(req.user.id)) return res.status(429).json({ error: 'limit' });

    try {
      const ctrl = new AbortController();
      const timer = setTimeout(() => ctrl.abort(), 20_000);
      const r = await fetch(URL, {
        method: 'POST',
        headers: { Authorization: `Bearer ${KEY()}`, 'Content-Type': 'application/json' },
        body: JSON.stringify({ model: MODEL, voice: VOICE, input: say, response_format: 'mp3' }),
        signal: ctrl.signal,
      });
      clearTimeout(timer);
      if (!r.ok) {
        console.error('[tts] provider error', r.status);
        return res.status(502).json({ error: 'provider' });
      }
      const audio = Buffer.from(await r.arrayBuffer());
      try {
        writeFileSync(file, audio);
      } catch {
        /* serve it anyway */
      }
      res.end(audio);
    } catch (err) {
      console.error('[tts] failed', err.name === 'AbortError' ? 'timeout' : err.message);
      if (!res.headersSent) res.status(504).json({ error: 'timeout' });
      else res.end();
    }
  });
}
