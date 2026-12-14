export type EmployeeNotificationType =
  | 'task_assigned'
  | 'review_result'
  | 'deadline_soon'
  | 'meeting_soon'
  | 'leave_decision'
  | 'announcement';

/** Notifications a manager receives from team actions (Phase M8). */
export type ManagerNotificationType =
  | 'submission_received'
  | 'resubmission_received'
  | 'extension_requested'
  | 'leave_requested'
  | 'timesheet_ready'
  | 'forwarded_decided';

export type NotificationType = EmployeeNotificationType | ManagerNotificationType;

export const MANAGER_NOTIFICATION_TYPES: ManagerNotificationType[] = [
  'submission_received',
  'resubmission_received',
  'extension_requested',
  'leave_requested',
  'timesheet_ready',
  'forwarded_decided',
];

export interface Notification {
  id: string;
  userId: string;
  type: NotificationType;
  title: string;
  body: string;
  createdAt: string; // ISO string
  readAt: string | null;
  link?: string;
}
