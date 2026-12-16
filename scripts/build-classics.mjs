// Builds server/classics/classics.json.gz: a curated set of famous games by
// great players, matched in the pgnmentor.com player archives (plain PGN).
//
//   node scripts/build-classics.mjs <pgn-folder>            build the data file
//   node scripts/build-classics.mjs <pgn-folder> --find "fischer,byrne,1956"
//                                                          list candidate games
//
// Only game scores (moves) and a few headers are kept; annotations are dropped.
// Every game is replayed with chess.js and its result checked.
import { readFileSync, readdirSync, writeFileSync, mkdirSync } from 'node:fs';
import { gzipSync } from 'node:zlib';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { Chess } from '../client/node_modules/chess.js/dist/esm/chess.js';
import { PLAYERS, GAMES } from './classics-list.mjs';
import { addOpenings } from './classic-openings.mjs';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const dir = process.argv[2];
if (!dir) {
  console.error('usage: node scripts/build-classics.mjs <pgn-folder> [--find "white,black,year"]');
  process.exit(1);
}

const norm = (s) =>
  String(s || '')
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase();

// ---- PGN parsing ----
function parsePgnFile(text) {
  const games = [];
  const chunks = text.replace(/\r/g, '').split(/\n(?=\[Event )/);
  for (const chunk of chunks) {
    const headers = {};
    for (const m of chunk.matchAll(/^\[(\w+)\s+"(.*)"\]\s*$/gm)) headers[m[1]] = m[2];
    if (!headers.White) continue;
    const body = chunk.replace(/^\[.*\]\s*$/gm, '');
    games.push({ headers, body });
  }
  return games;
}

function sanFromBody(body) {
  let t = body;
  t = t.replace(/\{[^}]*\}/g, ' ');
  t = t.replace(/;[^\n]*/g, ' ');
  // nested variations
  let prev;
  do {
    prev = t;
    t = t.replace(/\([^()]*\)/g, ' ');
  } while (t !== prev);
  t = t.replace(/\$\d+/g, ' ');
  t = t.replace(/\d+\.(\.\.)?/g, ' ');
  return t
    .split(/\s+/)
    .filter(Boolean)
    .filter((x) => !/^(1-0|0-1|1\/2-1\/2|\*)$/.test(x))
    .map((x) => x.replace(/[!?]+$/, ''));
}

function loadAll() {
  const all = [];
  const seen = new Set();
  for (const f of readdirSync(dir).filter((f) => f.toLowerCase().endsWith('.pgn'))) {
    const text = readFileSync(join(dir, f), 'latin1');
    for (const g of parsePgnFile(text)) {
      const year = (g.headers.Date || '').slice(0, 4);
      // The same game appears in both players' files, sometimes with other name
      // spellings: identify it by year + moves.
      const key = year + '|' + sanFromBody(g.body).join(' ');
      if (seen.has(key)) continue;
      seen.add(key);
      all.push({ ...g, year, file: f });
    }
  }
  return all;
}

// "a|b" = any of these name fragments.
const nameHas = (name, q) => norm(q).split('|').some((x) => norm(name).includes(x));

function matches(g, q) {
  if (q.w && !nameHas(g.headers.White, q.w)) return false;
  if (q.b && !nameHas(g.headers.Black, q.b)) return false;
  if (q.y && g.year !== String(q.y)) return false;
  if (q.ev && !norm(g.headers.Event).includes(norm(q.ev))) return false;
  if (q.rd && String(g.headers.Round || '').split('.')[0] !== String(q.rd)) return false;
  if (q.res && g.headers.Result !== q.res) return false;
  if (q.eco && !String(g.headers.ECO || '').startsWith(q.eco)) return false;
  if (q.start) {
    const san = sanFromBody(g.body).join(' ');
    if (!san.startsWith(q.start)) return false;
  }
  if (q.moves) {
    const n = Math.ceil(sanFromBody(g.body).length / 2);
    if (Math.abs(n - q.moves) > 1) return false;
  }
  return true;
}

function validate(g) {
  const san = sanFromBody(g.body);
  const c = new Chess();
  try {
    for (const m of san) c.move(m);
  } catch {
    return { ok: false, why: 'illegal' };
  }
  const res = g.headers.Result;
  if (c.isCheckmate()) {
    const winner = c.turn() === 'w' ? '0-1' : '1-0';
    if (res !== winner) return { ok: false, why: `mate but result ${res}` };
  }
  if (!['1-0', '0-1', '1/2-1/2'].includes(res)) return { ok: false, why: `result ${res}` };
  return { ok: true, moves: c.history() };
}

const all = loadAll();

// ---- exploration mode ----
const fi = process.argv.indexOf('--find');
if (fi > 0) {
  const [w, b, y, ev] = process.argv[fi + 1].split(',');
  const found = all.filter((g) => matches(g, { w, b, y, ev }));
  for (const g of found.slice(0, 40)) {
    const san = sanFromBody(g.body);
    console.log(
      `${g.headers.White} - ${g.headers.Black} | ${g.headers.Event} | ${g.headers.Date} | R${g.headers.Round} | ${g.headers.Result} | ${g.headers.ECO} | ${Math.ceil(san.length / 2)} mv | ${san.slice(0, 8).join(' ')}`
    );
  }
  console.log(`${found.length} match(es)`);
  process.exit(0);
}

// ---- build ----
const out = [];
const missing = [];
const ambiguous = [];
const ids = new Set();
const usedGames = new Set();
const clean = (s) => (s && s !== '?' && s !== '??' ? s.replace(/\s+$/, '') : '');
const last = (name) => clean(name).split(',')[0].trim();

function record(g, v, spec) {
  const h = g.headers;
  out.push({
    id: spec.id,
    player: spec.player,
    title: spec.title,
    why: spec.why,
    series: spec.series || null,
    white: clean(h.White),
    black: clean(h.Black),
    event: clean(h.Event),
    site: clean(h.Site),
    year: Number(g.year) || null,
    round: clean(h.Round),
    result: h.Result,
    eco: clean(h.ECO),
    whiteElo: Number(h.WhiteElo) || null,
    blackElo: Number(h.BlackElo) || null,
    moves: v.moves.join(' '),
  });
}

const perPlayer = {};
const MAX_PER_PLAYER = 26;

// 1) Hand-picked famous games, each with its own story.
for (const spec of GAMES.filter((x) => !x.series)) {
  const found = all.filter((g) => matches(g, spec.q));
  if (!found.length) {
    missing.push(spec.id);
    continue;
  }
  if (found.length > 1) ambiguous.push(`${spec.id} (${found.length})`);
  const g = found[0];
  const v = validate(g);
  if (!v.ok) {
    missing.push(`${spec.id} [${v.why}]`);
    continue;
  }
  if (ids.has(spec.id)) throw new Error(`duplicate id ${spec.id}`);
  ids.add(spec.id);
  usedGames.add(g);
  perPlayer[spec.player] = (perPlayer[spec.player] || 0) + 1;
  record(g, v, spec);
}

// 2) Series: the player's decisive wins in title matches, Candidates and
//    against world-class rivals, titled from the game headers.
const COLOUR = { en: ['White', 'Black'], fr: ['les Blancs', 'les Noirs'], fa: ['سفید', 'سیاه'] };
for (const spec of GAMES.filter((x) => x.series)) {
  const found = all.filter((g) => {
    if (usedGames.has(g)) return false;
    if (spec.y && ![].concat(spec.y).map(String).includes(g.year)) return false;
    if (spec.ev && !norm(g.headers.Event).includes(norm(spec.ev))) return false;
    if (spec.notEv && norm(g.headers.Event).match(new RegExp(spec.notEv, 'i'))) return false;
    const wWins = g.headers.Result === '1-0' && nameHas(g.headers.White, spec.winner);
    const bWins = g.headers.Result === '0-1' && nameHas(g.headers.Black, spec.winner);
    if (!wWins && !bWins) return false;
    if (spec.opp) {
      const loser = wWins ? g.headers.Black : g.headers.White;
      if (!nameHas(loser, spec.opp)) return false;
    }
    return sanFromBody(g.body).length >= (spec.minPlies || 30);
  });
  found.sort((a, b) => a.year - b.year || (parseFloat(a.headers.Round) || 0) - (parseFloat(b.headers.Round) || 0));
  // Spread the picks across the whole career instead of the earliest games.
  const slots = Math.max(0, Math.min(spec.max || Infinity, MAX_PER_PLAYER - (perPlayer[spec.player] || 0)));
  let picks = found;
  if (found.length > slots) {
    picks = slots <= 1 ? found.slice(0, slots) : [...new Set(Array.from({ length: slots }, (_, i) => found[Math.round((i * (found.length - 1)) / (slots - 1))]))];
  }
  for (const g of picks) {
    if ((perPlayer[spec.player] || 0) >= MAX_PER_PLAYER) break;
    const v = validate(g);
    if (!v.ok) continue;
    const h = g.headers;
    const wWins = h.Result === '1-0';
    const winner = last(wWins ? h.White : h.Black);
    const loser = last(wWins ? h.Black : h.White);
    const round = clean(h.Round).split('.')[0];
    const gameNo = spec.match && /^\d+$/.test(round) ? round : '';
    const id = `${spec.player}-${g.year}-${norm(last(h.White)).replace(/[^a-z]/g, '')}-${norm(last(h.Black)).replace(/[^a-z]/g, '')}${gameNo ? '-g' + gameNo : '-' + out.length}`;
    if (ids.has(id)) continue;
    ids.add(id);
    usedGames.add(g);
    perPlayer[spec.player] = (perPlayer[spec.player] || 0) + 1;
    // Match series name the match; other series name the real event.
    const lab = spec.match ? spec.label : { en: clean(h.Event), fr: clean(h.Event), fa: clean(h.Event) };
    const yr = lab.en.includes(g.year) ? '' : ` ${g.year}`;
    const where = (lang) => `${lab[lang]}${yr}${gameNo ? (lang === 'fa' ? `، بازی ${gameNo}` : lang === 'fr' ? `, partie ${gameNo}` : `, game ${gameNo}`) : ''}`;
    record(g, v, {
      id,
      player: spec.player,
      series: spec.key,
      title: `${last(h.White)}–${last(h.Black)}, ${where('en')}`,
      why: {
        en: `${winner} beats ${loser} with ${COLOUR.en[wWins ? 0 : 1]} (${where('en')}).`,
        fr: `${winner} bat ${loser} avec ${COLOUR.fr[wWins ? 0 : 1]} (${where('fr')}).`,
        fa: `${winner} با مهره‌های ${COLOUR.fa[wWins ? 0 : 1]} ${loser} را شکست می‌دهد (${where('fa')}).`,
      },
    });
  }
}

addOpenings(out); // opening system of each game (see classic-openings.mjs)
const data = { players: PLAYERS, games: out, builtAt: new Date().toISOString().slice(0, 10) };
mkdirSync(join(ROOT, 'server/classics'), { recursive: true });
writeFileSync(join(ROOT, 'server/classics/classics.json.gz'), gzipSync(JSON.stringify(data)));

const per = {};
for (const g of out) per[g.player] = (per[g.player] || 0) + 1;
console.log('games per player:', per);
console.log(`total ${out.length} (hand-picked ${GAMES.filter((x) => !x.series).length - missing.length} of ${GAMES.filter((x) => !x.series).length})`);
if (ambiguous.length) console.log('ambiguous (first match used):', ambiguous.join(', '));
if (missing.length) console.log('missing:', missing.join(', '));
