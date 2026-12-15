import { lazy, Suspense, useEffect, useState } from 'react';
import { useI18n } from './lib/useI18n.js';
import { useRoute } from './lib/router.js';
import { fetchCoachHealth } from './api/coach.js';
import { useAuthStore } from './store/authStore.js';
import Header from './components/Header.jsx';
import AuthModal from './components/AuthModal.jsx';
import Home from './views/Home.jsx';
const TrainView = lazy(() => import('./views/TrainView.jsx'));
const Lobby = lazy(() => import('./views/Lobby.jsx'));
const OnlineGame = lazy(() => import('./views/OnlineGame.jsx'));
const AnalysisView = lazy(() => import('./views/AnalysisView.jsx'));
const Leaderboard = lazy(() => import('./views/Leaderboard.jsx'));
const Puzzles = lazy(() => import('./views/Puzzles.jsx'));
const Learn = lazy(() => import('./views/Learn.jsx'));
const Profile = lazy(() => import('./views/Profile.jsx'));
const Settings = lazy(() => import('./views/Settings.jsx'));
const Bots = lazy(() => import('./views/Bots.jsx'));
const Classics = lazy(() => import('./views/Classics.jsx'));
const Openings = lazy(() => import('./views/Openings.jsx'));
import { usePrefs } from './store/prefsStore.js';

// App shell: header + the current screen, chosen from the URL hash.
//   #/                 home
//   #/train            training with the professor (Stockfish opponent)
//   #/bots[/<id>]      bot personalities to play
//   #/play             online lobby
//   #/game/<id>        online game
//   #/analysis/local   analysis board for the last training game
//   #/analysis/online/<id>  analysis board for an online game
//   #/leaderboard      ratings
//   #/puzzles[/<mode>]  puzzles (rated, themes, streak, daily)
//   #/learn[/<slug>]   tactics lessons
//   #/profile/<name>   player profile and statistics
//   #/openings[/<id>[/drill]]  opening library, study and drills
//   #/classics[/<player>|/game/<id>]  famous games with cached AI explanations
//   #/settings         appearance and sound
export default function App() {
  const { dir, lang } = useI18n();
  const route = useRoute();
  const refreshUser = useAuthStore((s) => s.refresh);
  const [health, setHealth] = useState(null);

  useEffect(() => {
    refreshUser();
    fetchCoachHealth().then(setHealth);
  }, [refreshUser]);

  // Keep the document direction/language in sync with the chosen UI language.
  useEffect(() => {
    document.documentElement.lang = lang;
    document.documentElement.dir = dir;
  }, [lang, dir]);

  // Animations preference -> <html data-motion>, read by index.css.
  const animations = usePrefs((p) => p.animations);
  useEffect(() => {
    document.documentElement.dataset.motion = animations ? 'on' : 'off';
  }, [animations]);

  const [section, a, b] = route.parts;
  let view;
  if (section === 'train') view = <TrainView />;
  else if (section === 'play') view = <Lobby />;
  else if (section === 'bots') view = <Bots id={a} />;
  else if (section === 'game' && a) view = <OnlineGame id={a} />;
  else if (section === 'analysis') view = <AnalysisView kind={a} id={b} />;
  else if (section === 'leaderboard') view = <Leaderboard />;
  else if (section === 'puzzles') view = <Puzzles mode={a} arg={b} />;
  else if (section === 'learn') view = <Learn slug={a} />;
  else if (section === 'profile') view = <Profile username={a} />;
  else if (section === 'openings') view = <Openings id={a} mode={b} />;
  else if (section === 'classics') view = <Classics a={a} b={b} />;
  else if (section === 'settings') view = <Settings />;
  else view = <Home />;

  return (
    <div className="min-h-screen px-4 pb-10 pt-4 sm:px-6">
      <Header health={health} section={section || 'home'} />
      <main key={section || 'home'} className="mx-auto max-w-[1360px] animate-fade-up">
        <Suspense fallback={<div className="panel h-64 animate-pulse" />}>{view}</Suspense>
      </main>
      <AuthModal />
    </div>
  );
}
