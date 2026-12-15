// Loads an opening's teaching content on demand: one chunk per family, so the
// openings index stays light and each family is fetched only when opened.
import { getCourse } from '../../analysis/openings.js';

const LOADERS = {
  open: () => import('./open.js'),
  semi: () => import('./semi.js'),
  closed: () => import('./closed.js'),
  indian: () => import('./indian.js'),
  flank: () => import('./indian.js'), // flank openings live with the Indians
};

const cache = new Map();

export async function loadContent(id) {
  const course = getCourse(id);
  if (!course) return null;
  const loader = LOADERS[course.family];
  if (!loader) return null;
  if (!cache.has(course.family)) cache.set(course.family, loader().then((m) => m.default));
  const all = await cache.get(course.family);
  return all[id] || null;
}
