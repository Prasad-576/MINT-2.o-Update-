import { useMemo } from 'react';
import { useAppData } from './useAppData';
import { useAuth } from './useAuth';
import { notificationUserId, visibleNotificationsFor } from '@utils/notifications';

/** The signed-in user's notifications, with their preferences applied. Used by the bell and the page. */
export const useMyNotifications = () => {
  const { state } = useAppData();
  const { user } = useAuth();
  const notifications = useMemo(() => visibleNotificationsFor(state, user), [state, user]);
  const unreadCount = useMemo(() => notifications.filter((n) => !n.readAt).length, [notifications]);
  return { notifications, unreadCount, userId: notificationUserId(user) };
};
