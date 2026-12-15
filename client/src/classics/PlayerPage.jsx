import { navigate } from '../lib/router.js';
import { flag } from '../views/profile/strings.js';
import { PlayerAvatar, GameRow } from './parts.jsx';

// One player: bio, a few numbers and their famous games.
export default function PlayerPage({ data, id, s, lang, fmt }) {
  const player = data.players.find((p) => p.id === id);
  if (!player) {
    return (
      <div className="panel p-8 text-center text-slate-400">
        {s.noGames}{' '}
        <button className="font-bold text-indigo-300" onClick={() => navigate('/classics')}>
          {s.allGames}
        </button>
      </div>
    );
  }
  const games = data.games.filter((g) => g.player === id);
  const mustSee = games.filter((g) => !g.series);
  const more = games.filter((g) => g.series).sort((a, b) => (a.year || 0) - (b.year || 0));
  const surnameKey = player.name.split(' ').pop().normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
  const asWhite = games.filter((g) => g.white.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().includes(surnameKey)).length;
  const years = games.map((g) => g.year).filter(Boolean);

  return (
    <div className="flex flex-col gap-5">
      <button onClick={() => navigate('/classics')} className="self-start text-sm font-semibold text-slate-400 hover:text-slate-200">
        ← {s.allGames}
      </button>

      <section className="panel relative overflow-hidden p-6">
        <div className="pointer-events-none absolute inset-0" style={{ background: 'linear-gradient(120deg, rgb(var(--accent-500) / 0.16), transparent 60%)' }} />
        <div className="relative flex flex-wrap items-center gap-5">
          <PlayerAvatar player={player} size={96} />
          <div className="min-w-0 flex-1">
            <h1 className="text-2xl font-extrabold text-slate-100">
              {player.name} <span className="text-xl">{flag(player.country)}</span>
            </h1>
            <div className="fa-num mt-1 text-sm text-slate-400" dir="ltr">{player.years}</div>
            <p className="mt-3 max-w-2xl text-sm leading-6 text-slate-300" dir="auto">
              {player.bio[lang] || player.bio.en}
            </p>
          </div>
          <div className="grid grid-cols-3 gap-3 text-center">
            {[
              [games.length, s.gamesLabel],
              [asWhite, s.white],
              [games.length - asWhite, s.black],
            ].map(([n, label], i) => (
              <div key={i} className="rounded-xl bg-white/[0.04] px-4 py-3 ring-1 ring-white/10">
                <div className="fa-num text-xl font-extrabold text-slate-100">{n}</div>
                <div className="text-[11px] font-semibold text-slate-500">{label}</div>
              </div>
            ))}
          </div>
        </div>
        {years.length > 0 && (
          <div className="fa-num relative mt-4 text-xs text-slate-500">
            {s.era}: <span dir="ltr">{Math.min(...years)}–{Math.max(...years)}</span>
          </div>
        )}
      </section>

      <section className="panel p-4">
        <h2 className="panel-label">⭐ {s.highlights}</h2>
        <div className="flex flex-col">
          {mustSee.map((g) => (
            <GameRow key={g.id} g={g} s={s} lang={lang} />
          ))}
        </div>
      </section>

      {more.length > 0 && (
        <section className="panel p-4">
          <h2 className="panel-label">{fmt(s.games, { n: more.length })}</h2>
          <div className="grid grid-cols-1 gap-x-4 lg:grid-cols-2">
            {more.map((g) => (
              <GameRow key={g.id} g={g} s={s} lang={lang} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
