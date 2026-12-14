import { z } from 'zod';

const timeRe = /^\d{2}:\d{2}$/;

export const meetingFormSchema = z
  .object({
    title: z.string().trim().min(1, 'Title is required.').max(120, 'Keep the title under 120 characters.'),
    date: z.string().min(1, 'Choose a date.'),
    startTime: z.string().regex(timeRe, 'Choose a start time.'),
    endTime: z.string().regex(timeRe, 'Choose an end time.'),
    attendeeIds: z.array(z.string()).min(1, 'Invite at least one person.'),
    link: z.string().trim().url('Enter a valid URL, e.g. https://meet.google.com/...').or(z.literal('')),
    agenda: z.string().trim().max(2000, 'Keep the agenda under 2000 characters.'),
    notes: z.string().trim().max(4000, 'Keep notes under 4000 characters.'),
  })
  .refine((v) => v.endTime > v.startTime, { path: ['endTime'], message: 'End time must be after the start time.' });
export type MeetingFormValues = z.infer<typeof meetingFormSchema>;

export const actionItemSchema = z.object({
  text: z.string().trim().min(3, 'Describe the action in at least 3 characters.').max(200, 'Keep it under 200 characters.'),
  assigneeId: z.string().min(1, 'Choose who owns this.'),
});
export type ActionItemFormValues = z.infer<typeof actionItemSchema>;

export const meetingNotesSchema = z.object({ notes: z.string().trim().max(4000, 'Keep notes under 4000 characters.') });
export type MeetingNotesFormValues = z.infer<typeof meetingNotesSchema>;

/** Local date + time inputs to ISO. */
export const toIso = (date: string, time: string): string => new Date(`${date}T${time}:00`).toISOString();
