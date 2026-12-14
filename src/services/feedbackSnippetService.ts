import { AppData } from './storage';
import { snippetSchema, firstIssue } from './reviewSchemas';
import { User } from '../types/user';
import { FeedbackSnippet } from '../types/review';

/**
 * Saved review feedback, scoped to the manager who owns it.
 * Pure functions over AppData; swap for API calls when the backend exists.
 */
export type SnippetResult = { ok: true; data: AppData } | { ok: false; error: string };

const ownerIdOf = (user: User | null): string | undefined =>
  user?.role === 'manager' ? user.employeeId : undefined;

export const feedbackSnippetService = {
  listFor: (data: AppData, user: User | null): FeedbackSnippet[] => {
    const ownerId = ownerIdOf(user);
    return ownerId ? data.feedbackSnippets.filter((s) => s.ownerId === ownerId) : [];
  },

  add: (data: AppData, user: User | null, text: string): SnippetResult => {
    const ownerId = ownerIdOf(user);
    if (!ownerId) return { ok: false, error: 'Only managers can save snippets.' };
    const parsed = snippetSchema.safeParse({ text });
    if (!parsed.success) return { ok: false, error: firstIssue(parsed.error) };
    const snippet: FeedbackSnippet = {
      id: `snip-${Date.now()}`,
      ownerId,
      text: parsed.data.text,
      createdAt: new Date().toISOString(),
    };
    return { ok: true, data: { ...data, feedbackSnippets: [...data.feedbackSnippets, snippet] } };
  },

  update: (data: AppData, user: User | null, id: string, text: string): SnippetResult => {
    const ownerId = ownerIdOf(user);
    const existing = data.feedbackSnippets.find((s) => s.id === id);
    if (!existing || existing.ownerId !== ownerId) return { ok: false, error: 'Snippet not found.' };
    const parsed = snippetSchema.safeParse({ text });
    if (!parsed.success) return { ok: false, error: firstIssue(parsed.error) };
    return {
      ok: true,
      data: {
        ...data,
        feedbackSnippets: data.feedbackSnippets.map((s) =>
          s.id === id ? { ...s, text: parsed.data.text } : s
        ),
      },
    };
  },

  remove: (data: AppData, user: User | null, id: string): SnippetResult => {
    const ownerId = ownerIdOf(user);
    const existing = data.feedbackSnippets.find((s) => s.id === id);
    if (!existing || existing.ownerId !== ownerId) return { ok: false, error: 'Snippet not found.' };
    return {
      ok: true,
      data: { ...data, feedbackSnippets: data.feedbackSnippets.filter((s) => s.id !== id) },
    };
  },
};
