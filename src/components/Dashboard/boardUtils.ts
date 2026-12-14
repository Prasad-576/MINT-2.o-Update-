import { CircleDot, Clock, Eye, CheckCircle2 } from 'lucide-react';
import { Task } from '../../types/task';

export type ColumnId = 'todo' | 'in-progress' | 'in-review' | 'done';

export interface ColumnDef {
  id: ColumnId;
  title: string;
  icon: typeof CircleDot;
  badgeBg: string;
  emptyText: string;
  isDropDisabled?: boolean;
}

export const COLUMNS: ColumnDef[] = [
  {
    id: 'todo',
    title: 'To Do',
    icon: CircleDot,
    badgeBg: 'bg-gray-100 text-gray-700',
    emptyText: 'No tasks to do',
  },
  {
    id: 'in-progress',
    title: 'In Progress',
    icon: Clock,
    badgeBg: 'bg-indigo-50 text-indigo-700',
    emptyText: 'No tasks in progress',
  },
  {
    id: 'in-review',
    title: 'In Review',
    icon: Eye,
    badgeBg: 'bg-amber-50 text-amber-700',
    emptyText: 'No tasks in review',
  },
  {
    id: 'done',
    title: 'Done',
    icon: CheckCircle2,
    badgeBg: 'bg-emerald-50 text-emerald-700',
    emptyText: 'No completed tasks',
    isDropDisabled: true,
  },
];

export const getColumnForTask = (task: Task): ColumnId => {
  if (task.status === 'Not Started') return 'todo';
  if (task.status === 'In Progress' || task.status === 'Changes Requested') return 'in-progress';
  if (task.status === 'Waiting Review' || task.status === 'Forwarded') {
    return 'in-review';
  }
  return 'done';
};

export const canDragTask = (task: Task): boolean => {
  return (
    task.status === 'Not Started' ||
    task.status === 'In Progress' ||
    task.status === 'Changes Requested'
  );
};

