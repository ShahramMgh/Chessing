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
  minorendgame: ['bishopEndgame', 'knightEndgame'],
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

const used = new Set();
const out = {};
for (const [slug, themes] of Object.entries(LESSONS)) {
  const pool = puzzles.filter((p) => {
    const t = p.themes.split(' ');
    return themes.some((x) => t.includes(x)) && !used.has(p.id) && legal(p);
  });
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
  console.log(slug.padEnd(13), picks.map((p) => `${p.rating}/${p.moves.split(' ').length}`).join('  '));
}
const missing = Object.entries(out).filter(([, l]) => l.length < 3).map(([k]) => k);
if (missing.length) console.warn('fewer than 3 examples:', missing.join(', '));
writeFileSync(resolve(root, 'client/src/learn/examples.json'), JSON.stringify(out, null, 1));
console.log('wrote client/src/learn/examples.json');
