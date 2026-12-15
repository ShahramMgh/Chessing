import { useEffect, useMemo, useState } from 'react';
import { api } from '../lib/api.js';
import { navigate } from '../lib/router.js';
import { useI18n } from '../lib/useI18n.js';
import { useStrings, fmt } from '../lib/strings.js';
import { useAuthStore } from '../store/authStore.js';
import { tierOf, TIER_NAMES } from '../lib/tiers.js';
import Avatar, { AVATAR_PALETTES, AVATAR_SYMBOLS, parseAvatar } from '../components/ui/Avatar.jsx';
import TierBadge from '../components/ui/TierBadge.jsx';
import { LineChart, Donut, Legend, ResultBar, Meter, AccuracyBars, ActivityCalendar, Sparkline, RESULT_COLORS } from '../components/charts/Charts.jsx';
import { PROFILE_STRINGS, COUNTRIES, flag } from './profile/strings.js';
import { themeLabel } from './profile/themeLabel.js';

// Player profile: identity, ratings, and a full statistics dashboard built from
// the player's games (online + training), engine summaries and puzzles.
export default function Profile({ username }) {
  const me = useAuthStore((s) => s.user);
  const setUser = useAuthStore((s) => s.setUser);
  const s = useStrings(PROFILE_STRINGS);
  const { lang } = useI18n();
  const [data, setData] = useState(null);
  const [error, setError] = useState(null);
  const [editing, setEditing] = useState(false);
  const name = username || me?.username;

  const load = () => {
    if (!name) return;
    api(`/api/users/${encodeURIComponent(name)}/profile`)
      .then((d) => {
        setData(d);
        setError(null);
      })
      .catch(() => setError('notFound'));
  };
  useEffect(load, [name]); // eslint-disable-line react-hooks/exhaustive-deps

  if (!name) return <Empty text={s.notFound} />;
  if (error) return <Empty text={s.notFound} />;
  if (!data) return <ProfileSkeleton label={s.loading} />;

  const isMe = me && me.username.toLowerCase() === data.user.username.toLowerCase();
  const u = data.user;
  const dateFmt = (d) => new Date(String(d).replace(' ', 'T') + (String(d).includes('Z') ? '' : 'Z')).toLocaleDateString(lang === 'fa' ? 'fa-IR' : lang);
  const totalGames = data.overall.online.games + data.overall.training.games;

  return (
    <div className="flex flex-col gap-5">
      <Hero data={data} s={s} isMe={isMe} onEdit={() => setEditing(true)} dateFmt={dateFmt} lang={lang} />
      {editing && (
        <EditProfile
          user={u}
          s={s}
          lang={lang}
          onClose={() => setEditing(false)}
          onSaved={(user) => {
            setUser(user);
            setEditing(false);
            load();
          }}
        />
      )}
      <Kpis data={data} s={s} />

      {totalGames === 0 && u.puzzleCount === 0 ? (
        <div className="panel flex flex-col items-center gap-4 p-10 text-center">
          <div className="text-5xl">♟️</div>
          <p className="max-w-md text-slate-300">{s.empty}</p>
          {isMe && (
            <div className="flex gap-2">
              <button className="btn-brand" onClick={() => navigate('/train')}>
                {s.playNow}
              </button>
              <button className="btn-ghost" onClick={() => navigate('/puzzles')}>
                {s.solvePuzzles}
              </button>
            </div>
          )}
        </div>
      ) : (
        <>
          <div className="grid gap-5 lg:grid-cols-[1fr_340px]">
            <RatingHistory data={data} s={s} dateFmt={dateFmt} />
            <Results data={data} s={s} />
          </div>
          <div className="grid gap-5 lg:grid-cols-2">
            <Insights data={data} s={s} lang={lang} />
            <Phases data={data} s={s} />
          </div>
          <div className="grid gap-5 lg:grid-cols-2">
            <ByColorAndTime data={data} s={s} />
            <AccuracyTrend data={data} s={s} dateFmt={dateFmt} />
          </div>
          <div className="grid gap-5 lg:grid-cols-[1fr_380px]">
            <Openings data={data} s={s} />
            <PuzzleThemes data={data} s={s} lang={lang} />
          </div>
          <Section title={s.activity}>
            <ActivityCalendar data={data.activity} label={(d, n) => fmt(s.activityLabel, { date: dateFmt(d), n })} />
          </Section>
          <RecentGames data={data} s={s} dateFmt={dateFmt} isMe={isMe} />
        </>
      )}
    </div>
  );
}

function Section({ title, right, children, className = '' }) {
  return (
    <section className={`panel p-5 ${className}`}>
      <div className="mb-4 flex items-center justify-between gap-3">
        <h2 className="text-sm font-bold uppercase tracking-[0.12em] text-slate-300">{title}</h2>
        {right}
      </div>
      {children}
    </section>
  );
}

function Empty({ text }) {
  return <div className="panel p-10 text-center text-slate-400">{text}</div>;
}

function ProfileSkeleton({ label }) {
  return (
    <div className="flex flex-col gap-5" aria-busy="true" aria-label={label}>
      {[180, 110, 280].map((h, i) => (
        <div
          key={i}
          className="panel animate-shimmer bg-[linear-gradient(90deg,transparent,rgba(255,255,255,0.04),transparent)] bg-[length:200%_100%]"
          style={{ height: h }}
        />
      ))}
    </div>
  );
}

function Hero({ data, s, isMe, onEdit, dateFmt, lang }) {
  const u = data.user;
  const tier = tierOf(u.rating);
  const tierNames = TIER_NAMES[lang] || TIER_NAMES.en;
  const country = u.country ? new Intl.DisplayNames([lang], { type: 'region' }).of(u.country) : '';
  return (
    <section className="panel relative overflow-hidden p-0">
      <div
        className="h-28 sm:h-32"
        style={{
          background: `radial-gradient(600px 160px at 20% 0%, ${tier.color}55, transparent 70%), radial-gradient(500px 200px at 90% 10%, rgb(var(--accent-500) / 0.45), transparent 70%), linear-gradient(120deg, rgb(var(--ink-700)), rgb(var(--ink-800)))`,
        }}
      />
      <div className="flex flex-col gap-4 px-6 pb-6 sm:flex-row sm:items-end">
        <div className="-mt-14 sm:-mt-16">
          <Avatar user={u} size={112} />
        </div>
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <h1 className="truncate text-2xl font-extrabold text-white sm:text-3xl">{u.username}</h1>
            {u.country && (
              <span title={country} className="text-2xl">
                {flag(u.country)}
              </span>
            )}
            <TierBadge rating={u.rating} size="lg" />
            {u.games > 0 && <span className="rounded-full bg-white/5 px-2.5 py-1 text-xs font-bold text-slate-300 ring-1 ring-white/10">{fmt(s.rank, { n: data.rank })}</span>}
          </div>
          {u.bio && <p className="mt-1.5 max-w-2xl text-sm text-slate-300">{u.bio}</p>}
          <p className="mt-1 text-xs text-slate-500">{fmt(s.memberSince, { date: dateFmt(u.createdAt) })}</p>
          <div className="mt-3 max-w-md">
            <div className="mb-1 flex justify-between text-[11px] text-slate-400">
              <span>{tierNames[tier.key]}</span>
              <span>{tier.next ? fmt(s.toNextTier, { n: tier.next.min - u.rating, tier: tierNames[tier.next.key] }) : s.topTier}</span>
            </div>
            <Meter value={tier.progress * 100} color={tier.color} height={6} />
          </div>
        </div>
        {isMe && (
          <button className="btn-ghost self-start sm:self-end" onClick={onEdit}>
            ✏️ {s.editProfile}
          </button>
        )}
      </div>
    </section>
  );
}

function Kpi({ label, value, sub, accent, children }) {
  return (
    <div className="panel lift flex flex-col gap-1 p-4">
      <div className="text-[11px] font-semibold uppercase tracking-[0.12em] text-slate-400">{label}</div>
      <div className="flex items-end justify-between gap-2">
        <div className="fa-num text-3xl font-extrabold leading-none" style={{ color: accent || 'rgb(var(--c-white))' }}>
          {value ?? '—'}
        </div>
        {children}
      </div>
      {sub && <div className="text-xs text-slate-500">{sub}</div>}
    </div>
  );
}

function Kpis({ data, s }) {
  const u = data.user;
  const all = {
    games: data.overall.online.games + data.overall.training.games,
    wins: data.overall.online.wins + data.overall.training.wins,
    draws: data.overall.online.draws + data.overall.training.draws,
    losses: data.overall.online.losses + data.overall.training.losses,
  };
  const gameHist = data.ratingHistory.game.map((p) => p.rating);
  const puzzleHist = data.ratingHistory.puzzle.map((p) => p.rating);
  return (
    <div className="grid grid-cols-2 gap-3 md:grid-cols-3 xl:grid-cols-5">
      <Kpi label={s.rating} value={u.rating} sub={fmt(s.peak, { n: u.peakRating })} accent={tierOf(u.rating).color}>
        <Sparkline values={gameHist.slice(-30)} width={80} />
      </Kpi>
      <Kpi label={s.puzzleRating} value={u.puzzleRating} sub={fmt(s.peak, { n: u.puzzlePeak })}>
        <Sparkline values={puzzleHist.slice(-30)} width={80} />
      </Kpi>
      <Kpi label={s.games} value={all.games} sub={`${all.wins} ${s.winShort} · ${all.draws} ${s.drawShort} · ${all.losses} ${s.lossShort}`} />
      <Kpi label={s.accuracy} value={data.accuracy.average != null ? `${data.accuracy.average}%` : '—'} sub={fmt(s.analysedGames, { n: data.accuracy.analysedGames })} />
      <Kpi label={s.bestStreak} value={u.streakBest} sub="🔥" />
    </div>
  );
}

function Tabs({ value, onChange, items }) {
  return (
    <div className="flex gap-1 rounded-xl bg-black/25 p-1 ring-1 ring-white/5">
      {items.map(([k, label]) => (
        <button
          key={k}
          onClick={() => onChange(k)}
          className={`rounded-lg px-3 py-1 text-xs font-bold transition ${value === k ? 'bg-indigo-500 text-snow' : 'text-slate-400 hover:text-slate-200'}`}
        >
          {label}
        </button>
      ))}
    </div>
  );
}

function RatingHistory({ data, s, dateFmt }) {
  const [kind, setKind] = useState('game');
  const points = data.ratingHistory[kind].map((p) => ({ x: String(p.at).replace(' ', 'T') + 'Z', y: p.rating, label: dateFmt(p.at) }));
  return (
    <Section
      title={s.ratingHistory}
      right={
        <Tabs
          value={kind}
          onChange={setKind}
          items={[
            ['game', s.gameRating],
            ['puzzle', s.puzzleRatingTab],
          ]}
        />
      }
    >
      <LineChart points={points} yLabel={s.rating} formatX={(t) => dateFmt(new Date(t).toISOString().slice(0, 19).replace('T', ' '))} />
    </Section>
  );
}

function Results({ data, s }) {
  const o = data.overall;
  const w = o.online.wins + o.training.wins;
  const d = o.online.draws + o.training.draws;
  const l = o.online.losses + o.training.losses;
  const segments = [
    { key: 'win', value: w, color: RESULT_COLORS.win, label: s.win },
    { key: 'draw', value: d, color: RESULT_COLORS.draw, label: s.draw },
    { key: 'loss', value: l, color: RESULT_COLORS.loss, label: s.loss },
  ];
  const total = w + d + l;
  return (
    <Section title={s.results}>
      <div className="flex items-center gap-6">
        <Donut segments={segments} center={total ? `${Math.round(((w + d / 2) / total) * 100)}%` : '—'} sub={s.score} />
        <div className="flex-1">
          <Legend items={segments} />
        </div>
      </div>
    </Section>
  );
}

function Insights({ data, s, lang }) {
  const words = (i) => {
    const tpl = s.insight[i.kind][i.key];
    // Mid-sentence phase names are lower-case in English and French.
    const phase = i.phase ? (tpl.indexOf('{phase}') > 0 && lang !== 'fa' ? s.phase[i.phase].toLowerCase() : s.phase[i.phase]) : '';
    const color = i.color ? (i.color === 'w' ? s.white : s.black) : '';
    const theme = i.theme ? themeLabel(i.theme, lang) : '';
    return fmt(s.insight[i.kind][i.key], { ...i, phase, color, theme });
  };
  const list = (kind) => data.insights.filter((i) => i.kind === kind);
  if (!data.insights.length) {
    return (
      <Section title={`${s.strengths} · ${s.weaknesses}`}>
        <p className="text-sm leading-6 text-slate-400">{s.noInsights}</p>
      </Section>
    );
  }
  return (
    <Section title={`${s.strengths} · ${s.weaknesses}`}>
      <div className="grid gap-3 sm:grid-cols-2">
        {['strength', 'weakness'].map((kind) => (
          <div key={kind} className="flex flex-col gap-2">
            <div className={`text-xs font-bold ${kind === 'strength' ? 'text-emerald-300' : 'text-amber-300'}`}>
              {kind === 'strength' ? '▲ ' + s.strengths : '▼ ' + s.weaknesses}
            </div>
            {list(kind).map((i, n) => (
              <div
                key={n}
                className={`animate-fade-up rounded-xl p-3 text-sm leading-5 ring-1 ${
                  kind === 'strength' ? 'bg-emerald-500/[0.07] text-emerald-50 ring-emerald-500/20' : 'bg-amber-500/[0.07] text-amber-50 ring-amber-500/20'
                }`}
                style={{ animationDelay: `${n * 60}ms` }}
              >
                {words(i)}
                {kind === 'weakness' && i.key === 'theme' && (
                  <button onClick={() => navigate(`/puzzles/theme/${i.theme}`)} className="ms-2 font-bold text-amber-300 underline-offset-2 hover:underline">
                    {s.practice} →
                  </button>
                )}
              </div>
            ))}
          </div>
        ))}
      </div>
    </Section>
  );
}

const accColor = (v) => (v == null ? '#475569' : v >= 85 ? '#0aac23' : v >= 70 ? 'rgb(var(--accent-400))' : v >= 55 ? '#fbb315' : '#dc3c3d');

function Phases({ data, s }) {
  const n = data.accuracy.analysedGames;
  const per = (q) => (n ? (data.quality[q] / n).toFixed(1) : '—');
  return (
    <Section title={s.phases}>
      <div className="flex flex-col gap-3">
        {['opening', 'middlegame', 'endgame'].map((p) => (
          <div key={p}>
            <div className="mb-1 flex justify-between text-sm">
              <span className="text-slate-300">{s.phase[p]}</span>
              <span className="fa-num font-bold text-white">{data.phases[p] != null ? `${data.phases[p]}%` : '—'}</span>
            </div>
            <Meter value={data.phases[p]} color={accColor(data.phases[p])} />
          </div>
        ))}
      </div>
      <div className="panel-label mt-5">{s.moveQuality}</div>
      <div className="grid grid-cols-5 gap-2 text-center">
        {[
          ['brilliant', '✨', '#14b8a6'],
          ['good', '👍', '#0aac23'],
          ['inaccuracy', '?!', '#fbb315'],
          ['mistake', '?', '#f18a59'],
          ['blunder', '??', '#dc3c3d'],
        ].map(([q, icon, c]) => (
          <div key={q} className="rounded-xl bg-white/[0.03] px-1 py-2 ring-1 ring-white/5">
            <div className="text-xs font-black" style={{ color: c }}>
              {icon}
            </div>
            <div className="fa-num text-lg font-extrabold text-white">{per(q)}</div>
            <div className="truncate text-[10px] text-slate-400">{s.quality[q]}</div>
          </div>
        ))}
      </div>
    </Section>
  );
}

function WldRow({ label, b, s, icon }) {
  const score = b.games ? Math.round(((b.wins + b.draws / 2) / b.games) * 100) : null;
  return (
    <div>
      <div className="mb-1.5 flex items-center justify-between text-sm">
        <span className="flex items-center gap-2 text-slate-300">
          {icon}
          {label}
          <span className="text-xs text-slate-500">· {b.games}</span>
        </span>
        <span className="fa-num text-xs text-slate-400">
          <span className="font-bold text-white">{score != null ? `${score}%` : '—'}</span> · {b.wins}/{b.draws}/{b.losses}
        </span>
      </div>
      <ResultBar w={b.wins} d={b.draws} l={b.losses} labels={{ win: s.win, draw: s.draw, loss: s.loss }} />
    </div>
  );
}

function ByColorAndTime({ data, s }) {
  const order = ['bullet', 'blitz', 'rapid', 'classical', 'unlimited', 'training'];
  return (
    <Section title={`${s.byColor} · ${s.byTime}`}>
      <div className="flex flex-col gap-4">
        <WldRow label={s.white} b={data.byColor.w} s={s} icon={<span className="h-3 w-3 rounded-full bg-slate-100 ring-1 ring-white/40" />} />
        <WldRow label={s.black} b={data.byColor.b} s={s} icon={<span className="h-3 w-3 rounded-full bg-slate-900 ring-1 ring-white/40" />} />
        <div className="border-t border-white/5" />
        {order
          .filter((k) => data.byTime[k])
          .map((k) => (
            <WldRow key={k} label={s.time[k]} b={data.byTime[k]} s={s} />
          ))}
      </div>
      <div className="mt-4 flex gap-4 text-[11px] text-slate-400">
        {['win', 'draw', 'loss'].map((k) => (
          <span key={k} className="flex items-center gap-1.5">
            <span className="h-1 w-3 rounded-full" style={{ background: RESULT_COLORS[k] }} />
            {s[k]}
          </span>
        ))}
      </div>
    </Section>
  );
}

function AccuracyTrend({ data, s, dateFmt }) {
  const items = data.accuracy.trend.map((t) => ({
    accuracy: t.accuracy,
    outcome: t.outcome,
    label: dateFmt(t.at),
    onClick: () => navigate(`/analysis/${t.source}/${t.id}`),
  }));
  return (
    <Section title={s.accuracyTrend} right={<span className="text-xs text-slate-500">{fmt(s.analysedGames, { n: data.accuracy.analysedGames })}</span>}>
      <AccuracyBars items={items} labels={{ win: s.win, draw: s.draw, loss: s.loss }} height={170} />
    </Section>
  );
}

function Openings({ data, s }) {
  if (!data.openings.length) return <Section title={s.openings}><p className="text-sm text-slate-500">—</p></Section>;
  return (
    <Section title={s.openings}>
      <div className="thin-scroll overflow-x-auto">
        <table className="w-full min-w-[520px] text-sm">
          <thead>
            <tr className="text-start text-[11px] uppercase tracking-wider text-slate-500">
              <th className="pb-2 text-start font-semibold">{s.opening}</th>
              <th className="pb-2 font-semibold">{s.asColor}</th>
              <th className="pb-2 font-semibold">{s.games}</th>
              <th className="w-40 pb-2 font-semibold">{s.results}</th>
              <th className="pb-2 font-semibold">{s.score}</th>
              <th className="pb-2 font-semibold">{s.accuracy}</th>
            </tr>
          </thead>
          <tbody>
            {data.openings.map((o) => (
              <tr key={o.color + o.name} className="border-t border-white/5">
                <td className="py-2.5 pe-3 font-semibold text-slate-100">{o.name}</td>
                <td className="text-center">
                  <span className={`inline-block h-3 w-3 rounded-full ring-1 ring-white/40 ${o.color === 'w' ? 'bg-slate-100' : 'bg-slate-900'}`} title={o.color === 'w' ? s.white : s.black} />
                </td>
                <td className="fa-num text-center text-slate-300">{o.games}</td>
                <td className="px-2">
                  <ResultBar w={o.wins} d={o.draws} l={o.losses} labels={{ win: s.win, draw: s.draw, loss: s.loss }} />
                </td>
                <td className="fa-num text-center font-bold text-white">{o.score}%</td>
                <td className="fa-num text-center text-slate-300">{o.accuracy != null ? `${o.accuracy}%` : '—'}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </Section>
  );
}

function PuzzleThemes({ data, s, lang }) {
  const p = data.puzzles;
  return (
    <Section title={s.puzzleThemes} right={<span className="fa-num text-xs text-slate-400">{p.solved}/{p.attempts}</span>}>
      {p.themes.length ? (
        <div className="flex flex-col gap-3">
          {p.themes.map((t) => (
            <button key={t.theme} onClick={() => navigate(`/puzzles/theme/${t.theme}`)} className="group text-start">
              <div className="mb-1 flex justify-between text-sm">
                <span className="text-slate-300 group-hover:text-white">{themeLabel(t.theme, lang)}</span>
                <span className="fa-num text-xs text-slate-400">
                  <span className="font-bold text-white">{fmt(s.solvedRate, { n: t.rate })}</span> · {fmt(s.attempts, { n: t.attempts })}
                </span>
              </div>
              <Meter value={t.rate} color={accColor(t.rate)} height={6} />
            </button>
          ))}
        </div>
      ) : (
        <div className="flex flex-col items-start gap-3">
          <p className="text-sm text-slate-500">—</p>
          <button className="btn-ghost" onClick={() => navigate('/puzzles')}>
            🧩 {s.solvePuzzles}
          </button>
        </div>
      )}
    </Section>
  );
}

function RecentGames({ data, s, dateFmt }) {
  const chip = { win: 'bg-emerald-500/15 text-emerald-300', draw: 'bg-slate-500/20 text-slate-300', loss: 'bg-rose-500/15 text-rose-300' };
  const mark = { win: '+', draw: '=', loss: '−' };
  return (
    <Section title={s.recentGames}>
      <div className="thin-scroll overflow-x-auto">
        <table className="w-full min-w-[680px] text-sm">
          <thead>
            <tr className="text-[11px] uppercase tracking-wider text-slate-500">
              <th className="pb-2 text-start font-semibold">{s.results}</th>
              <th className="pb-2 text-start font-semibold">{s.opponent}</th>
              <th className="pb-2 text-start font-semibold">{s.type}</th>
              <th className="pb-2 text-start font-semibold">{s.opening}</th>
              <th className="pb-2 font-semibold">{s.accuracy}</th>
              <th className="pb-2 font-semibold">{s.date}</th>
              <th className="pb-2" />
            </tr>
          </thead>
          <tbody>
            {data.recent.map((g) => (
              <tr key={g.source + g.id} className="group border-t border-white/5 transition hover:bg-white/[0.03]">
                <td className="py-2.5">
                  <span className={`inline-flex h-7 w-7 items-center justify-center rounded-lg text-sm font-black ${chip[g.outcome]}`} title={s[g.outcome]}>
                    {mark[g.outcome]}
                  </span>
                </td>
                <td>
                  <div className="flex items-center gap-2">
                    {g.source === 'online' ? (
                      <button onClick={() => navigate(`/profile/${g.opponent}`)} className="flex items-center gap-2 font-semibold text-slate-100 hover:text-white">
                        <Avatar user={{ username: g.opponent, avatar: g.opponentAvatar, rating: g.opponentRating }} size={26} />
                        {g.opponent}
                        <span className="fa-num text-xs font-normal text-slate-500">{g.opponentRating}</span>
                      </button>
                    ) : (
                      <span className="flex items-center gap-2 text-slate-200">
                        {g.opponentAvatar ? (
                          <Avatar user={{ username: g.opponent, avatar: g.opponentAvatar, rating: g.opponentRating }} size={26} />
                        ) : (
                          <span className="flex h-[26px] w-[26px] items-center justify-center rounded-full bg-white/10 text-sm">🤖</span>
                        )}
                        {g.opponent}
                        {g.opponentRating && <span className="fa-num text-xs font-normal text-slate-500">{g.opponentRating}</span>}
                      </span>
                    )}
                  </div>
                </td>
                <td className="text-slate-400">
                  {s.time[g.timeClass] || g.timeClass}
                  {g.ratingDelta != null && (
                    <span className={`fa-num ms-2 text-xs font-bold ${g.ratingDelta >= 0 ? 'text-emerald-300' : 'text-rose-300'}`}>
                      {g.ratingDelta >= 0 ? '+' : ''}
                      {g.ratingDelta}
                    </span>
                  )}
                </td>
                <td className="max-w-[220px] truncate text-slate-400" title={g.opening || ''}>
                  {g.opening || '—'}
                </td>
                <td className="fa-num text-center font-semibold" style={{ color: accColor(g.accuracy) }}>
                  {g.accuracy != null ? `${g.accuracy}%` : '—'}
                </td>
                <td className="fa-num text-center text-xs text-slate-500">{dateFmt(g.at)}</td>
                <td className="text-end">
                  <button onClick={() => navigate(`/analysis/${g.source}/${g.id}`)} className="rounded-lg px-2.5 py-1 text-xs font-bold text-indigo-300 opacity-70 ring-1 ring-indigo-400/30 transition group-hover:opacity-100 hover:bg-indigo-500/15">
                    🔬 {s.analyse}
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </Section>
  );
}

function EditProfile({ user, s, lang, onClose, onSaved }) {
  const initial = parseAvatar(user.avatar, user.username);
  const [sym, setSym] = useState(initial.sym || 'N');
  const [pal, setPal] = useState(initial.pal);
  const [bio, setBio] = useState(user.bio || '');
  const [country, setCountry] = useState(user.country || '');
  const [busy, setBusy] = useState(false);
  const names = useMemo(() => {
    const dn = new Intl.DisplayNames([lang], { type: 'region' });
    return COUNTRIES.map((c) => [c, dn.of(c)]).sort((a, b) => a[1].localeCompare(b[1], lang));
  }, [lang]);
  const avatar = `${sym}:${pal}`;

  const save = async () => {
    setBusy(true);
    try {
      const { user: u } = await api('/api/me/profile', { method: 'PATCH', body: { avatar, bio, country } });
      onSaved(u);
    } finally {
      setBusy(false);
    }
  };

  return (
    <section className="panel animate-scale-in p-5">
      <div className="grid gap-6 lg:grid-cols-[auto_1fr]">
        <div className="flex flex-col items-center gap-3">
          <Avatar user={{ ...user, avatar }} size={120} />
          <span className="text-xs text-slate-500">{s.avatar}</span>
        </div>
        <div className="flex flex-col gap-4">
          <div>
            <div className="panel-label">{s.avatar}</div>
            <div className="flex flex-wrap gap-2">
              {AVATAR_SYMBOLS.map((x) => (
                <button
                  key={x}
                  onClick={() => setSym(x)}
                  aria-pressed={sym === x}
                  className={`rounded-full transition ${sym === x ? 'scale-110 ring-2 ring-indigo-400' : 'opacity-75 hover:opacity-100'}`}
                >
                  <Avatar user={{ username: user.username, avatar: `${x}:${pal}` }} size={40} ring={false} />
                </button>
              ))}
            </div>
          </div>
          <div>
            <div className="panel-label">{s.colour}</div>
            <div className="flex flex-wrap gap-2">
              {Object.entries(AVATAR_PALETTES).map(([k, [a, b]]) => (
                <button
                  key={k}
                  onClick={() => setPal(k)}
                  aria-label={k}
                  aria-pressed={pal === k}
                  className={`h-8 w-8 rounded-full transition ${pal === k ? 'scale-110 ring-2 ring-white' : 'hover:scale-105'}`}
                  style={{ background: `linear-gradient(135deg, ${a}, ${b})` }}
                />
              ))}
            </div>
          </div>
          <div className="grid gap-4 sm:grid-cols-[1fr_220px]">
            <label className="flex flex-col gap-1.5">
              <span className="panel-label mb-0">{s.bio}</span>
              <input
                value={bio}
                maxLength={160}
                onChange={(e) => setBio(e.target.value)}
                placeholder={s.bioPlaceholder}
                className="rounded-xl border border-white/10 bg-ink-900 px-3 py-2 text-sm text-slate-100 outline-none focus:border-indigo-400"
              />
            </label>
            <label className="flex flex-col gap-1.5">
              <span className="panel-label mb-0">{s.country}</span>
              <select
                value={country}
                onChange={(e) => setCountry(e.target.value)}
                className="rounded-xl border border-white/10 bg-ink-900 px-3 py-2 text-sm text-slate-100"
              >
                <option value="">—</option>
                {names.map(([c, n]) => (
                  <option key={c} value={c}>
                    {flag(c)} {n}
                  </option>
                ))}
              </select>
            </label>
          </div>
          <div className="flex justify-end gap-2">
            <button className="btn-ghost" onClick={onClose}>
              {s.cancel}
            </button>
            <button className="btn-brand" onClick={save} disabled={busy}>
              {s.save}
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
