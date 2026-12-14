import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import toast from 'react-hot-toast';
import Modal from '@components/Common/Modal';
import { inputCls, labelCls } from './formStyles';
import { Err, Actions } from './FormBits';
import WorkloadChip from '../WorkloadChip';
import { useTaskActions } from '@hooks/useTaskActions';
import { useTeam } from '@hooks/useTeam';
import { useAppData } from '@hooks/useAppData';
import { editTaskSchema, reassignSchema, EditTaskFormValues, ReassignFormValues, toDateTimeInputs } from '@services/taskSchemas';
import { workloadFor } from '@utils/workload';
import { Task } from '../../../types/task';

interface ModalProps {
  task: Task | null;
  onClose: () => void;
}

const EditForm = ({ task, onClose }: { task: Task; onClose: () => void }) => {
  const { updateTask } = useTaskActions();
  const { date, time } = toDateTimeInputs(task.dueAt);
  const { register, handleSubmit, formState: { errors } } = useForm<EditTaskFormValues>({
    resolver: zodResolver(editTaskSchema),
    defaultValues: { title: task.title, project: task.project, priority: task.priority, description: task.description, deadlineDate: date, deadlineTime: time },
  });
  const submit = (v: EditTaskFormValues) => {
    const r = updateTask(task.id, v);
    if (!r.ok) { toast.error(r.error); return; }
    toast.success('Task updated. The employee has been notified.');
    onClose();
  };
  return (
    <form onSubmit={handleSubmit(submit)} className="p-5 space-y-3" noValidate>
      <div><label htmlFor="edit-title" className={labelCls}>Title</label><input id="edit-title" {...register('title')} aria-invalid={!!errors.title} className={inputCls} /><Err msg={errors.title?.message} /></div>
      <div className="grid grid-cols-2 gap-3">
        <div><label htmlFor="edit-project" className={labelCls}>Project</label><input id="edit-project" {...register('project')} aria-invalid={!!errors.project} className={inputCls} /><Err msg={errors.project?.message} /></div>
        <div><label htmlFor="edit-priority" className={labelCls}>Priority</label>
          <select id="edit-priority" {...register('priority')} className={inputCls}><option value="Low">Low</option><option value="Medium">Medium</option><option value="High">High</option></select>
        </div>
      </div>
      <div className="grid grid-cols-2 gap-3">
        <div><label htmlFor="edit-date" className={labelCls}>Deadline date</label><input id="edit-date" type="date" {...register('deadlineDate')} aria-invalid={!!errors.deadlineDate} className={inputCls} /><Err msg={errors.deadlineDate?.message} /></div>
        <div><label htmlFor="edit-time" className={labelCls}>Time</label><input id="edit-time" type="time" {...register('deadlineTime')} className={inputCls} /><Err msg={errors.deadlineTime?.message} /></div>
      </div>
      <div><label htmlFor="edit-desc" className={labelCls}>Description</label><textarea id="edit-desc" {...register('description')} aria-invalid={!!errors.description} className={`${inputCls} min-h-[90px]`} /><Err msg={errors.description?.message} /></div>
      <Actions onCancel={onClose} label="Save changes" />
    </form>
  );
};

export const EditTaskModal = ({ task, onClose }: ModalProps) => (
  <Modal isOpen={!!task} onClose={onClose} title="Edit task" maxWidth="max-w-lg">
    {task && <EditForm key={task.id} task={task} onClose={onClose} />}
  </Modal>
);

const ReassignForm = ({ task, onClose }: { task: Task; onClose: () => void }) => {
  const { reassignTask } = useTaskActions();
  const { teamEmployees, getEmployeeById } = useTeam();
  const { state } = useAppData();
  const { register, handleSubmit, watch, formState: { errors } } = useForm<ReassignFormValues>({
    resolver: zodResolver(reassignSchema),
    defaultValues: { newAssigneeId: '', note: '' },
  });
  const chosen = watch('newAssigneeId');
  const chosenLoad = chosen ? workloadFor(chosen, state.tasks) : null;
  const submit = (v: ReassignFormValues) => {
    const r = reassignTask(task.id, v.newAssigneeId, v.note || undefined);
    if (!r.ok) { toast.error(r.error); return; }
    toast.success(`Reassigned to ${getEmployeeById(v.newAssigneeId)?.name ?? 'new owner'}. Both people were notified.`);
    onClose();
  };
  return (
    <form onSubmit={handleSubmit(submit)} className="p-5 space-y-3" noValidate>
      <p className="text-[12px] text-gray-600">Currently with <strong>{getEmployeeById(task.assigneeId)?.name}</strong>. The new owner starts from Not Started.</p>
      <div>
        <label htmlFor="reassign-to" className={labelCls}>New assignee</label>
        <select id="reassign-to" {...register('newAssigneeId')} aria-invalid={!!errors.newAssigneeId} className={inputCls}>
          <option value="">Choose a team member</option>
          {teamEmployees.filter((e) => e.id !== task.assigneeId).map((e) => <option key={e.id} value={e.id}>{e.name} ({workloadFor(e.id, state.tasks).level})</option>)}
        </select>
        <Err msg={errors.newAssigneeId?.message} />
        {chosenLoad && <p className="mt-1.5 text-[11px] text-gray-600 flex items-center gap-1.5">Workload: <WorkloadChip level={chosenLoad.level} score={chosenLoad.score} /></p>}
      </div>
      <div><label htmlFor="reassign-note" className={labelCls}>Note (optional)</label><input id="reassign-note" {...register('note')} className={inputCls} /><Err msg={errors.note?.message} /></div>
      <Actions onCancel={onClose} label="Reassign" />
    </form>
  );
};

export const ReassignTaskModal = ({ task, onClose }: ModalProps) => (
  <Modal isOpen={!!task} onClose={onClose} title="Reassign task" maxWidth="max-w-md">
    {task && <ReassignForm key={task.id} task={task} onClose={onClose} />}
  </Modal>
);
