import { useEffect, useState } from 'react';
import { api } from '../lib/api.js';
import { navigate } from '../lib/router.js';
import { useStrings } from '../lib/strings.js';
import { useAuthStore } from '../store/authStore.js';
import Avatar from '../components/ui/Avatar.jsx';
import TierBadge from '../components/ui/TierBadge.jsx';
import { ResultBar } from '../components/charts/Charts.jsx';

const S = {
  en: {
    title: 'Rankings',
    subtitle: 'The strongest players on ChessMentor. Every rated game and puzzle counts.',
    games: 'Game rating',
    puzzles: 'Puzzle rating',
    player: 'Player',
    rank: 'Rank',
    rating: 'Rating',
    peak: 'Peak',
    played: 'Games',
    record: 'Win / Draw / Loss',
    solved: 'Solved',
    streak: 'Best streak',
    you: 'You',
    empty: 'No ranked players yet: play a rated game to be the first.',
    emptyPuzzles: 'No puzzle ratings yet: solve a rated puzzle to be the first.',
    win: 'Wins',
    draw: 'Draws',
    loss: 'Losses',
  },
  fr: {
    title: 'Classement',
    subtitle: 'Les meilleurs joueurs de ChessMentor. Chaque partie et chaque problème classés comptent.',
    games: 'Classement parties',
    puzzles: 'Classement problèmes',
    player: 'Joueur',
    rank: 'Rang',
    rating: 'Elo',
    peak: 'Record',
    played: 'Parties',
    record: 'Victoires / Nulles / Défaites',
    solved: 'Résolus',
    streak: 'Meilleure série',
    you: 'Toi',
    empty: 'Aucun joueur classé : joue une partie classée pour être le premier.',
    emptyPuzzles: 'Aucun classement problèmes : résous un problème classé pour être le premier.',
    win: 'Victoires',
    draw: 'Nulles',
    loss: 'Défaites',
  },
  fa: {
    title: 'رده‌بندی',
    subtitle: 'قوی‌ترین بازیکنان ChessMentor. هر بازی و معمای رسمی حساب می‌شود.',
    games: 'ریتینگ بازی',
    puzzles: 'ریتینگ معما',
    player: 'بازیکن',
    rank: 'رتبه',
    rating: 'ریتینگ',
    peak: 'بیشترین',
    played: 'بازی‌ها',
    record: 'برد / تساوی / باخت',
    solved: 'حل‌شده',
    streak: 'بهترین زنجیره',
    you: 'تو',
    empty: 'هنوز بازیکن رده‌بندی‌شده‌ای نیست: یک بازی رسمی بازی کن تا اولین باشی.',
    emptyPuzzles: 'هنوز ریتینگ معمایی نیست: یک معمای رسمی حل کن تا اولین باشی.',
    win: 'برد',
    draw: 'تساوی',
    loss: 'باخت',
  },
};

const MEDALS = [
  { color: '#fbbf24', height: 'h-28', label: '1' },
  { color: '#cbd5e1', height: 'h-20', label: '2' },
  { color: '#fb923c', height: 'h-16', label: '3' },
];

export default function Leaderboard() {
  const s = useStrings(S);
  const me = useAuthStore((st) => st.user);
  const [kind, setKind] = useState('game');
  const [players, setPlayers] = useState(null);

  useEffect(() => {
    setPlayers(null);
    api(`/api/leaderboard?kind=${kind}`)
      .then((d) => setPlayers(d.players))
      .catch(() => setPlayers([]));
  }, [kind]);

  const ratingOf = (p) => (kind === 'puzzle' ? p.puzzle_rating : p.rating);
  const podium = (players || []).slice(0, 3);

  return (
    <div className="flex flex-col gap-5">
      <header className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-3xl font-black text-white">🏆 {s.title}</h1>
          <p className="mt-1 text-sm text-slate-400">{s.subtitle}</p>
        </div>
        <div className="flex gap-1 self-start rounded-xl bg-black/25 p-1 ring-1 ring-white/5">
          {[
            ['game', `♟ ${s.games}`],
            ['puzzle', `🧩 ${s.puzzles}`],
          ].map(([k, label]) => (
            <button
              key={k}
              onClick={() => setKind(k)}
              className={`rounded-lg px-4 py-2 text-sm font-bold transition ${kind === k ? 'bg-indigo-500 text-snow' : 'text-slate-400 hover:text-slate-200'}`}
            >
              {label}
            </button>
          ))}
        </div>
      </header>

      {players === null ? (
        <div className="panel h-72 animate-pulse" />
      ) : players.length === 0 ? (
        <div className="panel p-10 text-center text-slate-400">{kind === 'puzzle' ? s.emptyPuzzles : s.empty}</div>
      ) : (
        <>
          {/* Podium: 2 · 1 · 3 */}
          <section className="panel relative overflow-hidden px-4 pb-0 pt-8">
            <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(400px_200px_at_50%_0%,rgba(251,191,36,0.18),transparent_70%)]" aria-hidden="true" />
            <div className="relative mx-auto grid max-w-2xl grid-cols-3 items-end gap-3">
              {[1, 0, 2].map((i) => {
                const p = podium[i];
                if (!p) return <div key={i} />;
                const m = MEDALS[i];
                return (
                  <button key={p.username} onClick={() => navigate(`/profile/${p.username}`)} className="group flex animate-fade-up flex-col items-center gap-2" style={{ animationDelay: `${i * 120}ms` }}>
                    <div className="relative">
                      {i === 0 && <span className="absolute -top-6 left-1/2 -translate-x-1/2 text-2xl animate-float">👑</span>}
                      <Avatar user={p} size={i === 0 ? 84 : 64} />
                    </div>
                    <span className="max-w-full truncate text-sm font-bold text-white group-hover:underline">{p.username}</span>
                    <span className="fa-num text-lg font-black" style={{ color: m.color }}>
                      {ratingOf(p)}
                    </span>
                    <div className={`flex w-full ${m.height} items-start justify-center rounded-t-xl pt-2 text-2xl font-black`} style={{ background: `linear-gradient(180deg, ${m.color}40, ${m.color}08)`, color: m.color }}>
                      {m.label}
                    </div>
                  </button>
                );
              })}
            </div>
          </section>

          <section className="panel p-2 sm:p-4">
            <div className="thin-scroll overflow-x-auto">
              <table className="w-full min-w-[620px] text-sm">
                <thead>
                  <tr className="text-[11px] uppercase tracking-wider text-slate-500">
                    <th className="p-2 text-start font-semibold">{s.rank}</th>
                    <th className="p-2 text-start font-semibold">{s.player}</th>
                    <th className="p-2 font-semibold">{s.rating}</th>
                    {kind === 'game' ? (
                      <>
                        <th className="p-2 font-semibold">{s.peak}</th>
                        <th className="p-2 font-semibold">{s.played}</th>
                        <th className="w-44 p-2 font-semibold">{s.record}</th>
                      </>
                    ) : (
                      <>
                        <th className="p-2 font-semibold">{s.peak}</th>
                        <th className="p-2 font-semibold">{s.solved}</th>
                        <th className="p-2 font-semibold">{s.streak}</th>
                      </>
                    )}
                  </tr>
                </thead>
                <tbody>
                  {players.map((p, i) => {
                    const isMe = me && me.username === p.username;
                    return (
                      <tr
                        key={p.username}
                        onClick={() => navigate(`/profile/${p.username}`)}
                        className={`cursor-pointer border-t border-white/5 transition hover:bg-white/[0.04] ${isMe ? 'bg-indigo-500/10' : ''}`}
                      >
                        <td className="p-2">
                          <span className={`fa-num inline-flex h-7 w-7 items-center justify-center rounded-lg text-xs font-black ${i < 3 ? '' : 'bg-white/5 text-slate-400'}`} style={i < 3 ? { background: `${MEDALS[i].color}26`, color: MEDALS[i].color } : undefined}>
                            {i + 1}
                          </span>
                        </td>
                        <td className="p-2">
                          <div className="flex items-center gap-3">
                            <Avatar user={p} size={34} />
                            <div className="min-w-0">
                              <div className="flex items-center gap-2 font-semibold text-slate-100">
                                {p.username}
                                {isMe && <span className="rounded-md bg-indigo-500/30 px-1.5 text-[10px] font-bold text-indigo-100">{s.you}</span>}
                              </div>
                              <TierBadge rating={ratingOf(p)} />
                            </div>
                          </div>
                        </td>
                        <td className="fa-num p-2 text-center text-base font-extrabold text-white">{ratingOf(p)}</td>
                        {kind === 'game' ? (
                          <>
                            <td className="fa-num p-2 text-center text-slate-400">{p.peak_rating}</td>
                            <td className="fa-num p-2 text-center text-slate-300">{p.games}</td>
                            <td className="p-2">
                              <ResultBar w={p.wins} d={p.draws} l={p.losses} labels={{ win: s.win, draw: s.draw, loss: s.loss }} />
                              <div className="fa-num mt-1 text-center text-[11px] text-slate-500">
                                {p.wins} / {p.draws} / {p.losses}
                              </div>
                            </td>
                          </>
                        ) : (
                          <>
                            <td className="fa-num p-2 text-center text-slate-400">{p.puzzle_peak}</td>
                            <td className="fa-num p-2 text-center text-slate-300">
                              {p.puzzle_solved}/{p.puzzle_count}
                            </td>
                            <td className="fa-num p-2 text-center text-slate-300">🔥 {p.streak_best}</td>
                          </>
                        )}
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </section>
        </>
      )}
    </div>
  );
}
