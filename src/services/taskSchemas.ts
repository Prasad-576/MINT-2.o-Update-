import { z } from 'zod';

/**
 * Validation for task assignment and management. Forms use these with
 * react-hook-form; taskService and extensionService re-check them.
 */

/** yyyy-mm-dd + hh:mm in local time -> Date (Invalid Date if malformed). */
export const combineDateTime = (date: string, time: string): Date =>
  new Date(`${date}T${time || '17:00'}:00`);

const isValidDate = (d: Date) => !Number.isNaN(d.getTime());

const attachmentSchema = z.object({ name: z.string(), type: z.string(), size: z.string() });

export const assignTaskSchema = z
  .object({
    title: z.string().trim().min(3, 'Title must be at least 3 characters.').max(120, 'Keep the title under 120 characters.'),
    project: z.string().trim().min(1, 'Choose or type a project.'),
    priority: z.enum(['High', 'Medium', 'Low'], { errorMap: () => ({ message: 'Choose a priority.' }) }),
    deadlineDate: z.string().min(1, 'Choose a deadline date.'),
    deadlineTime: z.string().min(1, 'Choose a deadline time.'),
    description: z.string().trim().min(10, 'Describe the task in at least 10 characters.').max(2000, 'Keep the description under 2000 characters.'),
    subtasks: z.array(z.object({ title: z.string().trim().max(120, 'Keep subtasks under 120 characters.') })),
    links: z.array(z.object({ url: z.string().trim().url('Enter a full URL, e.g. https://example.com') })),
    attachments: z.array(attachmentSchema),
    recurrence: z.enum(['none', 'weekly', 'monthly']),
    assigneeIds: z.array(z.string()).min(1, 'Select at least one employee.'),
  })
  .superRefine((v, ctx) => {
    if (!v.deadlineDate || !v.deadlineTime) return;
    const due = combineDateTime(v.deadlineDate, v.deadlineTime);
    if (!isValidDate(due)) {
      ctx.addIssue({ code: z.ZodIssueCode.custom, path: ['deadlineDate'], message: 'Enter a valid date and time.' });
    } else if (due.getTime() <= Date.now()) {
      ctx.addIssue({ code: z.ZodIssueCode.custom, path: ['deadlineDate'], message: 'The deadline cannot be in the past.' });
    }
  });

export type AssignTaskFormValues = z.infer<typeof assignTaskSchema>;

/** A draft only needs a title. */
export const draftSchema = z.object({
  title: z.string().trim().min(1, 'A draft needs at least a title.'),
});

export const templateNameSchema = z.object({
  name: z.string().trim().min(3, 'Name the template (at least 3 characters).').max(60, 'Keep the name under 60 characters.'),
});
export type TemplateNameFormValues = z.infer<typeof templateNameSchema>;

export const editTaskSchema = z
  .object({
    title: z.string().trim().min(3, 'Title must be at least 3 characters.').max(120),
    project: z.string().trim().min(1, 'Project is required.'),
    priority: z.enum(['High', 'Medium', 'Low']),
    description: z.string().trim().min(10, 'Describe the task in at least 10 characters.').max(2000),
    deadlineDate: z.string().min(1, 'Choose a deadline date.'),
    deadlineTime: z.string().min(1, 'Choose a deadline time.'),
  })
  .refine((v) => isValidDate(combineDateTime(v.deadlineDate, v.deadlineTime)), {
    path: ['deadlineDate'],
    message: 'Enter a valid date and time.',
  });
export type EditTaskFormValues = z.infer<typeof editTaskSchema>;

export const reassignSchema = z.object({
  newAssigneeId: z.string().min(1, 'Choose who should take over.'),
  note: z.string().trim().max(300, 'Keep the note under 300 characters.').optional(),
});
export type ReassignFormValues = z.infer<typeof reassignSchema>;

/** New deadline must be after `currentDueAt`. */
export const deadlineChangeSchema = (currentDueAt: string) =>
  z
    .object({
      newDate: z.string().min(1, 'Choose a new date.'),
      newTime: z.string().min(1, 'Choose a time.'),
      reason: z.string().trim().min(5, 'Give a reason (at least 5 characters).').max(500, 'Keep the reason under 500 characters.'),
    })
    .refine((v) => {
      const next = combineDateTime(v.newDate, v.newTime);
      return isValidDate(next) && next.getTime() > new Date(currentDueAt).getTime();
    }, { path: ['newDate'], message: 'The new deadline must be after the current one.' });
export type DeadlineChangeFormValues = z.infer<ReturnType<typeof deadlineChangeSchema>>;

export const cancelTaskSchema = z.object({
  reason: z.string().trim().min(5, 'Give a reason (at least 5 characters).').max(500, 'Keep the reason under 500 characters.'),
});
export type CancelTaskFormValues = z.infer<typeof cancelTaskSchema>;

export const declineExtensionSchema = z.object({
  comment: z.string().trim().min(5, 'Explain the decision (at least 5 characters).').max(500, 'Keep the comment under 500 characters.'),
});
export type DeclineExtensionFormValues = z.infer<typeof declineExtensionSchema>;

/** Splits an ISO string into local yyyy-mm-dd and hh:mm for date/time inputs. */
export const toDateTimeInputs = (iso: string): { date: string; time: string } => {
  const d = new Date(iso);
  if (!isValidDate(d)) return { date: '', time: '' };
  const pad = (n: number) => String(n).padStart(2, '0');
  return {
    date: `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`,
    time: `${pad(d.getHours())}:${pad(d.getMinutes())}`,
  };
};

export const firstTaskIssue = (error: z.ZodError): string => error.issues[0]?.message ?? 'Invalid input.';
