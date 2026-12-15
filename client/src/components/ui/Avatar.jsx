// User avatar: a gradient disc with a symbol. Stored on the account as
// "<symbol>:<palette>" (e.g. "N:aurora"); users without one get a stable
// default derived from their username. A thin ring in the tier colour frames it.
import { tierOf } from '../../lib/tiers.js';

export const AVATAR_PALETTES = {
  aurora: ['#6366f1', '#ec4899'],
  lagoon: ['#06b6d4', '#3b82f6'],
  jade: ['#10b981', '#065f46'],
  sunset: ['#f97316', '#e11d48'],
  gold: ['#fbbf24', '#b45309'],
  plum: ['#a855f7', '#4c1d95'],
  steel: ['#64748b', '#1e293b'],
  rose: ['#fb7185', '#9f1239'],
  lime: ['#a3e635', '#15803d'],
  sky: ['#38bdf8', '#1d4ed8'],
  ember: ['#ef4444', '#7f1d1d'],
  mint: ['#5eead4', '#0f766e'],
};
// Chess pieces (drawn from the piece set) and a few emblems.
export const AVATAR_SYMBOLS = ['K', 'Q', 'R', 'B', 'N', 'P', '🦁', '🦊', '🐉', '🦉', '🐺', '🦅', '🐯', '🐼', '⚡', '🔥', '🌙', '⭐'];

const hash = (s) => [...String(s)].reduce((h, ch) => (h * 31 + ch.charCodeAt(0)) >>> 0, 7);

export function parseAvatar(avatar, username = '') {
  // "img:/path.svg" = an illustrated portrait (bots). Players cannot pick it:
  // the server only accepts "<symbol>:<palette>".
  const raw = String(avatar || '');
  if (raw.startsWith('img:/')) return { img: raw.slice(4), sym: null, pal: 'steel' };
  const [sym, pal] = raw.split(':');
  // Any short emoji is accepted for display (bots use their own); the server
  // validates what players may pick.
  if (sym && (AVATAR_SYMBOLS.includes(sym) || sym.length <= 8) && AVATAR_PALETTES[pal]) return { sym, pal };
  const keys = Object.keys(AVATAR_PALETTES);
  return { sym: null, pal: keys[hash(username) % keys.length] };
}

export default function Avatar({ user, avatar, size = 40, ring = true, className = '' }) {
  const name = user?.username || '';
  const { sym, pal, img } = parseAvatar(avatar ?? user?.avatar, name);
  const [a, b] = AVATAR_PALETTES[pal];
  const tier = tierOf(user?.rating || 0);
  const isPiece = sym && /^[KQRBNP]$/.test(sym);
  return (
    <span
      className={`relative inline-flex shrink-0 items-center justify-center rounded-full font-extrabold uppercase text-snow ${className}`}
      style={{
        width: size,
        height: size,
        background: `linear-gradient(135deg, ${a}, ${b})`,
        boxShadow: ring && user ? `0 0 0 2px rgb(var(--ink-900)), 0 0 0 ${size > 60 ? 4 : 3}px ${tier.color}` : undefined,
        fontSize: size * 0.38,
      }}
      aria-hidden="true"
    >
      {img ? (
        <img src={img} alt="" loading="lazy" className="h-full w-full rounded-full object-cover" />
      ) : isPiece ? (
        <img src={`/pieces/cburnett/w${sym}.svg`} alt="" style={{ width: size * 0.72, height: size * 0.72, filter: 'drop-shadow(0 2px 3px rgba(0,0,0,.35))' }} />
      ) : sym ? (
        <span style={{ fontSize: size * 0.5, lineHeight: 1 }}>{sym}</span>
      ) : (
        name.slice(0, 2)
      )}
    </span>
  );
}
