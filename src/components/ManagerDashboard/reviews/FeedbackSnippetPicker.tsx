import { useEffect, useRef, useState, KeyboardEvent } from 'react';
import { MessageSquareQuote, Pencil, Trash2, Plus, Check, X } from 'lucide-react';
import toast from 'react-hot-toast';
import { useFeedbackSnippets } from '@hooks/useFeedbackSnippets';
import { snippetSchema } from '@services/reviewSchemas';

interface FeedbackSnippetPickerProps {
  onUse: (text: string) => void;
}

const iconBtn =
  'p-1 rounded text-gray-400 hover:text-gray-900 hover:bg-gray-100 focus:outline-none focus-visible:ring-2 focus-visible:ring-teal-primary';

/** Dropdown of saved feedback: use, add, edit and delete. */
const FeedbackSnippetPicker = ({ onUse }: FeedbackSnippetPickerProps) => {
  const { snippets, add, update, remove } = useFeedbackSnippets();
  const [open, setOpen] = useState(false);
  const [draft, setDraft] = useState('');
  const [editingId, setEditingId] = useState<string | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [error, setError] = useState('');
  const rootRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const onClick = (e: MouseEvent) => {
      if (rootRef.current && !rootRef.current.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener('mousedown', onClick);
    return () => document.removeEventListener('mousedown', onClick);
  }, [open]);

  const reset = () => {
    setDraft('');
    setEditingId(null);
    setError('');
  };

  const handleKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    if (e.key === 'Escape' && open) {
      // Close only the dropdown, not the surrounding modal.
      e.stopPropagation();
      setOpen(false);
      reset();
    }
  };

  const save = () => {
    const parsed = snippetSchema.safeParse({ text: draft });
    if (!parsed.success) {
      setError(parsed.error.issues[0]?.message ?? 'Invalid snippet.');
      return;
    }
    const result = editingId ? update(editingId, draft) : add(draft);
    if (!result.ok) {
      setError(result.error);
      return;
    }
    toast.success(editingId ? 'Snippet updated' : 'Snippet saved');
    reset();
  };

  return (
    <div ref={rootRef} className="relative" onKeyDown={handleKeyDown}>
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        aria-haspopup="true"
        className="inline-flex items-center gap-1 text-[11px] font-semibold text-teal-primary hover:text-teal-hover px-1.5 py-0.5 rounded focus:outline-none focus-visible:ring-2 focus-visible:ring-teal-primary"
      >
        <MessageSquareQuote size={12} aria-hidden="true" /> Snippets
      </button>

      {open && (
        <div className="absolute right-0 z-20 mt-1 w-[min(20rem,calc(100vw-3rem))] bg-white border border-gray-200 rounded-xl shadow-lg p-2">
          {snippets.length === 0 ? (
            <p className="text-[11px] text-gray-500 px-2 py-3 text-center">No saved snippets yet. Add one below.</p>
          ) : (
            <ul className="max-h-48 overflow-y-auto">
              {snippets.map((s) => (
                <li key={s.id} className="flex items-start gap-1 group rounded-md hover:bg-gray-50">
                  {confirmDeleteId === s.id ? (
                    <div className="flex-1 flex items-center justify-between px-2 py-1.5 text-[11px]">
                      <span className="text-red-700 font-semibold">Delete this snippet?</span>
                      <span className="flex gap-1">
                        <button type="button" className={iconBtn} aria-label="Confirm delete" onClick={() => { remove(s.id); setConfirmDeleteId(null); toast.success('Snippet deleted'); }}>
                          <Check size={13} />
                        </button>
                        <button type="button" className={iconBtn} aria-label="Cancel delete" onClick={() => setConfirmDeleteId(null)}>
                          <X size={13} />
                        </button>
                      </span>
                    </div>
                  ) : (
                    <>
                      <button
                        type="button"
                        onClick={() => { onUse(s.text); setOpen(false); }}
                        className="flex-1 text-left px-2 py-1.5 text-[11px] text-gray-700 rounded-md focus:outline-none focus-visible:ring-2 focus-visible:ring-teal-primary"
                      >
                        {s.text}
                      </button>
                      <button type="button" className={iconBtn} aria-label="Edit snippet" onClick={() => { setEditingId(s.id); setDraft(s.text); setError(''); }}>
                        <Pencil size={12} />
                      </button>
                      <button type="button" className={iconBtn} aria-label="Delete snippet" onClick={() => setConfirmDeleteId(s.id)}>
                        <Trash2 size={12} />
                      </button>
                    </>
                  )}
                </li>
              ))}
            </ul>
          )}

          <div className="border-t border-gray-100 mt-2 pt-2">
            <label htmlFor="snippet-draft" className="block text-[10px] font-bold text-gray-500 uppercase tracking-wide mb-1">
              {editingId ? 'Edit snippet' : 'New snippet'}
            </label>
            <div className="flex gap-1">
              <input
                id="snippet-draft"
                value={draft}
                onChange={(e) => { setDraft(e.target.value); setError(''); }}
                onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); save(); } }}
                aria-invalid={Boolean(error)}
                aria-describedby={error ? 'snippet-error' : undefined}
                className="flex-1 px-2 py-1 text-[11px] rounded-md border border-gray-200 focus:outline-none focus:ring-2 focus:ring-teal-primary"
                placeholder="Type reusable feedback..."
              />
              <button type="button" onClick={save} className="inline-flex items-center gap-1 px-2 py-1 text-[11px] font-semibold rounded-md bg-teal-primary text-white hover:bg-teal-hover focus:outline-none focus-visible:ring-2 focus-visible:ring-teal-primary focus-visible:ring-offset-1">
                {editingId ? <Check size={12} aria-hidden="true" /> : <Plus size={12} aria-hidden="true" />}
                {editingId ? 'Save' : 'Add'}
              </button>
              {editingId && (
                <button type="button" className={iconBtn} aria-label="Cancel editing" onClick={reset}>
                  <X size={13} />
                </button>
              )}
            </div>
            {error && <p id="snippet-error" className="text-[11px] text-red-600 mt-1">{error}</p>}
          </div>
        </div>
      )}
    </div>
  );
};

export default FeedbackSnippetPicker;
