import { create } from 'zustand';
import { applyTheme, THEMES, BOARDS, PIECE_SETS, SOUND_PACKS } from '../lib/themes.js';

// Appearance preferences, kept in this browser (localStorage).
const KEY = 'cm_prefs_v1';
const DEFAULTS = {
  theme: 'midnight',
  board: 'green',
  pieces: 'cburnett',
  soundPack: 'wood',
  animations: true, // piece glide, confetti and transitions
  coords: true,
  moveSpeed: 220, // ms
  premove: true, // queue moves while the opponent thinks
};

function load() {
  try {
    const p = { ...DEFAULTS, ...JSON.parse(localStorage.getItem(KEY) || '{}') };
    if (!THEMES[p.theme]) p.theme = DEFAULTS.theme;
    if (!BOARDS[p.board]) p.board = DEFAULTS.board;
    if (!PIECE_SETS.includes(p.pieces)) p.pieces = DEFAULTS.pieces;
    if (!SOUND_PACKS.includes(p.soundPack)) p.soundPack = DEFAULTS.soundPack;
    return p;
  } catch {
    return { ...DEFAULTS };
  }
}

export const usePrefs = create((set, get) => ({
  ...load(),
  set(patch) {
    set(patch);
    const { set: _s, reset: _r, ...state } = get();
    localStorage.setItem(KEY, JSON.stringify(state));
    if (patch.theme) applyTheme(patch.theme);
  },
  reset() {
    get().set({ ...DEFAULTS });
  },
}));

// Apply the saved theme before the first paint.
if (typeof document !== 'undefined') applyTheme(usePrefs.getState().theme);

/** Non-hook access for modules such as the sound engine. */
export const prefs = () => usePrefs.getState();
