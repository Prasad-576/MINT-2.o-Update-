export type Priority = 'High' | 'Medium' | 'Low';

export type TaskStatus =
  | 'Not Started'
  | 'In Progress'
  | 'Waiting Review'
  | 'Changes Requested'
  | 'Approved'
  | 'Rejected'
  | 'Forwarded'
  | 'Completed'
  | 'Cancelled';

export type Recurrence = 'none' | 'weekly' | 'monthly';

export interface ExtensionHistoryEntry {
  at: string; // ISO string
  byId: string;
  from: string; // ISO string, previous dueAt
  to: string; // ISO string, new dueAt
  reason: string;
}

/** File metadata only. File contents are never stored. */
export interface TaskAttachment {
  name: string;
  type: string;
  size: string;
}

export interface Subtask {
  id: string;
  title: string;
  done: boolean;
}

export interface TaskComment {
  id: string;
  authorId: string;
  body: string;
  createdAt: string; // ISO string
}

export interface TimeEntry {
  id: string;
  startedAt: string; // ISO string
  endedAt?: string; // ISO string
  minutes?: number;
  note?: string;
}

export interface TaskActivity {
  id: string;
  type: 'status_change' | 'submission' | 'comment' | 'subtask' | 'time_entry';
  description: string;
  at: string; // ISO string
  byId?: string;
}

export interface Task {
  id: string;
  title: string;
  description: string;
  project: string;
  department: string;
  priority: Priority;
  status: TaskStatus;
  progress: number; // 0 to 100
  assignedById: string;
  assigneeId: string;
  assignedAt: string; // ISO string
  dueAt: string; // ISO string
  createdAt: string; // ISO string
  subtasks?: Subtask[];
  comments?: TaskComment[];
  timeEntries?: TimeEntry[];
  activities?: TaskActivity[];
  /** Shared by all tasks created in one multi-assignee assignment. */
  groupId?: string;
  templateId?: string;
  recurrence?: Recurrence;
  /** Set on the next occurrence of a recurring task, pointing at the one it follows. */
  recurrenceParentId?: string;
  /** Drafts live in the taskDrafts slice, never in tasks. */
  isDraft: boolean;
  /** Draft only: employees picked so far. */
  draftAssigneeIds?: string[];
  attachments?: TaskAttachment[];
  links?: string[];
  editedAt?: string; // ISO string
  cancelledAt?: string; // ISO string
  cancelReason?: string;
  extensionHistory: ExtensionHistoryEntry[];
}
