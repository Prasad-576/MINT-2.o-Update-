import { z } from 'zod';
import { AppData } from './storage';
import { User } from '../types/user';
import { DEFAULT_MANAGER_SETTINGS, ManagerSettings } from '../types/managerSettings';

const MAX_HOURS = 24 * 30;

export const thresholdsSchema = z
  .object({
    amberHours: z.number({ invalid_type_error: 'Enter a whole number of hours.' }).int('Use whole hours.').min(1, 'At least 1 hour.').max(MAX_HOURS, `At most ${MAX_HOURS} hours.`),
    redHours: z.number({ invalid_type_error: 'Enter a whole number of hours.' }).int('Use whole hours.').min(1, 'At least 1 hour.').max(MAX_HOURS, `At most ${MAX_HOURS} hours.`),
  })
  .refine((v) => v.amberHours < v.redHours, { message: 'Amber must be less than red.', path: ['amberHours'] });

export type ThresholdValues = z.infer<typeof thresholdsSchema>;

export type ManagerSettingsResult = { ok: true; data: AppData } | { ok: false; error: string };

/** Stored settings merged over the defaults, so new fields always have a value. */
export const managerSettingsFor = (data: AppData, managerId: string | undefined): ManagerSettings => {
  const stored = managerId ? data.managerSettings?.[managerId] : undefined;
  return {
    ...DEFAULT_MANAGER_SETTINGS,
    ...stored,
    notifications: { ...DEFAULT_MANAGER_SETTINGS.notifications, ...(stored?.notifications ?? {}) },
  };
};

export const managerSettingsService = {
  update: (data: AppData, user: User | null, patch: Partial<ManagerSettings>): ManagerSettingsResult => {
    if (user?.role !== 'manager' || !user.employeeId) return { ok: false, error: 'Only managers have these settings.' };
    const current = managerSettingsFor(data, user.employeeId);
    const next: ManagerSettings = {
      ...current,
      ...patch,
      notifications: { ...current.notifications, ...(patch.notifications ?? {}) },
    };
    const parsed = thresholdsSchema.safeParse({ amberHours: next.amberHours, redHours: next.redHours });
    if (!parsed.success) return { ok: false, error: parsed.error.issues[0]?.message ?? 'Check the thresholds.' };
    return { ok: true, data: { ...data, managerSettings: { ...data.managerSettings, [user.employeeId]: next } } };
  },
};
