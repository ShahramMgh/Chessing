import { useGameStore } from '../store/gameStore.js';

// The answer to the Threats button: the opponent's threat (with the red arrow +
// endangered-square glow), or a short "no serious threat" note that fades out.
export default function ThreatBanner() {
  const threat = useGameStore((s) => s.threat);
  if (!threat) return null;

  const tone = threat.none
    ? 'bg-ink-800/95 text-slate-100 ring-white/15'
    : 'bg-gradient-to-b from-red-500 to-red-600 text-white shadow-[0_12px_30px_-8px_rgba(239,68,68,0.7)] ring-white/25';
  return (
    <div className="pointer-events-none absolute inset-x-0 top-3 z-30 flex justify-center px-3">
      <div dir="auto" className={`animate-toast-in flex items-center gap-2 rounded-2xl px-4 py-2 text-sm font-bold ring-1 ${tone}`}>
        <span className="text-base drop-shadow">{threat.none ? '✅' : '⚠️'}</span>
        <span>{threat.message}</span>
        {threat.san && (
          <span dir="ltr" className="rounded-md bg-black/20 px-1.5 py-0.5 font-mono text-xs">
            {threat.san}
          </span>
        )}
      </div>
    </div>
  );
}
