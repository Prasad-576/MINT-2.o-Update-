import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import toast from 'react-hot-toast';
import { CheckCircle2, ClipboardPlus, Trash2 } from 'lucide-react';
import Button from '@components/Common/Button';
import ActionItemTaskModal from './ActionItemTaskModal';
import { Err } from '../tasks/FormBits';
import { inputCls, labelCls } from '../tasks/formStyles';
import { useMeetingActions } from '@hooks/useMeetingActions';
import { useTeam } from '@hooks/useTeam';
import { actionItemSchema, ActionItemFormValues, meetingNotesSchema, MeetingNotesFormValues } from '@services/meetingSchemas';
import { Meeting, MeetingActionItem } from '../../../types/meeting';
import { personName } from '@utils/people';

const MeetingNotesTab = ({ meeting, canEdit }: { meeting: Meeting; canEdit: boolean }) => {
  const { saveNotes, addActionItem, removeActionItem } = useMeetingActions();
  const { teamEmployees } = useTeam();
  const [taskFor, setTaskFor] = useState<MeetingActionItem | null>(null);
  const assignees = teamEmployees.filter((e) => meeting.attendeeIds.includes(e.id));

  const notesForm = useForm<MeetingNotesFormValues>({ resolver: zodResolver(meetingNotesSchema), defaultValues: { notes: meeting.notes ?? '' } });
  const itemForm = useForm<ActionItemFormValues>({ resolver: zodResolver(actionItemSchema), defaultValues: { text: '', assigneeId: '' } });

  const onNotes = (v: MeetingNotesFormValues) => {
    const r = saveNotes(meeting.id, v.notes);
    if (!r.ok) toast.error(r.error); else toast.success('Notes saved');
  };
  const onItem = (v: ActionItemFormValues) => {
    const r = addActionItem(meeting.id, v.text, v.assigneeId);
    if (!r.ok) { toast.error(r.error); return; }
    toast.success('Action item added');
    itemForm.reset({ text: '', assigneeId: v.assigneeId });
  };

  return (
    <div className="space-y-5">
      <form onSubmit={notesForm.handleSubmit(onNotes)} noValidate className="space-y-2">
        <label htmlFor="meeting-notes" className={labelCls}>Notes</label>
        <textarea id="meeting-notes" {...notesForm.register('notes')} readOnly={!canEdit} className={`${inputCls} min-h-[100px]`} />
        <Err msg={notesForm.formState.errors.notes?.message} />
        {canEdit && <div className="flex justify-end"><Button type="submit" className="text-[12px]">Save notes</Button></div>}
      </form>

      <section>
        <h3 className="text-[13px] font-bold text-gray-900 mb-2">Action items</h3>
        {meeting.actionItems.length === 0 ? (
          <p className="text-[12px] text-gray-500 mb-3">No action items yet.</p>
        ) : (
          <ul className="space-y-2 mb-3">
            {meeting.actionItems.map((a) => (
              <li key={a.id} className="flex flex-wrap items-center gap-2 p-2.5 rounded-lg border border-gray-200 text-[12px]">
                <span className="flex-1 min-w-0"><strong className="text-gray-900">{a.text}</strong> <span className="text-gray-500">· {personName(a.assigneeId)}</span></span>
                {a.taskId ? (
                  <span className="inline-flex items-center gap-1 text-green-700 font-semibold"><CheckCircle2 size={13} aria-hidden="true" /> Task created</span>
                ) : canEdit && (
                  <>
                    <Button variant="outline" onClick={() => setTaskFor(a)} className="text-[11px] py-1 px-2 gap-1"><ClipboardPlus size={12} aria-hidden="true" /> Create task</Button>
                    <button type="button" onClick={() => removeActionItem(meeting.id, a.id)} aria-label={`Remove action item ${a.text}`} className="p-1 rounded text-red-600 hover:bg-red-50 focus:outline-none focus-visible:ring-2 focus-visible:ring-red-500"><Trash2 size={13} /></button>
                  </>
                )}
              </li>
            ))}
          </ul>
        )}
        {canEdit && (
          assignees.length === 0 ? (
            <p className="text-[11px] text-gray-500">Invite team members to assign action items.</p>
          ) : (
            <form onSubmit={itemForm.handleSubmit(onItem)} noValidate className="grid grid-cols-1 sm:grid-cols-[1fr_180px_auto] gap-2 items-start">
              <div>
                <label htmlFor="ai-text" className="sr-only">Action item</label>
                <input id="ai-text" placeholder="New action item" {...itemForm.register('text')} aria-invalid={!!itemForm.formState.errors.text} className={inputCls} />
                <Err msg={itemForm.formState.errors.text?.message} />
              </div>
              <div>
                <label htmlFor="ai-owner" className="sr-only">Owner</label>
                <select id="ai-owner" {...itemForm.register('assigneeId')} aria-invalid={!!itemForm.formState.errors.assigneeId} className={inputCls}>
                  <option value="">Owner…</option>
                  {assignees.map((e) => <option key={e.id} value={e.id}>{e.name}</option>)}
                </select>
                <Err msg={itemForm.formState.errors.assigneeId?.message} />
              </div>
              <Button type="submit" className="text-[12px]">Add</Button>
            </form>
          )
        )}
      </section>
      <ActionItemTaskModal meeting={meeting} item={taskFor} onClose={() => setTaskFor(null)} />
    </div>
  );
};

export default MeetingNotesTab;
