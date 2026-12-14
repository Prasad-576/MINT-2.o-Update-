export type SubmissionStatus =
  | 'Waiting Review'
  | 'Changes Requested'
  | 'Approved'
  | 'Rejected'
  | 'Forwarded';

export interface SubmissionAttachment {
  name: string;
  type: string;
  size: string;
}

export interface SubmissionHistoryItem {
  at: string; // ISO string
  by: string; // User ID or display name
  action: string;
  comment?: string;
}

/** Snapshot of the text fields before a resubmission replaced them. */
export interface SubmissionVersion {
  submittedAt: string; // ISO string
  workCompleted: string;
  challengesFaced?: string;
  remainingWork?: string;
  additionalNotes?: string;
  links: string[];
}

export type SubmissionRating = 1 | 2 | 3 | 4 | 5;

export interface Submission {
  id: string;
  taskId: string;
  employeeId: string;
  workCompleted: string;
  challengesFaced?: string;
  remainingWork?: string;
  additionalNotes?: string;
  links: string[];
  attachments: SubmissionAttachment[];
  submittedAt: string; // ISO string
  status: SubmissionStatus;
  reviewerId?: string;
  reviewerComment?: string;
  reviewedAt?: string; // ISO string
  history: SubmissionHistoryItem[];
  rating?: SubmissionRating;
  ratingNote?: string;
  forwardedAt?: string; // ISO string
  /** Oldest first. The employee's resubmit action pushes the replaced version here. */
  previousVersions: SubmissionVersion[];
}

