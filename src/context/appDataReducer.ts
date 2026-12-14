import { Task } from '../types/task';
import { Notification } from '../types/notification';
import { AppData } from '@services/storage';
import { submissionService } from '@services/submissionService';
import { syncSystemNotifications } from '@services/notificationService';
import { managerIdForEmployee, managerNotification, syncManagerNotifications, withNotification } from '@services/managerNotificationService';
import { personName } from '@utils/people';
import { handleTaskAction } from './taskReducerHandlers';
import { handleAttendanceAction } from './attendanceReducerHandlers';
import { handleMessageAction } from './messageReducerHandlers';
import { AppDataAction } from './appDataTypes';

export { type AppDataAction } from './appDataTypes';

/** Employee-side task actions that must not change a cancelled task. */
const TASK_EDIT_ACTIONS = new Set<AppDataAction['type']>([
  'UPDATE_TASK',
  'UPDATE_TASK_PROGRESS',
  'ADD_SUBTASK',
  'UPDATE_SUBTASK',
  'DELETE_SUBTASK',
  'REORDER_SUBTASKS',
  'ADD_COMMENT',
  'START_TIMER',
  'ADD_TIME_ENTRY',
  'SUBMIT_WORK',
  'RESUBMIT_WORK',
]);

const targetTaskId = (action: AppDataAction): string | undefined => {
  const payload = (action as { payload?: unknown }).payload;
  if (!payload || typeof payload !== 'object') return undefined;
  const p = payload as { taskId?: unknown; id?: unknown };
  if (typeof p.taskId === 'string') return p.taskId;
  // UPDATE_TASK carries the whole task.
  return action.type === 'UPDATE_TASK' && typeof p.id === 'string' ? p.id : undefined;
};

export const appDataReducer = (state: AppData, action: AppDataAction): AppData => {
  const nowIso = new Date().toISOString();

  // Cancelled tasks are read-only everywhere, whichever screen dispatches.
  if (TASK_EDIT_ACTIONS.has(action.type)) {
    const taskId = targetTaskId(action);
    if (taskId && state.tasks.find((t) => t.id === taskId)?.status === 'Cancelled') return state;
  }

  const taskHandled = handleTaskAction(state, action, nowIso);
  if (taskHandled) return taskHandled;

  const attendanceHandled = handleAttendanceAction(state, action, nowIso);
  if (attendanceHandled) return attendanceHandled;

  const messageHandled = handleMessageAction(state, action);
  if (messageHandled) return messageHandled;

  switch (action.type) {
    case 'ADD_TASK': {
      const task = action.payload;
      const notif: Notification = {
        id: `notif-${Date.now()}`,
        userId: task.assigneeId,
        type: 'task_assigned',
        title: 'New Task Assigned',
        body: `You were assigned: "${task.title}".`,
        createdAt: nowIso,
        readAt: null,
        link: '/dashboard/tasks',
      };
      return {
        ...state,
        tasks: [task, ...state.tasks],
        notifications: [notif, ...state.notifications],
      };
    }

    case 'UPDATE_TASK':
      return {
        ...state,
        tasks: state.tasks.map((t) => (t.id === action.payload.id ? action.payload : t)),
      };

    case 'SUBMIT_WORK': {
      const submission = action.payload;
      const task = state.tasks.find((t) => t.id === submission.taskId);
      const notif = managerNotification(
        state,
        managerIdForEmployee(state, submission.employeeId) ?? task?.assignedById,
        'submission_received',
        'Submission received',
        `${personName(submission.employeeId)} submitted "${task?.title || 'a task'}" for review.`,
        `/manager/reviews?sel=${submission.id}`
      );

      const updatedTasks = state.tasks.map((t) => {
        if (t.id !== submission.taskId) return t;
        const activities = [
          { id: `act-${Date.now()}`, type: 'submission' as const, description: 'Submitted work for review', at: nowIso },
          ...(t.activities || []),
        ];
        return { ...t, status: 'Waiting Review' as const, activities };
      });

      const existingIdx = state.submissions.findIndex((s) => s.id === submission.id);
      const updatedSubmissions =
        existingIdx >= 0
          ? state.submissions.map((s, idx) => (idx === existingIdx ? submission : s))
          : [submission, ...state.submissions];

      return {
        ...state,
        tasks: updatedTasks,
        submissions: updatedSubmissions,
        notifications: withNotification(state.notifications, notif),
      };
    }

    case 'RESUBMIT_WORK': {
      const submission = action.payload;
      const task = state.tasks.find((t) => t.id === submission.taskId);
      const notif = managerNotification(
        state,
        managerIdForEmployee(state, submission.employeeId) ?? task?.assignedById,
        'resubmission_received',
        'Resubmission received',
        `${personName(submission.employeeId)} resubmitted "${task?.title || 'a task'}" with updates.`,
        `/manager/reviews?sel=${submission.id}`
      );

      const updatedTasks = state.tasks.map((t) => {
        if (t.id !== submission.taskId) return t;
        const activities = [
          { id: `act-${Date.now()}`, type: 'submission' as const, description: 'Resubmitted work with updates', at: nowIso },
          ...(t.activities || []),
        ];
        return { ...t, status: 'Waiting Review' as const, activities };
      });

      const updatedSubmissions = state.submissions.map((s) =>
        s.id === submission.id ? submission : s
      );

      return {
        ...state,
        tasks: updatedTasks,
        submissions: updatedSubmissions,
        notifications: withNotification(state.notifications, notif),
      };
    }

    case 'REVIEW_SUBMISSION': {
      const input = action.payload;
      const existingSub = state.submissions.find((s) => s.id === input.submissionId);
      if (!existingSub) return state;

      const reviewedSub = submissionService.reviewSubmission(existingSub, input);

      let newTaskStatus: Task['status'] = 'In Progress';
      let newProgress: number | undefined;

      if (input.status === 'Approved') {
        newTaskStatus = 'Completed';
        newProgress = 100;
      } else if (input.status === 'Changes Requested') {
        newTaskStatus = 'In Progress';
      } else if (input.status === 'Rejected') {
        newTaskStatus = 'Rejected';
      } else if (input.status === 'Forwarded') {
        newTaskStatus = 'Forwarded';
      }

      const updatedTasks = state.tasks.map((t) => {
        if (t.id === reviewedSub.taskId) {
          const activities = [
            { id: `act-${Date.now()}`, type: 'status_change' as const, description: `Manager marked: ${input.status}`, at: nowIso, byId: input.reviewerId },
            ...(t.activities || []),
          ];
          return {
            ...t,
            status: newTaskStatus,
            ...(newProgress !== undefined ? { progress: newProgress } : {}),
            activities,
          };
        }
        return t;
      });

      const updatedSubmissions = state.submissions.map((s) =>
        s.id === reviewedSub.id ? reviewedSub : s
      );

      const notif: Notification = {
        id: `notif-${Date.now()}`,
        userId: reviewedSub.employeeId,
        type: 'review_result',
        title: `Submission ${input.status}`,
        body: input.reviewerComment || `Your submission was ${input.status.toLowerCase()}.`,
        createdAt: nowIso,
        readAt: null,
        link: '/dashboard/tasks',
      };

      return {
        ...state,
        tasks: updatedTasks,
        submissions: updatedSubmissions,
        notifications: withNotification(state.notifications, notif),
      };
    }

    case 'ADD_MEETING':
      return { ...state, meetings: [...state.meetings, action.payload] };

    case 'UPDATE_MEETING':
      return {
        ...state,
        meetings: state.meetings.map((m) => (m.id === action.payload.id ? action.payload : m)),
      };

    case 'DELETE_MEETING':
      return {
        ...state,
        meetings: state.meetings.filter((m) => m.id !== action.payload),
      };

    case 'MARK_NOTIFICATION_READ':
      return {
        ...state,
        notifications: state.notifications.map((n) =>
          n.id === action.payload ? { ...n, readAt: n.readAt || nowIso } : n
        ),
      };

    case 'MARK_ALL_NOTIFICATIONS_READ':
      return {
        ...state,
        notifications: state.notifications.map((n) => {
          if (!action.payload || n.userId === action.payload) {
            return { ...n, readAt: n.readAt || nowIso };
          }
          return n;
        }),
      };

    case 'DELETE_NOTIFICATION':
      return {
        ...state,
        notifications: state.notifications.filter((n) => n.id !== action.payload),
      };

    case 'SYNC_SYSTEM_NOTIFICATIONS': {
      const synced = syncSystemNotifications(
        action.payload,
        state.tasks,
        state.meetings,
        state.notifications
      );
      return {
        ...state,
        notifications: synced,
      };
    }

    case 'SYNC_MANAGER_NOTIFICATIONS':
      return syncManagerNotifications(state, action.payload);

    case 'COMMIT_SERVICE_RESULT':
      return action.payload;

    case 'RESET_DATA':
      return action.payload;

    default:
      return state;
  }
};
