// Rating tiers: a named rank for every rating band, shown as a badge.
export const TIERS = [
  { key: 'pawn', min: 0, icon: '♙', color: '#94a3b8' },
  { key: 'knight', min: 800, icon: '♘', color: '#34d399' },
  { key: 'bishop', min: 1200, icon: '♗', color: '#38bdf8' },
  { key: 'rook', min: 1500, icon: '♖', color: '#a78bfa' },
  { key: 'queen', min: 1800, icon: '♕', color: '#fbbf24' },
  { key: 'king', min: 2100, icon: '♔', color: '#fb7185' },
  { key: 'grandmaster', min: 2400, icon: '♚', color: '#fde047' },
];

export function tierOf(rating = 0) {
  let t = TIERS[0];
  for (const x of TIERS) if (rating >= x.min) t = x;
  const i = TIERS.indexOf(t);
  const next = TIERS[i + 1] || null;
  const progress = next ? (rating - t.min) / (next.min - t.min) : 1;
  return { ...t, next, progress: Math.max(0, Math.min(1, progress)) };
}

export const TIER_NAMES = {
  en: { pawn: 'Pawn', knight: 'Knight', bishop: 'Bishop', rook: 'Rook', queen: 'Queen', king: 'King', grandmaster: 'Grandmaster' },
  fr: { pawn: 'Pion', knight: 'Cavalier', bishop: 'Fou', rook: 'Tour', queen: 'Dame', king: 'Roi', grandmaster: 'Grand maître' },
  fa: { pawn: 'پیاده', knight: 'اسب', bishop: 'فیل', rook: 'رخ', queen: 'وزیر', king: 'شاه', grandmaster: 'استاد بزرگ' },
};
