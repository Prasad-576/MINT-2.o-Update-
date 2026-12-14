import { useRef, useState, ChangeEvent } from 'react';
import { UseFormReturn, useFieldArray } from 'react-hook-form';
import { UploadCloud, X, Plus, Link as LinkIcon } from 'lucide-react';
import { AssignTaskFormValues } from '@services/taskSchemas';

const formatSize = (bytes: number): string =>
  bytes >= 1024 * 1024 ? `${(bytes / 1024 / 1024).toFixed(1)} MB` : `${Math.max(1, Math.round(bytes / 1024))} KB`;

const removeBtn =
  'p-1.5 text-gray-400 hover:text-red-500 hover:bg-red-50 rounded-md transition-colors shrink-0 focus:outline-none focus-visible:ring-2 focus-visible:ring-teal-primary';
const smallInput =
  'flex-1 px-3 py-1.5 rounded-lg border border-gray-200 focus:ring-2 focus:ring-blue-100 focus:border-teal-primary outline-none text-[12px] bg-white';

/** Optional subtasks, attachments (metadata only) and links. */
const TaskExtrasFields = ({ form }: { form: UseFormReturn<AssignTaskFormValues> }) => {
  const { control, register, formState: { errors } } = form;
  const subtasks = useFieldArray({ control, name: 'subtasks' });
  const links = useFieldArray({ control, name: 'links' });
  const attachments = useFieldArray({ control, name: 'attachments' });
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [newLink, setNewLink] = useState('');

  // Only name, type and size are kept: file contents are never stored.
  const handleFiles = (e: ChangeEvent<HTMLInputElement>) => {
    Array.from(e.target.files ?? []).forEach((file) => {
      const ext = file.name.includes('.') ? file.name.split('.').pop() ?? '' : '';
      attachments.append({ name: file.name, type: ext.toLowerCase() || file.type || 'file', size: formatSize(file.size) });
    });
    e.target.value = '';
  };

  return (
    <>
      <div>
        <div className="flex items-center justify-between mb-1.5">
          <span className="text-[12px] font-semibold text-gray-700">Subtasks <span className="text-gray-400 font-normal">(optional)</span></span>
          <button type="button" onClick={() => subtasks.append({ title: '' })} className="inline-flex items-center gap-1 text-[11px] font-semibold text-teal-primary hover:text-teal-hover rounded focus:outline-none focus-visible:ring-2 focus-visible:ring-teal-primary">
            <Plus size={12} aria-hidden="true" /> Add subtask
          </button>
        </div>
        {subtasks.fields.length === 0 ? (
          <p className="text-[11px] text-gray-400">No subtasks. The employee sets progress manually.</p>
        ) : (
          <ul className="space-y-1.5">
            {subtasks.fields.map((field, i) => (
              <li key={field.id} className="flex items-center gap-1.5">
                <input {...register(`subtasks.${i}.title`)} aria-label={`Subtask ${i + 1}`} placeholder={`Subtask ${i + 1}`} className={smallInput} />
                <button type="button" onClick={() => subtasks.remove(i)} aria-label={`Remove subtask ${i + 1}`} className={removeBtn}><X size={14} /></button>
              </li>
            ))}
          </ul>
        )}
      </div>

      <div className="flex flex-col">
        <span className="block text-[12px] font-semibold text-gray-700 mb-1.5">Attachments</span>
        <button
          type="button"
          className="w-full border-2 border-dashed border-gray-200 hover:border-blue-400 rounded-lg py-4 px-4 flex flex-col items-center justify-center bg-gray-50/50 transition-colors duration-200 cursor-pointer group focus:outline-none focus-visible:ring-2 focus-visible:ring-teal-primary"
          onClick={() => fileInputRef.current?.click()}
        >
          <UploadCloud className="text-gray-400 group-hover:text-blue-500 transition-colors mb-1.5" size={20} aria-hidden="true" />
          <span className="text-[12px] font-semibold text-gray-700 mb-0.5">Click to attach files</span>
          <span className="text-[10px] text-gray-500">Demo: only the file name and size are saved.</span>
        </button>
        <input type="file" multiple className="hidden" ref={fileInputRef} onChange={handleFiles} aria-hidden="true" tabIndex={-1} />
        {attachments.fields.length > 0 && (
          <ul className="mt-2 space-y-1.5">
            {attachments.fields.map((att, i) => (
              <li key={att.id} className="border border-gray-200 rounded-lg px-3 py-2 flex items-center justify-between bg-white">
                <span className="text-[12px] font-semibold text-gray-900 truncate">{att.name} <span className="text-[10px] text-gray-500 font-normal">· {att.size}</span></span>
                <button type="button" onClick={() => attachments.remove(i)} aria-label={`Remove ${att.name}`} className={removeBtn}><X size={14} /></button>
              </li>
            ))}
          </ul>
        )}
      </div>

      <div>
        <span className="block text-[12px] font-semibold text-gray-700 mb-1.5">Links <span className="text-gray-400 font-normal">(optional)</span></span>
        <div className="flex items-center gap-1.5">
          <input
            value={newLink}
            onChange={(e) => setNewLink(e.target.value)}
            onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); if (newLink.trim()) { links.append({ url: newLink.trim() }); setNewLink(''); } } }}
            aria-label="New link URL"
            placeholder="https://..."
            className={smallInput}
          />
          <button type="button" onClick={() => { if (newLink.trim()) { links.append({ url: newLink.trim() }); setNewLink(''); } }} className="inline-flex items-center gap-1 px-2.5 py-1.5 text-[11px] font-semibold rounded-lg border border-gray-200 hover:bg-gray-50 focus:outline-none focus-visible:ring-2 focus-visible:ring-teal-primary">
            <LinkIcon size={12} aria-hidden="true" /> Add
          </button>
        </div>
        {links.fields.length > 0 && (
          <ul className="mt-2 space-y-1.5">
            {links.fields.map((link, i) => (
              <li key={link.id}>
                <div className="flex items-center gap-1.5">
                  <input {...register(`links.${i}.url`)} aria-label={`Link ${i + 1}`} aria-invalid={!!errors.links?.[i]?.url} className={smallInput} />
                  <button type="button" onClick={() => links.remove(i)} aria-label={`Remove link ${i + 1}`} className={removeBtn}><X size={14} /></button>
                </div>
                {errors.links?.[i]?.url && <p className="text-[11px] text-red-600 mt-0.5">{errors.links[i]?.url?.message}</p>}
              </li>
            ))}
          </ul>
        )}
      </div>
    </>
  );
};

export default TaskExtrasFields;
