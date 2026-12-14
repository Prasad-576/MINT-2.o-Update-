import { useMemo } from 'react';
import { useAppData } from './useAppData';
import { useTeam } from './useTeam';
import { bucketTasks, employeeStats } from '@utils/teamStats';

/** Everything the employee detail page needs, scoped to the manager's team. `employee` is undefined off-team. */
export const useEmployeeDetail = (employeeId: string | undefined) => {
  const { state } = useAppData();
  const { teamEmployees } = useTeam();
  const employee = teamEmployees.find((e) => e.id === employeeId);

  return useMemo(() => {
    if (!employee) return { employee: undefined } as const;
    const tasks = state.tasks.filter((t) => t.assigneeId === employee.id);
    const submissions = state.submissions.filter((s) => s.employeeId === employee.id);
    return {
      employee,
      tasks,
      submissions,
      buckets: bucketTasks(tasks, submissions),
      stats: employeeStats(employee.id, state.tasks, state.submissions),
      attendance: state.attendance.filter((a) => a.employeeId === employee.id),
      leaveRequests: state.leaveRequests.filter((l) => l.employeeId === employee.id),
    } as const;
  }, [employee, state.tasks, state.submissions, state.attendance, state.leaveRequests]);
};

export type EmployeeDetailData = Exclude<ReturnType<typeof useEmployeeDetail>, { employee: undefined }>;
