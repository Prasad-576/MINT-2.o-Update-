import { Task } from '../types/task';
import { TaskTemplate, ExtensionRequest } from '../types/taskManagement';

/**
 * Sample data for Phase M2: extra tasks that give the team a workload mix
 * (Meera is Overloaded, Rohan is Heavy), one template and one pending extension request.
 */
export type SeedTask = Omit<Task, 'isDraft' | 'extensionHistory'>;

export const createSeedTaskManagement = (getIso: (daysOffset: number, hours?: number, minutes?: number) => string) => {
  const base = (id: string, assigneeId: string, title: string, overrides: Partial<SeedTask>): SeedTask => ({
    id,
    title,
    description: 'Sample task used to demonstrate workload levels.',
    project: 'Content Ops',
    department: 'Marketing',
    priority: 'Medium',
    status: 'In Progress',
    progress: 40,
    assignedById: 'mgr-1',
    assigneeId,
    assignedAt: getIso(-8, 10, 0),
    dueAt: getIso(-2, 17, 0),
    createdAt: getIso(-8, 10, 0),
    ...overrides,
  });

  const tasks: SeedTask[] = [
    // emp-4 Meera Joshi: two overdue plus one new task -> Overloaded
    base('task-emp4-3', 'emp-4', 'Re-edit product teaser for Instagram Reels', { project: 'Video Production', priority: 'High' }),
    base('task-emp4-4', 'emp-4', 'Caption files for webinar recordings', { project: 'Video Production', dueAt: getIso(-1, 12, 0) }),
    base('task-emp4-5', 'emp-4', 'B-roll library clean-up', {
      project: 'Video Production',
      status: 'Not Started',
      progress: 0,
      priority: 'Low',
      dueAt: getIso(5, 17, 0),
    }),
    // emp-3 Rohan Mehta: one overdue plus one in progress -> Heavy
    base('task-emp3-3', 'emp-3', 'Community replies backlog', { project: 'Social Media', dueAt: getIso(-1, 17, 0) }),
    base('task-emp3-4', 'emp-3', 'Weekly social listening digest', {
      project: 'Social Media',
      dueAt: getIso(2, 17, 0),
      progress: 20,
    }),
  ];

  const templates: TaskTemplate[] = [
    {
      id: 'tmpl-1',
      ownerId: 'mgr-1',
      name: 'Weekly social report',
      title: 'Weekly social performance report',
      project: 'Social Media',
      priority: 'Medium',
      description: 'Summarise reach, engagement and top posts for the week, with next-week recommendations.',
      subtasks: ['Export platform analytics', 'Write highlights', 'Share in team channel'],
      recurrence: 'weekly',
      createdAt: getIso(-20, 9, 0),
    },
  ];

  const extensionRequests: ExtensionRequest[] = [
    {
      id: 'ext-1',
      taskId: 'task-emp6-2',
      employeeId: 'emp-6',
      requestedDueAt: getIso(6, 17, 0),
      reason: 'Waiting on crawl data from the dev team before the keyword map can be finalised.',
      status: 'Pending',
      createdAt: getIso(-1, 14, 0),
    },
  ];

  return { tasks, templates, extensionRequests };
};
