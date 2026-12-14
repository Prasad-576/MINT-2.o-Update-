import { TaskStatus } from '../types/task';

/**
 * Status colours for the donut, following the app convention (green = done,
 * indigo = in progress, amber = waiting...). Validated with the dataviz palette
 * checker in this order (lightness, chroma, CVD and contrast all pass).
 * Not Started uses sky instead of gray so it stays distinguishable.
 */
export const STATUS_CHART_COLOR: Record<TaskStatus, string> = {
  Completed: '#16a34a',
  'In Progress': '#4f46e5',
  'Waiting Review': '#d97706',
  Forwarded: '#9333ea',
  'Changes Requested': '#ea580c',
  'Not Started': '#0284c7',
  Rejected: '#dc2626',
  Approved: '#0d9488',
  Cancelled: '#6b7280',
};
export const STATUS_CHART_ORDER: TaskStatus[] = ['Completed', 'In Progress', 'Waiting Review', 'Forwarded', 'Changes Requested', 'Not Started', 'Rejected', 'Approved', 'Cancelled'];

/** Single-series charts use the teal theme. */
export const SERIES_TEAL = '#0d9488';
export const SERIES_INDIGO = '#4f46e5';
