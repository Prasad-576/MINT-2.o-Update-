import { EmployeeNotificationType } from './notification';

export interface UserSettings {
  notifications: Record<EmployeeNotificationType, boolean>;
  defaultTaskView: 'list' | 'board';
  dateFormat: 'DD Mon YYYY' | 'MM/DD/YYYY';
}

export const DEFAULT_USER_SETTINGS: UserSettings = {
  notifications: {
    task_assigned: true,
    review_result: true,
    deadline_soon: true,
    meeting_soon: true,
    leave_decision: true,
    announcement: true,
  },
  defaultTaskView: 'list',
  dateFormat: 'DD Mon YYYY',
};

