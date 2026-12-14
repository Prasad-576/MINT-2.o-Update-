import { Task } from '../types/task';
import { Meeting } from '../types/meeting';
import { Notification } from '../types/notification';
import { isDueSoon, isMeetingSoon } from '@utils/date';
import { isMeetingVisibleTo } from '@utils/meetings';

export const syncSystemNotifications = (
  employeeId: string,
  tasks: Task[],
  meetings: Meeting[],
  existingNotifications: Notification[]
): Notification[] => {
  const newNotifications: Notification[] = [];
  const nowIso = new Date().toISOString();

  // 1. Employee's active tasks due within 24 hours
  const dueSoonTasks = tasks.filter(
    (t) => t.assigneeId === employeeId && isDueSoon(t.dueAt, t.status)
  );

  dueSoonTasks.forEach((task) => {
    const exists = existingNotifications.some(
      (n) =>
        n.userId === employeeId &&
        n.type === 'deadline_soon' &&
        (n.id === `notif-deadline-${task.id}` ||
          n.link === `/dashboard/tasks?task=${task.id}` ||
          n.body.includes(task.title))
    );

    if (!exists) {
      newNotifications.push({
        id: `notif-deadline-${task.id}`,
        userId: employeeId,
        type: 'deadline_soon',
        title: 'Deadline Approaching',
        body: `Task "${task.title}" is due in less than 24 hours.`,
        createdAt: nowIso,
        readAt: null,
        link: `/dashboard/tasks?task=${task.id}`,
      });
    }
  });

  // 2. Meetings starting in the next 30 minutes
  // Only meetings this person organises or is invited to.
  const soonMeetings = meetings.filter((m) => isMeetingVisibleTo(m, employeeId) && isMeetingSoon(m.startAt));

  soonMeetings.forEach((meeting) => {
    const exists = existingNotifications.some(
      (n) =>
        n.userId === employeeId &&
        n.type === 'meeting_soon' &&
        (n.id === `notif-meeting-${meeting.id}` ||
          n.link === meeting.link ||
          n.body.includes(meeting.title))
    );

    if (!exists) {
      newNotifications.push({
        id: `notif-meeting-${meeting.id}`,
        userId: employeeId,
        type: 'meeting_soon',
        title: 'Upcoming Meeting',
        body: `"${meeting.title}" starts in less than 30 minutes.`,
        createdAt: nowIso,
        readAt: null,
        link: meeting.link || '/dashboard',
      });
    }
  });

  if (newNotifications.length === 0) {
    return existingNotifications;
  }

  return [...newNotifications, ...existingNotifications];
};
