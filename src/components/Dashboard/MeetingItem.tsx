import { useState, useMemo } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import toast from 'react-hot-toast';
import Card from '../Common/Card';
import Modal from '../Common/Modal';
import Button from '../Common/Button';
import {
  Plus,
  Link as LinkIcon,
  ExternalLink,
  Calendar,
  Pencil,
  Trash2,
  FileText,
  AlignLeft,
} from 'lucide-react';
import { useAppData } from '@hooks/useAppData';
import { useAuth } from '@hooks/useAuth';
import { useMyMeetings } from '@hooks/useMyMeetings';
import { formatTime, formatDate, isToday, isTomorrow } from '@utils/date';
import { Meeting } from '../../types/meeting';

const meetingSchema = z.object({
  title: z.string().min(2, 'Title must be at least 2 characters.'),
  date: z.string().min(1, 'Date is required.'),
  time: z.string().min(1, 'Time is required.'),
  people: z.string().optional(),
  link: z
    .string()
    .url('Please enter a valid URL (e.g. https://meet.google.com/...)')
    .or(z.literal(''))
    .optional(),
  agenda: z.string().optional(),
  notes: z.string().optional(),
});

type MeetingFormData = z.infer<typeof meetingSchema>;

interface MeetingItemProps {
  meeting: Meeting;
  /** False for meetings someone else organised: those are view-only here. */
  canEdit: boolean;
  onEdit: (meeting: Meeting) => void;
  onDelete: (id: string) => void;
}

const MeetingItem = ({ meeting, canEdit, onEdit, onDelete }: MeetingItemProps) => {
  const formattedTime = formatTime(meeting.startAt);
  const [time, ampm] = formattedTime.includes(' ') ? formattedTime.split(' ') : [formattedTime, ''];

  return (
    <div className="flex gap-3 mb-4 last:mb-0 items-start group">
      <div className="flex flex-col text-center w-12 shrink-0 pt-1">
        <span className="text-sm font-bold text-teal-primary">{time}</span>
        {ampm && <span className="text-[10px] font-semibold text-teal-primary">{ampm}</span>}
      </div>
      <div className="w-1 min-h-[44px] bg-gray-200 rounded-full shrink-0 self-stretch mt-1" />
      <div className="flex-1 min-w-0">
        <div className="flex items-start justify-between gap-2">
          <h4 className="text-[13px] font-bold text-gray-900 leading-tight mb-0.5 truncate">
            {meeting.title}
          </h4>
          {canEdit && <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 group-focus-within:opacity-100 transition-opacity shrink-0">
            <button
              aria-label="Edit meeting"
              onClick={() => onEdit(meeting)}
              className="p-1 text-gray-400 hover:text-teal-primary hover:bg-gray-100 rounded"
            >
              <Pencil size={12} />
            </button>
            <button
              aria-label="Delete meeting"
              onClick={() => onDelete(meeting.id)}
              className="p-1 text-gray-400 hover:text-red-500 hover:bg-red-50 rounded"
            >
              <Trash2 size={12} />
            </button>
          </div>}
        </div>

        <p className="text-[11px] text-gray-500 truncate mb-1">{meeting.people || 'with Team'}</p>
        
        {meeting.agenda && (
          <p className="text-[10px] text-gray-500 bg-gray-50 p-1.5 rounded mb-1.5 line-clamp-1 border border-gray-100">
            Agenda: {meeting.agenda}
          </p>
        )}

        <div className="flex items-center gap-2">
          {meeting.link && (
            <a
              href={meeting.link}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 px-2 py-0.5 bg-teal-primary/5 hover:bg-teal-primary/10 text-teal-primary text-[10px] font-semibold rounded transition-colors border border-teal-primary/10"
            >
              <ExternalLink size={10} />
              Join
            </a>
          )}
          <span className="text-[10px] text-gray-400">{formatDate(meeting.startAt, { month: 'short', day: 'numeric' })}</span>
        </div>
      </div>
    </div>
  );
};

const UpcomingMeetings = () => {
  const { addMeeting, updateMeeting, deleteMeeting } = useAppData();
  const { user } = useAuth();
  const myMeetings = useMyMeetings();
  const me = user?.employeeId ?? '';
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingMeeting, setEditingMeeting] = useState<Meeting | null>(null);
  const [showTomorrow, setShowTomorrow] = useState(false);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<MeetingFormData>({
    resolver: zodResolver(meetingSchema),
    defaultValues: {
      title: '',
      date: new Date().toISOString().split('T')[0],
      time: '10:00',
      people: 'with Team MINT',
      link: '',
      agenda: '',
      notes: '',
    },
  });

  const openCreateModal = () => {
    setEditingMeeting(null);
    reset({
      title: '',
      date: new Date().toISOString().split('T')[0],
      time: '10:00',
      people: 'with Team MINT',
      link: '',
      agenda: '',
      notes: '',
    });
    setIsModalOpen(true);
  };

  const openEditModal = (meeting: Meeting) => {
    setEditingMeeting(meeting);
    const dateObj = new Date(meeting.startAt);
    const dateStr = !isNaN(dateObj.getTime())
      ? dateObj.toISOString().split('T')[0]
      : new Date().toISOString().split('T')[0];
    const timeStr = !isNaN(dateObj.getTime())
      ? `${String(dateObj.getHours()).padStart(2, '0')}:${String(dateObj.getMinutes()).padStart(2, '0')}`
      : '10:00';

    reset({
      title: meeting.title,
      date: dateStr,
      time: timeStr,
      people: meeting.people || '',
      link: meeting.link || '',
      agenda: meeting.agenda || '',
      notes: meeting.notes || '',
    });
    setIsModalOpen(true);
  };

  const handleDelete = (id: string) => {
    deleteMeeting(id);
    toast.success('Meeting deleted successfully');
  };

  const onSubmit = (data: MeetingFormData) => {
    const [hours, minutes] = data.time.split(':').map(Number);
    const dateObj = new Date(data.date);
    dateObj.setHours(isNaN(hours) ? 10 : hours, isNaN(minutes) ? 0 : minutes, 0, 0);

    if (editingMeeting) {
      const durationMs = new Date(editingMeeting.endAt).getTime() - new Date(editingMeeting.startAt).getTime();
      const updated: Meeting = {
        ...editingMeeting,
        title: data.title.trim(),
        startAt: dateObj.toISOString(),
        endAt: new Date(dateObj.getTime() + (durationMs > 0 ? durationMs : 30 * 60000)).toISOString(),
        people: data.people?.trim() || 'with Team MINT',
        link: data.link?.trim() || undefined,
        agenda: data.agenda?.trim() || undefined,
        notes: data.notes?.trim() || undefined,
      };
      updateMeeting(updated);
      toast.success('Meeting updated successfully');
    } else {
      // Personal meetings: the employee organises them; end defaults to 30 minutes later.
      const created: Meeting = {
        id: `meet-${Date.now()}`,
        title: data.title.trim(),
        startAt: dateObj.toISOString(),
        endAt: new Date(dateObj.getTime() + 30 * 60000).toISOString(),
        organizerId: me,
        attendeeIds: [],
        actionItems: [],
        people: data.people?.trim() || 'with Team MINT',
        link: data.link?.trim() || undefined,
        agenda: data.agenda?.trim() || undefined,
        notes: data.notes?.trim() || undefined,
      };
      addMeeting(created);
      toast.success('Meeting scheduled successfully');
    }

    setIsModalOpen(false);
  };

  // Filter & sort meetings
  const displayMeetings = useMemo(() => {
    return myMeetings
      .filter((m) => {
        if (showTomorrow) {
          return isToday(m.startAt) || isTomorrow(m.startAt);
        }
        return isToday(m.startAt);
      })
      .sort((a, b) => new Date(a.startAt).getTime() - new Date(b.startAt).getTime());
  }, [myMeetings, showTomorrow]);

  return (
    <>
      <Card className="!p-4">
        {/* Header */}
        <div className="flex justify-between items-center mb-3">
          <h3 className="text-sm font-semibold text-gray-900">Upcoming meetings</h3>
          <button 
            aria-label="Create new meeting"
            onClick={openCreateModal}
            className="flex items-center gap-1 text-[11px] font-bold text-teal-primary hover:text-teal-hover transition-colors bg-teal-primary/5 hover:bg-teal-primary/10 px-2 py-1 rounded-md"
          >
            <Plus size={12} /> Create
          </button>
        </div>

        {/* Filter Toggle */}
        <div className="flex items-center justify-between mb-4 pb-2 border-b border-gray-100 text-xs">
          <span className="text-[11px] text-gray-500 font-medium">
            {showTomorrow ? 'Today & Tomorrow' : 'Today only'}
          </span>
          <button
            onClick={() => setShowTomorrow(!showTomorrow)}
            className="text-[11px] font-semibold text-teal-primary hover:underline"
          >
            {showTomorrow ? 'Show today only' : 'Show tomorrow'}
          </button>
        </div>
        
        {displayMeetings.length > 0 ? (
          <div className="flex flex-col">
            {displayMeetings.map((m) => (
              <MeetingItem key={m.id} meeting={m} canEdit={m.organizerId === me} onEdit={openEditModal} onDelete={handleDelete} />
            ))}
          </div>
        ) : (
          <div className="py-6 text-center text-xs text-gray-400">
            No meetings scheduled for {showTomorrow ? 'today or tomorrow' : 'today'}.
          </div>
        )}
      </Card>

      {/* Meeting Create/Edit Modal */}
      <Modal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title={editingMeeting ? 'Edit Meeting' : 'Schedule Meeting'}
        maxWidth="max-w-md"
      >
        <form onSubmit={handleSubmit(onSubmit)} className="p-5 space-y-4">
          <div>
            <label className="block text-xs font-bold text-gray-900 mb-1">
              Meeting Title <span className="text-red-500">*</span>
            </label>
            <input 
              {...register('title')}
              type="text" 
              placeholder="e.g. Sprint 16 Planning"
              className="w-full px-3 py-2 text-xs border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-primary"
            />
            {errors.title && <p className="text-[11px] text-red-500 mt-1">{errors.title.message}</p>}
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-bold text-gray-900 mb-1">
                Date <span className="text-red-500">*</span>
              </label>
              <div className="relative">
                <Calendar size={13} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none" />
                <input 
                  {...register('date')}
                  type="date" 
                  className="w-full pl-8 pr-3 py-2 text-xs border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-primary"
                />
              </div>
              {errors.date && <p className="text-[11px] text-red-500 mt-1">{errors.date.message}</p>}
            </div>

            <div>
              <label className="block text-xs font-bold text-gray-900 mb-1">
                Time <span className="text-red-500">*</span>
              </label>
              <input 
                {...register('time')}
                type="time" 
                className="w-full px-3 py-2 text-xs border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-primary"
              />
              {errors.time && <p className="text-[11px] text-red-500 mt-1">{errors.time.message}</p>}
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-gray-700 mb-1">Participants</label>
            <input 
              {...register('people')}
              type="text" 
              placeholder="e.g. with Sarah Chen, Priya Nair"
              className="w-full px-3 py-2 text-xs border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-primary"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-gray-700 mb-1">Meeting Link</label>
            <div className="relative">
              <LinkIcon size={13} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none" />
              <input 
                {...register('link')}
                type="url" 
                placeholder="https://meet.google.com/..."
                className="w-full pl-8 pr-3 py-2 text-xs border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-primary"
              />
            </div>
            {errors.link && <p className="text-[11px] text-red-500 mt-1">{errors.link.message}</p>}
          </div>

          <div>
            <label className="block text-xs font-semibold text-gray-700 mb-1 flex items-center gap-1">
              <AlignLeft size={12} /> Agenda (optional)
            </label>
            <textarea 
              {...register('agenda')}
              rows={2}
              placeholder="Key discussion topics..."
              className="w-full px-3 py-2 text-xs border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-primary"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-gray-700 mb-1 flex items-center gap-1">
              <FileText size={12} /> Notes (optional)
            </label>
            <textarea 
              {...register('notes')}
              rows={2}
              placeholder="Preparation instructions or documents..."
              className="w-full px-3 py-2 text-xs border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-primary"
            />
          </div>

          <div className="flex items-center justify-end gap-2.5 pt-3 border-t border-gray-100">
            <Button type="button" variant="ghost" className="text-xs py-1.5" onClick={() => setIsModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" variant="primary" className="text-xs py-1.5 px-4">
              {editingMeeting ? 'Save Changes' : 'Schedule'}
            </Button>
          </div>
        </form>
      </Modal>
    </>
  );
};

export default UpcomingMeetings;
