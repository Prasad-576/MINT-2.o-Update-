import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import toast from 'react-hot-toast';
import { Lock, Pencil, Trash2 } from 'lucide-react';
import Button from '@components/Common/Button';
import Modal from '@components/Common/Modal';
import { Err } from '../tasks/FormBits';
import { inputCls } from '../tasks/formStyles';
import { useTeamActions } from '@hooks/useTeamActions';
import { noteSchema, NoteFormValues } from '@services/teamSchemas';
import { formatDate, formatRelativeTime } from '@utils/date';
import { OneOnOneNote } from '../../../types/team';

const NoteForm = ({ initial, submitLabel, onSubmit, onCancel }: { initial: string; submitLabel: string; onSubmit: (text: string) => boolean; onCancel?: () => void }) => {
  const { register, handleSubmit, reset, formState: { errors } } = useForm<NoteFormValues>({ resolver: zodResolver(noteSchema), defaultValues: { text: initial } });
  return (
    <form onSubmit={handleSubmit((v) => { if (onSubmit(v.text)) reset({ text: '' }); })} noValidate className="space-y-2">
      <label htmlFor={`note-${submitLabel}`} className="sr-only">1:1 note</label>
      <textarea id={`note-${submitLabel}`} {...register('text')} aria-invalid={!!errors.text} placeholder="Write a private 1:1 note…" className={`${inputCls} min-h-[80px]`} />
      <Err msg={errors.text?.message} />
      <div className="flex justify-end gap-2">
        {onCancel && <Button type="button" variant="ghost" onClick={onCancel} className="text-[12px]">Cancel</Button>}
        <Button type="submit" className="text-[12px]">{submitLabel}</Button>
      </div>
    </form>
  );
};

/** Private 1:1 notes. Only the authoring manager ever sees these (teamService.notesFor). */
const PrivateNotes = ({ employeeId }: { employeeId: string }) => {
  const { notesFor, addNote, updateNote, deleteNote } = useTeamActions();
  const notes = notesFor(employeeId);
  const [editing, setEditing] = useState<string | null>(null);
  const [deleting, setDeleting] = useState<OneOnOneNote | null>(null);

  const done = (r: { ok: boolean; error?: string }, msg: string) => {
    if (!r.ok) { toast.error(r.error ?? 'Something went wrong.'); return false; }
    toast.success(msg);
    return true;
  };

  return (
    <section className="rounded-xl border border-gray-100 p-4">
      <h3 className="text-[13px] font-bold text-gray-900">1:1 notes</h3>
      <p className="flex items-center gap-1 text-[11px] text-gray-500 mb-3"><Lock size={11} aria-hidden="true" /> Only you can see this</p>
      <NoteForm initial="" submitLabel="Add note" onSubmit={(t) => done(addNote(employeeId, t), 'Note saved')} />
      {notes.length === 0 ? (
        <p className="text-[12px] text-gray-500 py-4 text-center">No notes yet.</p>
      ) : (
        <ul className="mt-4 space-y-2">
          {notes.map((n) => (
            <li key={n.id} className="p-3 rounded-lg bg-gray-50 border border-gray-100">
              {editing === n.id ? (
                <NoteForm initial={n.text} submitLabel="Save" onCancel={() => setEditing(null)} onSubmit={(t) => { const ok = done(updateNote(n.id, t), 'Note updated'); if (ok) setEditing(null); return ok; }} />
              ) : (
                <>
                  <div className="flex items-center gap-1.5 text-[11px] text-gray-500 mb-1">
                    <Lock size={11} aria-label="Private" />
                    <span>{formatDate(n.date)}{n.updatedAt ? ` · edited ${formatRelativeTime(n.updatedAt)}` : ''}</span>
                    <span className="ml-auto flex gap-1">
                      <button type="button" onClick={() => setEditing(n.id)} aria-label="Edit note" className="p-1 rounded hover:bg-gray-200 focus:outline-none focus-visible:ring-2 focus-visible:ring-teal-primary"><Pencil size={12} /></button>
                      <button type="button" onClick={() => setDeleting(n)} aria-label="Delete note" className="p-1 rounded hover:bg-red-100 text-red-600 focus:outline-none focus-visible:ring-2 focus-visible:ring-red-500"><Trash2 size={12} /></button>
                    </span>
                  </div>
                  <p className="text-[12px] text-gray-800 whitespace-pre-wrap">{n.text}</p>
                </>
              )}
            </li>
          ))}
        </ul>
      )}
      <Modal isOpen={!!deleting} onClose={() => setDeleting(null)} title="Delete note?" maxWidth="max-w-sm">
        <div className="p-5">
          <p className="text-[13px] text-gray-700 mb-4">This note will be removed permanently.</p>
          <div className="flex justify-end gap-2">
            <Button variant="ghost" onClick={() => setDeleting(null)} className="text-[12px]">Cancel</Button>
            <Button onClick={() => { if (deleting && done(deleteNote(deleting.id), 'Note deleted')) setDeleting(null); }} className="text-[12px] bg-red-600 hover:bg-red-700 text-white">Delete</Button>
          </div>
        </div>
      </Modal>
    </section>
  );
};

export default PrivateNotes;
