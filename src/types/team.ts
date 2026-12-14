/**
 * Manager-side people records. OneOnOneNote is private to its author:
 * only teamService.notesFor() reads it, and only for the authoring manager.
 */
export interface OneOnOneNote {
  id: string;
  employeeId: string;
  authorId: string; // manager id
  date: string; // ISO string
  text: string;
  private: true;
  updatedAt?: string; // ISO string
}

export type GoalStatus = 'On Track' | 'At Risk' | 'Done';

export interface Goal {
  id: string;
  employeeId: string;
  title: string;
  dueDate: string; // ISO string
  progress: number; // 0 to 100
  status: GoalStatus;
  createdById: string;
}

export interface Kudos {
  id: string;
  employeeId: string;
  fromId: string;
  message: string;
  createdAt: string; // ISO string
}
