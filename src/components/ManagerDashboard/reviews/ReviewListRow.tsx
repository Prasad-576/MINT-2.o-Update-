import Avatar from '@components/Common/Avatar';
import Badge from '@components/Common/Badge';
import WaitingTimeBadge from './WaitingTimeBadge';
import { ReviewRow } from '@hooks/useReviewFilters';
import { formatDate } from '@utils/date';
import { priorityColor, submissionStatusColor } from '@utils/reviewStatus';

interface ReviewListRowProps {
  row: ReviewRow;
  selected: boolean;
  onSelect: () => void;
  bulkMode: boolean;
  checked: boolean;
  onToggleCheck: () => void;
}

const ReviewListRow = ({ row, selected, onSelect, bulkMode, checked, onToggleCheck }: ReviewListRowProps) => {
  const { submission, task, employee } = row;
  const isLow = task?.priority === 'Low';
  const title = task?.title ?? 'Submitted task';

  return (
    <li
      className={`flex items-start gap-2.5 px-3 py-2.5 border-b border-gray-100 last:border-b-0 transition-colors ${
        selected ? 'bg-teal-primary/5' : 'hover:bg-gray-50'
      }`}
    >
      {bulkMode && (
        <input
          type="checkbox"
          checked={checked}
          disabled={!isLow}
          onChange={onToggleCheck}
          aria-label={isLow ? `Select ${title}` : `${title} is not Low priority and cannot be bulk approved`}
          title={isLow ? undefined : 'Only Low-priority items can be bulk approved'}
          className="mt-1.5 h-3.5 w-3.5 accent-teal-primary disabled:opacity-40 focus-visible:ring-2 focus-visible:ring-teal-primary"
        />
      )}
      <button
        type="button"
        onClick={onSelect}
        aria-current={selected ? 'true' : undefined}
        className="flex-1 min-w-0 text-left flex items-start gap-2.5 rounded-md focus:outline-none focus-visible:ring-2 focus-visible:ring-teal-primary"
      >
        <Avatar
          initials={employee?.avatarInitials ?? '?'}
          size="sm"
          className="bg-indigo-100 text-indigo-700 font-bold shrink-0"
        />
        <div className="min-w-0 flex-1">
          <div className="flex items-center justify-between gap-2">
            <p className="text-[13px] font-bold text-gray-900 truncate">{title}</p>
            <span className="text-[10px] text-gray-400 shrink-0">{formatDate(submission.submittedAt)}</span>
          </div>
          <p className="text-[11px] text-gray-500 truncate">
            {employee?.name ?? 'Team member'} · {task?.project ?? 'General'}
          </p>
          <div className="flex flex-wrap items-center gap-1.5 mt-1.5">
            <Badge color={priorityColor(task?.priority, true)}>{task?.priority ?? 'Medium'}</Badge>
            {submission.status === 'Waiting Review' ? (
              <WaitingTimeBadge submittedAt={submission.submittedAt} />
            ) : (
              <Badge color={submissionStatusColor(submission.status)}>{submission.status}</Badge>
            )}
            {submission.previousVersions.length > 0 && <Badge color="indigo">Resubmitted</Badge>}
          </div>
        </div>
      </button>
    </li>
  );
};

export default ReviewListRow;
