import { useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { useTeamStats, TeamMemberStats } from './useTeamStats';
import { WorkloadLevel, isHeavyLoad } from '@utils/workload';

export type DirectorySort = 'name' | 'workload' | 'onTime' | 'active';

export interface DirectoryFilters {
  q: string;
  role: string;
  /** 'heavy' = Heavy or Overloaded (the dashboard Attention panel links here with ?workload=heavy). */
  workload: '' | WorkloadLevel | 'heavy';
  sort: DirectorySort;
}

const INITIAL: DirectoryFilters = { q: '', role: '', workload: '', sort: 'name' };
const WORKLOADS: DirectoryFilters['workload'][] = ['Light', 'Balanced', 'Heavy', 'Overloaded', 'heavy'];

/** Team members matching a workload filter value; shared with the dashboard Attention panel. */
export const matchesWorkload = (level: WorkloadLevel, filter: DirectoryFilters['workload']): boolean =>
  !filter || (filter === 'heavy' ? isHeavyLoad(level) : level === filter);

const SORTERS: Record<DirectorySort, (a: TeamMemberStats, b: TeamMemberStats) => number> = {
  name: (a, b) => a.employee.name.localeCompare(b.employee.name),
  workload: (a, b) => b.stats.workload.score - a.stats.workload.score,
  // People with no completions sort last.
  onTime: (a, b) => (b.stats.onTimePct ?? -1) - (a.stats.onTimePct ?? -1),
  active: (a, b) => b.stats.active - a.stats.active,
};

/** Search, filters and sort for /manager/employees. */
export const useEmployeeDirectory = () => {
  const members = useTeamStats();
  const [params] = useSearchParams();
  const [filters, setFilters] = useState<DirectoryFilters>(() => {
    const w = params.get('workload') as DirectoryFilters['workload'] | null;
    return { ...INITIAL, workload: w && WORKLOADS.includes(w) ? w : '' };
  });

  const roles = useMemo(() => Array.from(new Set(members.map((m) => m.employee.role))).sort(), [members]);

  const rows = useMemo(() => {
    const q = filters.q.trim().toLowerCase();
    return members
      .filter((m) => !q || m.employee.name.toLowerCase().includes(q) || m.employee.email.toLowerCase().includes(q) || m.employee.role.toLowerCase().includes(q))
      .filter((m) => !filters.role || m.employee.role === filters.role)
      .filter((m) => matchesWorkload(m.stats.workload.level, filters.workload))
      .sort((a, b) => SORTERS[filters.sort](a, b) || a.employee.name.localeCompare(b.employee.name));
  }, [members, filters]);

  const set = <K extends keyof DirectoryFilters>(key: K, value: DirectoryFilters[K]) => setFilters((f) => ({ ...f, [key]: value }));
  const hasActive = !!(filters.q || filters.role || filters.workload);

  return { filters, set, reset: () => setFilters(INITIAL), hasActive, rows, total: members.length, roles };
};
