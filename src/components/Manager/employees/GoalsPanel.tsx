import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import toast from 'react-hot-toast';
import { Plus, Pencil, Trash2, Target } from 'lucide-react';
import Badge from '@components/Common/Badge';
import Button from '@components/Common/Button';
import Modal from '@components/Common/Modal';
import ProgressBar from '@components/Common/ProgressBar';
import { Err, Actions } from '../tasks/FormBits';
import { inputCls, labelCls } from '../tasks/formStyles';
import { useTeamActions } from '@hooks/useTeamActions';
import { goalSchema, GoalFormValues } from '@services/teamSchemas';
import { formatDate } from '@utils/date';
import { Goal, GoalStatus } from '../../../types/team';

const statusColor: Record<GoalStatus, 'indigo' | 'amber' | 'green'> = { 'On Track': 'indigo', 'At Risk': 'amber', Done: 'green' };

const GoalForm = ({ employeeId, goal, onClose }: { employeeId: string; goal: Goal | null; onClose: () => void }) => {
  const { saveGoal } = useTeamActions();
  const { register, handleSubmit, watch, formState: { errors } } = useForm<GoalFormValues>({
    resolver: zodResolver(goalSchema),
    defaultValues: goal
      ? { title: goal.title, dueDate: goal.dueDate.slice(0, 10), progress: goal.progress, status: goal.status }
      : { title: '', dueDate: '', progress: 0, status: 'On Track' },
  });
  const progress = watch('progress');
  const submit = (v: GoalFormValues) => {
    const r = saveGoal(employeeId, v, goal?.id);
    if (!r.ok) { toast.error(r.error); return; }
    toast.success(goal ? 'Goal updated' : 'Goal added');
    onClose();
  };
  return (
    <form onSubmit={handleSubmit(submit)} noValidate className="p-5 space-y-3">
      <div>
        <label htmlFor="goal-title" className={labelCls}>Goal</label>
        <input id="goal-title" {...register('title')} aria-invalid={!!errors.title} className={inputCls} />
        <Err msg={errors.title?.message} />
      </div>
      <div className="grid grid-cols-2 gap-3">
        <div>
          <label htmlFor="goal-due" className={labelCls}>Due date</label>
          <input id="goal-due" type="date" {...register('dueDate')} aria-invalid={!!errors.dueDate} className={inputCls} />
          <Err msg={errors.dueDate?.message} />
        </div>
        <div>
          <label htmlFor="goal-status" className={labelCls}>Status</label>
          <select id="goal-status" {...register('status')} className={inputCls}>
            {(['On Track', 'At Risk', 'Done'] as const).map((s) => <option key={s} value={s}>{s}</option>)}
          </select>
        </div>
      </div>
      <div>
        <label htmlFor="goal-progress" className={labelCls}>Progress: {progress}%</label>
        <input id="goal-progress" type="range" min={0} max={100} step={5} {...register('progress', { valueAsNumber: true })} aria-valuetext={`${progress}%`} className="w-full accent-teal-primary" />
        <p className="text-[11px] text-gray-500">Setting the status to Done saves 100%.</p>
      </div>
      <Actions onCancel={onClose} label={goal ? 'Save goal' : 'Add goal'} />
    </form>
  );
};

/** Goals for one team member, visible to the manager. */
const GoalsPanel = ({ employeeId }: { employeeId: string }) => {
  const { goalsFor, deleteGoal } = useTeamActions();
  const goals = goalsFor(employeeId);
  const [editing, setEditing] = useState<Goal | 'new' | null>(null);
  const [deleting, setDeleting] = useState<Goal | null>(null);

  return (
    <section className="rounded-xl border border-gray-100 p-4">
      <div className="flex items-center justify-between mb-3">
        <h3 className="text-[13px] font-bold text-gray-900">Goals</h3>
        <Button variant="outline" onClick={() => setEditing('new')} className="text-[11px] py-1 px-2 gap-1"><Plus size={12} aria-hidden="true" /> Add goal</Button>
      </div>
      {goals.length === 0 ? (
        <div className="py-6 text-center text-gray-500">
          <Target size={24} className="mx-auto mb-2 text-gray-300" aria-hidden="true" />
          <p className="text-[12px]">No goals set yet.</p>
        </div>
      ) : (
        <ul className="space-y-3">
          {goals.map((g) => (
            <li key={g.id} className="p-3 rounded-lg border border-gray-100">
              <div className="flex items-start gap-2 mb-1.5">
                <div className="flex-1 min-w-0">
                  <p className="text-[12px] font-bold text-gray-900">{g.title}</p>
                  <p className="text-[11px] text-gray-500">Due {formatDate(g.dueDate)}</p>
                </div>
                <Badge color={statusColor[g.status]}>{g.status}</Badge>
                <button type="button" onClick={() => setEditing(g)} aria-label={`Edit goal ${g.title}`} className="p-1 rounded hover:bg-gray-100 focus:outline-none focus-visible:ring-2 focus-visible:ring-teal-primary"><Pencil size={12} /></button>
                <button type="button" onClick={() => setDeleting(g)} aria-label={`Delete goal ${g.title}`} className="p-1 rounded hover:bg-red-100 text-red-600 focus:outline-none focus-visible:ring-2 focus-visible:ring-red-500"><Trash2 size={12} /></button>
              </div>
              <div className="flex items-center gap-2"><div className="flex-1"><ProgressBar progress={g.progress} /></div><span className="text-[11px] font-semibold text-gray-700">{g.progress}%</span></div>
            </li>
          ))}
        </ul>
      )}
      <Modal isOpen={!!editing} onClose={() => setEditing(null)} title={editing === 'new' ? 'Add goal' : 'Edit goal'} maxWidth="max-w-md">
        {editing && <GoalForm key={editing === 'new' ? 'new' : editing.id} employeeId={employeeId} goal={editing === 'new' ? null : editing} onClose={() => setEditing(null)} />}
      </Modal>
      <Modal isOpen={!!deleting} onClose={() => setDeleting(null)} title="Delete goal?" maxWidth="max-w-sm">
        <div className="p-5">
          <p className="text-[13px] text-gray-700 mb-4">"{deleting?.title}" will be removed.</p>
          <div className="flex justify-end gap-2">
            <Button variant="ghost" onClick={() => setDeleting(null)} className="text-[12px]">Cancel</Button>
            <Button
              onClick={() => {
                if (!deleting) return;
                const r = deleteGoal(deleting.id);
                if (!r.ok) toast.error(r.error); else { toast.success('Goal deleted'); setDeleting(null); }
              }}
              className="text-[12px] bg-red-600 hover:bg-red-700 text-white"
            >
              Delete
            </Button>
          </div>
        </div>
      </Modal>
    </section>
  );
};

export default GoalsPanel;
