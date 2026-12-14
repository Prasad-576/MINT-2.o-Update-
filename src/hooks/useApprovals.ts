import { useMemo } from 'react';
import { useAppData } from './useAppData';
import { useAuth } from './useAuth';
import { useTeam } from './useTeam';
import { leaveApprovalService } from '@services/leaveApprovalService';
import { timesheetService } from '@services/timesheetService';
import { extensionService } from '@services/extensionService';
import { canManageTask } from '@utils/permissions';

type ActionResult = { ok: true } | { ok: false; error: string };

/** Pending counts and decisions for the approvals hub. The sidebar badge uses `totalPending`. */
export const useApprovals = () => {
  const { state, decideLeaveRequest, commitServiceResult } = useAppData();
  const { user } = useAuth();
  const { teamLeaveRequests } = useTeam();

  const timesheets = useMemo(() => timesheetService.weeksForTeam(state, user), [state, user]);
  // Decided extension requests on tasks this manager manages (pending ones render in ExtensionRequestsPanel).
  const extensionHistory = useMemo(
    () =>
      state.extensionRequests
        .filter((r) => r.status !== 'Pending')
        .filter((r) => {
          const task = state.tasks.find((t) => t.id === r.taskId);
          // Exclude requests on the manager's own tasks.
          return !!task && task.assigneeId !== user?.employeeId && canManageTask(user, task);
        })
        .sort((a, b) => (b.decidedAt ?? b.createdAt).localeCompare(a.decidedAt ?? a.createdAt)),
    [state.extensionRequests, state.tasks, user]
  );

  const counts = useMemo(() => {
    const leave = teamLeaveRequests.filter((r) => r.status === 'Pending').length;
    const ts = timesheets.filter((w) => w.status === 'Pending').length;
    const ext = extensionService.pendingForManager(state, user).length;
    return { leave, timesheets: ts, extensions: ext, total: leave + ts + ext };
  }, [teamLeaveRequests, timesheets, state, user]);

  const decideLeave = (requestId: string, status: 'Approved' | 'Rejected', comment: string): ActionResult => {
    const error = leaveApprovalService.checkDecision(state, user, requestId, status, comment);
    if (error || !user?.employeeId) return { ok: false, error: error ?? 'Not signed in.' };
    // Existing reducer path: updates balance, marks attendance as Leave, notifies the employee.
    decideLeaveRequest(requestId, status, user.employeeId, comment.trim() || undefined);
    return { ok: true };
  };

  const decideTimesheet = (employeeId: string, weekStart: string, status: 'Approved' | 'Flagged', comment?: string): ActionResult => {
    const r = timesheetService.decide(state, user, employeeId, weekStart, status, comment);
    if (!r.ok) return r;
    commitServiceResult(r.data);
    return { ok: true };
  };

  return { counts, leaveRequests: teamLeaveRequests, timesheets, extensionHistory, decideLeave, decideTimesheet };
};
