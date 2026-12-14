import toast from 'react-hot-toast';
import { toCsv, downloadCsv, CsvColumn } from '@utils/csv';
import { EmployeeReportRow, DateRange } from '@services/reportService';
import { Task } from '../types/task';
import { Submission } from '../types/submission';
import { personName } from '@utils/people';
import { getFinalApprovalDate, isOnTime } from '@utils/metrics';
import { formatDate } from '@utils/date';

const fileStamp = (r: DateRange) => `${r.from}_to_${r.to}`;

/** CSV downloads for the reports page. */
export const useReportExports = (range: DateRange, showHours: boolean) => {
  const downloadTable = (rows: EmployeeReportRow[]) => {
    if (rows.length === 0) { toast.error('Nothing to export.'); return; }
    const cols: CsvColumn<EmployeeReportRow>[] = [
      { header: 'Name', value: (r) => r.name },
      { header: 'Assigned', value: (r) => r.assigned },
      { header: 'Completed', value: (r) => r.completed },
      { header: 'On-time %', value: (r) => r.onTimePct ?? '' },
      { header: 'Average rating', value: (r) => r.avgRating ?? '' },
      { header: 'Workload', value: (r) => r.workload },
      ...(showHours ? [{ header: 'Hours', value: (r: EmployeeReportRow) => r.hours }] : []),
    ];
    downloadCsv(`team-report-${fileStamp(range)}.csv`, toCsv(rows, cols));
    toast.success('Table downloaded');
  };

  const downloadTasks = (tasks: Task[], submissions: Submission[]) => {
    if (tasks.length === 0) { toast.error('No tasks in this period.'); return; }
    const done = (t: Task) => t.status === 'Completed' || t.status === 'Approved';
    const cols: CsvColumn<Task>[] = [
      { header: 'Task', value: (t) => t.title },
      { header: 'Assignee', value: (t) => personName(t.assigneeId) },
      { header: 'Project', value: (t) => t.project },
      { header: 'Priority', value: (t) => t.priority },
      { header: 'Status', value: (t) => t.status },
      { header: 'Progress %', value: (t) => t.progress },
      { header: 'Assigned', value: (t) => formatDate(t.assignedAt) },
      { header: 'Due', value: (t) => formatDate(t.dueAt) },
      { header: 'Completed', value: (t) => { const d = done(t) ? getFinalApprovalDate(t, submissions) : null; return d ? formatDate(d.toISOString()) : ''; } },
      { header: 'On time', value: (t) => (done(t) ? (isOnTime(t, submissions) ? 'Yes' : 'No') : '') },
      { header: 'Hours logged', value: (t) => Math.round(((t.timeEntries ?? []).reduce((n, e) => n + (e.minutes ?? 0), 0) / 60) * 10) / 10 },
    ];
    downloadCsv(`tasks-${fileStamp(range)}.csv`, toCsv(tasks, cols));
    toast.success(`${tasks.length} tasks downloaded`);
  };

  return { downloadTable, downloadTasks };
};
