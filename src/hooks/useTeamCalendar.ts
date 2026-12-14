import { useMemo } from 'react';
import { useAppData } from './useAppData';
import { useAuth } from './useAuth';
import { useTeam } from './useTeam';
import { buildCalendarEvents, eventsByDay, CalendarLayer, ALL_LAYERS } from '@utils/calendarEvents';
import { personName } from '@utils/people';

/** Calendar events for the signed-in manager's team, grouped by day. */
export const useTeamCalendar = (layers: CalendarLayer[] = ALL_LAYERS, employeeId?: string) => {
  const { state } = useAppData();
  const { user } = useAuth();
  const { teamEmployees } = useTeam();
  const managerId = user?.employeeId;

  return useMemo(() => {
    const teamIds = new Set(teamEmployees.map((e) => e.id));
    const events = buildCalendarEvents(state, { managerId, teamIds, layers, employeeId }, (id) => personName(id));
    return { events, byDay: eventsByDay(events) };
  }, [state, managerId, teamEmployees, layers, employeeId]);
};
