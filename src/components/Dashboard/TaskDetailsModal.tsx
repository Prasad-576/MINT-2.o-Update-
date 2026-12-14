import Modal from '../Common/Modal';
import { TaskData } from './TaskCard';
import { useAppData } from '@hooks/useAppData';
import { useAuth } from '@hooks/useAuth';
import TaskDetailContent from './TaskDetailContent';
import RequestExtension from './RequestExtension';
import TaskSummaryView from '../Manager/TaskSummaryView';

export interface TaskDetailsModalProps {
  isOpen: boolean;
  onClose: () => void;
  task: TaskData | null;
}

const ACTIVE = ['Not Started', 'In Progress', 'Changes Requested'];

const TaskDetailsModal = ({ isOpen, onClose, task }: TaskDetailsModalProps) => {
  const { state } = useAppData();
  const { user } = useAuth();

  if (!task) return null;

  const matchedTask = state.tasks.find(
    (t) => (task.id && t.id === task.id) || t.title === task.title
  );

  if (!matchedTask) return null;

  // The assignee works on the task; everyone else (e.g. the manager) gets a read-only view.
  const isAssignee = !!user?.employeeId && matchedTask.assigneeId === user.employeeId;
  const readOnly = !isAssignee || matchedTask.status === 'Cancelled';
  const canRequestExtension = isAssignee && user?.role === 'employee' && ACTIVE.includes(matchedTask.status);

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Task Details" maxWidth="max-w-3xl">
      <div className="p-5 md:p-6 max-h-[85vh] overflow-y-auto space-y-4">
        {readOnly ? (
          <TaskSummaryView task={matchedTask} />
        ) : (
          <TaskDetailContent
            task={matchedTask}
            // "Open full page" links to the employee route, so only employees get it.
            isModalView={user?.role === 'employee'}
            onCloseModal={onClose}
          />
        )}
        {canRequestExtension && <RequestExtension task={matchedTask} />}
      </div>
    </Modal>
  );
};

export default TaskDetailsModal;
