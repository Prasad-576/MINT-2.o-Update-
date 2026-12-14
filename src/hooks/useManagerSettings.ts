import { useMemo } from 'react';
import { useAppData } from './useAppData';
import { useAuth } from './useAuth';
import { managerSettingsFor, managerSettingsService } from '@services/managerSettingsService';
import { ManagerSettings } from '../types/managerSettings';

/** The signed-in manager's settings (defaults filled in) and a validated update. */
export const useManagerSettings = () => {
  const { state, commitServiceResult } = useAppData();
  const { user } = useAuth();
  const managerId = user?.role === 'manager' ? user.employeeId : undefined;
  const settings = useMemo(() => managerSettingsFor(state, managerId), [state, managerId]);

  const update = (patch: Partial<ManagerSettings>) => {
    const result = managerSettingsService.update(state, user, patch);
    if (result.ok) commitServiceResult(result.data);
    return result;
  };

  return { settings, update };
};
