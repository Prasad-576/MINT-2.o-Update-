import { useMemo } from 'react';
import { useAppData } from './useAppData';
import { useAuth } from './useAuth';
import { taskService } from '@services/taskService';
import { taskTemplateService } from '@services/taskTemplateService';
import { extensionService } from '@services/extensionService';
import { AppData } from '@services/storage';
import { AssignTaskFormValues, EditTaskFormValues } from '@services/taskSchemas';
import { TaskStatus } from '../types/task';

type Outcome<T = object> = ({ ok: true } & T) | { ok: false; error: string };

/**
 * Task management actions bound to the signed-in user and the store.
 * Each returns { ok, error } so the caller can show a toast or inline message.
 */
export const useTaskActions = () => {
  const { state, commitServiceResult } = useAppData();
  const { user } = useAuth();

  const commit = <T extends object>(result: ({ ok: true; data: AppData } & T) | { ok: false; error: string }): Outcome<T> => {
    if (!result.ok) return result;
    commitServiceResult(result.data);
    return result;
  };

  const drafts = useMemo(
    () => state.taskDrafts.filter((d) => user?.employeeId && d.assignedById === user.employeeId),
    [state.taskDrafts, user?.employeeId]
  );
  const templates = useMemo(() => taskTemplateService.listFor(state, user), [state, user]);
  const pendingExtensions = useMemo(() => extensionService.pendingForManager(state, user), [state, user]);

  return {
    drafts,
    templates,
    pendingExtensions,
    createTasks: (values: AssignTaskFormValues, meta: { department: string; draftId?: string; templateId?: string }) =>
      commit(taskService.createTasks(state, user, values, meta)),
    saveDraft: (values: Partial<AssignTaskFormValues> & { title: string }, draftId?: string) =>
      commit(taskService.saveDraft(state, user, values, draftId)),
    deleteDraft: (draftId: string) => commit(taskService.deleteDraft(state, user, draftId)),
    updateTask: (taskId: string, values: EditTaskFormValues) => commit(taskService.updateTask(state, user, taskId, values)),
    reassignTask: (taskId: string, newAssigneeId: string, note?: string) =>
      commit(taskService.reassignTask(state, user, taskId, newAssigneeId, note)),
    extendDeadline: (taskId: string, newDueAt: string, reason: string) =>
      commit(taskService.extendDeadline(state, user, taskId, newDueAt, reason)),
    cancelTask: (taskId: string, reason: string) => commit(taskService.cancelTask(state, user, taskId, reason)),
    updateOwnTask: (taskId: string, change: { status?: TaskStatus; progress?: number }) =>
      commit(taskService.updateOwnTask(state, user, taskId, change)),
    saveTemplate: (name: string, values: Partial<AssignTaskFormValues>) =>
      commit(taskTemplateService.save(state, user, name, values)),
    requestExtension: (taskId: string, requestedDueAt: string, reason: string) =>
      commit(extensionService.request(state, user, taskId, requestedDueAt, reason)),
    approveExtension: (requestId: string) => commit(extensionService.approve(state, user, requestId)),
    declineExtension: (requestId: string, comment: string) => commit(extensionService.decline(state, user, requestId, comment)),
  };
};
