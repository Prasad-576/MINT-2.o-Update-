import { createContext, useReducer, useEffect, ReactNode, Dispatch } from 'react';
import { Task, Subtask } from '../types/task';
import { Meeting } from '../types/meeting';
import { Submission } from '../types/submission';
import { LeaveRequest } from '../types/leave';
import { UserSettings } from '../types/settings';
import { AppData, loadData, saveData } from '@services/storage';
import { createSeedData } from '@services/seed';
import { ReviewSubmissionInput } from '@services/submissionService';
import { syncSystemNotifications } from '@services/notificationService';
import { appDataReducer, AppDataAction } from './appDataReducer';

export interface AppDataContextType {
  state: AppData;
  dispatch: Dispatch<AppDataAction>;
  addTask: (task: Task) => void;
  updateTask: (task: Task) => void;
  updateTaskProgress: (taskId: string, progress: number) => void;
  addSubtask: (taskId: string, title: string) => void;
  updateSubtask: (taskId: string, subtaskId: string, title?: string, done?: boolean) => void;
  deleteSubtask: (taskId: string, subtaskId: string) => void;
  reorderSubtasks: (taskId: string, subtasks: Subtask[]) => void;
  addComment: (taskId: string, authorId: string, body: string) => void;
  startTimer: (taskId: string) => void;
  stopTimer: (taskId: string, note?: string) => void;
  addTimeEntry: (taskId: string, minutes: number, note?: string) => void;
  addMeeting: (meeting: Meeting) => void;
  updateMeeting: (meeting: Meeting) => void;
  deleteMeeting: (id: string) => void;
  submitWork: (submission: Submission) => void;
  resubmitWork: (submission: Submission) => void;
  reviewSubmission: (input: ReviewSubmissionInput) => void;
  checkIn: (employeeId: string, timestamp?: string) => void;
  checkOut: (employeeId: string, timestamp?: string) => void;
  submitLeaveRequest: (request: LeaveRequest) => void;
  cancelLeaveRequest: (requestId: string) => void;
  decideLeaveRequest: (
    requestId: string,
    status: 'Approved' | 'Rejected',
    decidedById: string,
    comment?: string
  ) => void;
  updateSettings: (settings: Partial<UserSettings>) => void;
  markNotificationRead: (id: string) => void;
  markAllNotificationsRead: (userId?: string) => void;
  deleteNotification: (id: string) => void;
  syncNotifications: (employeeId: string) => void;
  resetToSeed: () => void;
  /** Commits the next state returned by a service function. */
  commitServiceResult: (data: AppData) => void;
}

const getInitialData = (): AppData => {
  const loaded = loadData();
  let base: AppData;

  if (loaded && loaded.tasks && loaded.tasks.length > 0) {
    if (!loaded.submissions) loaded.submissions = [];
    if (!loaded.notifications) loaded.notifications = [];
    if (!loaded.attendance || loaded.attendance.length === 0) {
      const seeded = createSeedData(new Date());
      loaded.attendance = seeded.attendance;
      loaded.leaveRequests = seeded.leaveRequests;
      loaded.leaveBalances = seeded.leaveBalances;
      loaded.holidays = seeded.holidays;
    }
    if (!loaded.announcements || loaded.announcements.length === 0) {
      const seeded = createSeedData(new Date());
      loaded.announcements = seeded.announcements;
      loaded.conversations = seeded.conversations;
      loaded.messages = seeded.messages;
      loaded.userSettings = seeded.userSettings;
    }
    base = loaded;
  } else {
    base = createSeedData(new Date());
  }

  const syncedNotifications = syncSystemNotifications(
    'emp-1',
    base.tasks,
    base.meetings,
    base.notifications
  );

  const finalData: AppData = {
    ...base,
    notifications: syncedNotifications,
  };

  saveData(finalData);
  return finalData;
};

export const AppDataContext = createContext<AppDataContextType | undefined>(undefined);

export const AppDataProvider = ({ children }: { children: ReactNode }) => {
  const [state, dispatch] = useReducer(appDataReducer, undefined, getInitialData);

  useEffect(() => {
    saveData(state);
  }, [state]);

  const addTask = (task: Task) => dispatch({ type: 'ADD_TASK', payload: task });
  const updateTask = (task: Task) => dispatch({ type: 'UPDATE_TASK', payload: task });
  const updateTaskProgress = (taskId: string, progress: number) =>
    dispatch({ type: 'UPDATE_TASK_PROGRESS', payload: { taskId, progress } });

  const addSubtask = (taskId: string, title: string) =>
    dispatch({ type: 'ADD_SUBTASK', payload: { taskId, title } });
  const updateSubtask = (taskId: string, subtaskId: string, title?: string, done?: boolean) =>
    dispatch({ type: 'UPDATE_SUBTASK', payload: { taskId, subtaskId, title, done } });
  const deleteSubtask = (taskId: string, subtaskId: string) =>
    dispatch({ type: 'DELETE_SUBTASK', payload: { taskId, subtaskId } });
  const reorderSubtasks = (taskId: string, subtasks: Subtask[]) =>
    dispatch({ type: 'REORDER_SUBTASKS', payload: { taskId, subtasks } });

  const addComment = (taskId: string, authorId: string, body: string) =>
    dispatch({ type: 'ADD_COMMENT', payload: { taskId, authorId, body } });

  const startTimer = (taskId: string) => dispatch({ type: 'START_TIMER', payload: { taskId } });
  const stopTimer = (taskId: string, note?: string) =>
    dispatch({ type: 'STOP_TIMER', payload: { taskId, note } });
  const addTimeEntry = (taskId: string, minutes: number, note?: string) =>
    dispatch({ type: 'ADD_TIME_ENTRY', payload: { taskId, minutes, note } });

  const addMeeting = (meeting: Meeting) => dispatch({ type: 'ADD_MEETING', payload: meeting });
  const updateMeeting = (meeting: Meeting) => dispatch({ type: 'UPDATE_MEETING', payload: meeting });
  const deleteMeeting = (id: string) => dispatch({ type: 'DELETE_MEETING', payload: id });
  const submitWork = (submission: Submission) =>
    dispatch({ type: 'SUBMIT_WORK', payload: submission });
  const resubmitWork = (submission: Submission) =>
    dispatch({ type: 'RESUBMIT_WORK', payload: submission });
  const reviewSubmission = (input: ReviewSubmissionInput) =>
    dispatch({ type: 'REVIEW_SUBMISSION', payload: input });

  const checkIn = (employeeId: string, timestamp?: string) =>
    dispatch({ type: 'CHECK_IN', payload: { employeeId, timestamp } });
  const checkOut = (employeeId: string, timestamp?: string) =>
    dispatch({ type: 'CHECK_OUT', payload: { employeeId, timestamp } });
  const submitLeaveRequest = (request: LeaveRequest) =>
    dispatch({ type: 'SUBMIT_LEAVE_REQUEST', payload: request });
  const cancelLeaveRequest = (requestId: string) =>
    dispatch({ type: 'CANCEL_LEAVE_REQUEST', payload: { requestId } });
  const decideLeaveRequest = (
    requestId: string,
    status: 'Approved' | 'Rejected',
    decidedById: string,
    comment?: string
  ) =>
    dispatch({
      type: 'DECIDE_LEAVE_REQUEST',
      payload: { requestId, status, decidedById, comment },
    });

  const updateSettings = (settings: Partial<UserSettings>) =>
    dispatch({ type: 'UPDATE_SETTINGS', payload: settings });

  const markNotificationRead = (id: string) =>
    dispatch({ type: 'MARK_NOTIFICATION_READ', payload: id });
  const markAllNotificationsRead = (userId?: string) =>
    dispatch({ type: 'MARK_ALL_NOTIFICATIONS_READ', payload: userId });
  const deleteNotification = (id: string) =>
    dispatch({ type: 'DELETE_NOTIFICATION', payload: id });
  const syncNotifications = (employeeId: string) =>
    dispatch({ type: 'SYNC_SYSTEM_NOTIFICATIONS', payload: employeeId });

  const commitServiceResult = (data: AppData) =>
    dispatch({ type: 'COMMIT_SERVICE_RESULT', payload: data });

  const resetToSeed = () => {
    const seeded = createSeedData(new Date());
    saveData(seeded);
    dispatch({ type: 'RESET_DATA', payload: seeded });
  };

  return (
    <AppDataContext.Provider
      value={{
        state,
        dispatch,
        addTask,
        updateTask,
        updateTaskProgress,
        addSubtask,
        updateSubtask,
        deleteSubtask,
        reorderSubtasks,
        addComment,
        startTimer,
        stopTimer,
        addTimeEntry,
        addMeeting,
        updateMeeting,
        deleteMeeting,
        submitWork,
        resubmitWork,
        reviewSubmission,
        checkIn,
        checkOut,
        submitLeaveRequest,
        cancelLeaveRequest,
        decideLeaveRequest,
        updateSettings,
        markNotificationRead,
        markAllNotificationsRead,
        deleteNotification,
        syncNotifications,
        resetToSeed,
        commitServiceResult,
      }}
    >
      {children}
    </AppDataContext.Provider>
  );
};
