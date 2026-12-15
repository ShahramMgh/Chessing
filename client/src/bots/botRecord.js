// Your results and stars against each bot, kept in this browser.
//
// Stars for a WIN (the best result per bot is kept):
//   ★     won, with any help
//   ★★    won without hints and without takebacks
//   ★★★   won with no help at all: no hints, no takebacks, and the
//         professor silent for the whole game
const KEY = 'cm_bots_v1';
export const MAX_STARS = 3;

export function loadBotRecords() {
  try {
    return JSON.parse(localStorage.getItem(KEY)) || {};
  } catch {
    return {};
  }
}

/** Stars earned by one game. assist = { hints, takebacks, coached }. */
export function starsForWin(assist = {}) {
  if ((assist.hints || 0) > 0 || (assist.takebacks || 0) > 0) return 1;
  if (assist.coached) return 2;
  return 3;
}

/** Total stars over all bots. */
export function totalStars(records = loadBotRecords()) {
  return Object.values(records).reduce((n, r) => n + (r.stars || 0), 0);
}

/**
 * Record a finished game. outcome is the PLAYER's result: 'win' | 'loss' | 'draw'.
 * Returns { record, earned, improved } so the UI can celebrate new stars.
 */
export function recordBotResult(botId, outcome, assist = {}) {
  const all = loadBotRecords();
  const r = { w: 0, d: 0, l: 0, stars: 0, ...(all[botId] || {}) };
  let earned = 0;
  if (outcome === 'win') {
    r.w += 1;
    earned = starsForWin(assist);
  } else if (outcome === 'loss') r.l += 1;
  else r.d += 1;
  const improved = earned > r.stars;
  if (improved) r.stars = earned;
  all[botId] = r;
  try {
    localStorage.setItem(KEY, JSON.stringify(all));
  } catch {
    /* storage full or disabled */
  }
  return { record: r, earned, improved };
}
