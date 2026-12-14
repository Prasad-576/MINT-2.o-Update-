import { AppData } from './storage';
import { announcementFormSchema, AnnouncementFormValues } from './announcementSchemas';
import { taskMutations } from './taskMutations';
import { User } from '../types/user';
import { Announcement } from '../types/announcement';
import { directReportIds } from '@utils/permissions';
import { toYmd } from '@utils/ymd';

export type AnnouncementResult = { ok: true; data: AppData; id: string } | { ok: false; error: string };

const managerId = (user: User | null) => (user?.role === 'manager' ? user.employeeId : undefined);
export const isExpired = (a: Announcement, today = toYmd(new Date())) => !!a.expiresOn && a.expiresOn < today;
const pinnedFirst = (a: Announcement, b: Announcement) => Number(b.isPinned) - Number(a.isPinned) || b.createdAt.localeCompare(a.createdAt);

/** Can this person see the post? Company posts (no audience) go to everyone; the author always sees their own. */
export const isAudience = (a: Announcement, personId: string | undefined) =>
  !a.audience || a.audience === 'everyone' || (!!personId && (a.authorId === personId || (a.recipientIds ?? []).includes(personId)));

export const announcementService = {
  /** What an employee sees: addressed to them, not expired, pinned first. */
  visibleTo: (data: AppData, personId: string | undefined, today = toYmd(new Date())): Announcement[] =>
    data.announcements.filter((a) => isAudience(a, personId) && !isExpired(a, today)).sort(pinnedFirst),

  /** The manager's own posts, split into active and expired. */
  mine: (data: AppData, user: User | null, today = toYmd(new Date())) => {
    const me = managerId(user);
    const own = data.announcements.filter((a) => !!me && a.authorId === me).sort(pinnedFirst);
    return { active: own.filter((a) => !isExpired(a, today)), expired: own.filter((a) => isExpired(a, today)) };
  },

  save: (data: AppData, user: User | null, values: AnnouncementFormValues, id?: string): AnnouncementResult => {
    const me = managerId(user);
    if (!me || !user) return { ok: false, error: 'Only managers can post team announcements.' };
    const parsed = announcementFormSchema.safeParse(values);
    if (!parsed.success) return { ok: false, error: parsed.error.issues[0]?.message ?? 'Check the form.' };
    const v = parsed.data;
    const team = directReportIds(me);
    const recipients = v.audience === 'team' ? Array.from(team) : v.recipientIds;
    if (!recipients.every((r) => team.has(r))) return { ok: false, error: 'You can only post to people in your team.' };

    const existing = id ? data.announcements.find((a) => a.id === id) : undefined;
    if (id && (!existing || existing.authorId !== me)) return { ok: false, error: 'You can only edit your own announcements.' };
    const now = new Date().toISOString();
    const post: Announcement = {
      ...(existing ?? { id: taskMutations.uid('ann'), createdAt: now, category: 'General' as const, tags: [] }),
      title: v.title,
      content: v.content,
      isPinned: v.isPinned,
      expiresOn: v.expiresOn || undefined,
      audience: v.audience,
      recipientIds: recipients,
      authorId: me,
      authorName: user.name,
      authorRole: 'Department Manager',
      updatedAt: existing ? now : undefined,
    };
    // Notify on publish, and on edit only the people newly added.
    const notifyIds = existing ? recipients.filter((r) => !(existing.recipientIds ?? []).includes(r)) : recipients;
    const notices = notifyIds.map((r) => ({ ...taskMutations.notify(r, `Announcement: ${post.title}`, post.content.slice(0, 140), '/dashboard/announcements'), type: 'announcement' as const }));
    return {
      ok: true,
      id: post.id,
      data: {
        ...data,
        announcements: existing ? data.announcements.map((a) => (a.id === id ? post : a)) : [post, ...data.announcements],
        notifications: [...notices, ...data.notifications],
      },
    };
  },

  togglePin: (data: AppData, user: User | null, id: string): AnnouncementResult => {
    const a = data.announcements.find((x) => x.id === id);
    if (!a || a.authorId !== managerId(user)) return { ok: false, error: 'You can only pin your own announcements.' };
    return { ok: true, id, data: { ...data, announcements: data.announcements.map((x) => (x.id === id ? { ...x, isPinned: !x.isPinned } : x)) } };
  },

  remove: (data: AppData, user: User | null, id: string): AnnouncementResult => {
    const a = data.announcements.find((x) => x.id === id);
    if (!a || a.authorId !== managerId(user)) return { ok: false, error: 'You can only delete your own announcements.' };
    return { ok: true, id, data: { ...data, announcements: data.announcements.filter((x) => x.id !== id) } };
  },
};
