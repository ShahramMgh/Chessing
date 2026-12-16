import { useGameStore } from '../store/gameStore.js';
import { useI18n } from '../lib/useI18n.js';
import { getCourse } from '../analysis/openings.js';
import { BidiContent, dirOf } from './ui/AiText.jsx';

// The learner's record with the professor: games played, openings studied (and
// how far into each book line they got), and the homework from the last review.
export default function ProgressPanel() {
  const progress = useGameStore((s) => s.progress);
  const { t } = useI18n();

  const lessons = Object.entries(progress.lessons || {})
    .map(([id, l]) => ({ ...l, course: getCourse(id) }))
    .filter((l) => l.course);

  return (
    <div className="panel flex flex-col gap-3 p-4">
      <div className="panel-label mb-0">{t.progressTitle}</div>
      <p className="fa-num text-xs text-slate-300">
        {t.record
          .replace('{g}', progress.games)
          .replace('{w}', progress.wins)
          .replace('{d}', progress.draws)
          .replace('{l}', progress.losses)}
      </p>

      <div>
        <div className="mb-1.5 text-[11px] font-bold text-slate-400">{t.lessonsStudied}</div>
        {lessons.length === 0 ? (
          <p className="text-[11px] text-slate-500">{t.noLessonsYet}</p>
        ) : (
          <ul className="flex flex-col gap-2">
            {lessons.map((l) => (
              <li key={l.course.id}>
                <div className="flex justify-between text-[11px] text-slate-300" dir="ltr">
                  <span className="truncate">{l.course.name}</span>
                  <span className="font-mono text-slate-500">
                    {l.best}/{l.total}
                  </span>
                </div>
                <div className="mt-1 h-1 overflow-hidden rounded-full bg-white/10" dir="ltr">
                  <div
                    className="h-full rounded-full bg-amber-400"
                    style={{ width: `${Math.round((l.best / (l.total || 1)) * 100)}%` }}
                  />
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>

      {progress.homework?.text && (
        <div className="rounded-xl bg-indigo-500/10 p-2.5 ring-1 ring-indigo-400/20">
          <div className="mb-1 text-[11px] font-bold text-indigo-200">📝 {t.homework}</div>
          <p dir={dirOf(progress.homework.text)} className="ai-text text-xs leading-5 text-slate-300"><BidiContent text={progress.homework.text} /></p>
        </div>
      )}
    </div>
  );
}
