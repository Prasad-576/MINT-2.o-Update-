import { useCallback, useMemo } from 'react';
import { useSearchParams } from 'react-router-dom';
import { useTeam } from './useTeam';
import { useAppData } from './useAppData';
import { Submission, SubmissionStatus } from '../types/submission';
import { Task, Priority } from '../types/task';
import { Employee } from '../types/people';
import { PRIORITY_RANK } from '@utils/reviewStatus';
import { inWaitingBand, WaitingBand } from '@utils/attention';
import { useManagerSettings } from './useManagerSettings';

export type ReviewTab = 'waiting' | 'changes' | 'forwarded' | 'approved' | 'rejected' | 'all';
export type ReviewSort = 'oldest' | 'newest' | 'priority' | 'deadline';

export const REVIEW_TABS: { key: ReviewTab; label: string; status?: SubmissionStatus }[] = [
  { key: 'waiting', label: 'Waiting', status: 'Waiting Review' },
  { key: 'changes', label: 'Changes Requested', status: 'Changes Requested' },
  { key: 'forwarded', label: 'Forwarded', status: 'Forwarded' },
  { key: 'approved', label: 'Approved', status: 'Approved' },
  { key: 'rejected', label: 'Rejected', status: 'Rejected' },
  { key: 'all', label: 'All' },
];

export interface ReviewRow {
  submission: Submission;
  task?: Task;
  employee?: Employee;
}

export interface ReviewFilters {
  tab: ReviewTab;
  q: string;
  emp: string;
  priority: '' | Priority;
  project: string;
  from: string; // yyyy-mm-dd
  to: string; // yyyy-mm-dd
  sort: ReviewSort;
  sel: string; // selected submission id
  /** Waiting-time band from the dashboard Attention panel (uses the manager's thresholds). */
  wait: '' | WaitingBand;
}

const TAB_KEYS = REVIEW_TABS.map((t) => t.key);
const SORTS: ReviewSort[] = ['oldest', 'newest', 'priority', 'deadline'];

const time = (iso?: string) => (iso ? new Date(iso).getTime() : Number.POSITIVE_INFINITY);

/** Review center filters, kept in the URL query string so views are shareable. */
export const useReviewFilters = () => {
  const [params, setParams] = useSearchParams();
  const { teamSubmissions, teamEmployees } = useTeam();
  const { state } = useAppData();
  const { settings } = useManagerSettings();

  const filters: ReviewFilters = useMemo(() => {
    const tab = params.get('tab') as ReviewTab | null;
    const sort = params.get('sort') as ReviewSort | null;
    const priority = params.get('priority');
    const wait = params.get('wait');
    return {
      tab: tab && TAB_KEYS.includes(tab) ? tab : 'waiting',
      q: params.get('q') ?? '',
      emp: params.get('emp') ?? '',
      priority: priority === 'High' || priority === 'Medium' || priority === 'Low' ? priority : '',
      project: params.get('project') ?? '',
      from: params.get('from') ?? '',
      to: params.get('to') ?? '',
      sort: sort && SORTS.includes(sort) ? sort : 'oldest',
      sel: params.get('sel') ?? '',
      wait: wait === 'amber' || wait === 'red' ? wait : '',
    };
  }, [params]);

  const setFilter = useCallback(
    (key: keyof ReviewFilters, value: string) => {
      setParams(
        (prev) => {
          const next = new URLSearchParams(prev);
          if (value) next.set(key, value);
          else next.delete(key);
          return next;
        },
        { replace: key !== 'sel' && key !== 'tab' }
      );
    },
    [setParams]
  );

  const allRows: ReviewRow[] = useMemo(() => {
    return teamSubmissions.map((submission) => ({
      submission,
      task: state.tasks.find((t) => t.id === submission.taskId),
      employee: teamEmployees.find((e) => e.id === submission.employeeId),
    }));
  }, [teamSubmissions, teamEmployees, state.tasks]);

  const projects = useMemo(
    () => Array.from(new Set(allRows.map((r) => r.task?.project).filter((p): p is string => !!p))).sort(),
    [allRows]
  );

  // Search and filters apply to every tab; the tab then narrows by status.
  const filteredRows = useMemo(() => {
    const q = filters.q.trim().toLowerCase();
    const fromMs = filters.from ? new Date(`${filters.from}T00:00:00`).getTime() : null;
    const toMs = filters.to ? new Date(`${filters.to}T23:59:59.999`).getTime() : null;
    const now = Date.now();
    return allRows.filter(({ submission, task, employee }) => {
      if (q) {
        const haystack = [task?.title, task?.project, employee?.name].join(' ').toLowerCase();
        if (!haystack.includes(q)) return false;
      }
      if (filters.emp && submission.employeeId !== filters.emp) return false;
      if (filters.priority && task?.priority !== filters.priority) return false;
      if (filters.project && task?.project !== filters.project) return false;
      const submittedMs = new Date(submission.submittedAt).getTime();
      if (fromMs !== null && submittedMs < fromMs) return false;
      if (toMs !== null && submittedMs > toMs) return false;
      if (filters.wait && !inWaitingBand(submission, filters.wait, settings, now)) return false;
      return true;
    });
  }, [allRows, filters.q, filters.emp, filters.priority, filters.project, filters.from, filters.to, filters.wait, settings]);

  const counts = useMemo(() => {
    const result = {} as Record<ReviewTab, number>;
    REVIEW_TABS.forEach(({ key, status }) => {
      result[key] = status
        ? filteredRows.filter((r) => r.submission.status === status).length
        : filteredRows.length;
    });
    return result;
  }, [filteredRows]);

  const rows = useMemo(() => {
    const status = REVIEW_TABS.find((t) => t.key === filters.tab)?.status;
    const list = status ? filteredRows.filter((r) => r.submission.status === status) : [...filteredRows];
    const submitted = (r: ReviewRow) => time(r.submission.submittedAt);
    switch (filters.sort) {
      case 'newest':
        return list.sort((a, b) => submitted(b) - submitted(a));
      case 'priority':
        return list.sort(
          (a, b) =>
            (b.task ? PRIORITY_RANK[b.task.priority] : 0) - (a.task ? PRIORITY_RANK[a.task.priority] : 0) ||
            submitted(a) - submitted(b)
        );
      case 'deadline':
        return list.sort((a, b) => time(a.task?.dueAt) - time(b.task?.dueAt));
      default:
        return list.sort((a, b) => submitted(a) - submitted(b));
    }
  }, [filteredRows, filters.tab, filters.sort]);

  const hasActiveFilters = Boolean(
    filters.q || filters.emp || filters.priority || filters.project || filters.from || filters.to || filters.wait
  );

  const clearFilters = useCallback(() => {
    setParams(
      (prev) => {
        const next = new URLSearchParams();
        ['tab', 'sort', 'sel'].forEach((k) => {
          const v = prev.get(k);
          if (v) next.set(k, v);
        });
        return next;
      },
      { replace: true }
    );
  }, [setParams]);

  return { filters, setFilter, clearFilters, hasActiveFilters, rows, counts, projects, teamEmployees };
};
