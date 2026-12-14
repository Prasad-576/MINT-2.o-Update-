import { ManagerNotificationType } from './notification';
import { REVIEW_WAITING_WARN_HOURS, REVIEW_WAITING_ALERT_HOURS } from '@constants/review';

/** Per-manager preferences, stored in AppData.managerSettings keyed by manager id. */
export interface ManagerSettings {
  /** Submissions waiting at least this many hours show amber. */
  amberHours: number;
  /** Submissions waiting at least this many hours show red. Always greater than amberHours. */
  redHours: number;
  defaultTaskView: 'list' | 'board';
  notifications: Record<ManagerNotificationType, boolean>;
}

export const DEFAULT_MANAGER_SETTINGS: ManagerSettings = {
  amberHours: REVIEW_WAITING_WARN_HOURS,
  redHours: REVIEW_WAITING_ALERT_HOURS,
  defaultTaskView: 'list',
  notifications: {
    submission_received: true,
    resubmission_received: true,
    extension_requested: true,
    leave_requested: true,
    timesheet_ready: true,
    forwarded_decided: true,
  },
};

export interface WaitingThresholds {
  amberHours: number;
  redHours: number;
}
