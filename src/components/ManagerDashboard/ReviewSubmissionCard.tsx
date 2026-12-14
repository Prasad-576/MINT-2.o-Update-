import { useEffect, useRef, useState } from 'react';
import toast from 'react-hot-toast';
import { CheckCircle2, AlertCircle, Star } from 'lucide-react';
import Card from '../Common/Card';
import Avatar from '../Common/Avatar';
import Badge from '../Common/Badge';
import Button from '../Common/Button';
import TaskCommentsThread from '../Dashboard/TaskCommentsThread';
import StatusTimeline from '../Dashboard/StatusTimeline';
import SubmissionDetails from './reviews/SubmissionDetails';
import WaitingTimeBadge from './reviews/WaitingTimeBadge';
import ReviewActionModal from './reviews/ReviewActionModal';
import { Submission } from '../../types/submission';
import { ReviewActionKind } from '../../types/review';
import { useAppData } from '@hooks/useAppData';
import { useAuth } from '@hooks/useAuth';
import { useTeam } from '@hooks/useTeam';
import { formatDate, formatTime } from '@utils/date';
import { priorityColor, submissionStatusColor } from '@utils/reviewStatus';
import {
  clearPendingFeedback,
  FEEDBACK_DRAFT_EVENT,
  peekPendingFeedback,
  PendingFeedback,
} from '@services/feedbackDraftStore';

interface ReviewSubmissionCardProps {
  submission: Submission;
  /** Called after a review action succeeds, with the reviewed submission id. */
  onAction?: (submissionId: string) => void;
}

/** Full review view of one submission. Used on the dashboard and in the review center. */
const ReviewSubmissionCard = ({ submission, onAction }: ReviewSubmissionCardProps) => {
  const { state, addComment } = useAppData();
  const { user } = useAuth();
  const { getEmployeeById } = useTeam();
  // Feedback drafted by the assistant opens Request changes with the comment filled in.
  const [draft, setDraft] = useState<string | null>(() =>
    submission.status === 'Waiting Review' ? peekPendingFeedback(submission.id) : null
  );
  const [action, setAction] = useState<ReviewActionKind | null>(() => (draft ? 'changes' : null));
  const actionsRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (draft) clearPendingFeedback();
  }, [draft]);

  useEffect(() => {
    const onDraft = (e: Event) => {
      const detail = (e as CustomEvent<PendingFeedback>).detail;
      if (detail.submissionId !== submission.id || submission.status !== 'Waiting Review') return;
      setDraft(detail.text);
      setAction('changes');
    };
    window.addEventListener(FEEDBACK_DRAFT_EVENT, onDraft);
    return () => window.removeEventListener(FEEDBACK_DRAFT_EVENT, onDraft);
  }, [submission.id, submission.status]);

  const task = state.tasks.find((t) => t.id === submission.taskId);
  const employee = getEmployeeById(submission.employeeId);
  const isWaiting = submission.status === 'Waiting Review';
  const onTime = task?.dueAt ? new Date(submission.submittedAt) <= new Date(task.dueAt) : null;

  return (
    <Card className="!p-5 border-gray-200 shadow-sm mb-0 bg-white overflow-hidden">
      {/* Header Row: Employee & Task Context */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-3 mb-4 border-b border-gray-100 pb-3">
        <div className="flex items-center gap-2.5">
          <Avatar initials={employee?.avatarInitials ?? '?'} size="md" className="bg-indigo-100 text-indigo-700 text-sm font-bold" />
          <div>
            <h3 className="text-[14px] font-bold text-gray-900 leading-tight">{employee?.name ?? 'Team member'}</h3>
            <p className="text-[12px] font-medium text-gray-500">{employee?.role ?? 'Employee'}</p>
          </div>
        </div>
        <div className="md:text-right">
          <h4 className="text-[13px] font-bold text-gray-900 leading-tight mb-0.5">{task?.title ?? 'Submitted task'}</h4>
          <p className="text-[11px] font-semibold text-gray-500 mb-0.5">
            {task ? `${task.project} · ${task.department}` : 'General project'}
          </p>
          <p className="text-[10px] text-gray-400">
            Submitted {formatDate(submission.submittedAt)} at {formatTime(submission.submittedAt)}
          </p>
        </div>
      </div>

      {/* Status Row */}
      <div className="flex flex-wrap items-center gap-2 mb-4">
        <Badge color={priorityColor(task?.priority)}>Priority: {task?.priority ?? 'Medium'}</Badge>
        <Badge color={submissionStatusColor(submission.status)}>{submission.status}</Badge>
        {isWaiting && <WaitingTimeBadge submittedAt={submission.submittedAt} />}
        {task?.dueAt && (
          <span className="text-[11px] font-semibold text-gray-500">Deadline: {formatDate(task.dueAt)}</span>
        )}
        {onTime !== null && (
          <span className={`inline-flex items-center gap-1 text-[11px] font-semibold ${onTime ? 'text-green-700' : 'text-red-700'}`}>
            {onTime ? <CheckCircle2 size={12} aria-hidden="true" /> : <AlertCircle size={12} aria-hidden="true" />}
            {onTime ? 'Submitted on time' : 'Submitted late'}
          </span>
        )}
      </div>

      {/* Review outcome, once decided */}
      {!isWaiting && (submission.reviewerComment || submission.rating) && (
        <div className="mb-4 p-3 rounded-lg bg-gray-50 border border-gray-100 text-[12px] text-gray-700">
          {submission.rating && (
            <p className="flex items-center gap-1 font-semibold text-gray-900 mb-1">
              <Star size={13} className="fill-amber-400 text-amber-400" aria-hidden="true" />
              Rated {submission.rating} of 5{submission.ratingNote ? `: ${submission.ratingNote}` : ''}
            </p>
          )}
          {submission.reviewerComment && <p>Reviewer note: {submission.reviewerComment}</p>}
        </div>
      )}

      <SubmissionDetails submission={submission} />

      {/* History */}
      <div className="mb-4 border-t border-gray-100 pt-4">
        <h5 className="text-[10px] font-bold text-gray-900 mb-2 uppercase tracking-wide">History</h5>
        <StatusTimeline history={submission.history} />
      </div>

      {/* Shared Task Discussion Comments Thread */}
      {task && (
        <div className="mb-4 border-t border-gray-100 pt-4 bg-gray-50/50 p-3.5 rounded-xl border border-gray-200/70">
          <TaskCommentsThread
            comments={task.comments || []}
            onAddComment={(body) => {
              addComment(task.id, user?.employeeId ?? user?.id ?? '', body);
              toast.success('Reply sent to employee');
            }}
            title="Task Discussion Thread"
          />
        </div>
      )}

      {/* Action Buttons: each opens a modal backed by reviewService */}
      {isWaiting && (
        <div ref={actionsRef} className="flex flex-wrap items-center gap-2 pt-2 border-t border-gray-100">
          <Button onClick={() => setAction('approve')} className="bg-green-600 hover:bg-green-700 text-white shadow-sm shadow-green-600/20 py-1.5 px-4 text-[12px]">
            Approve
          </Button>
          <Button data-review-action="changes" onClick={() => setAction('changes')} className="bg-orange-500 hover:bg-orange-600 text-white shadow-sm shadow-orange-500/20 py-1.5 px-4 text-[12px]">
            Request Changes
          </Button>
          <Button onClick={() => setAction('forward')} className="bg-purple-600 hover:bg-purple-700 text-white shadow-sm shadow-purple-600/20 py-1.5 px-4 text-[12px]">
            Approve & Forward to Founder
          </Button>
          <Button onClick={() => setAction('reject')} className="sm:ml-auto bg-red-50 hover:bg-red-100 text-red-600 border border-red-200 py-1.5 px-4 shadow-sm text-[12px]">
            Reject Task
          </Button>
        </div>
      )}

      <ReviewActionModal
        kind={action}
        submissionId={submission.id}
        taskTitle={task?.title}
        currentDueAt={task?.dueAt}
        initialComment={action === 'changes' ? draft ?? undefined : undefined}
        onClose={() => {
          // A modal the assistant opened has no button to return to, so focus Request Changes.
          if (draft) requestAnimationFrame(() => actionsRef.current?.querySelector<HTMLElement>('[data-review-action=changes]')?.focus());
          setAction(null);
          setDraft(null);
        }}
        onDone={(id) => onAction?.(id)}
      />
    </Card>
  );
};

export default ReviewSubmissionCard;
