import { AppData } from './storage';
import {
  assignTaskSchema,
  draftSchema,
  editTaskSchema,
  cancelTaskSchema,
  combineDateTime,
  firstTaskIssue,
  AssignTaskFormValues,
  EditTaskFormValues,
} from './taskSchemas';
import { User } from '../types/user';
import { Task, TaskStatus } from '../types/task';
import { Notification } from '../types/notification';
import { canManageTask, directReportIds } from '@utils/permissions';
import { personName } from '@utils/people';
import { taskMutations } from './taskMutations';

/**
 * Manager task actions as pure functions of (data, user, input).
 * The provider commits the returned data; with a backend these become API calls.
 */
export type TaskResult = { ok: true; data: AppData; taskIds: string[] } | { ok: false; error: string };

const fail = (error: string): TaskResult => ({ ok: false, error });
const { uid, notify, activity, patchTask } = taskMutations;

/** Statuses after which a task can no longer be edited, reassigned or cancelled. */
const LOCKED: TaskStatus[] = ['Completed', 'Approved', 'Forwarded', 'Cancelled', 'Rejected'];
export const isTaskLocked = (task: Task): boolean => LOCKED.includes(task.status);

const managerOf = (user: User | null): string | undefined =>
  user?.role === 'manager' ? user.employeeId : undefined;

const findManaged = (data: AppData, user: User | null, taskId: string): { task: Task } | { error: string } => {
  const task = data.tasks.find((t) => t.id === taskId);
  if (!task) return { error: 'Task not found.' };
  if (!managerOf(user) || !canManageTask(user, task) || task.assigneeId === user?.employeeId) {
    return { error: 'You can only manage tasks assigned to your team.' };
  }
  return { task };
};

type DraftInput = Partial<AssignTaskFormValues> & { title: string };

export const taskService = {
  /** One task per selected employee, all sharing a groupId. Removes the draft it came from. */
  createTasks: (
    data: AppData,
    user: User | null,
    values: AssignTaskFormValues,
    meta: { department: string; draftId?: string; templateId?: string }
  ): TaskResult => {
    const managerId = managerOf(user);
    if (!managerId || !user) return fail('Only managers can assign tasks.');
    const parsed = assignTaskSchema.safeParse(values);
    if (!parsed.success) return fail(firstTaskIssue(parsed.error));
    const v = parsed.data;
    const team = directReportIds(managerId);
    if (v.assigneeIds.some((id) => !team.has(id))) return fail('You can only assign tasks to your own team.');

    const nowIso = new Date().toISOString();
    const groupId = v.assigneeIds.length > 1 ? uid('grp') : undefined;
    const dueAt = combineDateTime(v.deadlineDate, v.deadlineTime).toISOString();
    const subtaskTitles = v.subtasks.map((s) => s.title).filter(Boolean);

    const created: Task[] = v.assigneeIds.map((assigneeId) => ({
      id: uid('task'),
      title: v.title,
      description: v.description,
      project: v.project,
      department: meta.department,
      priority: v.priority,
      status: 'Not Started',
      progress: 0,
      assignedById: managerId,
      assigneeId,
      assignedAt: nowIso,
      dueAt,
      createdAt: nowIso,
      subtasks: subtaskTitles.map((title) => ({ id: uid('sub'), title, done: false })),
      attachments: v.attachments,
      links: v.links.map((l) => l.url),
      groupId,
      templateId: meta.templateId,
      recurrence: v.recurrence,
      isDraft: false,
      extensionHistory: [],
      activities: [activity('Task assigned', managerId)],
    }));

    const notifications: Notification[] = created.map((t) =>
      notify(t.assigneeId, 'New task assigned', `${user.name} assigned you "${t.title}".`, `/dashboard/tasks/${t.id}`)
    );

    return {
      ok: true,
      taskIds: created.map((t) => t.id),
      data: {
        ...data,
        tasks: [...created, ...data.tasks],
        taskDrafts: meta.draftId ? data.taskDrafts.filter((d) => d.id !== meta.draftId) : data.taskDrafts,
        notifications: [...notifications, ...data.notifications],
      },
    };
  },

  /** Saves or updates a draft. Only the title is required. */
  saveDraft: (data: AppData, user: User | null, values: DraftInput, draftId?: string): TaskResult => {
    const managerId = managerOf(user);
    if (!managerId) return fail('Only managers can save drafts.');
    const parsed = draftSchema.safeParse({ title: values.title });
    if (!parsed.success) return fail(firstTaskIssue(parsed.error));
    const nowIso = new Date().toISOString();
    const due = values.deadlineDate ? combineDateTime(values.deadlineDate, values.deadlineTime ?? '') : null;
    const existing = draftId ? data.taskDrafts.find((d) => d.id === draftId && d.assignedById === managerId) : undefined;

    const draft: Task = {
      id: existing?.id ?? uid('draft'),
      title: parsed.data.title,
      description: values.description ?? '',
      project: values.project ?? '',
      department: existing?.department ?? '',
      priority: values.priority ?? 'Medium',
      status: 'Not Started',
      progress: 0,
      assignedById: managerId,
      assigneeId: '',
      assignedAt: existing?.assignedAt ?? nowIso,
      dueAt: due && !Number.isNaN(due.getTime()) ? due.toISOString() : '',
      createdAt: existing?.createdAt ?? nowIso,
      editedAt: existing ? nowIso : undefined,
      subtasks: (values.subtasks ?? []).filter((s) => s.title.trim()).map((s) => ({ id: uid('sub'), title: s.title.trim(), done: false })),
      attachments: values.attachments ?? [],
      links: (values.links ?? []).map((l) => l.url).filter(Boolean),
      recurrence: values.recurrence ?? 'none',
      isDraft: true,
      draftAssigneeIds: values.assigneeIds ?? [],
      extensionHistory: [],
    };
    const taskDrafts = existing
      ? data.taskDrafts.map((d) => (d.id === existing.id ? draft : d))
      : [draft, ...data.taskDrafts];
    return { ok: true, taskIds: [draft.id], data: { ...data, taskDrafts } };
  },

  deleteDraft: (data: AppData, user: User | null, draftId: string): TaskResult => {
    const managerId = managerOf(user);
    const draft = data.taskDrafts.find((d) => d.id === draftId);
    if (!draft || draft.assignedById !== managerId) return fail('Draft not found.');
    return { ok: true, taskIds: [draftId], data: { ...data, taskDrafts: data.taskDrafts.filter((d) => d.id !== draftId) } };
  },

  updateTask: (data: AppData, user: User | null, taskId: string, values: EditTaskFormValues): TaskResult => {
    const found = findManaged(data, user, taskId);
    if ('error' in found) return fail(found.error);
    if (isTaskLocked(found.task)) return fail('This task can no longer be edited.');
    const parsed = editTaskSchema.safeParse(values);
    if (!parsed.success) return fail(firstTaskIssue(parsed.error));
    const v = parsed.data;
    const nowIso = new Date().toISOString();
    const byId = managerOf(user) as string;
    const next = patchTask(data, taskId, (t) => ({
      ...t,
      title: v.title,
      project: v.project,
      priority: v.priority,
      description: v.description,
      dueAt: combineDateTime(v.deadlineDate, v.deadlineTime).toISOString(),
      editedAt: nowIso,
      activities: [activity('Task details edited by manager', byId), ...(t.activities ?? [])],
    }));
    const n = notify(found.task.assigneeId, 'Task updated', `"${v.title}" was edited by your manager.`, `/dashboard/tasks/${taskId}`);
    return { ok: true, taskIds: [taskId], data: { ...next, notifications: [n, ...next.notifications] } };
  },

  reassignTask: (data: AppData, user: User | null, taskId: string, newAssigneeId: string, note?: string): TaskResult => {
    const found = findManaged(data, user, taskId);
    if ('error' in found) return fail(found.error);
    const { task } = found;
    if (isTaskLocked(task) || task.status === 'Waiting Review') return fail('Only tasks that are not under review or finished can be reassigned.');
    if (newAssigneeId === task.assigneeId) return fail('Choose a different person.');
    if (!directReportIds(managerOf(user)).has(newAssigneeId)) return fail('You can only reassign within your team.');
    const byId = managerOf(user) as string;
    const from = personName(task.assigneeId);
    const to = personName(newAssigneeId);
    // The new assignee starts fresh; earlier submissions stay in the history.
    const next = patchTask(data, taskId, (t) => ({
      ...t,
      assigneeId: newAssigneeId,
      status: 'Not Started',
      progress: 0,
      editedAt: new Date().toISOString(),
      activities: [activity(`Reassigned from ${from} to ${to}${note ? `: ${note}` : ''}`, byId), ...(t.activities ?? [])],
    }));
    const notes = [
      notify(task.assigneeId, 'Task reassigned', `"${task.title}" was reassigned to ${to}.`, '/dashboard/tasks'),
      notify(newAssigneeId, 'New task assigned', `You now own "${task.title}" (reassigned from ${from}).`, `/dashboard/tasks/${taskId}`),
    ];
    return { ok: true, taskIds: [taskId], data: { ...next, notifications: [...notes, ...next.notifications] } };
  },

  extendDeadline: (data: AppData, user: User | null, taskId: string, newDueAt: string, reason: string): TaskResult => {
    const found = findManaged(data, user, taskId);
    if ('error' in found) return fail(found.error);
    if (isTaskLocked(found.task)) return fail('This task is closed.');
    const result = taskMutations.applyExtension(data, found.task, newDueAt, reason, managerOf(user) as string);
    if (!result.ok) return fail(result.error);
    const n = notify(found.task.assigneeId, 'Deadline extended', `"${found.task.title}" is now due later: ${reason}`, `/dashboard/tasks/${taskId}`);
    return { ok: true, taskIds: [taskId], data: { ...result.data, notifications: [n, ...result.data.notifications] } };
  },

  cancelTask: (data: AppData, user: User | null, taskId: string, reason: string): TaskResult => {
    const found = findManaged(data, user, taskId);
    if ('error' in found) return fail(found.error);
    if (isTaskLocked(found.task)) return fail('This task is already closed.');
    const parsed = cancelTaskSchema.safeParse({ reason });
    if (!parsed.success) return fail(firstTaskIssue(parsed.error));
    const nowIso = new Date().toISOString();
    const byId = managerOf(user) as string;
    const next = patchTask(data, taskId, (t) => ({
      ...t,
      status: 'Cancelled',
      cancelledAt: nowIso,
      cancelReason: parsed.data.reason,
      activities: [activity(`Task cancelled: ${parsed.data.reason}`, byId), ...(t.activities ?? [])],
    }));
    const n = notify(found.task.assigneeId, 'Task cancelled', `"${found.task.title}" was cancelled: ${parsed.data.reason}`, `/dashboard/tasks/${taskId}`);
    return { ok: true, taskIds: [taskId], data: { ...next, notifications: [n, ...next.notifications] } };
  },

  /** The manager's own tasks (from the founder): status and progress only. */
  updateOwnTask: (data: AppData, user: User | null, taskId: string, change: { status?: TaskStatus; progress?: number }): TaskResult => {
    const task = data.tasks.find((t) => t.id === taskId);
    if (!task || !user?.employeeId || task.assigneeId !== user.employeeId) return fail('You can only update your own tasks.');
    if (isTaskLocked(task)) return fail('This task is closed.');
    const allowed: TaskStatus[] = ['Not Started', 'In Progress', 'Completed'];
    if (change.status && !allowed.includes(change.status)) return fail('That status is not available here.');
    const ownerId = user.employeeId;
    const progress = change.status === 'Completed' ? 100 : change.progress;
    if (progress !== undefined && (progress < 0 || progress > 100)) return fail('Progress must be between 0 and 100.');
    const next = patchTask(data, taskId, (t) => ({
      ...t,
      ...(change.status ? { status: change.status } : {}),
      ...(progress !== undefined ? { progress } : {}),
      // Moving progress off zero starts the task.
      ...(!change.status && progress && t.status === 'Not Started' ? { status: 'In Progress' as const } : {}),
      activities: change.status
        ? [activity(`Status changed to ${change.status}`, ownerId), ...(t.activities ?? [])]
        : t.activities,
    }));
    return { ok: true, taskIds: [taskId], data: next };
  },

  /** Called when a task is approved: a weekly or monthly task gets its next occurrence. */
  spawnNextRecurrence: taskMutations.spawnNextRecurrence,
};
