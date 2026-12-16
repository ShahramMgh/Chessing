import { useMemo, useState } from 'react';
import { PlayerCard, GameRow, Select } from './parts.jsx';

// Index: players, filters and the hand-picked must-see games.
export default function ClassicsIndex({ data, s, lang, fmt }) {
  const { players, games } = data;
  const [q, setQ] = useState('');
  const [player, setPlayer] = useState('');
  const [decade, setDecade] = useState('');
  const [result, setResult] = useState('');
  const [family, setFamily] = useState('');

  const counts = useMemo(() => {
    const c = {};
    for (const g of games) c[g.player] = (c[g.player] || 0) + 1;
    return c;
  }, [games]);
  const decades = useMemo(() => [...new Set(games.map((g) => Math.floor((g.year || 0) / 10) * 10))].filter(Boolean).sort(), [games]);

  const filtering = q || player || decade || result || family;
  const filtered = useMemo(() => {
    if (!filtering) return [];
    const needle = q.trim().toLowerCase();
    return games.filter((g) => {
      if (player && g.player !== player) return false;
      if (decade && Math.floor((g.year || 0) / 10) * 10 !== Number(decade)) return false;
      if (result && g.result !== result) return false;
      if (family && !String(g.eco || '').startsWith(family)) return false;
      if (needle) {
        const hay = `${g.title} ${g.white} ${g.black} ${g.event} ${g.site} ${g.year} ${g.eco} ${g.opening?.name || ''}`.toLowerCase();
        if (!hay.includes(needle)) return false;
      }
      return true;
    });
  }, [games, q, player, decade, result, family, filtering]);

  const mustSee = games.filter((g) => !g.series);

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="text-2xl font-extrabold text-slate-100">🏛️ {s.title}</h1>
        <p className="mt-1 max-w-3xl text-sm text-slate-400">{s.subtitle}</p>
      </div>

      <section>
        <h2 className="panel-label">{s.players}</h2>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {[...players]
            .sort((a, b) => a.era - b.era)
            .map((p) => (
              <PlayerCard key={p.id} player={p} count={counts[p.id] || 0} s={s} fmt={fmt} />
            ))}
        </div>
      </section>

      <section className="panel p-4">
        <div className="grid grid-cols-1 gap-3 md:grid-cols-[minmax(0,2fr)_repeat(4,minmax(0,1fr))]">
          <label className="flex flex-col gap-1">
            <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500">🔎</span>
            <input
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder={s.search}
              className="rounded-xl border border-white/10 bg-ink-900 px-3 py-2 text-sm text-slate-100 placeholder:text-slate-500 focus:border-indigo-400/60 focus:outline-none focus:ring-2 focus:ring-indigo-500/30"
            />
          </label>
          <Select label={s.players} value={player} onChange={setPlayer}>
            <option value="">{s.allPlayers}</option>
            {players.map((p) => (
              <option key={p.id} value={p.id}>
                {p.name}
              </option>
            ))}
          </Select>
          <Select label={s.decade} value={decade} onChange={setDecade}>
            <option value="">{s.anyDecade}</option>
            {decades.map((d) => (
              <option key={d} value={d}>
                {d}s
              </option>
            ))}
          </Select>
          <Select label={s.result} value={result} onChange={setResult}>
            <option value="">{s.anyResult}</option>
            <option value="1-0">{s.whiteWins}</option>
            <option value="0-1">{s.blackWins}</option>
            <option value="1/2-1/2">{s.draw}</option>
          </Select>
          <Select label={s.opening} value={family} onChange={setFamily}>
            <option value="">{s.anyOpening}</option>
            {Object.entries(s.families).map(([k, v]) => (
              <option key={k} value={k}>
                {v}
              </option>
            ))}
          </Select>
        </div>

        {filtering ? (
          <div className="mt-4">
            <div className="fa-num mb-1 text-xs text-slate-500">{fmt(s.games, { n: filtered.length })}</div>
            {filtered.length ? (
              <div className="flex max-h-[560px] flex-col overflow-y-auto">
                {filtered.map((g) => (
                  <GameRow key={g.id} g={g} s={s} lang={lang} showPlayer players={players} />
                ))}
              </div>
            ) : (
              <p className="py-6 text-center text-sm text-slate-500">{s.noGames}</p>
            )}
          </div>
        ) : (
          <div className="mt-4">
            <h2 className="panel-label">⭐ {s.highlights}</h2>
            <div className="grid grid-cols-1 gap-x-4 lg:grid-cols-2">
              {mustSee.map((g) => (
                <GameRow key={g.id} g={g} s={s} lang={lang} showPlayer players={players} />
              ))}
            </div>
          </div>
        )}
      </section>
    </div>
  );
}
