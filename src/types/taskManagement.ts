import { Priority, Recurrence } from './task';

/** A reusable task blueprint saved by a manager. */
export interface TaskTemplate {
  id: string;
  ownerId: string; // manager id
  name: string;
  title: string;
  project: string;
  priority: Priority;
  description: string;
  subtasks: string[];
  recurrence: Recurrence;
  createdAt: string; // ISO string
}

export type ExtensionRequestStatus = 'Pending' | 'Approved' | 'Declined';

/** An employee's request to move a task deadline. */
export interface ExtensionRequest {
  id: string;
  taskId: string;
  employeeId: string;
  requestedDueAt: string; // ISO string
  reason: string;
  status: ExtensionRequestStatus;
  createdAt: string; // ISO string
  decidedAt?: string; // ISO string
  decidedById?: string;
  comment?: string;
}
