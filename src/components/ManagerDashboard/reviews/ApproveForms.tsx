import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Star } from 'lucide-react';
import toast from 'react-hot-toast';
import Button from '@components/Common/Button';
import FeedbackTextarea from './FeedbackTextarea';
import { appendSnippet } from '@utils/text';
import { useReviewActions } from '@hooks/useReviewActions';
import { approveSchema, forwardSchema, ApproveFormValues, ForwardFormValues } from '@services/reviewSchemas';
import { SubmissionRating } from '../../../types/submission';

export interface ReviewFormProps {
  submissionId: string;
  onDone: () => void;
  onCancel: () => void;
}

const RATINGS: SubmissionRating[] = [1, 2, 3, 4, 5];

export const FormActions = ({ onCancel, submitLabel, submitClass }: { onCancel: () => void; submitLabel: string; submitClass: string }) => (
  <div className="flex justify-end gap-2 pt-3 border-t border-gray-100">
    <Button type="button" variant="ghost" onClick={onCancel} className="text-[12px]">Cancel</Button>
    <Button type="submit" className={`text-[12px] text-white ${submitClass}`}>{submitLabel}</Button>
  </div>
);

export const ApproveForm = ({ submissionId, onDone, onCancel }: ReviewFormProps) => {
  const { approve } = useReviewActions();
  const { register, handleSubmit, setValue, getValues, watch, formState: { errors } } = useForm<ApproveFormValues>({
    resolver: zodResolver(approveSchema),
    defaultValues: { note: '', ratingNote: '' },
  });
  const rating = watch('rating');

  const onSubmit = (values: ApproveFormValues) => {
    const result = approve({
      submissionId,
      note: values.note,
      rating: values.rating as SubmissionRating | undefined,
      ratingNote: values.ratingNote,
    });
    if (!result.ok) { toast.error(result.error); return; }
    toast.success(values.rating ? `Approved with a ${values.rating}-star rating` : 'Submission approved');
    onDone();
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="p-5 space-y-4" noValidate>
      <FeedbackTextarea
        id="approve-note"
        label="Note to employee"
        placeholder="What went well?"
        error={errors.note?.message}
        registration={register('note')}
        onUseSnippet={(t) => setValue('note', appendSnippet(getValues('note'), t), { shouldValidate: true })}
      />

      <div>
        <p id="rating-label" className="text-[12px] font-bold text-gray-900 mb-1">
          Rating <span className="text-gray-400 font-normal">(optional)</span>
        </p>
        <div role="radiogroup" aria-labelledby="rating-label" className="flex items-center gap-1">
          {RATINGS.map((n) => {
            const filled = rating !== undefined && n <= rating;
            return (
              <button
                key={n}
                type="button"
                role="radio"
                aria-checked={rating === n}
                aria-label={`${n} ${n === 1 ? 'star' : 'stars'}`}
                // Clicking the current rating again clears it.
                onClick={() => setValue('rating', rating === n ? undefined : n)}
                className="p-0.5 rounded focus:outline-none focus-visible:ring-2 focus-visible:ring-teal-primary"
              >
                <Star size={20} className={filled ? 'fill-amber-400 text-amber-400' : 'text-gray-300'} />
              </button>
            );
          })}
          <span className="ml-2 text-[11px] text-gray-500">{rating ? `${rating} of 5` : 'Not rated'}</span>
        </div>
        {rating !== undefined && (
          <div className="mt-2">
            <label htmlFor="rating-note" className="block text-[11px] font-semibold text-gray-700 mb-1">Short rating note (optional)</label>
            <input
              id="rating-note"
              {...register('ratingNote')}
              aria-invalid={Boolean(errors.ratingNote)}
              className="w-full px-3 py-1.5 rounded-lg border border-gray-200 text-[12px] focus:outline-none focus:ring-2 focus:ring-teal-primary"
              placeholder="e.g. Clean execution, ahead of schedule"
            />
            {errors.ratingNote && <p className="text-[11px] text-red-600 mt-1">{errors.ratingNote.message}</p>}
          </div>
        )}
      </div>

      <FormActions onCancel={onCancel} submitLabel="Approve" submitClass="bg-green-600 hover:bg-green-700" />
    </form>
  );
};

export const ForwardForm = ({ submissionId, onDone, onCancel }: ReviewFormProps) => {
  const { approveAndForward } = useReviewActions();
  const { register, handleSubmit, setValue, getValues, formState: { errors } } = useForm<ForwardFormValues>({
    resolver: zodResolver(forwardSchema),
    defaultValues: { note: '' },
  });

  const onSubmit = (values: ForwardFormValues) => {
    const result = approveAndForward({ submissionId, note: values.note });
    if (!result.ok) { toast.error(result.error); return; }
    toast.success('Approved and forwarded to the founder');
    onDone();
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="p-5 space-y-4" noValidate>
      <p className="text-[12px] text-gray-600">
        The submission is approved and sent to the founder for final sign-off. The employee is notified.
      </p>
      <FeedbackTextarea
        id="forward-note"
        label="Note for the founder"
        required
        placeholder="Why does this need founder sign-off?"
        error={errors.note?.message}
        registration={register('note')}
        onUseSnippet={(t) => setValue('note', appendSnippet(getValues('note'), t), { shouldValidate: true })}
      />
      <FormActions onCancel={onCancel} submitLabel="Approve and forward" submitClass="bg-purple-600 hover:bg-purple-700" />
    </form>
  );
};
