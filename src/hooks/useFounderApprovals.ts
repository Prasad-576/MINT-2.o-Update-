import { useMemo } from 'react';
import { useAppData } from './useAppData';
import { useAuth } from './useAuth';
import { founderApprovalService, forwardedSubmissions, FounderDecision } from '@services/founderApprovalService';

/** Forwarded submissions waiting for the founder, and the two decisions. The sidebar badge uses `items.length`. */
export const useFounderApprovals = () => {
  const { state, commitServiceResult } = useAppData();
  const { user } = useAuth();
  const items = useMemo(() => forwardedSubmissions(state), [state]);

  const decide = (submissionId: string, decision: FounderDecision, comment?: string) => {
    const result = founderApprovalService.decide(state, user, submissionId, decision, comment);
    if (result.ok) commitServiceResult(result.data);
    return result;
  };

  return { items, decide };
};
