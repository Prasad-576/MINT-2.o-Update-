import { z } from 'zod';
import { toYmd } from '@utils/ymd';

export const announcementFormSchema = z
  .object({
    title: z.string().trim().min(3, 'Title must be at least 3 characters.').max(120, 'Keep the title under 120 characters.'),
    content: z.string().trim().min(10, 'Write at least 10 characters.').max(4000, 'Keep it under 4000 characters.'),
    isPinned: z.boolean(),
    expiresOn: z.string(),
    audience: z.enum(['team', 'people']),
    recipientIds: z.array(z.string()),
  })
  .refine((v) => !v.expiresOn || v.expiresOn > toYmd(new Date()), { path: ['expiresOn'], message: 'The expiry date must be after today.' })
  .refine((v) => v.audience === 'team' || v.recipientIds.length > 0, { path: ['recipientIds'], message: 'Choose at least one person.' });
export type AnnouncementFormValues = z.infer<typeof announcementFormSchema>;

export const EMPTY_ANNOUNCEMENT: AnnouncementFormValues = { title: '', content: '', isPinned: false, expiresOn: '', audience: 'team', recipientIds: [] };
