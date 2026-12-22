import { useEffect, useMemo, useState } from 'react';
import { Chess } from 'chess.js';
import { useI18n } from '../lib/useI18n.js';
import { useStrings, fmt } from '../lib/strings.js';
import { navigate } from '../lib/router.js';
import { api } from '../lib/api.js';
import { useAuthStore } from '../store/authStore.js';
import { loadLastGame } from '../store/gameStore.js';
import { tierOf, TIER_NAMES } from '../lib/tiers.js';
import ChessBoardView from '../components/ui/ChessBoardView.jsx';
import Avatar from '../components/ui/Avatar.jsx';
import TierBadge from '../components/ui/TierBadge.jsx';
import { Sparkline, Meter } from '../components/charts/Charts.jsx';
import { TRACKS, LESSONS, ORDER } from '../learn/lessons.js';
import { loadLearn, isComplete } from '../learn/progress.js';

const S = {
  en: {
    heroTitle: 'Your private chess professor',
    heroText: 'Stockfish judges every move. Master Kian explains it at your level. Puzzles, lessons, rated games and deep analysis, all in one place.',
    getStarted: 'Create free account',
    signIn: 'I have an account',
    tryNow: 'Play the professor',
    morning: 'Good morning',
    afternoon: 'Good afternoon',
    evening: 'Good evening',
    ready: 'Ready for today’s session?',
    rating: 'Rating',
    puzzles: 'Puzzles',
    toNext: '{n} to {tier}',
    train: 'Train',
    trainText: 'Games and opening lessons vs Stockfish, coached move by move.',
    botsTitle: 'Bots',
    botsText: '54 personalities from 250 to 3000 Elo, each with its own style.',
    openingsTitle: 'Openings',
    openingsText: '46 opening systems with ideas, traps, and drills that remember what you forgot.',
    classicsTitle: 'Famous games',
    classicsText: '312 masterpieces from Morphy to Carlsen, explained by Master Kian.',
    play: 'Play online',
    playText: 'Rated games. Engine and coach off until the game ends.',
    puzzleTitle: 'Puzzles',
    puzzleText: '14,000 rated tactics, Streak and 3-minute Rush.',
    learn: 'Learn',
    learnText: 'Short tactics lessons with positions to solve.',
    daily: 'Daily puzzle',
    dailyDone: 'Solved today ✓',
    solve: 'Solve',
    toMove: '{side} to move',
    white: 'White',
    black: 'Black',
    continueLearning: 'Continue learning',
    lessonsDone: '{done} / {total} lessons',
    startLesson: 'Start lesson',
    recent: 'Recent games',
    seeProfile: 'Full statistics',
    noGames: 'No games yet: your first game is one click away.',
    analyse: 'Analyse',
    lastTraining: 'Last training game',
    top: 'Top players',
    allRankings: 'All rankings',
    features: ['Engine-true feedback', 'Explained at your level', 'Rated online play', 'Elo and statistics'],
  },
  fr: {
    heroTitle: "Ton professeur d'échecs particulier",
    heroText: 'Stockfish juge chaque coup. Maître Kian l’explique à ton niveau. Problèmes, leçons, parties classées et analyse approfondie, au même endroit.',
    getStarted: 'Créer un compte gratuit',
    signIn: "J'ai déjà un compte",
    tryNow: 'Jouer contre le professeur',
    morning: 'Bonjour',
    afternoon: 'Bon après-midi',
    evening: 'Bonsoir',
    ready: 'Prêt pour la séance du jour ?',
    rating: 'Classement',
    puzzles: 'Problèmes',
    toNext: '{n} pour {tier}',
    train: "S'entraîner",
    trainText: 'Parties et leçons d’ouverture contre Stockfish, commentées coup par coup.',
    botsTitle: 'Bots',
    botsText: '54 personnalités de 250 à 3000 Elo, chacune avec son style.',
    openingsTitle: 'Ouvertures',
    openingsText: '46 systèmes d’ouverture : idées, pièges et exercices qui reviennent sur tes oublis.',
    classicsTitle: 'Parties célèbres',
    classicsText: '312 chefs-d’œuvre de Morphy à Carlsen, expliqués par Maître Kian.',
    play: 'Jouer en ligne',
    playText: 'Parties classées. Moteur et coach coupés jusqu’à la fin.',
    puzzleTitle: 'Problèmes',
    puzzleText: '14 000 tactiques classées, Série et Rush de 3 minutes.',
    learn: 'Apprendre',
    learnText: 'Courtes leçons de tactique avec positions à résoudre.',
    daily: 'Problème du jour',
    dailyDone: 'Résolu aujourd’hui ✓',
    solve: 'Résoudre',
    toMove: 'Trait aux {side}',
    white: 'Blancs',
    black: 'Noirs',
    continueLearning: 'Continuer à apprendre',
    lessonsDone: '{done} / {total} leçons',
    startLesson: 'Commencer',
    recent: 'Parties récentes',
    seeProfile: 'Toutes les statistiques',
    noGames: 'Aucune partie : la première est à un clic.',
    analyse: 'Analyser',
    lastTraining: "Dernière partie d'entraînement",
    top: 'Meilleurs joueurs',
    allRankings: 'Tout le classement',
    features: ['Retours fidèles au moteur', 'Expliqué à ton niveau', 'Parties classées en ligne', 'Elo et statistiques'],
  },
  fa: {
    heroTitle: 'استاد خصوصی شطرنج تو',
    heroText: 'استاکفیش هر حرکت را داوری می‌کند و استاد کیان آن را در سطح تو توضیح می‌دهد. معما، درس، بازی رسمی و تحلیل عمیق، همه در یک جا.',
    getStarted: 'ساخت حساب رایگان',
    signIn: 'حساب دارم',
    tryNow: 'بازی با استاد',
    morning: 'صبح بخیر',
    afternoon: 'عصر بخیر',
    evening: 'شب بخیر',
    ready: 'برای جلسهٔ امروز آماده‌ای؟',
    rating: 'ریتینگ',
    puzzles: 'معماها',
    toNext: '{n} تا {tier}',
    train: 'تمرین',
    trainText: 'بازی و درس گشایش مقابل استاکفیش، با مربی حرکت به حرکت.',
    botsTitle: 'ربات‌ها',
    botsText: '۵۴ شخصیت از ۲۵۰ تا ۳۰۰۰ ایلو، هر کدام با سبک خودش.',
    openingsTitle: 'گشایش‌ها',
    openingsText: '۴۶ سیستم گشایش با ایده‌ها، تله‌ها و تمرین‌هایی که فراموش‌شده‌ها را یادت می‌آورند.',
    classicsTitle: 'بازی‌های مشهور',
    classicsText: '۳۱۲ شاهکار از مورفی تا کارلسن، با توضیح استاد کیان.',
    play: 'بازی آنلاین',
    playText: 'بازی رسمی. موتور و مربی تا پایان بازی خاموش‌اند.',
    puzzleTitle: 'معماها',
    puzzleText: '۱۴٬۰۰۰ تاکتیک رتبه‌دار، زنجیره و رقابت ۳ دقیقه‌ای.',
    learn: 'آموزش',
    learnText: 'درس‌های کوتاه تاکتیک با موقعیت‌هایی برای حل.',
    daily: 'معمای روز',
    dailyDone: 'امروز حل شد ✓',
    solve: 'حل کن',
    toMove: 'نوبت {side}',
    white: 'سفید',
    black: 'سیاه',
    continueLearning: 'ادامهٔ یادگیری',
    lessonsDone: '{done} از {total} درس',
    startLesson: 'شروع درس',
    recent: 'بازی‌های اخیر',
    seeProfile: 'آمار کامل',
    noGames: 'هنوز بازی‌ای نیست: اولین بازی یک کلیک فاصله دارد.',
    analyse: 'تحلیل',
    lastTraining: 'آخرین بازی تمرینی',
    top: 'برترین بازیکنان',
    allRankings: 'همهٔ رده‌بندی',
    features: ['بازخورد دقیق موتور', 'توضیح در سطح تو', 'بازی رسمی آنلاین', 'ریتینگ و آمار'],
  },
};

// Morphy vs Duke Karl / Count Isouard, Paris 1858 ("the Opera Game"), public domain.
const OPERA = 'e4 e5 Nf3 d6 d4 Bg4 dxe5 Bxf3 Qxf3 dxe5 Bc4 Nf6 Qb3 Qe7 Nc3 c6 Bg5 b5 Nxb5 cxb5 Bxb5+ Nbd7 O-O-O Rd8 Rxd7 Rxd7 Rd1 Qe6 Bxd7+ Nxd7 Qb8+ Nxb8 Rd8#'.split(' ');

function useOperaGame() {
  const frames = useMemo(() => {
    const c = new Chess();
    const out = [{ fen: c.fen(), last: null }];
    for (const san of OPERA) {
      const m = c.move(san);
      out.push({ fen: c.fen(), last: { from: m.from, to: m.to } });
    }
    return out;
  }, []);
  const [i, setI] = useState(0);
  useEffect(() => {
    const id = setInterval(() => setI((x) => (x + 1) % (frames.length + 3)), 1300);
    return () => clearInterval(id);
  }, [frames.length]);
  return frames[Math.min(i, frames.length - 1)];
}

export default function Home() {
  const user = useAuthStore((s) => s.user);
  return user ? <Dashboard user={user} /> : <Landing />;
}

function Landing() {
  const s = useStrings(S);
  const openModal = useAuthStore((st) => st.openModal);
  const frame = useOperaGame();
  return (
    <div className="flex flex-col gap-8">
      <section className="grid items-center gap-8 pt-4 lg:grid-cols-[1.1fr_1fr]">
        <div>
          <h1 className="bg-gradient-to-r from-white via-indigo-100 to-indigo-300 bg-clip-text text-4xl font-black leading-tight text-transparent sm:text-5xl">{s.heroTitle}</h1>
          <p className="mt-4 max-w-xl text-lg leading-8 text-slate-300">{s.heroText}</p>
          <div className="mt-6 flex flex-wrap gap-3">
            <button className="btn-brand px-6 py-3 text-base" onClick={() => openModal('register')}>
              {s.getStarted}
            </button>
            <button className="btn-ghost px-6 py-3 text-base" onClick={() => navigate('/train')}>
              ♟ {s.tryNow}
            </button>
          </div>
          <button onClick={() => openModal('login')} className="mt-3 text-sm font-semibold text-indigo-300 hover:text-indigo-200">
            {s.signIn} →
          </button>
          <ul className="mt-8 grid max-w-lg grid-cols-2 gap-3">
            {s.features.map((f) => (
              <li key={f} className="flex items-center gap-2 text-sm text-slate-300">
                <span className="flex h-5 w-5 items-center justify-center rounded-full bg-emerald-500/20 text-[11px] text-emerald-300">✓</span>
                {f}
              </li>
            ))}
          </ul>
        </div>
        <div className="relative mx-auto w-full max-w-[460px]">
          <div className="absolute -inset-6 rounded-[2rem] bg-indigo-500/20 blur-3xl" aria-hidden="true" />
          <div className="relative">
            <ChessBoardView drawable={false} fen={frame.fen} lastMove={frame.last} />
            <p className="mt-2 text-center text-xs text-slate-500">Morphy – Duke Karl & Count Isouard, Paris 1858</p>
          </div>
        </div>
      </section>
      <ActionTiles />
      <div className="grid gap-5 lg:grid-cols-2">
        <DailyPuzzle />
        <LearnCard />
      </div>
    </div>
  );
}

function Dashboard({ user }) {
  const s = useStrings(S);
  const { lang } = useI18n();
  const [profile, setProfile] = useState(null);
  useEffect(() => {
    api(`/api/users/${encodeURIComponent(user.username)}/profile`).then(setProfile).catch(() => {});
  }, [user.username, user.rating]);
  const hour = new Date().getHours();
  const greet = hour < 12 ? s.morning : hour < 18 ? s.afternoon : s.evening;
  const tier = tierOf(user.rating);
  const tierNames = TIER_NAMES[lang] || TIER_NAMES.en;

  return (
    <div className="flex flex-col gap-5">
      <section className="panel relative overflow-hidden p-6">
        <div
          className="pointer-events-none absolute inset-0"
          style={{ background: `radial-gradient(500px 200px at 0% 0%, ${tier.color}30, transparent 70%), radial-gradient(500px 200px at 100% 100%, rgb(var(--accent-500) / 0.25), transparent 70%)` }}
          aria-hidden="true"
        />
        <div className="relative flex flex-col gap-5 md:flex-row md:items-center">
          <button onClick={() => navigate(`/profile/${user.username}`)} className="flex items-center gap-4 text-start">
            <Avatar user={user} size={72} />
            <div>
              <div className="text-sm text-slate-400">{greet},</div>
              <div className="text-2xl font-extrabold text-white">{user.username}</div>
              <div className="mt-1 flex items-center gap-2">
                <TierBadge rating={user.rating} />
                <span className="text-xs text-slate-400">{s.ready}</span>
              </div>
            </div>
          </button>
          <div className="grid flex-1 grid-cols-2 gap-3 md:ms-auto md:max-w-md">
            <Stat label={s.rating} value={user.rating} spark={profile?.ratingHistory.game.map((p) => p.rating)} color={tier.color}>
              <div className="mt-2">
                <Meter value={tier.progress * 100} color={tier.color} height={4} />
                <div className="mt-1 text-[10px] text-slate-500">{tier.next ? fmt(s.toNext, { n: tier.next.min - user.rating, tier: tierNames[tier.next.key] }) : ''}</div>
              </div>
            </Stat>
            <Stat label={s.puzzles} value={user.puzzleRating} spark={profile?.ratingHistory.puzzle.map((p) => p.rating)} />
          </div>
        </div>
      </section>
      <ActionTiles />
      <div className="grid gap-5 lg:grid-cols-3">
        <DailyPuzzle />
        <LearnCard />
        <TopPlayers />
      </div>
      <RecentGames profile={profile} user={user} />
    </div>
  );
}

function Stat({ label, value, spark, color, children }) {
  return (
    <div className="rounded-2xl bg-black/20 p-3 ring-1 ring-white/10">
      <div className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">{label}</div>
      <div className="flex items-end justify-between">
        <span className="fa-num text-2xl font-extrabold" style={{ color: color || 'rgb(var(--c-white))' }}>
          {value}
        </span>
        <Sparkline values={(spark || []).slice(-20)} width={70} height={26} />
      </div>
      {children}
    </div>
  );
}

function ActionTiles() {
  const s = useStrings(S);
  const tiles = [
    { icon: '🎓', title: s.train, text: s.trainText, path: '/train', tone: 'from-indigo-500/30' },
    { icon: '🤖', title: s.botsTitle, text: s.botsText, path: '/bots', tone: 'from-sky-500/25' },
    { icon: '⚔️', title: s.play, text: s.playText, path: '/play', tone: 'from-emerald-500/25' },
    { icon: '🧩', title: s.puzzleTitle, text: s.puzzleText, path: '/puzzles', tone: 'from-amber-500/25' },
    { icon: '📚', title: s.learn, text: s.learnText, path: '/learn', tone: 'from-rose-500/25' },
    { icon: '📖', title: s.openingsTitle, text: s.openingsText, path: '/openings', tone: 'from-violet-500/25' },
    { icon: '🏛️', title: s.classicsTitle, text: s.classicsText, path: '/classics', tone: 'from-yellow-500/20' },
  ];
  return (
    <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
      {tiles.map((c, i) => (
        <button
          key={c.path}
          onClick={() => navigate(c.path)}
          className={`panel lift group flex animate-fade-up flex-col items-start gap-2 bg-gradient-to-br ${c.tone} to-transparent p-5 text-start`}
          style={{ animationDelay: `${i * 60}ms` }}
        >
          <span className="text-3xl transition group-hover:scale-110">{c.icon}</span>
          <span className="text-lg font-extrabold text-slate-100">{c.title}</span>
          <span className="text-sm leading-6 text-slate-400">{c.text}</span>
          <span className="mt-auto pt-1 text-sm font-bold text-indigo-300 transition group-hover:translate-x-1 rtl:group-hover:-translate-x-1">→</span>
        </button>
      ))}
    </section>
  );
}

function DailyPuzzle() {
  const s = useStrings(S);
  const [d, setD] = useState(null);
  useEffect(() => {
    api('/api/puzzles/daily').then(setD).catch(() => {});
  }, []);
  const view = useMemo(() => {
    if (!d?.puzzle) return null;
    try {
      const c = new Chess(d.puzzle.fen);
      const u = String(d.puzzle.moves).split(' ')[0];
      const m = c.move({ from: u.slice(0, 2), to: u.slice(2, 4), promotion: u[4] });
      return { fen: c.fen(), last: { from: m.from, to: m.to }, turn: c.turn() };
    } catch {
      return null;
    }
  }, [d]);
  return (
    <section className="panel flex flex-col p-5">
      <div className="mb-3 flex items-center justify-between">
        <h2 className="text-sm font-bold uppercase tracking-[0.12em] text-slate-300">🗓️ {s.daily}</h2>
        {d?.puzzle && <span className="fa-num rounded-md bg-white/5 px-2 py-0.5 text-xs text-slate-400">{d.puzzle.rating}</span>}
      </div>
      {view ? (
        <button onClick={() => navigate('/puzzles/daily')} className="group flex flex-1 flex-col gap-3 text-start">
          <div className="mx-auto w-full max-w-[260px] transition group-hover:scale-[1.02]">
            <ChessBoardView drawable={false} fen={view.fen} lastMove={view.last} orientation={view.turn === 'w' ? 'white' : 'black'} />
          </div>
          <div className="flex items-center justify-between">
            <span className="text-sm text-slate-300">{fmt(s.toMove, { side: view.turn === 'w' ? s.white : s.black })}</span>
            <span className={d.attempted ? 'text-sm font-bold text-emerald-300' : 'btn-brand px-4 py-1.5'}>{d.attempted ? s.dailyDone : s.solve}</span>
          </div>
        </button>
      ) : (
        <div className="aspect-square w-full max-w-[260px] animate-pulse self-center rounded-xl bg-white/5" />
      )}
    </section>
  );
}

function LearnCard() {
  const s = useStrings(S);
  const { lang } = useI18n();
  const p = loadLearn();
  const done = ORDER.filter((slug) => isComplete(p, slug)).length;
  const next = (p.last && !isComplete(p, p.last) ? p.last : ORDER.find((slug) => !isComplete(p, slug))) || ORDER[0];
  const lesson = LESSONS[next];
  const text = lesson.text[lang] || lesson.text.en;
  const track = TRACKS.find((t) => t.lessons.includes(next));
  return (
    <section className={`panel flex flex-col bg-gradient-to-br p-5 ${track.gradient}`}>
      <h2 className="mb-3 text-sm font-bold uppercase tracking-[0.12em] text-slate-300">📚 {s.continueLearning}</h2>
      <div className="flex flex-1 flex-col gap-2">
        <span className="text-4xl">{lesson.icon}</span>
        <span className="text-xl font-extrabold text-white">{text.title}</span>
        <span className="text-sm leading-6 text-slate-300">{text.hook}</span>
      </div>
      <div className="mt-4">
        <div className="mb-1 text-xs text-slate-400">{fmt(s.lessonsDone, { done, total: ORDER.length })}</div>
        <Meter value={(done / ORDER.length) * 100} height={5} />
      </div>
      <button className="btn-brand mt-4 self-start" onClick={() => navigate(`/learn/${next}`)}>
        {s.startLesson} →
      </button>
    </section>
  );
}

function TopPlayers() {
  const s = useStrings(S);
  const [players, setPlayers] = useState(null);
  useEffect(() => {
    api('/api/leaderboard')
      .then((d) => setPlayers(d.players.slice(0, 5)))
      .catch(() => setPlayers([]));
  }, []);
  return (
    <section className="panel flex flex-col p-5">
      <h2 className="mb-3 text-sm font-bold uppercase tracking-[0.12em] text-slate-300">🏆 {s.top}</h2>
      <ol className="flex flex-1 flex-col gap-1">
        {(players || []).map((p, i) => (
          <li key={p.username}>
            <button onClick={() => navigate(`/profile/${p.username}`)} className="flex w-full items-center gap-3 rounded-xl px-2 py-2 text-start transition hover:bg-white/5">
              <span className={`w-5 text-center text-sm font-black ${['text-amber-300', 'text-slate-300', 'text-orange-400'][i] || 'text-slate-500'}`}>{i + 1}</span>
              <Avatar user={p} size={30} />
              <span className="flex-1 truncate text-sm font-semibold text-slate-100">{p.username}</span>
              <span className="fa-num text-sm font-bold text-white">{p.rating}</span>
            </button>
          </li>
        ))}
        {players && !players.length && <li className="text-sm text-slate-500">—</li>}
      </ol>
      <button className="mt-3 self-start text-sm font-bold text-indigo-300 hover:text-indigo-200" onClick={() => navigate('/leaderboard')}>
        {s.allRankings} →
      </button>
    </section>
  );
}

function RecentGames({ profile, user }) {
  const s = useStrings(S);
  const last = loadLastGame();
  const games = profile?.recent.slice(0, 6) || [];
  const mark = { win: ['+', 'bg-emerald-500/15 text-emerald-300'], draw: ['=', 'bg-slate-500/20 text-slate-300'], loss: ['−', 'bg-rose-500/15 text-rose-300'] };
  return (
    <section className="panel p-5">
      <div className="mb-3 flex items-center justify-between">
        <h2 className="text-sm font-bold uppercase tracking-[0.12em] text-slate-300">{s.recent}</h2>
        <button className="text-sm font-bold text-indigo-300 hover:text-indigo-200" onClick={() => navigate(`/profile/${user.username}`)}>
          {s.seeProfile} →
        </button>
      </div>
      {games.length === 0 && !last ? (
        <p className="text-sm text-slate-500">{s.noGames}</p>
      ) : (
        <ul className="grid gap-2 md:grid-cols-2">
          {games.length === 0 && last && (
            <li className="flex items-center gap-3 rounded-xl bg-white/[0.03] p-3 ring-1 ring-white/5">
              <span className="text-lg">♟</span>
              <span className="flex-1 text-sm text-slate-200">{s.lastTraining}</span>
              <button className="btn-ghost px-3 py-1 text-xs" onClick={() => navigate('/analysis/local')}>
                {s.analyse}
              </button>
            </li>
          )}
          {games.map((g) => (
            <li key={g.source + g.id} className="flex items-center gap-3 rounded-xl bg-white/[0.03] p-3 ring-1 ring-white/5">
              <span className={`flex h-8 w-8 items-center justify-center rounded-lg font-black ${mark[g.outcome][1]}`}>{mark[g.outcome][0]}</span>
              <div className="min-w-0 flex-1">
                <div className="truncate text-sm font-semibold text-slate-100">{g.opponent}</div>
                <div className="truncate text-xs text-slate-500">{g.opening || '—'}</div>
              </div>
              {g.accuracy != null && <span className="fa-num text-sm font-bold text-slate-200">{g.accuracy}%</span>}
              <button className="btn-ghost px-3 py-1 text-xs" onClick={() => navigate(`/analysis/${g.source}/${g.id}`)}>
                {s.analyse}
              </button>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
