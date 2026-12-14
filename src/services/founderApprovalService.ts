import { z } from 'zod';
import { AppData } from './storage';
import { managerIdForEmployee, managerNotification, withNotification } from './managerNotificationService';
import { User } from '../types/user';
import { Submission } from '../types/submission';
import { Task } from '../types/task';
import { Notification } from '../types/notification';

/**
 * Founder sign-off on submissions a manager approved and forwarded (M1 "Approve and forward").
 * Pure functions of (data, user, input), like reviewService: the caller commits the result.
 */
export const SEND_BACK_MIN_LENGTH = 10;

export const sendBackSchema = z.object({
  comment: z.string().trim().min(SEND_BACK_MIN_LENGTH, `Add a comment of at least ${SEND_BACK_MIN_LENGTH} characters.`),
});

export type FounderDecision = 'approve' | 'sendBack';
export type FounderResult = { ok: true; data: AppData } | { ok: false; error: string };

let counter = 0;
const uid = (prefix: string) => `${prefix}-${Date.now()}-${++counter}`;

/** The manager's note when forwarding: the latest "Forwarded to founder" history entry. */
export const forwardNoteOf = (s: Submission): string | undefined =>
  [...s.history].reverse().find((h) => h.action === 'Forwarded to founder')?.comment ?? s.reviewerComment;

/** Forwarded submissions, oldest forward first. */
export const forwardedSubmissions = (data: AppData): Submission[] =>
  data.submissions
    .filter((s) => s.status === 'Forwarded')
    .sort((a, b) => (a.forwardedAt ?? a.submittedAt).localeCompare(b.forwardedAt ?? b.submittedAt));

export const founderApprovalService = {
  decide: (data: AppData, user: User | null, submissionId: string, decision: FounderDecision, comment = ''): FounderResult => {
    if (user?.role !== 'founder') return { ok: false, error: 'Only the founder can sign off forwarded work.' };
    const submission = data.submissions.find((s) => s.id === submissionId);
    if (!submission) return { ok: false, error: 'Submission not found.' };
    if (submission.status !== 'Forwarded') return { ok: false, error: 'This item has already been decided.' };
    const task = data.tasks.find((t) => t.id === submission.taskId);
    if (!task) return { ok: false, error: 'The task for this submission no longer exists.' };
    if (task.status === 'Cancelled') return { ok: false, error: 'This task was cancelled.' };

    let note: string | undefined;
    if (decision === 'sendBack') {
      const parsed = sendBackSchema.safeParse({ comment });
      if (!parsed.success) return { ok: false, error: parsed.error.issues[0]?.message ?? 'Add a comment.' };
      note = parsed.data.comment;
    } else {
      note = comment.trim() || undefined;
    }

    const nowIso = new Date().toISOString();
    const approve = decision === 'approve';

    // reviewerId stays the forwarding manager, so they remain the owner of the review.
    const updatedSubmission: Submission = {
      ...submission,
      status: approve ? 'Approved' : 'Changes Requested',
      reviewedAt: nowIso,
      ...(note ? { reviewerComment: note } : {}),
      history: [
        ...submission.history,
        { at: nowIso, by: user.name, action: approve ? 'Approved by founder' : 'Sent back by founder', comment: note },
      ],
    };

    const updatedTask: Task = {
      ...task,
      status: approve ? 'Completed' : 'Changes Requested',
      ...(approve ? { progress: 100 } : {}),
      activities: [
        {
          id: uid('act'),
          type: 'status_change',
          description: approve ? 'Founder approved the forwarded work' : `Founder sent the work back: ${note}`,
          at: nowIso,
          byId: user.id,
        },
        ...(task.activities ?? []),
      ],
    };

    const employeeNotif: Notification = {
      id: uid('notif'),
      userId: submission.employeeId,
      type: 'review_result',
      title: approve ? 'Founder approved your work' : 'Founder sent your work back',
      body: approve ? `"${task.title}" was signed off by the founder.` : `"${task.title}" needs changes: ${note}`,
      createdAt: nowIso,
      readAt: null,
      link: `/dashboard/tasks/${task.id}`,
    };
    const managerNotif = managerNotification(
      data,
      submission.reviewerId ?? managerIdForEmployee(data, submission.employeeId),
      'forwarded_decided',
      approve ? 'Forwarded item approved' : 'Forwarded item sent back',
      approve ? `The founder approved "${task.title}".` : `The founder sent back "${task.title}": ${note}`,
      `/manager/reviews?tab=all&sel=${submission.id}`
    );

    return {
      ok: true,
      data: {
        ...data,
        submissions: data.submissions.map((s) => (s.id === submission.id ? updatedSubmission : s)),
        tasks: data.tasks.map((t) => (t.id === task.id ? updatedTask : t)),
        notifications: withNotification([employeeNotif, ...data.notifications], managerNotif),
      },
    };
  },
};
