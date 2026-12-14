import toast from 'react-hot-toast';
import { useTeamStats, TeamMemberStats } from './useTeamStats';
import { useTeam } from './useTeam';
import { toCsv, downloadCsv, CsvColumn } from '@utils/csv';
import { formatDate } from '@utils/date';

const COLUMNS: CsvColumn<TeamMemberStats>[] = [
  { header: 'Name', value: (r) => r.employee.name },
  { header: 'Role', value: (r) => r.employee.role },
  { header: 'Email', value: (r) => r.employee.email },
  { header: 'Phone', value: (r) => r.employee.phone },
  { header: 'Join date', value: (r) => formatDate(`${r.employee.joinDate}T00:00:00`) },
  { header: 'Active tasks', value: (r) => r.stats.active },
  { header: 'Overdue', value: (r) => r.stats.overdue },
  { header: 'In review', value: (r) => r.stats.inReview },
  { header: 'Completed this month', value: (r) => r.stats.completedMonth },
  { header: 'On-time %', value: (r) => r.stats.onTimePct ?? '' },
  { header: 'Workload', value: (r) => r.stats.workload.level },
  { header: 'Workload score', value: (r) => r.stats.workload.score },
];

/** Downloads the team (or a given subset) as CSV. */
export const useTeamCsvExport = () => {
  const all = useTeamStats();
  const { currentDepartment } = useTeam();
  return (rows: TeamMemberStats[] = all) => {
    if (rows.length === 0) { toast.error('There is no one to export.'); return; }
    const stamp = new Date().toISOString().slice(0, 10);
    const dept = (currentDepartment?.name ?? 'team').toLowerCase().replace(/[^a-z0-9]+/g, '-');
    downloadCsv(`${dept}-team-${stamp}.csv`, toCsv(rows, COLUMNS));
    toast.success(`Exported ${rows.length} ${rows.length === 1 ? 'person' : 'people'}`);
  };
};
