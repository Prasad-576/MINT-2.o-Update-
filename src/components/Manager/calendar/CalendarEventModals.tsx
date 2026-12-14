import Modal from '@components/Common/Modal';
import TaskDetailsModal from '@components/Dashboard/TaskDetailsModal';
import { taskToCardData } from '@components/Dashboard/TaskCard';
import MeetingDetailModal from '../meetings/MeetingDetailModal';
import LeaveCard from './LeaveCard';
import { CalendarEvent } from '@utils/calendarEvents';
import { formatYmd } from '@utils/ymd';

/** Opens the right detail for a calendar item: task modal, meeting modal, leave card or holiday note. */
const CalendarEventModals = ({ event, onClose }: { event: CalendarEvent | null; onClose: () => void }) => (
  <>
    <TaskDetailsModal isOpen={event?.kind === 'deadline'} onClose={onClose} task={event?.kind === 'deadline' ? taskToCardData(event.task) : null} />
    <MeetingDetailModal meetingId={event?.kind === 'meeting' ? event.meeting.id : null} onClose={onClose} />
    <Modal isOpen={event?.kind === 'leave'} onClose={onClose} title="Leave" maxWidth="max-w-sm">
      {event?.kind === 'leave' && <LeaveCard leave={event.leave} />}
    </Modal>
    <Modal isOpen={event?.kind === 'holiday'} onClose={onClose} title="Holiday" maxWidth="max-w-sm">
      {event?.kind === 'holiday' && (
        <div className="p-5 text-[13px]"><p className="font-bold text-gray-900">{event.holiday.name}</p><p className="text-gray-600">{formatYmd(event.day, { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })}</p></div>
      )}
    </Modal>
  </>
);

export default CalendarEventModals;
