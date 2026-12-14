import React, { useState, useMemo, ReactNode } from 'react';
import { Search, MessageSquare } from 'lucide-react';
import { Conversation } from '../../../types/message';
import Avatar from '@components/Common/Avatar';
import { formatRelativeTime } from '@utils/date';

interface ConversationListProps {
  conversations: Conversation[];
  activeConversationId: string | null;
  onSelectConversation: (id: string) => void;
  /** Optional control next to the count, e.g. a "New message" button. */
  headerAction?: ReactNode;
}

export const ConversationList: React.FC<ConversationListProps> = ({
  conversations,
  activeConversationId,
  onSelectConversation,
  headerAction,
}) => {
  const [searchQuery, setSearchQuery] = useState('');

  const getInitials = (n: string) => {
    const parts = n.split(' ');
    return parts.length > 1 ? (parts[0][0] + parts[1][0]).toUpperCase() : n.substring(0, 2).toUpperCase();
  };

  const filtered = useMemo(() => {
    if (!searchQuery.trim()) return conversations;
    const q = searchQuery.toLowerCase();
    return conversations.filter(
      (c) =>
        c.participantName.toLowerCase().includes(q) ||
        c.participantRole.toLowerCase().includes(q) ||
        c.lastMessage?.toLowerCase().includes(q)
    );
  }, [conversations, searchQuery]);

  return (
    <div className="flex flex-col h-full bg-white border-r border-gray-100 w-full md:w-80 shrink-0">
      {/* Header & Search */}
      <div className="p-4 border-b border-gray-100 space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="text-base font-bold text-gray-900 flex items-center gap-2">
            <MessageSquare size={18} className="text-teal-primary" />
            Messages
          </h2>
          <div className="flex items-center gap-2">
            {headerAction}
            <span className="text-xs font-semibold px-2 py-0.5 rounded-full bg-gray-100 text-gray-600">
              {conversations.length}
            </span>
          </div>
        </div>

        <div className="relative">
          <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search chats..."
            aria-label="Search chats"
            className="w-full text-xs rounded-lg border border-gray-200 pl-8 pr-3 py-2 text-gray-800 focus:outline-hidden focus:ring-1 focus:ring-teal-primary"
          />
        </div>
      </div>

      {/* Conversation Items */}
      <div className="flex-1 overflow-y-auto divide-y divide-gray-50">
        {filtered.length === 0 ? (
          <div className="p-8 text-center text-xs text-gray-400">
            No conversations found.
          </div>
        ) : (
          filtered.map((c) => {
            const isActive = c.id === activeConversationId;
            const hasUnread = (c.unreadCount || 0) > 0;

            return (
              <button
                key={c.id}
                type="button"
                onClick={() => onSelectConversation(c.id)}
                className={`w-full text-left p-3.5 flex items-start gap-3 transition-colors ${
                  isActive
                    ? 'bg-teal-50/70 border-l-3 border-teal-primary'
                    : 'hover:bg-gray-50'
                }`}
              >
                <div className="relative shrink-0">
                  <Avatar
                    src={c.participantAvatar}
                    initials={getInitials(c.participantName)}
                    size="md"
                  />
                  <span
                    className={`absolute bottom-0 right-0 w-2.5 h-2.5 rounded-full border-2 border-white ${
                      c.participantStatus === 'Online'
                        ? 'bg-emerald-500'
                        : c.participantStatus === 'Away'
                        ? 'bg-amber-500'
                        : 'bg-gray-400'
                    }`}
                  />
                </div>

                <div className="flex-1 min-w-0">
                  <div className="flex items-baseline justify-between gap-1 mb-0.5">
                    <h3 className={`text-xs font-bold truncate ${isActive ? 'text-teal-900' : 'text-gray-900'}`}>
                      {c.participantName}
                    </h3>
                    {c.lastMessageAt && (
                      <span className="text-[10px] text-gray-400 shrink-0">
                        {formatRelativeTime(c.lastMessageAt)}
                      </span>
                    )}
                  </div>

                  <p className="text-[11px] text-gray-400 truncate mb-1">
                    {c.participantRole}
                  </p>

                  <div className="flex items-center justify-between gap-2">
                    <p className={`text-xs truncate ${hasUnread ? 'font-bold text-gray-900' : 'text-gray-500'}`}>
                      {c.lastMessage || 'No messages yet'}
                    </p>

                    {hasUnread && (
                      <span className="shrink-0 w-4 h-4 rounded-full bg-teal-primary text-white text-[10px] font-bold flex items-center justify-center">
                        {c.unreadCount}
                        <span className="sr-only"> unread</span>
                      </span>
                    )}
                  </div>
                </div>
              </button>
            );
          })
        )}
      </div>
    </div>
  );
};
