/**
 * Hands a drafted review comment from the assistant to the Request changes form.
 * Kept in sessionStorage so it survives the route change, and announced with an
 * event so a review card that is already open picks it up too.
 */
const KEY = 'mint_pending_feedback';
export const FEEDBACK_DRAFT_EVENT = 'mint:feedback-draft';

export interface PendingFeedback {
  submissionId: string;
  text: string;
}

export const setPendingFeedback = (draft: PendingFeedback): void => {
  try {
    sessionStorage.setItem(KEY, JSON.stringify(draft));
  } catch {
    // Storage unavailable: the event below still reaches an open card.
  }
  window.dispatchEvent(new CustomEvent<PendingFeedback>(FEEDBACK_DRAFT_EVENT, { detail: draft }));
};

/** The draft for this submission, if one is waiting. Does not remove it. */
export const peekPendingFeedback = (submissionId: string): string | null => {
  try {
    const raw = sessionStorage.getItem(KEY);
    const draft = raw ? (JSON.parse(raw) as PendingFeedback) : null;
    return draft?.submissionId === submissionId ? draft.text : null;
  } catch {
    return null;
  }
};

export const clearPendingFeedback = (): void => {
  try {
    sessionStorage.removeItem(KEY);
  } catch {
    // Nothing to clear.
  }
};
