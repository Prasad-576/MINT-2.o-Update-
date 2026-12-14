import { useId } from 'react';
import { Controller, useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { announcementFormSchema, AnnouncementFormValues, EMPTY_ANNOUNCEMENT } from '@services/announcementSchemas';
import TeamChecklist from '../TeamChecklist';
import { Err, Actions } from '../tasks/FormBits';
import { inputCls, labelCls } from '../tasks/formStyles';
import { addDays, toYmd } from '@utils/ymd';

interface Props { initial?: AnnouncementFormValues; submitLabel: string; onCancel: () => void; onSubmit: (v: AnnouncementFormValues) => boolean }

/** Title, body, pin, optional expiry and audience. Validated with the same schema the service uses. */
const AnnouncementForm = ({ initial = EMPTY_ANNOUNCEMENT, submitLabel, onCancel, onSubmit }: Props) => {
  const id = useId();
  const { register, control, watch, handleSubmit, formState: { errors } } = useForm<AnnouncementFormValues>({ resolver: zodResolver(announcementFormSchema), defaultValues: initial });
  const audience = watch('audience');

  return (
    <form noValidate onSubmit={handleSubmit((v) => { onSubmit(v); })} className="p-5 space-y-4">
      <div>
        <label htmlFor={`${id}-t`} className={labelCls}>Title</label>
        <input id={`${id}-t`} className={inputCls} aria-invalid={!!errors.title} {...register('title')} />
        <Err msg={errors.title?.message} />
      </div>
      <div>
        <label htmlFor={`${id}-c`} className={labelCls}>Message</label>
        <textarea id={`${id}-c`} rows={5} className={inputCls} aria-invalid={!!errors.content} {...register('content')} />
        <Err msg={errors.content?.message} />
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label htmlFor={`${id}-e`} className={labelCls}>Expires after (optional)</label>
          <input id={`${id}-e`} type="date" min={addDays(toYmd(new Date()), 1)} className={inputCls} aria-invalid={!!errors.expiresOn} {...register('expiresOn')} />
          <Err msg={errors.expiresOn?.message} />
        </div>
        <label className="flex items-center gap-2 text-[13px] text-gray-800 sm:mt-6">
          <input type="checkbox" className="w-4 h-4 accent-teal-600" {...register('isPinned')} />
          Pin to the top of the feed
        </label>
      </div>
      <fieldset>
        <legend className={labelCls}>Audience</legend>
        <div className="flex gap-4 text-[13px] text-gray-800">
          <label className="flex items-center gap-1.5"><input type="radio" value="team" className="accent-teal-600" {...register('audience')} /> Whole team</label>
          <label className="flex items-center gap-1.5"><input type="radio" value="people" className="accent-teal-600" {...register('audience')} /> Selected people</label>
        </div>
      </fieldset>
      {audience === 'people' && (
        <Controller
          control={control}
          name="recipientIds"
          render={({ field }) => <TeamChecklist label="Recipients" workloadWarning={false} selected={field.value} onChange={field.onChange} error={errors.recipientIds?.message} />}
        />
      )}
      <Actions onCancel={onCancel} label={submitLabel} />
    </form>
  );
};

export default AnnouncementForm;
