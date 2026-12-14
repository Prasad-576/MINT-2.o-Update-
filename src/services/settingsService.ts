import { UserSettings, DEFAULT_USER_SETTINGS } from '../types/settings';
import { EmployeeNotificationType } from '../types/notification';

const SETTINGS_KEY = 'mint_user_settings_v1';

export const loadUserSettings = (): UserSettings => {
  try {
    const raw = localStorage.getItem(SETTINGS_KEY);
    if (!raw) return DEFAULT_USER_SETTINGS;
    const parsed = JSON.parse(raw);
    return {
      ...DEFAULT_USER_SETTINGS,
      ...parsed,
      notifications: {
        ...DEFAULT_USER_SETTINGS.notifications,
        ...(parsed.notifications || {}),
      },
    };
  } catch {
    return DEFAULT_USER_SETTINGS;
  }
};

export const saveUserSettings = (settings: UserSettings): void => {
  try {
    localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings));
  } catch {
    // Graceful fallback
  }
};

export const isNotificationEnabled = (type: EmployeeNotificationType): boolean => {
  const settings = loadUserSettings();
  return settings.notifications[type] ?? true;
};

