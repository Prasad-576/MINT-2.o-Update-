import { useState } from 'react';
import toast from 'react-hot-toast';
import { FileText, Trash2, PlayCircle } from 'lucide-react';
import Card from '@components/Common/Card';
import Button from '@components/Common/Button';
import Modal from '@components/Common/Modal';
import { useTaskActions } from '@hooks/useTaskActions';
import { formatDate, formatRelativeTime } from '@utils/date';
import { Task } from '../../types/task';

/** Saved drafts with Resume and Delete (delete asks for confirmation). */
const DraftsPanel = ({ onResume }: { onResume: (draft: Task) => void }) => {
  const { drafts, deleteDraft } = useTaskActions();
  const [toDelete, setToDelete] = useState<Task | null>(null);

  const confirmDelete = () => {
    if (!toDelete) return;
    const result = deleteDraft(toDelete.id);
    setToDelete(null);
    if (!result.ok) toast.error(result.error);
    else toast.success('Draft deleted');
  };

  return (
    <Card className="!p-4">
      <div className="flex items-center justify-between mb-3">
        <h2 className="text-[14px] font-bold text-gray-900">Drafts</h2>
        <span className="text-[11px] text-gray-500">{drafts.length}</span>
      </div>
      {drafts.length === 0 ? (
        <p className="text-[12px] text-gray-500 py-4 text-center">No drafts. Use "Save Draft" to keep unfinished assignments.</p>
      ) : (
        <ul className="space-y-2">
          {drafts.map((d) => (
            <li key={d.id} className="p-2.5 rounded-lg border border-gray-100 bg-gray-50/60">
              <div className="flex items-start gap-2">
                <FileText size={14} className="text-gray-400 mt-0.5 shrink-0" aria-hidden="true" />
                <div className="min-w-0 flex-1">
                  <p className="text-[12px] font-bold text-gray-900 truncate">{d.title}</p>
                  <p className="text-[10px] text-gray-500">
                    Saved {formatRelativeTime(d.editedAt ?? d.createdAt)}
                    {d.dueAt ? ` · due ${formatDate(d.dueAt)}` : ''}
                    {d.draftAssigneeIds?.length ? ` · ${d.draftAssigneeIds.length} selected` : ''}
                  </p>
                </div>
              </div>
              <div className="flex justify-end gap-1.5 mt-2">
                <Button variant="outline" onClick={() => onResume(d)} className="text-[11px] py-1 px-2 gap-1">
                  <PlayCircle size={12} aria-hidden="true" /> Resume
                </Button>
                <Button variant="ghost" onClick={() => setToDelete(d)} className="text-[11px] py-1 px-2 gap-1 text-red-600 hover:bg-red-50">
                  <Trash2 size={12} aria-hidden="true" /> Delete
                </Button>
              </div>
            </li>
          ))}
        </ul>
      )}

      <Modal isOpen={!!toDelete} onClose={() => setToDelete(null)} title="Delete draft" maxWidth="max-w-md">
        <div className="p-5 space-y-4">
          <p className="text-[13px] text-gray-700">Delete the draft "{toDelete?.title}"? This cannot be undone.</p>
          <div className="flex justify-end gap-2 pt-3 border-t border-gray-100">
            <Button variant="ghost" onClick={() => setToDelete(null)} className="text-[12px]">Cancel</Button>
            <Button onClick={confirmDelete} className="text-[12px] bg-red-600 hover:bg-red-700 text-white" autoFocus>Delete</Button>
          </div>
        </div>
      </Modal>
    </Card>
  );
};

export default DraftsPanel;
