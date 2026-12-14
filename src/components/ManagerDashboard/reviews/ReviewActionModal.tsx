import Modal from '@components/Common/Modal';
import { ApproveForm, ForwardForm } from './ApproveForms';
import { RequestChangesForm, RejectForm } from './ChangesRejectForms';
import { ReviewActionKind } from '../../../types/review';

const TITLES: Record<ReviewActionKind, string> = {
  approve: 'Approve submission',
  forward: 'Approve and forward to founder',
  changes: 'Request changes',
  reject: 'Reject submission',
};

interface ReviewActionModalProps {
  kind: ReviewActionKind | null;
  submissionId: string;
  taskTitle?: string;
  currentDueAt?: string;
  /** Prefills the Request changes comment, e.g. with feedback drafted by the assistant. */
  initialComment?: string;
  onClose: () => void;
  /** Called after the action succeeds, with the submission that was reviewed. */
  onDone: (submissionId: string) => void;
}

/** One modal for all four review actions; each form validates with zod. */
const ReviewActionModal = ({ kind, submissionId, taskTitle, currentDueAt, initialComment, onClose, onDone }: ReviewActionModalProps) => {
  const done = () => {
    onClose();
    onDone(submissionId);
  };
  const common = { submissionId, onDone: done, onCancel: onClose };

  return (
    <Modal isOpen={kind !== null} onClose={onClose} title={kind ? TITLES[kind] : undefined} maxWidth="max-w-lg">
      {taskTitle && (
        <p className="px-5 pt-4 text-[12px] text-gray-500">
          Task: <span className="font-semibold text-gray-800">{taskTitle}</span>
        </p>
      )}
      {/* key remounts the form so fields reset between submissions. */}
      {kind === 'approve' && <ApproveForm key={submissionId} {...common} />}
      {kind === 'forward' && <ForwardForm key={submissionId} {...common} />}
      {kind === 'changes' && <RequestChangesForm key={`${submissionId}-${initialComment ?? ''}`} {...common} currentDueAt={currentDueAt} initialComment={initialComment} />}
      {kind === 'reject' && <RejectForm key={submissionId} {...common} />}
    </Modal>
  );
};

export default ReviewActionModal;
