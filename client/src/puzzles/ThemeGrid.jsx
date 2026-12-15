import { useEffect, useState } from 'react';
import { api } from '../lib/api.js';
import { useStrings, fmt } from '../lib/strings.js';
import { useI18n } from '../lib/useI18n.js';
import { navigate } from '../lib/router.js';
import { PUZZLE_STRINGS, THEME_META, themeText } from './strings.js';

const CATEGORIES = ['motifs', 'mates', 'phases', 'goals'];

// All puzzle themes, grouped, with how many puzzles each has.
export default function ThemeGrid() {
  const t = useStrings(PUZZLE_STRINGS);
  const { lang } = useI18n();
  const [counts, setCounts] = useState(null);

  useEffect(() => {
    api('/api/puzzles/themes')
      .then(({ themes }) => setCounts(Object.fromEntries(themes.map((x) => [x.theme, x.count]))))
      .catch(() => setCounts({}));
  }, []);

  return (
    <div className="flex flex-col gap-8">
      {CATEGORIES.map((cat) => {
        const keys = Object.keys(THEME_META).filter((k) => THEME_META[k].cat === cat && (!counts || counts[k] > 0));
        return (
          <section key={cat}>
            <h2 className="panel-label mb-3 text-xs">{t.categories[cat]}</h2>
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
              {keys.map((k, i) => {
                const [name, desc] = themeText(k, lang);
                return (
                  <button
                    key={k}
                    onClick={() => navigate(`/puzzles/theme/${k}`)}
                    className="panel lift group flex items-start gap-3 p-4 text-start animate-fade-up"
                    style={{ animationDelay: `${Math.min(i, 12) * 25}ms` }}
                  >
                    <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-400/25 to-indigo-600/10 text-2xl ring-1 ring-indigo-300/20 transition group-hover:scale-110">
                      {THEME_META[k].icon}
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block font-bold text-white">{name}</span>
                      <span className="mt-0.5 block text-xs leading-5 text-slate-400">{desc}</span>
                      <span className="fa-num mt-1.5 block text-[11px] font-semibold text-indigo-300/90">
                        {counts ? fmt(t.puzzlesCount, { n: (counts[k] || 0).toLocaleString(lang) }) : '…'}
                      </span>
                    </span>
                  </button>
                );
              })}
            </div>
          </section>
        );
      })}
    </div>
  );
}
