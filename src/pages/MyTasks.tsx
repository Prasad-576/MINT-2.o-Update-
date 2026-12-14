import { useState } from 'react';
import TaskCard, { TaskData, taskToCardData } from '@components/Dashboard/TaskCard';
import TaskDetailsModal from '@components/Dashboard/TaskDetailsModal';
import PageTransition from '@components/Common/PageTransition';
import TaskToolbar from '@components/Dashboard/TaskToolbar';
import TaskBoardView from '@components/Dashboard/TaskBoardView';
import { CheckSquare } from 'lucide-react';
import { useTasks } from '@hooks/useTasks';
import { useAuth } from '@hooks/useAuth';
import { useViewPreference } from '@hooks/useViewPreference';
import { useTaskFilters } from '@hooks/useTaskFilters';
import { useDocumentTitle } from '@hooks/useDocumentTitle';
import { Task } from '../types/task';

const MyTasks = () => {
  useDocumentTitle('My Tasks');
  const { user } = useAuth();
  const { myTasks, updateTask } = useTasks();
  const [storedView, setStoredView] = useViewPreference(user?.id);

  const {
    activeTab,
    searchQuery,
    sortOption,
    priorityFilter,
    projectFilter,
    assignedByFilter,
    viewMode,
    availableProjects,
    availableAssigners,
    filteredTasks,
    hasActiveFilters,
    setTab,
    setSearch,
    setSort,
    setPriority,
    setProject,
    setAssignedBy,
    setViewMode,
    clearFilters,
  } = useTaskFilters(myTasks, storedView);

  const [selectedTask, setSelectedTask] = useState<TaskData | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);

  const handleOpenTask = (task: Task) => {
    setSelectedTask(taskToCardData(task));
    setIsModalOpen(true);
  };

  const handleViewChange = (mode: 'list' | 'board') => {
    setStoredView(mode);
    setViewMode(mode);
  };

  return (
    <PageTransition>
      <div className="flex flex-col h-full">
        {/* Header Section */}
        <div className="flex flex-col md:flex-row md:items-center justify-between mb-5 gap-3">
          <div>
            <h1 className="text-2xl font-bold text-gray-900 mb-1">My Tasks</h1>
            <p className="text-sm text-gray-500">
              Manage all your assigned work, track progress, and submit deliverables.
            </p>
          </div>
        </div>

        {/* Toolbar with Tabs, Filters, Sort, Search and View Toggle */}
        <TaskToolbar
          activeTab={activeTab}
          onTabChange={setTab}
          searchQuery={searchQuery}
          onSearchChange={setSearch}
          sortOption={sortOption}
          onSortChange={setSort}
          priorityFilter={priorityFilter}
          onPriorityChange={setPriority}
          projectFilter={projectFilter}
          onProjectChange={setProject}
          assignedByFilter={assignedByFilter}
          onAssignedByChange={setAssignedBy}
          availableProjects={availableProjects}
          availableAssigners={availableAssigners}
          resultCount={filteredTasks.length}
          hasActiveFilters={hasActiveFilters}
          onClearFilters={clearFilters}
          viewMode={viewMode}
          onViewModeChange={handleViewChange}
        />

        {/* View Content: List vs Board */}
        {viewMode === 'board' ? (
          <TaskBoardView
            tasks={filteredTasks}
            onUpdateTask={updateTask}
            onRequestSubmit={handleOpenTask}
            onContinueTask={handleOpenTask}
          />
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {filteredTasks.map((task) => {
              const cardData = taskToCardData(task);
              return (
                <TaskCard
                  key={task.id}
                  task={cardData}
                  onContinue={() => {
                    setSelectedTask(cardData);
                    setIsModalOpen(true);
                  }}
                />
              );
            })}

            {filteredTasks.length === 0 && (
              <div className="col-span-full py-16 flex flex-col items-center justify-center text-center bg-white rounded-2xl border border-gray-100 border-dashed">
                <div className="w-12 h-12 bg-gray-50 rounded-full flex items-center justify-center mb-3">
                  <CheckSquare size={20} className="text-gray-400" />
                </div>
                <h3 className="text-[14px] font-bold text-gray-900 mb-1">No tasks found</h3>
                <p className="text-[13px] text-gray-500 max-w-sm">
                  {hasActiveFilters
                    ? 'No tasks match your current filter and search criteria. Try clearing some filters.'
                    : "You don't have any tasks at the moment."}
                </p>
              </div>
            )}
          </div>
        )}

        <TaskDetailsModal
          isOpen={isModalOpen}
          onClose={() => setIsModalOpen(false)}
          task={selectedTask}
        />
      </div>
    </PageTransition>
  );
};

export default MyTasks;
