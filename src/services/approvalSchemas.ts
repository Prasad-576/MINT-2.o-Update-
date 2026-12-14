import { z } from 'zod';
import { TIMESHEET_FLAG_MIN_LENGTH } from '@constants/approvals';

export const approveLeaveSchema = z.object({ comment: z.string().trim().max(500, 'Keep the comment under 500 characters.') });
export type ApproveLeaveFormValues = z.infer<typeof approveLeaveSchema>;

export const rejectLeaveSchema = z.object({
  comment: z.string().trim().min(1, 'A comment is required when rejecting.').max(500, 'Keep the comment under 500 characters.'),
});
export type RejectLeaveFormValues = z.infer<typeof rejectLeaveSchema>;

export const flagTimesheetSchema = z.object({
  comment: z.string().trim().min(TIMESHEET_FLAG_MIN_LENGTH, `Explain the issue in at least ${TIMESHEET_FLAG_MIN_LENGTH} characters.`).max(500, 'Keep the comment under 500 characters.'),
});
export type FlagTimesheetFormValues = z.infer<typeof flagTimesheetSchema>;
