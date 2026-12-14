import Card from '../Common/Card';
import Badge from '../Common/Badge';
import ProgressBar from '../Common/ProgressBar';
import Button from '../Common/Button';
import { Calendar, AlertTriangle, Clock, AlertCircle } from 'lucide-react';
import { Task, Priority } from '../../types/task';
import { formatDate, relativeDue, isOverdue, isDueSoon } from '@utils/date';
import { personName } from '@utils/people';

export interface TaskData {
  id?: string;
  title: string;
  department: string;
  priority: 'High' | 'Medium' | 'Low';
  progress: number;
  taskDate?: string;
  dueDate: string;
  dueAt?: string;
  assignedBy: string;
  status: string;
  borderColor: string;
}

const priorityColors = {
  High: 'text-red-600',
  Medium: 'text-amber-600',
  Low: 'text-green-600',
} as const;

export const taskToCardData = (task: Task, assignerName?: string): TaskData => {
  const borderColors: Record<Priority, string> = {
    High: 'border-l-red-500',
    Medium: 'border-l-amber-500',
    Low: 'border-l-green-500',
  };

  const resolvedAssigner = assignerName || personName(task.assignedById, task.assignedById);

  return {
    id: task.id,
    title: task.title,
    department: `${task.project} · ${task.department}`,
    priority: task.priority,
    progress: task.progress,
    taskDate: formatDate(task.assignedAt),
    dueDate: relativeDue(task.dueAt),
    dueAt: task.dueAt,
    assignedBy: resolvedAssigner,
    status: task.status,
    borderColor: borderColors[task.priority] || 'border-l-gray-300',
  };
};

const TaskCard = ({
  task,
  onContinue,
  hideProgress = false,
  className = '',
}: {
  task: TaskData;
  onContinue?: () => void;
  hideProgress?: boolean;
  className?: string;
}) => {
  const getStatusColor = (
    status: string
  ): 'green' | 'indigo' | 'amber' | 'orange' | 'gray' => {
    switch (status) {
      case 'Completed':
      case 'Approved':
        return 'green';
      case 'In Progress':
        return 'indigo';
      case 'Pending Approval':
      case 'Waiting Review':
        return 'amber';
      case 'Changes Requested':
        return 'orange';
      default:
        return 'gray';
    }
  };

  const overdue = task.dueAt ? isOverdue(task.dueAt, task.status) : false;
  const dueSoon = !overdue && (task.dueAt ? isDueSoon(task.dueAt, task.status) : false);
  const changesRequested = task.status === 'Changes Requested';

  return (
    <Card
      hoverEffect
      className={`relative overflow-hidden !p-4 border-l-4 ${task.borderColor} flex flex-col h-full bg-white ${className}`}
    >
      <div className="flex justify-between items-start mb-1 gap-2">
        <h3 className="text-[13px] font-semibold text-gray-900 leading-tight line-clamp-2">
          {task.title}
        </h3>
        <span className={`text-[11px] font-bold ${priorityColors[task.priority]}`}>
          {task.priority}
        </span>
      </div>
      <p className="text-[10px] font-medium text-gray-400 mb-3">{task.department}</p>

      {!hideProgress && (
        <div className="flex items-center justify-between mb-3">
          <div className="flex-1 mr-3">
            <ProgressBar progress={task.progress} height="h-1" />
          </div>
          <span className="text-[11px] font-semibold text-gray-700">{task.progress}%</span>
        </div>
      )}

      <div className="flex flex-col gap-1 mb-4">
        <div className="flex items-center gap-1.5 text-[11px] text-gray-500">
          <Calendar size={12} />
          <span>Due {task.dueDate}</span>
        </div>
        <div className="text-[11px] text-gray-500">
          By <span className="font-medium text-gray-700">{task.assignedBy}</span>
        </div>

        {(overdue || dueSoon || changesRequested) && (
          <div className="flex flex-wrap items-center gap-1.5 mt-2">
            {overdue && (
              <span className="inline-flex items-center gap-1 text-[10px] font-semibold text-red-700 bg-red-50 border border-red-200 px-1.5 py-0.5 rounded">
                <AlertTriangle size={11} aria-hidden="true" />
                <span>Overdue</span>
              </span>
            )}
            {dueSoon && (
              <span className="inline-flex items-center gap-1 text-[10px] font-semibold text-amber-700 bg-amber-50 border border-amber-200 px-1.5 py-0.5 rounded">
                <Clock size={11} aria-hidden="true" />
                <span>Due soon</span>
              </span>
            )}
            {changesRequested && (
              <span className="inline-flex items-center gap-1 text-[10px] font-semibold text-orange-700 bg-orange-50 border border-orange-200 px-1.5 py-0.5 rounded">
                <AlertCircle size={11} aria-hidden="true" />
                <span>Changes requested</span>
              </span>
            )}
          </div>
        )}
      </div>

      <div className="flex items-center justify-between mt-auto pt-1">
        <Badge color={getStatusColor(task.status)}>{task.status}</Badge>
        <Button
          onClick={onContinue}
          variant="outline"
          className="px-3 py-1 text-[11px] rounded-md shadow-sm border-gray-200 font-semibold hover:bg-gray-50 transition-colors text-teal-primary border-teal-primary/20"
        >
          Continue
        </Button>
      </div>
    </Card>
  );
};

export default TaskCard;
