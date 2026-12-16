// Hand-written lesson notes: one note per learner move of every opening course,
// in en/fr/fa. Shown instantly during an opening lesson (no AI call); loaded
// one group at a time. Checked by scripts/check-lesson-notes.mjs.
//
// Each group file: export default { [courseId]: [{ ply, san, en, fr, fa }] },
// ply = index of the learner's move in course.moves (0-based).

export const NOTE_GROUPS = {
  'open-a': ['italian', 'ruy-lopez', 'scotch', 'two-knights', 'evans-gambit', 'vienna'],
  'open-b': ['kings-gambit', 'danish', 'ruy-berlin', 'ruy-marshall', 'petrov', 'philidor'],
  'closed-a': ['queens-gambit', 'london', 'slav', 'qga', 'semi-slav'],
  'closed-b': ['colle', 'trompowsky', 'catalan', 'english', 'reti', 'bird', 'kia'],
  'semi-a': ['sicilian-najdorf', 'sicilian-dragon', 'sicilian-sveshnikov', 'sicilian-taimanov', 'sicilian-alapin', 'smith-morra'],
  'semi-b': ['french', 'french-winawer', 'french-advance', 'french-tarrasch', 'caro-kann', 'caro-advance'],
  'mixed': ['scandinavian', 'pirc', 'alekhine', 'kings-indian', 'dutch'],
  'indian-b': ['nimzo-indian', 'queens-indian', 'grunfeld', 'benoni', 'benko'],
};

const LOADERS = {
  'open-a': () => import('./open-a.js'),
  'open-b': () => import('./open-b.js'),
  'closed-a': () => import('./closed-a.js'),
  'closed-b': () => import('./closed-b.js'),
  'semi-a': () => import('./semi-a.js'),
  'semi-b': () => import('./semi-b.js'),
  'mixed': () => import('./mixed.js'),
  'indian-b': () => import('./indian-b.js'),
};

export const groupOf = (courseId) => Object.keys(NOTE_GROUPS).find((g) => NOTE_GROUPS[g].includes(courseId)) || null;

const cache = new Map();

/** All notes of a course, keyed by ply: { [ply]: { san, en, fr, fa } }. */
export async function loadLessonNotes(courseId) {
  const g = groupOf(courseId);
  if (!g) return {};
  if (!cache.has(g)) cache.set(g, LOADERS[g]().then((m) => m.default).catch(() => ({})));
  const all = await cache.get(g);
  const out = {};
  for (const n of all[courseId] || []) out[n.ply] = n;
  return out;
}
