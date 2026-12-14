import { useMemo } from 'react';
import { useAppData } from './useAppData';
import { useAuth } from './useAuth';
import { useTeam } from './useTeam';
import { useTeamStats } from './useTeamStats';
import { useApprovals } from './useApprovals';
import { useManagerSettings } from './useManagerSettings';
import { AppData } from '@services/storage';
import { Task } from '../types/task';
import { assignedTeamTasks, inWaitingBand, isDueSoonWithoutProgress } from '@utils/attention';
import { isOverdue } from '@utils/date';
import { completedInRange } from '@utils/metrics';
import { isMeetingVisibleTo } from '@utils/meetings';
import { personName } from '@utils/people';
import { isHeavyLoad } from '@utils/workload';
import { toYmd } from '@utils/ymd';

const DAY = 864e5;
const WINDOW_DAYS = 30;

export type AttentionTone = 'red' | 'amber' | 'neutral';

export interface AttentionRow {
  key: string;
  count: number;
  label: string;
  detail?: string;
  href: string;
  tone: AttentionTone;
}

export interface StatTrend {
  trend: 'up' | 'down' | 'neutral';
  text: string;
}

export interface AgendaItem {
  id: string;
  kind: 'meeting' | 'deadline';
  at: string; // ISO
  title: string;
  detail: string;
  href: string;
  overdue?: boolean;
}

export interface ActivityItem {
  id: string;
  at: string; // ISO
  text: string;
  detail?: string;
  href?: string;
}

/** "+3 vs previous 30 days"; 'No previous data' when the earlier window has nothing to compare with. */
export const trendAgainst = (current: number, previous: number, suffix = 'vs previous 30 days'): StatTrend => {
  if (previous === 0) return { trend: 'neutral', text: 'No previous data' };
  const diff = current - previous;
  if (diff === 0) return { trend: 'neutral', text: `No change ${suffix}` };
  return { trend: diff > 0 ? 'up' : 'down', text: `${diff > 0 ? '+' : ''}${diff} ${suffix}` };
};

const inWindow = (iso: string | undefined, from: number, to: number) => {
  if (!iso) return false;
  const t = new Date(iso).getTime();
  return t > from && t <= to;
};

const DONE: Task['status'][] = ['Completed', 'Approved', 'Cancelled'];
const plural = (n: number, one: string, many = `${one}s`) => `${n} ${n === 1 ? one : many}`;

/** The last events across the team: task activity, submission history and approval decisions. */
const recentActivity = (data: AppData, teamIds: Set<string>, limit: number): ActivityItem[] => {
  const items: ActivityItem[] = [];
  const titleOf = (taskId: string) => data.tasks.find((t) => t.id === taskId)?.title ?? 'a task';

  data.tasks
    .filter((t) => teamIds.has(t.assigneeId))
    .forEach((t) =>
      (t.activities ?? [])
        // Submissions and review decisions come from submission history below, so skip their echoes here.
        .filter((a) => a.type !== 'submission' && !a.description.startsWith('Manager marked') && !a.description.startsWith('Founder'))
        .forEach((a) =>
          items.push({ id: `act-${t.id}-${a.id}`, at: a.at, text: `${personName(a.byId ?? t.assigneeId)}: ${a.description}`, detail: t.title, href: `/manager/tasks?open=${t.id}` })
        )
    );

  data.submissions
    .filter((s) => teamIds.has(s.employeeId))
    .forEach((s) =>
      s.history.forEach((h, i) =>
        items.push({ id: `sub-${s.id}-${i}`, at: h.at, text: `${h.by}: ${h.action}`, detail: titleOf(s.taskId), href: `/manager/reviews?tab=all&sel=${s.id}` })
      )
    );

  data.leaveRequests
    .filter((r) => teamIds.has(r.employeeId))
    .forEach((r) => {
      items.push({ id: `leave-${r.id}`, at: r.createdAt, text: `${personName(r.employeeId)} requested ${r.type.toLowerCase()} leave`, detail: `${r.fromDate} to ${r.toDate}`, href: '/manager/approvals' });
      if (r.decidedAt && (r.status === 'Approved' || r.status === 'Rejected')) {
        items.push({ id: `leave-d-${r.id}`, at: r.decidedAt, text: `${personName(r.decidedById ?? '', 'Manager')} ${r.status.toLowerCase()} ${personName(r.employeeId)}'s leave`, detail: `${r.fromDate} to ${r.toDate}`, href: '/manager/approvals' });
      }
    });

  data.extensionRequests
    .filter((r) => teamIds.has(r.employeeId))
    .forEach((r) => {
      items.push({ id: `ext-${r.id}`, at: r.createdAt, text: `${personName(r.employeeId)} asked for a deadline extension`, detail: titleOf(r.taskId), href: '/manager/approvals?tab=extensions' });
      if (r.decidedAt && r.status !== 'Pending') {
        items.push({ id: `ext-d-${r.id}`, at: r.decidedAt, text: `Extension ${r.status.toLowerCase()} for ${personName(r.employeeId)}`, detail: titleOf(r.taskId), href: '/manager/approvals?tab=extensions' });
      }
    });

  data.timesheetApprovals
    .filter((a) => teamIds.has(a.employeeId) && a.decidedAt && a.status !== 'Pending')
    .forEach((a) =>
      items.push({ id: `ts-${a.employeeId}-${a.weekStart}`, at: a.decidedAt as string, text: `Timesheet ${a.status.toLowerCase()} for ${personName(a.employeeId)}`, detail: `Week of ${a.weekStart}`, href: '/manager/approvals?tab=timesheets' })
    );

  const now = Date.now();
  return items
    .filter((i) => new Date(i.at).getTime() <= now)
    .sort((a, b) => b.at.localeCompare(a.at))
    .slice(0, limit);
};

/** Everything the manager dashboard home computes, scoped to direct reports. */
export const useManagerDashboard = () => {
  const { state } = useAppData();
  const { user } = useAuth();
  const { teamEmployees, teamTasks, teamSubmissions } = useTeam();
  const members = useTeamStats();
  const { counts: approvalCounts } = useApprovals();
  const { settings } = useManagerSettings();
  const managerId = user?.employeeId;

  const teamIds = useMemo(() => new Set(teamEmployees.map((e) => e.id)), [teamEmployees]);
  const assigned = useMemo(() => assignedTeamTasks(state.tasks, managerId, teamIds), [state.tasks, managerId, teamIds]);

  // Each count uses the same predicate as the list its link opens (see utils/attention.ts).
  const attention: AttentionRow[] = useMemo(() => {
    const now = Date.now();
    const red = teamSubmissions.filter((s) => inWaitingBand(s, 'red', settings, now)).length;
    const amber = teamSubmissions.filter((s) => inWaitingBand(s, 'amber', settings, now)).length;
    const overdue = assigned.filter((t) => isOverdue(t.dueAt, t.status)).length;
    const heavy = members.filter((m) => isHeavyLoad(m.stats.workload.level)).length;
    const stalled = assigned.filter((t) => isDueSoonWithoutProgress(t, now)).length;
    const a = approvalCounts;
    const rows: AttentionRow[] = [
      { key: 'red', count: red, label: `${red === 1 ? 'Submission' : 'Submissions'} waiting ${settings.redHours}+ hours`, href: '/manager/reviews?wait=red', tone: 'red' },
      { key: 'amber', count: amber, label: `${amber === 1 ? 'Submission' : 'Submissions'} waiting ${settings.amberHours}–${settings.redHours} hours`, href: '/manager/reviews?wait=amber', tone: 'amber' },
      { key: 'overdue', count: overdue, label: `Overdue ${overdue === 1 ? 'task' : 'tasks'} across the team`, href: '/manager/tasks?overdue=1', tone: 'red' },
      {
        key: 'approvals',
        count: a.total,
        label: `Pending ${a.total === 1 ? 'approval' : 'approvals'}`,
        detail: [a.leave && plural(a.leave, 'leave request'), a.timesheets && plural(a.timesheets, 'timesheet'), a.extensions && plural(a.extensions, 'extension')].filter(Boolean).join(' · '),
        href: '/manager/approvals',
        tone: 'amber',
      },
      { key: 'heavy', count: heavy, label: `${heavy === 1 ? 'Person' : 'People'} at Heavy or Overloaded workload`, href: '/manager/employees?workload=heavy', tone: 'amber' },
      { key: 'stalled', count: stalled, label: `Due in 48 hours with no progress`, href: '/manager/tasks?stalled=1', tone: 'neutral' },
    ];
    return rows.filter((r) => r.count > 0);
  }, [teamSubmissions, assigned, members, approvalCounts, settings]);

  const stats = useMemo(() => {
    const now = Date.now();
    const curFrom = now - WINDOW_DAYS * DAY;
    const prevFrom = now - 2 * WINDOW_DAYS * DAY;
    const both = <T,>(list: T[], at: (x: T) => string | undefined) => ({
      cur: list.filter((x) => inWindow(at(x), curFrom, now)).length,
      prev: list.filter((x) => inWindow(at(x), prevFrom, curFrom)).length,
    });

    const assignedWin = both(assigned, (t) => t.assignedAt);
    const receivedWin = both(teamSubmissions, (s) => s.submittedAt);
    const forwardedWin = both(teamSubmissions, (s) => s.forwardedAt);
    const completedCur = completedInRange(teamTasks, teamSubmissions, new Date(curFrom), new Date(now)).length;
    const completedPrev = completedInRange(teamTasks, teamSubmissions, new Date(prevFrom), new Date(curFrom)).length;
    const sizeThen = teamEmployees.filter((e) => e.joinDate && new Date(e.joinDate).getTime() <= curFrom).length;

    return {
      assigned: { value: assigned.length, ...trendAgainst(assignedWin.cur, assignedWin.prev, 'assigned vs previous 30 days') },
      pending: { value: teamSubmissions.filter((s) => s.status === 'Waiting Review').length, ...trendAgainst(receivedWin.cur, receivedWin.prev, 'received vs previous 30 days') },
      completed: { value: completedCur, ...trendAgainst(completedCur, completedPrev) },
      forwarded: { value: teamSubmissions.filter((s) => s.status === 'Forwarded').length, ...trendAgainst(forwardedWin.cur, forwardedWin.prev, 'forwarded vs previous 30 days') },
      employees: { value: teamEmployees.length, ...trendAgainst(teamEmployees.length, sizeThen, 'vs 30 days ago') },
    };
  }, [assigned, teamSubmissions, teamTasks, teamEmployees]);

  const workload = useMemo(
    () => [...members].sort((a, b) => b.stats.workload.score - a.stats.workload.score || a.employee.name.localeCompare(b.employee.name)),
    [members]
  );

  const agenda: AgendaItem[] = useMemo(() => {
    const today = toYmd(new Date());
    const meetings: AgendaItem[] = state.meetings
      .filter((m) => isMeetingVisibleTo(m, managerId) && toYmd(new Date(m.startAt)) === today)
      .map((m) => ({ id: `m-${m.id}`, kind: 'meeting', at: m.startAt, title: m.title, detail: m.people, href: `/manager/calendar?meeting=${m.id}` }));
    const deadlines: AgendaItem[] = [...teamTasks, ...state.tasks.filter((t) => t.assigneeId === managerId)]
      .filter((t) => !DONE.includes(t.status) && toYmd(new Date(t.dueAt)) === today)
      .map((t) => {
        const own = t.assigneeId === managerId;
        return {
          id: `d-${t.id}`,
          kind: 'deadline',
          at: t.dueAt,
          title: t.title,
          detail: own ? 'Your task' : personName(t.assigneeId),
          href: own ? `/manager/tasks?tab=mine&open=${t.id}` : `/manager/tasks?open=${t.id}`,
          overdue: isOverdue(t.dueAt, t.status),
        };
      });
    return [...meetings, ...deadlines].sort((a, b) => a.at.localeCompare(b.at));
  }, [state.meetings, state.tasks, teamTasks, managerId]);

  const activity = useMemo(() => recentActivity(state, teamIds, 10), [state, teamIds]);

  return { attention, stats, workload, agenda, activity };
};
