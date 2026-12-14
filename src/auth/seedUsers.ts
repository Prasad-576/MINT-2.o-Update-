import { User } from '../types/user';

/**
 * Demo-only seed users and credentials for front-end simulation.
 * Marked demo-only: these credentials must never be used with real secrets.
 */
export interface SeedUserCredential extends User {
  password: string;
}

export const SEED_USERS: SeedUserCredential[] = [
  {
    id: '3',
    email: 'tarkadesignstudio@gmail.com',
    role: 'founder',
    name: 'David Kim',
    password: '1234567890',
  },
  {
    id: '2',
    email: 'prasadbange5@gmail.com',
    role: 'manager',
    name: 'Sarah Chen',
    password: '123456789',
    employeeId: 'mgr-1',
    departmentId: 'dept-marketing',
    department: 'Marketing',
  },
  {
    id: '1',
    email: 'prasadbange2@gmail.com',
    role: 'employee',
    name: 'Alex Morgan',
    password: '12345678',
    employeeId: 'emp-1',
    managerId: 'mgr-1',
    departmentId: 'dept-marketing',
    department: 'Marketing',
  },
];

