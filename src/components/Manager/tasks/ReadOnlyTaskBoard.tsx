import Badge from '@components/Common/Badge';
import ProgressBar from '@components/Common/ProgressBar';
import { COLUMNS, getColumnForTask } from '@components/Dashboard/boardUtils';
import { Task } from '../../../types/task';
import { Employee } from '../../../types/people';
import { formatDate, isOverdue } from '@utils/date';
import { priorityColor, taskStatusColor } from '@utils/reviewStatus';

interface Props {
  tasks: Task[];
  employees: Employee[];
  onOpen: (task: Task) => void;
}

/** Four columns like the employee board, without drag and drop. Cancelled tasks are left out. */
const ReadOnlyTaskBoard = ({ tasks, employees, onOpen }: Props) => {
  const visible = tasks.filter((t) => t.status !== 'Cancelled');
  return (
    <div className="flex gap-4 overflow-x-auto pb-2">
      {COLUMNS.map((col) => {
        const colTasks = visible.filter((t) => getColumnForTask(t) === col.id);
        const Icon = col.icon;
        return (
          <section key={col.id} aria-label={col.title} className="flex flex-col flex-1 min-w-[240px]">
            <div className="flex items-center gap-2 px-2 py-1.5 mb-2">
              <Icon size={14} className="text-gray-500" aria-hidden="true" />
              <h3 className="text-[13px] font-bold text-gray-800">{col.title}</h3>
              <span className={`text-[11px] font-bold px-2 py-0.5 rounded-full ${col.badgeBg}`}>{colTasks.length}</span>
            </div>
            <div className="flex-1 flex flex-col gap-2.5 p-2.5 rounded-xl bg-gray-50/70 border border-gray-200/70 min-h-[300px]">
              {colTasks.length === 0 ? (
                <p className="text-[11px] text-gray-400 text-center py-8">{col.emptyText}</p>
              ) : (
                colTasks.map((t) => {
                  const overdue = isOverdue(t.dueAt, t.status);
                  return (
                    <button
                      key={t.id}
                      type="button"
                      onClick={() => onOpen(t)}
                      className="text-left bg-white rounded-lg border border-gray-200 p-2.5 hover:shadow-sm focus:outline-none focus-visible:ring-2 focus-visible:ring-teal-primary"
                    >
                      <p className="text-[12px] font-bold text-gray-900 mb-1">{t.title}</p>
                      <p className="text-[10px] text-gray-500 mb-1.5">{employees.find((e) => e.id === t.assigneeId)?.name ?? 'Unknown'}</p>
                      <div className="flex flex-wrap gap-1 mb-1.5">
                        <Badge color={priorityColor(t.priority)}>{t.priority}</Badge>
                        <Badge color={taskStatusColor(t.status)}>{t.status}</Badge>
                      </div>
                      <ProgressBar progress={t.progress} />
                      <p className={`text-[10px] mt-1.5 ${overdue ? 'text-red-600 font-semibold' : 'text-gray-500'}`}>
                        Due {formatDate(t.dueAt)}{overdue ? ' · Overdue' : ''}
                      </p>
                    </button>
                  );
                })
              )}
            </div>
          </section>
        );
      })}
    </div>
  );
};

export default ReadOnlyTaskBoard;
