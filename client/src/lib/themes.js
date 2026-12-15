// Appearance catalog: interface themes, board colours, piece sets, sound packs.
// Interface themes re-colour the whole app through CSS variables: Tailwind's
// `indigo-*`, `brand` and `ink-*` classes all read `--accent-*` / `--ink-*`
// (see tailwind.config.js), so a theme is just a set of variable values.

const hexToRgb = (hex) => {
  const n = parseInt(hex.slice(1), 16);
  return `${(n >> 16) & 255} ${(n >> 8) & 255} ${n & 255}`;
};
const STEPS = [50, 100, 200, 300, 400, 500, 600, 700, 800, 900, 950];
const ramp = (list) => Object.fromEntries(STEPS.map((s, i) => [s, list[i]]));

const RAMPS = {
  indigo: ramp(['#eef2ff', '#e0e7ff', '#c7d2fe', '#a5b4fc', '#818cf8', '#6366f1', '#4f46e5', '#4338ca', '#3730a3', '#312e81', '#1e1b4b']),
  cyan: ramp(['#ecfeff', '#cffafe', '#a5f3fc', '#67e8f9', '#22d3ee', '#0891b2', '#0e7490', '#155e75', '#164e63', '#123f50', '#083344']),
  emerald: ramp(['#ecfdf5', '#d1fae5', '#a7f3d0', '#6ee7b7', '#34d399', '#059669', '#047857', '#065f46', '#064e3b', '#053d2f', '#022c22']),
  violet: ramp(['#f5f3ff', '#ede9fe', '#ddd6fe', '#c4b5fd', '#a78bfa', '#8b5cf6', '#7c3aed', '#6d28d9', '#5b21b6', '#4c1d95', '#2e1065']),
  amber: ramp(['#fffbeb', '#fef3c7', '#fde68a', '#fcd34d', '#f59e0b', '#d97706', '#b45309', '#92400e', '#78350f', '#5f2a0c', '#451a03']),
  rose: ramp(['#fff1f2', '#ffe4e6', '#fecdd3', '#fda4af', '#fb7185', '#e11d48', '#be123c', '#9f1239', '#881337', '#6d0f2c', '#4c0519']),
  // Paper: ink-brown accent (dark enough for white button text and for links on cream).
  sepia: ramp(['#fbf3e6', '#f3e2c7', '#e6c89a', '#c79a5b', '#a8743a', '#8a5a2b', '#744a22', '#5e3c1c', '#4a2f17', '#3a2412', '#24160a']),
  sky: ramp(['#f0f9ff', '#e0f2fe', '#bae6fd', '#7dd3fc', '#38bdf8', '#0284c7', '#0369a1', '#075985', '#0c4a6e', '#0a3a57', '#082f49']),
};

// Text greys (`slate-*`) and the overlay colour (`white`) per scheme. Dark themes
// keep Tailwind's greys; light themes reverse them so slate-100 is the darkest ink.
const SLATE_DARK = ramp(['#f8fafc', '#f1f5f9', '#e2e8f0', '#cbd5e1', '#94a3b8', '#64748b', '#475569', '#334155', '#1e293b', '#0f172a', '#020617']);
const SLATE_LIGHT = ramp(['#020617', '#0f172a', '#1e293b', '#334155', '#475569', '#5b6b80', '#94a3b8', '#cbd5e1', '#e2e8f0', '#f1f5f9', '#f8fafc']);
const SLATE_PAPER = ramp(['#1c1408', '#2b2114', '#3a2d1c', '#4d3d28', '#62513a', '#7d6b52', '#a8987c', '#cbbd9f', '#e3d8bf', '#efe6d2', '#f7f1e3']);

// ink: [950 page, 900, 800 panels, 700, 600]; glow: three ambient light colours.
// Light themes add scheme 'light', their grey ramp and overlay colour.
export const THEMES = {
  midnight: { accent: 'indigo', ink: ['#070a14', '#0a0e1a', '#0f1424', '#161c30', '#1e2540'], glow: ['#6366f1', '#10b981', '#7c6cf0'] },
  ocean: { accent: 'cyan', ink: ['#04101a', '#061522', '#0a1d2e', '#10283d', '#17344d'], glow: ['#0891b2', '#3b82f6', '#14b8a6'] },
  forest: { accent: 'emerald', ink: ['#050e0b', '#07130f', '#0c1c17', '#122720', '#19332a'], glow: ['#059669', '#84cc16', '#0d9488'] },
  royal: { accent: 'violet', ink: ['#0b0614', '#100a1c', '#170f28', '#201636', '#2a1e46'], glow: ['#8b5cf6', '#f59e0b', '#d946ef'] },
  ember: { accent: 'amber', ink: ['#0f0a06', '#140e09', '#1c140d', '#271c13', '#33251a'], glow: ['#d97706', '#ef4444', '#f59e0b'] },
  rose: { accent: 'rose', ink: ['#11060a', '#170a0f', '#200f16', '#2b151e', '#381c27'], glow: ['#e11d48', '#8b5cf6', '#f97316'] },
  graphite: { accent: 'sky', ink: ['#0a0b0d', '#0e1013', '#15181c', '#1c2026', '#252a32'], glow: ['#0284c7', '#64748b', '#475569'] },
  light: {
    scheme: 'light',
    accent: 'indigo',
    ink: ['#eef1f7', '#f6f8fc', '#ffffff', '#f1f4fa', '#e4e9f2'],
    glow: ['#818cf8', '#34d399', '#c4b5fd'],
    slate: SLATE_LIGHT,
    white: '#0f172a',
  },
  paper: {
    scheme: 'light',
    accent: 'sepia',
    ink: ['#ece3cf', '#f3ebd9', '#fbf7ec', '#f1e8d4', '#e4d8bd'],
    glow: ['#d6b98c', '#b7c4a0', '#e0c7a0'],
    slate: SLATE_PAPER,
    white: '#2b2114',
    texture: true,
  },
};

export function applyTheme(name) {
  const th = THEMES[name] || THEMES.midnight;
  const root = document.documentElement;
  const r = RAMPS[th.accent];
  for (const s of STEPS) root.style.setProperty(`--accent-${s}`, hexToRgb(r[s]));
  ['950', '900', '800', '700', '600'].forEach((k, i) => root.style.setProperty(`--ink-${k}`, hexToRgb(th.ink[i])));
  th.glow.forEach((g, i) => root.style.setProperty(`--glow-${i + 1}`, hexToRgb(g)));
  const slate = th.slate || SLATE_DARK;
  for (const s of STEPS) root.style.setProperty(`--slate-${s}`, hexToRgb(slate[s]));
  root.style.setProperty('--c-white', hexToRgb(th.white || '#ffffff'));
  root.style.colorScheme = th.scheme || 'dark';
  root.dataset.theme = name;
  root.dataset.scheme = th.scheme || 'dark';
  root.dataset.texture = th.texture ? 'paper' : 'none';
}

// Board colours. `texture` adds a subtle grain for the wooden boards.
export const BOARDS = {
  green: { light: '#eeeed2', dark: '#769656' },
  brown: { light: '#f0d9b5', dark: '#b58863' },
  walnut: { light: '#e8c99b', dark: '#9b6b43', texture: true },
  blue: { light: '#dee3e6', dark: '#8ca2ad' },
  ice: { light: '#eaf2f8', dark: '#7c9fbd' },
  purple: { light: '#ece6f5', dark: '#8f78b5' },
  coral: { light: '#f6e7da', dark: '#d1876a' },
  slate: { light: '#c9d1dc', dark: '#5b6b80' },
  night: { light: '#8f9bb0', dark: '#3f4a5e' },
  paper: { light: '#f4ecd8', dark: '#c4a77d', texture: true },
};

export const PIECE_SETS = ['cburnett', 'merida', 'chessnut', 'fantasy', 'spatial', 'celtic', 'papercut'];
export const PIECE_CODES = ['wK', 'wQ', 'wR', 'wB', 'wN', 'wP', 'bK', 'bQ', 'bR', 'bB', 'bN', 'bP'];
export const pieceUrl = (set, code) => `/pieces/${set}/${code}.svg`;

export const SOUND_PACKS = ['wood', 'classic', 'soft', 'arcade', 'off'];
