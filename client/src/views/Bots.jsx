import { useMemo, useState } from 'react';
import { createPortal } from 'react-dom';
import { BOTS, LEVEL_GROUPS, botById } from '../bots/roster.js';
import { BOT_STRINGS } from '../bots/strings.js';
import { loadBotRecords, totalStars, MAX_STARS } from '../bots/botRecord.js';
import { detectOpening } from '../analysis/openings.js';
import { useStrings, fmt } from '../lib/strings.js';
import { useI18n } from '../lib/useI18n.js';
import { navigate } from '../lib/router.js';
import { useGameStore } from '../store/gameStore.js';
import Avatar from '../components/ui/Avatar.jsx';
import { flag } from './profile/strings.js';
import { useIsMobile } from '../lib/useMedia.js';

// Bot gallery: pick a personality, a colour and whether the professor talks,
// then play it on the training board.
export default function Bots({ id }) {
  const s = useStrings(BOT_STRINGS);
  const { lang } = useI18n();
  const records = useMemo(loadBotRecords, []);
  const current = useGameStore((st) => st.botId);
  const [selected, setSelected] = useState(botById(id)?.id || current || BOTS[3]?.id || BOTS[0].id);
  const bot = botById(selected);
  const beaten = BOTS.filter((b) => records[b.id]?.w > 0).length;
  const [level, setLevel] = useState('all');
  const mobile = useIsMobile();
  const [sheet, setSheet] = useState(false);
  const groups = LEVEL_GROUPS.map((g) => ({ ...g, list: BOTS.filter((b) => b.elo >= g.min && b.elo <= g.max) })).filter((g) => g.list.length);
  const starsOf = (b) => records[b.id]?.stars || 0;
  const notMaxed = BOTS.filter((b) => starsOf(b) < MAX_STARS);
  const stars = totalStars(records);
  // Groups to show for the chosen filter ("todo" = bots not yet 3-starred).
  const shown =
    level === 'todo'
      ? groups.map((g) => ({ ...g, list: g.list.filter((b) => starsOf(b) < MAX_STARS) })).filter((g) => g.list.length)
      : groups.filter((g) => level === 'all' || g.key === level);

  return (
    <div className="flex flex-col gap-5">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-100">🤖 {s.title}</h1>
          <p className="mt-1 max-w-2xl text-sm text-slate-400">{s.subtitle}</p>
        </div>
        <StarsTotal stars={stars} max={BOTS.length * MAX_STARS} beaten={beaten} total={BOTS.length} s={s} />
      </div>

      <div className="grid grid-cols-1 items-start gap-5 lg:grid-cols-[minmax(0,1fr)_380px]">
        <div className="flex flex-col gap-6">
          {/* Level filter */}
          <div className="flex flex-wrap gap-1.5" role="tablist">
            {[{ key: 'all', label: { en: s.all }, list: BOTS }, ...groups, { key: 'todo', label: { en: `☆ ${s.notThreeStarred}` }, list: notMaxed }].map((g) => (
              <button
                key={g.key}
                role="tab"
                aria-selected={level === g.key}
                onClick={() => setLevel(g.key)}
                className={`flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-bold ring-1 transition ${
                  level === g.key ? 'bg-indigo-500 text-snow ring-indigo-400' : 'bg-white/[0.03] text-slate-300 ring-white/10 hover:bg-white/[0.07]'
                }`}
              >
                {g.label[lang] || g.label.en}
                <span className={`fa-num rounded-full px-1.5 text-[10px] ${level === g.key ? 'bg-white/25' : 'bg-white/10 text-slate-400'}`}>{g.list.length}</span>
              </button>
            ))}
          </div>
          {level === 'todo' && !shown.length && <p className="panel p-6 text-center text-sm text-slate-400">🏆 {s.allThreeStarred}</p>}
          {shown.map((g) => {
            const list = g.list;
            return (
              <section key={g.key}>
                <div className="mb-2.5 flex items-baseline gap-2">
                  <h2 className="text-sm font-extrabold uppercase tracking-wider text-slate-300">{g.label[lang] || g.label.en}</h2>
                  <span className="fa-num text-xs text-slate-500">
                    {g.min}–{g.max > 3000 ? '3000' : g.max}
                  </span>
                </div>
                <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 xl:grid-cols-4 2xl:grid-cols-5">
                  {list.map((b) => (
                    <BotCard key={b.id} bot={b} s={s} lang={lang} record={records[b.id]} active={b.id === selected} onClick={() => {
                      setSelected(b.id);
                      if (mobile) setSheet(true);
                    }} />
                  ))}
                </div>
              </section>
            );
          })}
        </div>

        {bot && !mobile && <BotDetail key={bot.id} bot={bot} s={s} lang={lang} record={records[bot.id]} />}
        {bot && mobile && sheet && (
          <BotDetail key={bot.id} bot={bot} s={s} lang={lang} record={records[bot.id]} sheet onClose={() => setSheet(false)} />
        )}
      </div>
    </div>
  );
}

function BotCard({ bot, s, lang, record, active, onClick }) {
    return (
    <button
      onClick={onClick}
      className={`lift group relative flex flex-col items-center gap-2 rounded-2xl p-4 text-center ring-1 transition ${
        active ? 'bg-indigo-500/15 ring-indigo-400/60' : 'bg-white/[0.03] ring-white/10 hover:bg-white/[0.06]'
      }`}
    >
      <Avatar user={{ username: bot.name, avatar: bot.avatar, rating: bot.elo }} size={58} />
      <div className="leading-tight">
        <div className="text-sm font-bold text-slate-100">
          {bot.name} <span className="text-xs">{flag(bot.country)}</span>
        </div>
        <div className="fa-num mt-0.5 text-xs font-semibold text-slate-400">{bot.elo}</div>
      </div>
      <span className="rounded-md bg-white/[0.06] px-2 py-0.5 text-[10.5px] font-semibold text-slate-400">{s.styles[bot.style] || bot.style}</span>
      <Stars n={record?.stars || 0} size={13} label={fmt(s.starsOf, { n: record?.stars || 0, max: MAX_STARS })} />
    </button>
  );
}

function BotDetail({ bot, s, lang, record, sheet = false, onClose }) {
  const newGame = useGameStore((st) => st.newGame);
  const mode = useGameStore((st) => st.mode);
  const setMode = useGameStore((st) => st.setMode);
  const [colour, setColour] = useState('w');
  const r = record || { w: 0, d: 0, l: 0, stars: 0 };
  const games = r.w + r.d + r.l;
  const tags = bot.tags?.[lang] || bot.tags?.en || [];

  // Name the bot's favourite openings from its book (first move per colour).
  const openings = useMemo(() => {
    const names = new Set();
    for (const line of bot.book || []) {
      const o = detectOpening(line.split(/\s+/));
      if (o?.name) names.add(o.name);
      if (names.size >= 4) break;
    }
    return [...names];
  }, [bot]);

  const start = () => {
    const c = colour === 'r' ? (Math.random() < 0.5 ? 'w' : 'b') : colour;
    navigate('/train');
    newGame({ playerColor: c, botId: bot.id, lessonId: null });
  };

  const header = (
      <div className="relative px-5 pb-4 pt-6 text-center" style={{ background: 'linear-gradient(180deg, rgb(var(--accent-500) / 0.18), transparent)' }}>
        <div className="flex justify-center">
          <Avatar user={{ username: bot.name, avatar: bot.avatar, rating: bot.elo }} size={92} />
        </div>
        <h2 className="mt-3 text-xl font-extrabold text-slate-100">
          {bot.name} <span className="text-base">{flag(bot.country)}</span>
        </h2>
        <div className="fa-num mt-1 text-sm font-semibold text-slate-400">≈ {bot.elo} Elo · {s.styles[bot.style]}</div>
        <div className="mt-2 flex flex-wrap justify-center gap-1.5">
          {tags.map((tg) => (
            <span key={tg} className="rounded-full bg-white/[0.07] px-2.5 py-0.5 text-[11px] font-semibold text-slate-300 ring-1 ring-white/10">
              {tg}
            </span>
          ))}
        </div>
      </div>
  );
  const greet = (
        <div dir="auto" className="rounded-xl rounded-ss-sm bg-white/[0.05] px-3 py-2 text-sm italic text-slate-200 ring-1 ring-white/10">
          “{bot.lines.greet[lang] || bot.lines.greet.en}”
        </div>
  );
  const bio = (
        <p dir="auto" className="text-sm leading-6 text-slate-300">{bot.bio[lang] || bot.bio.en}</p>
  );
  const info = (
    <>
        {openings.length > 0 && (
          <div>
            <div className="panel-label">{s.repertoire}</div>
            <div className="flex flex-wrap gap-1.5" dir="ltr">
              {openings.map((o) => (
                <span key={o} className="rounded-md bg-amber-400/10 px-2 py-0.5 text-[11px] font-semibold text-amber-300">
                  {o}
                </span>
              ))}
            </div>
          </div>
        )}

        <div>
          <div className="mb-3 rounded-xl bg-white/[0.04] p-3 ring-1 ring-white/10">
            <div className="flex items-center justify-between">
              <span className="panel-label mb-0">{s.starsEarned}</span>
              <Stars n={r.stars || 0} size={18} label={fmt(s.starsOf, { n: r.stars || 0, max: MAX_STARS })} />
            </div>
            <ul className="mt-2 space-y-1">
              {[1, 2, 3].map((k) => (
                <li key={k} className={`flex items-start gap-2 text-[11.5px] leading-5 ${(r.stars || 0) >= k ? 'text-slate-200' : 'text-slate-500'}`}>
                  <span className="shrink-0 pt-0.5">
                    <Stars n={k} max={k} size={10} />
                  </span>
                  {s.starRule[k]}
                </li>
              ))}
            </ul>
          </div>
          <div className="panel-label">{s.record}</div>
          {games ? (
            <div className="flex items-center gap-3 text-sm">
              <RecordChip n={r.w} label="W" color="#0aac23" />
              <RecordChip n={r.d} label="D" color="#8b93a7" />
              <RecordChip n={r.l} label="L" color="#dc3c3d" />
            </div>
          ) : (
            <p className="text-xs text-slate-500">{s.notPlayed}</p>
          )}
        </div>
    </>
  );
  const playAs = (
        <div>
          <div className="panel-label">{s.playAs}</div>
          <div className="grid grid-cols-3 gap-1 rounded-xl bg-black/20 p-1 ring-1 ring-white/5">
            {[
              ['w', s.white, '♔'],
              ['r', s.random, '🎲'],
              ['b', s.black, '♚'],
            ].map(([c, label, g]) => (
              <button
                key={c}
                onClick={() => setColour(c)}
                className={`flex items-center justify-center gap-1 rounded-lg py-2 text-xs font-bold transition ${
                  colour === c ? 'bg-indigo-500 text-snow' : 'text-slate-300 hover:bg-white/5'
                }`}
              >
                <span>{g}</span>
                {label}
              </button>
            ))}
          </div>
        </div>
  );
  const coachSwitch = (
        <label className="flex cursor-pointer items-center justify-between gap-3 text-sm text-slate-300">
          {s.coach}
          <button
            type="button"
            role="switch"
            aria-checked={mode !== 'silent'}
            onClick={() => setMode(mode === 'silent' ? 'coached' : 'silent')}
            className={`relative h-6 w-11 shrink-0 rounded-full transition ${mode !== 'silent' ? 'bg-indigo-500' : 'bg-white/15'}`}
          >
            <span className={`absolute top-0.5 h-5 w-5 rounded-full bg-[#fff] shadow transition-all ${mode !== 'silent' ? 'start-[22px]' : 'start-0.5'}`} />
          </button>
        </label>
  );
  const playBtn = (
        <button onClick={start} className="btn-brand w-full py-3 text-base">
          ▶ {fmt(s.play, { name: bot.name })}
        </button>
  );

  // Phones: a bottom sheet. Who the bot is at the top, its details scroll, and
  // the colour, coach switch and Play button stay pinned at the bottom.
  if (sheet) {
    return createPortal(
      <div className="fixed inset-0 z-[60] flex flex-col justify-end bg-black/60 backdrop-blur-[2px]" onClick={onClose}>
        <div className="sheet-up flex max-h-[88svh] flex-col rounded-t-3xl bg-ink-800 shadow-card ring-1 ring-white/10" onClick={(e) => e.stopPropagation()}>
          <div className="mx-auto mt-2 h-1 w-10 shrink-0 rounded-full bg-white/20" />
          <div className="flex shrink-0 items-center gap-3 px-4 pb-2 pt-3">
            <Avatar user={{ username: bot.name, avatar: bot.avatar, rating: bot.elo }} size={52} />
            <div className="min-w-0 flex-1 leading-tight">
              <div className="truncate text-lg font-extrabold text-slate-100">
                {bot.name} <span className="text-sm">{flag(bot.country)}</span>
              </div>
              <div className="fa-num mt-0.5 text-xs font-semibold text-slate-400">≈ {bot.elo} Elo · {s.styles[bot.style]}</div>
              <div className="mt-1">
                <Stars n={r.stars || 0} size={13} label={fmt(s.starsOf, { n: r.stars || 0, max: MAX_STARS })} />
              </div>
            </div>
            <button onClick={onClose} aria-label="✕" className="flex h-9 w-9 shrink-0 items-center justify-center self-start rounded-full text-slate-400 active:bg-white/10">
              <svg width="14" height="14" viewBox="0 0 14 14" aria-hidden="true">
                <path d="M2 2l10 10M12 2L2 12" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
              </svg>
            </button>
          </div>
          <div className="thin-scroll flex min-h-0 flex-col gap-4 overflow-y-auto overscroll-contain px-4 pb-3">
  <div dir="auto" className="rounded-xl rounded-ss-sm bg-white/[0.05] px-3 py-2 text-sm italic text-slate-200 ring-1 ring-white/10">
            “{bot.lines.greet[lang] || bot.lines.greet.en}”
          </div>
            {bio}
            {info}
          </div>
          <div className="flex shrink-0 flex-col gap-3 border-t border-white/5 p-4 pb-[calc(16px+env(safe-area-inset-bottom))]">
            {playAs}
            {coachSwitch}
            {playBtn}
          </div>
        </div>
      </div>,
      document.body
    );
  }

  return (
    <aside className="panel pop-in sticky top-4 flex flex-col gap-4 overflow-hidden p-0">
      {header}
      <div className="flex flex-col gap-4 px-5 pb-5">
        {bio}
        {greet}
        {info}
        {playAs}
        {coachSwitch}
        {playBtn}
      </div>
    </aside>
  );
}

function RecordChip({ n, label, color }) {
  return (
    <span className="fa-num flex items-center gap-1.5 font-bold text-slate-200">
      <span className="h-2.5 w-2.5 rounded-sm" style={{ background: color }} />
      {n} <span className="text-xs font-semibold text-slate-500">{label}</span>
    </span>
  );
}

// Gold stars earned (filled) out of max (outlined).
function Stars({ n, max = MAX_STARS, size = 12, label }) {
  return (
    <span className="inline-flex items-center gap-[2px]" role={label ? 'img' : undefined} aria-label={label} aria-hidden={label ? undefined : true}>
      {Array.from({ length: max }, (_, i) => (
        <svg key={i} width={size} height={size} viewBox="0 0 24 24" aria-hidden="true">
          <path
            d="M12 2.8l2.8 5.9 6.4.8-4.7 4.4 1.2 6.4L12 17.2l-5.7 3.1 1.2-6.4-4.7-4.4 6.4-.8z"
            fill={i < n ? '#f5b301' : 'none'}
            stroke={i < n ? '#d99a00' : 'rgb(var(--slate-500))'}
            strokeWidth="1.6"
            strokeLinejoin="round"
          />
        </svg>
      ))}
    </span>
  );
}

// Header summary: total stars and bots beaten.
function StarsTotal({ stars, max, beaten, total, s }) {
  const pct = max ? (stars / max) * 100 : 0;
  return (
    <div className="min-w-[240px]">
      <div className="flex items-baseline justify-between gap-3">
        <span className="fa-num text-lg font-extrabold text-slate-100">
          ⭐ {stars} <span className="text-sm font-semibold text-slate-500">/ {max}</span>
        </span>
        <span className="fa-num text-xs font-semibold text-slate-400">{fmt(s.progress, { n: beaten, total })}</span>
      </div>
      <div className="mt-1.5 h-2 overflow-hidden rounded-full" style={{ background: 'rgb(var(--c-white) / 0.1)' }}>
        <div className="h-full rounded-full" style={{ width: `${pct}%`, background: 'linear-gradient(90deg, #f5b301, #ffd166)' }} />
      </div>
    </div>
  );
}
