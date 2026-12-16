import { useState } from 'react';
import { useGameStore } from '../store/gameStore.js';
import { useI18n } from '../lib/useI18n.js';
import { skillLevelKey } from '../lib/i18n.js';
import { coursesForSide, getCourse } from '../analysis/openings.js';
import { botById } from '../bots/roster.js';
import Avatar from './ui/Avatar.jsx';
import { navigate } from '../lib/router.js';
import { useStrings } from '../lib/strings.js';
import { BOT_STRINGS } from '../bots/strings.js';

const MODES = ['coached', 'silent', 'ask'];

export default function ControlPanel() {
  const mode = useGameStore((s) => s.mode);
  const setMode = useGameStore((s) => s.setMode);
  const skill = useGameStore((s) => s.skill);
  const setSkill = useGameStore((s) => s.setSkill);
  const newGame = useGameStore((s) => s.newGame);
  const playerColor = useGameStore((s) => s.playerColor);
  const lessonId = useGameStore((s) => s.lessonId);
  const setLesson = useGameStore((s) => s.setLesson);
  const { t } = useI18n();
  const bs = useStrings(BOT_STRINGS);
  const botId = useGameStore((s) => s.botId);
  const bot = botById(botId);
  const [useBot, setUseBot] = useState(!!botId);
  const activeBot = useBot ? bot : null;

  const [nextColor, setNextColor] = useState(playerColor);
  const course = lessonId && !activeBot ? getCourse(lessonId) : null;
  // A lesson fixes the colour: you play the side the opening is for.
  const colour = course ? course.side : nextColor;

  return (
    <div className="panel flex flex-col gap-5 p-4">
      {/* Opponent: a bot personality or plain Stockfish */}
      <div>
        <div className="panel-label">{bs.opponent}</div>
        {activeBot ? (
          <div className="flex items-center gap-2.5 rounded-xl bg-white/[0.04] p-2.5 ring-1 ring-white/10">
            <Avatar user={{ username: activeBot.name, avatar: activeBot.avatar, rating: activeBot.elo }} size={36} />
            <div className="min-w-0 flex-1 leading-tight">
              <div className="truncate text-sm font-bold text-slate-100">{activeBot.name}</div>
              <div className="fa-num text-[11px] text-slate-500">≈ {activeBot.elo} Elo</div>
            </div>
            <button onClick={() => navigate('/bots')} className="rounded-lg px-2 py-1 text-xs font-bold text-indigo-300 hover:bg-white/5">
              {bs.change}
            </button>
          </div>
        ) : (
          <button onClick={() => (bot ? setUseBot(true) : navigate('/bots'))} className="flex w-full items-center gap-2.5 rounded-xl bg-indigo-500/10 p-2.5 text-start ring-1 ring-indigo-400/25 transition hover:bg-indigo-500/15">
            <span className="text-xl">🤖</span>
            <span className="min-w-0 flex-1 text-xs leading-5 text-slate-300">
              <b className="block text-sm text-slate-100">{bot ? bot.name : bs.pickBot}</b>
              {bs.pickBotHint}
            </span>
          </button>
        )}
        {activeBot && (
          <button onClick={() => setUseBot(false)} className="mt-1.5 text-[11px] font-semibold text-slate-500 hover:text-slate-300">
            {bs.useStockfish}
          </button>
        )}
      </div>

      {/* Lesson */}
      {!activeBot && <div>
        <div className="panel-label">{t.lesson}</div>
        <select
          value={lessonId || ''}
          onChange={(e) => setLesson(e.target.value || null)}
          className="w-full rounded-xl border border-white/10 bg-ink-900 px-3 py-2.5 text-sm text-slate-100 focus:border-indigo-400/60 focus:outline-none focus:ring-2 focus:ring-indigo-500/30"
        >
          <option value="">{t.freeGame}</option>
          {[
            ['w', t.forWhite],
            ['b', t.forBlack],
          ].map(([side, label]) => (
            <optgroup key={side} label={label}>
              {coursesForSide(side).map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name} · {t.skillLevels[c.level]}
                </option>
              ))}
            </optgroup>
          ))}
        </select>
        <button onClick={() => navigate('/openings')} className="mt-1.5 text-[11px] font-semibold text-indigo-300 hover:underline">
          📚 {bs.browseOpenings}
        </button>
        {course && (
          <p className="mt-2 text-[11px] leading-5 text-slate-400" dir="ltr">
            <span className="font-mono text-amber-300/90">{course.eco}</span>{' '}
            <span className="font-mono text-slate-300">{course.moves.split(' ').slice(0, 6).join(' ')}…</span>
            <br />
            <span dir="auto">{t.lessonPlaysAs.replace('{side}', course.side === 'w' ? t.white : t.black)}</span>
          </p>
        )}
      </div>}

      {/* Mode */}
      <div>
        <div className="panel-label">{t.mode}</div>
        <div className="grid grid-cols-3 gap-1 rounded-xl bg-black/25 p-1 ring-1 ring-white/5">
          {MODES.map((m) => (
            <button
              key={m}
              onClick={() => setMode(m)}
              className={`rounded-lg px-2 py-2 text-xs font-bold transition ${
                mode === m
                  ? 'bg-gradient-to-b from-indigo-400 to-indigo-500 text-snow shadow-[0_4px_14px_-4px_rgb(var(--accent-500)/0.7)]'
                  : 'text-slate-300 hover:bg-white/5'
              }`}
            >
              {t.modes[m]}
            </button>
          ))}
        </div>
        <p className="mt-2 text-[11px] leading-5 text-slate-500">{t.modeHints[mode]}</p>
      </div>

      {/* Difficulty (Stockfish only: bots have their own strength) */}
      {!activeBot && <div>
        <div className="mb-2 flex items-center justify-between">
          <span className="panel-label mb-0">{t.difficulty}</span>
          <span className="fa-num flex items-center gap-2 text-xs font-bold text-indigo-300">
            <span className="text-slate-400">{t.skillLevels[skillLevelKey(skill)]}</span>
            <span className="rounded-md bg-black/30 px-2 py-0.5">{skill}/20</span>
          </span>
        </div>
        <input
          type="range"
          min="0"
          max="20"
          value={skill}
          onChange={(e) => setSkill(Number(e.target.value))}
          style={{ '--range-progress': `${(skill / 20) * 100}%` }}
          className="w-full"
          dir="ltr"
        />
      </div>}

      {/* Play as */}
      <div>
        <div className="panel-label">{t.playAs}</div>
        <div className="grid grid-cols-2 gap-1 rounded-xl bg-black/25 p-1 ring-1 ring-white/5">
          {[
            ['w', t.white, '♔'],
            ['b', t.black, '♚'],
          ].map(([c, label, glyph]) => (
            <button
              key={c}
              onClick={() => setNextColor(c)}
              disabled={!!course}
              className={`flex items-center justify-center gap-1.5 rounded-lg px-2 py-2 text-xs font-bold transition disabled:cursor-not-allowed ${
                colour === c
                  ? c === 'w'
                    ? 'bg-[#f1f5f9] text-[#0f172a] ring-1 ring-black/10'
                    : 'bg-[#0b1020] text-[#f1f5f9] ring-1 ring-white/20'
                  : 'text-slate-300 hover:bg-white/5'
              }`}
            >
              <span className="text-base">{glyph}</span>
              {label}
            </button>
          ))}
        </div>
      </div>

      {/* Actions */}
      <div className="flex gap-2">
        <button onClick={() => newGame({ playerColor: colour, skill, botId: activeBot?.id || null })} className="btn-primary flex-1">
          {course && !activeBot ? t.startLesson : t.newGame}
        </button>
      </div>
    </div>
  );
}

// While a game is on, the settings fold away into this small card: who you
// play, the lesson, how much the coach talks, and Resign.
export function GameCard() {
  const mode = useGameStore((s) => s.mode);
  const setMode = useGameStore((s) => s.setMode);
  const skill = useGameStore((s) => s.skill);
  const resign = useGameStore((s) => s.resign);
  const activeLesson = useGameStore((s) => s.activeLesson);
  const bot = botById(useGameStore((s) => s.botId));
  const { t } = useI18n();
  const course = activeLesson ? getCourse(activeLesson) : null;
  return (
    <div className="panel flex flex-col gap-3 p-3">
      <div className="flex items-center gap-2.5">
        {bot ? (
          <Avatar user={{ username: bot.name, avatar: bot.avatar, rating: bot.elo }} size={34} />
        ) : (
          <span className="flex h-[34px] w-[34px] items-center justify-center rounded-full bg-white/5 text-lg ring-1 ring-white/10">♞</span>
        )}
        <div className="min-w-0 flex-1 leading-tight">
          <div className="truncate text-sm font-bold text-slate-100">{bot ? bot.name : 'Stockfish'}</div>
          <div className="fa-num truncate text-[11px] text-slate-500">
            {bot ? `≈ ${bot.elo} Elo` : `${t.level} ${skill}`}
            {course && <span dir="ltr"> · 📖 {course.name}</span>}
          </div>
        </div>
        <button onClick={resign} className="rounded-lg px-2.5 py-1.5 text-xs font-bold text-slate-400 ring-1 ring-white/10 transition hover:bg-red-500/10 hover:text-red-200">
          🏳 {t.resign}
        </button>
      </div>
      <div className="grid grid-cols-3 gap-1 rounded-lg bg-black/25 p-0.5 ring-1 ring-white/5" title={t.modeHints[mode]}>
        {MODES.map((m) => (
          <button
            key={m}
            onClick={() => setMode(m)}
            className={`rounded-md px-1.5 py-1 text-[11px] font-bold transition ${
              mode === m ? 'bg-indigo-500/80 text-snow' : 'text-slate-400 hover:bg-white/5'
            }`}
          >
            {t.modes[m]}
          </button>
        ))}
      </div>
    </div>
  );
}
