import { AttendanceRecord } from '../types/attendance';
import { LeaveRequest, LeaveBalance } from '../types/leave';
import { TimeEntry } from '../types/task';
import { TimesheetApproval } from '../types/approvals';
import { toYmd, addDays, isWeekend, weekStartOf } from '@utils/ymd';

/**
 * Sample data for Phase M4 (attendance, leave and timesheets for the rest of the team).
 * Alex (emp-1) keeps the employee-side seed from seedAttendance.ts.
 */
const TEAMMATES = ['emp-2', 'emp-3', 'emp-4', 'emp-5', 'emp-6', 'emp-7', 'emp-8'];

const at = (ymd: string, h: number, m: number) => {
  const [y, mo, d] = ymd.split('-').map(Number);
  return new Date(y, mo - 1, d, h, m).toISOString();
};

/** `overlap` = the dates of Alex's pending sample leave, so the conflict demo always lines up. */
export const createSeedTeamAttendance = (today: Date, overlap: { from: string; to: string }) => {
  const todayYmd = toYmd(today);
  const attendance: AttendanceRecord[] = [];

  // About 30 working days back, with a fixed pattern so the demo looks the same every time.
  TEAMMATES.forEach((emp, ei) => {
    let collected = 0;
    for (let offset = 1; collected < 30; offset++) {
      const day = addDays(todayYmd, -offset);
      if (isWeekend(day)) continue;
      collected++;
      const k = (collected + ei * 3) % 17;
      const id = `att-${emp}-${day}`;
      if (k === 5) attendance.push({ id, employeeId: emp, date: day, status: 'Absent', notes: 'Sample: unplanned absence' });
      else if (k === 2 || k === 11) attendance.push({ id, employeeId: emp, date: day, status: 'Late', checkInAt: at(day, 10, 10 + ei * 3), checkOutAt: at(day, 18, 40), notes: 'Sample data' });
      else attendance.push({ id, employeeId: emp, date: day, status: 'Present', checkInAt: at(day, 9, ei * 4), checkOutAt: at(day, 18, 5), notes: 'Sample data' });
    }
  });

  // Today: a mix for the Today board. emp-5 is absent, emp-7 has not checked in yet, emp-4 is late.
  if (!isWeekend(todayYmd)) {
    const todayPlan: Record<string, Pick<AttendanceRecord, 'status' | 'checkInAt'>> = {
      'emp-2': { status: 'Present', checkInAt: at(todayYmd, 9, 2) },
      'emp-3': { status: 'Present', checkInAt: at(todayYmd, 8, 55) },
      'emp-4': { status: 'Late', checkInAt: at(todayYmd, 10, 22) },
      'emp-5': { status: 'Absent' },
      'emp-6': { status: 'Present', checkInAt: at(todayYmd, 9, 31) },
      'emp-8': { status: 'Present', checkInAt: at(todayYmd, 9, 15) },
    };
    Object.entries(todayPlan).forEach(([emp, rec]) =>
      attendance.push({ id: `att-${emp}-${todayYmd}`, employeeId: emp, date: todayYmd, notes: 'Sample data', ...rec })
    );
  }

  // Alex's pending sample leave (seedAttendance.ts) covers about today+3 to today+4. Two teammates with
  // approved leave on those days create the conflict warning and push the team past 30%.
  const workDaysAhead = [overlap.from, overlap.to];
  const leaveDay = (emp: string, day: string, type: LeaveRequest['type']): AttendanceRecord => ({
    id: `att-leave-${emp}-${day}`, employeeId: emp, date: day, status: 'Leave', notes: `${type} Leave (Full Day, Approved)`,
  });
  const created = new Date(today.getTime() - 3 * 864e5).toISOString();
  const leaveRequests: LeaveRequest[] = [
    { id: 'leave-team-1', employeeId: 'emp-2', type: 'Earned', fromDate: workDaysAhead[0], toDate: workDaysAhead[1], halfDay: false, reason: 'Sample: family wedding', status: 'Approved', createdAt: created, decidedAt: created, decidedById: 'mgr-1', decisionComment: 'Enjoy!' },
    { id: 'leave-team-2', employeeId: 'emp-6', type: 'Casual', fromDate: workDaysAhead[0], toDate: workDaysAhead[1], halfDay: false, reason: 'Sample: moving house', status: 'Approved', createdAt: created, decidedAt: created, decidedById: 'mgr-1' },
    { id: 'leave-team-3', employeeId: 'emp-5', type: 'Sick', fromDate: addDays(todayYmd, 10), toDate: addDays(todayYmd, 10), halfDay: false, reason: 'Sample: medical appointment', status: 'Pending', createdAt: new Date(today.getTime() - 864e5).toISOString() },
  ];
  [
    leaveDay('emp-2', workDaysAhead[0], 'Earned'),
    leaveDay('emp-2', workDaysAhead[1], 'Earned'),
    leaveDay('emp-6', workDaysAhead[0], 'Casual'),
    leaveDay('emp-6', workDaysAhead[1], 'Casual'),
  ].forEach((r) => { if (!isWeekend(r.date)) attendance.push(r); });

  const leaveBalances: Record<string, LeaveBalance> = Object.fromEntries(
    TEAMMATES.map((emp) => [emp, { Casual: 12, Sick: 8, Earned: emp === 'emp-2' ? 13 : 15 }])
  );

  // Time entries on teammates' tasks: last week (ended, so pending review) and two weeks ago.
  const lastMonday = addDays(weekStartOf(today), -7);
  const entry = (id: string, day: string, h: number, minutes: number, note: string): TimeEntry => ({
    id, startedAt: at(day, h, 0), endedAt: new Date(new Date(at(day, h, 0)).getTime() + minutes * 6e4).toISOString(), minutes, note,
  });
  const timeEntries: Record<string, TimeEntry[]> = {
    'task-emp2-2': [entry('te-2-1', lastMonday, 10, 180, 'Sample: drafting'), entry('te-2-2', addDays(lastMonday, 2), 14, 150, 'Sample: edits')],
    'task-emp3-2': [entry('te-3-1', addDays(lastMonday, 1), 9, 240, 'Sample: research'), entry('te-3-2', addDays(lastMonday, -6), 11, 120, 'Sample: kickoff')],
    'task-emp4-2': [entry('te-4-1', addDays(lastMonday, 3), 10, 300, 'Sample: video edit')],
    'task-emp6-2': [entry('te-6-1', addDays(lastMonday, 4), 13, 90, 'Sample: outreach')],
    'task-emp8-1': [entry('te-8-1', addDays(lastMonday, 1), 15, 60, 'Sample: setup'), entry('te-8-2', addDays(lastMonday, 3), 10, 45, 'Sample: posting')],
  };
  const timesheetApprovals: TimesheetApproval[] = [
    { employeeId: 'emp-3', weekStart: addDays(lastMonday, -7), status: 'Approved', decidedAt: new Date(today.getTime() - 5 * 864e5).toISOString(), decidedById: 'mgr-1' },
  ];

  return { attendance, leaveRequests, leaveBalances, timeEntries, timesheetApprovals };
};
