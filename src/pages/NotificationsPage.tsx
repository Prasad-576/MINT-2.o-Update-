import { useState, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import PageTransition from '@components/Common/PageTransition';
import Card from '@components/Common/Card';
import Badge from '@components/Common/Badge';
import Button from '@components/Common/Button';
import { Bell, Check, Trash2 } from 'lucide-react';
import NotificationIcon from '@components/Common/NotificationIcon';
import { useMyNotifications } from '@hooks/useMyNotifications';
import { useAppData } from '@hooks/useAppData';
import { useAuth } from '@hooks/useAuth';
import { useDocumentTitle } from '@hooks/useDocumentTitle';
import { formatRelativeTime } from '@utils/date';

const NotificationsPage = () => {
  useDocumentTitle('Notifications');
  const navigate = useNavigate();
  const { markNotificationRead, markAllNotificationsRead, deleteNotification } = useAppData();
  const { user } = useAuth();
  const [filter, setFilter] = useState<'all' | 'unread'>('all');

  // Same list as the header bell: addressed to this user, filtered by their preferences.
  const { notifications: userNotifications, userId: currentUserId } = useMyNotifications();
  const isManager = user?.role === 'manager';

  const filteredNotifications = useMemo(() => {
    if (filter === 'unread') {
      return userNotifications.filter((n) => !n.readAt);
    }
    return userNotifications;
  }, [userNotifications, filter]);

  const unreadCount = userNotifications.filter((n) => !n.readAt).length;

  const handleNotificationClick = (id: string, link?: string) => {
    markNotificationRead(id);
    if (link) {
      if (link.startsWith('http')) {
        window.open(link, '_blank');
      } else {
        navigate(link);
      }
    }
  };

  return (
    <PageTransition>
      <div className="max-w-4xl mx-auto flex flex-col h-full">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <h1 className="text-2xl font-bold text-gray-900">Notifications</h1>
              {unreadCount > 0 && (
                <Badge color="red" className="px-2 py-0.5 text-[11px]">
                  {unreadCount} unread
                </Badge>
              )}
            </div>
            <p className="text-sm text-gray-500">
              {isManager
                ? 'Submissions, approvals and decisions from your team and the founder.'
                : 'Stay updated on deadlines, task assignments, and manager reviews.'}
            </p>
          </div>

          <div className="flex items-center gap-2">
            {unreadCount > 0 && (
              <Button
                variant="outline"
                className="text-xs py-1.5 px-3"
                onClick={() => markAllNotificationsRead(currentUserId)}
              >
                <Check size={14} className="mr-1" /> Mark all read
              </Button>
            )}
          </div>
        </div>

        {/* Filters */}
        <div className="flex items-center gap-2 mb-4">
          <button
            onClick={() => setFilter('all')}
            className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition-colors ${
              filter === 'all'
                ? 'bg-teal-primary text-white'
                : 'bg-white text-gray-600 border border-gray-200 hover:bg-gray-50'
            }`}
          >
            All ({userNotifications.length})
          </button>
          <button
            onClick={() => setFilter('unread')}
            className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition-colors ${
              filter === 'unread'
                ? 'bg-teal-primary text-white'
                : 'bg-white text-gray-600 border border-gray-200 hover:bg-gray-50'
            }`}
          >
            Unread ({unreadCount})
          </button>
        </div>

        {/* Notifications List */}
        <Card className="!p-0 overflow-hidden divide-y divide-gray-100 bg-white shadow-sm border border-gray-100">
          {filteredNotifications.length > 0 ? (
            filteredNotifications.map((notif) => {
              const isUnread = !notif.readAt;

              return (
                <div
                  key={notif.id}
                  className={`p-4 flex items-start justify-between gap-4 transition-colors group cursor-pointer ${
                    isUnread ? 'bg-teal-primary/5 hover:bg-teal-primary/10' : 'hover:bg-gray-50'
                  }`}
                  onClick={() => handleNotificationClick(notif.id, notif.link)}
                >
                  <div className="flex items-start gap-3">
                    <div className="w-8 h-8 rounded-full bg-white border border-gray-200 flex items-center justify-center shrink-0 shadow-sm mt-0.5">
                      <NotificationIcon type={notif.type} size={16} />
                    </div>
                    <div>
                      <div className="flex items-center gap-2 mb-0.5">
                        <h4 className="text-xs font-bold text-gray-900">{notif.title}</h4>
                        {isUnread && (
                          <span className="w-2 h-2 rounded-full bg-teal-primary inline-block"></span>
                        )}
                      </div>
                      <p className="text-xs text-gray-600 leading-relaxed mb-1">{notif.body}</p>
                      <span className="text-[10px] text-gray-400 font-medium">
                        {formatRelativeTime(notif.createdAt)}
                      </span>
                    </div>
                  </div>

                  <div
                    className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity"
                    onClick={(e) => e.stopPropagation()}
                  >
                    {isUnread && (
                      <button
                        aria-label="Mark as read"
                        onClick={() => markNotificationRead(notif.id)}
                        className="p-1.5 text-gray-400 hover:text-teal-primary hover:bg-white rounded-md transition-colors"
                      >
                        <Check size={14} />
                      </button>
                    )}
                    <button
                      aria-label="Delete notification"
                      onClick={() => deleteNotification(notif.id)}
                      className="p-1.5 text-gray-400 hover:text-red-500 hover:bg-white rounded-md transition-colors"
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>
                </div>
              );
            })
          ) : (
            <div className="py-16 flex flex-col items-center justify-center text-center p-6">
              <div className="w-12 h-12 rounded-full bg-gray-50 text-gray-400 flex items-center justify-center mb-3">
                <Bell size={22} />
              </div>
              <h3 className="text-sm font-bold text-gray-900 mb-1">No notifications</h3>
              <p className="text-xs text-gray-500 max-w-xs">
                {filter === 'unread'
                  ? "You've read all your notifications!"
                  : 'You have no notifications at this time.'}
              </p>
            </div>
          )}
        </Card>
      </div>
    </PageTransition>
  );
};

export default NotificationsPage;

