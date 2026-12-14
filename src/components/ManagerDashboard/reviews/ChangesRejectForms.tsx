import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { AlertTriangle } from 'lucide-react';
import toast from 'react-hot-toast';
import Button from '@components/Common/Button';
import FeedbackTextarea from './FeedbackTextarea';
import { appendSnippet } from '@utils/text';
import { FormActions, ReviewFormProps } from './ApproveForms';
import { useReviewActions } from '@hooks/useReviewActions';
import {
  requestChangesSchema,
  rejectSchema,
  RequestChangesFormValues,
  RejectFormValues,
} from '@services/reviewSchemas';
import { REQUEST_CHANGES_MIN_LENGTH } from '@constants/review';
import { formatDate } from '@utils/date';

/** yyyy-mm-dd from the date input, keeping the time of day of the current deadline. */
const toDueIso = (date: string, currentDueAt?: string): string => {
  const next = new Date(`${date}T17:00:00`);
  if (currentDueAt) {
    const current = new Date(currentDueAt);
    if (!Number.isNaN(current.getTime())) next.setHours(current.getHours(), current.getMinutes(), 0, 0);
  }
  return next.toISOString();
};

const todayInputValue = (): string => {
  const d = new Date();
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
};

export const RequestChangesForm = ({
  submissionId,
  currentDueAt,
  initialComment,
  onDone,
  onCancel,
}: ReviewFormProps & { currentDueAt?: string; initialComment?: string }) => {
  const { requestChanges } = useReviewActions();
  const { register, handleSubmit, setValue, getValues, formState: { errors } } = useForm<RequestChangesFormValues>({
    resolver: zodResolver(requestChangesSchema),
    defaultValues: { comment: initialComment ?? '', newDueDate: '' },
  });

  const onSubmit = (values: RequestChangesFormValues) => {
    const result = requestChanges({
      submissionId,
      comment: values.comment,
      newDueAt: values.newDueDate ? toDueIso(values.newDueDate, currentDueAt) : undefined,
    });
    if (!result.ok) { toast.error(result.error); return; }
    toast.success('Changes requested. The employee has been notified.');
    onDone();
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="p-5 space-y-4" noValidate>
      <FeedbackTextarea
        id="changes-comment"
        label="What needs to change?"
        required
        hint={`At least ${REQUEST_CHANGES_MIN_LENGTH} characters. The employee sees this on their task.`}
        placeholder="Be specific about what to fix and why."
        error={errors.comment?.message}
        registration={register('comment')}
        onUseSnippet={(t) => setValue('comment', appendSnippet(getValues('comment'), t), { shouldValidate: true })}
      />
      <div>
        <label htmlFor="changes-due" className="block text-[12px] font-bold text-gray-900 mb-1">
          New deadline <span className="text-gray-400 font-normal">(optional)</span>
        </label>
        <input
          id="changes-due"
          type="date"
          min={todayInputValue()}
          {...register('newDueDate')}
          aria-invalid={Boolean(errors.newDueDate)}
          aria-describedby="changes-due-hint"
          className="px-3 py-1.5 rounded-lg border border-gray-200 text-[12px] focus:outline-none focus:ring-2 focus:ring-teal-primary"
        />
        {errors.newDueDate ? (
          <p className="text-[11px] text-red-600 mt-1">{errors.newDueDate.message}</p>
        ) : (
          <p id="changes-due-hint" className="text-[11px] text-gray-400 mt-1">
            {currentDueAt ? `Current deadline: ${formatDate(currentDueAt)}.` : 'No deadline set.'} Leave empty to keep it.
          </p>
        )}
      </div>
      <FormActions onCancel={onCancel} submitLabel="Request changes" submitClass="bg-orange-500 hover:bg-orange-600" />
    </form>
  );
};

export const RejectForm = ({ submissionId, onDone, onCancel }: ReviewFormProps) => {
  const { reject } = useReviewActions();
  const [pendingReason, setPendingReason] = useState<string | null>(null);
  const { register, handleSubmit, setValue, getValues, formState: { errors } } = useForm<RejectFormValues>({
    resolver: zodResolver(rejectSchema),
    defaultValues: { reason: '' },
  });

  const confirmReject = () => {
    if (pendingReason === null) return;
    const result = reject({ submissionId, reason: pendingReason });
    if (!result.ok) { toast.error(result.error); return; }
    toast.success('Submission rejected');
    onDone();
  };

  // Second step: explicit confirmation before a rejection is recorded.
  if (pendingReason !== null) {
    return (
      <div className="p-5 space-y-4">
        <div className="flex gap-3 p-3 rounded-lg bg-red-50 border border-red-200">
          <AlertTriangle size={18} className="text-red-600 shrink-0 mt-0.5" aria-hidden="true" />
          <div>
            <p className="text-[13px] font-bold text-red-800">Reject this submission?</p>
            <p className="text-[12px] text-red-700 mt-1">The task is marked Rejected and the employee is notified with your reason:</p>
            <p className="text-[12px] text-gray-800 italic mt-2 bg-white p-2 rounded border border-red-100">"{pendingReason}"</p>
          </div>
        </div>
        <div className="flex justify-end gap-2 pt-3 border-t border-gray-100">
          <Button type="button" variant="ghost" onClick={() => setPendingReason(null)} className="text-[12px]">Back</Button>
          <Button type="button" onClick={confirmReject} className="text-[12px] text-white bg-red-600 hover:bg-red-700" autoFocus>
            Yes, reject
          </Button>
        </div>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit((v) => setPendingReason(v.reason.trim()))} className="p-5 space-y-4" noValidate>
      <FeedbackTextarea
        id="reject-reason"
        label="Reason for rejection"
        required
        placeholder="Explain why this cannot be accepted."
        error={errors.reason?.message}
        registration={register('reason')}
        onUseSnippet={(t) => setValue('reason', appendSnippet(getValues('reason'), t), { shouldValidate: true })}
      />
      <FormActions onCancel={onCancel} submitLabel="Continue" submitClass="bg-red-600 hover:bg-red-700" />
    </form>
  );
};
