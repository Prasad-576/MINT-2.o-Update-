import { AttendanceRecord, AttendanceStatus, Holiday } from '../types/attendance';
import { LeaveRequest } from '../types/leave';
import { Employee } from '../types/people';
import { daysBetween, isWeekend, toYmd } from './ymd';

/**
 * Seeded rows use ids `att-YYYY-MM-DD` (seedAttendance) and `att-emp-N-…` / `att-leave-emp-N-…`
 * (seedTeamAttendance). Real check-ins are `att-YYYY-MM-DD-emp-N` and approvals `att-leave-leave-…`.
 */
export const isSampleRecord = (r: AttendanceRecord): boolean =>
  /^att-\d{4}-\d{2}-\d{2}$/.test(r.id) || /^att-(leave-)?emp-\d+-/.test(r.id);

export type CellCode = 'P' | 'L' | 'A' | 'V' | 'H';
export const CODE_OF: Record<AttendanceStatus, CellCode> = { Present: 'P', Late: 'L', Absent: 'A', Leave: 'V', Holiday: 'H' };
export const CODE_LABEL: Record<CellCode, string> = { P: 'Present', L: 'Late', A: 'Absent', V: 'On leave', H: 'Holiday' };

export interface GridCell {
  day: string;
  code: CellCode | null;
  weekend: boolean;
  future: boolean;
  record?: AttendanceRecord;
  holiday?: Holiday;
}

export const monthDays = (monthKey: string): string[] => {
  const [y, m] = monthKey.split('-').map(Number);
  return daysBetween(`${monthKey}-01`, toYmd(new Date(y, m, 0)));
};

export const buildCell = (employeeId: string, day: string, records: AttendanceRecord[], holidays: Holiday[], today: string): GridCell => {
  const record = records.find((r) => r.employeeId === employeeId && r.date === day);
  const holiday = holidays.find((h) => h.date === day);
  const weekend = isWeekend(day);
  const code = record ? CODE_OF[record.status] : holiday && !weekend ? 'H' : null;
  return { day, code, weekend, future: day > today, record, holiday };
};

export type TodayColumn = 'Present' | 'Late' | 'Absent' | 'On leave' | 'Not checked in';
export const TODAY_COLUMNS: TodayColumn[] = ['Present', 'Late', 'Absent', 'On leave', 'Not checked in'];

/** Which Today column a person belongs in. Approved leave counts even without an attendance row. */
export const todayColumnFor = (employeeId: string, today: string, records: AttendanceRecord[], leave: LeaveRequest[]): { column: TodayColumn; record?: AttendanceRecord } => {
  const record = records.find((r) => r.employeeId === employeeId && r.date === today);
  if (record?.status === 'Present' || record?.status === 'Late' || record?.status === 'Absent') return { column: record.status, record };
  if (record?.status === 'Leave' || leave.some((l) => l.employeeId === employeeId && l.status === 'Approved' && l.fromDate <= today && l.toDate >= today)) {
    return { column: 'On leave', record };
  }
  return { column: 'Not checked in', record };
};

export interface MonthSummary {
  /** Present or late, out of days with a Present/Late/Absent record. null with no data. */
  attendancePct: number | null;
  late: number;
  absent: number;
  leaveDays: number;
}

export const summarizeMonth = (employees: Employee[], days: string[], records: AttendanceRecord[]): MonthSummary => {
  const ids = new Set(employees.map((e) => e.id));
  const daySet = new Set(days);
  const inMonth = records.filter((r) => ids.has(r.employeeId) && daySet.has(r.date));
  const count = (s: AttendanceStatus) => inMonth.filter((r) => r.status === s).length;
  const present = count('Present');
  const late = count('Late');
  const absent = count('Absent');
  const tracked = present + late + absent;
  return { attendancePct: tracked ? Math.round(((present + late) / tracked) * 100) : null, late, absent, leaveDays: count('Leave') };
};
