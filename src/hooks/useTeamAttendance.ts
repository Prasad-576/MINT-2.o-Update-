import { useMemo } from 'react';
import { useAppData } from './useAppData';
import { useTeam } from './useTeam';
import { buildCell, monthDays, summarizeMonth, todayColumnFor, TODAY_COLUMNS, TodayColumn, GridCell } from '@utils/attendanceGrid';
import { toYmd } from '@utils/ymd';
import { Employee } from '../types/people';
import { AttendanceRecord } from '../types/attendance';

/** Team attendance for one month (YYYY-MM) plus today's board. Read-only, from the store. */
export const useTeamAttendance = (monthKey: string) => {
  const { state } = useAppData();
  const { teamEmployees, teamLeaveRequests } = useTeam();
  const today = toYmd(new Date());

  return useMemo(() => {
    const days = monthDays(monthKey);
    const records = state.attendance.filter((r) => teamEmployees.some((e) => e.id === r.employeeId));
    const rows = teamEmployees.map((employee) => ({
      employee,
      cells: days.map((d) => buildCell(employee.id, d, records, state.holidays, today)),
    }));
    const board = Object.fromEntries(TODAY_COLUMNS.map((c) => [c, [] as { employee: Employee; record?: AttendanceRecord }[]])) as Record<TodayColumn, { employee: Employee; record?: AttendanceRecord }[]>;
    teamEmployees.forEach((employee) => {
      const { column, record } = todayColumnFor(employee.id, today, records, teamLeaveRequests);
      board[column].push({ employee, record });
    });
    return { days, rows, board, today, summary: summarizeMonth(teamEmployees, days, records), todayHoliday: state.holidays.find((h) => h.date === today) };
  }, [monthKey, state.attendance, state.holidays, teamEmployees, teamLeaveRequests, today]);
};

export type AttendanceRow = { employee: Employee; cells: GridCell[] };
