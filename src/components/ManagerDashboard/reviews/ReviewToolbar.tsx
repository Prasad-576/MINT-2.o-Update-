import { Search, X } from 'lucide-react';
import { ReviewFilters } from '@hooks/useReviewFilters';
import { Employee } from '../../../types/people';

interface ReviewToolbarProps {
  filters: ReviewFilters;
  setFilter: (key: keyof ReviewFilters, value: string) => void;
  clearFilters: () => void;
  hasActiveFilters: boolean;
  employees: Employee[];
  projects: string[];
}

const fieldClass =
  'px-2.5 py-1.5 text-[12px] rounded-lg border border-gray-200 bg-white text-gray-700 focus:outline-none focus:ring-2 focus:ring-teal-primary focus:border-transparent';

const ReviewToolbar = ({ filters, setFilter, clearFilters, hasActiveFilters, employees, projects }: ReviewToolbarProps) => (
  <div className="flex flex-col gap-2 mb-3">
    <div className="relative">
      <Search size={14} className="absolute left-2.5 top-1/2 -translate-y-1/2 text-gray-400" aria-hidden="true" />
      <input
        type="search"
        value={filters.q}
        onChange={(e) => setFilter('q', e.target.value)}
        placeholder="Search task, employee or project"
        aria-label="Search reviews"
        className={`${fieldClass} w-full pl-8`}
      />
    </div>

    <div className="flex flex-wrap items-center gap-2">
      <select value={filters.emp} onChange={(e) => setFilter('emp', e.target.value)} aria-label="Filter by employee" className={fieldClass}>
        <option value="">All employees</option>
        {employees.map((e) => (
          <option key={e.id} value={e.id}>{e.name}</option>
        ))}
      </select>

      <select value={filters.priority} onChange={(e) => setFilter('priority', e.target.value)} aria-label="Filter by priority" className={fieldClass}>
        <option value="">All priorities</option>
        <option value="High">High</option>
        <option value="Medium">Medium</option>
        <option value="Low">Low</option>
      </select>

      <select value={filters.project} onChange={(e) => setFilter('project', e.target.value)} aria-label="Filter by project" className={fieldClass}>
        <option value="">All projects</option>
        {projects.map((p) => (
          <option key={p} value={p}>{p}</option>
        ))}
      </select>

      <label className="flex items-center gap-1 text-[11px] text-gray-500">
        From
        <input type="date" value={filters.from} max={filters.to || undefined} onChange={(e) => setFilter('from', e.target.value)} className={fieldClass} />
      </label>
      <label className="flex items-center gap-1 text-[11px] text-gray-500">
        To
        <input type="date" value={filters.to} min={filters.from || undefined} onChange={(e) => setFilter('to', e.target.value)} className={fieldClass} />
      </label>

      <select value={filters.sort} onChange={(e) => setFilter('sort', e.target.value === 'oldest' ? '' : e.target.value)} aria-label="Sort reviews" className={`${fieldClass} ml-auto`}>
        <option value="oldest">Oldest waiting first</option>
        <option value="newest">Newest first</option>
        <option value="priority">Priority</option>
        <option value="deadline">Deadline</option>
      </select>

      {hasActiveFilters && (
        <button
          type="button"
          onClick={clearFilters}
          className="inline-flex items-center gap-1 text-[11px] font-semibold text-gray-500 hover:text-gray-900 px-2 py-1 rounded-md focus:outline-none focus-visible:ring-2 focus-visible:ring-teal-primary"
        >
          <X size={12} aria-hidden="true" /> Clear filters
        </button>
      )}
    </div>
  </div>
);

export default ReviewToolbar;
