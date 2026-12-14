import { useId, useMemo, useState } from 'react';
import { Search, AlertTriangle } from 'lucide-react';
import Avatar from '@components/Common/Avatar';
import WorkloadChip from './WorkloadChip';
import { useTeam } from '@hooks/useTeam';
import { useAppData } from '@hooks/useAppData';
import { workloadFor, isHeavyLoad } from '@utils/workload';

interface TeamChecklistProps {
  selected: string[];
  onChange: (ids: string[]) => void;
  error?: string;
  /** Heading text; defaults to "Assign to". */
  label?: string;
  /** Show the heavy-workload notice (on for task assignment). */
  workloadWarning?: boolean;
}

/** Pick one or more direct reports, with workload shown for each. */
const TeamChecklist = ({ selected, onChange, error, label = 'Assign to', workloadWarning = true }: TeamChecklistProps) => {
  const uid = useId();
  const { teamEmployees } = useTeam();
  const { state } = useAppData();
  const [query, setQuery] = useState('');

  const rows = useMemo(
    () => teamEmployees.map((emp) => ({ emp, load: workloadFor(emp.id, state.tasks) })),
    [teamEmployees, state.tasks]
  );
  const visible = rows.filter(({ emp }) => {
    const q = query.trim().toLowerCase();
    return !q || emp.name.toLowerCase().includes(q) || emp.role.toLowerCase().includes(q);
  });

  const allVisibleSelected = visible.length > 0 && visible.every(({ emp }) => selected.includes(emp.id));
  const toggle = (id: string) => onChange(selected.includes(id) ? selected.filter((s) => s !== id) : [...selected, id]);
  const toggleAll = () => {
    const ids = visible.map(({ emp }) => emp.id);
    onChange(allVisibleSelected ? selected.filter((s) => !ids.includes(s)) : Array.from(new Set([...selected, ...ids])));
  };

  const heavySelected = rows.filter(({ emp, load }) => selected.includes(emp.id) && isHeavyLoad(load.level));

  return (
    <div className="flex flex-col">
      <div className="flex items-center justify-between mb-2">
        <h3 id={`${uid}-label`} className="text-[11px] font-bold text-gray-900 uppercase tracking-wider">{label}</h3>
        <span className="text-[11px] text-gray-500">{selected.length} selected</span>
      </div>

      <div className="relative mb-2">
        <Search size={13} className="absolute left-2.5 top-1/2 -translate-y-1/2 text-gray-400" aria-hidden="true" />
        <input
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search team"
          aria-label="Search team members"
          className="w-full pl-8 pr-3 py-1.5 rounded-lg border border-gray-200 text-[12px] bg-white focus:outline-none focus:ring-2 focus:ring-teal-primary"
        />
      </div>

      <label className="flex items-center gap-2 px-1 py-1 text-[11px] font-semibold text-gray-600 cursor-pointer">
        <input type="checkbox" checked={allVisibleSelected} onChange={toggleAll} className="h-3.5 w-3.5 accent-teal-primary" />
        Select all{query ? ' shown' : ''}
      </label>

      <ul
        role="group"
        aria-labelledby={`${uid}-label`}
        aria-describedby={error ? `${uid}-error` : undefined}
        className={`max-h-[280px] overflow-y-auto rounded-lg border bg-white divide-y divide-gray-100 ${error ? 'border-red-300' : 'border-gray-200'}`}
      >
        {visible.length === 0 ? (
          <li className="p-4 text-center text-[11px] text-gray-500">{rows.length === 0 ? 'No team members found.' : 'No one matches that search.'}</li>
        ) : (
          visible.map(({ emp, load }) => (
            <li key={emp.id}>
              <label className="flex items-center gap-2 px-2.5 py-2 cursor-pointer hover:bg-gray-50 focus-within:bg-gray-50">
                <input
                  type="checkbox"
                  checked={selected.includes(emp.id)}
                  onChange={() => toggle(emp.id)}
                  className="h-3.5 w-3.5 accent-teal-primary focus-visible:ring-2 focus-visible:ring-teal-primary"
                />
                <Avatar initials={emp.avatarInitials} size="sm" className="bg-teal-primary/10 text-teal-hover font-bold shrink-0" />
                <span className="min-w-0 flex-1">
                  <span className="block text-[12px] font-bold text-gray-900 truncate">{emp.name}</span>
                  <span className="block text-[10px] text-gray-500 truncate">
                    {emp.role} · {load.active} active{load.overdue > 0 ? ` · ${load.overdue} overdue` : ''}
                  </span>
                </span>
                <WorkloadChip level={load.level} score={load.score} />
              </label>
            </li>
          ))
        )}
      </ul>
      {error && <p id={`${uid}-error`} className="text-[11px] text-red-600 font-medium mt-1">{error}</p>}

      {workloadWarning && heavySelected.length > 0 && (
        <div role="status" className="mt-2 flex gap-2 p-2.5 rounded-lg bg-amber-50 border border-amber-200 text-[11px] text-amber-900">
          <AlertTriangle size={14} className="shrink-0 mt-0.5 text-amber-600" aria-hidden="true" />
          <p>
            <strong>Heads up:</strong>{' '}
            {heavySelected.map(({ emp, load }) => `${emp.name} (${load.level})`).join(', ')}{' '}
            {heavySelected.length === 1 ? 'already has' : 'already have'} a lot on. You can still assign.
          </p>
        </div>
      )}
    </div>
  );
};

export default TeamChecklist;
