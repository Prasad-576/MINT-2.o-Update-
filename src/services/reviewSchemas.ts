import { z } from 'zod';
import { REQUEST_CHANGES_MIN_LENGTH } from '@constants/review';

/**
 * Validation rules for review actions. The modals use these with react-hook-form,
 * and reviewService re-checks them so the rules hold even without the UI.
 */
export const approveSchema = z.object({
  note: z.string().trim().max(500, 'Keep the note under 500 characters.').optional(),
  rating: z.number().int().min(1).max(5).optional(),
  ratingNote: z.string().trim().max(200, 'Keep the rating note under 200 characters.').optional(),
});

export const forwardSchema = z.object({
  note: z
    .string()
    .trim()
    .min(1, 'A note for the founder is required.')
    .max(500, 'Keep the note under 500 characters.'),
});

export const requestChangesSchema = z.object({
  comment: z
    .string()
    .trim()
    .min(
      REQUEST_CHANGES_MIN_LENGTH,
      `Explain the changes in at least ${REQUEST_CHANGES_MIN_LENGTH} characters.`
    )
    .max(1000, 'Keep the comment under 1000 characters.'),
  // yyyy-mm-dd from a date input; empty means keep the current deadline.
  newDueDate: z
    .string()
    .optional()
    .refine((v) => !v || !Number.isNaN(new Date(`${v}T00:00:00`).getTime()), 'Enter a valid date.')
    .refine((v) => {
      if (!v) return true;
      const today = new Date();
      today.setHours(0, 0, 0, 0);
      return new Date(`${v}T00:00:00`).getTime() >= today.getTime();
    }, 'The new deadline cannot be in the past.'),
});

export const rejectSchema = z.object({
  reason: z
    .string()
    .trim()
    .min(1, 'A reason is required to reject.')
    .max(1000, 'Keep the reason under 1000 characters.'),
});

export const snippetSchema = z.object({
  text: z
    .string()
    .trim()
    .min(3, 'A snippet needs at least 3 characters.')
    .max(300, 'Keep snippets under 300 characters.'),
});

export type ApproveFormValues = z.infer<typeof approveSchema>;
export type ForwardFormValues = z.infer<typeof forwardSchema>;
export type RequestChangesFormValues = z.infer<typeof requestChangesSchema>;
export type RejectFormValues = z.infer<typeof rejectSchema>;
export type SnippetFormValues = z.infer<typeof snippetSchema>;

/** First validation message from a zod result, for service-level errors. */
export const firstIssue = (error: z.ZodError): string =>
  error.issues[0]?.message ?? 'Invalid input.';
