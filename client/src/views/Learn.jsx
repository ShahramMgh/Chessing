import { useEffect, useMemo, useState } from 'react';
import { useI18n } from '../lib/useI18n.js';
import { pick, fmt } from '../lib/strings.js';
import { navigate } from '../lib/router.js';
import { confetti } from '../lib/confetti.js';
import { TRACKS, TRACK_TEXT, LESSONS, ORDER, trackOf } from '../learn/lessons.js';
import { LEARN_STRINGS } from '../learn/strings.js';
import { loadLearn, markSolved, setLast, totalFor, solvedFor, isComplete } from '../learn/progress.js';
import examples from '../learn/examples.json';
import LessonBoard from '../learn/LessonBoard.jsx';
import ProgressRing from '../learn/ProgressRing.jsx';

// Learn: a short tactics course. #/learn = course index, #/learn/<slug> = a lesson.
export default function Learn({ slug }) {
  const { lang } = useI18n();
  const s = pick(LEARN_STRINGS, lang);
  const [progress, setProgress] = useState(loadLearn);

  if (slug && !LESSONS[slug]) {
    return (
      <div className="panel mx-auto max-w-lg p-8 text-center">
        <p className="text-slate-300">{s.notFound}</p>
        <button onClick={() => navigate('/learn')} className="btn-brand mt-4">
          {s.allLessons}
        </button>
      </div>
    );
  }
  return slug ? (
    <Lesson key={slug} slug={slug} s={s} lang={lang} progress={progress} setProgress={setProgress} />
  ) : (
    <CourseIndex s={s} lang={lang} progress={progress} />
  );
}

const lessonText = (slug, lang) => LESSONS[slug].text[lang] || LESSONS[slug].text.en;
const levelTone = {
  beginner: 'bg-emerald-500/10 text-emerald-300 ring-emerald-500/25',
  intermediate: 'bg-sky-500/10 text-sky-300 ring-sky-500/25',
  advanced: 'bg-fuchsia-500/10 text-fuchsia-300 ring-fuchsia-500/25',
};

function LevelTag({ level, s }) {
  return <span className={`rounded-full px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide ring-1 ${levelTone[level]}`}>{s.levels[level]}</span>;
}

// ---------------------------------------------------------------- index
function CourseIndex({ s, lang, progress }) {
  const done = ORDER.filter((x) => isComplete(progress, x)).length;
  const resume = progress.last && LESSONS[progress.last] ? progress.last : ORDER.find((x) => !isComplete(progress, x)) || ORDER[0];
  const resumeText = lessonText(resume, lang);
  const tt = TRACK_TEXT[lang] || TRACK_TEXT.en;
  const [filter, setFilter] = useState('all');
  const shown = filter === 'all' ? TRACKS : TRACKS.filter((t) => t.key === filter);

  return (
    <div className="flex flex-col gap-6">
      {/* Hero */}
      <section className="panel relative overflow-hidden p-6 sm:p-8">
        <div className="pointer-events-none absolute -end-16 -top-24 h-72 w-72 rounded-full bg-indigo-500/20 blur-3xl" />
        <div className="relative flex flex-wrap items-center justify-between gap-6">
          <div className="max-w-xl">
            <div className="panel-label">🎓 {s.title}</div>
            <h1 className="text-3xl font-extrabold tracking-tight text-white sm:text-4xl">{s.title}</h1>
            <p className="mt-2 text-sm leading-6 text-slate-300">{s.subtitle}</p>
          </div>
          <div className="flex items-center gap-4">
            <ProgressRing value={done / ORDER.length} size={84} stroke={7}>
              <span className="fa-num text-base">{Math.round((done / ORDER.length) * 100)}%</span>
            </ProgressRing>
            <div>
              <div className="text-xs font-semibold uppercase tracking-wider text-slate-400">{s.overall}</div>
              <div className="fa-num mt-1 text-sm text-slate-200">{fmt(s.lessonsDone, { n: done, total: ORDER.length })}</div>
            </div>
          </div>
        </div>

        {/* Continue card */}
        <button
          onClick={() => navigate(`/learn/${resume}`)}
          className="lift relative mt-6 flex w-full items-center gap-4 rounded-2xl bg-gradient-to-r from-indigo-500/25 via-indigo-500/10 to-transparent p-4 text-start ring-1 ring-indigo-400/30"
        >
          <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-indigo-500/30 text-2xl">{LESSONS[resume].icon}</span>
          <span className="min-w-0 flex-1">
            <span className="block text-[11px] font-semibold uppercase tracking-wider text-indigo-200">
              {progress.last ? s.continue : s.start}
            </span>
            <span className="block truncate text-base font-bold text-white">{resumeText.title}</span>
            <span className="block truncate text-xs text-slate-400">{progress.last ? resumeText.hook : s.startHint}</span>
          </span>
          <span className="text-xl text-indigo-200 rtl:rotate-180">→</span>
        </button>
      </section>

      {/* Track tabs */}
      <nav className="-mx-1 flex gap-2 overflow-x-auto px-1 pb-1" aria-label={s.allTracks}>
        <TrackTab active={filter === 'all'} onClick={() => setFilter('all')} icon="📚" label={s.allTracks} done={done} total={ORDER.length} />
        {TRACKS.map((t) => (
          <TrackTab
            key={t.key}
            active={filter === t.key}
            onClick={() => setFilter(t.key)}
            icon={t.icon}
            label={tt[t.key].title}
            done={t.lessons.filter((x) => isComplete(progress, x)).length}
            total={t.lessons.length}
          />
        ))}
      </nav>

      {/* Tracks */}
      {shown.map((track) => {
        const tdone = track.lessons.filter((x) => isComplete(progress, x)).length;
        return (
          <section key={track.key} className="panel overflow-hidden">
            <header className={`flex items-center justify-between gap-4 bg-gradient-to-r ${track.gradient} px-5 py-4 sm:px-6`}>
              <div className="flex items-center gap-3">
                <span className="text-2xl" aria-hidden="true">
                  {track.icon}
                </span>
                <div>
                  <h2 className="text-lg font-extrabold text-white">{tt[track.key].title}</h2>
                  <p className="text-xs text-slate-300">{tt[track.key].blurb}</p>
                </div>
              </div>
              <ProgressRing value={tdone / track.lessons.length} size={46} stroke={4}>
                <span className="fa-num">
                  {tdone}/{track.lessons.length}
                </span>
              </ProgressRing>
            </header>
            <div className="grid gap-3 p-4 sm:grid-cols-2 sm:p-5 lg:grid-cols-3">
              {track.lessons.map((x, i) => {
                const L = LESSONS[x];
                const txt = lessonText(x, lang);
                const complete = isComplete(progress, x);
                const solved = solvedFor(progress, x);
                const total = totalFor(x);
                return (
                  <button
                    key={x}
                    onClick={() => navigate(`/learn/${x}`)}
                    className={`lift group flex items-start gap-3 rounded-2xl p-4 text-start ring-1 transition ${
                      complete ? 'bg-emerald-500/[0.07] ring-emerald-400/25' : 'bg-white/[0.03] ring-white/10 hover:bg-white/[0.06]'
                    }`}
                  >
                    <ProgressRing value={total ? solved / total : 0} size={44} stroke={3.5} color={complete ? '#34d399' : undefined}>
                      <span className="text-lg">{complete ? '✓' : L.icon}</span>
                    </ProgressRing>
                    <span className="min-w-0 flex-1">
                      <span className="flex items-center gap-2 text-[11px] text-slate-500">
                        <span className="fa-num">{String(i + 1).padStart(2, '0')}</span>
                        <LevelTag level={L.level} s={s} />
                      </span>
                      <span className="mt-1 block font-bold leading-snug text-white">{txt.title}</span>
                      <span className="mt-0.5 line-clamp-2 block text-xs leading-5 text-slate-400">{txt.hook}</span>
                      <span className="fa-num mt-2 flex items-center gap-3 text-[11px] text-slate-500">
                        <span>⏱ {fmt(s.minutes, { n: L.minutes })}</span>
                        <span>{complete ? `✅ ${s.completed}` : fmt(s.solvedCount, { n: solved, total })}</span>
                      </span>
                    </span>
                  </button>
                );
              })}
            </div>
          </section>
        );
      })}
      <p className="text-center text-[11px] text-slate-500">{s.source}</p>
    </div>
  );
}

function TrackTab({ active, onClick, icon, label, done, total }) {
  return (
    <button
      onClick={onClick}
      aria-pressed={active}
      className={`flex shrink-0 items-center gap-2 rounded-xl px-3 py-2 text-sm font-bold ring-1 transition ${
        active ? 'bg-indigo-500/20 text-slate-100 ring-indigo-400/50' : 'bg-white/[0.03] text-slate-300 ring-white/10 hover:bg-white/[0.06]'
      }`}
    >
      <ProgressRing value={total ? done / total : 0} size={26} stroke={2.5}>
        <span className="text-[11px]">{icon}</span>
      </ProgressRing>
      <span className="whitespace-nowrap">{label}</span>
      <span className="fa-num text-[11px] font-semibold text-slate-500">
        {done}/{total}
      </span>
    </button>
  );
}

// ---------------------------------------------------------------- lesson
function Lesson({ slug, s, lang, progress, setProgress }) {
  const L = LESSONS[slug];
  const txt = lessonText(slug, lang);
  const list = examples[slug] || [];
  const track = trackOf(slug);
  const tt = TRACK_TEXT[lang] || TRACK_TEXT.en;
  const idx = ORDER.indexOf(slug);
  const prev = ORDER[idx - 1];
  const next = ORDER[idx + 1];
  const solvedIds = useMemo(() => new Set(progress.solved[slug] || []), [progress, slug]);
  const firstOpen = Math.max(0, list.findIndex((e) => !solvedIds.has(e.id)));
  const [active, setActive] = useState(firstOpen);
  const ex = list[active];

  useEffect(() => setLast(slug), [slug]);

  const handleSolved = (id) => {
    const wasComplete = isComplete(progress, slug);
    const p = markSolved(slug, id);
    setProgress({ ...p });
    if (!wasComplete && isComplete(p, slug)) setTimeout(() => confetti(), 200);
  };

  const complete = isComplete(progress, slug);

  return (
    <div className="flex flex-col gap-5">
      {/* Breadcrumb */}
      <nav className="flex items-center gap-2 text-xs text-slate-400">
        <button onClick={() => navigate('/learn')} className="hover:text-slate-200">
          🎓 {s.title}
        </button>
        <span aria-hidden="true">/</span>
        <span>{tt[track.key].title}</span>
      </nav>

      <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,460px)]">
        {/* Reading column */}
        <article className="panel p-6 sm:p-8">
          <div className="flex flex-wrap items-center gap-2">
            <LevelTag level={L.level} s={s} />
            <span className="fa-num text-[11px] text-slate-500">⏱ {fmt(s.minutes, { n: L.minutes })}</span>
            {complete && <span className="text-[11px] font-bold text-emerald-300">✅ {s.completed}</span>}
          </div>
          <h1 className="mt-3 flex items-center gap-3 text-3xl font-extrabold tracking-tight text-white">
            <span aria-hidden="true">{L.icon}</span>
            {txt.title}
          </h1>
          <p className="mt-2 text-lg leading-7 text-indigo-200">{txt.hook}</p>

          <div className="mt-6 flex max-w-[65ch] flex-col gap-4 text-[15px] leading-7 text-slate-200">
            {txt.body.map((p, i) => (
              <p key={i}>{p}</p>
            ))}
          </div>

          <div className="mt-6 max-w-[65ch]">
            <div className="panel-label">{s.keyIdeas}</div>
            <ul className="flex flex-col gap-2">
              {txt.keys.map((k, i) => (
                <li key={i} className="flex gap-3 text-sm leading-6 text-slate-200">
                  <span className="fa-num mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-indigo-500/25 text-[11px] font-bold text-indigo-100">
                    {i + 1}
                  </span>
                  {k}
                </li>
              ))}
            </ul>
          </div>

          <div className="mt-6 grid max-w-[65ch] gap-3 sm:grid-cols-2">
            <div className="rounded-2xl bg-gradient-to-br from-indigo-500/15 to-transparent p-4 ring-1 ring-indigo-400/25">
              <div className="text-[11px] font-bold uppercase tracking-wider text-indigo-200">🎓 {s.proTip}</div>
              <p className="mt-2 text-sm leading-6 text-slate-200">{txt.tip}</p>
            </div>
            <div className="rounded-2xl bg-gradient-to-br from-rose-500/12 to-transparent p-4 ring-1 ring-rose-400/25">
              <div className="text-[11px] font-bold uppercase tracking-wider text-rose-200">⚠️ {s.mistake}</div>
              <p className="mt-2 text-sm leading-6 text-slate-200">{txt.mistake}</p>
            </div>
          </div>
        </article>

        {/* Practice column */}
        <aside className="panel p-4 sm:p-5 lg:sticky lg:top-4">
          <div className="mb-3 flex items-center justify-between gap-2">
            <div className="panel-label mb-0">♟ {s.practice}</div>
            <span className="fa-num text-[11px] text-slate-400">{fmt(s.solvedCount, { n: solvedIds.size, total: list.length })}</span>
          </div>
          <div className="mb-3 grid grid-cols-3 gap-1.5 rounded-xl bg-black/25 p-1 ring-1 ring-white/5">
            {list.map((e, i) => (
              <button
                key={e.id}
                onClick={() => setActive(i)}
                className={`fa-num rounded-lg px-2 py-1.5 text-xs font-bold transition ${
                  i === active ? 'bg-gradient-to-b from-indigo-400 to-indigo-500 text-snow' : 'text-slate-300 hover:bg-white/5'
                }`}
              >
                {solvedIds.has(e.id) ? '✓ ' : ''}
                {fmt(s.example, { n: i + 1 })}
              </button>
            ))}
          </div>
          {ex && (
            <>
              <LessonBoard
                key={ex.id}
                example={ex}
                s={s}
                onSolved={handleSolved}
                onNext={active < list.length - 1 ? () => setActive(active + 1) : null}
              />
              <div className="fa-num mt-2 text-end text-[10px] text-slate-500">{fmt(s.rated, { r: ex.rating })}</div>
            </>
          )}
          {complete && <div className="pop-in mt-3 rounded-xl bg-emerald-500/10 p-3 text-center text-sm font-semibold text-emerald-200 ring-1 ring-emerald-400/30">🏆 {s.lessonDone}</div>}
          <button onClick={() => navigate(`/puzzles/theme/${L.theme}`)} className="btn-ghost mt-3 w-full text-xs">
            🧩 {s.practiceTheme}
          </button>
        </aside>
      </div>

      {/* Previous / next */}
      <div className="grid gap-3 sm:grid-cols-2">
        {prev ? (
          <button onClick={() => navigate(`/learn/${prev}`)} className="lift panel flex items-center gap-3 p-4 text-start">
            <span className="text-slate-400 rtl:rotate-180">←</span>
            <span>
              <span className="block text-[11px] uppercase tracking-wider text-slate-500">{s.prev}</span>
              <span className="block font-bold text-white">
                {LESSONS[prev].icon} {lessonText(prev, lang).title}
              </span>
            </span>
          </button>
        ) : (
          <span />
        )}
        {next && (
          <button onClick={() => navigate(`/learn/${next}`)} className="lift panel flex items-center justify-end gap-3 p-4 text-end">
            <span>
              <span className="block text-[11px] uppercase tracking-wider text-slate-500">{s.nextLesson}</span>
              <span className="block font-bold text-white">
                {LESSONS[next].icon} {lessonText(next, lang).title}
              </span>
            </span>
            <span className="text-slate-400 rtl:rotate-180">→</span>
          </button>
        )}
      </div>
    </div>
  );
}
