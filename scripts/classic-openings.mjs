// Names the opening system of every famous game (e.g. "London System",
// "Ruy Lopez: Marshall Attack") with the app's own opening recogniser, and
// links it to an opening course when the game follows that course's line.
// Run on its own to update server/classics/classics.json.gz in place;
// scripts/build-classics.mjs also calls addOpenings() before writing.
import { readFileSync, writeFileSync } from 'node:fs';
import { gunzipSync, gzipSync } from 'node:zlib';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { detectOpening, COURSES } from '../client/src/analysis/openings.js';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const FILE = join(ROOT, 'server/classics/classics.json.gz');

/**
 * The course a game follows: the longest shared start, unambiguous, at least 6
 * plies and at least as deep as the named opening (so a Queen's Gambit that
 * began with Nimzo-Indian moves is not sent to the Nimzo-Indian course).
 */
function courseFor(sans, minPlies) {
  let best = null;
  let tie = false;
  for (const c of COURSES) {
    const line = c.moves.split(' ');
    let n = 0;
    while (n < line.length && n < sans.length && line[n] === sans[n]) n++;
    if (n < Math.max(6, minPlies)) continue;
    if (!best || n > best.n) {
      best = { id: c.id, n };
      tie = false;
    } else if (n === best.n) tie = true;
  }
  return best && !tie ? best.id : null;
}

export function addOpenings(games) {
  for (const g of games) {
    const sans = g.moves.split(' ');
    const o = detectOpening(sans);
    g.opening = o ? { name: o.name, eco: o.eco, course: courseFor(sans, o.plies) } : null;
  }
  return games;
}

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
  const data = JSON.parse(gunzipSync(readFileSync(FILE)).toString('utf8'));
  addOpenings(data.games);
  writeFileSync(FILE, gzipSync(JSON.stringify(data)));
  const linked = data.games.filter((g) => g.opening?.course).length;
  console.log(`named ${data.games.filter((g) => g.opening).length}/${data.games.length} games, ${linked} linked to a course`);
}
