import { User } from '../types/user';
import { Task } from '../types/task';
import { Submission } from '../types/submission';
import { LeaveRequest } from '../types/leave';
import { Employee } from '../types/people';
import { EMPLOYEES } from '../data/people';

/**
 * Access control checks shared by the service layer and the UI.
 * A manager may only see and change records belonging to their direct reports.
 *
 * Reporting lines come from the static roster in src/data/people.ts.
 * Demo-only: once the backend exists, the server must enforce these rules too.
 */

/** Ids of the employees who report directly to the given manager. */
export const directReportIds = (managerId: string | undefined): Set<string> =>
  new Set(managerId ? EMPLOYEES.filter((e) => e.managerId === managerId).map((e) => e.id) : []);

const isManagerOf = (user: User, employeeId: string): boolean =>
  directReportIds(user.employeeId).has(employeeId);

export const canManageTask = (user: User | null, task: Task): boolean => {
  if (!user) return false;
  if (user.role === 'founder') return true;
  if (user.role === 'manager') {
    if (!user.employeeId) return false;
    return task.assigneeId === user.employeeId || isManagerOf(user, task.assigneeId);
  }
  // Employees can only update tasks assigned to them.
  return !!user.employeeId && task.assigneeId === user.employeeId;
};

export const canReviewSubmission = (user: User | null, submission: Submission): boolean => {
  if (!user) return false;
  if (user.role === 'founder') return true;
  if (user.role === 'manager') return isManagerOf(user, submission.employeeId);
  return false;
};

export const canDecideLeave = (user: User | null, leaveRequest: LeaveRequest): boolean => {
  if (!user) return false;
  if (leaveRequest.status !== 'Pending') return false;
  if (user.role === 'founder') return true;
  if (user.role === 'manager') return isManagerOf(user, leaveRequest.employeeId);
  return false;
};

export const canViewEmployee = (user: User | null, employee: Employee): boolean => {
  if (!user) return false;
  if (user.role === 'founder') return true;
  if (user.role === 'manager') return !!user.employeeId && employee.managerId === user.employeeId;
  // Employees can view teammates in their own department.
  return !!user.departmentId && employee.departmentId === user.departmentId;
};
