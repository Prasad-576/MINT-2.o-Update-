import { Task } from '../types/task';
import { isOverdue } from './date';
import { WORKLOAD_LIGHT_MAX, WORKLOAD_BALANCED_MAX, WORKLOAD_HEAVY_MAX } from '@constants/workload';

export type WorkloadLevel = 'Light' | 'Balanced' | 'Heavy' | 'Overloaded';

export interface Workload {
  active: number;
  overdue: number;
  inReview: number;
  score: number;
  level: WorkloadLevel;
}

const ACTIVE_STATUSES: Task['status'][] = ['Not Started', 'In Progress', 'Changes Requested'];

export const isActiveTask = (task: Task): boolean => ACTIVE_STATUSES.includes(task.status);

/** score = active + 2 x overdue + 0.5 x in review */
export const workloadFor = (employeeId: string, tasks: Task[]): Workload => {
  const own = tasks.filter((t) => t.assigneeId === employeeId && !t.isDraft);
  const active = own.filter(isActiveTask);
  const overdue = active.filter((t) => isOverdue(t.dueAt, t.status)).length;
  const inReview = own.filter((t) => t.status === 'Waiting Review').length;
  const score = active.length + 2 * overdue + 0.5 * inReview;
  const level: WorkloadLevel =
    score <= WORKLOAD_LIGHT_MAX
      ? 'Light'
      : score <= WORKLOAD_BALANCED_MAX
        ? 'Balanced'
        : score <= WORKLOAD_HEAVY_MAX
          ? 'Heavy'
          : 'Overloaded';
  return { active: active.length, overdue, inReview, score, level };
};

export const isHeavyLoad = (level: WorkloadLevel): boolean => level === 'Heavy' || level === 'Overloaded';
