import { TaskActivity, Task } from '../../../types/task';
import { formatRelativeTime } from '@utils/date';
import {
  CircleDot,
  Send,
  MessageSquare,
  CheckSquare,
  Clock,
  Activity,
} from 'lucide-react';

const getActivityIcon = (type: TaskActivity['type']) => {
  switch (type) {
    case 'status_change':
      return { icon: CircleDot, bg: 'bg-indigo-50 text-indigo-600 border-indigo-200' };
    case 'submission':
      return { icon: Send, bg: 'bg-teal-50 text-teal-primary border-teal-200' };
    case 'comment':
      return { icon: MessageSquare, bg: 'bg-blue-50 text-blue-600 border-blue-200' };
    case 'subtask':
      return { icon: CheckSquare, bg: 'bg-emerald-50 text-emerald-600 border-emerald-200' };
    case 'time_entry':
      return { icon: Clock, bg: 'bg-amber-50 text-amber-600 border-amber-200' };
    default:
      return { icon: Activity, bg: 'bg-gray-50 text-gray-600 border-gray-200' };
  }
};

export const TaskActivityTab = ({ task }: { task: Task }) => {
  const activities = [...(task.activities || [])].sort(
    (a, b) => new Date(b.at).getTime() - new Date(a.at).getTime()
  );

  return (
    <div className="space-y-3">
      <div className="flex items-center gap-2 mb-2">
        <Activity size={14} className="text-gray-500" />
        <h4 className="text-xs font-bold text-gray-900 uppercase tracking-wide">
          Activity Stream ({activities.length})
        </h4>
      </div>

      <div className="space-y-2.5 max-h-[380px] overflow-y-auto pr-1">
        {activities.map((act) => {
          const { icon: Icon, bg } = getActivityIcon(act.type);
          return (
            <div
              key={act.id}
              className="flex items-center gap-3 p-3 bg-white rounded-xl border border-gray-100 shadow-2xs hover:border-gray-200 transition-colors"
            >
              <div className={`p-2 rounded-lg border ${bg} shrink-0`}>
                <Icon size={14} />
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-xs font-semibold text-gray-800 break-words leading-snug">
                  {act.description}
                </p>
                <p className="text-[10px] text-gray-400 mt-0.5">
                  {formatRelativeTime(act.at)}
                </p>
              </div>
            </div>
          );
        })}

        {activities.length === 0 && (
          <div className="text-center py-10 bg-gray-50/50 rounded-xl border border-dashed border-gray-200 text-gray-400">
            <Activity size={20} className="mx-auto mb-2 opacity-50" />
            <p className="text-xs font-semibold text-gray-700 mb-0.5">No activity recorded yet</p>
            <p className="text-[11px] text-gray-400">Actions taken on this task will automatically show here.</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default TaskActivityTab;

