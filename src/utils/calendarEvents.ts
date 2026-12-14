import { AppData } from '@services/storage';
import { Task } from '../types/task';
import { Meeting } from '../types/meeting';
import { LeaveRequest } from '../types/leave';
import { Holiday } from '../types/attendance';
import { isOverdue, formatTime } from './date';
import { participantsOf } from './meetings';
import { daysBetween, isWeekend, toYmd } from './ymd';

export type CalendarLayer = 'deadlines' | 'meetings' | 'leave' | 'holidays';
export const ALL_LAYERS: CalendarLayer[] = ['deadlines', 'meetings', 'leave', 'holidays'];

export type CalendarEvent =
  | { kind: 'deadline'; id: string; day: string; title: string; at: string; overdue: boolean; personId: string; task: Task }
  | { kind: 'meeting'; id: string; day: string; title: string; at: string; endAt: string; meeting: Meeting }
  | { kind: 'leave'; id: string; day: string; title: string; personId: string; leave: LeaveRequest }
  | { kind: 'holiday'; id: string; day: string; title: string; holiday: Holiday };

interface Scope {
  managerId: string | undefined;
  teamIds: Set<string>;
  layers: CalendarLayer[];
  /** Only this team member's items (meetings they attend, their deadlines and leave). */
  employeeId?: string;
}

const timeOf = (iso: string) => new Date(iso).getTime();

/**
 * Everything on the manager's calendar, one event per day it touches.
 * Meetings: those the manager or any direct report takes part in.
 */
export const buildCalendarEvents = (data: AppData, { managerId, teamIds, layers, employeeId }: Scope, personName: (id: string) => string): CalendarEvent[] => {
  const people = employeeId ? new Set([employeeId]) : teamIds;
  const on = new Set(layers);
  const out: CalendarEvent[] = [];

  if (on.has('deadlines')) {
    data.tasks
      .filter((t) => people.has(t.assigneeId) && t.status !== 'Cancelled')
      .forEach((t) => out.push({ kind: 'deadline', id: `d-${t.id}`, day: toYmd(new Date(t.dueAt)), title: t.title, at: t.dueAt, overdue: isOverdue(t.dueAt, t.status), personId: t.assigneeId, task: t }));
  }
  if (on.has('meetings')) {
    data.meetings
      .filter((m) => {
        const who = participantsOf(m);
        return employeeId ? who.includes(employeeId) : who.some((id) => id === managerId || teamIds.has(id));
      })
      .forEach((m) => out.push({ kind: 'meeting', id: `m-${m.id}`, day: toYmd(new Date(m.startAt)), title: m.title, at: m.startAt, endAt: m.endAt, meeting: m }));
  }
  if (on.has('leave')) {
    data.leaveRequests
      .filter((l) => l.status === 'Approved' && people.has(l.employeeId))
      .forEach((l) =>
        daysBetween(l.fromDate, l.toDate)
          .filter((d) => !isWeekend(d))
          .forEach((day) => out.push({ kind: 'leave', id: `l-${l.id}-${day}`, day, title: `${personName(l.employeeId)} · ${l.type} leave`, personId: l.employeeId, leave: l }))
      );
  }
  if (on.has('holidays')) {
    data.holidays.forEach((h) => out.push({ kind: 'holiday', id: `h-${h.id}`, day: h.date, title: h.name, holiday: h }));
  }

  const order = { holiday: 0, leave: 1, meeting: 2, deadline: 3 } as const;
  return out.sort((a, b) => a.day.localeCompare(b.day) || order[a.kind] - order[b.kind] || ('at' in a && 'at' in b ? timeOf(a.at) - timeOf(b.at) : 0));
};

export const eventsByDay = (events: CalendarEvent[]): Map<string, CalendarEvent[]> => {
  const map = new Map<string, CalendarEvent[]>();
  events.forEach((e) => map.set(e.day, [...(map.get(e.day) ?? []), e]));
  return map;
};

/** Sunday-first 6×7 grid of days covering `monthKey` (YYYY-MM). */
export const monthMatrix = (monthKey: string): string[] => {
  const [y, m] = monthKey.split('-').map(Number);
  const first = new Date(y, m - 1, 1, 12);
  const start = new Date(first);
  start.setDate(1 - first.getDay());
  return Array.from({ length: 42 }, (_, i) => {
    const d = new Date(start);
    d.setDate(start.getDate() + i);
    return toYmd(d);
  });
};

export const shiftMonth = (monthKey: string, delta: number): string => {
  const [y, m] = monthKey.split('-').map(Number);
  const d = new Date(y, m - 1 + delta, 1, 12);
  return toYmd(d).slice(0, 7);
};

/** Kind is carried by icon + text as well as colour. */
export const eventLabel = (e: CalendarEvent): string => {
  if (e.kind === 'deadline') return `${e.overdue ? 'Overdue deadline' : 'Deadline'}: ${e.title}`;
  if (e.kind === 'meeting') return `Meeting ${formatTime(e.at)}: ${e.title}`;
  if (e.kind === 'leave') return `Leave: ${e.title}`;
  return `Holiday: ${e.title}`;
};


/** Every day in a month (YYYY-MM). */
export const monthDaysOf = (monthKey: string): string[] => monthMatrix(monthKey).filter((d) => d.startsWith(monthKey));
