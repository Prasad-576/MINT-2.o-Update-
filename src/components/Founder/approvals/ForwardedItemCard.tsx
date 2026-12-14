import { useState } from 'react';
import { Check, CornerUpLeft, ExternalLink, Paperclip, Quote } from 'lucide-react';
import Badge from '@components/Common/Badge';
import Avatar from '@components/Common/Avatar';
import { Submission } from '../../../types/submission';
import { Task } from '../../../types/task';
import { findPerson } from '@utils/people';
import { formatDate, formatRelativeTime } from '@utils/date';
import { priorityColor } from '@utils/reviewStatus';
import { forwardNoteOf, SEND_BACK_MIN_LENGTH } from '@services/founderApprovalService';

interface Props {
  submission: Submission;
  task?: Task;
  onApprove: () => void;
  onSendBack: (comment: string) => boolean;
}

/** One forwarded item: who did it, the manager's note, the work and attachments, and the two actions. */
const ForwardedItemCard = ({ submission, task, onApprove, onSendBack }: Props) => {
  const [sendingBack, setSendingBack] = useState(false);
  const [comment, setComment] = useState('');
  const employee = findPerson(submission.employeeId);
  const manager = submission.reviewerId ? findPerson(submission.reviewerId) : undefined;
  const note = forwardNoteOf(submission);
  const tooShort = comment.trim().length < SEND_BACK_MIN_LENGTH;
  const fieldId = `send-back-${submission.id}`;

  return (
    <article className="bg-white rounded-xl border border-gray-200/80 p-5 shadow-xs" aria-labelledby={`fwd-title-${submission.id}`}>
      <header className="flex flex-wrap items-start justify-between gap-3 mb-3">
        <div className="flex items-center gap-3 min-w-0">
          <Avatar initials={employee?.initials ?? '?'} size="md" />
          <div className="min-w-0">
            <h3 id={`fwd-title-${submission.id}`} className="text-sm font-bold text-gray-900 truncate">{task?.title ?? 'Task'}</h3>
            <p className="text-[12px] text-gray-500">
              {employee?.name ?? 'Employee'} · {employee?.role}
              {task?.project ? ` · ${task.project}` : ''}
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          {task && <Badge color={priorityColor(task.priority)}>{task.priority} priority</Badge>}
          <Badge color="purple">Forwarded {formatRelativeTime(submission.forwardedAt ?? submission.reviewedAt ?? submission.submittedAt)}</Badge>
        </div>
      </header>

      <div className="rounded-lg bg-purple-50/60 border border-purple-100 p-3 mb-3">
        <p className="text-[11px] font-bold text-purple-800 uppercase tracking-wide mb-1 flex items-center gap-1">
          <Quote size={11} aria-hidden="true" /> Note from {manager?.name ?? 'the manager'}
        </p>
        <p className="text-[13px] text-gray-800">{note || 'No note was added.'}</p>
      </div>

      <div className="space-y-2 mb-4 text-[13px]">
        <div>
          <p className="text-[11px] font-semibold text-gray-500">Work completed · submitted {formatDate(submission.submittedAt)}</p>
          <p className="text-gray-800 whitespace-pre-line">{submission.workCompleted}</p>
        </div>
        {submission.links.length > 0 && (
          <ul className="flex flex-wrap gap-2" aria-label="Links">
            {submission.links.map((l) => (
              <li key={l}>
                <a href={l} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 text-[12px] text-teal-primary hover:underline focus:outline-none focus-visible:ring-2 focus-visible:ring-teal-primary rounded">
                  <ExternalLink size={12} aria-hidden="true" /> {l.replace(/^https?:\/\//, '')}
                </a>
              </li>
            ))}
          </ul>
        )}
        <div>
          <p className="text-[11px] font-semibold text-gray-500 flex items-center gap-1"><Paperclip size={11} aria-hidden="true" /> Attachments</p>
          {submission.attachments.length === 0 ? (
            <p className="text-[12px] text-gray-400">None</p>
          ) : (
            <ul className="flex flex-wrap gap-2 mt-1">
              {submission.attachments.map((a, i) => (
                <li key={`${a.name}-${i}`} className="text-[12px] px-2 py-1 rounded-md bg-gray-50 border border-gray-200 text-gray-700">
                  {a.name} <span className="text-gray-400">· {a.size}</span>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>

      {sendingBack ? (
        <div className="rounded-lg border border-orange-200 bg-orange-50/50 p-3 space-y-2">
          <label htmlFor={fieldId} className="block text-[12px] font-semibold text-gray-800">
            What needs to change? (required, at least {SEND_BACK_MIN_LENGTH} characters)
          </label>
          <textarea
            id={fieldId}
            rows={3}
            value={comment}
            onChange={(e) => setComment(e.target.value)}
            aria-describedby={`${fieldId}-count`}
            autoFocus
            className="w-full text-[13px] rounded-lg border border-gray-300 p-2.5 bg-white focus:outline-none focus:ring-2 focus:ring-teal-primary"
          />
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span id={`${fieldId}-count`} className={`text-[11px] ${tooShort ? 'text-gray-500' : 'text-green-700'}`}>
              {comment.trim().length} / {SEND_BACK_MIN_LENGTH} characters minimum
            </span>
            <div className="flex gap-2">
              <button type="button" onClick={() => { setSendingBack(false); setComment(''); }} className="px-3 py-1.5 rounded-md text-[12px] font-medium text-gray-600 hover:bg-white focus:outline-none focus-visible:ring-2 focus-visible:ring-teal-primary">
                Cancel
              </button>
              <button
                type="button"
                disabled={tooShort}
                onClick={() => { if (onSendBack(comment)) { setSendingBack(false); setComment(''); } }}
                className="px-3 py-1.5 rounded-md text-[12px] font-semibold bg-orange-600 text-white hover:bg-orange-700 disabled:opacity-50 disabled:cursor-not-allowed focus:outline-none focus-visible:ring-2 focus-visible:ring-orange-600 focus-visible:ring-offset-2"
              >
                Send back
              </button>
            </div>
          </div>
        </div>
      ) : (
        <div className="flex flex-wrap justify-end gap-2 pt-3 border-t border-gray-100">
          <button type="button" onClick={() => setSendingBack(true)} className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md text-[12px] font-semibold bg-white border border-orange-200 text-orange-700 hover:bg-orange-50 focus:outline-none focus-visible:ring-2 focus-visible:ring-orange-600">
            <CornerUpLeft size={13} aria-hidden="true" /> Send back
          </button>
          <button type="button" onClick={onApprove} className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md text-[12px] font-semibold bg-teal-primary text-white hover:bg-teal-hover focus:outline-none focus-visible:ring-2 focus-visible:ring-teal-primary focus-visible:ring-offset-2">
            <Check size={13} aria-hidden="true" /> Approve
          </button>
        </div>
      )}
    </article>
  );
};

export default ForwardedItemCard;
