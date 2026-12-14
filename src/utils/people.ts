import { EMPLOYEES, MANAGERS, FOUNDER } from '../data/people';

export interface PersonSummary {
  id: string;
  name: string;
  role: string;
  initials: string;
}

/**
 * Resolves any person id (employee, manager or founder) to a display summary.
 * Reads the static roster in src/data/people.ts, so it works outside React too.
 */
export const findPerson = (id: string): PersonSummary | undefined => {
  const emp = EMPLOYEES.find((e) => e.id === id);
  if (emp) return { id, name: emp.name, role: emp.role, initials: emp.avatarInitials };

  const mgr = MANAGERS.find((m) => m.id === id);
  if (mgr) return { id, name: mgr.name, role: mgr.title, initials: mgr.avatarInitials };

  if (FOUNDER.id === id) {
    const initials = FOUNDER.name
      .split(' ')
      .map((n) => n[0])
      .join('');
    return { id, name: FOUNDER.name, role: FOUNDER.title, initials };
  }
  return undefined;
};

/** Display name for a person id, or the given fallback when the id is unknown. */
export const personName = (id: string, fallback = 'Team Member'): string =>
  findPerson(id)?.name ?? fallback;

/** Initials from a full name, e.g. for the signed-in user's avatar. */
export const initialsOf = (name: string): string =>
  name
    .split(' ')
    .filter(Boolean)
    .map((n) => n[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();
