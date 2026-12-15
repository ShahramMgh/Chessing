// Your results against each bot, kept in this browser.
const KEY = 'cm_bots_v1';

export function loadBotRecords() {
  try {
    return JSON.parse(localStorage.getItem(KEY)) || {};
  } catch {
    return {};
  }
}

/** outcome is the PLAYER's result: 'win' | 'loss' | 'draw'. */
export function recordBotResult(botId, outcome) {
  const all = loadBotRecords();
  const r = all[botId] || { w: 0, d: 0, l: 0 };
  if (outcome === 'win') r.w += 1;
  else if (outcome === 'loss') r.l += 1;
  else r.d += 1;
  all[botId] = r;
  try {
    localStorage.setItem(KEY, JSON.stringify(all));
  } catch {
    /* storage full or disabled */
  }
  return all;
}
