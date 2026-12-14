import { ReportSummary } from '@services/reportService';

interface CardDef { key: keyof ReportSummary; label: string; format: (v: number) => string; kind: 'count' | 'pct' | 'hours'; hint?: string }

const CARDS: CardDef[] = [
  { key: 'assigned', label: 'Tasks assigned', format: String, kind: 'count' },
  { key: 'completed', label: 'Completed', format: String, kind: 'count' },
  { key: 'completionRate', label: 'Completion rate', format: (v) => `${v}%`, kind: 'pct', hint: 'of tasks assigned in the period' },
  { key: 'onTimePct', label: 'On time', format: (v) => `${v}%`, kind: 'pct', hint: 'of tasks completed in the period' },
  { key: 'avgTurnaroundHours', label: 'Review turnaround', format: (v) => `${v} h`, kind: 'hours', hint: 'average, submit to review' },
  { key: 'overdueNow', label: 'Overdue now', format: String, kind: 'count', hint: 'live count' },
  { key: 'reworkRate', label: 'Rework rate', format: (v) => `${v}%`, kind: 'pct', hint: 'submissions that needed changes' },
  { key: 'totalHours', label: 'Total hours', format: (v) => `${v} h`, kind: 'hours', hint: 'from time entries' },
];

const delta = (cur: number | null, prev: number | null, kind: CardDef['kind']): string => {
  if (cur === null || prev === null) return 'no previous data';
  const d = Math.round((cur - prev) * 10) / 10;
  if (d === 0) return 'no change vs previous period';
  const unit = kind === 'pct' ? ' pts' : kind === 'hours' ? ' h' : '';
  return `${d > 0 ? '▲ +' : '▼ '}${d}${unit} vs previous period`;
};

interface Props { current: ReportSummary; previous: ReportSummary; previousHasData: boolean; showHours: boolean; prevLabel: string }

/** Summary cards with the change against the previous period of the same length. */
const SummaryCards = ({ current, previous, previousHasData, showHours, prevLabel }: Props) => (
  <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 mb-5">
    {CARDS.filter((c) => c.key !== 'totalHours' || showHours).map((c) => {
      const cur = current[c.key];
      // Overdue is a live snapshot, so there is no previous value to compare.
      const prev = c.key === 'overdueNow' || !previousHasData ? null : previous[c.key];
      return (
        <div key={c.key} className="rounded-xl border border-gray-100 bg-white p-3 break-inside-avoid">
          <p className="text-[11px] font-semibold text-gray-500 uppercase tracking-wide">{c.label}</p>
          <p className="text-xl font-bold text-gray-900 mt-0.5">{cur === null ? '—' : c.format(cur)}</p>
          {c.hint && <p className="text-[10px] text-gray-400">{c.hint}</p>}
          <p className="text-[11px] text-gray-600 mt-1" title={`Previous period: ${prevLabel}`}>{delta(cur, prev, c.kind)}</p>
        </div>
      );
    })}
  </div>
);

export default SummaryCards;
