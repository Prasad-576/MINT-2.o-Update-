import { ReactNode, useMemo } from 'react';
import Card from '../Common/Card';
import Badge from '../Common/Badge';
import { Clock, Calendar, CheckCircle, User, Briefcase } from 'lucide-react';
import { motion } from 'framer-motion';
import { useTasks } from '@hooks/useTasks';
import { formatDate, formatTime, isOverdue } from '@utils/date';
import { personName } from '@utils/people';
import { Task } from '../../types/task';

interface DeadlineProps {
  dotColor: string;
  dateStr: string;
  title: string;
  timeStr: string;
  priority: 'High' | 'Medium' | 'Low';
  assignedBy?: string;
  department?: string;
  statusIcon?: ReactNode;
}

const priorityColors = {
  High: 'red',
  Medium: 'orange',
  Low: 'green',
} as const;

const getAssignerName = (assignedById: string): string => personName(assignedById, assignedById);

const DeadlineItem = ({
  dotColor,
  dateStr,
  title,
  timeStr,
  priority,
  assignedBy,
  department,
  statusIcon,
}: DeadlineProps) => (
  <Card hoverEffect className="mb-4 last:mb-0 !p-4 !rounded-xl relative overflow-hidden group">
    <div className={`absolute left-0 top-0 bottom-0 w-1 ${dotColor}`} />

    <div className="flex justify-between items-start mb-2 pl-2">
      <div className="flex flex-col">
        <h4 className="text-[13px] font-bold text-gray-900 leading-tight group-hover:text-teal-primary transition-colors">
          {title}
        </h4>
      </div>
      <Badge color={priorityColors[priority]}>{priority}</Badge>
    </div>

    <div className="flex flex-wrap items-center gap-y-2 gap-x-4 pl-2 text-xs text-gray-500 mb-2">
      <div className="flex items-center gap-1.5">
        <Calendar size={14} className="text-gray-400" />
        <span className="font-semibold text-gray-700">{dateStr}</span>
      </div>
      <div className="flex items-center gap-1.5">
        <Clock size={14} className="text-gray-400" />
        <span>{timeStr}</span>
      </div>
      {statusIcon && (
        <div className="flex items-center gap-1.5 text-teal-primary font-medium">
          {statusIcon}
        </div>
      )}
    </div>

    {(assignedBy || department) && (
      <div className="flex flex-wrap items-center gap-x-4 pl-2 pt-2 mt-2 border-t border-gray-100 text-xs text-gray-500">
        {assignedBy && (
          <div className="flex items-center gap-1.5">
            <User size={12} className="text-gray-400" />
            <span>{assignedBy}</span>
          </div>
        )}
        {department && (
          <div className="flex items-center gap-1.5">
            <Briefcase size={12} className="text-gray-400" />
            <span>{department}</span>
          </div>
        )}
      </div>
    )}
  </Card>
);

const DeadlineList = () => {
  const { myTasks } = useTasks();

  const upcomingTasks = useMemo(() => {
    return myTasks
      .filter((t: Task) => t.status !== 'Completed' && t.status !== 'Approved')
      .sort((a, b) => new Date(a.dueAt).getTime() - new Date(b.dueAt).getTime())
      .slice(0, 3);
  }, [myTasks]);

  return (
    <motion.div
      initial="initial"
      animate="animate"
      variants={{ animate: { transition: { staggerChildren: 0.1 } } }}
    >
      <Card className="!p-4">
        <div className="flex justify-between items-center mb-4">
          <h3 className="text-sm font-semibold text-gray-900">Upcoming deadlines</h3>
          <span className="text-xs text-gray-400">{upcomingTasks.length} active</span>
        </div>

        {upcomingTasks.length > 0 ? (
          upcomingTasks.map((task) => {
            const overdue = isOverdue(task.dueAt, task.status);
            const dotColor = overdue
              ? 'bg-red-500'
              : task.priority === 'High'
                ? 'bg-red-500'
                : task.priority === 'Medium'
                  ? 'bg-orange-500'
                  : 'bg-green-500';

            return (
              <DeadlineItem
                key={task.id}
                dotColor={dotColor}
                dateStr={formatDate(task.dueAt)}
                title={task.title}
                timeStr={formatTime(task.dueAt)}
                priority={task.priority}
                assignedBy={getAssignerName(task.assignedById)}
                department={`${task.project} · ${task.department}`}
                statusIcon={
                  <span className="flex items-center gap-1 text-[11px]">
                    <CheckCircle size={13} />
                    <span>{task.status}</span>
                  </span>
                }
              />
            );
          })
        ) : (
          <div className="py-6 text-center text-xs text-gray-500">
            No upcoming deadlines found.
          </div>
        )}
      </Card>
    </motion.div>
  );
};

export default DeadlineList;
