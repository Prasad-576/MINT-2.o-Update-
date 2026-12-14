import { useMemo } from 'react';
import { useAppData } from './useAppData';
import { useAuth } from './useAuth';
import { isMeetingVisibleTo } from '@utils/meetings';

/** Meetings the signed-in person organises or is invited to. */
export const useMyMeetings = () => {
  const { state } = useAppData();
  const { user } = useAuth();
  const me = user?.employeeId;
  return useMemo(() => state.meetings.filter((m) => isMeetingVisibleTo(m, me)), [state.meetings, me]);
};
