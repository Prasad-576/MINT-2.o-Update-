/**
 * Types for People, Roles, and Department structures in MINT.
 */

export interface Employee {
  id: string;
  name: string;
  email: string;
  role: string;
  departmentId: string;
  managerId: string;
  avatarInitials: string;
  joinDate: string;
  phone: string;
  /** Sample online availability state for frontend demonstration */
  sampleOnline: boolean;
}

export interface Manager {
  id: string; // e.g. 'mgr-1'
  userId: string; // Login user id (e.g. '2')
  name: string;
  email: string;
  role: 'manager';
  title: string;
  departmentId: string;
  avatarInitials: string;
  joinDate: string;
  phone: string;
}

export interface Department {
  id: string;
  name: string;
  managerId: string;
  managerName: string;
}

export interface Founder {
  id: string;
  userId: string;
  name: string;
  email: string;
  role: 'founder';
  title: string;
}

