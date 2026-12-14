import { useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { useAppData } from './useAppData';
import { useAuth } from './useAuth';
import { useTeam } from './useTeam';
import { Task, TaskStatus, Priority } from '../types/task';
import { isOverdue } from '@utils/date';
import { PRIORITY_RANK } from '@utils/reviewStatus';
import { assignedTeamTasks, isDueSoonWithoutProgress } from '@utils/attention';

export type AssignedSort = 'deadline' | 'newest' | 'priority' | 'progress';

export interface AssignedFilters {
  q: string;
  emp: string;
  status: '' | TaskStatus;
  priority: '' | Priority;
  project: string;
  overdueOnly: boolean;
  /** Due in the next 48 hours with no progress yet. */
  stalledOnly: boolean;
  sort: AssignedSort;
}

const INITIAL: AssignedFilters = { q: '', emp: '', status: '', priority: '', project: '', overdueOnly: false, stalledOnly: false, sort: 'deadline' };

/**
 * Tasks the signed-in manager assigned to their team, with filters and sorting.
 * ?overdue=1 and ?stalled=1 (links from the dashboard Attention panel) preset the matching filter.
 */
export const useAssignedTaskFilters = () => {
  const { state } = useAppData();
  const { user } = useAuth();
  const { teamEmployees } = useTeam();
  const [params] = useSearchParams();
  const [filters, setFilters] = useState<AssignedFilters>(() => ({
    ...INITIAL,
    overdueOnly: params.get('overdue') === '1',
    stalledOnly: params.get('stalled') === '1',
  }));

  const assigned = useMemo(
    () => assignedTeamTasks(state.tasks, user?.employeeId, new Set(teamEmployees.map((e) => e.id))),
    [state.tasks, user?.employeeId, teamEmployees]
  );

  const projects = useMemo(() => Array.from(new Set(assigned.map((t) => t.project))).sort(), [assigned]);

  const rows = useMemo(() => {
    const now = Date.now();
    const q = filters.q.trim().toLowerCase();
    const nameOf = (id: string) => teamEmployees.find((e) => e.id === id)?.name ?? '';
    const list = assigned.filter((t) => {
      if (q && ![t.title, t.project, nameOf(t.assigneeId)].join(' ').toLowerCase().includes(q)) return false;
      if (filters.emp && t.assigneeId !== filters.emp) return false;
      if (filters.status && t.status !== filters.status) return false;
      if (filters.priority && t.priority !== filters.priority) return false;
      if (filters.project && t.project !== filters.project) return false;
      if (filters.overdueOnly && !isOverdue(t.dueAt, t.status)) return false;
      if (filters.stalledOnly && !isDueSoonWithoutProgress(t, now)) return false;
      return true;
    });
    const by: Record<AssignedSort, (a: Task, b: Task) => number> = {
      deadline: (a, b) => a.dueAt.localeCompare(b.dueAt),
      newest: (a, b) => b.assignedAt.localeCompare(a.assignedAt),
      priority: (a, b) => PRIORITY_RANK[b.priority] - PRIORITY_RANK[a.priority] || a.dueAt.localeCompare(b.dueAt),
      progress: (a, b) => a.progress - b.progress,
    };
    return [...list].sort(by[filters.sort]);
  }, [assigned, filters, teamEmployees]);

  const set = <K extends keyof AssignedFilters>(key: K, value: AssignedFilters[K]) =>
    setFilters((prev) => ({ ...prev, [key]: value }));
  const hasActive = Boolean(filters.q || filters.emp || filters.status || filters.priority || filters.project || filters.overdueOnly || filters.stalledOnly);

  return { filters, set, reset: () => setFilters(INITIAL), hasActive, rows, total: assigned.length, projects, teamEmployees };
};
