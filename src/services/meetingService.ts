import { AppData } from './storage';
import { meetingFormSchema, MeetingFormValues, actionItemSchema, meetingNotesSchema, toIso } from './meetingSchemas';
import { taskService } from './taskService';
import { taskMutations } from './taskMutations';
import { AssignTaskFormValues } from './taskSchemas';
import { User } from '../types/user';
import { Meeting, MeetingActionItem } from '../types/meeting';
import { Notification } from '../types/notification';
import { directReportIds } from '@utils/permissions';
import { meetingsOverlap, participantsOf, peopleSummary, isPastMeeting } from '@utils/meetings';
import { personName } from '@utils/people';
import { formatDate, formatTime } from '@utils/date';
import { toYmd } from '@utils/ymd';

export interface MeetingConflict {
  personId: string;
  kind: 'meeting' | 'leave';
  /** e.g. "Rohan is in another meeting (Sprint planning)". */
  message: string;
}

export type MeetingResult = { ok: true; data: AppData; meetingId: string } | { ok: false; error: string };

const fail = (error: string): MeetingResult => ({ ok: false, error });
const managerId = (user: User | null) => (user?.role === 'manager' ? user.employeeId : undefined);
const firstName = (id: string) => personName(id).split(' ')[0];
const meetingNotice = (userId: string, title: string, body: string): Notification => ({
  ...taskMutations.notify(userId, title, body, '/dashboard'),
  type: 'meeting_soon',
});
const when = (m: Pick<Meeting, 'startAt' | 'endAt'>) => `${formatDate(m.startAt)}, ${formatTime(m.startAt)} – ${formatTime(m.endAt)}`;

/** Manager may invite only direct reports (the manager is the organiser). */
const checkAttendees = (user: User | null, ids: string[]): string | null => {
  const team = directReportIds(managerId(user));
  return ids.every((id) => team.has(id)) ? null : 'You can only invite people from your team.';
};

const parse = (values: MeetingFormValues) => {
  const parsed = meetingFormSchema.safeParse(values);
  if (!parsed.success) return { error: parsed.error.issues[0]?.message ?? 'Check the meeting details.' } as const;
  const v = parsed.data;
  return { v, startAt: toIso(v.date, v.startTime), endAt: toIso(v.date, v.endTime) } as const;
};

export const meetingService = {
  /** Who is busy: overlapping meetings (as organiser or attendee) and approved leave on that day. */
  detectConflicts: (data: AppData, attendeeIds: string[], startAt: string, endAt: string, ignoreId?: string): MeetingConflict[] => {
    const day = toYmd(new Date(startAt));
    const out: MeetingConflict[] = [];
    attendeeIds.forEach((personId) => {
      const clash = data.meetings.find((m) => m.id !== ignoreId && participantsOf(m).includes(personId) && meetingsOverlap(startAt, endAt, m.startAt, m.endAt));
      if (clash) out.push({ personId, kind: 'meeting', message: `${firstName(personId)} is in another meeting (${clash.title}).` });
      const onLeave = data.leaveRequests.some((l) => l.employeeId === personId && l.status === 'Approved' && l.fromDate <= day && l.toDate >= day);
      if (onLeave) out.push({ personId, kind: 'leave', message: `${firstName(personId)} is on leave.` });
    });
    return out;
  },

  create: (data: AppData, user: User | null, values: MeetingFormValues): MeetingResult => {
    const me = managerId(user);
    if (!me) return fail('Only managers can schedule team meetings here.');
    const p = parse(values);
    if ('error' in p) return fail(p.error ?? 'Check the meeting details.');
    const attendeeErr = checkAttendees(user, p.v.attendeeIds);
    if (attendeeErr) return fail(attendeeErr);
    const meeting: Meeting = {
      id: taskMutations.uid('meet'),
      title: p.v.title,
      startAt: p.startAt,
      endAt: p.endAt,
      attendeeIds: p.v.attendeeIds,
      organizerId: me,
      people: peopleSummary(p.v.attendeeIds, me),
      link: p.v.link || undefined,
      agenda: p.v.agenda || undefined,
      notes: p.v.notes || undefined,
      actionItems: [],
    };
    const notices = meeting.attendeeIds.map((id) => meetingNotice(id, `Meeting: ${meeting.title}`, `${user?.name ?? 'Your manager'} invited you · ${when(meeting)}`));
    return { ok: true, meetingId: meeting.id, data: { ...data, meetings: [...data.meetings, meeting], notifications: [...notices, ...data.notifications] } };
  },

  update: (data: AppData, user: User | null, meetingId: string, values: MeetingFormValues): MeetingResult => {
    const existing = data.meetings.find((m) => m.id === meetingId);
    if (!existing || existing.organizerId !== managerId(user)) return fail('Only the organiser can edit this meeting.');
    const p = parse(values);
    if ('error' in p) return fail(p.error ?? 'Check the meeting details.');
    const attendeeErr = checkAttendees(user, p.v.attendeeIds);
    if (attendeeErr) return fail(attendeeErr);
    const updated: Meeting = {
      ...existing,
      title: p.v.title,
      startAt: p.startAt,
      endAt: p.endAt,
      attendeeIds: p.v.attendeeIds,
      people: peopleSummary(p.v.attendeeIds, existing.organizerId),
      link: p.v.link || undefined,
      agenda: p.v.agenda || undefined,
      notes: p.v.notes || undefined,
    };
    const notices = updated.attendeeIds.map((id) =>
      existing.attendeeIds.includes(id)
        ? meetingNotice(id, `Meeting updated: ${updated.title}`, when(updated))
        : meetingNotice(id, `Meeting: ${updated.title}`, `${user?.name ?? 'Your manager'} invited you · ${when(updated)}`)
    );
    const removed = existing.attendeeIds.filter((id) => !updated.attendeeIds.includes(id)).map((id) => meetingNotice(id, `Removed from: ${existing.title}`, when(existing)));
    return { ok: true, meetingId, data: { ...data, meetings: data.meetings.map((m) => (m.id === meetingId ? updated : m)), notifications: [...notices, ...removed, ...data.notifications] } };
  },

  delete: (data: AppData, user: User | null, meetingId: string): MeetingResult => {
    const existing = data.meetings.find((m) => m.id === meetingId);
    if (!existing || existing.organizerId !== managerId(user)) return fail('Only the organiser can delete this meeting.');
    const notices = isPastMeeting(existing) ? [] : existing.attendeeIds.map((id) => meetingNotice(id, `Cancelled: ${existing.title}`, when(existing)));
    return { ok: true, meetingId, data: { ...data, meetings: data.meetings.filter((m) => m.id !== meetingId), notifications: [...notices, ...data.notifications] } };
  },

  saveNotes: (data: AppData, user: User | null, meetingId: string, notes: string): MeetingResult => {
    const m = data.meetings.find((x) => x.id === meetingId);
    if (!m || m.organizerId !== managerId(user)) return fail('Only the organiser can edit notes.');
    const parsed = meetingNotesSchema.safeParse({ notes });
    if (!parsed.success) return fail(parsed.error.issues[0]?.message ?? 'Check the notes.');
    return { ok: true, meetingId, data: { ...data, meetings: data.meetings.map((x) => (x.id === meetingId ? { ...x, notes: parsed.data.notes || undefined } : x)) } };
  },

  addActionItem: (data: AppData, user: User | null, meetingId: string, text: string, assigneeId: string): MeetingResult => {
    const m = data.meetings.find((x) => x.id === meetingId);
    if (!m || m.organizerId !== managerId(user)) return fail('Only the organiser can add action items.');
    const parsed = actionItemSchema.safeParse({ text, assigneeId });
    if (!parsed.success) return fail(parsed.error.issues[0]?.message ?? 'Check the action item.');
    if (!directReportIds(managerId(user)).has(assigneeId)) return fail('Assign action items to someone on your team.');
    const item: MeetingActionItem = { id: taskMutations.uid('ai'), text: parsed.data.text, assigneeId };
    return { ok: true, meetingId, data: { ...data, meetings: data.meetings.map((x) => (x.id === meetingId ? { ...x, actionItems: [...x.actionItems, item] } : x)) } };
  },

  removeActionItem: (data: AppData, user: User | null, meetingId: string, itemId: string): MeetingResult => {
    const m = data.meetings.find((x) => x.id === meetingId);
    if (!m || m.organizerId !== managerId(user)) return fail('Only the organiser can remove action items.');
    return { ok: true, meetingId, data: { ...data, meetings: data.meetings.map((x) => (x.id === meetingId ? { ...x, actionItems: x.actionItems.filter((a) => a.id !== itemId) } : x)) } };
  },

  /** Creates the task through taskService (validation, permission, notification) and links its id back. */
  createTaskFromActionItem: (data: AppData, user: User | null, meetingId: string, itemId: string, values: AssignTaskFormValues, department: string): { ok: true; data: AppData; taskIds: string[] } | { ok: false; error: string } => {
    const m = data.meetings.find((x) => x.id === meetingId);
    const item = m?.actionItems.find((a) => a.id === itemId);
    if (!m || !item || m.organizerId !== managerId(user)) return { ok: false, error: 'Action item not found.' };
    if (item.taskId) return { ok: false, error: 'A task was already created from this item.' };
    const r = taskService.createTasks(data, user, values, { department });
    if (!r.ok) return r;
    const taskId = r.taskIds[0];
    return {
      ok: true,
      taskIds: r.taskIds,
      data: { ...r.data, meetings: r.data.meetings.map((x) => (x.id === meetingId ? { ...x, actionItems: x.actionItems.map((a) => (a.id === itemId ? { ...a, taskId } : a)) } : x)) },
    };
  },
};
