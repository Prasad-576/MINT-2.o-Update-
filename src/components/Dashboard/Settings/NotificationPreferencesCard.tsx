import React from 'react';
import { Bell } from 'lucide-react';
import { NotificationType } from '../../../types/notification';

type Toggles = Partial<Record<NotificationType, boolean>>;

export interface NotificationOption {
  type: NotificationType;
  title: string;
  description: string;
}

interface NotificationPreferencesCardProps {
  /** On or off per type; a missing type counts as on. */
  values: Toggles;
  onUpdate: (updated: Toggles) => void;
  /** Rows to show. Defaults to the employee notification types. */
  options?: NotificationOption[];
  description?: string;
}

const EMPLOYEE_NOTIFICATION_OPTIONS: NotificationOption[] = [
  {
    type: 'task_assigned',
    title: 'Task Assignments',
    description: 'Receive notifications when a manager assigns a new task to you.',
  },
  {
    type: 'review_result',
    title: 'Manager Review Decisions',
    description: 'Get notified when your work is approved, rejected, or changes requested.',
  },
  {
    type: 'deadline_soon',
    title: 'Approaching Deadlines (< 24h)',
    description: 'Alerts when unfinished task deliverables are due within 24 hours.',
  },
  {
    type: 'meeting_soon',
    title: 'Upcoming Meetings (< 30m)',
    description: 'Reminders for scheduled team syncs starting in the next 30 minutes.',
  },
  {
    type: 'leave_decision',
    title: 'Leave Decisions & Approvals',
    description: 'Notifications on approved or rejected leave requests from management.',
  },
  {
    type: 'announcement',
    title: 'Company Announcements',
    description: 'Broadcast alerts when official updates and company news are posted.',
  },
];

export const NotificationPreferencesCard: React.FC<NotificationPreferencesCardProps> = ({
  values,
  onUpdate,
  options = EMPLOYEE_NOTIFICATION_OPTIONS,
  description = 'Control which alerts appear in your header bell and notifications feed.',
}) => {
  const handleToggle = (type: NotificationType) => {
    const current = values[type] ?? true;
    onUpdate({
      ...values,
      [type]: !current,
    });
  };

  return (
    <div className="bg-white rounded-xl border border-gray-200/80 p-5 shadow-xs">
      <div className="flex items-center gap-2 pb-3 mb-4 border-b border-gray-100">
        <Bell size={18} className="text-teal-primary" />
        <div>
          <h3 className="text-sm font-bold text-gray-900">Notification Preferences</h3>
          <p className="text-xs text-gray-500">{description}</p>
        </div>
      </div>

      <div className="divide-y divide-gray-100">
        {options.map((opt) => {
          const isEnabled = values[opt.type] ?? true;

          return (
            <div key={opt.type} className="py-3 flex items-center justify-between gap-4">
              <div>
                <h4 id={`notif-pref-${opt.type}`} className="text-xs font-semibold text-gray-900">{opt.title}</h4>
                <p className="text-[11px] text-gray-500 mt-0.5">{opt.description}</p>
              </div>

              <button
                type="button"
                role="switch"
                aria-checked={isEnabled}
                aria-labelledby={`notif-pref-${opt.type}`}
                onClick={() => handleToggle(opt.type)}
                className={`relative inline-flex h-5 w-10 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-hidden focus-visible:ring-2 focus-visible:ring-teal-primary focus-visible:ring-offset-2 ${
                  isEnabled ? 'bg-teal-primary' : 'bg-gray-200'
                }`}
              >
                <span
                  className={`pointer-events-none inline-block h-4 w-4 transform rounded-full bg-white shadow-sm ring-0 transition duration-200 ease-in-out ${
                    isEnabled ? 'translate-x-5' : 'translate-x-0'
                  }`}
                />
              </button>
            </div>
          );
        })}
      </div>
    </div>
  );
};
