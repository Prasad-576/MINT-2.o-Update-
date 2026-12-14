import { ConversationRecord, Message } from '../types/message';

/**
 * Seed conversations and messages for demo purposes.
 * Note: Replies from teammates/manager are simulated for front-end demonstration,
 * as a live backend server is not connected yet.
 */
export const createSeedMessages = (now: Date): { conversations: ConversationRecord[]; messages: Message[] } => {
  const d = (minutesAgo: number) =>
    new Date(now.getTime() - minutesAgo * 60 * 1000).toISOString();

  // Two-person records; names and roles come from the roster (utils/people).
  const conversations: ConversationRecord[] = [
    { id: 'conv-sarah', participantIds: ['emp-1', 'mgr-1'], lastMessage: 'Great work on the user flow deliverable! Let me know if you need any unblocking.', lastMessageAt: d(15) },
    { id: 'conv-jessica', participantIds: ['emp-1', 'emp-2'], lastMessage: 'Hey Alex, I uploaded the revised mobile mocks in Figma.', lastMessageAt: d(45) },
    { id: 'conv-ryan', participantIds: ['emp-1', 'emp-3'], lastMessage: 'Thanks for syncing the branch. All green on CI.', lastMessageAt: d(180) },
    { id: 'conv-marcus', participantIds: ['emp-1', 'emp-5'], lastMessage: 'Tested the attendance clock card, works smoothly!', lastMessageAt: d(420) },
    // Manager-side sample threads (M7).
    { id: 'conv-sarah-priya', participantIds: ['mgr-1', 'emp-2'], lastMessage: 'Could we move the campaign review to Thursday?', lastMessageAt: d(30) },
    { id: 'conv-sarah-david', participantIds: ['mgr-1', 'founder-1'], lastMessage: 'Thanks Sarah, the Q4 numbers look good.', lastMessageAt: d(600) },
  ];

  const messages: Message[] = [
    // Sarah Chen thread
    {
      id: 'msg-s1',
      conversationId: 'conv-sarah',
      senderId: 'mgr-1',
      senderName: 'Sarah Chen',
      text: 'Hi Alex, how is the Q4 marketing campaign deliverable progressing?',
      createdAt: d(90),
      isRead: true,
    },
    {
      id: 'msg-s2',
      conversationId: 'conv-sarah',
      senderId: 'emp-1',
      senderName: 'Alex Morgan',
      text: 'Going really well! Subtasks are complete and I submitted work for your review.',
      createdAt: d(75),
      isRead: true,
    },
    {
      id: 'msg-s3',
      conversationId: 'conv-sarah',
      senderId: 'mgr-1',
      senderName: 'Sarah Chen',
      text: 'Great work on the user flow deliverable! Let me know if you need any unblocking.',
      createdAt: d(15),
      isRead: false,
    },

    // Jessica Taylor thread
    {
      id: 'msg-j1',
      conversationId: 'conv-jessica',
      senderId: 'emp-1',
      senderName: 'Alex Morgan',
      text: 'Hey Jessica, do we have the final iconography export for the attendance widget?',
      createdAt: d(120),
      isRead: true,
    },
    {
      id: 'msg-j2',
      conversationId: 'conv-jessica',
      senderId: 'emp-2',
      senderName: 'Priya Nair',
      text: 'Hey Alex, I uploaded the revised mobile mocks in Figma.',
      createdAt: d(45),
      isRead: false,
    },

    // Ryan Patel thread
    {
      id: 'msg-r1',
      conversationId: 'conv-ryan',
      senderId: 'emp-3',
      senderName: 'Rohan Mehta',
      text: 'Hey, I opened PR #42 for the filter persistence hook.',
      createdAt: d(240),
      isRead: true,
    },
    {
      id: 'msg-r2',
      conversationId: 'conv-ryan',
      senderId: 'emp-1',
      senderName: 'Alex Morgan',
      text: 'Awesome, just reviewed it and left two small comments.',
      createdAt: d(200),
      isRead: true,
    },
    {
      id: 'msg-r3',
      conversationId: 'conv-ryan',
      senderId: 'emp-3',
      senderName: 'Rohan Mehta',
      text: 'Thanks for syncing the branch. All green on CI.',
      createdAt: d(180),
      isRead: true,
    },

    // Marcus Vance thread
    {
      id: 'msg-m1',
      conversationId: 'conv-marcus',
      senderId: 'emp-5',
      senderName: 'Michael Ross',
      text: 'Tested the attendance clock card, works smoothly!',
      createdAt: d(420),
      isRead: true,
    },
    // Sample: Priya to Sarah (unread for Sarah), Sarah and David (read).
    { id: 'msg-sp1', conversationId: 'conv-sarah-priya', senderId: 'emp-2', senderName: 'Priya Nair', text: 'Could we move the campaign review to Thursday?', createdAt: d(30), isRead: false },
    { id: 'msg-sd1', conversationId: 'conv-sarah-david', senderId: 'mgr-1', senderName: 'Sarah Chen', text: 'Sharing the Q4 marketing summary ahead of Friday.', createdAt: d(640), isRead: true },
    { id: 'msg-sd2', conversationId: 'conv-sarah-david', senderId: 'founder-1', senderName: 'David Kim', text: 'Thanks Sarah, the Q4 numbers look good.', createdAt: d(600), isRead: true },
  ];

  return { conversations, messages };
};

