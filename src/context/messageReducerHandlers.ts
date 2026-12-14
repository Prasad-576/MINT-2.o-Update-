import { AppData } from '@services/storage';
import { AppDataAction } from './appDataTypes';
import { saveUserSettings } from '@services/settingsService';

export const handleMessageAction = (
  state: AppData,
  action: AppDataAction
): AppData | null => {
  switch (action.type) {
    case 'UPDATE_SETTINGS': {
      const updatedSettings = {
        ...state.userSettings,
        ...action.payload,
        notifications: {
          ...(state.userSettings?.notifications || {}),
          ...(action.payload.notifications || {}),
        },
      };

      saveUserSettings(updatedSettings);

      return {
        ...state,
        userSettings: updatedSettings,
      };
    }

    default:
      return null;
  }
};

