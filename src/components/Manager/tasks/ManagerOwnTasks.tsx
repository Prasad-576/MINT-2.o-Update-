import { useMemo } from 'react';
import toast from 'react-hot-toast';
import { CheckCircle2, Eye, Inbox } from 'lucide-react';
import Badge from '@components/Common/Badge';
import Button from '@components/Common/Button';
import { useAppData } from '@hooks/useAppData';
import { useAuth } from '@hooks/useAuth';
import { useTaskActions } from '@hooks/useTaskActions';
import { formatDate, isOverdue } from '@utils/date';
import { personName } from '@utils/people';
import { priorityColor, taskStatusColor } from '@utils/reviewStatus';
import { Task, TaskStatus } from '../../../types/task';

const OWN_STATUSES: TaskStatus[] = ['Not Started', 'In Progress', 'Completed'];

/** Tasks assigned to the manager (e.g. by the founder): status, progress and Mark complete. */
const ManagerOwnTasks = ({ onOpen }: { onOpen: (task: Task) => void }) => {
  const { state } = useAppData();
  const { user } = useAuth();
  const { updateOwnTask } = useTaskActions();

  const tasks = useMemo(
    () => state.tasks.filter((t) => user?.employeeId && t.assigneeId === user.employeeId).sort((a, b) => a.dueAt.localeCompare(b.dueAt)),
    [state.tasks, user?.employeeId]
  );

  const change = (task: Task, change: { status?: TaskStatus; progress?: number }, message?: string) => {
    const r = updateOwnTask(task.id, change);
    if (!r.ok) toast.error(r.error);
    else if (message) toast.success(message);
  };

  if (tasks.length === 0) {
    return (
      <div className="py-12 text-center text-gray-500">
        <Inbox size={28} className="mx-auto mb-2 text-gray-300" aria-hidden="true" />
        <p className="text-[13px] font-semibold">No tasks assigned to you</p>
        <p className="text-[11px] text-gray-400 mt-1">Tasks the founder assigns to you appear here.</p>
      </div>
    );
  }

  return (
    <ul className="divide-y divide-gray-100">
      {tasks.map((t) => {
        const done = t.status === 'Completed' || t.status === 'Approved';
        const editable = OWN_STATUSES.includes(t.status) && !done;
        const overdue = isOverdue(t.dueAt, t.status);
        return (
          <li key={t.id} className="py-3 flex flex-col md:flex-row md:items-center gap-3">
            <div className="flex-1 min-w-0">
              <p className="text-[13px] font-bold text-gray-900">{t.title}</p>
              <p className="text-[11px] text-gray-500">
                {t.project} · from {personName(t.assignedById)} ·{' '}
                <span className={overdue ? 'text-red-600 font-semibold' : ''}>due {formatDate(t.dueAt)}{overdue ? ' (overdue)' : ''}</span>
              </p>
              <div className="flex gap-1.5 mt-1">
                <Badge color={priorityColor(t.priority)}>{t.priority}</Badge>
                {!editable && <Badge color={taskStatusColor(t.status)}>{t.status}</Badge>}
              </div>
            </div>

            {editable && (
              <select
                value={t.status}
                onChange={(e) => change(t, { status: e.target.value as TaskStatus }, `Status set to ${e.target.value}`)}
                aria-label={`Status of ${t.title}`}
                className="px-2.5 py-1.5 text-[12px] rounded-lg border border-gray-200 bg-white focus:outline-none focus:ring-2 focus:ring-teal-primary"
              >
                {OWN_STATUSES.map((s) => <option key={s} value={s}>{s}</option>)}
              </select>
            )}

            <div className="flex items-center gap-2 w-full md:w-48">
              <input
                type="range"
                min={0}
                max={100}
                step={5}
                value={t.progress}
                disabled={!editable}
                onChange={(e) => change(t, { progress: Number(e.target.value) })}
                aria-label={`Progress of ${t.title}`}
                aria-valuetext={`${t.progress}%`}
                className="flex-1 accent-teal-primary disabled:opacity-50"
              />
              <span className="text-[11px] font-semibold text-gray-700 w-9 text-right">{t.progress}%</span>
            </div>

            <div className="flex gap-1.5">
              <Button variant="outline" onClick={() => onOpen(t)} className="text-[11px] py-1 px-2 gap-1"><Eye size={12} aria-hidden="true" /> Details</Button>
              {editable && (
                <Button onClick={() => change(t, { status: 'Completed' }, 'Marked complete')} className="text-[11px] py-1 px-2 gap-1 bg-green-600 hover:bg-green-700 text-white">
                  <CheckCircle2 size={12} aria-hidden="true" /> Mark complete
                </Button>
              )}
            </div>
          </li>
        );
      })}
    </ul>
  );
};

export default ManagerOwnTasks;
