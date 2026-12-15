import { useStrings, fmt } from '../lib/strings.js';
import { useI18n } from '../lib/useI18n.js';
import { CLASSICS_STRINGS } from '../classics/strings.js';
import { useClassics } from '../classics/classicsData.js';
import ClassicsIndex from '../classics/ClassicsIndex.jsx';
import PlayerPage from '../classics/PlayerPage.jsx';
import GamePage from '../classics/GamePage.jsx';

// Famous games:
//   #/classics                 players, filters, must-see games
//   #/classics/<player>        one player's games
//   #/classics/game/<id>       replay + Stockfish + Master Kian's cached explanation
export default function Classics({ a, b }) {
  const s = useStrings(CLASSICS_STRINGS);
  const { lang, t } = useI18n();

  if (a === 'game' && b) return <GamePage id={b} s={s} lang={lang} fmt={fmt} t={t} />;
  return <ClassicsList a={a} s={s} lang={lang} />;
}

function ClassicsList({ a, s, lang }) {
  const { data, error } = useClassics();
  if (error) return <div className="panel p-8 text-center text-slate-400">{s.failed}</div>;
  if (!data) return <div className="panel h-64 animate-pulse" />;
  if (a) return <PlayerPage data={data} id={a} s={s} lang={lang} fmt={fmt} />;
  return <ClassicsIndex data={data} s={s} lang={lang} fmt={fmt} />;
}
