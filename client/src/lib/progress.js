// The learner's progress, kept in localStorage so the professor remembers it
// between sessions: game record, opening lessons studied (and how deep into the
// book line the learner got), and the homework from the last post-game review.

const KEY = 'cm_progress_v1';

const DEFAULT = () => ({
  games: 0,
  wins: 0,
  losses: 0,
  draws: 0,
  lessons: {}, // { [courseId]: { sessions, best, total } }
  homework: null, // { text, date }
});

export function loadProgress() {
  try {
    const raw = typeof localStorage !== 'undefined' ? localStorage.getItem(KEY) : null;
    return { ...DEFAULT(), ...(raw ? JSON.parse(raw) : {}) };
  } catch {
    return DEFAULT();
  }
}

/** Apply `fn` to the stored progress, persist and return the new value. */
export function updateProgress(fn) {
  const next = fn(loadProgress());
  try {
    localStorage.setItem(KEY, JSON.stringify(next));
  } catch {
    /* storage full or disabled: progress just won't persist */
  }
  return next;
}

export function recordLessonStart(p, courseId, total) {
  const prev = p.lessons[courseId] || { sessions: 0, best: 0, total };
  return { ...p, lessons: { ...p.lessons, [courseId]: { ...prev, total, sessions: prev.sessions + 1 } } };
}

export function recordLessonDepth(p, courseId, depth, total) {
  const prev = p.lessons[courseId] || { sessions: 1, best: 0, total };
  if (depth <= prev.best) return p;
  return { ...p, lessons: { ...p.lessons, [courseId]: { ...prev, total, best: depth } } };
}

export function recordGameResult(p, outcome) {
  return {
    ...p,
    games: p.games + 1,
    wins: p.wins + (outcome === 'win' ? 1 : 0),
    losses: p.losses + (outcome === 'loss' ? 1 : 0),
    draws: p.draws + (outcome === 'draw' ? 1 : 0),
  };
}

export function recordHomework(p, text) {
  return { ...p, homework: text ? { text, date: new Date().toISOString().slice(0, 10) } : p.homework };
}
