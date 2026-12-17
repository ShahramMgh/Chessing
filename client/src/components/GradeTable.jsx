// Count of each move grade for White and Black (game report), chess.com style.
import { GRADE_ORDER } from '../analysis/moveQuality.js';
import { GRADE_STYLE, useGrades } from '../analysis/grades.js';

export default function GradeTable({ w, b, onPick }) {
  const g = useGrades();
  if (!w || !b) return null;
  return (
    <table className="w-full text-sm">
      <tbody>
        {GRADE_ORDER.map((k) => {
          const st = GRADE_STYLE[k];
          return (
            <tr key={k} className="border-t border-white/5" title={g.hint(k)}>
              <td className="fa-num w-12 py-1.5 text-center font-bold text-white">{w[k] ?? 0}</td>
              <td className="py-1.5 text-center">
                <button type="button" onClick={onPick ? () => onPick(k) : undefined} className={`inline-flex items-center gap-1.5 ${onPick ? 'hover:underline' : 'cursor-default'}`}>
                  <span className="inline-flex h-5 min-w-[20px] items-center justify-center rounded-full px-1 text-[10px] font-black text-[#14161f]" style={{ background: st.color }}>
                    {st.symbol}
                  </span>
                  <span className="text-slate-300">{g.name(k)}</span>
                </button>
              </td>
              <td className="fa-num w-12 py-1.5 text-center font-bold text-white">{b[k] ?? 0}</td>
            </tr>
          );
        })}
      </tbody>
    </table>
  );
}
