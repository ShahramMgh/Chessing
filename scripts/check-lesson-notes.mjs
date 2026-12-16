// Checks the hand-written opening-lesson notes (client/src/openings/notes):
// every learner move of every course has a note in en/fr/fa whose SAN matches
// the course, every piece move a note mentions is legal somewhere along the
// line, lengths stay short, and Persian uses the standard chess vocabulary.
// Usage: node scripts/check-lesson-notes.mjs [group ...]
import { Chess } from '../client/node_modules/chess.js/dist/esm/chess.js';
import { COURSES } from '../client/src/analysis/openings.js';
import { NOTE_GROUPS } from '../client/src/openings/notes/index.js';

const only = process.argv.slice(2);
const groups = only.length ? only : Object.keys(NOTE_GROUPS);
const SAN_RE = /(?<![A-Za-z0-9])(?:O-O(?:-O)?|[KQRBN][a-h]?[1-8]?x?[a-h][1-8]|[a-h]x[a-h][1-8](?:=[QRBN])?|[a-h][1-8](?:=[QRBN]))[+#]?(?![A-Za-z0-9])/g;
const LIMITS = { en: 75, fr: 85 }; // words
const errors = [];
let notes = 0;

for (const g of groups) {
  let data;
  try {
    data = (await import(`../client/src/openings/notes/${g}.js`)).default;
  } catch (e) {
    errors.push(`${g}: cannot load (${e.message.split('\n')[0]})`);
    continue;
  }
  for (const id of NOTE_GROUPS[g]) {
    const course = COURSES.find((c) => c.id === id);
    if (!course) { errors.push(`${g}: unknown course ${id}`); continue; }
    const moves = course.moves.split(' ');
    // Every legal SAN anywhere along the line (both sides): a mentioned move must be one of these.
    const legal = new Set();
    const ch = new Chess();
    for (let i = 0; i <= moves.length; i++) {
      for (const m of ch.moves()) legal.add(m.replace(/[+#]$/, ''));
      // also one move deeper, for "threatens ..." ideas
      for (const m of ch.moves({ verbose: true })) {
        const c2 = new Chess(ch.fen());
        c2.move(m.san);
        const parts = c2.fen().split(' ');
        parts[1] = parts[1] === 'w' ? 'b' : 'w';
        parts[3] = '-';
        try { for (const m2 of new Chess(parts.join(' ')).moves()) legal.add(m2.replace(/[+#]$/, '')); } catch { /* king in check */ }
      }
      if (i < moves.length) ch.move(moves[i]);
    }
    const list = data[id];
    if (!Array.isArray(list)) { errors.push(`${id}: no notes`); continue; }
    const byPly = new Map(list.map((n) => [n.ply, n]));
    moves.forEach((san, ply) => {
      const mine = (ply % 2 === 0) === (course.side === 'w');
      if (!mine) return;
      const n = byPly.get(ply);
      if (!n) return errors.push(`${id}: missing note for ply ${ply} (${san})`);
      notes++;
      if (n.san !== san) errors.push(`${id} ply ${ply}: san "${n.san}" but the course plays ${san}`);
      for (const lang of ['en', 'fr', 'fa']) {
        const txt = n[lang];
        if (!txt || typeof txt !== 'string') { errors.push(`${id} ply ${ply}: no ${lang}`); continue; }
        const words = txt.split(/\s+/).length;
        if (LIMITS[lang] && words > LIMITS[lang]) errors.push(`${id} ply ${ply} ${lang}: ${words} words (max ${LIMITS[lang]})`);
        for (const tok of txt.match(SAN_RE) || []) {
          const t = tok.replace(/[+#]$/, '');
          if (!legal.has(t)) errors.push(`${id} ply ${ply} ${lang}: mentions ${tok}, not a legal move along this line`);
        }
      }
      const fa = n.fa || '';
      if (/اسقف|ملکه|[۰-۹]/.test(fa)) errors.push(`${id} ply ${ply} fa: non-standard word or Persian digit`);
      if (/\b(White|Black|bishop|knight|queen|rook|pawn|king)\b/i.test(fa)) errors.push(`${id} ply ${ply} fa: English word`);
      if (/(^|\s)(می|نمی) (?=\S)/.test(fa)) errors.push(`${id} ply ${ply} fa: "می" without half-space`);
    });
    for (const n of list) {
      const mine = (n.ply % 2 === 0) === (course.side === 'w');
      if (!mine || n.ply >= moves.length) errors.push(`${id}: note at ply ${n.ply} is not a learner move of the course`);
    }
  }
}

if (errors.length) {
  console.log(errors.join('\n'));
  console.log(`\n${errors.length} problem(s), ${notes} notes checked`);
  process.exit(1);
}
console.log(`OK: ${notes} lesson notes checked in ${groups.join(', ')}`);
