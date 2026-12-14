import { useMemo } from 'react';
import { useAppData } from './useAppData';
import { useAuth } from './useAuth';
import { feedbackSnippetService, SnippetResult } from '@services/feedbackSnippetService';
import { ActionOutcome } from './useReviewActions';

/** The signed-in manager's saved feedback snippets, with add, edit and delete. */
export const useFeedbackSnippets = () => {
  const { state, commitServiceResult } = useAppData();
  const { user } = useAuth();

  const snippets = useMemo(() => feedbackSnippetService.listFor(state, user), [state, user]);

  const run = (result: SnippetResult): ActionOutcome => {
    if (!result.ok) return result;
    commitServiceResult(result.data);
    return { ok: true };
  };

  return {
    snippets,
    add: (text: string) => run(feedbackSnippetService.add(state, user, text)),
    update: (id: string, text: string) => run(feedbackSnippetService.update(state, user, id, text)),
    remove: (id: string) => run(feedbackSnippetService.remove(state, user, id)),
  };
};
