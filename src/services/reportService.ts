import { AppData } from './storage';
import { Task, TaskStatus } from '../types/task';
import { Submission } from '../types/submission';
import { User } from '../types/user';
import { completedInRange, isOnTime, averageReviewTurnaroundHours as avgTurnaround } from '@utils/metrics';
import { isOverdue } from '@utils/date';
import { workloadFor, WorkloadLevel } from '@utils/workload';
import { directReportIds } from '@utils/permissions';
import { addDays, parseYmd, weekStartOf, toYmd, formatYmd } from '@utils/ymd';

/**
 * Manager reports. Pure functions of (store data, inclusive date range, employee ids),
 * so they can be unit tested without React. Definitions used everywhere:
 * - assigned: tasks whose assignedAt falls in the range (cancelled tasks excluded).
 * - completed: tasks whose final approval falls in the range (utils/metrics completedInRange).
 * - on time: completed tasks approved by their deadline (utils/metrics isOnTime).
 * - rework: submissions sent in the range that needed changes at least once.
 * - hours: time entries that started in the range.
 */
export interface DateRange { from: string; to: string } // YYYY-MM-DD, inclusive

const startOf = (ymd: string) => { const d = parseYmd(ymd); d.setHours(0, 0, 0, 0); return d; };
const endOf = (ymd: string) => { const d = parseYmd(ymd); d.setHours(23, 59, 59, 999); return d; };
const inRange = (iso: string | undefined, r: DateRange) => {
  if (!iso) return false;
  const t = new Date(iso).getTime();
  return t >= startOf(r.from).getTime() && t <= endOf(r.to).getTime();
};
const pct = (part: number, whole: number): number | null => (whole ? Math.round((part / whole) * 100) : null);
const round1 = (n: number) => Math.round(n * 10) / 10;

export const rangeLengthDays = (r: DateRange) => Math.round((startOf(r.to).getTime() - startOf(r.from).getTime()) / 864e5) + 1;
/** The period of the same length that ends the day before `r` starts. */
export const previousRange = (r: DateRange): DateRange => {
  const to = addDays(r.from, -1);
  return { from: addDays(to, -(rangeLengthDays(r) - 1)), to };
};

/** Only the manager's direct reports, whatever was requested. Empty request = whole team. */
export const scopeEmployees = (user: User | null, requested: string[]): string[] => {
  const team = directReportIds(user?.role === 'manager' ? user.employeeId : undefined);
  return requested.length ? requested.filter((id) => team.has(id)) : Array.from(team);
};

const scoped = (data: AppData, ids: string[]) => {
  const set = new Set(ids);
  return {
    tasks: data.tasks.filter((t) => set.has(t.assigneeId) && t.status !== 'Cancelled'),
    submissions: data.submissions.filter((s) => set.has(s.employeeId)),
  };
};

const assignedIn = (tasks: Task[], r: DateRange) => tasks.filter((t) => inRange(t.assignedAt, r));
const completedIn = (tasks: Task[], subs: Submission[], r: DateRange) => completedInRange(tasks, subs, startOf(r.from), endOf(r.to));
const needsRework = (s: Submission) =>
  s.previousVersions.length > 0 || s.status === 'Changes Requested' || s.history.some((h) => h.action.toLowerCase().includes('changes requested'));
const minutesIn = (tasks: Task[], r: DateRange) =>
  tasks.reduce((sum, t) => sum + (t.timeEntries ?? []).filter((e) => inRange(e.startedAt, r)).reduce((m, e) => m + (e.minutes ?? 0), 0), 0);

export const reworkRate = (data: AppData, r: DateRange, ids: string[]): number | null => {
  const subs = scoped(data, ids).submissions.filter((s) => inRange(s.submittedAt, r));
  return pct(subs.filter(needsRework).length, subs.length);
};

export const averageReviewTurnaroundHours = (data: AppData, r: DateRange, ids: string[]): number | null => {
  const reviewed = scoped(data, ids).submissions.filter((s) => inRange(s.reviewedAt, r));
  return reviewed.length ? avgTurnaround(reviewed) : null;
};

export const hasTimeEntries = (data: AppData, ids: string[]) => scoped(data, ids).tasks.some((t) => (t.timeEntries ?? []).length > 0);

export interface ReportSummary {
  assigned: number;
  completed: number;
  /** Of the tasks assigned in the range, the share that is completed now. */
  completionRate: number | null;
  onTimePct: number | null;
  avgTurnaroundHours: number | null;
  /** Live snapshot, independent of the range. */
  overdueNow: number;
  reworkRate: number | null;
  totalHours: number;
}

export const summary = (data: AppData, r: DateRange, ids: string[], now = new Date()): ReportSummary => {
  const { tasks, submissions } = scoped(data, ids);
  const assigned = assignedIn(tasks, r);
  const completed = completedIn(tasks, submissions, r);
  return {
    assigned: assigned.length,
    completed: completed.length,
    completionRate: pct(assigned.filter((t) => t.status === 'Completed' || t.status === 'Approved').length, assigned.length),
    onTimePct: pct(completed.filter((t) => isOnTime(t, submissions)).length, completed.length),
    avgTurnaroundHours: averageReviewTurnaroundHours(data, r, ids),
    overdueNow: tasks.filter((t) => isOverdue(t.dueAt, t.status) && new Date(t.dueAt).getTime() < now.getTime()).length,
    reworkRate: reworkRate(data, r, ids),
    totalHours: round1(minutesIn(tasks, r) / 60),
  };
};

export interface WeekPoint { weekStart: string; label: string; value: number | null }

/** Monday-start weeks touching the range; each week is clipped to the range. */
const weeksOf = (r: DateRange): DateRange[] => {
  const out: DateRange[] = [];
  for (let ws = weekStartOf(parseYmd(r.from)); ws <= r.to; ws = addDays(ws, 7)) {
    out.push({ from: ws < r.from ? r.from : ws, to: addDays(ws, 6) > r.to ? r.to : addDays(ws, 6) });
  }
  return out;
};
const weekLabel = (w: DateRange) => formatYmd(weekStartOf(parseYmd(w.from)));

export const completedPerWeek = (data: AppData, r: DateRange, ids: string[]): WeekPoint[] => {
  const { tasks, submissions } = scoped(data, ids);
  return weeksOf(r).map((w) => ({ weekStart: w.from, label: weekLabel(w), value: completedIn(tasks, submissions, w).length }));
};

export const onTimeTrend = (data: AppData, r: DateRange, ids: string[]): WeekPoint[] => {
  const { tasks, submissions } = scoped(data, ids);
  return weeksOf(r).map((w) => {
    const done = completedIn(tasks, submissions, w);
    return { weekStart: w.from, label: weekLabel(w), value: pct(done.filter((t) => isOnTime(t, submissions)).length, done.length) };
  });
};

/** Status of the tasks assigned in the range (current status). */
export const tasksByStatus = (data: AppData, r: DateRange, ids: string[]): { status: TaskStatus; count: number }[] => {
  const counts = new Map<TaskStatus, number>();
  assignedIn(scoped(data, ids).tasks, r).forEach((t) => counts.set(t.status, (counts.get(t.status) ?? 0) + 1));
  return Array.from(counts, ([status, count]) => ({ status, count })).sort((a, b) => b.count - a.count);
};

export const tasksPerEmployee = (data: AppData, r: DateRange, ids: string[], nameOf: (id: string) => string) =>
  ids.map((id) => ({ employeeId: id, name: nameOf(id), count: assignedIn(scoped(data, [id]).tasks, r).length })).sort((a, b) => b.count - a.count || a.name.localeCompare(b.name));

export const hoursByEmployee = (data: AppData, r: DateRange, ids: string[]) =>
  ids.map((id) => ({ employeeId: id, hours: round1(minutesIn(scoped(data, [id]).tasks, r) / 60) }));

export interface EmployeeReportRow {
  employeeId: string;
  name: string;
  assigned: number;
  completed: number;
  onTimePct: number | null;
  avgRating: number | null;
  workload: WorkloadLevel;
  hours: number;
}

export const employeeTable = (data: AppData, r: DateRange, ids: string[], nameOf: (id: string) => string): EmployeeReportRow[] =>
  ids.map((id) => {
    const { tasks, submissions } = scoped(data, [id]);
    const done = completedIn(tasks, submissions, r);
    const rated = submissions.filter((s) => s.rating !== undefined && inRange(s.reviewedAt, r));
    return {
      employeeId: id,
      name: nameOf(id),
      assigned: assignedIn(tasks, r).length,
      completed: done.length,
      onTimePct: pct(done.filter((t) => isOnTime(t, submissions)).length, done.length),
      avgRating: rated.length ? round1(rated.reduce((n, s) => n + (s.rating ?? 0), 0) / rated.length) : null,
      workload: workloadFor(id, data.tasks).level,
      hours: round1(minutesIn(tasks, r) / 60),
    };
  });

/** One row per task assigned or completed in the range, for the tasks CSV. */
export const tasksInRange = (data: AppData, r: DateRange, ids: string[]): Task[] => {
  const { tasks, submissions } = scoped(data, ids);
  const done = new Set(completedIn(tasks, submissions, r).map((t) => t.id));
  return tasks.filter((t) => inRange(t.assignedAt, r) || done.has(t.id)).sort((a, b) => a.assignedAt.localeCompare(b.assignedAt));
};

export const presetRange = (preset: 'week' | 'month' | '30d', today = new Date()): DateRange => {
  const t = toYmd(today);
  if (preset === 'week') return { from: weekStartOf(today), to: addDays(weekStartOf(today), 6) };
  if (preset === 'month') return { from: `${t.slice(0, 7)}-01`, to: toYmd(new Date(today.getFullYear(), today.getMonth() + 1, 0)) };
  return { from: addDays(t, -29), to: t };
};

export const reportService = {
  summary, completedPerWeek, tasksByStatus, tasksPerEmployee, onTimeTrend, reworkRate,
  averageReviewTurnaroundHours, hoursByEmployee, employeeTable, tasksInRange, previousRange, scopeEmployees, hasTimeEntries, presetRange,
};
