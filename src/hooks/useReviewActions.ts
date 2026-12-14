import { useAppData } from './useAppData';
import { useAuth } from './useAuth';
import { reviewService } from '@services/reviewService';
import {
  ApproveInput,
  ApproveAndForwardInput,
  RequestChangesInput,
  RejectInput,
} from '../types/review';

export type ActionOutcome = { ok: true } | { ok: false; error: string };

/**
 * Binds reviewService to the signed-in user and the store.
 * Components call these and show the returned error inline or as a toast.
 */
export const useReviewActions = () => {
  const { state, commitServiceResult } = useAppData();
  const { user } = useAuth();
  const ctx = { data: state, user };

  const run = (result: { ok: true; data: typeof state } | { ok: false; error: string }): ActionOutcome => {
    if (!result.ok) return result;
    commitServiceResult(result.data);
    return { ok: true };
  };

  return {
    approve: (input: ApproveInput) => run(reviewService.approve(ctx, input)),
    approveAndForward: (input: ApproveAndForwardInput) =>
      run(reviewService.approveAndForward(ctx, input)),
    requestChanges: (input: RequestChangesInput) => run(reviewService.requestChanges(ctx, input)),
    reject: (input: RejectInput) => run(reviewService.reject(ctx, input)),
    bulkApprove: (submissionIds: string[]) => run(reviewService.bulkApprove(ctx, { submissionIds })),
  };
};
