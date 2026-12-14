import { motion } from 'framer-motion';
import { Search, X, RotateCcw, LayoutGrid, Kanban } from 'lucide-react';

export type TaskTab = 'All' | 'Active' | 'Pending' | 'Completed';
export type TaskSortOption = 'due' | 'priority' | 'recent' | 'progress';

export interface TaskToolbarProps {
  activeTab: TaskTab;
  onTabChange: (tab: TaskTab) => void;
  searchQuery: string;
  onSearchChange: (q: string) => void;
  sortOption: TaskSortOption;
  onSortChange: (sort: TaskSortOption) => void;
  priorityFilter: string;
  onPriorityChange: (p: string) => void;
  projectFilter: string;
  onProjectChange: (proj: string) => void;
  assignedByFilter: string;
  onAssignedByChange: (assigner: string) => void;
  availableProjects: string[];
  availableAssigners: string[];
  resultCount: number;
  hasActiveFilters: boolean;
  onClearFilters: () => void;
  viewMode: 'list' | 'board';
  onViewModeChange: (v: 'list' | 'board') => void;
}

const tabs: TaskTab[] = ['All', 'Active', 'Pending', 'Completed'];

const TaskToolbar = ({
  activeTab,
  onTabChange,
  searchQuery,
  onSearchChange,
  sortOption,
  onSortChange,
  priorityFilter,
  onPriorityChange,
  projectFilter,
  onProjectChange,
  assignedByFilter,
  onAssignedByChange,
  availableProjects,
  availableAssigners,
  resultCount,
  hasActiveFilters,
  onClearFilters,
  viewMode,
  onViewModeChange,
}: TaskToolbarProps) => {
  return (
    <div className="flex flex-col gap-4 mb-6">
      {/* Top row: Status Tabs & View Switcher */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex bg-gray-100/80 p-1 rounded-lg border border-gray-200/60 w-fit">
          {tabs.map((tab) => (
            <button
              key={tab}
              type="button"
              onClick={() => onTabChange(tab)}
              className={`relative px-3.5 py-1.5 text-[12px] font-semibold rounded-md transition-colors ${
                activeTab === tab ? 'text-teal-primary' : 'text-gray-500 hover:text-gray-900'
              }`}
            >
              {activeTab === tab && (
                <motion.div
                  layoutId="activeTaskTab"
                  className="absolute inset-0 bg-white rounded-md shadow-sm border border-gray-200"
                  transition={{ type: 'spring', stiffness: 350, damping: 30 }}
                />
              )}
              <span className="relative z-10">{tab}</span>
            </button>
          ))}
        </div>

        {/* View Mode Toggle */}
        <div className="flex items-center gap-1 bg-gray-100/80 p-1 rounded-lg border border-gray-200/60 self-start sm:self-auto">
          <button
            type="button"
            onClick={() => onViewModeChange('list')}
            aria-label="List view"
            className={`flex items-center gap-1.5 px-3 py-1.5 text-[12px] font-semibold rounded-md transition-all ${
              viewMode === 'list'
                ? 'bg-white text-teal-primary shadow-sm border border-gray-200'
                : 'text-gray-500 hover:text-gray-800'
            }`}
          >
            <LayoutGrid size={14} aria-hidden="true" />
            <span>List</span>
          </button>
          <button
            type="button"
            onClick={() => onViewModeChange('board')}
            aria-label="Board view"
            className={`flex items-center gap-1.5 px-3 py-1.5 text-[12px] font-semibold rounded-md transition-all ${
              viewMode === 'board'
                ? 'bg-white text-teal-primary shadow-sm border border-gray-200'
                : 'text-gray-500 hover:text-gray-800'
            }`}
          >
            <Kanban size={14} aria-hidden="true" />
            <span>Board</span>
          </button>
        </div>
      </div>

      {/* Filter and Search Bar */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-3 bg-white p-3.5 rounded-xl border border-gray-200/80 shadow-xs">
        {/* Search */}
        <div className="relative sm:col-span-2 lg:col-span-4">
          <Search
            size={14}
            className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none"
            aria-hidden="true"
          />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder="Search tasks, project..."
            className="w-full pl-9 pr-8 py-2 text-[12px] bg-gray-50/70 border border-gray-200 rounded-lg text-gray-800 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-teal-primary/20 focus:border-teal-primary transition-all"
            aria-label="Search tasks"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => onSearchChange('')}
              aria-label="Clear search"
              className="absolute right-2.5 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 p-0.5"
            >
              <X size={13} />
            </button>
          )}
        </div>

        {/* Priority Filter */}
        <div className="lg:col-span-2">
          <label htmlFor="filter-priority" className="sr-only">Priority</label>
          <select
            id="filter-priority"
            value={priorityFilter}
            onChange={(e) => onPriorityChange(e.target.value)}
            className="w-full py-2 px-2.5 text-[12px] font-medium bg-gray-50/70 border border-gray-200 rounded-lg text-gray-700 focus:outline-none focus:ring-2 focus:ring-teal-primary/20 focus:border-teal-primary cursor-pointer"
          >
            <option value="All">All Priorities</option>
            <option value="High">High Priority</option>
            <option value="Medium">Medium Priority</option>
            <option value="Low">Low Priority</option>
          </select>
        </div>

        {/* Project Filter */}
        <div className="lg:col-span-2">
          <label htmlFor="filter-project" className="sr-only">Project</label>
          <select
            id="filter-project"
            value={projectFilter}
            onChange={(e) => onProjectChange(e.target.value)}
            className="w-full py-2 px-2.5 text-[12px] font-medium bg-gray-50/70 border border-gray-200 rounded-lg text-gray-700 focus:outline-none focus:ring-2 focus:ring-teal-primary/20 focus:border-teal-primary cursor-pointer truncate"
          >
            <option value="All">All Projects</option>
            {availableProjects.map((p) => (
              <option key={p} value={p}>{p}</option>
            ))}
          </select>
        </div>

        {/* Assigned By Filter */}
        <div className="lg:col-span-2">
          <label htmlFor="filter-assigner" className="sr-only">Assigned By</label>
          <select
            id="filter-assigner"
            value={assignedByFilter}
            onChange={(e) => onAssignedByChange(e.target.value)}
            className="w-full py-2 px-2.5 text-[12px] font-medium bg-gray-50/70 border border-gray-200 rounded-lg text-gray-700 focus:outline-none focus:ring-2 focus:ring-teal-primary/20 focus:border-teal-primary cursor-pointer truncate"
          >
            <option value="All">All Assigners</option>
            {availableAssigners.map((assigner) => (
              <option key={assigner} value={assigner}>{assigner}</option>
            ))}
          </select>
        </div>

        {/* Sort Menu */}
        <div className="lg:col-span-2">
          <label htmlFor="sort-menu" className="sr-only">Sort By</label>
          <select
            id="sort-menu"
            value={sortOption}
            onChange={(e) => onSortChange(e.target.value as TaskSortOption)}
            className="w-full py-2 px-2.5 text-[12px] font-medium bg-gray-50/70 border border-gray-200 rounded-lg text-gray-700 focus:outline-none focus:ring-2 focus:ring-teal-primary/20 focus:border-teal-primary cursor-pointer"
          >
            <option value="due">Sort: Due soon</option>
            <option value="priority">Sort: Priority</option>
            <option value="recent">Sort: Recently assigned</option>
            <option value="progress">Sort: Progress</option>
          </select>
        </div>
      </div>

      {/* Results Count & Clear Filters */}
      <div className="flex items-center justify-between text-[12px] px-1">
        <span className="text-gray-500 font-medium">
          Showing <strong className="font-semibold text-gray-800">{resultCount}</strong> {resultCount === 1 ? 'task' : 'tasks'}
        </span>

        {hasActiveFilters && (
          <button
            type="button"
            onClick={onClearFilters}
            className="inline-flex items-center gap-1.5 text-[11px] font-bold text-teal-primary hover:text-teal-hover transition-colors"
          >
            <RotateCcw size={12} aria-hidden="true" />
            <span>Clear filters</span>
          </button>
        )}
      </div>
    </div>
  );
};

export default TaskToolbar;

