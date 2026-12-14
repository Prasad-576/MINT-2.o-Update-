import { AppData } from './storage';
import { templateNameSchema, firstTaskIssue, AssignTaskFormValues } from './taskSchemas';
import { taskMutations } from './taskMutations';
import { User } from '../types/user';
import { TaskTemplate } from '../types/taskManagement';

/** Saved task blueprints, scoped to the manager who owns them. */
export type TemplateResult = { ok: true; data: AppData; templateId: string } | { ok: false; error: string };

const ownerOf = (user: User | null) => (user?.role === 'manager' ? user.employeeId : undefined);

export const taskTemplateService = {
  listFor: (data: AppData, user: User | null): TaskTemplate[] => {
    const owner = ownerOf(user);
    return owner ? data.taskTemplates.filter((t) => t.ownerId === owner) : [];
  },

  save: (data: AppData, user: User | null, name: string, values: Partial<AssignTaskFormValues>): TemplateResult => {
    const owner = ownerOf(user);
    if (!owner) return { ok: false, error: 'Only managers can save templates.' };
    const parsed = templateNameSchema.safeParse({ name });
    if (!parsed.success) return { ok: false, error: firstTaskIssue(parsed.error) };
    if (!values.title?.trim()) return { ok: false, error: 'Add a task title before saving a template.' };
    const template: TaskTemplate = {
      id: taskMutations.uid('tmpl'),
      ownerId: owner,
      name: parsed.data.name,
      title: values.title.trim(),
      project: values.project ?? '',
      priority: values.priority ?? 'Medium',
      description: values.description ?? '',
      subtasks: (values.subtasks ?? []).map((s) => s.title.trim()).filter(Boolean),
      recurrence: values.recurrence ?? 'none',
      createdAt: new Date().toISOString(),
    };
    return { ok: true, templateId: template.id, data: { ...data, taskTemplates: [...data.taskTemplates, template] } };
  },

  /** Form values prefilled from a template. Deadline and assignees stay for the manager to choose. */
  createFromTemplate: (template: TaskTemplate): Partial<AssignTaskFormValues> => ({
    title: template.title,
    project: template.project,
    priority: template.priority,
    description: template.description,
    subtasks: template.subtasks.map((title) => ({ title })),
    recurrence: template.recurrence,
  }),
};
