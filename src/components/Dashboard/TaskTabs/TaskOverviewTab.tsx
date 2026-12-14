import ProgressBar from '../../Common/ProgressBar';
import StatusTimeline from '../StatusTimeline';
import TaskSubmissionForm from '../TaskSubmissionForm';
import { Task } from '../../../types/task';
import { useAppData } from '@hooks/useAppData';
import { formatDate } from '@utils/date';
import { personName } from '@utils/people';
import {
  User,
  Calendar,
  Clock,
  AlertTriangle,
  CheckCircle2,
  Lock,
} from 'lucide-react';

export interface TaskOverviewTabProps {
  task: Task;
  onSubmitted?: () => void;
}

export const TaskOverviewTab = ({ task, onSubmitted }: TaskOverviewTabProps) => {
  const { state, updateTaskProgress } = useAppData();

  const matchedSubmission = state.submissions.find((s) => s.taskId === task.id);
  const isApproved = task.status === 'Completed' || task.status === 'Approved';
  const isChangesRequested = task.status === 'Changes Requested';

  const hasSubtasks = Boolean(task.subtasks && task.subtasks.length > 0);
  const doneSubtasks = task.subtasks?.filter((s) => s.done).length || 0;
  const totalSubtasks = task.subtasks?.length || 0;

  return (
    <div className="space-y-5">
      {/* Description */}
      <div>
        <h4 className="text-[11px] font-bold text-gray-500 uppercase tracking-wide mb-1.5">Description</h4>
        <p className="text-xs text-gray-700 leading-relaxed bg-gray-50/70 p-3 rounded-xl border border-gray-100">
          {task.description || 'No description provided.'}
        </p>
      </div>

      {/* Progress Section */}
      <div className="bg-gray-50/80 p-3.5 rounded-xl border border-gray-100">
        <div className="flex items-center justify-between mb-2">
          <div className="flex items-center gap-2">
            <span className="text-xs font-bold text-gray-900">Task Progress</span>
            {hasSubtasks ? (
              <span className="inline-flex items-center gap-1 text-[10px] font-semibold text-teal-primary bg-teal-50 px-2 py-0.5 rounded-full border border-teal-200">
                <Lock size={10} /> Auto-calculated ({doneSubtasks}/{totalSubtasks} subtasks)
              </span>
            ) : (
              <span className="text-[10px] font-medium text-gray-400">Manual control</span>
            )}
          </div>
          <span className="text-xs font-bold text-teal-primary">{task.progress}%</span>
        </div>

        <ProgressBar progress={task.progress} height="h-2" />

        {!hasSubtasks && !isApproved && (
          <div className="mt-3 flex items-center gap-3">
            <input
              type="range"
              min="0"
              max="100"
              step="5"
              value={task.progress}
              onChange={(e) => updateTaskProgress(task.id, Number(e.target.value))}
              className="flex-1 accent-teal-primary h-1.5 bg-gray-200 rounded-lg cursor-pointer"
            />
            <span className="text-[11px] font-medium text-gray-500">Slide to adjust</span>
          </div>
        )}
      </div>

      {/* Metadata Row */}
      <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-[11px] text-gray-500 bg-gray-50 p-2.5 rounded-lg border border-gray-100">
        <div className="flex items-center gap-1.5">
          <User size={13} className="text-gray-400" />
          <span>Assigned by <span className="font-semibold text-gray-700">{personName(task.assignedById, task.assignedById)}</span></span>
        </div>
        <span>•</span>
        <div className="flex items-center gap-1.5">
          <Calendar size={13} className="text-gray-400" />
          <span>Assigned <span className="font-semibold text-gray-700">{formatDate(task.assignedAt)}</span></span>
        </div>
        <span>•</span>
        <div className="flex items-center gap-1.5">
          <Clock size={13} className="text-gray-400" />
          <span>Deadline <span className="font-semibold text-gray-700">{formatDate(task.dueAt)}</span></span>
        </div>
      </div>

      {/* Manager Feedback Banner on Changes Requested */}
      {isChangesRequested && (
        <div className="p-3.5 bg-orange-50 border border-orange-200 rounded-xl flex items-start gap-3">
          <AlertTriangle className="text-orange-600 shrink-0 mt-0.5" size={18} />
          <div className="text-xs">
            <h4 className="font-bold text-orange-900 mb-0.5">Manager Feedback (Changes Requested)</h4>
            <p className="text-orange-800 leading-relaxed">
              {matchedSubmission?.reviewerComment || 'Please review requirements and resubmit.'}
            </p>
          </div>
        </div>
      )}

      {/* Approved Banner */}
      {isApproved && (
        <div className="p-3.5 bg-green-50 border border-green-200 rounded-xl flex items-center gap-3 text-xs text-green-800">
          <CheckCircle2 className="text-green-600 shrink-0" size={18} />
          <div>
            <span className="font-bold">Task Approved &amp; Completed.</span> This deliverable is now finalized.
          </div>
        </div>
      )}

      {/* Status Timeline */}
      <div className="border-t border-gray-100 pt-4">
        <h4 className="text-xs font-bold text-gray-900 mb-2 uppercase tracking-wide">Status Timeline</h4>
        <StatusTimeline
          history={matchedSubmission?.history || []}
          fallbackDate={formatDate(task.assignedAt)}
        />
      </div>

      {/* Deliverable Submission Form */}
      <div className="border-t border-gray-100 pt-4">
        <TaskSubmissionForm task={task} onSubmitted={onSubmitted} />
      </div>
    </div>
  );
};

export default TaskOverviewTab;
