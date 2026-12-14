import { useState } from 'react';
import {
  DndContext,
  DragOverlay,
  PointerSensor,
  KeyboardSensor,
  useSensor,
  useSensors,
  DragStartEvent,
  DragEndEvent,
} from '@dnd-kit/core';
import { sortableKeyboardCoordinates } from '@dnd-kit/sortable';
import toast from 'react-hot-toast';
import { Task } from '../../types/task';
import TaskCard, { taskToCardData } from './TaskCard';
import BoardColumn from './BoardColumn';
import {
  COLUMNS,
  ColumnId,
  getColumnForTask,
  canDragTask,
} from './boardUtils';

export interface TaskBoardViewProps {
  tasks: Task[];
  onUpdateTask: (task: Task) => void;
  onRequestSubmit: (task: Task) => void;
  onContinueTask: (task: Task) => void;
}

export const TaskBoardView = ({
  tasks,
  onUpdateTask,
  onRequestSubmit,
  onContinueTask,
}: TaskBoardViewProps) => {
  const [activeTask, setActiveTask] = useState<Task | null>(null);

  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: {
        distance: 5,
      },
    }),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    })
  );

  const handleDragStart = (event: DragStartEvent) => {
    const task = tasks.find((t) => t.id === String(event.active.id));
    if (task && canDragTask(task)) {
      setActiveTask(task);
    }
  };

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;
    setActiveTask(null);

    if (!over) return;

    const taskId = String(active.id);
    const task = tasks.find((t) => t.id === taskId);
    if (!task || !canDragTask(task)) return;

    let targetColumnId: ColumnId | null = null;
    const overId = String(over.id);

    if (
      overId === 'todo' ||
      overId === 'in-progress' ||
      overId === 'in-review' ||
      overId === 'done'
    ) {
      targetColumnId = overId as ColumnId;
    } else {
      const overTask = tasks.find((t) => t.id === overId);
      if (overTask) {
        targetColumnId = getColumnForTask(overTask);
      }
    }

    if (!targetColumnId) return;
    const currentColumnId = getColumnForTask(task);

    if (targetColumnId === currentColumnId) return;

    if (targetColumnId === 'done') {
      toast.error('Only manager approval can mark tasks as completed.');
      return;
    }

    if (targetColumnId === 'in-review') {
      onRequestSubmit(task);
      return;
    }

    if (targetColumnId === 'todo') {
      if (currentColumnId === 'in-progress') {
        onUpdateTask({ ...task, status: 'Not Started' });
        toast.success(`Moved "${task.title}" to To Do`);
      }
      return;
    }

    if (targetColumnId === 'in-progress') {
      if (currentColumnId === 'todo') {
        onUpdateTask({
          ...task,
          status: 'In Progress',
          progress: task.progress === 0 ? 10 : task.progress,
        });
        toast.success(`Moved "${task.title}" to In Progress`);
      }
      return;
    }
  };

  return (
    <DndContext
      sensors={sensors}
      onDragStart={handleDragStart}
      onDragEnd={handleDragEnd}
      onDragCancel={() => setActiveTask(null)}
    >
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4 items-start overflow-x-auto pb-4">
        {COLUMNS.map((col) => {
          const colTasks = tasks.filter((t) => getColumnForTask(t) === col.id);
          return (
            <BoardColumn
              key={col.id}
              column={col}
              tasks={colTasks}
              onContinueTask={onContinueTask}
            />
          );
        })}
      </div>

      <DragOverlay>
        {activeTask ? (
          <div className="w-[300px] shadow-2xl rotate-1 scale-102 pointer-events-none opacity-95">
            <TaskCard task={taskToCardData(activeTask)} />
          </div>
        ) : null}
      </DragOverlay>
    </DndContext>
  );
};

export default TaskBoardView;
