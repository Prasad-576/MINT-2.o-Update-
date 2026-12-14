import { useState } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import { Inbox, Plus } from 'lucide-react';
import PageTransition from '@components/Common/PageTransition';
import Card from '@components/Common/Card';
import TaskDetailsModal from '@components/Dashboard/TaskDetailsModal';
import { taskToCardData, TaskData } from '@components/Dashboard/TaskCard';
import AssignedTasksToolbar from '@components/Manager/tasks/AssignedTasksToolbar';
import AssignedTasksTable, { TaskRowAction } from '@components/Manager/tasks/AssignedTasksTable';
import ReadOnlyTaskBoard from '@components/Manager/tasks/ReadOnlyTaskBoard';
import ManagerOwnTasks from '@components/Manager/tasks/ManagerOwnTasks';
import ExtensionRequestsPanel from '@components/Manager/ExtensionRequestsPanel';
import { EditTaskModal, ReassignTaskModal } from '@components/Manager/tasks/EditReassignModals';
import { ExtendDeadlineModal, CancelTaskModal } from '@components/Manager/tasks/ExtendCancelModals';
import { useAssignedTaskFilters } from '@hooks/useAssignedTaskFilters';
import { useDocumentTitle } from '@hooks/useDocumentTitle';
import { useManagerSettings } from '@hooks/useManagerSettings';
import { useAppData } from '@hooks/useAppData';
import { Task } from '../../types/task';

type Tab = 'assigned' | 'mine';

const ManagerTasks = () => {
  useDocumentTitle('Manager Tasks');
  const [params, setParams] = useSearchParams();
  const tab: Tab = params.get('tab') === 'mine' ? 'mine' : 'assigned';
  const { filters, set, reset, hasActive, rows, total, projects, teamEmployees } = useAssignedTaskFilters();
  const { settings } = useManagerSettings();
  const { state } = useAppData();
  const [view, setView] = useState<'list' | 'board'>(settings.defaultTaskView);
  const [detail, setDetail] = useState<TaskData | null>(null);
  // ?open=<taskId> (from header search) opens that task's details.
  const linkedTask = state.tasks.find((t) => t.id === params.get('open'));
  const shownDetail = detail ?? (linkedTask ? taskToCardData(linkedTask) : null);
  const closeDetail = () => {
    setDetail(null);
    if (params.has('open')) {
      setParams((prev) => {
        const next = new URLSearchParams(prev);
        next.delete('open');
        return next;
      }, { replace: true });
    }
  };
  const [modal, setModal] = useState<{ action: Exclude<TaskRowAction, 'view'>; task: Task } | null>(null);

  const open = (task: Task) => setDetail(taskToCardData(task));
  const onAction = (action: TaskRowAction, task: Task) => {
    if (action === 'view') open(task);
    else setModal({ action, task });
  };
  const closeModal = () => setModal(null);
  const modalTask = (a: Exclude<TaskRowAction, 'view'>) => (modal?.action === a ? modal.task : null);

  const tabs: { key: Tab; label: string }[] = [
    { key: 'assigned', label: `Assigned by me (${total})` },
    { key: 'mine', label: 'My tasks' },
  ];

  return (
    <PageTransition>
      <div className="flex flex-wrap items-start justify-between gap-3 mb-5">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Tasks</h1>
          <p className="text-sm text-gray-500">Track work you assigned to your team, and your own tasks.</p>
        </div>
        <Link to="/manager/assign" className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-teal-primary text-white text-[13px] font-medium hover:bg-teal-hover focus:outline-none focus-visible:ring-2 focus-visible:ring-teal-primary focus-visible:ring-offset-2">
          <Plus size={14} aria-hidden="true" /> Assign task
        </Link>
      </div>

      <div role="tablist" aria-label="Task lists" className="flex gap-1 border-b border-gray-200 mb-4">
        {tabs.map((t) => (
          <button
            key={t.key}
            type="button"
            role="tab"
            aria-selected={tab === t.key}
            onClick={() => setParams(t.key === 'mine' ? { tab: 'mine' } : {})}
            className={`relative px-3 py-2 text-[13px] font-semibold rounded-t-md focus:outline-none focus-visible:ring-2 focus-visible:ring-teal-primary ${tab === t.key ? 'text-teal-primary' : 'text-gray-500 hover:text-gray-900'}`}
          >
            {t.label}
            {tab === t.key && <span className="absolute left-0 right-0 -bottom-px h-0.5 bg-teal-primary" />}
          </button>
        ))}
      </div>

      {tab === 'assigned' ? (
        <div className="space-y-5">
          <ExtensionRequestsPanel />
          <Card className="!p-4">
            <AssignedTasksToolbar
              filters={filters}
              set={set}
              reset={reset}
              hasActive={hasActive}
              employees={teamEmployees}
              projects={projects}
              view={view}
              onViewChange={setView}
            />
            {rows.length === 0 ? (
              <div className="py-12 text-center text-gray-500">
                <Inbox size={28} className="mx-auto mb-2 text-gray-300" aria-hidden="true" />
                <p className="text-[13px] font-semibold">{hasActive ? 'No tasks match these filters' : 'You have not assigned any tasks yet'}</p>
                <p className="text-[11px] text-gray-400 mt-1">{hasActive ? 'Try clearing the filters.' : 'Use "Assign task" to get started.'}</p>
              </div>
            ) : view === 'list' ? (
              <AssignedTasksTable tasks={rows} employees={teamEmployees} onAction={onAction} />
            ) : (
              <ReadOnlyTaskBoard tasks={rows} employees={teamEmployees} onOpen={open} />
            )}
          </Card>
        </div>
      ) : (
        <Card className="!p-4">
          <ManagerOwnTasks onOpen={open} />
        </Card>
      )}

      <TaskDetailsModal isOpen={!!shownDetail} onClose={closeDetail} task={shownDetail} />
      <EditTaskModal task={modalTask('edit')} onClose={closeModal} />
      <ReassignTaskModal task={modalTask('reassign')} onClose={closeModal} />
      <ExtendDeadlineModal task={modalTask('extend')} onClose={closeModal} />
      <CancelTaskModal task={modalTask('cancel')} onClose={closeModal} />
    </PageTransition>
  );
};

export default ManagerTasks;
