import { useEffect, useState } from 'react';
import { useI18n } from '../../lib/useI18n.js';
import { navigate } from '../../lib/router.js';
import { useStrings } from '../../lib/strings.js';
import { NAV, MENU_STRINGS } from '../Header.jsx';

// Phone navigation: a bottom tab bar like a native app. Play and Learn open a
// sheet with their pages.
const ICONS = {
  home: 'M3 10.5L12 3l9 7.5V20a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z',
  play: 'M9 4h6l-1 3h2l-1.5 4h-5L8 7h2zM8 13h8l1 5H7zM6 19h12v2H6z',
  puzzles: 'M10 3a2 2 0 0 1 4 0v2h4a1 1 0 0 1 1 1v4h-2a2 2 0 0 0 0 4h2v4a1 1 0 0 1-1 1h-4v-2a2 2 0 0 0-4 0v2H6a1 1 0 0 1-1-1v-4h2a2 2 0 0 0 0-4H5V6a1 1 0 0 1 1-1h4z',
  learn: 'M2 7l10-4 10 4-10 4zM6 9.5V15c0 1.5 3 3 6 3s6-1.5 6-3V9.5M21 7v6',
  leaderboard: 'M8 21V11H4v10zM14 21V4h-4v17zM20 21v-7h-4v7z',
};

export default function BottomNav({ section }) {
  const { t } = useI18n();
  const ms = useStrings(MENU_STRINGS);
  const [sheet, setSheet] = useState(null);
  useEffect(() => setSheet(null), [section]);

  const itemActive = (it) => (it.sections || [it.path.slice(1)]).includes(section);
  const active = (n) => (n.items ? n.items.some(itemActive) : n.key === (section || 'home'));
  const group = NAV.find((n) => n.key === sheet);

  return (
    <>
      {group && (
        <div className="fixed inset-0 z-40 md:hidden" onClick={() => setSheet(null)}>
          <div className="absolute inset-0 bg-black/50 backdrop-blur-[2px]" />
          <div
            className="sheet-up absolute inset-x-0 bottom-0 rounded-t-3xl bg-ink-800 p-3 pb-[calc(72px+env(safe-area-inset-bottom))] shadow-card ring-1 ring-white/10"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="mx-auto mb-2 h-1 w-10 rounded-full bg-white/20" />
            <div className="px-2 pb-1 text-xs font-bold uppercase tracking-wider text-slate-400">{ms.groups[group.key]}</div>
            {group.items.map((it) => (
              <button
                key={it.key}
                onClick={() => navigate(it.path)}
                className={`flex w-full items-center gap-3 rounded-2xl px-3 py-3 text-start transition active:bg-white/10 ${itemActive(it) ? 'bg-indigo-500/15' : ''}`}
              >
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white/[0.06] text-xl">{it.icon}</span>
                <span className="min-w-0 leading-tight">
                  <span className="block text-[15px] font-bold text-slate-100">{ms[it.key][0]}</span>
                  <span className="block truncate text-xs text-slate-400">{ms[it.key][1]}</span>
                </span>
              </button>
            ))}
          </div>
        </div>
      )}
      <nav className="sticky bottom-0 z-50 mt-auto border-t border-white/10 bg-ink-900/90 pb-[env(safe-area-inset-bottom)] backdrop-blur-xl md:hidden">
        <div className="mx-auto flex max-w-lg">
          {NAV.map((n) => {
            const on = active(n) || sheet === n.key;
            return (
              <button
                key={n.key}
                onClick={() => (n.items ? setSheet(sheet === n.key ? null : n.key) : navigate(n.path))}
                className={`flex h-[60px] flex-1 flex-col items-center justify-center gap-1 text-[11px] font-semibold transition ${on ? 'text-indigo-300' : 'text-slate-400'}`}
              >
                <svg width="22" height="22" viewBox="0 0 24 24" aria-hidden="true">
                  <path d={ICONS[n.key]} fill={on ? 'currentColor' : 'none'} fillOpacity={on ? 0.18 : 0} stroke="currentColor" strokeWidth="1.7" strokeLinejoin="round" strokeLinecap="round" />
                </svg>
                <span className="max-w-full truncate px-1">{n.items ? ms.groups[n.key] : t.nav[n.key]}</span>
              </button>
            );
          })}
        </div>
      </nav>
    </>
  );
}
