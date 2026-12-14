import { AppData } from './storage';
import { flagTimesheetSchema } from './approvalSchemas';
import { taskMutations } from './taskMutations';
import { User } from '../types/user';
import { TimesheetApproval, TimesheetStatus } from '../types/approvals';
import { directReportIds } from '@utils/permissions';
import { addDays, weekStartOf, formatYmd } from '@utils/ymd';

export interface TimesheetWeek {
  key: string; // employeeId|weekStart
  employeeId: string;
  weekStart: string;
  weekEnd: string; // Sunday
  totalMinutes: number;
  byTask: { taskId: string; title: string; minutes: number }[];
  /** 'Open' = the week has not ended yet, so it cannot be reviewed. */
  status: TimesheetStatus | 'Open';
  approval?: TimesheetApproval;
}

export type TimesheetResult = { ok: true; data: AppData } | { ok: false; error: string };

const managerId = (user: User | null) => (user?.role === 'manager' ? user.employeeId : undefined);
const weekLabel = (weekStart: string) => `${formatYmd(weekStart)} – ${formatYmd(addDays(weekStart, 6))}`;

export const timesheetService = {
  /** One row per team member per week with time entries, newest week first. */
  weeksForTeam: (data: AppData, user: User | null, now = new Date()): TimesheetWeek[] => {
    const team = directReportIds(managerId(user));
    const currentWeek = weekStartOf(now);
    const map = new Map<string, TimesheetWeek>();

    data.tasks.forEach((task) => {
      if (!team.has(task.assigneeId)) return;
      (task.timeEntries ?? []).forEach((e) => {
        const minutes = e.minutes ?? 0;
        if (minutes <= 0) return;
        const weekStart = weekStartOf(new Date(e.startedAt));
        const key = `${task.assigneeId}|${weekStart}`;
        const week = map.get(key) ?? { key, employeeId: task.assigneeId, weekStart, weekEnd: addDays(weekStart, 6), totalMinutes: 0, byTask: [], status: 'Open' as const };
        week.totalMinutes += minutes;
        const line = week.byTask.find((b) => b.taskId === task.id);
        if (line) line.minutes += minutes;
        else week.byTask.push({ taskId: task.id, title: task.title, minutes });
        map.set(key, week);
      });
    });

    return Array.from(map.values())
      .map((w) => {
        const approval = data.timesheetApprovals.find((a) => a.employeeId === w.employeeId && a.weekStart === w.weekStart);
        const status: TimesheetWeek['status'] = approval && approval.status !== 'Pending' ? approval.status : w.weekStart < currentWeek ? 'Pending' : 'Open';
        return { ...w, approval, status, byTask: w.byTask.sort((a, b) => b.minutes - a.minutes) };
      })
      .sort((a, b) => b.weekStart.localeCompare(a.weekStart) || a.employeeId.localeCompare(b.employeeId));
  },

  decide: (data: AppData, user: User | null, employeeId: string, weekStart: string, status: 'Approved' | 'Flagged', comment = '', now = new Date()): TimesheetResult => {
    const me = managerId(user);
    if (!me || !directReportIds(me).has(employeeId)) return { ok: false, error: 'You can only review timesheets for your own team.' };
    const week = timesheetService.weeksForTeam(data, user, now).find((w) => w.employeeId === employeeId && w.weekStart === weekStart);
    if (!week) return { ok: false, error: 'No time entries for that week.' };
    if (week.status !== 'Pending') return { ok: false, error: week.status === 'Open' ? 'This week has not ended yet.' : 'This timesheet has already been reviewed.' };

    let cleanComment: string | undefined;
    if (status === 'Flagged') {
      const parsed = flagTimesheetSchema.safeParse({ comment });
      if (!parsed.success) return { ok: false, error: parsed.error.issues[0]?.message ?? 'Add a comment.' };
      cleanComment = parsed.data.comment;
    }

    const record: TimesheetApproval = { employeeId, weekStart, status, comment: cleanComment, decidedAt: now.toISOString(), decidedById: me };
    const hours = Math.round((week.totalMinutes / 60) * 10) / 10;
    const n = taskMutations.notify(
      employeeId,
      status === 'Approved' ? 'Timesheet approved' : 'Timesheet flagged',
      status === 'Approved' ? `Your ${hours} h for ${weekLabel(weekStart)} were approved.` : `Your timesheet for ${weekLabel(weekStart)} was flagged: "${cleanComment}"`,
      '/dashboard/tasks'
    );
    return {
      ok: true,
      data: {
        ...data,
        timesheetApprovals: [record, ...data.timesheetApprovals.filter((a) => !(a.employeeId === employeeId && a.weekStart === weekStart))],
        notifications: [{ ...n, type: 'review_result' as const }, ...data.notifications],
      },
    };
  },
};
