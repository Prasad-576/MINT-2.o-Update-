import { useMemo } from 'react';
import { useAppData } from './useAppData';
import { useReportFilters } from './useReportFilters';
import { reportService } from '@services/reportService';
import { personName } from '@utils/people';
import { STATUS_CHART_COLOR, STATUS_CHART_ORDER } from '@utils/chartColors';

/** Everything the reports page shows, recomputed when the store or the URL filters change. */
export const useReport = () => {
  const { state } = useAppData();
  const filters = useReportFilters();
  const { range, employeeIds } = filters;

  const report = useMemo(() => {
    const prevRange = reportService.previousRange(range);
    const current = reportService.summary(state, range, employeeIds);
    const previous = reportService.summary(state, prevRange, employeeIds);
    const statusCounts = reportService.tasksByStatus(state, range, employeeIds);
    return {
      prevRange,
      current,
      previous,
      // "No previous data" when nothing at all happened in the previous period.
      previousHasData: previous.assigned + previous.completed > 0 || previous.avgTurnaroundHours !== null || previous.reworkRate !== null || previous.totalHours > 0,
      showHours: reportService.hasTimeEntries(state, employeeIds),
      perWeek: reportService.completedPerWeek(state, range, employeeIds).map((w) => ({ label: w.label, value: w.value ?? 0 })),
      onTime: reportService.onTimeTrend(state, range, employeeIds).map((w) => ({ label: w.label, value: w.value })),
      byStatus: STATUS_CHART_ORDER.map((s) => ({ label: s, value: statusCounts.find((c) => c.status === s)?.count ?? 0, color: STATUS_CHART_COLOR[s] })),
      perEmployee: reportService.tasksPerEmployee(state, range, employeeIds, personName).map((e) => ({ id: e.employeeId, label: e.name, value: e.count })),
      table: reportService.employeeTable(state, range, employeeIds, personName),
      tasks: reportService.tasksInRange(state, range, employeeIds),
      submissions: state.submissions,
    };
  }, [state, range, employeeIds]);

  return { ...filters, ...report };
};
