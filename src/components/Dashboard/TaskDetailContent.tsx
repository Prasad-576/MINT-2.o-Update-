import { useState } from 'react';
import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import Badge from '../Common/Badge';
import { Task } from '../../types/task';
import { useAppData } from '@hooks/useAppData';
import TaskOverviewTab from './TaskTabs/TaskOverviewTab';
import TaskSubtasksTab from './TaskTabs/TaskSubtasksTab';
import TaskCommentsTab from './TaskTabs/TaskCommentsTab';
import TaskTimeTab from './TaskTabs/TaskTimeTab';
import TaskActivityTab from './TaskTabs/TaskActivityTab';
import {
  FileText,
  CheckSquare,
  MessageSquare,
  Clock,
  Activity,
  ExternalLink,
} from 'lucide-react';

export type TaskDetailTab = 'Overview' | 'Subtasks' | 'Comments' | 'Time' | 'Activity';

export interface TaskDetailContentProps {
  task: Task;
  isModalView?: boolean;
  onCloseModal?: () => void;
}

export const TaskDetailContent = ({
  task,
  isModalView = false,
  onCloseModal,
}: TaskDetailContentProps) => {
  const { state } = useAppData();
  const [activeTab, setActiveTab] = useState<TaskDetailTab>('Overview');

  // Match freshest task state from store
  const currentTask = state.tasks.find((t) => t.id === task.id) || task;
  const isTimerRunning = state.runningTimer?.taskId === currentTask.id;

  const subtasksCount = currentTask.subtasks?.length || 0;
  const commentsCount = currentTask.comments?.length || 0;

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

  const tabs: { id: TaskDetailTab; label: string; icon: typeof FileText; badge?: number; indicator?: boolean }[] = [
    { id: 'Overview', label: 'Overview', icon: FileText },
    { id: 'Subtasks', label: 'Subtasks', icon: CheckSquare, badge: subtasksCount },
    { id: 'Comments', label: 'Comments', icon: MessageSquare, badge: commentsCount },
    { id: 'Time', label: 'Time', icon: Clock, indicator: isTimerRunning },
    { id: 'Activity', label: 'Activity', icon: Activity },
  ];

  return (
    <div className="flex flex-col h-full">
      {/* Header */}
      <div className="pb-4 mb-4 border-b border-gray-100">
        <div className="flex items-start justify-between gap-3 mb-2">
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 mb-1 flex-wrap">
              <Badge color={getStatusColor(currentTask.status)}>{currentTask.status}</Badge>
              <span className="text-[11px] font-bold text-gray-500 bg-gray-100 px-2 py-0.5 rounded-md">
                {currentTask.priority} Priority
              </span>
              <span className="text-[11px] font-medium text-gray-400">
                {currentTask.project} · {currentTask.department}
              </span>
            </div>
            <h1 className="text-xl font-bold text-gray-900 leading-tight">
              {currentTask.title}
            </h1>
          </div>

          {/* If in modal view, show Open full page link */}
          {isModalView && (
            <Link
              to={`/dashboard/tasks/${currentTask.id}`}
              onClick={onCloseModal}
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-teal-primary hover:text-teal-hover px-2.5 py-1 rounded-lg bg-teal-50/70 hover:bg-teal-50 border border-teal-200/60 transition-colors shrink-0"
              title="Open full page"
            >
              <ExternalLink size={13} />
              <span>Open full page</span>
            </Link>
          )}
        </div>

        {/* Tab Navigation */}
        <div className="flex items-center gap-1.5 overflow-x-auto pt-2 pb-1 no-scrollbar">
          {tabs.map((tab) => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`relative flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-lg transition-colors shrink-0 ${
                  isActive ? 'text-teal-primary' : 'text-gray-500 hover:text-gray-900 hover:bg-gray-50'
                }`}
              >
                {isActive && (
                  <motion.div
                    layoutId="activeTaskDetailTab"
                    className="absolute inset-0 bg-teal-50/80 rounded-lg border border-teal-200/80"
                    transition={{ type: 'spring', stiffness: 350, damping: 30 }}
                  />
                )}
                <span className="relative z-10 flex items-center gap-1.5">
                  <Icon size={14} />
                  <span>{tab.label}</span>
                  {tab.badge !== undefined && tab.badge > 0 && (
                    <span
                      className={`text-[10px] font-bold px-1.5 py-0.2 rounded-full ${
                        isActive ? 'bg-teal-primary text-white' : 'bg-gray-100 text-gray-600'
                      }`}
                    >
                      {tab.badge}
                    </span>
                  )}
                  {tab.indicator && (
                    <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                  )}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Tab Panels */}
      <div className="flex-1">
        {activeTab === 'Overview' && (
          <TaskOverviewTab task={currentTask} onSubmitted={onCloseModal} />
        )}
        {activeTab === 'Subtasks' && <TaskSubtasksTab task={currentTask} />}
        {activeTab === 'Comments' && <TaskCommentsTab task={currentTask} />}
        {activeTab === 'Time' && <TaskTimeTab task={currentTask} />}
        {activeTab === 'Activity' && <TaskActivityTab task={currentTask} />}
      </div>
    </div>
  );
};

export default TaskDetailContent;

