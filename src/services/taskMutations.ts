import { AppData } from './storage';
import { Task, TaskActivity } from '../types/task';
import { Notification } from '../types/notification';
import { formatDate } from '@utils/date';

/** Small building blocks shared by taskService, extensionService and reviewService. */

let counter = 0;
const uid = (prefix: string): string => `${prefix}-${Date.now()}-${++counter}`;

const notify = (userId: string, title: string, body: string, link: string): Notification => ({
  id: uid('notif'),
  userId,
  type: 'task_assigned',
  title,
  body,
  createdAt: new Date().toISOString(),
  readAt: null,
  link,
});

const activity = (description: string, byId: string): TaskActivity => ({
  id: uid('act'),
  type: 'status_change',
  description,
  at: new Date().toISOString(),
  byId,
});

const patchTask = (data: AppData, taskId: string, fn: (t: Task) => Task): AppData => ({
  ...data,
  tasks: data.tasks.map((t) => (t.id === taskId ? fn(t) : t)),
});

/** Moves the deadline later and records it in extensionHistory. */
const applyExtension = (
  data: AppData,
  task: Task,
  newDueAt: string,
  reason: string,
  byId: string
): { ok: true; data: AppData } | { ok: false; error: string } => {
  const next = new Date(newDueAt);
  if (Number.isNaN(next.getTime())) return { ok: false, error: 'Enter a valid new deadline.' };
  if (next.getTime() <= new Date(task.dueAt).getTime()) {
    return { ok: false, error: 'The new deadline must be after the current one.' };
  }
  if (reason.trim().length < 5) return { ok: false, error: 'Give a reason (at least 5 characters).' };
  const nowIso = new Date().toISOString();
  return {
    ok: true,
    data: patchTask(data, task.id, (t) => ({
      ...t,
      dueAt: next.toISOString(),
      extensionHistory: [...t.extensionHistory, { at: nowIso, byId, from: t.dueAt, to: next.toISOString(), reason: reason.trim() }],
      activities: [activity(`Deadline extended: ${reason.trim()}`, byId), ...(t.activities ?? [])],
    })),
  };
};

const addInterval = (iso: string, recurrence: 'weekly' | 'monthly'): string => {
  const d = new Date(iso);
  if (recurrence === 'weekly') d.setDate(d.getDate() + 7);
  else d.setMonth(d.getMonth() + 1);
  return d.toISOString();
};

/**
 * For an approved weekly or monthly task, adds the next occurrence (once).
 * The new task keeps the same details, starts fresh and is due one interval later.
 */
const spawnNextRecurrence = (data: AppData, taskId: string): AppData => {
  const task = data.tasks.find((t) => t.id === taskId);
  if (!task || !task.recurrence || task.recurrence === 'none') return data;
  if (data.tasks.some((t) => t.recurrenceParentId === task.id)) return data;
  const nowIso = new Date().toISOString();
  const nextTask: Task = {
    ...task,
    id: uid('task'),
    status: 'Not Started',
    progress: 0,
    assignedAt: nowIso,
    createdAt: nowIso,
    dueAt: addInterval(task.dueAt, task.recurrence),
    subtasks: (task.subtasks ?? []).map((s) => ({ ...s, id: uid('sub'), done: false })),
    comments: [],
    timeEntries: [],
    activities: [activity(`Recurring ${task.recurrence} task created`, task.assignedById)],
    groupId: undefined,
    recurrenceParentId: task.id,
    editedAt: undefined,
    extensionHistory: [],
  };
  const n = notify(
    task.assigneeId,
    'Recurring task assigned',
    `The next "${task.title}" is due ${formatDate(nextTask.dueAt)}.`,
    `/dashboard/tasks/${nextTask.id}`
  );
  return { ...data, tasks: [nextTask, ...data.tasks], notifications: [n, ...data.notifications] };
};

export const taskMutations = { uid, notify, activity, patchTask, applyExtension, spawnNextRecurrence };
