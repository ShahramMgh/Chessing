import { tierOf, TIER_NAMES } from '../../lib/tiers.js';
import { useI18n } from '../../lib/useI18n.js';

// A small rank badge ("♗ Bishop") in the tier colour.
export default function TierBadge({ rating, size = 'sm' }) {
  const { lang } = useI18n();
  const t = tierOf(rating);
  return (
    <span
      className={`inline-flex items-center gap-1 rounded-full font-bold ring-1 ${size === 'lg' ? 'px-3 py-1 text-sm' : 'px-2 py-0.5 text-[11px]'}`}
      style={{ color: t.color, background: `${t.color}1a`, borderColor: t.color, '--tw-ring-color': `${t.color}55` }}
    >
      <span aria-hidden="true">{t.icon}</span>
      {(TIER_NAMES[lang] || TIER_NAMES.en)[t.key]}
    </span>
  );
}
