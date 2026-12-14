import { useState, useMemo, useEffect, useRef } from 'react';
import Card from '../Common/Card';
import Badge from '../Common/Badge';
import ProgressBar from '../Common/ProgressBar';
import { Calendar, User, Briefcase, Filter } from 'lucide-react';
import { motion } from 'framer-motion';
import { useTasks } from '@hooks/useTasks';
import { formatDate, isOverdue } from '@utils/date';
import { personName } from '@utils/people';
import { Task } from '../../types/task';

const priorityColors = {
  High: 'red',
  Medium: 'orange',
  Low: 'green',
} as const;

const statusBadgeColors = {
  'Not Started': 'gray',
  'In Progress': 'indigo',
  'Waiting Review': 'amber',
  'Changes Requested': 'orange',
  'Approved': 'green',
  'Rejected': 'red',
  'Forwarded': 'amber',
  'Completed': 'green',
  'Cancelled': 'gray',
} as const;

const getAssignerName = (assignedById: string): string => personName(assignedById, assignedById);

const RecentTasks = () => {
  const [filter, setFilter] = useState('All');
  const [isFilterOpen, setIsFilterOpen] = useState(false);
  const filterRef = useRef<HTMLDivElement>(null);

  const { myTasks } = useTasks();

  const filters = ['All', 'In Progress', 'Waiting Review', 'Completed', 'Overdue'];

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setIsFilterOpen(false);
    };
    const handleClickOutside = (e: MouseEvent) => {
      if (filterRef.current && !filterRef.current.contains(e.target as Node)) {
        setIsFilterOpen(false);
      }
    };
    document.addEventListener('keydown', handleKeyDown);
    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('keydown', handleKeyDown);
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, []);

  const filteredTasks = useMemo(() => {
    return myTasks.filter((task: Task) => {
      if (filter === 'All') return true;
      if (filter === 'Overdue') {
        return isOverdue(task.dueAt, task.status);
      }
      return task.status === filter;
    });
  }, [myTasks, filter]);

  return (
    <div className="mb-10">
      <Card className="!p-0 overflow-hidden">
        {/* Header */}
        <div className="p-6 border-b border-gray-100 flex flex-wrap items-center justify-between gap-4">
          <h2 className="text-lg font-bold text-gray-900">Recent Tasks</h2>
          <div className="flex items-center gap-3">
            <div className="relative" ref={filterRef}>
              <button 
                aria-label="Filter recent tasks"
                onClick={() => setIsFilterOpen(!isFilterOpen)}
                className="flex items-center gap-2 px-3 py-1.5 text-sm font-medium text-gray-600 hover:bg-gray-50 border border-gray-200 rounded-lg transition-colors"
              >
                <Filter size={16} />
                {filter}
              </button>
              
              {isFilterOpen && (
                <div className="absolute right-0 mt-2 w-48 bg-white border border-gray-100 rounded-xl shadow-lg z-10 py-1">
                  {filters.map((f) => (
                    <button
                      key={f}
                      onClick={() => { setFilter(f); setIsFilterOpen(false); }}
                      className={`w-full text-left px-4 py-2 text-sm ${
                        filter === f
                          ? 'bg-teal-primary/5 text-teal-primary font-semibold'
                          : 'text-gray-600 hover:bg-gray-50'
                      }`}
                    >
                      {f}
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Task List */}
        {filteredTasks.length > 0 ? (
          <motion.div 
            initial="initial"
            animate="animate"
            variants={{ animate: { transition: { staggerChildren: 0.05 } } }}
            className="divide-y divide-gray-100"
          >
            {filteredTasks.slice(0, 5).map((task) => {
              const overdue = isOverdue(task.dueAt, task.status);
              return (
                <motion.div 
                  variants={{ initial: { opacity: 0, x: -10 }, animate: { opacity: 1, x: 0 } }}
                  key={task.id} 
                  className="p-6 hover:bg-gray-50/50 transition-colors group"
                >
                  <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-3">
                    <div className="flex-1">
                      <div className="flex items-center gap-3 mb-1">
                        <h3 className="font-bold text-gray-900 group-hover:text-teal-primary transition-colors text-[13px]">
                          {task.title}
                        </h3>
                      </div>
                      <div className="flex flex-wrap items-center gap-4 text-xs text-gray-500">
                        <div className="flex items-center gap-1.5">
                          <Briefcase size={14} className="text-gray-400" />
                          <span>{task.project} · {task.department}</span>
                        </div>
                        <div className="flex items-center gap-1.5">
                          <User size={14} className="text-gray-400" />
                          <span>{getAssignerName(task.assignedById)}</span>
                        </div>
                      </div>
                    </div>
                    
                    <div className="flex items-center gap-3 shrink-0">
                      {overdue ? (
                        <Badge color="red">Overdue</Badge>
                      ) : (
                        <Badge color={statusBadgeColors[task.status] || 'gray'}>
                          {task.status}
                        </Badge>
                      )}
                      <Badge color={priorityColors[task.priority]}>{task.priority}</Badge>
                    </div>
                  </div>
                  
                  <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 text-xs text-gray-500 mt-4">
                    <div className="flex items-center gap-6">
                      <div className="flex items-center gap-1.5">
                        <Calendar size={14} className="text-gray-400" />
                        <span>Assigned: <span className="font-medium text-gray-700">{formatDate(task.assignedAt)}</span></span>
                      </div>
                      <div className="flex items-center gap-1.5">
                        <Calendar size={14} className={overdue ? 'text-red-500' : 'text-gray-400'} />
                        <span>Due: <span className={`font-medium ${overdue ? 'text-red-600' : 'text-gray-700'}`}>{formatDate(task.dueAt)}</span></span>
                      </div>
                    </div>
                    
                    <div className="flex items-center gap-3 w-full md:w-48">
                      <div className="flex-1">
                        <ProgressBar progress={task.progress} />
                      </div>
                      <span className="font-semibold text-gray-700 w-8 text-right">{task.progress}%</span>
                    </div>
                  </div>
                </motion.div>
              );
            })}
          </motion.div>
        ) : (
          <div className="py-12 text-center text-xs text-gray-500">
            No tasks found matching filter &quot;{filter}&quot;.
          </div>
        )}
      </Card>
    </div>
  );
};

export default RecentTasks;
