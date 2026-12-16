import { useEffect, useMemo, useState } from 'react';
import { Chess } from 'chess.js';
import { COURSES, FAMILIES, getCourse } from '../analysis/openings.js';
import { OPENING_STRINGS } from '../openings/strings.js';
import { loadContent } from '../openings/content/index.js';
import { loadOpenings, markStudied, mastery, isDue, isMastered, daysUntil } from '../openings/progress.js';
import MiniBoard, { fenAfter } from '../openings/MiniBoard.jsx';
import Drill from '../openings/Drill.jsx';
import ProgressRing from '../learn/ProgressRing.jsx';
import ChessBoardView from '../components/ui/ChessBoardView.jsx';
import Avatar from '../components/ui/Avatar.jsx';
import { BOTS } from '../bots/roster.js';
import { useStrings, fmt } from '../lib/strings.js';
import { useI18n } from '../lib/useI18n.js';
import { navigate } from '../lib/router.js';
import { useGameStore } from '../store/gameStore.js';
import { useAuthStore } from '../store/authStore.js';
import { BidiContent, dirOf } from '../components/ui/AiText.jsx';
import { useMoveSounds } from '../lib/useMoveSounds.js';
import { useClassics } from '../classics/classicsData.js';
import { GameRow } from '../classics/parts.jsx';
import { CLASSICS_STRINGS } from '../classics/strings.js';

// Openings: #/openings (index), #/openings/<id> (study), #/openings/<id>/drill.
export default function Openings({ id, mode }) {
  const course = id ? getCourse(id) : null;
  if (course) return <OpeningPage key={course.id} course={course} mode={mode} />;
  return <OpeningsIndex />;
}

const LEVEL_ORDER = { beginner: 0, intermediate: 1, advanced: 2 };
const LEVEL_TONE = { beginner: 'bg-emerald-500/15 text-emerald-300', intermediate: 'bg-amber-500/15 text-amber-300', advanced: 'bg-rose-500/15 text-rose-300' };

// ---------------------------------------------------------------------------
// Index
// ---------------------------------------------------------------------------
function OpeningsIndex() {
  const s = useStrings(OPENING_STRINGS);
  const [q, setQ] = useState('');
  const [side, setSide] = useState('all');
  const [level, setLevel] = useState('all');
  const [family, setFamily] = useState('all');
  const records = useMemo(loadOpenings, []);

  const list = useMemo(() => {
    const needle = q.trim().toLowerCase();
    return COURSES.filter(
      (c) =>
        (side === 'all' || c.side === side) &&
        (level === 'all' || c.level === level) &&
        (family === 'all' || c.family === family) &&
        (!needle || c.name.toLowerCase().includes(needle) || c.eco.toLowerCase().includes(needle) || c.moves.toLowerCase().startsWith(needle))
    ).sort((a, b) => FAMILIES.indexOf(a.family) - FAMILIES.indexOf(b.family) || LEVEL_ORDER[a.level] - LEVEL_ORDER[b.level]);
  }, [q, side, level, family]);

  const mine = COURSES.filter((c) => records[c.id]).sort((a, b) => Number(isDue(records[b.id])) - Number(isDue(records[a.id])));
  const dueN = mine.filter((c) => isDue(records[c.id])).length;

  return (
    <div className="flex flex-col gap-5">
      <div>
        <h1 className="text-2xl font-extrabold text-slate-100">📖 {s.title}</h1>
        <p className="mt-1 max-w-2xl text-sm text-slate-400">{fmt(s.subtitle, { n: COURSES.length })}</p>
      </div>

      {/* My repertoire */}
      <section className="panel p-4">
        <div className="mb-3 flex items-center justify-between gap-3">
          <h2 className="text-sm font-extrabold uppercase tracking-wider text-slate-300">{s.repertoire}</h2>
          {dueN > 0 && <span className="rounded-full bg-amber-400/15 px-2.5 py-0.5 text-xs font-bold text-amber-300">{fmt(s.dueCount, { n: dueN })}</span>}
        </div>
        {mine.length === 0 ? (
          <p className="text-sm text-slate-500">{s.repertoireEmpty}</p>
        ) : (
          <div className="-mx-1 flex gap-3 overflow-x-auto px-1 pb-1">
            {mine.map((c) => {
              const r = records[c.id];
              return (
                <button
                  key={c.id}
                  onClick={() => navigate(`/openings/${c.id}${isDue(r) ? '/drill' : ''}`)}
                  className="lift flex min-w-[220px] items-center gap-3 rounded-xl bg-white/[0.04] p-2.5 text-start ring-1 ring-white/10 hover:bg-white/[0.07]"
                >
                  <ProgressRing value={mastery(r)} size={40}>
                    {Math.round(mastery(r) * 100)}
                  </ProgressRing>
                  <div className="min-w-0 leading-tight">
                    <div className="truncate text-sm font-bold text-slate-100">{c.name}</div>
                    <div className={`mt-0.5 text-[11px] font-semibold ${isDue(r) ? 'text-amber-300' : isMastered(r) ? 'text-emerald-300' : 'text-slate-500'}`}>
                      {isDue(r) ? `⏰ ${s.due}` : isMastered(r) ? `★ ${s.mastered}` : r.drills ? fmt(s.inDays, { n: daysUntil(r) }) : s.notStarted}
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
        )}
      </section>

      {/* Filters */}
      <div className="flex flex-col gap-3">
        <input
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder={s.search}
          className="w-full rounded-xl border border-white/10 bg-ink-900 px-4 py-2.5 text-sm text-slate-100 placeholder:text-slate-500 focus:border-indigo-400/60 focus:outline-none focus:ring-2 focus:ring-indigo-500/30 sm:max-w-md"
        />
        <div className="flex flex-wrap items-center gap-2">
          <Segmented
            value={side}
            onChange={setSide}
            options={[
              ['all', s.all],
              ['w', `♔ ${s.white}`],
              ['b', `♚ ${s.black}`],
            ]}
          />
          <Segmented value={level} onChange={setLevel} options={[['all', s.all], ...Object.entries(s.levels)]} />
        </div>
        <div className="flex flex-wrap gap-1.5">
          {[['all', s.all, ''], ...FAMILIES.map((f) => [f, s.families[f], s.familyHints[f]])].map(([k, label, hint]) => (
            <button
              key={k}
              onClick={() => setFamily(k)}
              className={`rounded-full px-3 py-1 text-xs font-semibold ring-1 transition ${
                family === k ? 'bg-indigo-500 text-snow ring-indigo-400' : 'bg-white/[0.03] text-slate-300 ring-white/10 hover:bg-white/[0.07]'
              }`}
            >
              {label}
              {hint && <span className={`ms-2 font-mono text-[10px] ${family === k ? 'opacity-80' : 'text-slate-500'}`} dir="ltr">{hint}</span>}
            </button>
          ))}
        </div>
      </div>

      {list.length === 0 ? (
        <p className="panel p-6 text-center text-sm text-slate-400">{s.noResults}</p>
      ) : (
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5">
          {list.map((c) => (
            <OpeningCard key={c.id} course={c} record={records[c.id]} s={s} />
          ))}
        </div>
      )}
    </div>
  );
}

function OpeningCard({ course, record, s }) {
  const fen = useMemo(() => fenAfter(course.moves, Math.min(10, course.moves.split(' ').length)), [course]);
  return (
    <button
      onClick={() => navigate(`/openings/${course.id}`)}
      className="panel lift group flex flex-col gap-2.5 p-3 text-start transition hover:ring-1 hover:ring-indigo-400/40"
    >
      <div className="relative">
        <MiniBoard fen={fen} orientation={course.side === 'w' ? 'white' : 'black'} />
        {record && (
          <span className="absolute -bottom-2 end-2 rounded-full bg-ink-900 p-0.5 shadow">
            <ProgressRing value={mastery(record)} size={30} stroke={3}>
              {isMastered(record) ? '★' : ''}
            </ProgressRing>
          </span>
        )}
      </div>
      <div className="min-w-0">
        <div className="line-clamp-2 text-sm font-bold leading-5 text-slate-100">{course.name}</div>
        <div className="mt-1.5 flex flex-wrap items-center gap-1.5 text-[10.5px] font-semibold">
          <span className="rounded bg-white/[0.07] px-1.5 py-0.5 font-mono text-slate-400">{course.eco}</span>
          <span className={`rounded px-1.5 py-0.5 ${course.side === 'w' ? 'bg-[#f1f5f9] text-[#0f172a]' : 'bg-[#0b1020] text-[#f1f5f9] ring-1 ring-white/15'}`}>
            {course.side === 'w' ? s.white : s.black}
          </span>
          <span className={`rounded px-1.5 py-0.5 ${LEVEL_TONE[course.level]}`}>{s.levels[course.level]}</span>
        </div>
      </div>
    </button>
  );
}

function Segmented({ value, onChange, options }) {
  return (
    <div className="inline-flex gap-1 rounded-xl bg-black/20 p-1 ring-1 ring-white/5">
      {options.map(([k, label]) => (
        <button
          key={k}
          onClick={() => onChange(k)}
          className={`rounded-lg px-3 py-1.5 text-xs font-bold transition ${value === k ? 'bg-indigo-500 text-snow' : 'text-slate-300 hover:bg-white/5'}`}
        >
          {label}
        </button>
      ))}
    </div>
  );
}

// ---------------------------------------------------------------------------
// Opening page: study and drill
// ---------------------------------------------------------------------------
function OpeningPage({ course, mode }) {
  const s = useStrings(OPENING_STRINGS);
  const { lang } = useI18n();
  const [content, setContent] = useState(null);

  useEffect(() => {
    let alive = true;
    loadContent(course.id).then((c) => alive && setContent(c));
    return () => {
      alive = false;
    };
  }, [course.id]);

  const lines = useMemo(
    () => [{ name: s.mainLine, moves: course.moves }, ...(content?.variations || []).map((v) => ({ name: v.name, moves: v.moves }))],
    [content, course, s.mainLine]
  );

  return (
    <div className="flex flex-col gap-4">
      <button onClick={() => navigate('/openings')} className="self-start text-xs font-semibold text-slate-500 hover:text-slate-300">
        ← {s.back}
      </button>
      <Header course={course} s={s} />
      {!content ? (
        <div className="panel h-72 animate-pulse" />
      ) : mode === 'drill' ? (
        <Drill course={course} lines={lines} s={s} onExit={() => navigate(`/openings/${course.id}`)} />
      ) : (
        <Study course={course} content={content} lines={lines} s={s} lang={lang} />
      )}
    </div>
  );
}

function Header({ course, s }) {
  const record = loadOpenings()[course.id];
  return (
    <div className="flex flex-wrap items-center justify-between gap-4">
      <div className="min-w-0">
        <h1 className="text-2xl font-extrabold text-slate-100">{course.name}</h1>
        <div className="mt-1.5 flex flex-wrap items-center gap-2 text-xs font-semibold">
          <span className="rounded bg-white/[0.07] px-2 py-0.5 font-mono text-slate-300">{course.eco}</span>
          <span className="text-slate-400">{course.side === 'w' ? s.forWhite : s.forBlack}</span>
          <span className={`rounded px-2 py-0.5 ${LEVEL_TONE[course.level]}`}>{s.levels[course.level]}</span>
          <span className="text-slate-500">{s.families[course.family]}</span>
        </div>
      </div>
      <div className="flex items-center gap-3">
        <ProgressRing value={mastery(record)} size={48}>
          {Math.round(mastery(record) * 100)}%
        </ProgressRing>
        <div className="text-xs leading-5">
          <div className="font-bold text-slate-200">{s.progress}</div>
          <div className="fa-num text-slate-500">{record ? fmt(s.drills, { n: record.drills, p: record.perfect }) : s.notStarted}</div>
        </div>
      </div>
    </div>
  );
}

function Study({ course, content, lines, s, lang }) {
  const t = content.text[lang] || content.text.en;
  const [active, setActive] = useState({ kind: 'line', index: 0 });
  const [ply, setPly] = useState(0);
  const [tab, setTab] = useState('ideas');

  const current =
    active.kind === 'trap'
      ? { name: content.traps[active.index].name, moves: content.traps[active.index].moves }
      : lines[active.index];
  const moves = useMemo(() => current.moves.split(' '), [current]);

  // Positions and move squares along the line.
  const steps = useMemo(() => {
    const g = new Chess();
    const out = [{ fen: g.fen(), move: null }];
    for (const san of moves) {
      const m = g.move(san);
      out.push({ fen: g.fen(), move: m });
    }
    return out;
  }, [moves]);

  useEffect(() => setPly(active.kind === 'trap' ? moves.length : 0), [active, moves.length]);
  useMoveSounds(moves, ply);

  // Reaching the end of the main line counts as studying it.
  useEffect(() => {
    if (active.kind === 'line' && active.index === 0 && ply === moves.length) markStudied(course.id);
  }, [ply, active, moves.length, course.id]);

  // Arrow keys step through the line.
  useEffect(() => {
    const on = (e) => {
      if (e.target.tagName === 'INPUT') return;
      if (e.key === 'ArrowRight') setPly((p) => Math.min(moves.length, p + 1));
      if (e.key === 'ArrowLeft') setPly((p) => Math.max(0, p - 1));
      if (e.key === 'Home') setPly(0);
      if (e.key === 'End') setPly(moves.length);
    };
    window.addEventListener('keydown', on);
    return () => window.removeEventListener('keydown', on);
  }, [moves.length]);

  const next = steps[ply + 1]?.move;
  const cur = steps[ply];
  const arrows = next ? [[next.from, next.to, 'rgba(245,158,11,0.85)']] : [];

  return (
    <div className="grid grid-cols-1 items-start gap-5 lg:grid-cols-[minmax(0,1fr)_400px]">
      {/* Board + line */}
      <div className="flex flex-col gap-3">
        <div className="mx-auto w-full" style={{ maxWidth: 'min(100%, calc(100vh - 220px))' }}>
          <ChessBoardView
            fen={cur.fen}
            orientation={course.side === 'w' ? 'white' : 'black'}
            lastMove={cur.move ? { from: cur.move.from, to: cur.move.to } : null}
            arrows={arrows}
          />
          <div className="mt-3 flex items-center justify-center gap-1.5" dir="ltr">
            {[
              ['⏮', () => setPly(0), s.first],
              ['◀', () => setPly((p) => Math.max(0, p - 1)), s.prev],
              ['▶', () => setPly((p) => Math.min(moves.length, p + 1)), s.next],
              ['⏭', () => setPly(moves.length), s.last],
            ].map(([g, fn, label]) => (
              <button key={label} onClick={fn} title={label} aria-label={label} className="btn-ghost px-4 py-2 text-base">
                {g}
              </button>
            ))}
          </div>
        </div>

        <div className="panel p-4">
          <div className="mb-2 flex flex-wrap gap-1.5">
            {lines.map((l, i) => (
              <button
                key={l.name}
                onClick={() => setActive({ kind: 'line', index: i })}
                className={`rounded-lg px-2.5 py-1 text-xs font-semibold transition ${
                  active.kind === 'line' && active.index === i ? 'bg-indigo-500 text-snow' : 'bg-white/[0.05] text-slate-300 ring-1 ring-white/10 hover:bg-white/10'
                }`}
              >
                {i === 0 ? '★ ' : ''}
                {l.name}
              </button>
            ))}
          </div>
          {active.kind === 'trap' && (
            <div className="mb-2 text-xs font-bold text-amber-300">
              ⚠ {s.trapLine}: {current.name}
            </div>
          )}
          <MoveList moves={moves} ply={ply} onPick={setPly} />
        </div>
      </div>

      {/* Teaching + actions */}
      <div className="flex flex-col gap-4">
        <div className="panel p-5">
          <p className="text-[15px] leading-7 text-slate-200" dir={dirOf(t.summary)}>
            <BidiContent text={t.summary} />
          </p>
        </div>

        <Actions course={course} s={s} />

        <FamousGames course={course} s={s} lang={lang} />

        <div className="panel overflow-hidden">
          <div className="flex border-b border-white/10">
            {Object.entries(s.tabs).map(([k, label]) => (
              <button
                key={k}
                onClick={() => setTab(k)}
                className={`flex-1 px-2 py-2.5 text-xs font-bold transition ${tab === k ? 'border-b-2 border-indigo-400 text-slate-100' : 'text-slate-400 hover:text-slate-200'}`}
              >
                {label}
              </button>
            ))}
          </div>
          <div className="p-5" dir="auto">
            {tab === 'ideas' && (
              <div className="flex flex-col gap-4">
                {[course.side, course.side === 'w' ? 'b' : 'w'].map((side) => (
                  <div key={side}>
                    <div className="mb-1.5 flex items-center gap-2 text-xs font-extrabold uppercase tracking-wider text-slate-400">
                      <span className={`inline-block h-3 w-3 rounded-sm ${side === 'w' ? 'bg-[#f1f5f9] ring-1 ring-black/20' : 'bg-[#0b1020] ring-1 ring-white/30'}`} />
                      {fmt(s.ideasFor, { side: side === 'w' ? s.white : s.black })}
                    </div>
                    <Bullets items={t.ideas[side]} />
                  </div>
                ))}
              </div>
            )}
            {tab === 'plans' && <Bullets items={t.plans} numbered />}
            {tab === 'structure' && (
              <p className="text-sm leading-7 text-slate-300" dir={dirOf(t.structure)}>
                <BidiContent text={t.structure} />
              </p>
            )}
            {tab === 'traps' && (
              <div className="flex flex-col gap-3">
                {content.traps.map((tr, i) => (
                  <button
                    key={tr.name}
                    onClick={() => setActive({ kind: 'trap', index: i })}
                    className={`rounded-xl p-3 text-start ring-1 transition ${
                      active.kind === 'trap' && active.index === i ? 'bg-amber-400/10 ring-amber-400/40' : 'bg-white/[0.03] ring-white/10 hover:bg-white/[0.06]'
                    }`}
                  >
                    <div className="text-sm font-bold text-amber-300">⚠ {tr.name}</div>
                    <p className="mt-1 text-sm leading-6 text-slate-300">{tr.text[lang] || tr.text.en}</p>
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>

        <div className="panel border-s-4 border-rose-400/70 p-4" dir="auto">
          <div className="text-xs font-extrabold uppercase tracking-wider text-rose-300">{s.commonMistake}</div>
          <p className="mt-1 text-sm leading-6 text-slate-300" dir={dirOf(t.mistake)}>
            <BidiContent text={t.mistake} />
          </p>
        </div>
      </div>
    </div>
  );
}

function Bullets({ items, numbered }) {
  return (
    <ul className="flex flex-col gap-2">
      {items.map((it, i) => (
        <li key={i} className="flex gap-2.5 text-sm leading-6 text-slate-300">
          <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-indigo-500/15 text-[11px] font-bold text-indigo-300">
            {numbered ? i + 1 : '•'}
          </span>
          <span dir={dirOf(it)} style={{ textAlign: 'start' }}>
            <BidiContent text={it} />
          </span>
        </li>
      ))}
    </ul>
  );
}

function MoveList({ moves, ply, onPick }) {
  const rows = [];
  for (let i = 0; i < moves.length; i += 2) rows.push(i);
  return (
    <div className="flex flex-wrap gap-x-1 gap-y-1 font-mono text-[13px]" dir="ltr">
      {rows.map((i) => (
        <span key={i} className="flex items-center">
          <span className="me-1 text-slate-500">{i / 2 + 1}.</span>
          {[i, i + 1].map(
            (j) =>
              moves[j] && (
                <button
                  key={j}
                  onClick={() => onPick(j + 1)}
                  className={`rounded px-1.5 py-0.5 transition ${ply === j + 1 ? 'bg-indigo-500 text-snow' : 'text-slate-200 hover:bg-white/10'}`}
                >
                  {moves[j]}
                </button>
              )
          )}
        </span>
      ))}
    </div>
  );
}

// Practise with the professor, drill, or play the opening against a bot that knows it.
function Actions({ course, s }) {
  const newGame = useGameStore((st) => st.newGame);
  const rating = useAuthStore((st) => st.user?.rating) ?? 1200;
  const line = course.moves.split(' ');

  // A bot whose repertoire follows this opening (agrees with its first plies).
  const bot = useMemo(() => {
    const fits = BOTS.filter((b) =>
      (b.book || []).some((l) => {
        const seq = l.split(' ');
        const n = Math.min(seq.length, line.length, 8);
        return n >= 4 && seq.slice(0, n).every((m, i) => m === line[i]);
      })
    );
    return fits.sort((a, b) => Math.abs(a.elo - rating) - Math.abs(b.elo - rating))[0] || null;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [course.id, rating]);

  const sideName = course.side === 'w' ? s.white : s.black;
  const practice = () => {
    navigate('/train');
    newGame({ lessonId: course.id, playerColor: course.side, botId: null });
  };
  const vsBot = () => {
    navigate('/train');
    if (bot) newGame({ botId: bot.id, playerColor: course.side, lessonId: null });
    else newGame({ playerColor: course.side, botId: null, lessonId: null });
  };

  return (
    <div className="panel flex flex-col gap-2.5 p-4">
      <div className="text-xs font-semibold text-slate-400">{fmt(s.youPlay, { side: sideName })}</div>
      <ActionButton icon="🎓" title={s.practice} hint={s.practiceHint} onClick={practice} primary />
      <ActionButton icon="🧠" title={s.drill} hint={s.drillHint} onClick={() => navigate(`/openings/${course.id}/drill`)} />
      {bot ? (
        <ActionButton
          icon={<Avatar user={{ username: bot.name, avatar: bot.avatar, rating: bot.elo }} size={26} ring={false} />}
          title={fmt(s.playBot, { name: bot.name })}
          hint={fmt(s.playBotHint, { name: bot.name, elo: bot.elo })}
          onClick={vsBot}
        />
      ) : (
        <ActionButton icon="🤖" title={s.playEngine} hint="" onClick={vsBot} />
      )}
    </div>
  );
}

function ActionButton({ icon, title, hint, onClick, primary }) {
  return (
    <button
      onClick={onClick}
      className={`flex items-center gap-3 rounded-xl p-3 text-start ring-1 transition ${
        primary ? 'bg-indigo-500/15 ring-indigo-400/40 hover:bg-indigo-500/20' : 'bg-white/[0.03] ring-white/10 hover:bg-white/[0.07]'
      }`}
    >
      <span className="flex h-8 w-8 shrink-0 items-center justify-center text-xl">{icon}</span>
      <span className="min-w-0">
        <span className="block text-sm font-bold text-slate-100">{title}</span>
        {hint && <span className="block text-xs leading-5 text-slate-400">{hint}</span>}
      </span>
    </button>
  );
}

// Real games played in this opening, from the famous-games collection: first
// the games that follow this course's line, then games of the same family.
function FamousGames({ course, s, lang }) {
  const { data } = useClassics();
  const cs = useStrings(CLASSICS_STRINGS);
  const { exact, family } = useMemo(() => {
    const games = data?.games || [];
    const fam = course.name.split(/[:(]/)[0].trim().toLowerCase();
    const exact = games.filter((g) => g.opening?.course === course.id);
    const family = games.filter(
      (g) => !exact.includes(g) && (g.opening?.name?.toLowerCase().startsWith(fam) || (course.eco && g.eco === course.eco))
    );
    const byYear = (a, b) => (a.year || 0) - (b.year || 0);
    return { exact: exact.sort(byYear).slice(0, 8), family: family.sort(byYear).slice(0, Math.max(0, 6 - Math.min(exact.length, 6))) };
  }, [data, course]);
  if (!data || (!exact.length && !family.length)) return null;
  return (
    <div className="panel p-4">
      <div className="panel-label">🏛️ {s.famousGames}</div>
      <p className="mb-2 text-xs leading-5 text-slate-500">{s.famousGamesHint}</p>
      <div className="flex flex-col">
        {exact.map((g) => (
          <GameRow key={g.id} g={g} s={cs} lang={lang} showPlayer players={data.players} />
        ))}
      </div>
      {family.length > 0 && (
        <>
          <div className="mt-2 px-3 text-[11px] font-bold uppercase tracking-wider text-slate-500">{s.sameFamily}</div>
          <div className="flex flex-col">
            {family.map((g) => (
              <GameRow key={g.id} g={g} s={cs} lang={lang} showPlayer players={data.players} />
            ))}
          </div>
        </>
      )}
      <button onClick={() => navigate('/classics')} className="mt-2 w-full rounded-lg py-1.5 text-xs font-semibold text-indigo-300 hover:bg-white/5">
        {s.allFamous} →
      </button>
    </div>
  );
}
