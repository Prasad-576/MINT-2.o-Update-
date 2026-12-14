import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { ZodType } from 'zod';
import { Err, Actions } from '../tasks/FormBits';
import { inputCls, labelCls } from '../tasks/formStyles';

interface Props {
  schema: ZodType<{ comment: string }>;
  label: string;
  submitLabel: string;
  danger?: boolean;
  onSubmit: (comment: string) => boolean;
  onCancel: () => void;
}

/** One comment field plus actions; the schema decides whether the comment is optional. */
const CommentDecisionForm = ({ schema, label, submitLabel, danger, onSubmit, onCancel }: Props) => {
  const { register, handleSubmit, formState: { errors } } = useForm<{ comment: string }>({ resolver: zodResolver(schema), defaultValues: { comment: '' } });
  return (
    <form onSubmit={handleSubmit((v) => { onSubmit(v.comment); })} noValidate className="p-5 space-y-3">
      <div>
        <label htmlFor="decision-comment" className={labelCls}>{label}</label>
        <textarea id="decision-comment" {...register('comment')} aria-invalid={!!errors.comment} className={`${inputCls} min-h-[80px]`} />
        <Err msg={errors.comment?.message} />
      </div>
      <Actions onCancel={onCancel} label={submitLabel} danger={danger} />
    </form>
  );
};

export default CommentDecisionForm;
