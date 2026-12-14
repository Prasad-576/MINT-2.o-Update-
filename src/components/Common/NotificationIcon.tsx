import { AlertTriangle, ArrowUpRight, Calendar, CalendarClock, CheckCircle2, Clock, FileClock, Inbox, Megaphone, MessageSquare, RefreshCw, Timer } from 'lucide-react';
import { NotificationType } from '../../types/notification';

/** One icon per notification type, shared by the bell dropdown and the notifications page. */
const NotificationIcon = ({ type, size = 14 }: { type: NotificationType; size?: number }) => {
  switch (type) {
    case 'task_assigned':
      return <CheckCircle2 size={size} className="text-teal-primary" aria-hidden="true" />;
    case 'review_result':
      return <MessageSquare size={size} className="text-indigo-600" aria-hidden="true" />;
    case 'deadline_soon':
      return <AlertTriangle size={size} className="text-red-500" aria-hidden="true" />;
    case 'meeting_soon':
      return <Calendar size={size} className="text-blue-500" aria-hidden="true" />;
    case 'announcement':
      return <Megaphone size={size} className="text-amber-600" aria-hidden="true" />;
    case 'submission_received':
      return <Inbox size={size} className="text-amber-600" aria-hidden="true" />;
    case 'resubmission_received':
      return <RefreshCw size={size} className="text-orange-600" aria-hidden="true" />;
    case 'extension_requested':
      return <Timer size={size} className="text-indigo-600" aria-hidden="true" />;
    case 'leave_requested':
      return <CalendarClock size={size} className="text-teal-primary" aria-hidden="true" />;
    case 'timesheet_ready':
      return <FileClock size={size} className="text-blue-600" aria-hidden="true" />;
    case 'forwarded_decided':
      return <ArrowUpRight size={size} className="text-purple-600" aria-hidden="true" />;
    default:
      return <Clock size={size} className="text-gray-400" aria-hidden="true" />;
  }
};

export default NotificationIcon;
