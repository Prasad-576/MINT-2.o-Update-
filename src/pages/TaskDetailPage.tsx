import { useParams, useNavigate } from 'react-router-dom';
import PageTransition from '@components/Common/PageTransition';
import Card from '@components/Common/Card';
import Button from '@components/Common/Button';
import TaskDetailContent from '@components/Dashboard/TaskDetailContent';
import { useAppData } from '@hooks/useAppData';
import { useDocumentTitle } from '@hooks/useDocumentTitle';
import { ArrowLeft, AlertCircle } from 'lucide-react';

export const TaskDetailPage = () => {
  useDocumentTitle('Task Details');
  const { taskId } = useParams<{ taskId: string }>();
  const navigate = useNavigate();
  const { state } = useAppData();

  const task = state.tasks.find((t) => t.id === taskId);

  return (
    <PageTransition>
      <div className="flex flex-col gap-4 max-w-4xl mx-auto pb-12">
        {/* Navigation Bar */}
        <div className="flex items-center justify-between">
          <Button
            type="button"
            variant="ghost"
            onClick={() => navigate('/dashboard/tasks')}
            className="flex items-center gap-1.5 text-xs font-semibold text-gray-600 hover:text-gray-900"
          >
            <ArrowLeft size={14} /> Back to My Tasks
          </Button>
        </div>

        {/* Content Container */}
        {task ? (
          <Card className="!p-6 md:!p-8 bg-white border border-gray-200/80 shadow-xs">
            <TaskDetailContent task={task} isModalView={false} />
          </Card>
        ) : (
          <Card className="p-12 text-center bg-white border border-gray-200">
            <AlertCircle size={32} className="mx-auto text-amber-500 mb-3" />
            <h2 className="text-base font-bold text-gray-900 mb-1">Task Not Found</h2>
            <p className="text-xs text-gray-500 max-w-sm mx-auto mb-4">
              The task you are looking for may have been removed or does not exist.
            </p>
            <Button
              variant="primary"
              onClick={() => navigate('/dashboard/tasks')}
              className="text-xs py-2 px-4 mx-auto"
            >
              Return to Tasks
            </Button>
          </Card>
        )}
      </div>
    </PageTransition>
  );
};

export default TaskDetailPage;

