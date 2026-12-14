import { AppData } from '@services/storage';
import { managerSettingsFor } from '@services/managerSettingsService';
import { User } from '../types/user';
import { EmployeeNotificationType, MANAGER_NOTIFICATION_TYPES, ManagerNotificationType, Notification } from '../types/notification';
import { FOUNDER } from '@data/people';

/** The id notifications are addressed to: employee or manager id, or the founder record id. */
export const notificationUserId = (user: User | null): string => {
  if (!user) return '';
  if (user.role === 'founder') return FOUNDER.id;
  return user.employeeId || user.id;
};

const isManagerType = (type: Notification['type']): type is ManagerNotificationType =>
  (MANAGER_NOTIFICATION_TYPES as string[]).includes(type);

/** Whether this user's preferences let a notification of this type show. */
export const isNotificationTypeEnabled = (data: AppData, user: User | null, type: Notification['type']): boolean => {
  if (!user) return false;
  if (isManagerType(type)) {
    return user.role === 'manager' ? managerSettingsFor(data, user.employeeId).notifications[type] : true;
  }
  // Employee preferences live in userSettings and only apply to the employee login.
  if (user.role !== 'employee') return true;
  return data.userSettings?.notifications?.[type as EmployeeNotificationType] !== false;
};

/** Newest first, addressed to this user, filtered by their notification preferences. */
export const visibleNotificationsFor = (data: AppData, user: User | null): Notification[] => {
  const me = notificationUserId(user);
  return data.notifications
    .filter((n) => (!n.userId || n.userId === me) && isNotificationTypeEnabled(data, user, n.type))
    .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
};

/** Where "View all" goes for each role. Founders have no notifications page yet. */
export const notificationsPagePath = (role: User['role'] | undefined): string | undefined =>
  role === 'manager' ? '/manager/notifications' : role === 'employee' ? '/dashboard/notifications' : undefined;
