import { Search, LayoutGrid, List, X, Download } from 'lucide-react';
import { DirectoryFilters, DirectorySort } from '@hooks/useEmployeeDirectory';
import { WorkloadLevel } from '@utils/workload';

interface Props {
  filters: DirectoryFilters;
  set: <K extends keyof DirectoryFilters>(key: K, value: DirectoryFilters[K]) => void;
  reset: () => void;
  hasActive: boolean;
  roles: string[];
  view: 'cards' | 'table';
  onViewChange: (v: 'cards' | 'table') => void;
  onExport: () => void;
}

const selectCls = 'px-2.5 py-2 text-[12px] rounded-lg border border-gray-200 bg-white focus:outline-none focus:ring-2 focus:ring-teal-primary';
const LEVELS: WorkloadLevel[] = ['Light', 'Balanced', 'Heavy', 'Overloaded'];
const SORTS: { value: DirectorySort; label: string }[] = [
  { value: 'name', label: 'Name (A–Z)' },
  { value: 'workload', label: 'Workload (highest)' },
  { value: 'onTime', label: 'On-time rate (highest)' },
  { value: 'active', label: 'Active tasks (most)' },
];

const EmployeeDirectoryToolbar = ({ filters, set, reset, hasActive, roles, view, onViewChange, onExport }: Props) => (
  <div className="flex flex-wrap items-center gap-2 mb-4">
    <div className="relative flex-1 min-w-[200px]">
      <Search size={14} className="absolute left-2.5 top-1/2 -translate-y-1/2 text-gray-400" aria-hidden="true" />
      <input
        type="search"
        value={filters.q}
        onChange={(e) => set('q', e.target.value)}
        placeholder="Search name, email or role"
        aria-label="Search team"
        className={`${selectCls} w-full pl-8`}
      />
    </div>
    <select value={filters.role} onChange={(e) => set('role', e.target.value)} aria-label="Filter by role" className={selectCls}>
      <option value="">All roles</option>
      {roles.map((r) => <option key={r} value={r}>{r}</option>)}
    </select>
    <select value={filters.workload} onChange={(e) => set('workload', e.target.value as DirectoryFilters['workload'])} aria-label="Filter by workload" className={selectCls}>
      <option value="">Any workload</option>
      {LEVELS.map((l) => <option key={l} value={l}>{l}</option>)}
      <option value="heavy">Heavy or Overloaded</option>
    </select>
    <select value={filters.sort} onChange={(e) => set('sort', e.target.value as DirectorySort)} aria-label="Sort by" className={selectCls}>
      {SORTS.map((s) => <option key={s.value} value={s.value}>Sort: {s.label}</option>)}
    </select>
    {hasActive && (
      <button type="button" onClick={reset} className="inline-flex items-center gap-1 text-[12px] font-semibold text-gray-600 hover:text-gray-900 px-2 py-2 rounded-lg focus:outline-none focus-visible:ring-2 focus-visible:ring-teal-primary">
        <X size={13} aria-hidden="true" /> Clear
      </button>
    )}
    <div className="flex rounded-lg border border-gray-200 overflow-hidden" role="group" aria-label="View">
      {(['cards', 'table'] as const).map((v) => (
        <button
          key={v}
          type="button"
          onClick={() => onViewChange(v)}
          aria-pressed={view === v}
          className={`inline-flex items-center gap-1 px-2.5 py-2 text-[12px] font-semibold focus:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-teal-primary ${view === v ? 'bg-teal-primary text-white' : 'bg-white text-gray-600 hover:bg-gray-50'}`}
        >
          {v === 'cards' ? <LayoutGrid size={13} aria-hidden="true" /> : <List size={13} aria-hidden="true" />}
          {v === 'cards' ? 'Cards' : 'Table'}
        </button>
      ))}
    </div>
    <button type="button" onClick={onExport} className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-[12px] font-bold text-teal-primary bg-teal-primary/5 hover:bg-teal-primary/10 focus:outline-none focus-visible:ring-2 focus-visible:ring-teal-primary">
      <Download size={13} aria-hidden="true" /> Export team CSV
    </button>
  </div>
);

export default EmployeeDirectoryToolbar;
