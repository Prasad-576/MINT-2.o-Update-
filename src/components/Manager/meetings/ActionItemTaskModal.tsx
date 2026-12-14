import toast from 'react-hot-toast';
import Modal from '@components/Common/Modal';
import AssignTaskForm from '../AssignTaskForm';
import { useMeetingActions } from '@hooks/useMeetingActions';
import { Meeting, MeetingActionItem } from '../../../types/meeting';
import { addDays, toYmd } from '@utils/ymd';

interface Props { meeting: Meeting; item: MeetingActionItem | null; onClose: () => void }

/** AssignTaskForm prefilled from an action item; the created task id is linked back to the item. */
const ActionItemTaskModal = ({ meeting, item, onClose }: Props) => {
  const { createTaskFromActionItem } = useMeetingActions();
  return (
    <Modal isOpen={!!item} onClose={onClose} title="Create task from action item" maxWidth="max-w-5xl">
      {item && (
        <div className="max-h-[80vh] overflow-y-auto">
          <AssignTaskForm
            key={item.id}
            prefill={{
              title: item.text,
              assigneeIds: [item.assigneeId],
              deadlineDate: addDays(toYmd(new Date()), 3),
              deadlineTime: '17:00',
              priority: 'Medium',
              project: 'Meeting follow-ups',
              description: `Action item from the meeting "${meeting.title}": ${item.text}`,
            }}
            onSubmitValues={(values) => {
              const r = createTaskFromActionItem(meeting.id, item.id, values);
              if (!r.ok) return r;
              toast.success('Task created and linked to the action item.');
              onClose();
              return { ok: true };
            }}
          />
        </div>
      )}
    </Modal>
  );
};

export default ActionItemTaskModal;
