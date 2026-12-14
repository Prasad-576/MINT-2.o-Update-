import { useState } from 'react';
import {
  DndContext,
  closestCenter,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
  DragEndEvent,
} from '@dnd-kit/core';
import {
  arrayMove,
  SortableContext,
  sortableKeyboardCoordinates,
  useSortable,
  verticalListSortingStrategy,
} from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { Task, Subtask } from '../../../types/task';
import { useAppData } from '@hooks/useAppData';
import {
  Plus,
  Trash2,
  Edit2,
  Check,
  X,
  GripVertical,
  CheckCircle2,
  Circle,
  ListTodo,
} from 'lucide-react';
import Button from '../../Common/Button';
import ProgressBar from '../../Common/ProgressBar';

interface SortableSubtaskItemProps {
  subtask: Subtask;
  onToggle: (done: boolean) => void;
  onEdit: (title: string) => void;
  onDelete: () => void;
}

const SortableSubtaskItem = ({
  subtask,
  onToggle,
  onEdit,
  onDelete,
}: SortableSubtaskItemProps) => {
  const [isEditing, setIsEditing] = useState(false);
  const [editTitle, setEditTitle] = useState(subtask.title);

  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: subtask.id });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
  };

  const handleSaveEdit = () => {
    if (editTitle.trim() && editTitle.trim() !== subtask.title) {
      onEdit(editTitle.trim());
    }
    setIsEditing(false);
  };

  return (
    <div
      ref={setNodeRef}
      style={style}
      className={`group flex items-center justify-between gap-2.5 p-2.5 bg-white rounded-xl border transition-all text-xs ${
        isDragging
          ? 'opacity-40 shadow-lg border-teal-primary ring-2 ring-teal-primary/20 z-10'
          : subtask.done
            ? 'bg-gray-50/70 border-gray-100 text-gray-400'
            : 'border-gray-200 hover:border-gray-300 shadow-2xs'
      }`}
    >
      {/* Drag handle */}
      <button
        type="button"
        {...attributes}
        {...listeners}
        aria-label="Reorder subtask"
        className="text-gray-300 hover:text-gray-600 cursor-grab active:cursor-grabbing p-1 rounded transition-colors touch-none"
      >
        <GripVertical size={14} />
      </button>

      {/* Checkbox */}
      <button
        type="button"
        onClick={() => onToggle(!subtask.done)}
        className="shrink-0 text-teal-primary hover:text-teal-hover transition-colors"
        aria-label={subtask.done ? 'Mark subtask as incomplete' : 'Mark subtask as complete'}
      >
        {subtask.done ? (
          <CheckCircle2 size={16} className="text-teal-primary" />
        ) : (
          <Circle size={16} className="text-gray-300 hover:text-gray-400" />
        )}
      </button>

      {/* Content / Edit input */}
      <div className="flex-1 min-w-0">
        {isEditing ? (
          <div className="flex items-center gap-1.5">
            <input
              type="text"
              value={editTitle}
              autoFocus
              onChange={(e) => setEditTitle(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') handleSaveEdit();
                if (e.key === 'Escape') setIsEditing(false);
              }}
              className="flex-1 text-xs px-2 py-1 border border-teal-300 rounded focus:outline-none focus:ring-1 focus:ring-teal-primary"
            />
            <button
              type="button"
              onClick={handleSaveEdit}
              className="text-teal-primary hover:text-teal-hover p-1"
              aria-label="Save changes"
            >
              <Check size={14} />
            </button>
            <button
              type="button"
              onClick={() => setIsEditing(false)}
              className="text-gray-400 hover:text-gray-600 p-1"
              aria-label="Cancel editing"
            >
              <X size={14} />
            </button>
          </div>
        ) : (
          <span
            onDoubleClick={() => setIsEditing(true)}
            className={`font-medium block truncate ${
              subtask.done ? 'line-through text-gray-400' : 'text-gray-800'
            }`}
          >
            {subtask.title}
          </span>
        )}
      </div>

      {/* Action buttons */}
      {!isEditing && (
        <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
          <button
            type="button"
            onClick={() => {
              setEditTitle(subtask.title);
              setIsEditing(true);
            }}
            aria-label="Edit subtask"
            className="text-gray-400 hover:text-teal-primary p-1 rounded"
          >
            <Edit2 size={13} />
          </button>
          <button
            type="button"
            onClick={onDelete}
            aria-label="Delete subtask"
            className="text-gray-400 hover:text-red-500 p-1 rounded"
          >
            <Trash2 size={13} />
          </button>
        </div>
      )}
    </div>
  );
};

export const TaskSubtasksTab = ({ task }: { task: Task }) => {
  const { addSubtask, updateSubtask, deleteSubtask, reorderSubtasks } = useAppData();
  const [newTitle, setNewTitle] = useState('');

  const subtasks = task.subtasks || [];
  const doneCount = subtasks.filter((s) => s.done).length;
  const totalCount = subtasks.length;
  const progressPercent = totalCount > 0 ? Math.round((doneCount / totalCount) * 100) : 0;

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 4 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates })
  );

  const handleAdd = () => {
    if (!newTitle.trim()) return;
    addSubtask(task.id, newTitle.trim());
    setNewTitle('');
  };

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;
    if (over && active.id !== over.id) {
      const oldIndex = subtasks.findIndex((s) => s.id === active.id);
      const newIndex = subtasks.findIndex((s) => s.id === over.id);
      reorderSubtasks(task.id, arrayMove(subtasks, oldIndex, newIndex));
    }
  };

  return (
    <div className="space-y-4">
      {/* Header and Progress Summary */}
      <div className="bg-gray-50/80 p-3.5 rounded-xl border border-gray-100">
        <div className="flex items-center justify-between mb-2 text-xs">
          <span className="font-bold text-gray-800">
            {totalCount > 0
              ? `${doneCount} of ${totalCount} subtasks completed (${progressPercent}%)`
              : 'No subtasks created'}
          </span>
          {totalCount > 0 && (
            <span className="font-semibold text-teal-primary">{progressPercent}%</span>
          )}
        </div>
        <ProgressBar progress={progressPercent} height="h-2" />
        <p className="text-[10px] text-gray-400 mt-2">
          Note: When a task has subtasks, progress automatically equals the share ticked.
        </p>
      </div>

      {/* Add Subtask Input */}
      <div className="flex gap-2">
        <input
          type="text"
          value={newTitle}
          onChange={(e) => setNewTitle(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Enter') {
              e.preventDefault();
              handleAdd();
            }
          }}
          placeholder="Add a new subtask (press Enter)..."
          className="flex-1 text-xs px-3 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-primary/30 focus:border-teal-primary bg-white text-gray-800 placeholder-gray-400"
        />
        <Button
          type="button"
          onClick={handleAdd}
          disabled={!newTitle.trim()}
          variant="primary"
          className="text-xs px-3 py-2 flex items-center gap-1.5 shadow-sm"
        >
          <Plus size={14} /> Add
        </Button>
      </div>

      {/* Sortable Subtasks List */}
      <DndContext
        sensors={sensors}
        collisionDetection={closestCenter}
        onDragEnd={handleDragEnd}
      >
        <SortableContext items={subtasks.map((s) => s.id)} strategy={verticalListSortingStrategy}>
          <div className="space-y-2">
            {subtasks.map((subtask) => (
              <SortableSubtaskItem
                key={subtask.id}
                subtask={subtask}
                onToggle={(done) => updateSubtask(task.id, subtask.id, undefined, done)}
                onEdit={(title) => updateSubtask(task.id, subtask.id, title)}
                onDelete={() => deleteSubtask(task.id, subtask.id)}
              />
            ))}
          </div>
        </SortableContext>
      </DndContext>

      {subtasks.length === 0 && (
        <div className="text-center py-10 bg-gray-50/50 rounded-xl border border-dashed border-gray-200 text-gray-400">
          <ListTodo size={20} className="mx-auto mb-2 opacity-50" />
          <p className="text-xs font-semibold text-gray-700 mb-0.5">No subtasks yet</p>
          <p className="text-[11px] text-gray-400">Break this task into smaller steps using the input above.</p>
        </div>
      )}
    </div>
  );
};

export default TaskSubtasksTab;

