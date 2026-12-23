import { usePrefs } from '../store/prefsStore.js';
import { useGameStore } from '../store/gameStore.js';
import { useStrings } from '../lib/strings.js';
import { THEMES, BOARDS, PIECE_SETS, SOUND_PACKS, pieceUrl } from '../lib/themes.js';
import { sfx } from '../lib/sound.js';
import { confetti } from '../lib/confetti.js';
import ChessBoardView from '../components/ui/ChessBoardView.jsx';
import Toggle from '../components/ui/Toggle.jsx';
import { VoiceSettings } from '../components/CoachVoice.jsx';
import { DepthSwitch } from '../components/SettingsMenu.jsx';
import { LEVEL_KEYS, levelParams, setEngineLevel, useEngineLevel } from '../analysis/engineLevels.js';

const S = {
  en: {
    title: 'Appearance & sound',
    subtitle: 'Make the board yours. Changes apply instantly and are saved in this browser.',
    preview: 'Preview',
    theme: 'Interface theme',
    board: 'Board',
    pieces: 'Pieces',
    sound: 'Move sounds',
    effects: 'Effects',
    animations: 'Animations',
    animationsHint: 'Piece glide, transitions and confetti',
    coords: 'Board coordinates',
    premove: 'Premoves',
    premoveHint: 'Make your next move while the opponent thinks; it plays as soon as it is your turn',
    speed: 'Piece speed',
    fast: 'Fast',
    slow: 'Smooth',
    coaching: 'Coaching',
    engine: 'Analysis engine (Stockfish)',
    engineHint: 'How deeply Stockfish checks every move in game reviews and famous games. Deeper is more accurate but takes longer; a finished analysis is kept.',
    levels: { quick: ['Quick', 'Under a minute per game'], standard: ['Standard', '1–3 minutes per game, spots the only good moves'], deep: ['Deep', '3–8 minutes per game, strong analysis'], max: ['Maximum', '10 minutes or more, the most accurate'] },
    depthLabel: 'depth {d}',
    reset: 'Reset to defaults',
    tryConfetti: 'Try confetti',
    themes: { light: 'Light', paper: 'Paper', midnight: 'Midnight', ocean: 'Ocean', forest: 'Forest', royal: 'Royal', ember: 'Ember', rose: 'Rose', graphite: 'Graphite' },
    boards: { paper: 'Paper', green: 'Tournament', brown: 'Classic wood', walnut: 'Walnut', blue: 'Blue', ice: 'Ice', purple: 'Amethyst', coral: 'Coral', slate: 'Slate', night: 'Night' },
    sounds: { wood: 'Wooden', classic: 'Classic', soft: 'Soft', arcade: 'Arcade', off: 'Silent' },
    credits: 'Piece sets from the Lichess project (GPL, Apache, MIT and CC BY licences).',
  },
  fr: {
    title: 'Apparence et son',
    subtitle: "Personnalise l'échiquier. Les changements s'appliquent tout de suite et sont enregistrés dans ce navigateur.",
    preview: 'Aperçu',
    theme: "Thème de l'interface",
    board: 'Échiquier',
    pieces: 'Pièces',
    sound: 'Sons des coups',
    effects: 'Effets',
    animations: 'Animations',
    animationsHint: 'Glissement des pièces, transitions et confettis',
    coords: 'Coordonnées',
    premove: 'Prémouvements',
    premoveHint: 'Joue ton prochain coup pendant que l’adversaire réfléchit ; il part dès que c’est ton tour',
    speed: 'Vitesse des pièces',
    fast: 'Rapide',
    slow: 'Fluide',
    coaching: 'Coaching',
    engine: 'Moteur d’analyse (Stockfish)',
    engineHint: 'La profondeur à laquelle Stockfish vérifie chaque coup dans les revues de partie et les parties célèbres. Plus profond est plus juste mais plus long ; une analyse terminée est conservée.',
    levels: { quick: ['Rapide', 'Moins d’une minute par partie'], standard: ['Standard', '1 à 3 minutes par partie, repère les seuls bons coups'], deep: ['Profonde', '3 à 8 minutes par partie, analyse solide'], max: ['Maximale', '10 minutes ou plus, la plus précise'] },
    depthLabel: 'profondeur {d}',
    reset: 'Réinitialiser',
    tryConfetti: 'Essayer les confettis',
    themes: { light: 'Clair', paper: 'Papier', midnight: 'Minuit', ocean: 'Océan', forest: 'Forêt', royal: 'Royal', ember: 'Braise', rose: 'Rose', graphite: 'Graphite' },
    boards: { paper: 'Papier', green: 'Tournoi', brown: 'Bois classique', walnut: 'Noyer', blue: 'Bleu', ice: 'Glace', purple: 'Améthyste', coral: 'Corail', slate: 'Ardoise', night: 'Nuit' },
    sounds: { wood: 'Bois', classic: 'Classique', soft: 'Doux', arcade: 'Arcade', off: 'Silencieux' },
    credits: 'Jeux de pièces du projet Lichess (licences GPL, Apache, MIT et CC BY).',
  },
  fa: {
    title: 'ظاهر و صدا',
    subtitle: 'صفحه را مال خودت کن. تغییرات فوری اعمال و در همین مرورگر ذخیره می‌شوند.',
    preview: 'پیش‌نمایش',
    theme: 'پوستهٔ برنامه',
    board: 'صفحه',
    pieces: 'مهره‌ها',
    sound: 'صدای حرکت‌ها',
    effects: 'جلوه‌ها',
    animations: 'انیمیشن‌ها',
    animationsHint: 'حرکت نرم مهره‌ها، گذارها و کاغذرنگی',
    coords: 'مختصات صفحه',
    premove: 'پیش‌حرکت',
    premoveHint: 'حرکت بعدی را وقتی حریف فکر می‌کند بزن؛ به محض رسیدن نوبتت اجرا می‌شود',
    speed: 'سرعت مهره‌ها',
    fast: 'سریع',
    slow: 'نرم',
    coaching: 'مربی‌گری',
    engine: 'موتور تحلیل (استاک‌فیش)',
    engineHint: 'استاک‌فیش در مرور بازی و بازی‌های مشهور هر حرکت را تا چه عمقی بررسی کند. عمیق‌تر دقیق‌تر است ولی بیشتر طول می‌کشد؛ تحلیلِ تمام‌شده نگه داشته می‌شود.',
    levels: { quick: ['سریع', 'کمتر از یک دقیقه برای هر بازی'], standard: ['استاندارد', '۱ تا ۳ دقیقه برای هر بازی، حرکت‌های تنها را می‌بیند'], deep: ['عمیق', '۳ تا ۸ دقیقه برای هر بازی، تحلیل قوی'], max: ['حداکثر', '۱۰ دقیقه یا بیشتر، دقیق‌ترین'] },
    depthLabel: 'عمق {d}',
    reset: 'بازگشت به پیش‌فرض',
    tryConfetti: 'امتحان کاغذرنگی',
    themes: { light: 'روشن', paper: 'کاغذی', midnight: 'نیمه‌شب', ocean: 'اقیانوس', forest: 'جنگل', royal: 'سلطنتی', ember: 'اخگر', rose: 'رز', graphite: 'گرافیت' },
    boards: { paper: 'کاغذی', green: 'مسابقه', brown: 'چوب کلاسیک', walnut: 'گردو', blue: 'آبی', ice: 'یخ', purple: 'یاقوت', coral: 'مرجان', slate: 'سنگ', night: 'شب' },
    sounds: { wood: 'چوبی', classic: 'کلاسیک', soft: 'نرم', arcade: 'آرکید', off: 'بی‌صدا' },
    credits: 'مهره‌ها از پروژهٔ Lichess (مجوزهای GPL، Apache، MIT و CC BY).',
  },
};

// A position with a capture, a check and the last move highlighted, to show everything at once.
const PREVIEW_FEN = 'r1bqk2r/pppp1Bpp/2n2n2/2b1p3/4P3/5N2/PPPP1PPP/RNBQK2R b KQkq - 0 4';

export default function Settings() {
  const s = useStrings(S);
  const p = usePrefs();
  const game = useGameStore();

  return (
    <div className="grid gap-5 lg:grid-cols-[minmax(0,420px)_1fr]">
      <aside className="lg:sticky lg:top-4 lg:self-start">
        <div className="panel p-4">
          <div className="panel-label">{s.preview}</div>
          <ChessBoardView drawable={false} fen={PREVIEW_FEN} lastMove={{ from: 'c4', to: 'f7' }} arrows={[['e1', 'g1']]} />
          <div className="mt-3 flex gap-2">
            <button className="btn-ghost flex-1" onClick={() => sfx.preview(p.soundPack)}>
              🔊 {s.sounds[p.soundPack]}
            </button>
            <button className="btn-ghost flex-1" onClick={() => confetti()}>
              🎉 {s.tryConfetti}
            </button>
          </div>
        </div>
      </aside>

      <div className="flex flex-col gap-5">
        <header>
          <h1 className="text-2xl font-extrabold text-white">{s.title}</h1>
          <p className="mt-1 text-sm text-slate-400">{s.subtitle}</p>
        </header>

        <Block title={s.theme}>
          <div className="grid grid-cols-3 gap-3 sm:grid-cols-5 xl:grid-cols-9">
            {Object.entries(THEMES).map(([k, th]) => (
              <Choice key={k} active={p.theme === k} onClick={() => p.set(k === 'paper' ? { theme: k, board: 'paper', pieces: 'merida' } : { theme: k })} label={s.themes[k]}>
                <div className="h-14 overflow-hidden rounded-lg" style={{ background: th.ink[1] }}>
                  <div
                    className="h-full w-full"
                    style={{ background: `radial-gradient(60px 40px at 20% 0%, ${th.glow[0]}aa, transparent 70%), radial-gradient(60px 40px at 100% 100%, ${th.glow[1]}66, transparent 70%)` }}
                  >
                    <div className="flex h-full items-end gap-1 p-2">
                      <span className="h-2 w-8 rounded-full" style={{ background: th.glow[0] }} />
                      <span className="h-2 w-4 rounded-full bg-white/30" />
                    </div>
                  </div>
                </div>
              </Choice>
            ))}
          </div>
        </Block>

        <Block title={s.board}>
          <div className="grid grid-cols-3 gap-3 sm:grid-cols-5 xl:grid-cols-10">
            {Object.entries(BOARDS).map(([k, b]) => (
              <Choice key={k} active={p.board === k} onClick={() => p.set({ board: k })} label={s.boards[k]}>
                <div className="grid aspect-square grid-cols-4 overflow-hidden rounded-lg">
                  {Array.from({ length: 16 }, (_, i) => (
                    <span key={i} style={{ background: (Math.floor(i / 4) + i) % 2 ? b.dark : b.light }} />
                  ))}
                </div>
              </Choice>
            ))}
          </div>
        </Block>

        <Block title={s.pieces}>
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 xl:grid-cols-7">
            {PIECE_SETS.map((set) => (
              <Choice key={set} active={p.pieces === set} onClick={() => p.set({ pieces: set })} label={set}>
                <div className="grid h-14 grid-cols-4 items-center overflow-hidden rounded-lg px-1" style={{ background: BOARDS[p.board].light }}>
                  {['wK', 'wN', 'bQ', 'bB'].map((c) => (
                    <img key={c} src={pieceUrl(set, c)} alt="" className="aspect-square w-full min-w-0" loading="lazy" />
                  ))}
                </div>
              </Choice>
            ))}
          </div>
          <p className="mt-3 text-[11px] text-slate-500">{s.credits}</p>
        </Block>

        <Block title={s.sound}>
          <div className="flex flex-wrap gap-2">
            {SOUND_PACKS.map((k) => (
              <button
                key={k}
                onClick={() => {
                  p.set({ soundPack: k });
                  sfx.preview(k);
                  if (k !== 'off' && !game.soundOn) game.setSoundOn(true);
                }}
                aria-pressed={p.soundPack === k}
                className={`rounded-xl px-4 py-2.5 text-sm font-bold ring-1 transition ${
                  p.soundPack === k ? 'bg-indigo-500 text-snow ring-indigo-400' : 'bg-white/[0.03] text-slate-300 ring-white/10 hover:bg-white/[0.07]'
                }`}
              >
                {k === 'off' ? '🔇' : '🔊'} {s.sounds[k]}
              </button>
            ))}
          </div>
        </Block>

        <div className="grid gap-5 md:grid-cols-2">
          <Block title={s.effects}>
            <div className="flex flex-col gap-4">
              <Toggle label={s.animations} hint={s.animationsHint} on={p.animations} onChange={(v) => p.set({ animations: v })} />
              <Toggle label={s.coords} on={p.coords} onChange={(v) => p.set({ coords: v })} />
              <Toggle label={s.premove} hint={s.premoveHint} on={p.premove} onChange={(v) => p.set({ premove: v })} />
              <VoiceSettings />
              <label className="flex flex-col gap-2">
                <span className="text-sm font-semibold text-slate-200">{s.speed}</span>
                <input
                  type="range"
                  min="80"
                  max="450"
                  step="10"
                  value={p.moveSpeed}
                  onChange={(e) => p.set({ moveSpeed: +e.target.value })}
                  style={{ '--range-progress': `${((p.moveSpeed - 80) / 370) * 100}%` }}
                />
                <span className="flex justify-between text-[11px] text-slate-500">
                  <span>{s.fast}</span>
                  <span>{s.slow}</span>
                </span>
              </label>
            </div>
          </Block>
          <Block title={s.coaching}>
            <DepthSwitch />
          </Block>
        </div>

        <Block title={s.engine}>
          <EngineLevelPicker s={s} />
        </Block>

        <div>
          <button className="btn-ghost" onClick={() => p.reset()}>
            ↺ {s.reset}
          </button>
        </div>
      </div>
    </div>
  );
}

function Block({ title, children }) {
  return (
    <section className="panel p-5">
      <h2 className="mb-4 text-sm font-bold uppercase tracking-[0.12em] text-slate-300">{title}</h2>
      {children}
    </section>
  );
}

function Choice({ active, onClick, label, children }) {
  return (
    <button
      onClick={onClick}
      aria-pressed={active}
      className={`group flex flex-col gap-2 rounded-xl p-2 text-start ring-1 transition ${
        active ? 'bg-indigo-500/15 ring-2 ring-indigo-400' : 'bg-white/[0.02] ring-white/10 hover:bg-white/[0.06]'
      }`}
    >
      {children}
      <span className={`truncate text-xs font-semibold capitalize ${active ? 'text-white' : 'text-slate-400 group-hover:text-slate-200'}`}>
        {active && '✓ '}
        {label}
      </span>
    </button>
  );
}

function EngineLevelPicker({ s }) {
  const level = useEngineLevel();
  return (
    <div>
      <div className="grid grid-cols-2 gap-2 md:grid-cols-4">
        {LEVEL_KEYS.map((k) => {
          const [name, hint] = s.levels[k];
          const on = level === k;
          return (
            <button
              key={k}
              onClick={() => setEngineLevel(k)}
              aria-pressed={on}
              className={`flex flex-col items-start gap-1 rounded-xl p-3 text-start ring-1 transition ${
                on ? 'bg-indigo-500/15 ring-2 ring-indigo-400' : 'bg-white/[0.03] ring-white/10 hover:bg-white/[0.07]'
              }`}
            >
              <span className={`text-sm font-bold ${on ? 'text-white' : 'text-slate-200'}`}>
                {on && '✓ '}
                {name}
              </span>
              <span className="fa-num font-mono text-[11px] text-indigo-300">{s.depthLabel.replace('{d}', levelParams(k).depth)}</span>
              <span className="text-[11px] leading-4 text-slate-400">{hint}</span>
            </button>
          );
        })}
      </div>
      <p className="mt-3 text-xs leading-5 text-slate-500">{s.engineHint}</p>
    </div>
  );
}
