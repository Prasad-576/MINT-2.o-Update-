import { useId } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Info } from 'lucide-react';
import { documentFormSchema, DocumentFormValues, EMPTY_DOCUMENT } from '@services/documentSchemas';
import { DOCUMENT_FOLDERS } from '../../../types/document';
import { Err, Actions } from '../tasks/FormBits';
import { inputCls, labelCls } from '../tasks/formStyles';

interface Props { initial?: DocumentFormValues; submitLabel: string; onCancel: () => void; onSubmit: (v: DocumentFormValues) => void }

/** Document metadata: a link or a text note. No file contents are stored. */
const DocumentForm = ({ initial = EMPTY_DOCUMENT, submitLabel, onCancel, onSubmit }: Props) => {
  const id = useId();
  const { register, watch, handleSubmit, formState: { errors } } = useForm<DocumentFormValues>({ resolver: zodResolver(documentFormSchema), defaultValues: initial });
  const kind = watch('kind');

  return (
    <form noValidate onSubmit={handleSubmit(onSubmit)} className="p-5 space-y-4">
      <p className="flex items-start gap-2 text-[11px] text-amber-800 bg-amber-50 border border-amber-200 rounded-lg p-2.5">
        <Info size={14} className="shrink-0 mt-px" aria-hidden="true" />
        Real file upload needs the backend. For now, add a link to the file (e.g. a shared drive) or a short text note.
      </p>
      <div className="grid grid-cols-1 sm:grid-cols-[1fr_160px] gap-4">
        <div>
          <label htmlFor={`${id}-t`} className={labelCls}>Title</label>
          <input id={`${id}-t`} className={inputCls} aria-invalid={!!errors.title} {...register('title')} />
          <Err msg={errors.title?.message} />
        </div>
        <div>
          <label htmlFor={`${id}-f`} className={labelCls}>Folder</label>
          <select id={`${id}-f`} className={inputCls} {...register('folder')}>
            {DOCUMENT_FOLDERS.map((f) => <option key={f} value={f}>{f}</option>)}
          </select>
        </div>
      </div>
      <div>
        <label htmlFor={`${id}-d`} className={labelCls}>Description (optional)</label>
        <textarea id={`${id}-d`} rows={2} className={inputCls} aria-invalid={!!errors.description} {...register('description')} />
        <Err msg={errors.description?.message} />
      </div>
      <div>
        <label htmlFor={`${id}-g`} className={labelCls}>Tags (comma separated)</label>
        <input id={`${id}-g`} className={inputCls} placeholder="brand, q4" aria-invalid={!!errors.tags} {...register('tags')} />
        <Err msg={errors.tags?.message} />
      </div>
      <fieldset>
        <legend className={labelCls}>Content</legend>
        <div className="flex gap-4 text-[13px] text-gray-800 mb-2">
          <label className="flex items-center gap-1.5"><input type="radio" value="link" className="accent-teal-600" {...register('kind')} /> Link</label>
          <label className="flex items-center gap-1.5"><input type="radio" value="note" className="accent-teal-600" {...register('kind')} /> Text note</label>
        </div>
        {kind === 'link' ? (
          <>
            <input aria-label="Link URL" type="url" placeholder="https://" className={inputCls} aria-invalid={!!errors.link} {...register('link')} />
            <Err msg={errors.link?.message} />
          </>
        ) : (
          <>
            <textarea aria-label="Note" rows={4} className={inputCls} aria-invalid={!!errors.note} {...register('note')} />
            <Err msg={errors.note?.message} />
          </>
        )}
      </fieldset>
      <label className="flex items-center gap-2 text-[13px] text-gray-800">
        <input type="checkbox" className="w-4 h-4 accent-teal-600" {...register('shared')} />
        Share with team (shows on their dashboard)
      </label>
      <Actions onCancel={onCancel} label={submitLabel} />
    </form>
  );
};

export default DocumentForm;
