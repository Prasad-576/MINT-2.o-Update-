import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import toast from 'react-hot-toast';
import { AlertTriangle } from 'lucide-react';
import Modal from '@components/Common/Modal';
import Button from '@components/Common/Button';
import { inputCls, labelCls } from './formStyles';
import { Err, Actions } from './FormBits';
import { useTaskActions } from '@hooks/useTaskActions';
import {
  deadlineChangeSchema,
  cancelTaskSchema,
  combineDateTime,
  toDateTimeInputs,
  DeadlineChangeFormValues,
  CancelTaskFormValues,
} from '@services/taskSchemas';
import { formatDate, formatTime } from '@utils/date';
import { Task } from '../../../types/task';

interface ModalProps {
  task: Task | null;
  onClose: () => void;
}

/** Shared by the manager's Extend modal and the employee's extension request form. */
export const DeadlineChangeFields = ({ task, onSubmit, submitLabel, onCancel }: {
  task: Task;
  onSubmit: (newDueAt: string, reason: string) => boolean;
  submitLabel: string;
  onCancel: () => void;
}) => {
  const { time } = toDateTimeInputs(task.dueAt);
  const { register, handleSubmit, formState: { errors } } = useForm<DeadlineChangeFormValues>({
    resolver: zodResolver(deadlineChangeSchema(task.dueAt)),
    defaultValues: { newDate: '', newTime: time || '17:00', reason: '' },
  });
  const submit = (v: DeadlineChangeFormValues) => {
    onSubmit(combineDateTime(v.newDate, v.newTime).toISOString(), v.reason);
  };
  const id = `deadline-${task.id}`;
  return (
    <form onSubmit={handleSubmit(submit)} className="space-y-3" noValidate>
      <p className="text-[12px] text-gray-600">Current deadline: <strong>{formatDate(task.dueAt)} at {formatTime(task.dueAt)}</strong></p>
      <div className="grid grid-cols-2 gap-3">
        <div><label htmlFor={`${id}-date`} className={labelCls}>New date</label><input id={`${id}-date`} type="date" min={toDateTimeInputs(task.dueAt).date} {...register('newDate')} aria-invalid={!!errors.newDate} className={inputCls} /><Err msg={errors.newDate?.message} /></div>
        <div><label htmlFor={`${id}-time`} className={labelCls}>Time</label><input id={`${id}-time`} type="time" {...register('newTime')} className={inputCls} /><Err msg={errors.newTime?.message} /></div>
      </div>
      <div><label htmlFor={`${id}-reason`} className={labelCls}>Reason</label><textarea id={`${id}-reason`} {...register('reason')} aria-invalid={!!errors.reason} className={`${inputCls} min-h-[70px]`} /><Err msg={errors.reason?.message} /></div>
      <Actions onCancel={onCancel} label={submitLabel} />
    </form>
  );
};

export const ExtendDeadlineModal = ({ task, onClose }: ModalProps) => {
  const { extendDeadline } = useTaskActions();
  return (
    <Modal isOpen={!!task} onClose={onClose} title="Extend deadline" maxWidth="max-w-md">
      {task && (
        <div className="p-5">
          <DeadlineChangeFields
            key={task.id}
            task={task}
            submitLabel="Extend deadline"
            onCancel={onClose}
            onSubmit={(newDueAt, reason) => {
              const r = extendDeadline(task.id, newDueAt, reason);
              if (!r.ok) { toast.error(r.error); return false; }
              toast.success('Deadline extended. The employee has been notified.');
              onClose();
              return true;
            }}
          />
        </div>
      )}
    </Modal>
  );
};

const CancelForm = ({ task, onClose }: { task: Task; onClose: () => void }) => {
  const { cancelTask } = useTaskActions();
  const [pendingReason, setPendingReason] = useState<string | null>(null);
  const { register, handleSubmit, formState: { errors } } = useForm<CancelTaskFormValues>({
    resolver: zodResolver(cancelTaskSchema),
    defaultValues: { reason: '' },
  });

  if (pendingReason !== null) {
    const confirm = () => {
      const r = cancelTask(task.id, pendingReason);
      if (!r.ok) { toast.error(r.error); return; }
      toast.success('Task cancelled. The employee has been notified.');
      onClose();
    };
    return (
      <div className="p-5 space-y-4">
        <div className="flex gap-3 p-3 rounded-lg bg-red-50 border border-red-200">
          <AlertTriangle size={18} className="text-red-600 shrink-0 mt-0.5" aria-hidden="true" />
          <div>
            <p className="text-[13px] font-bold text-red-800">Cancel "{task.title}"?</p>
            <p className="text-[12px] text-red-700 mt-1">The task becomes read-only for everyone. Reason: "{pendingReason}"</p>
          </div>
        </div>
        <div className="flex justify-end gap-2 pt-3 border-t border-gray-100">
          <Button variant="ghost" onClick={() => setPendingReason(null)} className="text-[12px]">Back</Button>
          <Button onClick={confirm} className="text-[12px] bg-red-600 hover:bg-red-700 text-white" autoFocus>Yes, cancel task</Button>
        </div>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit((v) => setPendingReason(v.reason.trim()))} className="p-5 space-y-3" noValidate>
      <div><label htmlFor="cancel-reason" className={labelCls}>Reason for cancelling</label><textarea id="cancel-reason" {...register('reason')} aria-invalid={!!errors.reason} className={`${inputCls} min-h-[80px]`} /><Err msg={errors.reason?.message} /></div>
      <Actions onCancel={onClose} label="Continue" danger />
    </form>
  );
};

export const CancelTaskModal = ({ task, onClose }: ModalProps) => (
  <Modal isOpen={!!task} onClose={onClose} title="Cancel task" maxWidth="max-w-md">
    {task && <CancelForm key={task.id} task={task} onClose={onClose} />}
  </Modal>
);
