import { useEffect, useRef, useState } from 'react';
import { useGameStore } from '../store/gameStore.js';
import { useI18n } from '../lib/useI18n.js';
import { QUALITY } from '../lib/i18n.js';
import AskCoach from './AskCoach.jsx';
import { useAuthStore } from '../store/authStore.js';
import { DepthSwitch } from './SettingsMenu.jsx';
import LinePreview from './LinePreview.jsx';
import { BidiContent, dirOf } from './ui/AiText.jsx';
import { VoiceToggle, NotePlay, VoiceSettings } from './CoachVoice.jsx';

// Master Kian's notebook: every comment of the game, in order. Stockfish makes
// the judgments (move quality, best moves, book checks); the notes explain them.
export default function CoachPanel({ variant = 'panel' }) {
  const tab = variant === 'tab';
  const notes = useGameStore((s) => s.notes);
  const streaming = useGameStore((s) => s.coach.streaming);
  const mode = useGameStore((s) => s.mode);
  const started = useGameStore((s) => s.started);
  const fen = useGameStore((s) => s.fen);
  const arrowsNote = useGameStore((s) => s.coach.arrowsNote);
  const toggleNoteArrows = useGameStore((s) => s.toggleNoteArrows);
  const playerColor = useGameStore((s) => s.playerColor);
  const moveFeedback = useGameStore((s) => s.moveFeedback);
  const setMoveFeedback = useGameStore((s) => s.setMoveFeedback);
  const { t } = useI18n();
  const scroller = useRef(null);

  // Follow the newest note (and its streaming text).
  const lastText = notes.length ? notes[notes.length - 1].text : '';
  useEffect(() => {
    const el = scroller.current;
    if (el) el.scrollTop = el.scrollHeight;
  }, [notes.length, lastText]);

  return (
    <div className={tab ? 'flex min-h-0 flex-1 flex-col' : 'panel flex flex-col p-4'}>
      {/* header */}
      <div className={tab ? 'hidden' : 'mb-3 flex items-center gap-3'}>
        <Avatar speaking={streaming} />
        <div className="min-w-0 flex-1">
          <div className="font-extrabold text-slate-100">{t.coachName}</div>
          <div className="text-xs text-slate-400">
            {streaming ? (
              <span className="inline-flex items-center gap-1 text-indigo-300">
                <TypingDots /> {t.coachThinking}
              </span>
            ) : (
              t.coachTagline
            )}
          </div>
        </div>
      </div>

      {/* how much the professor says */}
      <div className={tab ? 'hidden' : 'mb-3 flex items-center justify-between gap-2'}>
        <DepthSwitch compact />
        <button
          onClick={() => setMoveFeedback(!moveFeedback)}
          title={t.moveFeedbackHint}
          className={`whitespace-nowrap rounded-lg px-2.5 py-1 text-[11px] font-bold ring-1 transition ${
            moveFeedback ? 'bg-indigo-500/20 text-indigo-100 ring-indigo-400/40' : 'text-slate-400 ring-white/10 hover:bg-white/5'
          }`}
        >
          {moveFeedback ? '💬' : '🔕'} {t.moveFeedback}
        </button>
        <VoiceToggle compact />
      </div>

      {/* notebook */}
      <div
        ref={scroller}
        className={
          tab
            ? 'thin-scroll flex min-h-0 flex-1 flex-col gap-2 overflow-y-auto overscroll-contain px-3 py-2.5'
            : 'thin-scroll flex max-h-[calc(100vh-290px)] min-h-[160px] flex-col gap-2 overflow-y-auto rounded-2xl bg-ink-900/90 p-3 ring-1 ring-white/10'
        }
      >
        {notes.length === 0 && (
          <p className="p-1 text-[14px] leading-7 text-slate-300">
            {mode === 'silent' ? t.silentModeMessage : t.notebookEmpty}
          </p>
        )}
        {notes.map((n) => (
          <Note
            key={n.id}
            note={n}
            t={t}
            canShow={!!n.arrows?.length && !n.streaming && n.fen === fen}
            shown={arrowsNote === n.id}
            onToggleArrows={() => toggleNoteArrows(n.id)}
            orientation={playerColor === 'b' ? 'black' : 'white'}
          />
        ))}
      </div>

      {/* on-demand questions */}
      {started && mode !== 'silent' && (
        <div className={tab ? 'shrink-0 border-t border-white/5 p-2' : 'mt-3'}>
          {tab ? (
            <div className="flex items-center gap-2">
              <div className="min-w-0 flex-1">
                <AskCoach />
              </div>
              <VoiceToggle compact />
            </div>
          ) : (
            <AskCoach />
          )}
        </div>
      )}
    </div>
  );
}

/** How much the professor says (used in the phone layout's Game tab). */
export function CoachSettings() {
  const moveFeedback = useGameStore((s) => s.moveFeedback);
  const setMoveFeedback = useGameStore((s) => s.setMoveFeedback);
  const { t } = useI18n();
  return (
    <div className="flex flex-wrap items-center justify-between gap-2">
      <DepthSwitch compact />
      <button
        onClick={() => setMoveFeedback(!moveFeedback)}
        title={t.moveFeedbackHint}
        className={`whitespace-nowrap rounded-lg px-2.5 py-1.5 text-xs font-bold ring-1 transition ${
          moveFeedback ? 'bg-indigo-500/20 text-indigo-100 ring-indigo-400/40' : 'text-slate-400 ring-white/10'
        }`}
      >
        {moveFeedback ? '💬' : '🔕'} {t.moveFeedback}
      </button>
      <div className="basis-full">
        <VoiceSettings />
      </div>
    </div>
  );
}

const KIND_STYLE = {
  move: 'border-slate-500/40',
  plan: 'border-indigo-400/70',
  opening: 'border-amber-400/80',
  answer: 'border-emerald-400/70',
  info: 'border-white/10',
  signin: 'border-indigo-400/70',
};

function Note({ note, t, canShow, shown, onToggleArrows, orientation }) {
  const [preview, setPreview] = useState(false);
  if (note.kind === 'signin') {
    return (
      <div className="animate-bubble-pop rounded-xl bg-indigo-500/10 p-3 ring-1 ring-indigo-400/25">
        <p className="text-sm leading-6 text-slate-200">🎓 {note.text}</p>
        <button onClick={() => useAuthStore.getState().openModal('register')} className="btn-brand mt-2 px-3 py-1.5 text-xs">
          {t.signIn}
        </button>
      </div>
    );
  }
  if (note.kind === 'question') {
    return (
      <div dir={dirOf(note.text)} className="ai-text ms-8 self-end rounded-xl rounded-ee-sm bg-indigo-500/20 px-3 py-2 text-sm text-indigo-50">
        <BidiContent text={note.text} />
      </div>
    );
  }

  const q = note.quality ? QUALITY[note.quality] : null;
  return (
    <div className={`animate-bubble-pop border-s-2 ps-3 ${KIND_STYLE[note.kind] || KIND_STYLE.info}`}>
      <div className="flex items-center gap-2 text-xs font-bold text-slate-400">
        {note.kind === 'opening' && <span className="text-amber-300">📖</span>}
        <span dir="ltr" className={note.kind === 'info' ? 'text-slate-400' : 'text-slate-200'}>
          {note.title}
        </span>
        {q && (
          <span className="rounded-md px-1.5 py-0.5 text-[10px]" style={{ background: `${q.color}26`, color: q.color }}>
            {q.emoji} {t.moveQuality[note.quality]}
          </span>
        )}
        <NotePlay note={note} />
      </div>
      {note.error ? (
        <p className="mt-1 text-sm text-red-300">{note.error}</p>
      ) : (
        (note.text || note.streaming) && (
          <p
            dir={dirOf(note.text)} className={`mt-1 ai-text whitespace-pre-wrap text-[14px] leading-7 ${
              note.preview ? 'italic text-slate-400' : 'text-slate-100'
            }`}
          >
            <BidiContent text={note.text} />
            {note.streaming && (
              <span className="ml-0.5 inline-block h-4 w-1.5 translate-y-0.5 animate-blink rounded-sm bg-indigo-300" />
            )}
          </p>
        )
      )}
      {!note.streaming && !note.error && (canShow || note.line) && (
        <div className="mt-1.5 flex flex-wrap gap-1.5">
          {canShow && (
            <button onClick={onToggleArrows} className={`rounded-lg px-2 py-1 text-[11px] font-bold ring-1 transition ${shown ? 'bg-indigo-500/25 text-indigo-100 ring-indigo-400/40' : 'text-indigo-200 ring-indigo-400/25 hover:bg-indigo-500/10'}`}>
              🎯 {shown ? t.hidePlan : t.showPlan}
            </button>
          )}
          {note.line && (
            <button onClick={() => setPreview(!preview)} className={`rounded-lg px-2 py-1 text-[11px] font-bold ring-1 transition ${preview ? 'bg-white/10 text-slate-100 ring-white/20' : 'text-slate-300 ring-white/10 hover:bg-white/5'}`}>
              ▶ {preview ? t.hidePreview : note.line.from === 'best' ? t.previewBetter : t.previewLine}
            </button>
          )}
        </div>
      )}
      {preview && note.line && <LinePreview line={note.line} orientation={orientation} labels={t.previewControls} />}
    </div>
  );
}

function Avatar({ speaking }) {
  return (
    <div className="relative shrink-0">
      {speaking && (
        <span className="absolute inset-0 -m-1 animate-glow-pulse rounded-full bg-indigo-500/40 blur-md" />
      )}
      <div
        className={`relative flex h-12 w-12 items-center justify-center rounded-full bg-gradient-to-br from-indigo-400 via-violet-500 to-fuchsia-600 text-2xl shadow-lg ${
          speaking ? 'ring-2 ring-indigo-300/70' : 'ring-1 ring-white/20'
        }`}
      >
        <span aria-hidden>♞</span>
      </div>
      <span
        className={`absolute -bottom-0.5 -left-0.5 h-3.5 w-3.5 rounded-full border-2 border-ink-800 ${
          speaking ? 'bg-emerald-400' : 'bg-slate-500'
        }`}
      />
    </div>
  );
}

function TypingDots() {
  return (
    <span className="inline-flex gap-0.5">
      {[0, 1, 2].map((i) => (
        <span
          key={i}
          className="h-1 w-1 animate-blink rounded-full bg-indigo-300"
          style={{ animationDelay: `${i * 0.15}s` }}
        />
      ))}
    </span>
  );
}
