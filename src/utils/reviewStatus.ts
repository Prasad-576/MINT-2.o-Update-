import { SubmissionStatus } from '../types/submission';
import { Priority, TaskStatus } from '../types/task';
import { WaitingThresholds, DEFAULT_MANAGER_SETTINGS } from '../types/managerSettings';

const DEFAULT_THRESHOLDS: WaitingThresholds = {
  amberHours: DEFAULT_MANAGER_SETTINGS.amberHours,
  redHours: DEFAULT_MANAGER_SETTINGS.redHours,
};

export type StatusBadgeColor = 'green' | 'indigo' | 'amber' | 'orange' | 'purple' | 'red' | 'gray';

/** Submission status colours, per the app-wide convention. */
export const submissionStatusColor = (status: SubmissionStatus): StatusBadgeColor => {
  switch (status) {
    case 'Approved':
      return 'green';
    case 'Waiting Review':
      return 'amber';
    case 'Changes Requested':
      return 'orange';
    case 'Forwarded':
      return 'purple';
    case 'Rejected':
      return 'red';
    default:
      return 'gray';
  }
};

/** Priority colours. Medium is amber on cards and orange in tables. */
export const priorityColor = (priority: Priority | undefined, inTable = false): StatusBadgeColor => {
  if (priority === 'High') return 'red';
  if (priority === 'Low') return 'green';
  if (priority === 'Medium') return inTable ? 'orange' : 'amber';
  return 'gray';
};

export const PRIORITY_RANK: Record<Priority, number> = { High: 3, Medium: 2, Low: 1 };

export type WaitingLevel = 'neutral' | 'warn' | 'alert';

/** Hours waited mapped to a level: amber from amberHours, red from redHours (the manager's settings). */
export const waitingLevel = (hours: number, t: WaitingThresholds = DEFAULT_THRESHOLDS): WaitingLevel =>
  hours >= t.redHours ? 'alert' : hours >= t.amberHours ? 'warn' : 'neutral';

export const hoursWaiting = (submittedAt: string, now: number = Date.now()): number =>
  Math.max(0, (now - new Date(submittedAt).getTime()) / 36e5);

/** How long a submission has waited, as text plus a severity level. */
export const waitingInfo = (
  submittedAt: string,
  thresholds: WaitingThresholds = DEFAULT_THRESHOLDS,
  now: number = Date.now()
): { label: string; level: WaitingLevel; hours: number } => {
  const hours = hoursWaiting(submittedAt, now);
  let label: string;
  if (hours < 1) label = 'Waiting under 1 hour';
  else if (hours < 24) {
    const h = Math.floor(hours);
    label = `Waiting ${h} ${h === 1 ? 'hour' : 'hours'}`;
  } else {
    const d = Math.floor(hours / 24);
    label = `Waiting ${d} ${d === 1 ? 'day' : 'days'}`;
  }
  return { label, level: waitingLevel(hours, thresholds), hours };
};

/** Task status colours, per the app-wide convention. Not Started and Cancelled are gray. */
export const taskStatusColor = (status: TaskStatus): StatusBadgeColor => {
  switch (status) {
    case 'Completed':
    case 'Approved':
      return 'green';
    case 'In Progress':
      return 'indigo';
    case 'Waiting Review':
      return 'amber';
    case 'Changes Requested':
      return 'orange';
    case 'Forwarded':
      return 'purple';
    case 'Rejected':
      return 'red';
    default:
      return 'gray';
  }
};
