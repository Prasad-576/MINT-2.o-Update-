import { useMemo } from 'react';
import { useAuth } from './useAuth';
import { useAppData } from './useAppData';
import { Employee, Department, Manager } from '../types/people';
import { Task } from '../types/task';
import { Submission } from '../types/submission';
import { LeaveRequest } from '../types/leave';

export interface UseTeamReturn {
  teamEmployees: Employee[];
  currentDepartment: Department | undefined;
  currentManager: Manager | undefined;
  teamTasks: Task[];
  teamSubmissions: Submission[];
  teamLeaveRequests: LeaveRequest[];
  teamMembersCount: number;
  getEmployeeById: (id: string) => Employee | undefined;
  isDirectReport: (employeeId: string) => boolean;
}

/**
 * Hook providing the authenticated manager's direct reports, department context,
 * and scoped team helper selectors.
 */
export function useTeam(): UseTeamReturn {
  const { user } = useAuth();
  const { state } = useAppData();

  // No fallback ids: a user without a manager identity simply has an empty team.
  const currentManagerId = user?.role === 'manager' ? user.employeeId : undefined;
  const currentDeptId = user?.departmentId;

  const currentManager = useMemo(() => {
    if (!currentManagerId) return undefined;
    return state.managers?.find((m) => m.id === currentManagerId);
  }, [state.managers, currentManagerId]);

  const currentDepartment = useMemo(() => {
    if (!currentDeptId) return undefined;
    return state.departments?.find((d) => d.id === currentDeptId);
  }, [state.departments, currentDeptId]);

  // Direct reports only: employees whose managerId is the signed-in manager.
  const teamEmployees = useMemo(() => {
    if (!currentManagerId) return [];
    return (state.employees || []).filter((emp) => emp.managerId === currentManagerId);
  }, [state.employees, currentManagerId]);

  const teamEmployeeIds = useMemo(() => {
    return new Set(teamEmployees.map((e) => e.id));
  }, [teamEmployees]);

  const teamTasks = useMemo(() => {
    return (state.tasks || []).filter((t) => teamEmployeeIds.has(t.assigneeId));
  }, [state.tasks, teamEmployeeIds]);

  const teamSubmissions = useMemo(() => {
    return (state.submissions || []).filter((s) => teamEmployeeIds.has(s.employeeId));
  }, [state.submissions, teamEmployeeIds]);

  const teamLeaveRequests = useMemo(() => {
    return (state.leaveRequests || []).filter((r) => teamEmployeeIds.has(r.employeeId));
  }, [state.leaveRequests, teamEmployeeIds]);

  const getEmployeeById = (id: string): Employee | undefined => {
    return (state.employees || []).find((e) => e.id === id);
  };

  const isDirectReport = (employeeId: string): boolean => {
    return teamEmployeeIds.has(employeeId);
  };

  return {
    teamEmployees,
    currentDepartment,
    currentManager,
    teamTasks,
    teamSubmissions,
    teamLeaveRequests,
    teamMembersCount: teamEmployees.length,
    getEmployeeById,
    isDirectReport,
  };
}

