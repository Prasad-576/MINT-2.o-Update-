import { Submission } from '../types/submission';
import { Task } from '../types/task';
import { WaitingThresholds } from '../types/managerSettings';
import { hoursWaiting, waitingLevel } from './reviewStatus';
import { isActiveTask } from './workload';

/**
 * Shared predicates for the dashboard Attention panel and the lists it links to.
 * The panel counts and the filtered lists use the same functions, so they always agree.
 */

/** amber = waiting at least amberHours but under redHours; red = at least redHours. */
export type WaitingBand = 'amber' | 'red';

export const inWaitingBand = (s: Submission, band: WaitingBand, t: WaitingThresholds, now: number = Date.now()): boolean => {
  if (s.status !== 'Waiting Review') return false;
  const level = waitingLevel(hoursWaiting(s.submittedAt, now), t);
  return band === 'red' ? level === 'alert' : level === 'warn';
};

export const STALLED_WINDOW_HOURS = 48;

/** Active, still at 0% progress, and due within the next 48 hours. */
export const isDueSoonWithoutProgress = (task: Task, now: number = Date.now()): boolean => {
  if (!isActiveTask(task) || task.progress > 0) return false;
  const due = new Date(task.dueAt).getTime();
  return due > now && due - now <= STALLED_WINDOW_HOURS * 36e5;
};

/** The "Assigned by me" list on /manager/tasks: tasks this manager gave to direct reports. */
export const assignedTeamTasks = (tasks: Task[], managerId: string | undefined, teamIds: Set<string>): Task[] =>
  tasks.filter((t) => !!managerId && t.assignedById === managerId && teamIds.has(t.assigneeId));
