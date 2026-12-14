import { Link } from 'react-router-dom';
import { AlertTriangle, CheckCircle2, ChevronRight } from 'lucide-react';
import { AttentionRow, AttentionTone } from '@hooks/useManagerDashboard';

const toneStyles: Record<AttentionTone, string> = {
  red: 'bg-red-100 text-red-700',
  amber: 'bg-amber-100 text-amber-800',
  neutral: 'bg-gray-100 text-gray-700',
};

/** What needs the manager now. Each row links to the matching filtered list; rows with zero are hidden. */
const AttentionPanel = ({ rows }: { rows: AttentionRow[] }) => (
  <section aria-labelledby="attention-heading" className="bg-white rounded-xl border border-gray-200/80 shadow-xs mb-6">
    <div className="flex items-center gap-2 px-5 pt-4 pb-3 border-b border-gray-100">
      <AlertTriangle size={17} className="text-amber-600" aria-hidden="true" />
      <h2 id="attention-heading" className="text-base font-bold text-gray-900">Attention</h2>
    </div>
    {rows.length === 0 ? (
      <p className="flex items-center gap-2 px-5 py-4 text-[13px] text-gray-600">
        <CheckCircle2 size={16} className="text-green-600" aria-hidden="true" /> Nothing needs your attention
      </p>
    ) : (
      <ul className="divide-y divide-gray-100">
        {rows.map((r) => (
          <li key={r.key}>
            <Link
              to={r.href}
              className="flex items-center gap-3 px-5 py-2.5 hover:bg-gray-50 focus:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-teal-primary"
            >
              <span className={`min-w-[2rem] text-center text-[13px] font-bold px-2 py-0.5 rounded-md ${toneStyles[r.tone]}`}>{r.count}</span>
              <span className="flex-1 min-w-0">
                <span className="block text-[13px] font-semibold text-gray-900">{r.label}</span>
                {r.detail && <span className="block text-[11px] text-gray-500">{r.detail}</span>}
              </span>
              <ChevronRight size={16} className="text-gray-400 shrink-0" aria-hidden="true" />
            </Link>
          </li>
        ))}
      </ul>
    )}
  </section>
);

export default AttentionPanel;
