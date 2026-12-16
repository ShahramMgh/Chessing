// Small shared pieces of the famous-games screens.
import Avatar from '../components/ui/Avatar.jsx';
import { navigate } from '../lib/router.js';
import { flag } from '../views/profile/strings.js';
import { surname, resultLabel } from './classicsData.js';

export function PlayerAvatar({ player, size = 48 }) {
  return <Avatar user={{ username: player.name, avatar: player.avatar }} ring={false} size={size} />;
}

export function PlayerCard({ player, count, s, fmt }) {
  return (
    <button
      onClick={() => navigate(`/classics/${player.id}`)}
      className="lift group flex items-center gap-3 rounded-2xl bg-white/[0.03] p-3.5 text-start ring-1 ring-white/10 transition hover:bg-white/[0.06]"
    >
      <PlayerAvatar player={player} size={52} />
      <div className="min-w-0 leading-tight">
        <div className="truncate text-sm font-bold text-slate-100">
          {player.name} <span className="text-xs">{flag(player.country)}</span>
        </div>
        <div className="fa-num mt-0.5 text-xs text-slate-500" dir="ltr">{player.years}</div>
        <div className="fa-num mt-1 text-[11px] font-semibold text-indigo-300">{fmt(s.games, { n: count })}</div>
      </div>
    </button>
  );
}

/** Result as text with a neutral chip; the winner side is spelled out for screen readers. */
export function ResultChip({ result, s }) {
  const label = result === '1-0' ? s.whiteWins : result === '0-1' ? s.blackWins : s.draw;
  const tone =
    result === '1/2-1/2' ? 'bg-white/[0.06] text-slate-300' : result === '1-0' ? 'bg-[#f1f5f9] text-[#0f172a] ring-1 ring-black/10' : 'bg-[#0b1020] text-[#f1f5f9] ring-1 ring-white/20';
  return (
    <span title={label} className={`fa-num inline-flex min-w-[42px] justify-center rounded-md px-1.5 py-0.5 text-[11px] font-bold ${tone}`} dir="ltr">
      {resultLabel(result)}
    </span>
  );
}

export function GameRow({ g, s, lang, showPlayer, players }) {
  const p = showPlayer ? players.find((x) => x.id === g.player) : null;
  return (
    <button
      onClick={() => navigate(`/classics/game/${g.id}`)}
      className="group flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-start transition hover:bg-white/[0.05]"
    >
      {p && <PlayerAvatar player={p} size={30} />}
      <div className="min-w-0 flex-1">
        <div className="flex items-center gap-2">
          <span dir="auto" className="truncate text-sm font-semibold text-slate-100 group-hover:text-white">
            {g.title}
          </span>
          {g.explained?.length > 0 && (
            <span className="shrink-0 rounded-full bg-emerald-500/15 px-1.5 py-0.5 text-[10px] font-bold text-emerald-300" title={s.explained}>
              🎓
            </span>
          )}
        </div>
        <div className="mt-0.5 truncate text-xs text-slate-500" dir="auto">
          <span dir="ltr">
            {surname(g.white)} – {surname(g.black)}
          </span>
          {' · '}
          {g.event}
          {g.year ? <span className="fa-num"> · {g.year}</span> : null}
          {g.opening ? (
            <span dir="ltr"> · 📖 {g.opening.name}</span>
          ) : g.eco ? (
            <span className="font-mono"> · {g.eco}</span>
          ) : null}
        </div>
      </div>
      <ResultChip result={g.result} s={s} />
    </button>
  );
}

export function Select({ value, onChange, children, label }) {
  return (
    <label className="flex flex-col gap-1">
      <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500">{label}</span>
      <select
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="rounded-xl border border-white/10 bg-ink-900 px-3 py-2 text-sm text-slate-100 focus:border-indigo-400/60 focus:outline-none focus:ring-2 focus:ring-indigo-500/30"
      >
        {children}
      </select>
    </label>
  );
}
