import { useState } from 'react';
import toast from 'react-hot-toast';
import { CalendarClock, ChevronDown } from 'lucide-react';
import { DeadlineChangeFields } from '@components/Manager/tasks/ExtendCancelModals';
import { useTaskActions } from '@hooks/useTaskActions';
import { useAppData } from '@hooks/useAppData';
import { formatDate } from '@utils/date';
import { Task } from '../../types/task';

/** Employee form to ask the manager for a later deadline. */
const RequestExtension = ({ task }: { task: Task }) => {
  const { requestExtension } = useTaskActions();
  const { state } = useAppData();
  const [open, setOpen] = useState(false);

  const latest = state.extensionRequests
    .filter((r) => r.taskId === task.id)
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt))[0];

  if (latest?.status === 'Pending') {
    return (
      <p className="flex items-center gap-1.5 text-[12px] text-amber-800 bg-amber-50 border border-amber-200 rounded-lg p-2.5">
        <CalendarClock size={14} aria-hidden="true" /> Extension to {formatDate(latest.requestedDueAt)} requested. Waiting for your manager.
      </p>
    );
  }

  return (
    <div className="border border-gray-200 rounded-xl">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        className="w-full flex items-center justify-between px-3 py-2.5 text-[12px] font-semibold text-gray-800 rounded-xl focus:outline-none focus-visible:ring-2 focus-visible:ring-teal-primary"
      >
        <span className="flex items-center gap-1.5"><CalendarClock size={14} className="text-teal-primary" aria-hidden="true" /> Request extension</span>
        <ChevronDown size={14} className={`transition-transform ${open ? 'rotate-180' : ''}`} aria-hidden="true" />
      </button>
      {latest?.status === 'Declined' && !open && (
        <p className="px-3 pb-2.5 text-[11px] text-red-700">Last request declined{latest.comment ? `: ${latest.comment}` : '.'}</p>
      )}
      {open && (
        <div className="px-3 pb-3">
          <DeadlineChangeFields
            task={task}
            submitLabel="Send request"
            onCancel={() => setOpen(false)}
            onSubmit={(newDueAt, reason) => {
              const r = requestExtension(task.id, newDueAt, reason);
              if (!r.ok) { toast.error(r.error); return false; }
              toast.success('Extension requested. Your manager has been notified.');
              setOpen(false);
              return true;
            }}
          />
        </div>
      )}
    </div>
  );
};

export default RequestExtension;
