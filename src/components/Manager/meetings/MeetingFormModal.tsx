import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import toast from 'react-hot-toast';
import { AlertTriangle } from 'lucide-react';
import Modal from '@components/Common/Modal';
import Button from '@components/Common/Button';
import TeamChecklist from '../TeamChecklist';
import { Err } from '../tasks/FormBits';
import { inputCls, labelCls } from '../tasks/formStyles';
import { useMeetingActions } from '@hooks/useMeetingActions';
import { meetingFormSchema, MeetingFormValues, toIso } from '@services/meetingSchemas';
import { MeetingConflict } from '@services/meetingService';
import { Meeting } from '../../../types/meeting';
import { toYmd } from '@utils/ymd';

const hm = (iso: string) => { const d = new Date(iso); return `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`; };

const toValues = (m: Meeting | null | undefined, day?: string): MeetingFormValues =>
  m
    ? { title: m.title, date: toYmd(new Date(m.startAt)), startTime: hm(m.startAt), endTime: hm(m.endAt), attendeeIds: m.attendeeIds, link: m.link ?? '', agenda: m.agenda ?? '', notes: m.notes ?? '' }
    : { title: '', date: day ?? toYmd(new Date()), startTime: '10:00', endTime: '10:30', attendeeIds: [], link: '', agenda: '', notes: '' };

interface FormProps { meeting?: Meeting | null; defaultDate?: string; onDone: () => void }

const MeetingForm = ({ meeting, defaultDate, onDone }: FormProps) => {
  const { detectConflicts, createMeeting, updateMeeting } = useMeetingActions();
  const { register, handleSubmit, watch, setValue, formState: { errors, isSubmitted } } = useForm<MeetingFormValues>({ resolver: zodResolver(meetingFormSchema), defaultValues: toValues(meeting, defaultDate) });
  const [pending, setPending] = useState<{ values: MeetingFormValues; conflicts: MeetingConflict[] } | null>(null);

  const save = (values: MeetingFormValues) => {
    const r = meeting ? updateMeeting(meeting.id, values) : createMeeting(values);
    if (!r.ok) { toast.error(r.error); return; }
    toast.success(meeting ? 'Meeting updated. Attendees notified.' : `Meeting scheduled. ${values.attendeeIds.length} ${values.attendeeIds.length === 1 ? 'person' : 'people'} notified.`);
    onDone();
  };

  const submit = (values: MeetingFormValues) => {
    const conflicts = detectConflicts(values.attendeeIds, toIso(values.date, values.startTime), toIso(values.date, values.endTime), meeting?.id);
    if (conflicts.length) setPending({ values, conflicts });
    else save(values);
  };

  if (pending) {
    return (
      <div className="p-5">
        <div role="alert" className="flex gap-2 p-3 rounded-lg bg-amber-50 border border-amber-200 text-[13px] text-amber-900 mb-4">
          <AlertTriangle size={16} className="shrink-0 mt-0.5" aria-hidden="true" />
          <div>
            <p className="font-bold mb-1">Scheduling conflicts</p>
            <ul className="list-disc pl-4 space-y-0.5">{pending.conflicts.map((c, i) => <li key={i}>{c.message}</li>)}</ul>
          </div>
        </div>
        <div className="flex justify-end gap-2">
          <Button variant="ghost" onClick={() => setPending(null)} className="text-[12px]">Go back</Button>
          <Button onClick={() => save(pending.values)} className="text-[12px]">Save anyway</Button>
        </div>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit(submit)} noValidate className="p-5 grid grid-cols-1 md:grid-cols-[1fr_260px] gap-5">
      <div className="space-y-3">
        <div>
          <label htmlFor="mt-title" className={labelCls}>Title</label>
          <input id="mt-title" {...register('title')} aria-invalid={!!errors.title} className={inputCls} />
          <Err msg={errors.title?.message} />
        </div>
        <div className="grid grid-cols-3 gap-2">
          <div>
            <label htmlFor="mt-date" className={labelCls}>Date</label>
            <input id="mt-date" type="date" {...register('date')} aria-invalid={!!errors.date} className={inputCls} />
            <Err msg={errors.date?.message} />
          </div>
          <div>
            <label htmlFor="mt-start" className={labelCls}>Start</label>
            <input id="mt-start" type="time" {...register('startTime')} aria-invalid={!!errors.startTime} className={inputCls} />
            <Err msg={errors.startTime?.message} />
          </div>
          <div>
            <label htmlFor="mt-end" className={labelCls}>End</label>
            <input id="mt-end" type="time" {...register('endTime')} aria-invalid={!!errors.endTime} className={inputCls} />
            <Err msg={errors.endTime?.message} />
          </div>
        </div>
        <div>
          <label htmlFor="mt-link" className={labelCls}>Meeting link (optional)</label>
          <input id="mt-link" type="url" placeholder="https://" {...register('link')} aria-invalid={!!errors.link} className={inputCls} />
          <Err msg={errors.link?.message} />
        </div>
        <div>
          <label htmlFor="mt-agenda" className={labelCls}>Agenda</label>
          <textarea id="mt-agenda" {...register('agenda')} className={`${inputCls} min-h-[70px]`} />
          <Err msg={errors.agenda?.message} />
        </div>
        <div>
          <label htmlFor="mt-notes" className={labelCls}>Notes</label>
          <textarea id="mt-notes" {...register('notes')} className={`${inputCls} min-h-[60px]`} />
          <Err msg={errors.notes?.message} />
        </div>
      </div>
      <div className="flex flex-col gap-3">
        <TeamChecklist label="Attendees" workloadWarning={false} selected={watch('attendeeIds')} onChange={(ids) => setValue('attendeeIds', ids, { shouldValidate: isSubmitted })} error={errors.attendeeIds?.message} />
        <div className="flex justify-end gap-2 mt-auto">
          <Button type="button" variant="ghost" onClick={onDone} className="text-[12px]">Cancel</Button>
          <Button type="submit" className="text-[12px]">{meeting ? 'Save changes' : 'Schedule'}</Button>
        </div>
      </div>
    </form>
  );
};

interface Props { isOpen: boolean; onClose: () => void; meeting?: Meeting | null; defaultDate?: string }

/** Create or edit a team meeting; conflicts are shown before saving and can be acknowledged. */
const MeetingFormModal = ({ isOpen, onClose, meeting, defaultDate }: Props) => (
  <Modal isOpen={isOpen} onClose={onClose} title={meeting ? 'Edit meeting' : 'Schedule meeting'} maxWidth="max-w-3xl">
    {isOpen && <MeetingForm key={meeting?.id ?? `new-${defaultDate ?? ''}`} meeting={meeting} defaultDate={defaultDate} onDone={onClose} />}
  </Modal>
);

export default MeetingFormModal;
