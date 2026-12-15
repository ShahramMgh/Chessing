import { useEffect, useState } from 'react';
import { useI18n } from '../lib/useI18n.js';
import { useAuthStore } from '../store/authStore.js';
import { useOnlineStore } from '../store/onlineStore.js';

// [initial seconds, increment seconds]; 0/0 = no clock.
const TIME_CONTROLS = [
  [180, 2],
  [300, 0],
  [300, 3],
  [600, 0],
  [900, 10],
  [1800, 0],
  [0, 0],
];
export const tcLabel = (t, initial, increment) => (initial ? `${initial / 60}+${increment}` : t.lobby.unlimited);

// Online lobby: create a challenge or accept someone else's.
export default function Lobby() {
  const { t } = useI18n();
  const user = useAuthStore((s) => s.user);
  const loaded = useAuthStore((s) => s.loaded);
  const openModal = useAuthStore((s) => s.openModal);
  const o = useOnlineStore();
  const [tc, setTc] = useState(3);
  const [rated, setRated] = useState(true);
  const [color, setColor] = useState('random');

  useEffect(() => {
    if (!user) return;
    o.enterLobby();
    return () => o.leaveLobby();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user?.id]);

  if (!loaded) return null;
  if (!user) {
    return (
      <div className="panel mx-auto max-w-lg animate-fade-up p-8 text-center">
        <div className="mb-3 text-4xl">⚔️</div>
        <h1 className="mb-2 text-xl font-extrabold text-slate-100">{t.lobby.title}</h1>
        <p className="mb-5 text-sm text-slate-400">{t.lobby.signInToPlay}</p>
        <div className="flex justify-center gap-2">
          <button onClick={() => openModal('login')} className="btn-brand">
            {t.signIn}
          </button>
          <button onClick={() => openModal('register')} className="btn-ghost">
            {t.register}
          </button>
        </div>
      </div>
    );
  }

  const [initial, increment] = TIME_CONTROLS[tc];
  const waiting = !!o.mySeekId;

  return (
    <div className="grid animate-fade-up gap-5 lg:grid-cols-[340px_minmax(0,1fr)]">
      <div className="flex flex-col gap-5">
        <div className="panel p-5">
          <div className="mb-4 flex items-center justify-between">
            <div>
              <div className="panel-label mb-0">{t.lobby.yourRating}</div>
              <div className="fa-num text-3xl font-extrabold text-amber-200">{user.rating}</div>
            </div>
            <div className="text-end">
              <div className="panel-label mb-0">{t.lobby.record}</div>
              <div className="fa-num text-sm text-slate-300">
                {user.wins} / {user.draws} / {user.losses}
              </div>
            </div>
          </div>

          <div className="panel-label">{t.lobby.timeControl}</div>
          <div className="mb-4 grid grid-cols-4 gap-1.5">
            {TIME_CONTROLS.map(([i, inc], idx) => (
              <button
                key={idx}
                onClick={() => setTc(idx)}
                disabled={waiting}
                className={`fa-num rounded-lg px-2 py-2 text-xs font-bold ring-1 transition ${
                  tc === idx ? 'bg-indigo-500/25 text-white ring-indigo-400/50' : 'text-slate-300 ring-white/10 hover:bg-white/5'
                } ${idx === TIME_CONTROLS.length - 1 ? 'col-span-2' : ''}`}
              >
                {tcLabel(t, i, inc)}
              </button>
            ))}
          </div>

          <div className="mb-4 grid grid-cols-2 gap-1 rounded-xl bg-black/25 p-1 ring-1 ring-white/5">
            {[
              [true, t.lobby.rated],
              [false, t.lobby.casual],
            ].map(([v, label]) => (
              <button
                key={label}
                disabled={waiting}
                onClick={() => setRated(v)}
                className={`rounded-lg py-2 text-xs font-bold ${rated === v ? 'bg-white/10 text-white' : 'text-slate-400'}`}
              >
                {label}
              </button>
            ))}
          </div>

          <div className="panel-label">{t.lobby.color}</div>
          <div className="mb-5 grid grid-cols-3 gap-1 rounded-xl bg-black/25 p-1 ring-1 ring-white/5">
            {[
              ['white', '♔ ' + t.white],
              ['random', '🎲 ' + t.lobby.random],
              ['black', '♚ ' + t.black],
            ].map(([v, label]) => (
              <button
                key={v}
                disabled={waiting}
                onClick={() => setColor(v)}
                className={`rounded-lg py-2 text-xs font-bold ${color === v ? 'bg-white/10 text-white' : 'text-slate-400'}`}
              >
                {label}
              </button>
            ))}
          </div>

          {waiting ? (
            <div className="flex items-center justify-between gap-3 rounded-xl bg-indigo-500/10 p-3 ring-1 ring-indigo-400/25">
              <span className="flex items-center gap-2 text-sm text-indigo-100">
                <span className="h-2 w-2 animate-pulse rounded-full bg-indigo-300" /> {t.lobby.waiting}
              </span>
              <button onClick={o.cancelSeek} className="btn-ghost px-3 py-1.5 text-xs">
                {t.lobby.cancel}
              </button>
            </div>
          ) : (
            <button onClick={() => o.createSeek({ initial, increment, rated, color })} className="btn-primary w-full py-3">
              {t.lobby.create}
            </button>
          )}
          {o.lobbyError && (
            <p className="mt-3 text-sm text-red-300">{t.lobby.errors[o.lobbyError] || t.auth.errors.generic}</p>
          )}
        </div>
        <p className="px-1 text-xs leading-5 text-slate-500">🛡️ {t.lobby.fairPlay}</p>
      </div>

      <div className="panel p-5">
        <div className="mb-3 flex items-center justify-between">
          <div className="panel-label mb-0">{t.lobby.open}</div>
          <span className="fa-num flex items-center gap-1.5 text-xs text-emerald-300">
            <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
            {t.lobby.online.replace('{n}', o.online)}
          </span>
        </div>
        {o.seeks.length === 0 ? (
          <p className="py-8 text-center text-sm text-slate-500">{t.lobby.none}</p>
        ) : (
          <ul className="flex flex-col divide-y divide-white/5">
            {o.seeks.map((s) => {
              const mine = s.user.id === user.id;
              return (
                <li key={s.id} className="flex items-center gap-3 py-3">
                  <span className="flex h-9 w-9 items-center justify-center rounded-full bg-indigo-500/20 text-xs font-bold uppercase text-indigo-100">
                    {s.user.username.slice(0, 2)}
                  </span>
                  <div className="min-w-0 flex-1">
                    <div className="text-sm font-semibold text-slate-100">
                      {s.user.username} <span className="fa-num text-amber-200/90">({s.user.rating})</span>
                    </div>
                    <div className="fa-num text-xs text-slate-500">
                      {tcLabel(t, s.initial, s.increment)} · {s.rated ? t.lobby.rated : t.lobby.casual} ·{' '}
                      {s.color === 'random' ? t.lobby.random : s.color === 'white' ? t.white : t.black}
                    </div>
                  </div>
                  {mine ? (
                    <span className="text-xs text-indigo-300">{t.lobby.waiting}</span>
                  ) : (
                    <button onClick={() => o.acceptSeek(s.id)} className="btn-primary px-4 py-2 text-xs">
                      {t.lobby.accept}
                    </button>
                  )}
                </li>
              );
            })}
          </ul>
        )}
      </div>
    </div>
  );
}
