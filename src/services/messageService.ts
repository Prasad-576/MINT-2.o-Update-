import { z } from 'zod';
import { AppData } from './storage';
import { Conversation, ConversationRecord, Message } from '../types/message';
import { User } from '../types/user';
import { findPerson } from '@utils/people';
import { directReportIds } from '@utils/permissions';
import { EMPLOYEES, FOUNDER, MANAGERS } from '@data/people';


// Simulated contextual responses for frontend demo.
// Note: As specified, replies from other people are simulated here because
// a real backend/WebSocket service does not exist yet.
const SIMULATED_REPLIES: Record<string, string[]> = {
  'mgr-1': [
    'Thanks for the update Alex, I will look over this today.',
    'Sounds like a solid plan. Keep me posted on any blockers.',
    'Great initiative! Let us discuss the details in tomorrow’s team sync.',
  ],
  'emp-4': [
    'Thanks for the update Alex, I will look over this today.',
    'Sounds like a solid plan. Keep me posted on any blockers.',
    'Great initiative! Let us discuss the details in tomorrow’s team sync.',
  ],
  'emp-2': [
    'Awesome! I just updated the Figma design library to match.',
    'That looks much cleaner. Thanks for the quick turnaround!',
    'Checking the prototype now, the micro-interactions feel great.',
  ],
  'emp-3': [
    'Nice catch on that branch! Tests are passing on CI now.',
    'Just pulled the latest changes, everything builds cleanly.',
    'Awesome, thanks for coordinating on the API types.',
  ],
  'emp-5': [
    'Verified on staging across Chrome and Safari. Good to go!',
    'Looks solid on my end. I logged the test results in Jira.',
    'Thanks for the fix, I re-ran the regression suite.',
  ],
};

export const getSimulatedReply = (participantId: string): string => {
  const options = SIMULATED_REPLIES[participantId] || [
    'Thanks for reaching out! I will check this and get back to you shortly.',
    'Acknowledged. Looks good to me!',
    'Appreciate the quick message. Talk soon!',
  ];
  const idx = Math.floor(Math.random() * options.length);
  return options[idx];
};

// ---------------------------------------------------------------------------
// Two-sided conversations (Phase M7). Pure functions over the store.


export const messageTextSchema = z.string().trim().min(1, 'Write a message first.').max(2000, 'Keep messages under 2000 characters.');

export type MessageResult = { ok: true; data: AppData; conversationId: string } | { ok: false; error: string };

const uid = (prefix: string) => `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`;
export const viewerIdOf = (user: User | null): string | undefined => user?.employeeId ?? (user?.role === 'founder' ? FOUNDER.id : undefined);

const otherOf = (c: ConversationRecord, viewerId: string) => (c.participantIds[0] === viewerId ? c.participantIds[1] : c.participantIds[0]);
const isUnreadFor = (m: Message, viewerId: string) => m.senderId !== viewerId && !m.isRead;

/** Who this user may start a conversation with. Managers: their team and the founder. */
export const contactsFor = (user: User | null): string[] => {
  if (user?.role === 'manager') return [...Array.from(directReportIds(user.employeeId)), FOUNDER.id];
  const me = viewerIdOf(user);
  // Employees keep their existing behaviour: any colleague or manager in the roster.
  return [...EMPLOYEES.map((e) => e.id), ...MANAGERS.map((m) => m.id)].filter((id) => id !== me);
};

export const unreadCountFor = (data: AppData, viewerId: string | undefined): number => {
  if (!viewerId) return 0;
  const mine = new Set(data.conversations.filter((c) => c.participantIds.includes(viewerId)).map((c) => c.id));
  return data.messages.filter((m) => mine.has(m.conversationId) && isUnreadFor(m, viewerId)).length;
};

/** The viewer's conversations in the shape the messaging components use, newest first. */
export const conversationsFor = (data: AppData, viewerId: string | undefined): Conversation[] => {
  if (!viewerId) return [];
  return data.conversations
    .filter((c) => c.participantIds.includes(viewerId))
    .map((c) => {
      const otherId = otherOf(c, viewerId);
      const person = findPerson(otherId);
      const emp = EMPLOYEES.find((e) => e.id === otherId);
      return {
        id: c.id,
        participantId: otherId,
        participantName: person?.name ?? 'Unknown',
        participantRole: person?.role ?? '',
        // Presence is sample data (see Employee.sampleOnline).
        participantStatus: emp ? (emp.sampleOnline ? 'Online' : 'Offline') : 'Online',
        lastMessage: c.lastMessage,
        lastMessageAt: c.lastMessageAt,
        unreadCount: data.messages.filter((m) => m.conversationId === c.id && isUnreadFor(m, viewerId)).length,
      } as Conversation;
    })
    .sort((a, b) => (b.lastMessageAt ?? '').localeCompare(a.lastMessageAt ?? ''));
};

export const messagesIn = (data: AppData, conversationId: string): Message[] =>
  data.messages.filter((m) => m.conversationId === conversationId).sort((a, b) => a.createdAt.localeCompare(b.createdAt));

export const findConversationWith = (data: AppData, a: string, b: string): ConversationRecord | undefined =>
  data.conversations.find((c) => c.participantIds.includes(a) && c.participantIds.includes(b));

/** Existing conversation with `otherId`, or a new empty one (allowed contacts only). */
export const startConversation = (data: AppData, user: User | null, otherId: string): MessageResult => {
  const me = viewerIdOf(user);
  if (!me) return { ok: false, error: 'Sign in to send messages.' };
  const existing = findConversationWith(data, me, otherId);
  if (existing) return { ok: true, data, conversationId: existing.id };
  if (!contactsFor(user).includes(otherId)) return { ok: false, error: 'You can only message people in your team.' };
  const record: ConversationRecord = { id: uid('conv'), participantIds: [me, otherId] };
  return { ok: true, data: { ...data, conversations: [record, ...data.conversations] }, conversationId: record.id };
};

const append = (data: AppData, conversationId: string, senderId: string, text: string, isRead: boolean): AppData => {
  const at = new Date().toISOString();
  const msg: Message = { id: uid('msg'), conversationId, senderId, senderName: findPerson(senderId)?.name ?? 'Unknown', text, createdAt: at, isRead };
  return {
    ...data,
    messages: [...data.messages, msg],
    conversations: data.conversations.map((c) => (c.id === conversationId ? { ...c, lastMessage: text, lastMessageAt: at } : c)),
  };
};

/** isRead on a message means "read by the recipient", so a sent message starts unread for the other person. */
export const sendMessage = (data: AppData, user: User | null, conversationId: string, text: string): MessageResult => {
  const me = viewerIdOf(user);
  const conv = data.conversations.find((c) => c.id === conversationId);
  if (!me || !conv || !conv.participantIds.includes(me)) return { ok: false, error: 'Conversation not found.' };
  const parsed = messageTextSchema.safeParse(text);
  if (!parsed.success) return { ok: false, error: parsed.error.issues[0]?.message ?? 'Invalid message.' };
  return { ok: true, conversationId, data: append(data, conversationId, me, parsed.data, false) };
};

/**
 * Demo only: a simulated reply from the other participant, because there is no
 * backend or WebSocket yet. The viewer has the thread open, so it arrives read.
 */
export const receiveSimulatedReply = (data: AppData, viewerId: string, conversationId: string, text: string): AppData => {
  const conv = data.conversations.find((c) => c.id === conversationId);
  if (!conv || !conv.participantIds.includes(viewerId)) return data;
  return append(data, conversationId, otherOf(conv, viewerId), text, true);
};

/** Marks the other person's messages as read for the viewer only. */
export const markConversationRead = (data: AppData, viewerId: string, conversationId: string): AppData => {
  if (!data.messages.some((m) => m.conversationId === conversationId && isUnreadFor(m, viewerId))) return data;
  return { ...data, messages: data.messages.map((m) => (m.conversationId === conversationId && isUnreadFor(m, viewerId) ? { ...m, isRead: true } : m)) };
};
