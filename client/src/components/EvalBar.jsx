import { useGameStore } from '../store/gameStore.js';
import { useI18n } from '../lib/useI18n.js';
import EvalBarView from './ui/EvalBarView.jsx';

// Training eval bar, fed by the live Stockfish evaluation.
export default function EvalBar() {
  const evalCp = useGameStore((s) => s.evalCp);
  const evalMate = useGameStore((s) => s.evalMate);
  const playerColor = useGameStore((s) => s.playerColor);
  const { t } = useI18n();
  return <EvalBarView cp={evalCp} mate={evalMate} flip={playerColor === 'b'} t={t} />;
}
