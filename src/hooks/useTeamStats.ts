import { useMemo } from 'react';
import { useAppData } from './useAppData';
import { useTeam } from './useTeam';
import { employeeStats, EmployeeStats } from '@utils/teamStats';
import { Employee } from '../types/people';

export interface TeamMemberStats {
  employee: Employee;
  stats: EmployeeStats;
}

/** Live stats for every direct report. */
export const useTeamStats = (): TeamMemberStats[] => {
  const { state } = useAppData();
  const { teamEmployees } = useTeam();
  return useMemo(
    () => teamEmployees.map((employee) => ({ employee, stats: employeeStats(employee.id, state.tasks, state.submissions) })),
    [teamEmployees, state.tasks, state.submissions]
  );
};
