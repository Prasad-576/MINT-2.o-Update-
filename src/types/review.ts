import { SubmissionRating } from './submission';

/** A reusable piece of review feedback saved by a manager. */
export interface FeedbackSnippet {
  id: string;
  ownerId: string; // manager id
  text: string;
  createdAt: string; // ISO string
}

export interface ApproveInput {
  submissionId: string;
  note?: string;
  rating?: SubmissionRating;
  ratingNote?: string;
}

export interface ApproveAndForwardInput {
  submissionId: string;
  note: string;
}

export interface RequestChangesInput {
  submissionId: string;
  comment: string;
  newDueAt?: string; // ISO string
}

export interface RejectInput {
  submissionId: string;
  reason: string;
}

export interface BulkApproveInput {
  submissionIds: string[];
}

export type ReviewActionKind = 'approve' | 'forward' | 'changes' | 'reject';
