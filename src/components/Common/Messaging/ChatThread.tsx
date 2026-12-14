import React, { useState, useRef, useEffect } from 'react';
import { ArrowLeft, Bot } from 'lucide-react';
import Composer from './Composer';
import { Conversation, Message } from '../../../types/message';
import Avatar from '@components/Common/Avatar';
import { getSimulatedReply } from '@services/messageService';

interface ChatThreadProps {
  conversation: Conversation;
  messages: Message[];
  currentUserId: string;
  currentUserName: string;
  onSendMessage: (text: string) => void;
  onReceiveSimulatedReply: (replyText: string) => void;
  onBackMobile: () => void;
}

export const ChatThread: React.FC<ChatThreadProps> = ({
  conversation,
  messages,
  currentUserId,
  onSendMessage,
  onReceiveSimulatedReply,
  onBackMobile,
}) => {
  const [isTyping, setIsTyping] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, isTyping]);

  const handleSend = (trimmed: string) => {
    onSendMessage(trimmed);

    // Trigger simulated reply for frontend demo
    // Note: Simulated auto-reply from teammate or manager for frontend demo;
    // a real backend with WebSockets or REST API will replace this in future phases.
    setIsTyping(true);
    setTimeout(() => {
      setIsTyping(false);
      const reply = getSimulatedReply(conversation.participantId);
      onReceiveSimulatedReply(reply);
    }, 1200);
  };

  const formatMsgTime = (iso: string) => {
    return new Date(iso).toLocaleTimeString([], {
      hour: 'numeric',
      minute: '2-digit',
      hour12: true,
    });
  };

  const getInitials = (n: string) => {
    const parts = n.split(' ');
    return parts.length > 1 ? (parts[0][0] + parts[1][0]).toUpperCase() : n.substring(0, 2).toUpperCase();
  };

  return (
    <div className="flex-1 flex flex-col h-full bg-gray-50/40">
      {/* Thread Header */}
      <div className="p-3.5 sm:p-4 bg-white border-b border-gray-100 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={onBackMobile}
            className="md:hidden p-1.5 rounded-lg text-gray-500 hover:bg-gray-100 transition"
            aria-label="Back to conversations"
          >
            <ArrowLeft size={18} />
          </button>

          <div className="relative">
            <Avatar
              src={conversation.participantAvatar}
              initials={getInitials(conversation.participantName)}
              size="md"
            />
            <span
              className={`absolute bottom-0 right-0 w-2.5 h-2.5 rounded-full border-2 border-white ${
                conversation.participantStatus === 'Online'
                  ? 'bg-emerald-500'
                  : conversation.participantStatus === 'Away'
                  ? 'bg-amber-500'
                  : 'bg-gray-400'
              }`}
            />
          </div>

          <div>
            <h3 className="text-xs font-bold text-gray-900 leading-tight">
              {conversation.participantName}
            </h3>
            <p className="text-[11px] text-gray-400 mt-0.5">
              {conversation.participantRole} •{' '}
              <span className="text-teal-primary font-medium">{conversation.participantStatus}</span>
            </p>
          </div>
        </div>

        <span className="hidden sm:inline-flex items-center gap-1 text-[11px] font-medium text-gray-400 bg-gray-50 px-2 py-1 rounded-md border border-gray-200/60">
          <Bot size={12} className="text-teal-primary" />
          Simulated Replies Active
        </span>
      </div>

      {/* Messages Scroll Area */}
      <div className="flex-1 overflow-y-auto p-4 sm:p-5 space-y-3.5">
        {messages.length === 0 && (
          <p className="py-10 text-center text-[12px] text-gray-500">No messages yet. Write the first one below.</p>
        )}
        {messages.map((m) => {
          const isMe = m.senderId === currentUserId;

          return (
            <div
              key={m.id}
              className={`flex flex-col ${isMe ? 'items-end' : 'items-start'}`}
            >
              <div
                className={`max-w-[85%] sm:max-w-[70%] rounded-2xl px-4 py-2.5 text-xs shadow-2xs leading-relaxed ${
                  isMe
                    ? 'bg-teal-primary text-white rounded-br-xs'
                    : 'bg-white border border-gray-200/80 text-gray-800 rounded-bl-xs'
                }`}
              >
                <p className="whitespace-pre-wrap break-words">{m.text}</p>
              </div>

              <span className="text-[10px] text-gray-400 mt-1 px-1">
                {formatMsgTime(m.createdAt)}
              </span>
            </div>
          );
        })}

        {isTyping && (
          <div className="flex items-center gap-1.5 text-xs text-gray-400 bg-white border border-gray-200/80 px-3 py-2 rounded-2xl w-fit rounded-bl-xs animate-pulse">
            <span className="w-1.5 h-1.5 rounded-full bg-teal-primary animate-bounce" />
            <span className="w-1.5 h-1.5 rounded-full bg-teal-primary animate-bounce delay-100" />
            <span className="w-1.5 h-1.5 rounded-full bg-teal-primary animate-bounce delay-200" />
            <span className="text-[11px] ml-1">{conversation.participantName} is typing...</span>
          </div>
        )}

        <div ref={messagesEndRef} />
      </div>

      <Composer recipientFirstName={conversation.participantName.split(' ')[0]} onSend={handleSend} />
    </div>
  );
};
