import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Check } from 'lucide-react';
import { Notification } from '../../types/notification';
import NotificationIcon from '../Common/NotificationIcon';
import { formatRelativeTime } from '@utils/date';

interface NotificationsDropdownProps {
  notifications: Notification[];
  unreadCount: number;
  onClose: () => void;
  onMarkRead: (id: string) => void;
  onMarkAllRead: () => void;
  /** "View all" target; the link is hidden when there is no page for this role. */
  viewAllPath?: string;
}

const NotificationsDropdown = ({
  notifications,
  unreadCount,
  onClose,
  onMarkRead,
  onMarkAllRead,
  viewAllPath,
}: NotificationsDropdownProps) => {
  const navigate = useNavigate();

  const handleItemClick = (n: Notification) => {
    onMarkRead(n.id);
    onClose();
    if (n.link) {
      if (n.link.startsWith('http')) {
        window.open(n.link, '_blank');
      } else {
        navigate(n.link);
      }
    }
  };

  const handleViewAll = () => {
    onClose();
    if (viewAllPath) navigate(viewAllPath);
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: 10 }}
      transition={{ duration: 0.15 }}
      className="fixed left-4 right-4 top-[60px] sm:absolute sm:left-auto sm:top-auto sm:right-0 sm:mt-2 sm:w-96 bg-white rounded-xl shadow-xl border border-gray-100 py-2 z-50 overflow-hidden"
    >
      <div className="flex items-center justify-between px-4 py-2 border-b border-gray-100">
        <div className="flex items-center gap-2">
          <h3 className="text-xs font-bold text-gray-900">Notifications</h3>
          {unreadCount > 0 && (
            <span className="bg-teal-primary/10 text-teal-primary text-[10px] font-bold px-1.5 py-0.5 rounded-full">
              {unreadCount} new
            </span>
          )}
        </div>
        {unreadCount > 0 && (
          <button
            onClick={onMarkAllRead}
            className="text-[11px] font-semibold text-teal-primary hover:text-teal-hover flex items-center gap-1"
          >
            <Check size={12} /> Mark all read
          </button>
        )}
      </div>

      <div className="max-h-72 overflow-y-auto divide-y divide-gray-50">
        {notifications.length > 0 ? (
          notifications.slice(0, 6).map((n) => {
            const isUnread = !n.readAt;

            return (
              <div
                key={n.id}
                onClick={() => handleItemClick(n)}
                className={`p-3 flex items-start gap-3 cursor-pointer transition-colors ${
                  isUnread ? 'bg-teal-primary/5 hover:bg-teal-primary/10' : 'hover:bg-gray-50'
                }`}
              >
                <div className="w-6 h-6 rounded-full bg-white border border-gray-100 flex items-center justify-center shrink-0 mt-0.5 shadow-xs">
                  <NotificationIcon type={n.type} />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between gap-1 mb-0.5">
                    <h4 className="text-[12px] font-bold text-gray-900 truncate">{n.title}</h4>
                    {isUnread && (
                      <span className="w-1.5 h-1.5 rounded-full bg-teal-primary shrink-0" />
                    )}
                  </div>
                  <p className="text-[11px] text-gray-600 line-clamp-2 leading-relaxed mb-1">
                    {n.body}
                  </p>
                  <span className="text-[10px] text-gray-400 font-medium">
                    {formatRelativeTime(n.createdAt)}
                  </span>
                </div>
              </div>
            );
          })
        ) : (
          <div className="py-8 text-center text-xs text-gray-500">
            No notifications right now.
          </div>
        )}
      </div>

      {viewAllPath && (
      <div className="p-2 border-t border-gray-100 bg-gray-50/50 text-center">
        <button
          onClick={handleViewAll}
          className="text-xs font-bold text-teal-primary hover:text-teal-hover transition-colors"
        >
          View all notifications
        </button>
      </div>
      )}
    </motion.div>
  );
};

export default NotificationsDropdown;

