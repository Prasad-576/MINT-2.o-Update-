import { Search, List, LayoutGrid, X } from 'lucide-react';
import { AssignedFilters, AssignedSort } from '@hooks/useAssignedTaskFilters';
import { Employee } from '../../../types/people';
import { TaskStatus, Priority } from '../../../types/task';

const STATUSES: TaskStatus[] = ['Not Started', 'In Progress', 'Waiting Review', 'Changes Requested', 'Forwarded', 'Completed', 'Rejected', 'Cancelled'];

interface Props {
  filters: AssignedFilters;
  set: <K extends keyof AssignedFilters>(key: K, value: AssignedFilters[K]) => void;
  reset: () => void;
  hasActive: boolean;
  employees: Employee[];
  projects: string[];
  view: 'list' | 'board';
  onViewChange: (v: 'list' | 'board') => void;
}

const field = 'px-2.5 py-1.5 text-[12px] rounded-lg border border-gray-200 bg-white text-gray-700 focus:outline-none focus:ring-2 focus:ring-teal-primary';

const AssignedTasksToolbar = ({ filters, set, reset, hasActive, employees, projects, view, onViewChange }: Props) => (
  <div className="flex flex-wrap items-center gap-2 mb-3">
    <div className="relative flex-1 min-w-[200px]">
      <Search size={14} className="absolute left-2.5 top-1/2 -translate-y-1/2 text-gray-400" aria-hidden="true" />
      <input type="search" value={filters.q} onChange={(e) => set('q', e.target.value)} placeholder="Search task, assignee or project" aria-label="Search tasks" className={`${field} w-full pl-8`} />
    </div>
    <select value={filters.emp} onChange={(e) => set('emp', e.target.value)} aria-label="Filter by employee" className={field}>
      <option value="">All employees</option>
      {employees.map((e) => <option key={e.id} value={e.id}>{e.name}</option>)}
    </select>
    <select value={filters.status} onChange={(e) => set('status', e.target.value as AssignedFilters['status'])} aria-label="Filter by status" className={field}>
      <option value="">All statuses</option>
      {STATUSES.map((s) => <option key={s} value={s}>{s}</option>)}
    </select>
    <select value={filters.priority} onChange={(e) => set('priority', e.target.value as '' | Priority)} aria-label="Filter by priority" className={field}>
      <option value="">All priorities</option>
      <option value="High">High</option>
      <option value="Medium">Medium</option>
      <option value="Low">Low</option>
    </select>
    <select value={filters.project} onChange={(e) => set('project', e.target.value)} aria-label="Filter by project" className={field}>
      <option value="">All projects</option>
      {projects.map((p) => <option key={p} value={p}>{p}</option>)}
    </select>
    <label className="inline-flex items-center gap-1.5 text-[12px] text-gray-700 cursor-pointer">
      <input type="checkbox" checked={filters.overdueOnly} onChange={(e) => set('overdueOnly', e.target.checked)} className="h-3.5 w-3.5 accent-teal-primary" />
      Overdue only
    </label>
    <label className="inline-flex items-center gap-1.5 text-[12px] text-gray-700 cursor-pointer">
      <input type="checkbox" checked={filters.stalledOnly} onChange={(e) => set('stalledOnly', e.target.checked)} className="h-3.5 w-3.5 accent-teal-primary" />
      Due in 48h, no progress
    </label>
    <select value={filters.sort} onChange={(e) => set('sort', e.target.value as AssignedSort)} aria-label="Sort tasks" className={field}>
      <option value="deadline">Deadline</option>
      <option value="newest">Newest</option>
      <option value="priority">Priority</option>
      <option value="progress">Progress</option>
    </select>
    {hasActive && (
      <button type="button" onClick={reset} className="inline-flex items-center gap-1 text-[11px] font-semibold text-gray-500 hover:text-gray-900 px-2 py-1 rounded focus:outline-none focus-visible:ring-2 focus-visible:ring-teal-primary">
        <X size={12} aria-hidden="true" /> Clear
      </button>
    )}
    <div role="group" aria-label="View" className="ml-auto inline-flex rounded-lg border border-gray-200 bg-white p-0.5">
      {(['list', 'board'] as const).map((v) => {
        const Icon = v === 'list' ? List : LayoutGrid;
        return (
          <button
            key={v}
            type="button"
            aria-pressed={view === v}
            onClick={() => onViewChange(v)}
            className={`inline-flex items-center gap-1 px-2.5 py-1 text-[11px] font-semibold rounded-md focus:outline-none focus-visible:ring-2 focus-visible:ring-teal-primary ${view === v ? 'bg-teal-primary text-white' : 'text-gray-600 hover:bg-gray-50'}`}
          >
            <Icon size={12} aria-hidden="true" /> {v === 'list' ? 'List' : 'Board'}
          </button>
        );
      })}
    </div>
  </div>
);

export default AssignedTasksToolbar;
