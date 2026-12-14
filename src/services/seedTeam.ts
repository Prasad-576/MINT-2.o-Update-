import { OneOnOneNote, Goal, Kudos } from '../types/team';

/** Sample data for Phase M3: one private note, a few goals and kudos, dated relative to today. */
export const createSeedTeam = (today: Date) => {
  const iso = (daysOffset: number) => {
    const d = new Date(today);
    d.setDate(d.getDate() + daysOffset);
    d.setHours(10, 0, 0, 0);
    return d.toISOString();
  };

  const oneOnOneNotes: OneOnOneNote[] = [
    {
      id: 'note-1',
      employeeId: 'emp-1',
      authorId: 'mgr-1',
      date: iso(-6),
      text: 'Sample note: Alex wants to take on more campaign strategy work next quarter. Follow up on the copywriting course.',
      private: true,
    },
  ];

  const goals: Goal[] = [
    { id: 'goal-1', employeeId: 'emp-1', title: 'Ship the brand refresh content library', dueDate: iso(30), progress: 45, status: 'On Track', createdById: 'mgr-1' },
    { id: 'goal-2', employeeId: 'emp-4', title: 'Cut average video turnaround to 3 days', dueDate: iso(21), progress: 20, status: 'At Risk', createdById: 'mgr-1' },
  ];

  const kudos: Kudos[] = [
    { id: 'kudos-1', employeeId: 'emp-2', fromId: 'mgr-1', message: 'Sample: brilliant work pulling the launch email together overnight.', createdAt: iso(-3) },
  ];

  return { oneOnOneNotes, goals, kudos };
};
