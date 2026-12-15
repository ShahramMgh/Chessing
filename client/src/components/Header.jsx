import { useEffect, useRef, useState } from 'react';
import { useI18n } from '../lib/useI18n.js';
import { navigate } from '../lib/router.js';
import { useAuthStore } from '../store/authStore.js';
import LanguageToggle from './LanguageToggle.jsx';
import SettingsMenu from './SettingsMenu.jsx';
import Avatar from './ui/Avatar.jsx';

const NAV = [
  ['home', '/'],
  ['train', '/train'],
  ['bots', '/bots'],
  ['openings', '/openings'],
  ['play', '/play'],
  ['puzzles', '/puzzles'],
  ['learn', '/learn'],
  ['classics', '/classics'],
  ['leaderboard', '/leaderboard'],
];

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

  const active = (key) => key === section || (key === 'play' && section === 'game');

  return (
    <header className="mx-auto mb-5 flex max-w-[1360px] flex-wrap items-center justify-between gap-3">
      <div className="flex items-center gap-5">
        <button onClick={() => navigate('/')} className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-gradient-to-br from-indigo-400 via-violet-500 to-fuchsia-600 text-xl shadow-glow">
            ♟️
          </div>
          <div className="hidden text-start sm:block">
            <div className="bg-gradient-to-r from-white to-slate-300 bg-clip-text text-lg font-extrabold leading-tight text-transparent">
              {t.appTitle}
            </div>
            <div className="text-[11px] text-slate-400">{t.headerSubtitle}</div>
          </div>
        </button>
        <nav className="thin-scroll flex max-w-[calc(100vw-2rem)] items-center gap-1 overflow-x-auto rounded-2xl bg-ink-800/70 p-1 ring-1 ring-white/10 backdrop-blur">
          {NAV.map(([key, path]) => (
            <button
              key={key}
              onClick={() => navigate(path)}
              className={`whitespace-nowrap rounded-xl px-3 py-1.5 text-sm font-semibold transition ${
                active(key) ? 'bg-white/10 text-white' : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              {t.nav[key]}
            </button>
          ))}
        </nav>
      </div>

      <div className="flex items-center gap-2">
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
              <span className="text-sm font-semibold text-slate-100">{user.username}</span>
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
          <button onClick={() => openModal('login')} className="btn-brand px-4 py-2">
            {t.signIn}
          </button>
        )}
      </div>
    </header>
  );
}
