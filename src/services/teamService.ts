import { AppData } from './storage';
import { noteSchema, goalSchema, kudosSchema, GoalFormValues } from './teamSchemas';
import { taskMutations } from './taskMutations';
import { User } from '../types/user';
import { OneOnOneNote, Goal, Kudos } from '../types/team';
import { directReportIds } from '@utils/permissions';

/**
 * People records for managers: private 1:1 notes, goals and kudos.
 * Privacy rule: notes are returned only by notesFor(), only to the manager who wrote them.
 * Demo-only: in this front-end build all data shares one localStorage blob; the backend must enforce this too.
 */
export type TeamResult = { ok: true; data: AppData } | { ok: false; error: string };

const fail = (error: string): TeamResult => ({ ok: false, error });
const managerId = (user: User | null) => (user?.role === 'manager' ? user.employeeId : undefined);
const isOnTeam = (user: User | null, employeeId: string) => directReportIds(managerId(user)).has(employeeId);
const first = (issues: { message: string }[]) => issues[0]?.message ?? 'Invalid input.';
const toDueIso = (date: string) => new Date(`${date}T17:00:00`).toISOString();

export const teamService = {
  /** Private notes about one employee, newest first. Empty for anyone but the authoring manager. */
  notesFor: (data: AppData, user: User | null, employeeId: string): OneOnOneNote[] => {
    const me = managerId(user);
    if (!me || !isOnTeam(user, employeeId)) return [];
    return data.oneOnOneNotes
      .filter((n) => n.employeeId === employeeId && n.authorId === me)
      .sort((a, b) => b.date.localeCompare(a.date));
  },

  addNote: (data: AppData, user: User | null, employeeId: string, text: string): TeamResult => {
    const me = managerId(user);
    if (!me || !isOnTeam(user, employeeId)) return fail('You can only add notes for your own team.');
    const parsed = noteSchema.safeParse({ text });
    if (!parsed.success) return fail(first(parsed.error.issues));
    const note: OneOnOneNote = { id: taskMutations.uid('note'), employeeId, authorId: me, date: new Date().toISOString(), text: parsed.data.text, private: true };
    return { ok: true, data: { ...data, oneOnOneNotes: [note, ...data.oneOnOneNotes] } };
  },

  updateNote: (data: AppData, user: User | null, noteId: string, text: string): TeamResult => {
    const note = data.oneOnOneNotes.find((n) => n.id === noteId);
    if (!note || note.authorId !== managerId(user)) return fail('Note not found.');
    const parsed = noteSchema.safeParse({ text });
    if (!parsed.success) return fail(first(parsed.error.issues));
    return {
      ok: true,
      data: { ...data, oneOnOneNotes: data.oneOnOneNotes.map((n) => (n.id === noteId ? { ...n, text: parsed.data.text, updatedAt: new Date().toISOString() } : n)) },
    };
  },

  deleteNote: (data: AppData, user: User | null, noteId: string): TeamResult => {
    const note = data.oneOnOneNotes.find((n) => n.id === noteId);
    if (!note || note.authorId !== managerId(user)) return fail('Note not found.');
    return { ok: true, data: { ...data, oneOnOneNotes: data.oneOnOneNotes.filter((n) => n.id !== noteId) } };
  },

  goalsFor: (data: AppData, user: User | null, employeeId: string): Goal[] =>
    isOnTeam(user, employeeId) ? data.goals.filter((g) => g.employeeId === employeeId).sort((a, b) => a.dueDate.localeCompare(b.dueDate)) : [],

  saveGoal: (data: AppData, user: User | null, employeeId: string, values: GoalFormValues, goalId?: string): TeamResult => {
    const me = managerId(user);
    if (!me || !isOnTeam(user, employeeId)) return fail('You can only set goals for your own team.');
    const parsed = goalSchema.safeParse(values);
    if (!parsed.success) return fail(first(parsed.error.issues));
    const v = parsed.data;
    // Done always means 100%.
    const progress = v.status === 'Done' ? 100 : v.progress;
    if (goalId) {
      const existing = data.goals.find((g) => g.id === goalId && g.employeeId === employeeId);
      if (!existing) return fail('Goal not found.');
      return { ok: true, data: { ...data, goals: data.goals.map((g) => (g.id === goalId ? { ...g, title: v.title, dueDate: toDueIso(v.dueDate), progress, status: v.status } : g)) } };
    }
    const goal: Goal = { id: taskMutations.uid('goal'), employeeId, title: v.title, dueDate: toDueIso(v.dueDate), progress, status: v.status, createdById: me };
    return { ok: true, data: { ...data, goals: [...data.goals, goal] } };
  },

  deleteGoal: (data: AppData, user: User | null, goalId: string): TeamResult => {
    const goal = data.goals.find((g) => g.id === goalId);
    if (!goal || !isOnTeam(user, goal.employeeId)) return fail('Goal not found.');
    return { ok: true, data: { ...data, goals: data.goals.filter((g) => g.id !== goalId) } };
  },

  /** Kudos are public to their recipient: employee screens may read these. */
  kudosFor: (data: AppData, employeeId: string): Kudos[] =>
    data.kudos.filter((k) => k.employeeId === employeeId).sort((a, b) => b.createdAt.localeCompare(a.createdAt)),

  sendKudos: (data: AppData, user: User | null, employeeId: string, message: string): TeamResult => {
    const me = managerId(user);
    if (!me || !user || !isOnTeam(user, employeeId)) return fail('You can only send kudos to your own team.');
    const parsed = kudosSchema.safeParse({ message });
    if (!parsed.success) return fail(first(parsed.error.issues));
    const kudos: Kudos = { id: taskMutations.uid('kudos'), employeeId, fromId: me, message: parsed.data.message, createdAt: new Date().toISOString() };
    const n = taskMutations.notify(employeeId, `Kudos from ${user.name}`, parsed.data.message, '/dashboard');
    // Shown as a general update; NotificationType has no dedicated kudos value yet.
    const notification = { ...n, type: 'announcement' as const };
    return { ok: true, data: { ...data, kudos: [kudos, ...data.kudos], notifications: [notification, ...data.notifications] } };
  },
};
