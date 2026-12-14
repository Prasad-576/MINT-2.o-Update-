import { AppData } from './storage';
import { submissionService } from './submissionService';
import { taskMutations } from './taskMutations';
import {
  approveSchema,
  forwardSchema,
  requestChangesSchema,
  rejectSchema,
  firstIssue,
} from './reviewSchemas';
import { User } from '../types/user';
import { Task } from '../types/task';
import { Submission, SubmissionStatus } from '../types/submission';
import { Notification } from '../types/notification';
import {
  ApproveInput,
  ApproveAndForwardInput,
  RequestChangesInput,
  RejectInput,
  BulkApproveInput,
} from '../types/review';
import { canReviewSubmission } from '@utils/permissions';
import { FOUNDER } from '@data/people';

/**
 * Manager review actions. Each one is a pure function of (current data, user, input)
 * that returns the next data or an error. The provider commits the result.
 * When the backend arrives, only this file changes: these become API calls.
 */
export interface ReviewContext {
  data: AppData;
  user: User | null;
}

export type ReviewResult =
  | { ok: true; data: AppData; submission: Submission }
  | { ok: false; error: string };

type Decision = Exclude<SubmissionStatus, 'Waiting Review'>;

const TASK_STATUS: Record<Decision, Task['status']> = {
  Approved: 'Completed',
  Forwarded: 'Forwarded',
  'Changes Requested': 'Changes Requested',
  Rejected: 'Rejected',
};

const EMPLOYEE_MESSAGE: Record<Decision, string> = {
  Approved: 'Your submission was approved',
  Forwarded: 'Your submission was approved and forwarded to the founder',
  'Changes Requested': 'Changes were requested on your submission',
  Rejected: 'Your submission was rejected',
};

let idCounter = 0;
const uid = (prefix: string): string => `${prefix}-${Date.now()}-${++idCounter}`;

/** Finds the submission and checks the reviewer may act on it right now. */
const authorize = (
  ctx: ReviewContext,
  submissionId: string
): { ok: true; submission: Submission } | { ok: false; error: string } => {
  const submission = ctx.data.submissions.find((s) => s.id === submissionId);
  if (!submission) return { ok: false, error: 'Submission not found.' };
  if (!canReviewSubmission(ctx.user, submission)) {
    return { ok: false, error: 'You can only review submissions from your own team.' };
  }
  if (submission.status !== 'Waiting Review') {
    return { ok: false, error: 'This submission has already been reviewed.' };
  }
  const task = ctx.data.tasks.find((t) => t.id === submission.taskId);
  if (task?.status === 'Cancelled') return { ok: false, error: 'This task was cancelled.' };
  return { ok: true, submission };
};

interface DecisionExtras {
  comment?: string;
  rating?: Submission['rating'];
  ratingNote?: string;
  newDueAt?: string;
}

/** Applies one decision: submission history, task status, notifications. */
const applyDecision = (
  data: AppData,
  user: User,
  submission: Submission,
  decision: Decision,
  extras: DecisionExtras
): { data: AppData; submission: Submission } => {
  const nowIso = new Date().toISOString();
  const reviewed = submissionService.reviewSubmission(submission, {
    submissionId: submission.id,
    reviewerId: user.employeeId ?? user.id,
    reviewerName: user.name,
    status: decision,
    reviewerComment: extras.comment,
  });
  const updatedSubmission: Submission = {
    ...reviewed,
    ...(extras.rating ? { rating: extras.rating, ratingNote: extras.ratingNote } : {}),
    ...(decision === 'Forwarded' ? { forwardedAt: nowIso } : {}),
  };

  const tasks = data.tasks.map((t) => {
    if (t.id !== submission.taskId) return t;
    return {
      ...t,
      status: TASK_STATUS[decision],
      ...(decision === 'Approved' || decision === 'Forwarded' ? { progress: 100 } : {}),
      ...(extras.newDueAt ? { dueAt: extras.newDueAt } : {}),
      activities: [
        {
          id: uid('act'),
          type: 'status_change' as const,
          description: `Manager marked: ${decision}`,
          at: nowIso,
          byId: user.employeeId ?? user.id,
        },
        ...(t.activities ?? []),
      ],
    };
  });

  const task = data.tasks.find((t) => t.id === submission.taskId);
  const taskTitle = task?.title ?? 'your task';
  const notifications: Notification[] = [
    {
      id: uid('notif'),
      userId: submission.employeeId,
      type: 'review_result',
      title: `Submission ${decision}`,
      body: extras.comment
        ? `${EMPLOYEE_MESSAGE[decision]} for "${taskTitle}": ${extras.comment}`
        : `${EMPLOYEE_MESSAGE[decision]} for "${taskTitle}".`,
      createdAt: nowIso,
      readAt: null,
      link: `/dashboard/tasks/${submission.taskId}`,
    },
  ];
  if (decision === 'Forwarded') {
    notifications.push({
      id: uid('notif'),
      userId: FOUNDER.id,
      type: 'review_result',
      title: 'Submission forwarded for sign-off',
      body: `${user.name} forwarded "${taskTitle}": ${extras.comment ?? ''}`.trim(),
      createdAt: nowIso,
      readAt: null,
      link: '/founder/approvals',
    });
  }

  return {
    data: {
      ...data,
      tasks,
      submissions: data.submissions.map((s) => (s.id === submission.id ? updatedSubmission : s)),
      notifications: [...notifications, ...data.notifications],
    },
    submission: updatedSubmission,
  };
};

const decide = (
  ctx: ReviewContext,
  submissionId: string,
  decision: Decision,
  extras: DecisionExtras
): ReviewResult => {
  const auth = authorize(ctx, submissionId);
  if (!auth.ok) return auth;
  // authorize() already rejected a null user.
  const result = applyDecision(ctx.data, ctx.user as User, auth.submission, decision, extras);
  // Approving a weekly or monthly task schedules its next occurrence.
  const data =
    decision === 'Approved' || decision === 'Forwarded'
      ? taskMutations.spawnNextRecurrence(result.data, auth.submission.taskId)
      : result.data;
  return { ok: true, data, submission: result.submission };
};

export const reviewService = {
  approve: (ctx: ReviewContext, input: ApproveInput): ReviewResult => {
    const parsed = approveSchema.safeParse(input);
    if (!parsed.success) return { ok: false, error: firstIssue(parsed.error) };
    return decide(ctx, input.submissionId, 'Approved', {
      comment: parsed.data.note || undefined,
      rating: input.rating,
      ratingNote: input.rating ? parsed.data.ratingNote || undefined : undefined,
    });
  },

  approveAndForward: (ctx: ReviewContext, input: ApproveAndForwardInput): ReviewResult => {
    const parsed = forwardSchema.safeParse(input);
    if (!parsed.success) return { ok: false, error: firstIssue(parsed.error) };
    return decide(ctx, input.submissionId, 'Forwarded', { comment: parsed.data.note });
  },

  requestChanges: (ctx: ReviewContext, input: RequestChangesInput): ReviewResult => {
    const parsed = requestChangesSchema.safeParse({ comment: input.comment });
    if (!parsed.success) return { ok: false, error: firstIssue(parsed.error) };
    return decide(ctx, input.submissionId, 'Changes Requested', {
      comment: parsed.data.comment,
      newDueAt: input.newDueAt,
    });
  },

  reject: (ctx: ReviewContext, input: RejectInput): ReviewResult => {
    const parsed = rejectSchema.safeParse(input);
    if (!parsed.success) return { ok: false, error: firstIssue(parsed.error) };
    return decide(ctx, input.submissionId, 'Rejected', { comment: parsed.data.reason });
  },

  /** All-or-nothing: if any submission fails its checks, nothing is approved. */
  bulkApprove: (
    ctx: ReviewContext,
    input: BulkApproveInput
  ): { ok: true; data: AppData; count: number } | { ok: false; error: string } => {
    if (input.submissionIds.length === 0) return { ok: false, error: 'Select at least one item.' };
    let data = ctx.data;
    for (const id of input.submissionIds) {
      const sub = data.submissions.find((s) => s.id === id);
      const task = sub && data.tasks.find((t) => t.id === sub.taskId);
      if (task?.priority !== 'Low') {
        return { ok: false, error: 'Bulk approval is limited to Low-priority items.' };
      }
      const result = decide({ data, user: ctx.user }, id, 'Approved', {});
      if (!result.ok) return result;
      data = result.data;
    }
    return { ok: true, data, count: input.submissionIds.length };
  },
};
