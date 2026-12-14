import { AppData } from './storage';
import { taskMutations } from './taskMutations';
import { declineExtensionSchema, firstTaskIssue } from './taskSchemas';
import { User } from '../types/user';
import { ExtensionRequest } from '../types/taskManagement';
import { canManageTask } from '@utils/permissions';
import { managerIdForEmployee, managerNotification, withNotification } from './managerNotificationService';

/** Deadline extension requests: employees ask, their manager approves or declines. */
export type ExtensionResult = { ok: true; data: AppData } | { ok: false; error: string };

const { uid, notify } = taskMutations;
const ACTIVE = ['Not Started', 'In Progress', 'Changes Requested'];

export const extensionService = {
  /** Pending requests on the manager's team tasks, oldest first. */
  pendingForManager: (data: AppData, user: User | null): ExtensionRequest[] =>
    data.extensionRequests
      .filter((r) => r.status === 'Pending')
      .filter((r) => {
        const task = data.tasks.find((t) => t.id === r.taskId);
        return !!task && user?.role === 'manager' && canManageTask(user, task) && task.assigneeId !== user.employeeId;
      })
      .sort((a, b) => a.createdAt.localeCompare(b.createdAt)),

  hasPending: (data: AppData, taskId: string): boolean =>
    data.extensionRequests.some((r) => r.taskId === taskId && r.status === 'Pending'),

  request: (data: AppData, user: User | null, taskId: string, requestedDueAt: string, reason: string): ExtensionResult => {
    const task = data.tasks.find((t) => t.id === taskId);
    if (!task || !user?.employeeId || task.assigneeId !== user.employeeId) return { ok: false, error: 'You can only request extensions on your own tasks.' };
    if (!ACTIVE.includes(task.status)) return { ok: false, error: 'Extensions can only be requested on active tasks.' };
    if (extensionService.hasPending(data, taskId)) return { ok: false, error: 'A request for this task is already pending.' };
    const due = new Date(requestedDueAt);
    if (Number.isNaN(due.getTime()) || due.getTime() <= new Date(task.dueAt).getTime()) {
      return { ok: false, error: 'The new date must be after the current deadline.' };
    }
    if (reason.trim().length < 5) return { ok: false, error: 'Give a reason (at least 5 characters).' };

    const req: ExtensionRequest = {
      id: uid('ext'),
      taskId,
      employeeId: user.employeeId,
      requestedDueAt: due.toISOString(),
      reason: reason.trim(),
      status: 'Pending',
      createdAt: new Date().toISOString(),
    };
    const n = managerNotification(
      data,
      managerIdForEmployee(data, user.employeeId) ?? task.assignedById,
      'extension_requested',
      'Extension requested',
      `${user.name} asked for more time on "${task.title}".`,
      '/manager/approvals?tab=extensions'
    );
    return { ok: true, data: { ...data, extensionRequests: [req, ...data.extensionRequests], notifications: withNotification(data.notifications, n) } };
  },

  approve: (data: AppData, user: User | null, requestId: string): ExtensionResult => {
    const ctx = authorize(data, user, requestId);
    if (!ctx.ok) return ctx;
    const { req, task, byId } = ctx;
    const applied = taskMutations.applyExtension(data, task, req.requestedDueAt, `Extension approved: ${req.reason}`, byId);
    if (!applied.ok) return applied;
    const nowIso = new Date().toISOString();
    const n = notify(req.employeeId, 'Extension approved', `Your new deadline for "${task.title}" is saved.`, `/dashboard/tasks/${task.id}`);
    return {
      ok: true,
      data: {
        ...applied.data,
        extensionRequests: applied.data.extensionRequests.map((r) =>
          r.id === requestId ? { ...r, status: 'Approved', decidedAt: nowIso, decidedById: byId } : r
        ),
        notifications: [n, ...applied.data.notifications],
      },
    };
  },

  decline: (data: AppData, user: User | null, requestId: string, comment: string): ExtensionResult => {
    const parsed = declineExtensionSchema.safeParse({ comment });
    if (!parsed.success) return { ok: false, error: firstTaskIssue(parsed.error) };
    const ctx = authorize(data, user, requestId);
    if (!ctx.ok) return ctx;
    const { req, task, byId } = ctx;
    const n = notify(req.employeeId, 'Extension declined', `Your request on "${task.title}" was declined: ${parsed.data.comment}`, `/dashboard/tasks/${task.id}`);
    return {
      ok: true,
      data: {
        ...data,
        extensionRequests: data.extensionRequests.map((r) =>
          r.id === requestId
            ? { ...r, status: 'Declined', decidedAt: new Date().toISOString(), decidedById: byId, comment: parsed.data.comment }
            : r
        ),
        notifications: [n, ...data.notifications],
      },
    };
  },
};

function authorize(data: AppData, user: User | null, requestId: string) {
  const req = data.extensionRequests.find((r) => r.id === requestId);
  if (!req || req.status !== 'Pending') return { ok: false as const, error: 'This request is no longer pending.' };
  const task = data.tasks.find((t) => t.id === req.taskId);
  if (!task || user?.role !== 'manager' || !user.employeeId || !canManageTask(user, task)) {
    return { ok: false as const, error: 'You can only decide requests from your own team.' };
  }
  return { ok: true as const, req, task, byId: user.employeeId };
}
