import { useState } from 'react';
import toast from 'react-hot-toast';
import { ExternalLink, Pencil, Trash2 } from 'lucide-react';
import Modal from '@components/Common/Modal';
import Button from '@components/Common/Button';
import MeetingFormModal from './MeetingFormModal';
import MeetingNotesTab from './MeetingNotesTab';
import { useAppData } from '@hooks/useAppData';
import { useAuth } from '@hooks/useAuth';
import { useMeetingActions } from '@hooks/useMeetingActions';
import { formatDate, formatTime } from '@utils/date';
import { personName } from '@utils/people';
import { isPastMeeting } from '@utils/meetings';
import { Meeting } from '../../../types/meeting';

const Details = ({ m }: { m: Meeting }) => (
  <dl className="space-y-2 text-[13px]">
    <div><dt className="text-[11px] font-bold text-gray-500 uppercase">When</dt><dd className="text-gray-900">{formatDate(m.startAt)} · {formatTime(m.startAt)} – {formatTime(m.endAt)}</dd></div>
    <div><dt className="text-[11px] font-bold text-gray-500 uppercase">Organiser</dt><dd className="text-gray-900">{personName(m.organizerId)}</dd></div>
    <div><dt className="text-[11px] font-bold text-gray-500 uppercase">Attendees ({m.attendeeIds.length})</dt><dd className="text-gray-900">{m.attendeeIds.length ? m.attendeeIds.map((id) => personName(id)).join(', ') : 'None'}</dd></div>
    {m.link && (
      <div><dt className="text-[11px] font-bold text-gray-500 uppercase">Link</dt><dd><a href={m.link} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 text-teal-primary font-semibold hover:underline break-all rounded focus:outline-none focus-visible:ring-2 focus-visible:ring-teal-primary"><ExternalLink size={12} aria-hidden="true" />Join meeting</a></dd></div>
    )}
    <div><dt className="text-[11px] font-bold text-gray-500 uppercase">Agenda</dt><dd className="text-gray-800 whitespace-pre-wrap">{m.agenda || 'No agenda.'}</dd></div>
    {m.notes && <div><dt className="text-[11px] font-bold text-gray-500 uppercase">Notes</dt><dd className="text-gray-800 whitespace-pre-wrap">{m.notes}</dd></div>}
  </dl>
);

/** Meeting details; past meetings also get a Notes tab with action items. Looks the meeting up live so edits show at once. */
const MeetingDetailModal = ({ meetingId, onClose }: { meetingId: string | null; onClose: () => void }) => {
  const { state } = useAppData();
  const { user } = useAuth();
  const { deleteMeeting } = useMeetingActions();
  const [tab, setTab] = useState<'details' | 'notes'>('details');
  const [editing, setEditing] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const m = meetingId ? state.meetings.find((x) => x.id === meetingId) : undefined;
  const canEdit = !!m && m.organizerId === user?.employeeId;
  const past = !!m && isPastMeeting(m);

  const close = () => { setTab('details'); onClose(); };

  return (
    <>
      <Modal isOpen={!!m && !editing} onClose={close} title={m?.title ?? 'Meeting'} maxWidth="max-w-2xl">
        {m && (
          <div className="p-5 max-h-[80vh] overflow-y-auto">
            {past && (
              <div role="tablist" aria-label="Meeting sections" className="flex gap-1 border-b border-gray-200 mb-4">
                {(['details', 'notes'] as const).map((t) => (
                  <button key={t} type="button" role="tab" aria-selected={tab === t} onClick={() => setTab(t)} className={`px-3 py-1.5 text-[13px] font-semibold rounded-t-md focus:outline-none focus-visible:ring-2 focus-visible:ring-teal-primary ${tab === t ? 'text-teal-primary border-b-2 border-teal-primary' : 'text-gray-500'}`}>
                    {t === 'details' ? 'Details' : `Notes & actions (${m.actionItems.length})`}
                  </button>
                ))}
              </div>
            )}
            {past && tab === 'notes' ? <MeetingNotesTab meeting={m} canEdit={canEdit} /> : <Details m={m} />}
            {canEdit && tab === 'details' && (
              <div className="flex justify-end gap-2 pt-4 mt-4 border-t border-gray-100">
                <Button variant="outline" onClick={() => setConfirmDelete(true)} className="text-[12px] gap-1 text-red-700 border-red-200 hover:bg-red-50"><Trash2 size={13} aria-hidden="true" /> Delete</Button>
                {!past && <Button onClick={() => setEditing(true)} className="text-[12px] gap-1"><Pencil size={13} aria-hidden="true" /> Edit</Button>}
              </div>
            )}
          </div>
        )}
      </Modal>
      <MeetingFormModal isOpen={editing && !!m} meeting={m} onClose={() => setEditing(false)} />
      <Modal isOpen={confirmDelete} onClose={() => setConfirmDelete(false)} title="Delete meeting?" maxWidth="max-w-sm">
        <div className="p-5">
          <p className="text-[13px] text-gray-700 mb-4">{past ? 'This removes the meeting and its notes.' : 'Attendees will be told it is cancelled.'}</p>
          <div className="flex justify-end gap-2">
            <Button variant="ghost" onClick={() => setConfirmDelete(false)} className="text-[12px]">Keep</Button>
            <Button
              onClick={() => {
                if (!m) return;
                const r = deleteMeeting(m.id);
                if (!r.ok) { toast.error(r.error); return; }
                toast.success('Meeting deleted');
                setConfirmDelete(false);
                close();
              }}
              className="text-[12px] bg-red-600 hover:bg-red-700 text-white"
            >
              Delete
            </Button>
          </div>
        </div>
      </Modal>
    </>
  );
};

export default MeetingDetailModal;
