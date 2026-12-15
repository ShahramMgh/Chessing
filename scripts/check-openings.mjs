// Validates the opening book and the openings section with chess.js:
//  - every course line, recognition line, variation and trap is legal SAN from
//    the start position (and written exactly as chess.js would write it);
//  - every course has teaching content in en/fr/fa with all fields.
// Run: node scripts/check-openings.mjs
import { createRequire } from 'node:module';
import { readdirSync } from 'node:fs';
import { COURSES, RECOGNITION } from '../client/src/analysis/openings.js';

const require = createRequire(new URL('../client/package.json', import.meta.url));
const { Chess } = require('chess.js');

let bad = 0;
const fail = (msg) => {
  bad++;
  console.error('✗ ' + msg);
};
const check = (label, moves) => {
  const g = new Chess();
  for (const [i, san] of moves.split(' ').entries()) {
    try {
      const r = g.move(san);
      if (r.san !== san) throw new Error(`normalised to ${r.san}`);
    } catch (e) {
      fail(`${label}: ply ${i + 1} "${san}" — ${e.message.split('\n')[0]}`);
      return;
    }
  }
};
for (const c of COURSES) check(`course ${c.id}`, c.moves);
for (const [m, name] of RECOGNITION) check(`recognition ${name}`, m);

// Teaching content
const dir = new URL('../client/src/openings/content/', import.meta.url);
const content = {};
for (const f of readdirSync(dir).filter((f) => f.endsWith('.js') && f !== 'index.js')) {
  Object.assign(content, (await import(new URL(f, dir))).default);
}
const LANGS = ['en', 'fr', 'fa'];
let lines = 0;
for (const c of COURSES) {
  const x = content[c.id];
  if (!x) {
    fail(`content missing for ${c.id}`);
    continue;
  }
  if (!c.family) fail(`${c.id}: no family`);
  if (!(x.variations?.length >= 2)) fail(`${c.id}: needs 2+ variations`);
  if (!(x.traps?.length >= 1)) fail(`${c.id}: needs 1+ trap`);
  for (const v of x.variations || []) {
    check(`${c.id} variation "${v.name}"`, v.moves);
    lines++;
  }
  for (const t of x.traps || []) {
    check(`${c.id} trap "${t.name}"`, t.moves);
    lines++;
    for (const l of LANGS) if (!t.text?.[l]) fail(`${c.id} trap "${t.name}": no ${l} text`);
  }
  for (const l of LANGS) {
    const t = x.text?.[l];
    if (!t) {
      fail(`${c.id}: no ${l} text`);
      continue;
    }
    for (const k of ['summary', 'structure', 'mistake']) if (!t[k]) fail(`${c.id} ${l}: missing ${k}`);
    if (!(t.ideas?.w?.length && t.ideas?.b?.length)) fail(`${c.id} ${l}: ideas for both sides`);
    if (!t.plans?.length) fail(`${c.id} ${l}: plans`);
  }
}
for (const id of Object.keys(content)) if (!COURSES.find((c) => c.id === id)) fail(`content for unknown course ${id}`);

console.log(
  bad
    ? `${bad} problem(s)`
    : `all ${COURSES.length} courses, ${RECOGNITION.length} recognition lines and ${lines} variation/trap lines are legal; content complete in en/fr/fa`
);
process.exit(bad ? 1 : 0);
