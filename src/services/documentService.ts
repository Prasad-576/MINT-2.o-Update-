import { AppData } from './storage';
import { documentFormSchema, DocumentFormValues, parseTags } from './documentSchemas';
import { taskMutations } from './taskMutations';
import { User } from '../types/user';
import { DepartmentDocument } from '../types/document';
import { MANAGERS, EMPLOYEES } from '@data/people';

export type DocumentResult = { ok: true; data: AppData; id: string } | { ok: false; error: string };

const managerOf = (user: User | null) => (user?.role === 'manager' ? MANAGERS.find((m) => m.id === user.employeeId) : undefined);

/** Department documents: metadata only (a link or a note). File upload needs the backend. */
export const documentService = {
  forManager: (data: AppData, user: User | null): DepartmentDocument[] => {
    const mgr = managerOf(user);
    return mgr ? data.documents.filter((d) => d.departmentId === mgr.departmentId) : [];
  },

  /** Read-only list for an employee: shared documents of their own department. */
  sharedFor: (data: AppData, employeeId: string | undefined): DepartmentDocument[] => {
    const dept = EMPLOYEES.find((e) => e.id === employeeId)?.departmentId;
    return dept ? data.documents.filter((d) => d.shared && d.departmentId === dept).sort((a, b) => (b.updatedAt ?? b.createdAt).localeCompare(a.updatedAt ?? a.createdAt)) : [];
  },

  save: (data: AppData, user: User | null, values: DocumentFormValues, id?: string): DocumentResult => {
    const mgr = managerOf(user);
    if (!mgr) return { ok: false, error: 'Only managers can manage department documents.' };
    const parsed = documentFormSchema.safeParse(values);
    if (!parsed.success) return { ok: false, error: parsed.error.issues[0]?.message ?? 'Check the form.' };
    const v = parsed.data;
    const existing = id ? data.documents.find((d) => d.id === id) : undefined;
    if (id && (!existing || existing.departmentId !== mgr.departmentId)) return { ok: false, error: 'Document not found.' };
    const now = new Date().toISOString();
    const doc: DepartmentDocument = {
      ...(existing ?? { id: taskMutations.uid('doc'), createdAt: now, departmentId: mgr.departmentId, ownerId: mgr.id }),
      title: v.title,
      folder: v.folder,
      description: v.description,
      tags: parseTags(v.tags),
      kind: v.kind,
      link: v.kind === 'link' ? v.link : undefined,
      note: v.kind === 'note' ? v.note : undefined,
      shared: v.shared,
      updatedAt: existing ? now : undefined,
    };
    return { ok: true, id: doc.id, data: { ...data, documents: existing ? data.documents.map((d) => (d.id === id ? doc : d)) : [doc, ...data.documents] } };
  },

  toggleShared: (data: AppData, user: User | null, id: string): DocumentResult => {
    const mgr = managerOf(user);
    const doc = data.documents.find((d) => d.id === id);
    if (!mgr || !doc || doc.departmentId !== mgr.departmentId) return { ok: false, error: 'Document not found.' };
    return { ok: true, id, data: { ...data, documents: data.documents.map((d) => (d.id === id ? { ...d, shared: !d.shared, updatedAt: new Date().toISOString() } : d)) } };
  },

  remove: (data: AppData, user: User | null, id: string): DocumentResult => {
    const mgr = managerOf(user);
    const doc = data.documents.find((d) => d.id === id);
    if (!mgr || !doc || doc.departmentId !== mgr.departmentId) return { ok: false, error: 'Document not found.' };
    return { ok: true, id, data: { ...data, documents: data.documents.filter((d) => d.id !== id) } };
  },
};
