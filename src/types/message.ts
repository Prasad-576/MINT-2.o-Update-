export interface Message {
  id: string;
  conversationId: string;
  senderId: string;
  senderName: string;
  senderAvatar?: string;
  text: string;
  createdAt: string; // ISO string
  isRead: boolean;
}

export interface Conversation {
  id: string;
  participantId: string;
  participantName: string;
  participantRole: string;
  participantAvatar?: string;
  participantStatus?: 'Online' | 'Away' | 'Offline';
  lastMessage?: string;
  lastMessageAt?: string;
  unreadCount: number;
}


/**
 * Stored conversation between exactly two people. The per-viewer `Conversation`
 * above (other person's name, viewer's unread count) is derived from this by
 * messageService.conversationsFor(). Unread = messages from the other person with isRead false.
 */
export interface ConversationRecord {
  id: string;
  participantIds: [string, string];
  lastMessage?: string;
  lastMessageAt?: string; // ISO string
}
