import { useEffect, useRef, useState } from 'react';
import { useI18n } from '../lib/useI18n.js';
import { navigate } from '../lib/router.js';
import { useAuthStore } from '../store/authStore.js';
import LanguageToggle from './LanguageToggle.jsx';
import SettingsMenu from './SettingsMenu.jsx';
import Avatar from './ui/Avatar.jsx';
import { useStrings } from '../lib/strings.js';

// Main sections. Play and Learn open a menu of their pages.
export const NAV = [
  { key: 'home', path: '/' },
  {
    key: 'play',
    items: [
      { key: 'bots', path: '/bots', icon: '🤖' },
      { key: 'train', path: '/train', icon: '🎓' },
      { key: 'online', path: '/play', icon: '⚔️', sections: ['play', 'game'] },
    ],
  },
  { key: 'puzzles', path: '/puzzles' },
  {
    key: 'learn',
    items: [
      { key: 'lessons', path: '/learn', icon: '📚', sections: ['learn'] },
      { key: 'openings', path: '/openings', icon: '📖' },
      { key: 'classics', path: '/classics', icon: '🏛️' },
      { key: 'board', path: '/board', icon: '🔬' },
    ],
  },
  { key: 'leaderboard', path: '/leaderboard' },
];

export const MENU_STRINGS = {
  en: {
    groups: { play: 'Play', learn: 'Learn' },
    bots: ['Bots', '54 personalities, earn stars'],
    train: ['Train with the professor', 'Stockfish opponent, coached moves'],
    online: ['Play online', 'Rated games against people'],
    lessons: ['Tactics lessons', 'Forks, pins, mates, endgames'],
    openings: ['Openings', '46 systems, drills and traps'],
    classics: ['Famous games', 'Masterpieces explained'],
    board: ['Analysis board', 'Any position, variations, live Stockfish'],
  },
  fr: {
    groups: { play: 'Jouer', learn: 'Apprendre' },
    bots: ['Bots', '54 personnalités, gagne des étoiles'],
    train: ['S’entraîner avec le professeur', 'Contre Stockfish, coups commentés'],
    online: ['Jouer en ligne', 'Parties classées contre des joueurs'],
    lessons: ['Leçons de tactique', 'Fourchettes, clouages, mats, finales'],
    openings: ['Ouvertures', '46 systèmes, exercices et pièges'],
    classics: ['Parties célèbres', 'Chefs-d’œuvre expliqués'],
    board: ['Échiquier d’analyse', 'Toute position, variantes, Stockfish en direct'],
  },
  fa: {
    groups: { play: 'بازی', learn: 'آموزش' },
    bots: ['ربات‌ها', '۵۴ شخصیت، ستاره جمع کن'],
    train: ['تمرین با استاد', 'حریف استاکفیش، با تحلیل حرکت‌ها'],
    online: ['بازی آنلاین', 'بازی‌های رسمی با دیگران'],
    lessons: ['درس‌های تاکتیک', 'چنگال، آچمز، مات، آخربازی'],
    openings: ['گشایش‌ها', '۴۶ سیستم، تمرین و تله'],
    classics: ['بازی‌های مشهور', 'شاهکارها با توضیح'],
    board: ['صفحهٔ تحلیل', 'هر وضعیتی، شاخه‌ها، استاکفیش زنده'],
  },
};


export default function Header({ health, section }) {
  const { t } = useI18n();
  const user = useAuthStore((s) => s.user);
  const openModal = useAuthStore((s) => s.openModal);
  const logout = useAuthStore((s) => s.logout);
  const [menu, setMenu] = useState(false);
  const menuRef = useRef(null);

  useEffect(() => {
    if (!menu) return;
    const close = (e) => menuRef.current && !menuRef.current.contains(e.target) && setMenu(false);
    document.addEventListener('mousedown', close);
    return () => document.removeEventListener('mousedown', close);
  }, [menu]);

  const ms = useStrings(MENU_STRINGS);
  const [open, setOpen] = useState(null); // open group key
  const navRef = useRef(null);
  useEffect(() => {
    if (!open) return;
    const close = (e) => navRef.current && !navRef.current.contains(e.target) && setOpen(null);
    const esc = (e) => e.key === 'Escape' && setOpen(null);
    document.addEventListener('mousedown', close);
    document.addEventListener('keydown', esc);
    return () => {
      document.removeEventListener('mousedown', close);
      document.removeEventListener('keydown', esc);
    };
  }, [open]);
  useEffect(() => setOpen(null), [section]);

  const itemActive = (it) => (it.sections || [it.path.slice(1)]).includes(section);
  const active = (n) => (n.items ? n.items.some(itemActive) : n.key === (section || 'home') || (n.path === '/' && !section));

  return (
    <header className="relative z-40 mx-auto mb-3 flex max-w-[1360px] items-center justify-between gap-3 md:mb-5 md:flex-wrap">
      <div className="flex min-w-0 items-center gap-5">
        <button onClick={() => navigate('/')} className="flex min-w-0 items-center gap-2 md:gap-3">
          <div className="flex h-9 w-9 items-center justify-center rounded-2xl md:h-10 md:w-10 bg-gradient-to-br from-indigo-400 via-violet-500 to-fuchsia-600 text-xl shadow-glow">
            ♟️
          </div>
          <div className="text-start">
            <div className="bg-gradient-to-r from-white to-slate-300 bg-clip-text text-base font-extrabold md:text-lg leading-tight text-transparent">
              {t.appTitle}
            </div>
            <div className="hidden text-[11px] text-slate-400 sm:block">{t.headerSubtitle}</div>
          </div>
        </button>
        <nav ref={navRef} className="hidden items-center md:flex gap-1 rounded-2xl bg-ink-800/70 p-1 ring-1 ring-white/10 backdrop-blur">
          {NAV.map((n) =>
            n.items ? (
              <div key={n.key} className="relative">
                <button
                  onClick={() => setOpen(open === n.key ? null : n.key)}
                  aria-expanded={open === n.key}
                  aria-haspopup="menu"
                  className={`flex items-center gap-1 whitespace-nowrap rounded-xl px-3 py-1.5 text-sm font-semibold transition ${
                    active(n) || open === n.key ? 'bg-white/10 text-white' : 'text-slate-400 hover:text-slate-200'
                  }`}
                >
                  {ms.groups[n.key]}
                  <svg width="10" height="10" viewBox="0 0 10 10" className={`transition ${open === n.key ? 'rotate-180' : ''}`} aria-hidden="true">
                    <path d="M2 3.5l3 3 3-3" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
                  </svg>
                </button>
                {open === n.key && (
                  <div role="menu" className="pop-in absolute start-0 top-full z-50 mt-2 w-72 rounded-2xl bg-ink-800 p-1.5 shadow-card ring-1 ring-white/10">
                    {n.items.map((it) => (
                      <button
                        key={it.key}
                        role="menuitem"
                        onClick={() => navigate(it.path)}
                        className={`flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-start transition ${
                          itemActive(it) ? 'bg-indigo-500/15' : 'hover:bg-white/5'
                        }`}
                      >
                        <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-white/[0.06] text-lg">{it.icon}</span>
                        <span className="min-w-0 leading-tight">
                          <span className="block text-sm font-bold text-slate-100">{ms[it.key][0]}</span>
                          <span className="block truncate text-xs text-slate-400">{ms[it.key][1]}</span>
                        </span>
                      </button>
                    ))}
                  </div>
                )}
              </div>
            ) : (
              <button
                key={n.key}
                onClick={() => navigate(n.path)}
                className={`whitespace-nowrap rounded-xl px-3 py-1.5 text-sm font-semibold transition ${
                  active(n) ? 'bg-white/10 text-white' : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                {t.nav[n.key]}
              </button>
            )
          )}
        </nav>
      </div>

      <div className="flex shrink-0 items-center gap-1.5 md:gap-2">
        {health && (
          <span
            className={`hidden items-center gap-2 rounded-full px-3 py-1.5 text-xs font-medium ring-1 md:flex ${
              health.coachEnabled
                ? 'bg-emerald-500/10 text-emerald-300 ring-emerald-500/30'
                : 'bg-amber-500/10 text-amber-300 ring-amber-500/30'
            }`}
            title={health.model || ''}
          >
            <span className={`h-2 w-2 rounded-full ${health.coachEnabled ? 'bg-emerald-400' : 'bg-amber-400'}`} />
            {health.coachEnabled ? t.coachActive : t.coachInactive}
          </span>
        )}
        <LanguageToggle />
        <SettingsMenu />
        {user ? (
          <div className="relative" ref={menuRef}>
            <button
              onClick={() => setMenu(!menu)}
              className="flex items-center gap-2 rounded-full bg-ink-800/70 py-1 pe-3 ps-1 ring-1 ring-white/10 transition hover:bg-white/10"
            >
              <Avatar user={user} size={28} />
              <span className="hidden text-sm font-semibold text-slate-100 sm:inline">{user.username}</span>
              <span className="fa-num rounded-md bg-amber-400/15 px-1.5 py-0.5 text-xs font-bold text-amber-200">
                {user.rating}
              </span>
            </button>
            {menu && (
              <div className="absolute end-0 z-30 mt-2 w-52 rounded-xl bg-ink-800 p-1 shadow-card ring-1 ring-white/10 animate-scale-in">
                {[
                  ['👤', t.nav.profile, `/profile/${user.username}`],
                  ['🎨', t.nav.appearance, '/settings'],
                ].map(([icon, label, path]) => (
                  <button
                    key={path}
                    onClick={() => {
                      setMenu(false);
                      navigate(path);
                    }}
                    className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-start text-sm text-slate-200 hover:bg-white/10"
                  >
                    <span aria-hidden="true">{icon}</span>
                    {label}
                  </button>
                ))}
                <div className="my-1 border-t border-white/5" />
                <button
                  onClick={() => {
                    setMenu(false);
                    logout();
                  }}
                  className="w-full rounded-lg px-3 py-2 text-start text-sm text-slate-200 hover:bg-white/10"
                >
                  {t.signOut}
                </button>
              </div>
            )}
          </div>
        ) : (
          <button onClick={() => openModal('login')} className="btn-brand whitespace-nowrap px-3 py-2 md:px-4">
            {t.signIn}
          </button>
        )}
      </div>
    </header>
  );
}
