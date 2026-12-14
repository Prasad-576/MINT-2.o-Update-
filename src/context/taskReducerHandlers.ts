import { Subtask } from '../types/task';
import { Notification } from '../types/notification';
import { AppData, RunningTimer } from '@services/storage';
import { personName } from '@utils/people';
import { AppDataAction } from './appDataTypes';

const getAuthorName = (authorId: string): string => personName(authorId, 'Employee');

export const handleTaskAction = (state: AppData, action: AppDataAction, nowIso: string): AppData | null => {
  switch (action.type) {
    case 'UPDATE_TASK_PROGRESS': {
      const { taskId, progress } = action.payload;
      return {
        ...state,
        tasks: state.tasks.map((t) => {
          if (t.id !== taskId) return t;
          const activities = [
            {
              id: `act-${Date.now()}`,
              type: 'status_change' as const,
              description: `Updated progress to ${progress}%`,
              at: nowIso,
            },
            ...(t.activities || []),
          ];
          return { ...t, progress, activities };
        }),
      };
    }

    case 'ADD_SUBTASK': {
      const { taskId, title } = action.payload;
      return {
        ...state,
        tasks: state.tasks.map((t) => {
          if (t.id !== taskId) return t;
          const newSubtask: Subtask = {
            id: `sub-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`,
            title: title.trim(),
            done: false,
          };
          const subtasks = [...(t.subtasks || []), newSubtask];
          const doneCount = subtasks.filter((s) => s.done).length;
          const progress = Math.round((doneCount / subtasks.length) * 100);
          const activities = [
            { id: `act-${Date.now()}`, type: 'subtask' as const, description: `Added subtask: "${title.trim()}"`, at: nowIso },
            ...(t.activities || []),
          ];
          return { ...t, subtasks, progress, activities };
        }),
      };
    }

    case 'UPDATE_SUBTASK': {
      const { taskId, subtaskId, title, done } = action.payload;
      return {
        ...state,
        tasks: state.tasks.map((t) => {
          if (t.id !== taskId) return t;
          const subtasks = (t.subtasks || []).map((s) => {
            if (s.id !== subtaskId) return s;
            return {
              ...s,
              ...(title !== undefined ? { title: title.trim() } : {}),
              ...(done !== undefined ? { done } : {}),
            };
          });
          const doneCount = subtasks.filter((s) => s.done).length;
          const progress = subtasks.length > 0 ? Math.round((doneCount / subtasks.length) * 100) : t.progress;
          const targetSub = subtasks.find((s) => s.id === subtaskId);
          const actDesc = done !== undefined
            ? (done ? `Completed subtask: "${targetSub?.title}"` : `Reopened subtask: "${targetSub?.title}"`)
            : `Updated subtask: "${targetSub?.title}"`;
          const activities = [
            { id: `act-${Date.now()}`, type: 'subtask' as const, description: actDesc, at: nowIso },
            ...(t.activities || []),
          ];
          return { ...t, subtasks, progress, activities };
        }),
      };
    }

    case 'DELETE_SUBTASK': {
      const { taskId, subtaskId } = action.payload;
      return {
        ...state,
        tasks: state.tasks.map((t) => {
          if (t.id !== taskId) return t;
          const target = (t.subtasks || []).find((s) => s.id === subtaskId);
          const subtasks = (t.subtasks || []).filter((s) => s.id !== subtaskId);
          const doneCount = subtasks.filter((s) => s.done).length;
          const progress = subtasks.length > 0 ? Math.round((doneCount / subtasks.length) * 100) : t.progress;
          const activities = [
            { id: `act-${Date.now()}`, type: 'subtask' as const, description: `Deleted subtask: "${target?.title || 'Subtask'}"`, at: nowIso },
            ...(t.activities || []),
          ];
          return { ...t, subtasks, progress, activities };
        }),
      };
    }

    case 'REORDER_SUBTASKS': {
      const { taskId, subtasks } = action.payload;
      return {
        ...state,
        tasks: state.tasks.map((t) => (t.id === taskId ? { ...t, subtasks } : t)),
      };
    }

    case 'ADD_COMMENT': {
      const { taskId, authorId, body } = action.payload;
      const authorName = getAuthorName(authorId);
      const newComment = { id: `com-${Date.now()}`, authorId, body: body.trim(), createdAt: nowIso };

      const updatedTasks = state.tasks.map((t) => {
        if (t.id !== taskId) return t;
        const comments = [...(t.comments || []), newComment];
        const activities = [
          { id: `act-${Date.now()}`, type: 'comment' as const, description: `Comment added by ${authorName}`, at: nowIso, byId: authorId },
          ...(t.activities || []),
        ];
        return { ...t, comments, activities };
      });

      const currentTask = state.tasks.find((t) => t.id === taskId);
      const recipientId = authorId === currentTask?.assigneeId ? currentTask?.assignedById : currentTask?.assigneeId;

      const newNotif: Notification = {
        id: `notif-${Date.now()}`,
        userId: recipientId || 'emp-1',
        type: 'review_result',
        title: `New Comment on "${currentTask?.title || 'task'}"`,
        body: `${authorName}: "${body.trim().slice(0, 60)}${body.length > 60 ? '...' : ''}"`,
        createdAt: nowIso,
        readAt: null,
        link: `/dashboard/tasks/${taskId}`,
      };

      return {
        ...state,
        tasks: updatedTasks,
        notifications: [newNotif, ...state.notifications],
      };
    }

    case 'START_TIMER': {
      const { taskId } = action.payload;
      const nextTimer: RunningTimer = { taskId, startedAt: nowIso };
      const updatedTasks = state.tasks.map((t) => {
        if (t.id !== taskId) return t;
        const activities = [
          { id: `act-${Date.now()}`, type: 'time_entry' as const, description: 'Started timer', at: nowIso },
          ...(t.activities || []),
        ];
        return { ...t, activities };
      });
      return { ...state, runningTimer: nextTimer, tasks: updatedTasks };
    }

    case 'STOP_TIMER': {
      const { taskId, note } = action.payload;
      const running = state.runningTimer;
      if (!running || running.taskId !== taskId) {
        return { ...state, runningTimer: null };
      }

      const elapsedMs = Math.max(0, Date.now() - new Date(running.startedAt).getTime());
      const minutes = Math.max(1, Math.round(elapsedMs / 60000));
      const entry = {
        id: `time-${Date.now()}`,
        startedAt: running.startedAt,
        endedAt: nowIso,
        minutes,
        note: note || 'Timer tracked',
      };

      const updatedTasks = state.tasks.map((t) => {
        if (t.id !== taskId) return t;
        const timeEntries = [entry, ...(t.timeEntries || [])];
        const activities = [
          { id: `act-${Date.now()}`, type: 'time_entry' as const, description: `Logged ${minutes}m (${note || 'Timer tracked'})`, at: nowIso },
          ...(t.activities || []),
        ];
        return { ...t, timeEntries, activities };
      });

      return { ...state, runningTimer: null, tasks: updatedTasks };
    }

    case 'ADD_TIME_ENTRY': {
      const { taskId, minutes, note } = action.payload;
      const entry = {
        id: `time-${Date.now()}`,
        startedAt: nowIso,
        endedAt: nowIso,
        minutes,
        note: note || 'Manual entry',
      };

      const updatedTasks = state.tasks.map((t) => {
        if (t.id !== taskId) return t;
        const timeEntries = [entry, ...(t.timeEntries || [])];
        const activities = [
          { id: `act-${Date.now()}`, type: 'time_entry' as const, description: `Manually logged ${minutes}m${note ? `: ${note}` : ''}`, at: nowIso },
          ...(t.activities || []),
        ];
        return { ...t, timeEntries, activities };
      });

      return { ...state, tasks: updatedTasks };
    }

    default:
      return null;
  }
};
