// Learn progress in this browser: solved example ids per lesson + last lesson opened.
import examples from './examples.json';

const KEY = 'cm_learn_v1';

export function loadLearn() {
  try {
    const p = JSON.parse(localStorage.getItem(KEY) || '{}');
    return { solved: p.solved || {}, last: p.last || null };
  } catch {
    return { solved: {}, last: null };
  }
}

function save(p) {
  localStorage.setItem(KEY, JSON.stringify(p));
}

export function markSolved(slug, id) {
  const p = loadLearn();
  const list = new Set(p.solved[slug] || []);
  list.add(id);
  p.solved[slug] = [...list];
  save(p);
  return p;
}

export function setLast(slug) {
  const p = loadLearn();
  p.last = slug;
  save(p);
}

export const totalFor = (slug) => (examples[slug] || []).length;
export const solvedFor = (p, slug) => (p.solved[slug] || []).filter((id) => (examples[slug] || []).some((e) => e.id === id)).length;
export const isComplete = (p, slug) => totalFor(slug) > 0 && solvedFor(p, slug) >= totalFor(slug);
