import React from 'react';
import PageTransition from '@components/Common/PageTransition';
import { useAppData } from '@hooks/useAppData';
import { useDocumentTitle } from '@hooks/useDocumentTitle';
import { NotificationPreferencesCard } from '@components/Dashboard/Settings/NotificationPreferencesCard';
import { TaskViewPreferencesCard } from '@components/Dashboard/Settings/TaskViewPreferencesCard';
import { DemoPasswordCard } from '@components/Dashboard/Settings/DemoPasswordCard';
import toast from 'react-hot-toast';

export const SettingsPage: React.FC = () => {
  useDocumentTitle('Settings');
  const { state, updateSettings } = useAppData();
  const settings = state.userSettings;

  const handleUpdateNotifications = (values: Partial<typeof settings.notifications>) => {
    updateSettings({ notifications: { ...settings.notifications, ...values } });
    toast.success('Notification preferences updated.');
  };

  const handleUpdatePreferences = (updated: Partial<typeof settings>) => {
    updateSettings(updated);
    toast.success('Display preferences updated.');
  };

  return (
    <PageTransition>
      <div className="space-y-6 pb-12 max-w-4xl">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 tracking-tight">Account & App Settings</h1>
          <p className="text-sm text-gray-500 mt-1">
            Customize alert subscriptions, default task view modes, and account security.
          </p>
        </div>

        <NotificationPreferencesCard
          values={settings.notifications}
          onUpdate={handleUpdateNotifications}
        />

        <TaskViewPreferencesCard
          settings={settings}
          onUpdate={handleUpdatePreferences}
        />

        <DemoPasswordCard />
      </div>
    </PageTransition>
  );
};

export default SettingsPage;

