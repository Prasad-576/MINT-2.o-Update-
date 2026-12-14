import TaskCommentsThread from '../TaskCommentsThread';
import { Task } from '../../../types/task';
import { useAppData } from '@hooks/useAppData';
import { useAuth } from '@hooks/useAuth';

export const TaskCommentsTab = ({ task }: { task: Task }) => {
  const { addComment } = useAppData();
  const { user } = useAuth();

  const handleAdd = (body: string) => {
    const authorId = user?.employeeId || user?.id || 'emp-1';
    addComment(task.id, authorId, body);
  };

  return (
    <TaskCommentsThread
      comments={task.comments || []}
      onAddComment={handleAdd}
      title="Task Discussion Thread"
    />
  );
};

export default TaskCommentsTab;

