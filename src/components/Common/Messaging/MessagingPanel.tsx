import React, { ReactNode, useEffect, useRef, useState } from 'react';
import { MessageSquare } from 'lucide-react';
import toast from 'react-hot-toast';
import { ConversationList } from './ConversationList';
import { ChatThread } from './ChatThread';
import { useMessaging } from '@hooks/useMessaging';
import { useAuth } from '@hooks/useAuth';

interface MessagingPanelProps {
  /** Person to open a conversation with (e.g. from ?to=ID). */
  openWith?: string | null;
  /** Called once `openWith` has been handled, so the page can clear it. */
  onOpened?: () => void;
  headerAction?: ReactNode;
}

/** Conversation list + thread, shared by the employee and manager Messages pages. */
const MessagingPanel: React.FC<MessagingPanelProps> = ({ openWith, onOpened, headerAction }) => {
  const { user } = useAuth();
  const { me, conversations, messagesOf, markRead, startWith, send, simulateReply } = useMessaging();
  const [activeId, setActiveId] = useState<string | null>(null);
  const [showMobileThread, setShowMobileThread] = useState(false);
  const handled = useRef<string | null>(null);

  // Open or create the conversation asked for in the URL, once per person.
  useEffect(() => {
    if (!openWith) { handled.current = null; return; }
    if (handled.current === openWith) return;
    handled.current = openWith;
    const r = startWith(openWith);
    if (r.ok) { setActiveId(r.conversationId); setShowMobileThread(true); }
    else toast.error(r.error);
    onOpened?.();
  }, [openWith, startWith, onOpened]);

  const active = conversations.find((c) => c.id === activeId) ?? conversations[0] ?? null;

  // Opening a conversation marks the other person's messages read (no-op when nothing is unread).
  useEffect(() => {
    if (active && active.unreadCount > 0) markRead(active.id);
  }, [active, markRead]);

  const select = (id: string) => { setActiveId(id); setShowMobileThread(true); };

  return (
    <div className="bg-white rounded-2xl border border-gray-200/80 shadow-xs overflow-hidden h-[620px] flex">
      <div className={`${showMobileThread ? 'hidden md:flex' : 'flex'} w-full md:w-auto h-full`}>
        <ConversationList conversations={conversations} activeConversationId={active?.id ?? null} onSelectConversation={select} headerAction={headerAction} />
      </div>
      <div className={`${!showMobileThread ? 'hidden md:flex' : 'flex'} flex-1 h-full`}>
        {active && me ? (
          <ChatThread
            conversation={active}
            messages={messagesOf(active.id)}
            currentUserId={me}
            currentUserName={user?.name ?? ''}
            onSendMessage={(text) => { const r = send(active.id, text); if (!r.ok) toast.error(r.error); }}
            onReceiveSimulatedReply={(reply) => simulateReply(active.id, reply)}
            onBackMobile={() => setShowMobileThread(false)}
          />
        ) : (
          <div className="flex-1 flex flex-col items-center justify-center text-gray-400 p-8">
            <MessageSquare size={36} className="text-gray-300 mb-2" aria-hidden="true" />
            <p className="text-sm font-medium">{conversations.length ? 'Select a conversation to start chatting' : 'No conversations yet'}</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default MessagingPanel;
