import { useEffect, useMemo, useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useNavigate, useSearchParams } from 'react-router-dom';
import toast from 'react-hot-toast';
import Card from '@components/Common/Card';
import Button from '@components/Common/Button';
import TaskForm from '@components/ManagerDashboard/TaskForm';
import TeamChecklist from './TeamChecklist';
import SaveTemplateModal from './SaveTemplateModal';
import { useTaskActions } from '@hooks/useTaskActions';
import { useTeam } from '@hooks/useTeam';
import { assignTaskSchema, AssignTaskFormValues, toDateTimeInputs } from '@services/taskSchemas';
import { taskTemplateService } from '@services/taskTemplateService';
import { Task } from '../../types/task';

const EMPTY: AssignTaskFormValues = {
  title: '',
  project: '',
  priority: '' as AssignTaskFormValues['priority'], // forces an explicit choice
  deadlineDate: '',
  deadlineTime: '17:00',
  description: '',
  subtasks: [],
  links: [],
  attachments: [],
  recurrence: 'none',
  assigneeIds: [],
};

const draftToValues = (d: Task): AssignTaskFormValues => {
  const { date, time } = d.dueAt ? toDateTimeInputs(d.dueAt) : { date: '', time: '17:00' };
  return {
    ...EMPTY,
    title: d.title,
    project: d.project,
    priority: d.priority,
    deadlineDate: date,
    deadlineTime: time || '17:00',
    description: d.description,
    subtasks: (d.subtasks ?? []).map((s) => ({ title: s.title })),
    links: (d.links ?? []).map((url) => ({ url })),
    attachments: d.attachments ?? [],
    recurrence: d.recurrence ?? 'none',
    assigneeIds: d.draftAssigneeIds ?? [],
  };
};

const todayInput = () => toDateTimeInputs(new Date().toISOString()).date;

interface AssignTaskFormProps {
  /** Draft to load into the form (from the Drafts panel). */
  resumeDraft?: Task | null;
  onDraftLoaded?: () => void;
  /** Initial values, e.g. from a meeting action item. */
  prefill?: Partial<AssignTaskFormValues>;
  /**
   * Replaces the default create call (used to link a meeting action item).
   * Embedded use: drafts and templates are hidden.
   */
  onSubmitValues?: (values: AssignTaskFormValues) => { ok: true } | { ok: false; error: string };
}

/** Shared assign form for the dashboard section, /manager/assign and meeting action items. */
const AssignTaskForm = ({ resumeDraft, onDraftLoaded, prefill, onSubmitValues }: AssignTaskFormProps) => {
  const navigate = useNavigate();
  const { createTasks, saveDraft, saveTemplate, templates } = useTaskActions();
  const { currentDepartment, teamTasks, isDirectReport } = useTeam();
  const [params, setParams] = useSearchParams();
  const preselect = params.get('employee');
  const form = useForm<AssignTaskFormValues>({ resolver: zodResolver(assignTaskSchema), defaultValues: { ...EMPTY, ...prefill } });
  const { handleSubmit, reset, getValues, setValue, watch, register, formState: { errors } } = form;
  const [draftId, setDraftId] = useState<string | undefined>();
  const [templateId, setTemplateId] = useState('');
  const [templateOpen, setTemplateOpen] = useState(false);

  const projects = useMemo(() => Array.from(new Set(teamTasks.map((t) => t.project))).sort(), [teamTasks]);

  // ?employee=ID (from the team directory or the assistant) ticks that person, if they are on this team;
  // ?priority=High|Medium|Low (from the assistant's suggestion) sets the priority.
  useEffect(() => {
    if (!preselect) return;
    if (isDirectReport(preselect)) setValue('assigneeIds', [preselect]);
    const priority = params.get('priority');
    if (priority === 'High' || priority === 'Medium' || priority === 'Low') setValue('priority', priority);
    const next = new URLSearchParams(params);
    next.delete('employee');
    next.delete('priority');
    setParams(next, { replace: true });
  }, [preselect, isDirectReport, setValue, params, setParams]);

  useEffect(() => {
    if (!resumeDraft) return;
    reset(draftToValues(resumeDraft));
    setDraftId(resumeDraft.id);
    setTemplateId('');
    onDraftLoaded?.();
    toast.success(`Draft "${resumeDraft.title}" loaded`);
  }, [resumeDraft, reset, onDraftLoaded]);

  const clear = () => {
    reset(EMPTY);
    setDraftId(undefined);
    setTemplateId('');
  };

  const applyTemplate = (id: string) => {
    setTemplateId(id);
    const tmpl = templates.find((t) => t.id === id);
    if (!tmpl) return;
    reset({ ...getValues(), ...taskTemplateService.createFromTemplate(tmpl) });
    toast.success(`Template "${tmpl.name}" applied`);
  };

  const onAssign = (values: AssignTaskFormValues) => {
    if (onSubmitValues) {
      const r = onSubmitValues(values);
      if (!r.ok) toast.error(r.error);
      return;
    }
    const result = createTasks(values, { department: currentDepartment?.name ?? '', draftId, templateId: templateId || undefined });
    if (!result.ok) { toast.error(result.error); return; }
    const count = result.taskIds.length;
    toast.success(
      (t) => (
        <span className="text-[13px]">
          {count === 1 ? 'Task assigned.' : `Task assigned to ${count} people.`}{' '}
          <button
            type="button"
            className="font-semibold text-teal-primary underline focus:outline-none focus-visible:ring-2 focus-visible:ring-teal-primary rounded"
            onClick={() => { toast.dismiss(t.id); navigate('/manager/tasks'); }}
          >
            View in tasks
          </button>
        </span>
      ),
      { duration: 6000 }
    );
    clear();
  };

  const onSaveDraft = () => {
    const result = saveDraft(getValues(), draftId);
    if (!result.ok) { toast.error(result.error); return; }
    setDraftId(result.taskIds[0]);
    toast.success(draftId ? 'Draft updated' : 'Draft saved');
  };

  const onSaveTemplate = (name: string): string | null => {
    const result = saveTemplate(name, getValues());
    if (!result.ok) return result.error;
    setTemplateId(result.templateId);
    setTemplateOpen(false);
    toast.success(`Template "${name}" saved`);
    return null;
  };

  const selectClass = 'w-full px-3 py-2 rounded-lg border border-gray-200 bg-white text-[12px] focus:outline-none focus:ring-2 focus:ring-teal-primary';

  return (
    <Card className="!p-0 overflow-hidden">
      <form onSubmit={handleSubmit(onAssign)} noValidate className="grid grid-cols-1 lg:grid-cols-[1fr_300px] divide-y lg:divide-y-0 lg:divide-x divide-gray-100">
        <div className="flex flex-col h-full p-4 lg:p-6">
          {draftId && (
            <p className="mb-3 text-[11px] font-semibold text-indigo-700 bg-indigo-50 px-2 py-1 rounded-md w-fit">Editing a saved draft</p>
          )}
          <TaskForm form={form} projects={projects} minDate={todayInput()} />
        </div>

        <div className="flex flex-col gap-3 p-4 lg:p-6 bg-gray-50/50">
          {!onSubmitValues && <div className="grid grid-cols-2 gap-2">
            <div>
              <label htmlFor="use-template" className="block text-[11px] font-bold text-gray-900 mb-1 uppercase tracking-wider">Use template</label>
              <select id="use-template" value={templateId} onChange={(e) => applyTemplate(e.target.value)} className={selectClass}>
                <option value="">{templates.length ? 'None' : 'No templates'}</option>
                {templates.map((t) => <option key={t.id} value={t.id}>{t.name}</option>)}
              </select>
            </div>
            <div>
              <label htmlFor="recurrence" className="block text-[11px] font-bold text-gray-900 mb-1 uppercase tracking-wider">Repeats</label>
              <select id="recurrence" {...register('recurrence')} className={selectClass}>
                <option value="none">Does not repeat</option>
                <option value="weekly">Weekly</option>
                <option value="monthly">Monthly</option>
              </select>
            </div>
          </div>}

          <TeamChecklist
            selected={watch('assigneeIds')}
            onChange={(ids) => setValue('assigneeIds', ids, { shouldValidate: form.formState.isSubmitted })}
            error={errors.assigneeIds?.message}
          />

          <div className="flex flex-col gap-2.5 mt-auto pt-2">
            <Button type="submit" variant="primary" className="w-full py-2.5 justify-center text-[13px] shadow-sm shadow-teal-primary/20">
              Assign Task
            </Button>
            {!onSubmitValues && <div className="grid grid-cols-2 gap-2">
              <Button type="button" variant="secondary" className="py-2 justify-center text-[12px] bg-white border border-gray-200" onClick={onSaveDraft}>
                Save Draft
              </Button>
              <Button type="button" variant="secondary" className="py-2 justify-center text-[12px] bg-white border border-gray-200" onClick={() => setTemplateOpen(true)}>
                Save as Template
              </Button>
            </div>}
            <button type="button" onClick={clear} className="mt-1 text-[12px] font-semibold text-gray-500 hover:text-gray-700 transition-colors self-center rounded focus:outline-none focus-visible:ring-2 focus-visible:ring-teal-primary">
              Reset fields
            </button>
          </div>
        </div>
      </form>

      <SaveTemplateModal
        isOpen={templateOpen}
        defaultName={watch('title')}
        onClose={() => setTemplateOpen(false)}
        onSave={onSaveTemplate}
      />
    </Card>
  );
};

export default AssignTaskForm;
