import { Employee, Manager, Department, Founder } from '../types/people';

/**
 * Company Founder
 */
export const FOUNDER: Founder = {
  id: 'founder-1',
  userId: '3',
  name: 'David Kim',
  email: 'tarkadesignstudio@gmail.com',
  role: 'founder',
  title: 'Founder & CEO',
};

/**
 * Department Managers
 * Sarah Chen is the active demo manager (login user id 2).
 * Other managers are reserved for future founder department views and never appear in manager screens.
 */
export const MANAGERS: Manager[] = [
  {
    id: 'mgr-1',
    userId: '2',
    name: 'Sarah Chen',
    email: 'prasadbange5@gmail.com',
    role: 'manager',
    title: 'Marketing Department Manager',
    departmentId: 'dept-marketing',
    avatarInitials: 'SC',
    joinDate: '2023-01-15',
    phone: '+1 (555) 345-6789',
  },
  {
    id: 'mgr-2',
    userId: 'user-mgr-web',
    name: 'Marcus Vance',
    email: 'marcus.vance@mint.io',
    role: 'manager',
    title: 'Web Development Manager',
    departmentId: 'dept-web-dev',
    avatarInitials: 'MV',
    joinDate: '2023-03-01',
    phone: '+1 (555) 987-6543',
  },
  {
    id: 'mgr-3',
    userId: 'user-mgr-uiux',
    name: 'Elena Rostova',
    email: 'elena.rostova@mint.io',
    role: 'manager',
    title: 'UI/UX Design Manager',
    departmentId: 'dept-uiux',
    avatarInitials: 'ER',
    joinDate: '2023-04-10',
    phone: '+1 (555) 876-5432',
  },
  {
    id: 'mgr-4',
    userId: 'user-mgr-product',
    name: 'Liam Chen',
    email: 'liam.chen@mint.io',
    role: 'manager',
    title: 'Product Design Manager',
    departmentId: 'dept-product-design',
    avatarInitials: 'LC',
    joinDate: '2023-06-15',
    phone: '+1 (555) 765-4321',
  },
  {
    id: 'mgr-5',
    userId: 'user-mgr-hr',
    name: 'Rachel Adams',
    email: 'rachel.adams@mint.io',
    role: 'manager',
    title: 'HR Department Manager',
    departmentId: 'dept-hr',
    avatarInitials: 'RA',
    joinDate: '2022-11-20',
    phone: '+1 (555) 654-3210',
  },
];

/**
 * Company Departments
 */
export const DEPARTMENTS: Department[] = [
  { id: 'dept-marketing', name: 'Marketing', managerId: 'mgr-1', managerName: 'Sarah Chen' },
  { id: 'dept-web-dev', name: 'Web Development', managerId: 'mgr-2', managerName: 'Marcus Vance' },
  { id: 'dept-uiux', name: 'UI/UX Design', managerId: 'mgr-3', managerName: 'Elena Rostova' },
  { id: 'dept-product-design', name: 'Product Design', managerId: 'mgr-4', managerName: 'Liam Chen' },
  { id: 'dept-hr', name: 'Human Resources', managerId: 'mgr-5', managerName: 'Rachel Adams' },
];

/**
 * Marketing Department Employees
 * All 8 reporting directly to Sarah Chen (mgr-1).
 * sampleOnline is clearly labelled as sample/demo data.
 */
export const EMPLOYEES: Employee[] = [
  {
    id: 'emp-1',
    name: 'Alex Morgan',
    email: 'prasadbange2@gmail.com',
    role: 'Content Designer',
    departmentId: 'dept-marketing',
    managerId: 'mgr-1',
    avatarInitials: 'AM',
    joinDate: '2024-03-15',
    phone: '+1 (555) 234-5678',
    sampleOnline: true, // Sample demo status
  },
  {
    id: 'emp-2',
    name: 'Priya Nair',
    email: 'priya.nair@mint.io',
    role: 'Marketing Specialist',
    departmentId: 'dept-marketing',
    managerId: 'mgr-1',
    avatarInitials: 'PN',
    joinDate: '2024-02-01',
    phone: '+1 (555) 456-7890',
    sampleOnline: true,
  },
  {
    id: 'emp-3',
    name: 'Rohan Mehta',
    email: 'rohan.mehta@mint.io',
    role: 'Social Media Executive',
    departmentId: 'dept-marketing',
    managerId: 'mgr-1',
    avatarInitials: 'RM',
    joinDate: '2024-04-12',
    phone: '+1 (555) 567-8901',
    sampleOnline: false,
  },
  {
    id: 'emp-4',
    name: 'Meera Joshi',
    email: 'meera.joshi@mint.io',
    role: 'Video Editor',
    departmentId: 'dept-marketing',
    managerId: 'mgr-1',
    avatarInitials: 'MJ',
    joinDate: '2024-01-20',
    phone: '+1 (555) 678-9012',
    sampleOnline: true,
  },
  {
    id: 'emp-5',
    name: 'Michael Ross',
    email: 'michael.ross@mint.io',
    role: 'Copywriter',
    departmentId: 'dept-marketing',
    managerId: 'mgr-1',
    avatarInitials: 'MR',
    joinDate: '2024-05-02',
    phone: '+1 (555) 789-0123',
    sampleOnline: false,
  },
  {
    id: 'emp-6',
    name: 'Ananya Rao',
    email: 'ananya.rao@mint.io',
    role: 'SEO Analyst',
    departmentId: 'dept-marketing',
    managerId: 'mgr-1',
    avatarInitials: 'AR',
    joinDate: '2024-03-25',
    phone: '+1 (555) 890-1234',
    sampleOnline: true,
  },
  {
    id: 'emp-7',
    name: 'Kabir Shah',
    email: 'kabir.shah@mint.io',
    role: 'Graphic Designer',
    departmentId: 'dept-marketing',
    managerId: 'mgr-1',
    avatarInitials: 'KS',
    joinDate: '2024-06-10',
    phone: '+1 (555) 901-2345',
    sampleOnline: true,
  },
  {
    id: 'emp-8',
    name: 'Isha Patel',
    email: 'isha.patel@mint.io',
    role: 'Campaign Coordinator',
    departmentId: 'dept-marketing',
    managerId: 'mgr-1',
    avatarInitials: 'IP',
    joinDate: '2024-02-18',
    phone: '+1 (555) 012-3456',
    sampleOnline: false,
  },
];

