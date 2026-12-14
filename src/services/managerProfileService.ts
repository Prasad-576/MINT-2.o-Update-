import { z } from 'zod';
import { AppData } from './storage';
import { User } from '../types/user';
import { initialsOf } from '@utils/people';

export const managerProfileSchema = z.object({
  name: z.string().trim().min(2, 'Name must be at least 2 characters.'),
  title: z.string().trim().min(2, 'Add your job title.').max(80, 'Keep the title under 80 characters.'),
  phone: z.string().trim().min(7, 'Enter a valid phone number.'),
  workingHours: z.string().trim().max(60, 'Keep this under 60 characters.'),
  bio: z.string().trim().max(280, 'Bio cannot exceed 280 characters.'),
});

export type ManagerProfileValues = z.infer<typeof managerProfileSchema>;

/**
 * Copies the editable fields onto the manager's roster record, so the sidebar and
 * other screens show the new name, title and phone. The session user is updated by the caller.
 */
export const saveManagerProfile = (data: AppData, user: User | null, values: ManagerProfileValues): { ok: true; data: AppData } | { ok: false; error: string } => {
  if (user?.role !== 'manager' || !user.employeeId) return { ok: false, error: 'Only managers can edit this profile.' };
  const parsed = managerProfileSchema.safeParse(values);
  if (!parsed.success) return { ok: false, error: parsed.error.issues[0]?.message ?? 'Check the form.' };
  const v = parsed.data;
  return {
    ok: true,
    data: {
      ...data,
      managers: data.managers.map((m) =>
        m.id === user.employeeId ? { ...m, name: v.name, title: v.title, phone: v.phone, avatarInitials: initialsOf(v.name) } : m
      ),
    },
  };
};
