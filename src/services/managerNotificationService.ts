import { AppData } from './storage';
import { timesheetService } from './timesheetService';
import { managerSettingsFor } from './managerSettingsService';
import { User } from '../types/user';
import { ManagerNotificationType, Notification } from '../types/notification';
import { personName } from '@utils/people';
import { addDays, formatYmd, weekStartOf } from '@utils/ymd';

let counter = 0;
const uid = (): string => `notif-${Date.now()}-${++counter}`;

/** The manager an employee reports to, from the roster in the store. */
export const managerIdForEmployee = (data: AppData, employeeId: string): string | undefined =>
  data.employees.find((e) => e.id === employeeId)?.managerId;

/**
 * Builds a manager notification, or null when that manager turned this type off
 * in /manager/settings. Every manager-bound notification goes through here.
 */
export const managerNotification = (
  data: AppData,
  managerId: string | undefined,
  type: ManagerNotificationType,
  title: string,
  body: string,
  link: string,
  id: string = uid()
): Notification | null => {
  if (!managerId) return null;
  if (!managerSettingsFor(data, managerId).notifications[type]) return null;
  return { id, userId: managerId, type, title, body, createdAt: new Date().toISOString(), readAt: null, link };
};

/** Prepends the notification when it was built; otherwise returns the list unchanged. */
export const withNotification = (list: Notification[], n: Notification | null): Notification[] => (n ? [n, ...list] : list);

/**
 * "Timesheet ready": once a week ends, the manager hears about each team member's
 * week that now waits for review. Only the week that just ended, so old weeks never flood the bell.
 * Ids are stable, so running this again never duplicates.
 */
export const syncManagerNotifications = (data: AppData, user: User | null, now = new Date()): AppData => {
  if (user?.role !== 'manager' || !user.employeeId) return data;
  const lastWeek = addDays(weekStartOf(now), -7);
  const existing = new Set(data.notifications.map((n) => n.id));
  const fresh = timesheetService
    .weeksForTeam(data, user, now)
    .filter((w) => w.weekStart === lastWeek && w.status === 'Pending')
    .map((w) => {
      const id = `notif-ts-${w.employeeId}-${w.weekStart}`;
      if (existing.has(id)) return null;
      const hours = Math.round((w.totalMinutes / 60) * 10) / 10;
      return managerNotification(
        data,
        user.employeeId,
        'timesheet_ready',
        'Timesheet ready for review',
        `${personName(w.employeeId)} logged ${hours} h for ${formatYmd(w.weekStart)} – ${formatYmd(w.weekEnd)}.`,
        '/manager/approvals?tab=timesheets',
        id
      );
    })
    .filter((n): n is Notification => n !== null);
  return fresh.length ? { ...data, notifications: [...fresh, ...data.notifications] } : data;
};
