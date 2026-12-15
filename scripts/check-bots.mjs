// Validates the bot roster: legal book lines, unique ids, ascending elo,
// complete texts in en/fr/fa, portrait files and style lines.
// Run from the repo root: node scripts/check-bots.mjs
import { existsSync } from 'node:fs';
import { Chess } from '../client/node_modules/chess.js/dist/esm/chess.js';
import { BOTS, STYLE_LINES, LEVEL_GROUPS } from '../client/src/bots/roster.js';

const LANGS = ['en', 'fr', 'fa'];
const STYLES = ['chaotic', 'greedy', 'aggressive', 'solid', 'positional', 'trickster', 'grinder', 'tactician', 'universal', 'machine', 'romantic', 'hypermodern'];
const EVENTS = ['capture', 'check', 'oops', 'pressure'];

const errors = [];
const err = (m) => errors.push(m);
const full = (o, what) => LANGS.forEach((l) => (typeof o?.[l] === 'string' && o[l].trim() ? null : err(`${what}: missing ${l}`)));

const ids = new Set();
let prevElo = -1;
let lines = 0;
for (const b of BOTS) {
  const tag = `bot ${b.id}`;
  if (ids.has(b.id)) err(`${tag}: duplicate id`);
  ids.add(b.id);
  if (!(b.elo >= prevElo)) err(`${tag}: elo ${b.elo} not in order`); // equal ratings allowed
  prevElo = b.elo;
  if (!STYLES.includes(b.style)) err(`${tag}: unknown style ${b.style}`);
  if (!/^[A-Z]{2}$/.test(b.country || '')) err(`${tag}: bad country`);
  // Portrait: "img:/bots/<id>.svg", served from client/public.
  const m = String(b.avatar).match(/^img:(\/bots\/[\w-]+\.svg)$/);
  if (!m) err(`${tag}: avatar must be img:/bots/<id>.svg`);
  else if (!existsSync(new URL(`../client/public${m[1]}`, import.meta.url))) err(`${tag}: missing ${m[1]} (run node scripts/make-bot-avatars.mjs)`);
  full(b.bio, `${tag} bio`);
  LANGS.forEach((l) => (Array.isArray(b.tags?.[l]) && b.tags[l].length === 2 ? null : err(`${tag}: tags.${l} needs 2`)));
  for (const k of ['greet', 'win', 'loss', 'draw']) {
    full(b.lines?.[k], `${tag} lines.${k}`);
    LANGS.forEach((l) => (b.lines?.[k]?.[l]?.length > 90 ? err(`${tag} lines.${k}.${l} > 90 chars`) : null));
  }
  if (!b.book?.length) err(`${tag}: empty book`);
  let asWhite = false, vsE4 = false, vsD4 = false;
  for (const line of b.book || []) {
    lines++;
    const sans = line.trim().split(/\s+/);
    const g = new Chess();
    for (const san of sans) {
      try {
        g.move(san);
      } catch {
        err(`${tag}: illegal "${san}" in "${line}"`);
        break;
      }
    }
    if (sans.length >= 1) asWhite = true;
    if (sans[0] === 'e4' && sans.length >= 2) vsE4 = true;
    if (sans[0] === 'd4' && sans.length >= 2) vsD4 = true;
  }
  if (!asWhite || !vsE4 || !vsD4) err(`${tag}: book should cover White and replies to 1.e4 and 1.d4`);
}

for (const s of new Set(BOTS.map((b) => b.style))) {
  if (!STYLE_LINES[s]) { err(`STYLE_LINES missing ${s}`); continue; }
  for (const e of EVENTS) {
    LANGS.forEach((l) => {
      const v = STYLE_LINES[s][e]?.[l];
      if (!Array.isArray(v) || v.length !== 2 || v.some((x) => !x?.trim())) err(`STYLE_LINES.${s}.${e}.${l} needs 2 variants`);
      else if (v.some((x) => x.length > 70)) err(`STYLE_LINES.${s}.${e}.${l} variant > 70 chars`);
    });
  }
}
LEVEL_GROUPS.forEach((g) => full(g.label, `LEVEL_GROUPS ${g.key}`));

if (errors.length) {
  console.error(errors.join('\n'));
  console.error(`\n${errors.length} problem(s).`);
  process.exit(1);
}
console.log(`OK: ${BOTS.length} bots, ${lines} book lines legal, texts complete in ${LANGS.join('/')}.`);
