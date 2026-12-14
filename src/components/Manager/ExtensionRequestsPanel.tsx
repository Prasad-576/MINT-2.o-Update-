import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import toast from 'react-hot-toast';
import { CalendarClock, Check, X, ArrowRight } from 'lucide-react';
import Card from '@components/Common/Card';
import Button from '@components/Common/Button';
import Modal from '@components/Common/Modal';
import Avatar from '@components/Common/Avatar';
import { Err, Actions } from './tasks/FormBits';
import { inputCls, labelCls } from './tasks/formStyles';
import { useTaskActions } from '@hooks/useTaskActions';
import { useTeam } from '@hooks/useTeam';
import { useAppData } from '@hooks/useAppData';
import { declineExtensionSchema, DeclineExtensionFormValues } from '@services/taskSchemas';
import { formatDate, formatRelativeTime } from '@utils/date';
import { ExtensionRequest } from '../../types/taskManagement';

const DeclineForm = ({ request, onClose }: { request: ExtensionRequest; onClose: () => void }) => {
  const { declineExtension } = useTaskActions();
  const { register, handleSubmit, formState: { errors } } = useForm<DeclineExtensionFormValues>({
    resolver: zodResolver(declineExtensionSchema),
    defaultValues: { comment: '' },
  });
  const submit = (v: DeclineExtensionFormValues) => {
    const r = declineExtension(request.id, v.comment);
    if (!r.ok) { toast.error(r.error); return; }
    toast.success('Extension declined. The employee has been notified.');
    onClose();
  };
  return (
    <form onSubmit={handleSubmit(submit)} className="p-5 space-y-3" noValidate>
      <div>
        <label htmlFor="decline-comment" className={labelCls}>Comment for the employee</label>
        <textarea id="decline-comment" {...register('comment')} aria-invalid={!!errors.comment} className={`${inputCls} min-h-[80px]`} />
        <Err msg={errors.comment?.message} />
      </div>
      <Actions onCancel={onClose} label="Decline request" danger />
    </form>
  );
};

/** Pending deadline extension requests from the team. Used on the tasks page and in approvals (M4). */
const ExtensionRequestsPanel = () => {
  const { pendingExtensions, approveExtension } = useTaskActions();
  const { getEmployeeById } = useTeam();
  const { state } = useAppData();
  const [declining, setDeclining] = useState<ExtensionRequest | null>(null);

  const approve = (req: ExtensionRequest) => {
    const r = approveExtension(req.id);
    if (!r.ok) toast.error(r.error);
    else toast.success('Extension approved. The new deadline is saved.');
  };

  return (
    <Card className="!p-4">
      <div className="flex items-center gap-2 mb-3">
        <CalendarClock size={16} className="text-teal-primary" aria-hidden="true" />
        <h2 className="text-[14px] font-bold text-gray-900">Extension requests</h2>
        <span className="ml-auto text-[11px] font-semibold px-2 py-0.5 rounded-full bg-amber-100 text-amber-800">{pendingExtensions.length} pending</span>
      </div>
      {pendingExtensions.length === 0 ? (
        <p className="text-[12px] text-gray-500 py-3 text-center">No pending extension requests.</p>
      ) : (
        <ul className="space-y-2">
          {pendingExtensions.map((req) => {
            const emp = getEmployeeById(req.employeeId);
            const task = state.tasks.find((t) => t.id === req.taskId);
            return (
              <li key={req.id} className="p-3 rounded-lg border border-gray-200 bg-gray-50/40">
                <div className="flex flex-wrap items-start gap-2.5">
                  <Avatar initials={emp?.avatarInitials ?? '?'} size="sm" className="bg-teal-primary/10 text-teal-hover font-bold" />
                  <div className="min-w-0 flex-1">
                    <p className="text-[12px] font-bold text-gray-900">{emp?.name ?? 'Team member'} · <span className="font-semibold text-gray-700">{task?.title ?? 'Task'}</span></p>
                    <p className="text-[11px] text-gray-600 flex items-center gap-1 mt-0.5">
                      {task ? formatDate(task.dueAt) : '—'} <ArrowRight size={11} aria-label="to" /> <strong>{formatDate(req.requestedDueAt)}</strong>
                      <span className="text-gray-400">· asked {formatRelativeTime(req.createdAt)}</span>
                    </p>
                    <p className="text-[11px] text-gray-600 italic mt-1">"{req.reason}"</p>
                  </div>
                  <div className="flex gap-1.5">
                    <Button onClick={() => approve(req)} className="text-[11px] py-1 px-2.5 gap-1"><Check size={12} aria-hidden="true" /> Approve</Button>
                    <Button variant="outline" onClick={() => setDeclining(req)} className="text-[11px] py-1 px-2.5 gap-1 text-red-700 border-red-200 hover:bg-red-50"><X size={12} aria-hidden="true" /> Decline</Button>
                  </div>
                </div>
              </li>
            );
          })}
        </ul>
      )}
      <Modal isOpen={!!declining} onClose={() => setDeclining(null)} title="Decline extension" maxWidth="max-w-md">
        {declining && <DeclineForm key={declining.id} request={declining} onClose={() => setDeclining(null)} />}
      </Modal>
    </Card>
  );
};

export default ExtensionRequestsPanel;
