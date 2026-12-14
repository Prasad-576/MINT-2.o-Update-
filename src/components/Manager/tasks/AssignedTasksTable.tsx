import { Eye, Pencil, UserRoundCog, CalendarPlus, Ban, AlertCircle, Users, Repeat } from 'lucide-react';
import Avatar from '@components/Common/Avatar';
import Badge from '@components/Common/Badge';
import ProgressBar from '@components/Common/ProgressBar';
import { Task } from '../../../types/task';
import { Employee } from '../../../types/people';
import { formatDate, isOverdue } from '@utils/date';
import { priorityColor, taskStatusColor } from '@utils/reviewStatus';
import { isTaskLocked } from '@services/taskService';

export type TaskRowAction = 'view' | 'edit' | 'reassign' | 'extend' | 'cancel';

interface Props {
  tasks: Task[];
  employees: Employee[];
  onAction: (action: TaskRowAction, task: Task) => void;
}

const iconBtn =
  'p-1.5 rounded-md text-gray-500 hover:text-gray-900 hover:bg-gray-100 disabled:opacity-30 disabled:cursor-not-allowed disabled:hover:bg-transparent focus:outline-none focus-visible:ring-2 focus-visible:ring-teal-primary';

const AssignedTasksTable = ({ tasks, employees, onAction }: Props) => (
  <div className="overflow-x-auto">
    <table className="w-full min-w-[900px] text-left border-collapse">
      <thead>
        <tr className="border-b border-gray-100 text-[11px] font-bold text-gray-500 uppercase tracking-wider">
          <th className="py-2 pr-3">Task</th>
          <th className="py-2 pr-3">Assignee</th>
          <th className="py-2 pr-3">Project</th>
          <th className="py-2 pr-3">Priority</th>
          <th className="py-2 pr-3">Status</th>
          <th className="py-2 pr-3 w-[120px]">Progress</th>
          <th className="py-2 pr-3">Deadline</th>
          <th className="py-2 text-right">Actions</th>
        </tr>
      </thead>
      <tbody className="divide-y divide-gray-100">
        {tasks.map((t) => {
          const emp = employees.find((e) => e.id === t.assigneeId);
          const locked = isTaskLocked(t);
          const overdue = isOverdue(t.dueAt, t.status);
          const cancelled = t.status === 'Cancelled';
          const reassignable = !locked && t.status !== 'Waiting Review';
          return (
            <tr key={t.id} className={cancelled ? 'bg-gray-50 text-gray-400' : 'hover:bg-gray-50/50'}>
              <td className="py-2.5 pr-3">
                <p className={`text-[13px] font-bold ${cancelled ? 'line-through text-gray-400' : 'text-gray-900'}`}>{t.title}</p>
                <div className="flex flex-wrap gap-1 mt-0.5">
                  {t.editedAt && <span className="text-[10px] font-semibold text-indigo-700 bg-indigo-50 px-1.5 rounded">Edited</span>}
                  {t.groupId && <span className="inline-flex items-center gap-0.5 text-[10px] font-semibold text-gray-600 bg-gray-100 px-1.5 rounded"><Users size={9} aria-hidden="true" />Group</span>}
                  {t.recurrence && t.recurrence !== 'none' && (
                    <span className="inline-flex items-center gap-0.5 text-[10px] font-semibold text-teal-700 bg-teal-50 px-1.5 rounded"><Repeat size={9} aria-hidden="true" />{t.recurrence === 'weekly' ? 'Weekly' : 'Monthly'}</span>
                  )}
                </div>
              </td>
              <td className="py-2.5 pr-3">
                <div className="flex items-center gap-2">
                  <Avatar initials={emp?.avatarInitials ?? '?'} size="sm" className="bg-teal-primary/10 text-teal-hover font-bold" />
                  <span className="text-[12px] font-semibold text-gray-800">{emp?.name ?? 'Unknown'}</span>
                </div>
              </td>
              <td className="py-2.5 pr-3 text-[12px] text-gray-600">{t.project}</td>
              <td className="py-2.5 pr-3"><Badge color={priorityColor(t.priority, true)}>{t.priority}</Badge></td>
              <td className="py-2.5 pr-3"><Badge color={taskStatusColor(t.status)}>{t.status}</Badge></td>
              <td className="py-2.5 pr-3">
                <div className="flex items-center gap-2">
                  <div className="flex-1"><ProgressBar progress={t.progress} /></div>
                  <span className="text-[11px] font-semibold text-gray-600 w-8 text-right">{t.progress}%</span>
                </div>
              </td>
              <td className="py-2.5 pr-3 text-[12px] whitespace-nowrap">
                <span className={overdue ? 'inline-flex items-center gap-1 font-semibold text-red-600' : 'text-gray-600'}>
                  {overdue && <AlertCircle size={12} aria-hidden="true" />}
                  {formatDate(t.dueAt)}{overdue ? ' · Overdue' : ''}
                </span>
              </td>
              <td className="py-2.5 text-right whitespace-nowrap">
                <button type="button" className={iconBtn} aria-label={`View ${t.title}`} onClick={() => onAction('view', t)}><Eye size={15} /></button>
                <button type="button" className={iconBtn} aria-label={`Edit ${t.title}`} disabled={locked} onClick={() => onAction('edit', t)}><Pencil size={15} /></button>
                <button type="button" className={iconBtn} aria-label={`Reassign ${t.title}`} disabled={!reassignable} onClick={() => onAction('reassign', t)}><UserRoundCog size={15} /></button>
                <button type="button" className={iconBtn} aria-label={`Extend deadline of ${t.title}`} disabled={locked} onClick={() => onAction('extend', t)}><CalendarPlus size={15} /></button>
                <button type="button" className={`${iconBtn} hover:text-red-600`} aria-label={`Cancel ${t.title}`} disabled={locked} onClick={() => onAction('cancel', t)}><Ban size={15} /></button>
              </td>
            </tr>
          );
        })}
      </tbody>
    </table>
  </div>
);

export default AssignedTasksTable;
