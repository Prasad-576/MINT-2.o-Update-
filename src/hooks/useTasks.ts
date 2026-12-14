import { useMemo } from 'react';
import type { Task } from '../types/task';
import { useAppData } from './useAppData';
import { useAuth } from './useAuth';
import { isOverdue, isDueSoon } from '@utils/date';

export interface StatusCounts {
  'Not Started': number;
  'In Progress': number;
  'Waiting Review': number;
  'Changes Requested': number;
  'Approved': number;
  'Rejected': number;
  'Forwarded': number;
  'Completed': number;
  'Cancelled': number;
  active: number;
  pendingReview: number;
  completed: number;
}

export const useTasks = () => {
  const { state, addTask, updateTask } = useAppData();
  const { user } = useAuth();

  const targetEmployeeId = user?.employeeId || 'emp-1';

  const myTasks = useMemo((): Task[] => {
    return state.tasks.filter((t) => t.assigneeId === targetEmployeeId);
  }, [state.tasks, targetEmployeeId]);

  const statusCounts = useMemo<StatusCounts>(() => {
    const counts: StatusCounts = {
      'Not Started': 0,
      'In Progress': 0,
      'Waiting Review': 0,
      'Changes Requested': 0,
      'Approved': 0,
      'Rejected': 0,
      'Forwarded': 0,
      'Completed': 0,
      'Cancelled': 0,
      active: 0,
      pendingReview: 0,
      completed: 0,
    };

    myTasks.forEach((task) => {
      if (counts[task.status] !== undefined) {
        counts[task.status] += 1;
      }
      if (task.status === 'In Progress' || task.status === 'Not Started') {
        counts.active += 1;
      }
      if (
        task.status === 'Waiting Review' ||
        task.status === 'Changes Requested' ||
        task.status === 'Forwarded'
      ) {
        counts.pendingReview += 1;
      }
      if (task.status === 'Completed' || task.status === 'Approved') {
        counts.completed += 1;
      }
    });

    return counts;
  }, [myTasks]);

  const overdueTasks = useMemo(() => {
    return myTasks.filter((t) => isOverdue(t.dueAt, t.status));
  }, [myTasks]);

  const dueSoonTasks = useMemo(() => {
    return myTasks.filter((t) => isDueSoon(t.dueAt, t.status));
  }, [myTasks]);

  return {
    allTasks: state.tasks,
    myTasks,
    statusCounts,
    overdueTasks,
    dueSoonTasks,
    addTask,
    updateTask,
  };
};

