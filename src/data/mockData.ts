// Legacy sample data kept for employee and founder widgets not yet moved to the store.
import { DEPARTMENTS } from './people';

export interface Employee {
  id: string;
  name: string;
  role: string;
  departmentId: string;
  avatarInitials: string;
  activeTasks: number;
  completedTasks: number;
  onTimePerformance: number; // percentage
  attendance?: number;
}

export interface Department {
  id: string;
  name: string;
  managerName?: string;
}

// Derived from the single roster in people.ts so ids and manager names never drift.
export const mockDepartments: Department[] = DEPARTMENTS.map(({ id, name, managerName }) => ({
  id,
  name,
  managerName,
}));

export const mockEmployees: Employee[] = [
  {
    id: 'emp-1',
    name: 'Alex Morgan',
    role: 'Content Designer',
    departmentId: 'dept-marketing',
    avatarInitials: 'AM',
    activeTasks: 4,
    completedTasks: 37,
    onTimePerformance: 98,
    attendance: 97,
  },
  {
    id: 'emp-2',
    name: 'Priya Nair',
    role: 'Marketing Specialist',
    departmentId: 'dept-marketing',
    avatarInitials: 'PN',
    activeTasks: 2,
    completedTasks: 41,
    onTimePerformance: 92,
    attendance: 95,
  },
  {
    id: 'emp-3',
    name: 'Rohan Mehta',
    role: 'Social Media Executive',
    departmentId: 'dept-marketing',
    avatarInitials: 'RM',
    activeTasks: 2,
    completedTasks: 18,
    onTimePerformance: 88,
    attendance: 99,
  },
  {
    id: 'emp-4',
    name: 'Meera Joshi',
    role: 'Video Editor',
    departmentId: 'dept-marketing',
    avatarInitials: 'MJ',
    activeTasks: 2,
    completedTasks: 55,
    onTimePerformance: 95,
    attendance: 98,
  },
  {
    id: 'emp-5',
    name: 'Michael Ross',
    role: 'Copywriter',
    departmentId: 'dept-marketing',
    avatarInitials: 'MR',
    activeTasks: 2,
    completedTasks: 22,
    onTimePerformance: 90,
    attendance: 96,
  }
];

export interface Attachment {
  name: string;
  type: 'image' | 'pdf' | 'doc' | 'link' | 'figma';
  sizeOrDomain: string; // e.g. "2.4 MB" or "figma.com"
}
