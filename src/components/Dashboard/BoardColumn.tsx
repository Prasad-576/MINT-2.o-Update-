import { useDraggable, useDroppable } from '@dnd-kit/core';
import { Task } from '../../types/task';
import TaskCard, { taskToCardData } from './TaskCard';
import { CheckSquare } from 'lucide-react';
import { ColumnDef, canDragTask } from './boardUtils';

interface DraggableCardProps {
  task: Task;
  onContinue: () => void;
}

export const DraggableCard = ({ task, onContinue }: DraggableCardProps) => {
  const isDraggable = canDragTask(task);
  const { attributes, listeners, setNodeRef, transform, isDragging } = useDraggable({
    id: task.id,
    disabled: !isDraggable,
  });

  const style = transform
    ? {
        transform: `translate3d(${transform.x}px, ${transform.y}px, 0)`,
      }
    : undefined;

  const cardData = taskToCardData(task);

  return (
    <div
      ref={setNodeRef}
      style={style}
      {...attributes}
      {...listeners}
      tabIndex={isDraggable ? 0 : undefined}
      aria-label={`${task.title}. ${
        isDraggable
          ? 'Draggable card. Press space to lift and arrow keys to move.'
          : 'Read-only card.'
      }`}
      className={`touch-none select-none transition-shadow ${
        isDragging
          ? 'opacity-30'
          : isDraggable
          ? 'cursor-grab active:cursor-grabbing focus:outline-none focus:ring-2 focus:ring-teal-primary/40 rounded-xl'
          : 'cursor-default'
      }`}
    >
      <TaskCard
        task={cardData}
        onContinue={onContinue}
        className={isDragging ? 'shadow-md ring-2 ring-teal-primary/30' : ''}
      />
    </div>
  );
};

export interface BoardColumnProps {
  column: ColumnDef;
  tasks: Task[];
  onContinueTask: (task: Task) => void;
}

export const BoardColumn = ({ column, tasks, onContinueTask }: BoardColumnProps) => {
  const { setNodeRef, isOver } = useDroppable({
    id: column.id,
    disabled: column.isDropDisabled,
  });

  const Icon = column.icon;

  return (
    <div className="flex flex-col flex-1 min-w-[280px]">
      <div className="flex items-center justify-between px-2 py-1.5 mb-2.5">
        <div className="flex items-center gap-2">
          <Icon size={14} className="text-gray-500" aria-hidden="true" />
          <h2 className="text-[13px] font-bold text-gray-800">{column.title}</h2>
          <span className={`text-[11px] font-bold px-2 py-0.5 rounded-full ${column.badgeBg}`}>
            {tasks.length}
          </span>
        </div>
        {column.isDropDisabled && (
          <span className="text-[10px] font-medium text-gray-400">Manager approval</span>
        )}
      </div>

      <div
        ref={setNodeRef}
        className={`flex-1 flex flex-col gap-3 p-3 rounded-xl bg-gray-50/70 border transition-colors min-h-[460px] ${
          isOver
            ? 'border-teal-primary bg-teal-50/20 ring-2 ring-teal-primary/20'
            : 'border-gray-200/70'
        }`}
      >
        {tasks.map((task) => (
          <DraggableCard
            key={task.id}
            task={task}
            onContinue={() => onContinueTask(task)}
          />
        ))}

        {tasks.length === 0 && (
          <div className="flex flex-col items-center justify-center p-6 text-center border border-dashed border-gray-200 rounded-xl bg-white/50 h-36 my-auto">
            <CheckSquare size={16} className="text-gray-400 mb-1.5" />
            <p className="text-[12px] font-semibold text-gray-500">{column.emptyText}</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default BoardColumn;
