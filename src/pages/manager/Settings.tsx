import toast from 'react-hot-toast';
import PageTransition from '@components/Common/PageTransition';
import { NotificationPreferencesCard, NotificationOption } from '@components/Dashboard/Settings/NotificationPreferencesCard';
import { DemoPasswordCard } from '@components/Dashboard/Settings/DemoPasswordCard';
import ThresholdsCard from '@components/Manager/settings/ThresholdsCard';
import DefaultTaskViewCard from '@components/Manager/settings/DefaultTaskViewCard';
import ResetDemoDataCard from '@components/Manager/settings/ResetDemoDataCard';
import { useManagerSettings } from '@hooks/useManagerSettings';
import { useAppData } from '@hooks/useAppData';
import { useDocumentTitle } from '@hooks/useDocumentTitle';
import { ManagerSettings as Settings } from '../../types/managerSettings';
import { ManagerNotificationType } from '../../types/notification';

const MANAGER_NOTIFICATION_OPTIONS: NotificationOption[] = [
  { type: 'submission_received', title: 'Submission received', description: 'A team member submits work for your review.' },
  { type: 'resubmission_received', title: 'Resubmission received', description: 'Someone resubmits work after you requested changes.' },
  { type: 'extension_requested', title: 'Extension requested', description: 'A team member asks for a later deadline.' },
  { type: 'leave_requested', title: 'Leave requested', description: 'A team member sends a leave request.' },
  { type: 'timesheet_ready', title: 'Timesheet ready', description: "A team member's week has ended and their hours can be reviewed." },
  { type: 'forwarded_decided', title: 'Forwarded item decided', description: 'The founder approves or sends back work you forwarded.' },
];

/** /manager/settings: thresholds, default tasks view, notification toggles and demo reset. */
const ManagerSettings = () => {
  useDocumentTitle('Manager Settings');
  const { settings, update } = useManagerSettings();
  const { resetToSeed } = useAppData();

  const save = (patch: Partial<Settings>, message: string) => {
    const r = update(patch);
    if (!r.ok) toast.error(r.error);
    else toast.success(message);
  };

  return (
    <PageTransition>
      <div className="space-y-6 pb-12 max-w-4xl">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 tracking-tight">Settings</h1>
          <p className="text-sm text-gray-500 mt-1">Review thresholds, your default tasks view, notifications and demo data.</p>
        </div>

        <ThresholdsCard
          key={`${settings.amberHours}-${settings.redHours}`}
          values={{ amberHours: settings.amberHours, redHours: settings.redHours }}
          onSave={(v) => save(v, 'Thresholds saved. Waiting badges now use them.')}
        />

        <DefaultTaskViewCard value={settings.defaultTaskView} onChange={(v) => save({ defaultTaskView: v }, 'Default tasks view saved.')} />

        <NotificationPreferencesCard
          values={settings.notifications}
          options={MANAGER_NOTIFICATION_OPTIONS}
          description="Choose which team events reach your bell and notifications page."
          onUpdate={(values) => save({ notifications: { ...settings.notifications, ...(values as Partial<Record<ManagerNotificationType, boolean>>) } }, 'Notification preferences saved.')}
        />

        <DemoPasswordCard />

        <ResetDemoDataCard
          onReset={() => {
            resetToSeed();
            toast.success('Demo data restored.');
          }}
        />
      </div>
    </PageTransition>
  );
};

export default ManagerSettings;
