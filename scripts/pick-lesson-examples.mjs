// Pick 3 real puzzles per lesson from the bundled Lichess puzzle subset (CC0)
// and write client/src/learn/examples.json. Run: node scripts/pick-lesson-examples.mjs
// Each line is replayed with chess.js to make sure it is legal.
import { createRequire } from 'node:module';
import { readFileSync, writeFileSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const { Chess } = createRequire(resolve(root, 'server/package.json'))('chess.js');
const puzzles = JSON.parse(gunzipSync(readFileSync(resolve(root, 'server/puzzles/puzzles.json.gz'))).toString('utf8'));

// lesson slug -> themes (any of) the example must carry
const LESSONS = {
  hanging: ['hangingPiece'],
  fork: ['fork'],
  pin: ['pin'],
  skewer: ['skewer'],
  discovered: ['discoveredAttack', 'doubleCheck', 'discoveredCheck'],
  defender: ['capturingDefender'],
  deflection: ['deflection'],
  attraction: ['attraction'],
  intermezzo: ['intermezzo'],
  xray: ['xRayAttack'],
  interference: ['interference', 'clearance'],
  backrank: ['backRankMate'],
  smothered: ['smotheredMate'],
  patterns: ['anastasiaMate', 'arabianMate', 'operaMate', 'hookMate', 'pillsburysMate', 'epauletteMate'],
  promotion: ['promotion'],
  pawnendgame: ['pawnEndgame'],
  rookendgame: ['rookEndgame'],
  // Added later: picked after the originals so their examples stay unchanged.
  trapped: ['trappedPiece'],
  f2f7: ['attackingF2F7'],
  clearance: ['clearance'],
  doublecheck: ['doubleCheck'],
  discoveredcheck: ['discoveredCheck'],
  quietmove: ['quietMove'],
  defensive: ['defensiveMove'],
  sacrifice: ['sacrifice'],
  kingattack: ['kingsideAttack', 'exposedKing'],
  advancedpawn: ['advancedPawn'],
  mate1: ['mateIn1'],
  mate2: ['mateIn2'],
  anastasia: ['anastasiaMate'],
  arabian: ['arabianMate'],
  opera: ['operaMate'],
  pillsbury: ['pillsburysMate'],
  morphy: ['morphysMate'],
  epaulette: ['epauletteMate'],
  dovetail: ['dovetailMate', 'swallowstailMate'],
  hook: ['hookMate'],
  boden: ['bodenMate', 'doubleBishopMate'],
  blindswine: ['blindSwineMate'],
  zugzwang: ['zugzwang'],
  minorendgame: ['endgame'], // bishop vs knight: chosen by material (see MATERIAL)
  queenendgame: ['queenEndgame'],
};
// Harder lessons get harder examples (rating targets per lesson level).
const TARGETS_BY = {
  clearance: [1100, 1400, 1700], quietmove: [1100, 1400, 1700], defensive: [1100, 1400, 1700],
  sacrifice: [1000, 1300, 1600], kingattack: [1000, 1300, 1600], boden: [1000, 1300, 1600],
  hook: [1000, 1300, 1600], blindswine: [1000, 1300, 1600], morphy: [1000, 1300, 1600],
  zugzwang: [1100, 1400, 1700], queenendgame: [1100, 1400, 1700], mate1: [500, 800, 1100],
};
const TARGETS = [700, 1000, 1300];

function legal(p) {
  try {
    const c = new Chess(p.fen);
    for (const u of p.moves.split(' ')) c.move({ from: u.slice(0, 2), to: u.slice(2, 4), promotion: u[4] });
    return true;
  } catch {
    return false;
  }
}

// Endgame lessons must show the material they are about (themes alone are too
// loose: a bishop-vs-bishop ending is tagged "bishopEndgame" too). Checked on
// the position the learner sees, after the opponent's first move.
function material(p) {
  const c = new Chess(p.fen);
  const u = p.moves.split(' ')[0];
  c.move({ from: u.slice(0, 2), to: u.slice(2, 4), promotion: u[4] });
  const m = { w: { q: 0, r: 0, b: 0, n: 0 }, b: { q: 0, r: 0, b: 0, n: 0 } };
  for (const row of c.board()) for (const sq of row) if (sq && sq.type !== 'p' && sq.type !== 'k') m[sq.color][sq.type]++;
  return m;
}
const only = (side, keep) => ['q', 'r', 'b', 'n'].every((k) => keep.includes(k) || side[k] === 0);
export const MATERIAL = {
  // one side has only bishops, the other only knights (plus kings and pawns)
  minorendgame: (m) =>
    (m.w.b > 0 && only(m.w, ['b']) && m.b.n > 0 && only(m.b, ['n'])) ||
    (m.b.b > 0 && only(m.b, ['b']) && m.w.n > 0 && only(m.w, ['n'])),
  pawnendgame: (m) => only(m.w, []) && only(m.b, []),
  rookendgame: (m) => m.w.r + m.b.r > 0 && only(m.w, ['r']) && only(m.b, ['r']),
  queenendgame: (m) => m.w.q + m.b.q > 0 && only(m.w, ['q']) && only(m.b, ['q']),
};
const fits = (slug, p) => !MATERIAL[slug] || MATERIAL[slug](material(p));

// --fix: keep examples.json, replace only the examples that fail the checks
// (so learners keep their solved progress). Without it: pick everything anew.
const FIX = process.argv.includes('--fix');
const existing = FIX ? JSON.parse(readFileSync(resolve(root, 'client/src/learn/examples.json'), 'utf8')) : {};
const used = new Set(Object.values(existing).flat().map((e) => e.id));
const out = {};
for (const [slug, themes] of Object.entries(LESSONS)) {
  const pool = puzzles.filter((p) => {
    const t = p.themes.split(' ');
    return themes.some((x) => t.includes(x)) && !used.has(p.id) && legal(p) && fits(slug, p);
  });
  if (FIX && existing[slug]) {
    const keep = existing[slug].filter((e) => fits(slug, e));
    const need = existing[slug].length - keep.length;
    if (!need) { out[slug] = existing[slug]; continue; }
    const targets = existing[slug].filter((e) => !fits(slug, e)).map((e) => e.rating);
    const add = [];
    for (const target of targets) {
      const best = pool
        .filter((p) => !add.includes(p))
        .map((p) => ({ p, s: Math.abs(p.rating - target) + (p.moves.split(' ').length - 2) * 60 }))
        .sort((x, y) => x.s - y.s)[0];
      if (best) add.push(best.p);
    }
    add.forEach((p) => used.add(p.id));
    out[slug] = [...keep, ...add.map(({ id, fen, moves, rating, themes }) => ({ id, fen, moves, rating, themes }))].sort((x, y) => x.rating - y.rating);
    console.log(`${slug.padEnd(13)} replaced ${add.length}/${need}: ${existing[slug].filter((e) => !fits(slug, e)).map((e) => e.id).join(',')} -> ${add.map((p) => p.id).join(',')}`);
    continue;
  }
  const picks = [];
  for (const target of TARGETS_BY[slug] || TARGETS) {
    // score: rating distance + penalty for long lines
    const best = pool
      .filter((p) => !picks.includes(p))
      .map((p) => ({ p, s: Math.abs(p.rating - target) + (p.moves.split(' ').length - 2) * 60 }))
      .sort((a, b) => a.s - b.s)[0];
    if (best) picks.push(best.p);
  }
  picks.sort((a, b) => a.rating - b.rating);
  picks.forEach((p) => used.add(p.id));
  out[slug] = picks.map(({ id, fen, moves, rating, themes }) => ({ id, fen, moves, rating, themes }));
  if (!FIX) console.log(slug.padEnd(13), picks.map((p) => `${p.rating}/${p.moves.split(' ').length}`).join('  '));
}
for (const [k, v] of Object.entries(existing)) if (!out[k]) out[k] = v;
const missing = Object.entries(out).filter(([, l]) => l.length < 3).map(([k]) => k);
if (missing.length) console.warn('fewer than 3 examples:', missing.join(', '));
writeFileSync(resolve(root, 'client/src/learn/examples.json'), JSON.stringify(out, null, 1));
console.log('wrote client/src/learn/examples.json');
