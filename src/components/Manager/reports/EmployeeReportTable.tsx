import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowDown, ArrowUp } from 'lucide-react';
import WorkloadChip from '../WorkloadChip';
import { EmployeeReportRow } from '@services/reportService';

type Key = 'name' | 'assigned' | 'completed' | 'onTimePct' | 'avgRating' | 'workload' | 'hours';
const WORKLOAD_RANK = { Light: 0, Balanced: 1, Heavy: 2, Overloaded: 3 } as const;

const COLS: { key: Key; label: string; numeric: boolean }[] = [
  { key: 'name', label: 'Name', numeric: false },
  { key: 'assigned', label: 'Assigned', numeric: true },
  { key: 'completed', label: 'Completed', numeric: true },
  { key: 'onTimePct', label: 'On time', numeric: true },
  { key: 'avgRating', label: 'Avg rating', numeric: true },
  { key: 'workload', label: 'Workload', numeric: false },
  { key: 'hours', label: 'Hours', numeric: true },
];

const value = (r: EmployeeReportRow, k: Key): number | string => (k === 'workload' ? WORKLOAD_RANK[r.workload] : k === 'name' ? r.name : r[k] ?? -1);

/** Sortable per-employee table; the totals row adds up to the summary cards. */
const EmployeeReportTable = ({ rows, showHours }: { rows: EmployeeReportRow[]; showHours: boolean }) => {
  const navigate = useNavigate();
  const [sort, setSort] = useState<{ key: Key; dir: 1 | -1 }>({ key: 'completed', dir: -1 });
  const cols = COLS.filter((c) => c.key !== 'hours' || showHours);
  const sorted = [...rows].sort((a, b) => {
    const va = value(a, sort.key), vb = value(b, sort.key);
    const c = typeof va === 'string' ? va.localeCompare(String(vb)) : va - (vb as number);
    return c * sort.dir || a.name.localeCompare(b.name);
  });
  const sum = (k: 'assigned' | 'completed' | 'hours') => Math.round(rows.reduce((n, r) => n + r[k], 0) * 10) / 10;

  if (rows.length === 0) return <p className="py-8 text-center text-[12px] text-gray-500">No employees selected.</p>;

  return (
    <div className="overflow-x-auto">
      <table className="w-full min-w-[640px] text-[12px]">
        <caption className="sr-only">Employee results for the selected period. Select a column header to sort.</caption>
        <thead className="bg-gray-50 border-y border-gray-100">
          <tr>
            {cols.map((c) => {
              const active = sort.key === c.key;
              return (
                <th key={c.key} scope="col" aria-sort={active ? (sort.dir === 1 ? 'ascending' : 'descending') : 'none'} className={`px-3 py-2 font-bold text-gray-500 ${c.numeric ? 'text-right' : 'text-left'}`}>
                  <button
                    type="button"
                    onClick={() => setSort((s) => ({ key: c.key, dir: s.key === c.key ? (s.dir === 1 ? -1 : 1) : c.numeric ? -1 : 1 }))}
                    className="inline-flex items-center gap-0.5 uppercase tracking-wide text-[11px] rounded focus:outline-none focus-visible:ring-2 focus-visible:ring-teal-primary"
                  >
                    {c.label}
                    {active && (sort.dir === 1 ? <ArrowUp size={11} aria-hidden="true" /> : <ArrowDown size={11} aria-hidden="true" />)}
                  </button>
                </th>
              );
            })}
          </tr>
        </thead>
        <tbody className="divide-y divide-gray-100">
          {sorted.map((r) => (
            <tr
              key={r.employeeId}
              tabIndex={0}
              onClick={() => navigate(`/manager/employees/${r.employeeId}`)}
              onKeyDown={(e) => { if (e.key === 'Enter') navigate(`/manager/employees/${r.employeeId}`); }}
              aria-label={`Open ${r.name}'s profile`}
              className="cursor-pointer hover:bg-gray-50 focus:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-teal-primary"
            >
              <td className="px-3 py-2 font-semibold text-gray-900">{r.name}</td>
              <td className="px-3 py-2 text-right">{r.assigned}</td>
              <td className="px-3 py-2 text-right">{r.completed}</td>
              <td className="px-3 py-2 text-right">{r.onTimePct === null ? '—' : `${r.onTimePct}%`}</td>
              <td className="px-3 py-2 text-right">{r.avgRating === null ? '—' : `${r.avgRating} / 5`}</td>
              <td className="px-3 py-2"><WorkloadChip level={r.workload} /></td>
              {showHours && <td className="px-3 py-2 text-right">{r.hours}</td>}
            </tr>
          ))}
        </tbody>
        <tfoot className="border-t-2 border-gray-200 font-bold text-gray-900">
          <tr>
            <th scope="row" className="px-3 py-2 text-left">Total</th>
            <td className="px-3 py-2 text-right">{sum('assigned')}</td>
            <td className="px-3 py-2 text-right">{sum('completed')}</td>
            <td colSpan={3} />
            {showHours && <td className="px-3 py-2 text-right">{sum('hours')}</td>}
          </tr>
        </tfoot>
      </table>
    </div>
  );
};

export default EmployeeReportTable;
