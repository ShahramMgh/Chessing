// Openings progress in this browser (cm_openings_v1), with Leitner-style
// spaced repetition: a clean drill moves the opening up a box (longer gap
// before the next review), a drill with mistakes moves it down.
const KEY = 'cm_openings_v1';
const DAY = 86400000;
export const INTERVALS = [0, 1, 3, 7, 14, 30]; // days until review, per box
export const MAX_BOX = INTERVALS.length - 1;

export function loadOpenings() {
  try {
    return JSON.parse(localStorage.getItem(KEY)) || {};
  } catch {
    return {};
  }
}

function save(all) {
  try {
    localStorage.setItem(KEY, JSON.stringify(all));
  } catch {
    /* storage full or disabled */
  }
}

const blank = () => ({ started: Date.now(), studied: false, drills: 0, perfect: 0, box: 0, due: Date.now(), last: null });

/** The learner opened an opening page and stepped through it. */
export function markStudied(id) {
  const all = loadOpenings();
  const r = all[id] || blank();
  r.studied = true;
  all[id] = r;
  save(all);
  return all;
}

/** Record a finished drill: mistakes = number of wrong moves. */
export function recordDrill(id, mistakes) {
  const all = loadOpenings();
  const r = all[id] || blank();
  r.studied = true;
  r.drills += 1;
  r.last = Date.now();
  if (mistakes === 0) {
    r.perfect += 1;
    r.box = Math.min(MAX_BOX, r.box + 1);
  } else {
    r.box = Math.max(0, r.box - (mistakes > 2 ? 2 : 1));
  }
  r.due = Date.now() + INTERVALS[r.box] * DAY;
  all[id] = r;
  save(all);
  return { all, record: r };
}

/** 0..1: studying counts a little, each box climbed counts more. */
export function mastery(r) {
  if (!r) return 0;
  return Math.min(1, (r.studied ? 0.1 : 0) + (r.box / MAX_BOX) * 0.9);
}

export const isMastered = (r) => !!r && r.box >= 4;
export const isDue = (r) => !!r && r.drills > 0 && r.due <= Date.now();
export const daysUntil = (r) => (r ? Math.max(0, Math.ceil((r.due - Date.now()) / DAY)) : 0);
