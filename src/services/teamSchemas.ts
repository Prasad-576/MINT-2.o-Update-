import { z } from 'zod';

export const noteSchema = z.object({
  text: z.string().trim().min(3, 'Write at least 3 characters.').max(2000, 'Keep notes under 2000 characters.'),
});
export type NoteFormValues = z.infer<typeof noteSchema>;

export const goalSchema = z.object({
  title: z.string().trim().min(3, 'Title must be at least 3 characters.').max(120, 'Keep the title under 120 characters.'),
  dueDate: z.string().min(1, 'Choose a due date.').refine((v) => !Number.isNaN(new Date(`${v}T00:00:00`).getTime()), 'Enter a valid date.'),
  progress: z.number().int().min(0).max(100),
  status: z.enum(['On Track', 'At Risk', 'Done']),
});
export type GoalFormValues = z.infer<typeof goalSchema>;

export const kudosSchema = z.object({
  message: z.string().trim().min(5, 'Write at least 5 characters.').max(280, 'Keep kudos under 280 characters.'),
});
export type KudosFormValues = z.infer<typeof kudosSchema>;
