import { Submission, SubmissionAttachment, SubmissionVersion } from '../types/submission';

export interface CreateSubmissionInput {
  taskId: string;
  employeeId: string;
  employeeName: string;
  workCompleted: string;
  challengesFaced?: string;
  remainingWork?: string;
  additionalNotes?: string;
  links: string[];
  attachments: SubmissionAttachment[];
}

export interface ReviewSubmissionInput {
  submissionId: string;
  reviewerId: string;
  reviewerName: string;
  status: 'Approved' | 'Changes Requested' | 'Rejected' | 'Forwarded';
  reviewerComment?: string;
}

export const submissionService = {
  createSubmission: (input: CreateSubmissionInput): Submission => {
    const nowIso = new Date().toISOString();
    return {
      id: `sub-${Date.now()}`,
      taskId: input.taskId,
      employeeId: input.employeeId,
      workCompleted: input.workCompleted,
      challengesFaced: input.challengesFaced,
      remainingWork: input.remainingWork,
      additionalNotes: input.additionalNotes,
      links: input.links,
      attachments: input.attachments,
      submittedAt: nowIso,
      status: 'Waiting Review',
      history: [
        {
          at: nowIso,
          by: input.employeeName,
          action: 'Submitted work for review',
        },
      ],
      previousVersions: [],
    };
  },

  resubmitWork: (
    existing: Submission,
    input: Omit<CreateSubmissionInput, 'taskId' | 'employeeId'>
  ): Submission => {
    const nowIso = new Date().toISOString();
    // Keep the replaced text so the reviewer can compare versions side by side.
    const replacedVersion: SubmissionVersion = {
      submittedAt: existing.submittedAt,
      workCompleted: existing.workCompleted,
      challengesFaced: existing.challengesFaced,
      remainingWork: existing.remainingWork,
      additionalNotes: existing.additionalNotes,
      links: existing.links,
    };
    return {
      ...existing,
      previousVersions: [...(existing.previousVersions ?? []), replacedVersion],
      workCompleted: input.workCompleted,
      challengesFaced: input.challengesFaced,
      remainingWork: input.remainingWork,
      additionalNotes: input.additionalNotes,
      links: input.links,
      attachments: input.attachments,
      submittedAt: nowIso,
      status: 'Waiting Review',
      history: [
        ...existing.history,
        {
          at: nowIso,
          by: input.employeeName,
          action: 'Resubmitted work for review',
        },
      ],
    };
  },

  reviewSubmission: (
    existing: Submission,
    input: ReviewSubmissionInput
  ): Submission => {
    const nowIso = new Date().toISOString();
    const actionLabel =
      input.status === 'Approved'
        ? 'Approved task'
        : input.status === 'Changes Requested'
          ? 'Requested changes'
          : input.status === 'Forwarded'
            ? 'Forwarded to founder'
            : 'Rejected task';

    return {
      ...existing,
      status: input.status,
      reviewerId: input.reviewerId,
      reviewerComment: input.reviewerComment,
      reviewedAt: nowIso,
      history: [
        ...existing.history,
        {
          at: nowIso,
          by: input.reviewerName,
          action: actionLabel,
          comment: input.reviewerComment,
        },
      ],
    };
  },
};
