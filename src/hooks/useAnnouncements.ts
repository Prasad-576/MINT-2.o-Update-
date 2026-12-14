import { useMemo } from 'react';
import { useAppData } from './useAppData';
import { useAuth } from './useAuth';
import { announcementService, AnnouncementResult } from '@services/announcementService';
import { AnnouncementFormValues } from '@services/announcementSchemas';

/** Announcements the signed-in person may see: company posts plus team posts addressed to them. */
export const useVisibleAnnouncements = () => {
  const { state } = useAppData();
  const { user } = useAuth();
  return useMemo(() => announcementService.visibleTo(state, user?.employeeId), [state, user?.employeeId]);
};

/** The manager's own team announcements and the actions on them. */
export const useManagerAnnouncements = () => {
  const { state, commitServiceResult } = useAppData();
  const { user } = useAuth();
  const lists = useMemo(() => announcementService.mine(state, user), [state, user]);
  const run = (r: AnnouncementResult) => { if (r.ok) commitServiceResult(r.data); return r; };
  return {
    ...lists,
    save: (values: AnnouncementFormValues, id?: string) => run(announcementService.save(state, user, values, id)),
    togglePin: (id: string) => run(announcementService.togglePin(state, user, id)),
    remove: (id: string) => run(announcementService.remove(state, user, id)),
  };
};
