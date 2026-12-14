import { useMemo } from 'react';
import { useAppData } from './useAppData';
import { useAuth } from './useAuth';
import { useTeam } from './useTeam';
import { documentService } from '@services/documentService';
import { participantsOf } from '@utils/meetings';
import { formatDate } from '@utils/date';

export type ManagerSearchKind = 'person' | 'task' | 'submission' | 'document' | 'meeting';

export interface ManagerSearchItem {
  kind: ManagerSearchKind;
  id: string;
  title: string;
  subtitle: string;
  /** Short status text shown on the right. */
  meta?: string;
  initials?: string;
  /** Where selecting the result goes, with the item opened there. */
  href: string;
}

export interface ManagerSearchGroup {
  kind: ManagerSearchKind;
  label: string;
  items: ManagerSearchItem[];
}

const LIMITS: Record<ManagerSearchKind, number> = { person: 4, task: 5, submission: 4, document: 4, meeting: 3 };
const LABELS: Record<ManagerSearchKind, string> = {
  person: 'Team members',
  task: 'Tasks',
  submission: 'Submissions',
  document: 'Documents',
  meeting: 'Meetings',
};

const matches = (q: string, ...fields: (string | undefined)[]) =>
  fields.some((f) => !!f && f.toLowerCase().includes(q));

/**
 * Header search for managers: team members, tasks (team and own), submissions,
 * department documents and meetings. Only records the manager may see.
 * `query` must already be trimmed and lower-cased; under 2 characters returns no groups.
 */
export const useManagerSearch = (query: string): ManagerSearchGroup[] => {
  const { state } = useAppData();
  const { user } = useAuth();
  const { teamEmployees, teamTasks, teamSubmissions } = useTeam();
  const managerId = user?.employeeId;

  return useMemo(() => {
    if (query.length < 2) return [];
    const q = query;
    const teamIds = new Set(teamEmployees.map((e) => e.id));
    const nameOf = (id: string) => teamEmployees.find((e) => e.id === id)?.name ?? '';

    const people: ManagerSearchItem[] = teamEmployees
      .filter((e) => matches(q, e.name, e.role, e.email))
      .map((e) => ({ kind: 'person', id: e.id, title: e.name, subtitle: e.role, initials: e.avatarInitials, href: `/manager/employees/${e.id}` }));

    const ownTasks = state.tasks.filter((t) => t.assigneeId === managerId);
    const tasks: ManagerSearchItem[] = [...teamTasks, ...ownTasks]
      .filter((t) => matches(q, t.title, t.project, nameOf(t.assigneeId)))
      .map((t) => {
        const own = t.assigneeId === managerId;
        return {
          kind: 'task',
          id: t.id,
          title: t.title,
          subtitle: `${own ? 'My task' : nameOf(t.assigneeId)} · ${t.project}`,
          meta: t.status,
          href: own ? `/manager/tasks?tab=mine&open=${t.id}` : `/manager/tasks?open=${t.id}`,
        };
      });

    const submissions: ManagerSearchItem[] = teamSubmissions
      .map((s) => ({ s, task: state.tasks.find((t) => t.id === s.taskId) }))
      .filter(({ s, task }) => matches(q, task?.title, task?.project, nameOf(s.employeeId)))
      .sort((a, b) => b.s.submittedAt.localeCompare(a.s.submittedAt))
      .map(({ s, task }) => ({
        kind: 'submission',
        id: s.id,
        title: task?.title ?? 'Submission',
        subtitle: `${nameOf(s.employeeId)} · submitted ${formatDate(s.submittedAt)}`,
        meta: s.status,
        href: `/manager/reviews?tab=all&sel=${s.id}`,
      }));

    const documents: ManagerSearchItem[] = documentService
      .forManager(state, user)
      .filter((d) => matches(q, d.title, d.description, d.folder, ...d.tags))
      .map((d) => ({
        kind: 'document',
        id: d.id,
        title: d.title,
        subtitle: `${d.folder} · ${d.kind === 'link' ? 'Link' : 'Note'}`,
        meta: d.shared ? 'Shared' : 'Private',
        href: `/manager/documents?open=${d.id}`,
      }));

    const meetings: ManagerSearchItem[] = state.meetings
      .filter((m) => participantsOf(m).some((id) => id === managerId || teamIds.has(id)))
      .filter((m) => matches(q, m.title, m.people, m.agenda))
      .sort((a, b) => b.startAt.localeCompare(a.startAt))
      .map((m) => ({
        kind: 'meeting',
        id: m.id,
        title: m.title,
        subtitle: `${formatDate(m.startAt)} · ${m.people}`,
        href: `/manager/calendar?meeting=${m.id}`,
      }));

    const all: Record<ManagerSearchKind, ManagerSearchItem[]> = { person: people, task: tasks, submission: submissions, document: documents, meeting: meetings };
    return (Object.keys(all) as ManagerSearchKind[])
      .map((kind) => ({ kind, label: LABELS[kind], items: all[kind].slice(0, LIMITS[kind]) }))
      .filter((g) => g.items.length > 0);
  }, [query, state, user, managerId, teamEmployees, teamTasks, teamSubmissions]);
};
