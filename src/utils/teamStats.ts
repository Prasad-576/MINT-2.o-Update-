import { Task } from '../types/task';
import { Submission } from '../types/submission';
import { isOverdue } from './date';
import { completedInRange, isOnTime } from './metrics';
import { workloadFor, isActiveTask, Workload } from './workload';

/**
 * One source of truth for per-employee numbers. Cards, the table, the CSV
 * and the detail page Tasks tab all use these predicates, so they always agree.
 */
export type TaskBucket = 'all' | 'active' | 'overdue' | 'inReview' | 'completedMonth' | 'closed';

const monthRange = (now = new Date()) => ({
  start: new Date(now.getFullYear(), now.getMonth(), 1),
  end: new Date(now.getFullYear(), now.getMonth() + 1, 0, 23, 59, 59, 999),
});

export const isDone = (t: Task) => t.status === 'Completed' || t.status === 'Approved';

export const bucketTasks = (tasks: Task[], submissions: Submission[]): Record<TaskBucket, Task[]> => {
  const { start, end } = monthRange();
  const completedMonth = new Set(completedInRange(tasks, submissions, start, end).map((t) => t.id));
  return {
    all: tasks,
    active: tasks.filter(isActiveTask),
    overdue: tasks.filter((t) => isActiveTask(t) && isOverdue(t.dueAt, t.status)),
    inReview: tasks.filter((t) => t.status === 'Waiting Review'),
    completedMonth: tasks.filter((t) => completedMonth.has(t.id)),
    closed: tasks.filter((t) => ['Forwarded', 'Rejected', 'Cancelled'].includes(t.status) || isDone(t)),
  };
};

export interface EmployeeStats {
  active: number;
  overdue: number;
  inReview: number;
  completedMonth: number;
  totalTasks: number;
  /** null when nothing has been completed yet. */
  onTimePct: number | null;
  workload: Workload;
}

export const employeeStats = (employeeId: string, allTasks: Task[], allSubmissions: Submission[]): EmployeeStats => {
  const tasks = allTasks.filter((t) => t.assigneeId === employeeId);
  const submissions = allSubmissions.filter((s) => s.employeeId === employeeId);
  const b = bucketTasks(tasks, submissions);
  const completed = tasks.filter(isDone);
  return {
    active: b.active.length,
    overdue: b.overdue.length,
    inReview: b.inReview.length,
    completedMonth: b.completedMonth.length,
    totalTasks: tasks.length,
    onTimePct: completed.length ? Math.round((completed.filter((t) => isOnTime(t, submissions)).length / completed.length) * 100) : null,
    workload: workloadFor(employeeId, allTasks),
  };
};
