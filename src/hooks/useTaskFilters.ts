import { useMemo, useCallback } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Task, Priority } from '../types/task';
import { TaskTab, TaskSortOption } from '../components/Dashboard/TaskToolbar';
import { personName } from '@utils/people';
import { isOverdue } from '@utils/date';

const PRIORITY_ORDER: Record<Priority, number> = {
  High: 3,
  Medium: 2,
  Low: 1,
};

export const getAssignerName = (task: Task): string =>
  personName(task.assignedById, task.assignedById);

export const useTaskFilters = (tasks: Task[], storedView?: 'list' | 'board') => {
  const [searchParams, setSearchParams] = useSearchParams();

  const activeTab = (searchParams.get('tab') as TaskTab) || 'All';
  const searchQuery = searchParams.get('q') || '';
  const sortOption = (searchParams.get('sort') as TaskSortOption) || 'due';
  const priorityFilter = searchParams.get('priority') || 'All';
  const projectFilter = searchParams.get('project') || 'All';
  const assignedByFilter = searchParams.get('assignedBy') || 'All';
  const viewMode = (searchParams.get('view') as 'list' | 'board') || storedView || 'list';
  const isOverdueFilter = searchParams.get('overdue') === 'true';

  const updateParams = useCallback(
    (updates: Record<string, string | null>) => {
      const nextParams = new URLSearchParams(searchParams);
      Object.entries(updates).forEach(([key, val]) => {
        if (!val || val === 'All' || (key === 'sort' && val === 'due')) {
          nextParams.delete(key);
        } else {
          nextParams.set(key, val);
        }
      });
      setSearchParams(nextParams, { replace: true });
    },
    [searchParams, setSearchParams]
  );

  const setTab = (tab: TaskTab) => updateParams({ tab: tab === 'All' ? null : tab, overdue: null });
  const setSearch = (q: string) => updateParams({ q: q.trim() === '' ? null : q });
  const setSort = (sort: TaskSortOption) => updateParams({ sort: sort === 'due' ? null : sort });
  const setPriority = (p: string) => updateParams({ priority: p === 'All' ? null : p });
  const setProject = (proj: string) => updateParams({ project: proj === 'All' ? null : proj });
  const setAssignedBy = (a: string) => updateParams({ assignedBy: a === 'All' ? null : a });
  const setViewMode = (v: 'list' | 'board') => updateParams({ view: v === storedView ? null : v });

  const clearFilters = () => {
    const nextParams = new URLSearchParams();
    if (searchParams.has('view')) {
      nextParams.set('view', searchParams.get('view')!);
    }
    setSearchParams(nextParams, { replace: true });
  };

  const availableProjects = useMemo(() => {
    return Array.from(new Set(tasks.map((t) => t.project))).sort();
  }, [tasks]);

  const availableAssigners = useMemo(() => {
    return Array.from(new Set(tasks.map(getAssignerName))).sort();
  }, [tasks]);

  const filteredTasks = useMemo(() => {
    let list = [...tasks];

    if (isOverdueFilter) {
      list = list.filter((t) => isOverdue(t.dueAt, t.status));
    }

    if (activeTab === 'Active') {
      list = list.filter((t) => t.status === 'In Progress' || t.status === 'Not Started');
    } else if (activeTab === 'Pending') {
      list = list.filter(
        (t) =>
          t.status === 'Waiting Review' ||
          t.status === 'Changes Requested' ||
          t.status === 'Forwarded'
      );
    } else if (activeTab === 'Completed') {
      list = list.filter((t) => t.status === 'Completed' || t.status === 'Approved');
    }

    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      list = list.filter(
        (t) =>
          t.title.toLowerCase().includes(q) ||
          t.project.toLowerCase().includes(q) ||
          t.department.toLowerCase().includes(q) ||
          t.description.toLowerCase().includes(q)
      );
    }

    if (priorityFilter !== 'All') {
      list = list.filter((t) => t.priority === priorityFilter);
    }

    if (projectFilter !== 'All') {
      list = list.filter((t) => t.project === projectFilter);
    }

    if (assignedByFilter !== 'All') {
      list = list.filter((t) => getAssignerName(t) === assignedByFilter);
    }

    list.sort((a, b) => {
      switch (sortOption) {
        case 'due':
          return new Date(a.dueAt).getTime() - new Date(b.dueAt).getTime();
        case 'priority':
          return PRIORITY_ORDER[b.priority] - PRIORITY_ORDER[a.priority];
        case 'recent':
          return new Date(b.assignedAt).getTime() - new Date(a.assignedAt).getTime();
        case 'progress':
          return b.progress - a.progress;
        default:
          return 0;
      }
    });

    return list;
  }, [tasks, activeTab, isOverdueFilter, searchQuery, priorityFilter, projectFilter, assignedByFilter, sortOption]);

  const hasActiveFilters = Boolean(
    activeTab !== 'All' ||
      isOverdueFilter ||
      searchQuery.trim() !== '' ||
      priorityFilter !== 'All' ||
      projectFilter !== 'All' ||
      assignedByFilter !== 'All' ||
      sortOption !== 'due'
  );

  return {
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
  };
};

