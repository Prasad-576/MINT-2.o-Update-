import { useCallback, useMemo } from 'react';
import { useAppData } from './useAppData';
import { useAuth } from './useAuth';
import {
  conversationsFor, messagesIn, unreadCountFor, contactsFor, viewerIdOf,
  startConversation, sendMessage, receiveSimulatedReply, markConversationRead,
} from '@services/messageService';

/** Messaging for the signed-in person (employee, manager or founder), backed by messageService. */
export const useMessaging = () => {
  const { state, commitServiceResult } = useAppData();
  const { user } = useAuth();
  const me = viewerIdOf(user);

  const conversations = useMemo(() => conversationsFor(state, me), [state, me]);
  const unread = useMemo(() => unreadCountFor(state, me), [state, me]);

  const markRead = useCallback(
    (conversationId: string) => {
      if (!me) return;
      const next = markConversationRead(state, me, conversationId);
      if (next !== state) commitServiceResult(next);
    },
    [state, me, commitServiceResult]
  );

  return {
    me,
    conversations,
    unread,
    contacts: contactsFor(user),
    messagesOf: (conversationId: string) => messagesIn(state, conversationId),
    markRead,
    /** Opens (or creates) the conversation with a person; returns its id or an error. */
    startWith: (otherId: string) => {
      const r = startConversation(state, user, otherId);
      if (r.ok && r.data !== state) commitServiceResult(r.data);
      return r;
    },
    send: (conversationId: string, text: string) => {
      const r = sendMessage(state, user, conversationId, text);
      if (r.ok) commitServiceResult(r.data);
      return r;
    },
    simulateReply: (conversationId: string, text: string) => {
      if (me) commitServiceResult(receiveSimulatedReply(state, me, conversationId, text));
    },
  };
};
