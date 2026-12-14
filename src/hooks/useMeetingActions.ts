import { useAppData } from './useAppData';
import { useAuth } from './useAuth';
import { useTeam } from './useTeam';
import { meetingService } from '@services/meetingService';
import { MeetingFormValues } from '@services/meetingSchemas';
import { AssignTaskFormValues } from '@services/taskSchemas';

/** Manager meeting actions bound to the signed-in user and the store. */
export const useMeetingActions = () => {
  const { state, commitServiceResult } = useAppData();
  const { user } = useAuth();
  const { currentDepartment } = useTeam();
  const run = <R extends { ok: boolean }>(r: R & ({ ok: true; data: typeof state } | { ok: false; error: string })) => {
    if (r.ok) commitServiceResult(r.data);
    return r;
  };
  return {
    detectConflicts: (attendeeIds: string[], startAt: string, endAt: string, ignoreId?: string) => meetingService.detectConflicts(state, attendeeIds, startAt, endAt, ignoreId),
    createMeeting: (v: MeetingFormValues) => run(meetingService.create(state, user, v)),
    updateMeeting: (id: string, v: MeetingFormValues) => run(meetingService.update(state, user, id, v)),
    deleteMeeting: (id: string) => run(meetingService.delete(state, user, id)),
    saveNotes: (id: string, notes: string) => run(meetingService.saveNotes(state, user, id, notes)),
    addActionItem: (id: string, text: string, assigneeId: string) => run(meetingService.addActionItem(state, user, id, text, assigneeId)),
    removeActionItem: (id: string, itemId: string) => run(meetingService.removeActionItem(state, user, id, itemId)),
    createTaskFromActionItem: (id: string, itemId: string, v: AssignTaskFormValues) =>
      run(meetingService.createTaskFromActionItem(state, user, id, itemId, v, currentDepartment?.name ?? '')),
  };
};
