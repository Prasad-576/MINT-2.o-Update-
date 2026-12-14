import { Task, Subtask } from '../types/task';
import { Meeting } from '../types/meeting';
import { Submission } from '../types/submission';
import { LeaveRequest } from '../types/leave';
import { UserSettings } from '../types/settings';
import { User } from '../types/user';
import { AppData } from '@services/storage';
import { ReviewSubmissionInput } from '@services/submissionService';

export type AppDataAction =
  | { type: 'ADD_TASK'; payload: Task }
  | { type: 'UPDATE_TASK'; payload: Task }
  | { type: 'UPDATE_TASK_PROGRESS'; payload: { taskId: string; progress: number } }
  | { type: 'ADD_SUBTASK'; payload: { taskId: string; title: string } }
  | { type: 'UPDATE_SUBTASK'; payload: { taskId: string; subtaskId: string; title?: string; done?: boolean } }
  | { type: 'DELETE_SUBTASK'; payload: { taskId: string; subtaskId: string } }
  | { type: 'REORDER_SUBTASKS'; payload: { taskId: string; subtasks: Subtask[] } }
  | { type: 'ADD_COMMENT'; payload: { taskId: string; authorId: string; body: string } }
  | { type: 'START_TIMER'; payload: { taskId: string } }
  | { type: 'STOP_TIMER'; payload: { taskId: string; note?: string } }
  | { type: 'ADD_TIME_ENTRY'; payload: { taskId: string; minutes: number; note?: string } }
  | { type: 'ADD_MEETING'; payload: Meeting }
  | { type: 'UPDATE_MEETING'; payload: Meeting }
  | { type: 'DELETE_MEETING'; payload: string }
  | { type: 'SUBMIT_WORK'; payload: Submission }
  | { type: 'RESUBMIT_WORK'; payload: Submission }
  | { type: 'REVIEW_SUBMISSION'; payload: ReviewSubmissionInput }
  | { type: 'CHECK_IN'; payload: { employeeId: string; timestamp?: string } }
  | { type: 'CHECK_OUT'; payload: { employeeId: string; timestamp?: string } }
  | { type: 'SUBMIT_LEAVE_REQUEST'; payload: LeaveRequest }
  | { type: 'CANCEL_LEAVE_REQUEST'; payload: { requestId: string } }
  | {
      type: 'DECIDE_LEAVE_REQUEST';
      payload: {
        requestId: string;
        status: 'Approved' | 'Rejected';
        decidedById: string;
        comment?: string;
      };
    }
  | { type: 'UPDATE_SETTINGS'; payload: Partial<UserSettings> }
  | { type: 'MARK_NOTIFICATION_READ'; payload: string }
  | { type: 'MARK_ALL_NOTIFICATIONS_READ'; payload?: string }
  | { type: 'DELETE_NOTIFICATION'; payload: string }
  | { type: 'SYNC_SYSTEM_NOTIFICATIONS'; payload: string }
  /** Manager-side notifications derived from data (timesheet ready). */
  | { type: 'SYNC_MANAGER_NOTIFICATIONS'; payload: User | null }
  | { type: 'RESET_DATA'; payload: AppData }
  /** Next state computed by a service in src/services (e.g. reviewService). */
  | { type: 'COMMIT_SERVICE_RESULT'; payload: AppData };
