import { useEffect, useRef, useState } from 'react';
import { useIsMobile } from '../lib/useMedia.js';
import { useUiStore } from '../store/uiStore.js';
import { useStrings } from '../lib/strings.js';
import MobileGameLayout, { EvalStrip } from '../components/mobile/MobileGameLayout.jsx';
import { MOBILE_STRINGS } from '../components/mobile/strings.js';
import { useGameStore } from '../store/gameStore.js';
import { useI18n } from '../lib/useI18n.js';
import Board from '../components/Board.jsx';
import EvalBar from '../components/EvalBar.jsx';
import MoveToasts from '../components/MoveToasts.jsx';
import { useCoachVoice } from '../components/CoachVoice.jsx';
import CoachPanel, { CoachSettings } from '../components/CoachPanel.jsx';
import ControlPanel, { GameCard } from '../components/ControlPanel.jsx';
import StatusBar from '../components/StatusBar.jsx';
import MoveList from '../components/MoveList.jsx';
import CapturedPieces from '../components/CapturedPieces.jsx';
import SessionSummary from '../components/SessionSummary.jsx';
import BoardToolbar from '../components/BoardToolbar.jsx';
import ThreatBanner from '../components/ThreatBanner.jsx';
import ProgressPanel from '../components/ProgressPanel.jsx';
import Avatar from '../components/ui/Avatar.jsx';
import { botById } from '../bots/roster.js';
import { flag } from './profile/strings.js';
import { Star } from '../components/SessionSummary.jsx';
import { starsForWin, MAX_STARS } from '../bots/botRecord.js';

// Training with the professor: play Stockfish (free game or opening lesson)
// with live coaching. The game keeps running if you visit another screen.
export default function TrainView() {
  useCoachVoice(); // reads new coach notes aloud when the voice is on (English)
  const status = useGameStore((s) => s.status);
  const hasMoves = useGameStore((s) => s.history.length > 0);
  const initEngine = useGameStore((s) => s.initEngine);
  const { t } = useI18n();
  // Setup before a game (and after one); a quiet, focused page while playing.
  const playing = status === 'playing';

  useEffect(() => {
    initEngine();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const mobile = useIsMobile();
  const setImmersive = useUiStore((s) => s.setImmersive);
  useEffect(() => {
    setImmersive(mobile && playing);
    return () => setImmersive(false);
  }, [mobile, playing, setImmersive]);

  if (mobile) {
    return (
      <>
        <MobileTrain playing={playing} hasMoves={hasMoves} t={t} />
        <SessionSummary />
      </>
    );
  }

  return (
    <>
      <div className="grid grid-cols-1 items-start gap-5 lg:grid-cols-[280px_minmax(0,1fr)_360px]">
        {playing ? (
          <div className="flex flex-col gap-4">
            <GameCard />
            <div className="h-[calc(100vh-300px)] min-h-[240px]">
              <MoveList />
            </div>
          </div>
        ) : (
          <div className="flex flex-col gap-5">
            <ControlPanel />
            {hasMoves && (
              <div className="h-[200px]">
                <MoveList />
              </div>
            )}
            <ProgressPanel />
          </div>
        )}

        <div className="flex flex-col items-center gap-4">
          {/* Fixed-height rows around the board, so nothing above or below it
              (status, opening name, bot speech, captures) can move it. */}
          <div className="flex h-10 w-full items-center justify-center overflow-hidden">
            <StatusBar />
          </div>
          <div className="w-full" style={{ maxWidth: 'min(100%, calc(100vh - 230px))' }}>
            <div className="flex items-stretch gap-3" dir="ltr">
              <EvalBar />
              <div className="flex min-w-0 flex-1 flex-col gap-2">
                <div className="h-[54px] overflow-hidden">
                  <PlayerTag edge="top" t={t} />
                </div>
                <div className="relative">
                  <ThreatBanner />
                  <MoveToasts />
                  <Board />
                </div>
                <div className="h-9 overflow-hidden">
                  <PlayerTag edge="bottom" t={t} />
                </div>
              </div>
            </div>
            {playing && (
              <div className="mt-3">
                <BoardToolbar />
              </div>
            )}
          </div>
        </div>

        <CoachPanel />
      </div>
      <SessionSummary />
    </>
  );
}

// A small tag on either edge of the board naming the side and showing captures.
function PlayerTag({ edge, t, compact = false }) {
  const playerColor = useGameStore((s) => s.playerColor);
  const skill = useGameStore((s) => s.skill);
  const bot = botById(useGameStore((s) => s.botId));
  const isPlayer = edge === 'bottom';
  if (!isPlayer && bot) return compact ? <BotTagCompact bot={bot} /> : <BotTag bot={bot} />;
  const name = isPlayer ? t.player : t.opponent;
  const sub = isPlayer ? '' : `${t.level} ${skill}`;
  const glyph = isPlayer ? (playerColor === 'w' ? '♙' : '♟') : playerColor === 'w' ? '♟' : '♙';

  return (
    <div className="flex w-full items-center justify-between px-1">
      <div className="flex items-center gap-2">
        <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-white/5 text-lg ring-1 ring-white/10">
          {glyph}
        </span>
        <div className="leading-tight">
          <div className="text-sm font-bold text-slate-100">{name}</div>
          {sub && <div className="fa-num text-[11px] text-slate-500">{sub}</div>}
        </div>
      </div>
      <div dir="ltr">
        <CapturedPieces edge={edge} />
      </div>
    </div>
  );
}

// The bot opponent: avatar, name, rating, and what it just said.
function BotTag({ bot }) {
  const say = useGameStore((s) => s.botSay);
  const thinking = useGameStore((s) => s.thinking);
  const assist = useGameStore((s) => s.assist);
  const status = useGameStore((s) => s.status);
  const maxStars = starsForWin(assist);
  return (
    <div className="flex items-start justify-between gap-3 px-1">
      <div className="flex min-w-0 items-start gap-2.5">
        <Avatar user={{ username: bot.name, avatar: bot.avatar, rating: bot.elo }} size={38} />
        <div className="min-w-0 leading-tight">
          <div className="flex items-center gap-1.5 text-sm font-bold text-slate-100">
            {bot.name} <span className="text-xs">{flag(bot.country)}</span>
            <span className="fa-num rounded bg-white/10 px-1.5 py-0.5 text-[10px] font-semibold text-slate-400">{bot.elo}</span>
            {thinking && <span className="ms-1 inline-flex gap-0.5">{[0, 1, 2].map((i) => <span key={i} className="h-1 w-1 animate-pulse rounded-full bg-slate-400" style={{ animationDelay: `${i * 150}ms` }} />)}</span>}
          </div>
          {say?.text && (
            <div key={say.id} dir="auto" title={say.text} className="pop-in relative mt-1 max-w-[340px] truncate rounded-xl rounded-ss-sm bg-white/[0.07] px-2.5 py-0.5 text-[12.5px] leading-5 text-slate-200 ring-1 ring-white/10">
              {say.text}
            </div>
          )}
        </div>
      </div>
      <div dir="ltr" className="flex flex-col items-end gap-1 pt-1">
        {status === 'playing' && (
          <span className="flex items-center gap-0.5" title={`Max ${maxStars}/${MAX_STARS}`}>
            {Array.from({ length: MAX_STARS }, (_, i) => (
              <Star key={i} on={i < maxStars} size={13} />
            ))}
          </span>
        )}
        <CapturedPieces edge="top" />
      </div>
    </div>
  );
}

// Phones: the board fills the width at a fixed size; coach, moves and the game
// settings live in tabs under it.
function MobileTrain({ playing, hasMoves, t }) {
  const s = useStrings(MOBILE_STRINGS);
  const notesLen = useGameStore((st) => st.notes.length);
  const evalCp = useGameStore((st) => st.evalCp);
  const evalMate = useGameStore((st) => st.evalMate);
  const playerColor = useGameStore((st) => st.playerColor);
  const [tab, setTab] = useState(playing ? 'coach' : 'game');
  const [seen, setSeen] = useState(notesLen);

  // A game starting moves you to the coach; a finished one back to the settings.
  const wasPlaying = useRef(playing);
  useEffect(() => {
    if (playing !== wasPlaying.current) setTab(playing ? 'coach' : 'game');
    wasPlaying.current = playing;
  }, [playing]);
  useEffect(() => {
    if (tab === 'coach') setSeen(notesLen);
  }, [tab, notesLen]);
  const unread = tab === 'coach' ? 0 : Math.max(0, notesLen - seen);

  const tabs = [
    { key: 'coach', label: s.coach, badge: unread, scroll: false, content: <CoachPanel variant="tab" /> },
    { key: 'moves', label: s.moves, scroll: false, content: <MoveList bare /> },
    {
      key: 'game',
      label: s.game,
      content: playing ? (
        <div className="flex flex-col gap-3">
          <GameCard />
          <CoachSettings />
          <StatusBar />
        </div>
      ) : (
        <div className="flex flex-col gap-3">
          <ControlPanel />
          {hasMoves && <ProgressPanel />}
        </div>
      ),
    },
  ];

  return (
    <div className="h-full">
      <MobileGameLayout
        top={<PlayerTag edge="top" t={t} compact />}
        bottom={
          <div className="flex w-full min-w-0 items-center gap-2">
            <div className="min-w-0 flex-1">
              <PlayerTag edge="bottom" t={t} compact />
            </div>
            {playing && <BoardToolbar iconOnly />}
          </div>
        }
        strip={<EvalStrip cp={evalCp} mate={evalMate} flip={playerColor === 'b'} />}
        renderBoard={(size) => (
          <>
            <ThreatBanner />
            <MoveToasts />
            <Board size={size} />
          </>
        )}
        tabs={tabs}
        tab={tab}
        onTab={setTab}
      />
    </div>
  );
}

// Phone version of the bot row: one line for the name, one for what it says.
function BotTagCompact({ bot }) {
  const say = useGameStore((s) => s.botSay);
  const thinking = useGameStore((s) => s.thinking);
  return (
    <div className="flex w-full min-w-0 items-center justify-between gap-2 px-1">
      <div className="flex min-w-0 items-center gap-2">
        <Avatar user={{ username: bot.name, avatar: bot.avatar, rating: bot.elo }} size={30} />
        <div className="min-w-0 leading-tight">
          <div className="flex items-center gap-1.5 text-[13px] font-bold text-slate-100">
            <span className="truncate">{bot.name}</span>
            <span className="fa-num shrink-0 rounded bg-white/10 px-1 text-[10px] font-semibold text-slate-400">{bot.elo}</span>
            {thinking && (
              <span className="inline-flex shrink-0 gap-0.5">
                {[0, 1, 2].map((i) => (
                  <span key={i} className="h-1 w-1 animate-pulse rounded-full bg-slate-400" style={{ animationDelay: `${i * 150}ms` }} />
                ))}
              </span>
            )}
          </div>
          {say?.text && (
            <div key={say.id} dir="auto" className="pop-in truncate text-[11.5px] text-slate-300">
              💬 {say.text}
            </div>
          )}
        </div>
      </div>
      <div dir="ltr" className="shrink-0">
        <CapturedPieces edge="top" />
      </div>
    </div>
  );
}
