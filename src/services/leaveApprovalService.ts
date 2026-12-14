import { AppData } from './storage';
import { calculateLeaveDays } from './leaveService';
import { rejectLeaveSchema } from './approvalSchemas';
import { User } from '../types/user';
import { LeaveRequest, LeaveBalance } from '../types/leave';
import { canDecideLeave, directReportIds } from '@utils/permissions';
import { daysBetween, isWeekend } from '@utils/ymd';
import { LEAVE_TEAM_AWAY_RATIO, DEFAULT_LEAVE_BALANCE } from '@constants/approvals';

export interface LeaveConflict {
  /** Teammates with approved leave on at least one requested working day. */
  overlapping: { employeeId: string; days: string[] }[];
  /** Working days where approving would put more than the threshold of the team away. */
  busyDays: { day: string; away: number; teamSize: number }[];
}

const workingDays = (r: Pick<LeaveRequest, 'fromDate' | 'toDate'>) => daysBetween(r.fromDate, r.toDate).filter((d) => !isWeekend(d));

/**
 * Leave decisions for managers. The state change itself (balance, attendance
 * marked as Leave, employee notification) stays in the existing
 * DECIDE_LEAVE_REQUEST reducer; this service decides whether it may run.
 */
export const leaveApprovalService = {
  balanceFor: (data: AppData, employeeId: string): LeaveBalance => data.leaveBalances[employeeId] ?? { ...DEFAULT_LEAVE_BALANCE },

  /** Balance of the requested type before and after approval. */
  balanceImpact: (data: AppData, req: LeaveRequest) => {
    const days = calculateLeaveDays(req.fromDate, req.toDate, req.halfDay);
    const before = leaveApprovalService.balanceFor(data, req.employeeId)[req.type] ?? 0;
    return { days, before, after: Math.max(0, before - days), insufficient: days > before };
  },

  conflicts: (data: AppData, req: LeaveRequest, managerId: string | undefined): LeaveConflict => {
    const team = directReportIds(managerId);
    const days = workingDays(req);
    const approved = data.leaveRequests.filter((r) => r.status === 'Approved' && r.employeeId !== req.employeeId && team.has(r.employeeId));

    const overlapping = Array.from(new Set(approved.map((r) => r.employeeId)))
      .map((employeeId) => {
        const theirs = new Set(approved.filter((r) => r.employeeId === employeeId).flatMap(workingDays));
        return { employeeId, days: days.filter((d) => theirs.has(d)) };
      })
      .filter((o) => o.days.length > 0);

    const busyDays = days
      .map((day) => ({ day, away: 1 + overlapping.filter((o) => o.days.includes(day)).length, teamSize: team.size }))
      .filter((d) => d.teamSize > 0 && d.away / d.teamSize > LEAVE_TEAM_AWAY_RATIO);

    return { overlapping, busyDays };
  },

  /** Returns an error message, or null when the decision may go ahead. */
  checkDecision: (data: AppData, user: User | null, requestId: string, status: 'Approved' | 'Rejected', comment: string): string | null => {
    const req = data.leaveRequests.find((r) => r.id === requestId);
    if (!req) return 'Leave request not found.';
    if (req.status !== 'Pending') return 'This request has already been decided.';
    if (!canDecideLeave(user, req)) return 'You can only decide leave for your own team.';
    if (status === 'Rejected') {
      const parsed = rejectLeaveSchema.safeParse({ comment });
      if (!parsed.success) return parsed.error.issues[0]?.message ?? 'A comment is required.';
    }
    if (status === 'Approved' && leaveApprovalService.balanceImpact(data, req).insufficient) return 'Not enough leave balance for this request.';
    return null;
  },
};
