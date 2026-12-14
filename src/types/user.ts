export interface User {
  id: string;
  email: string;
  role: 'employee' | 'manager' | 'founder';
  name: string;
  employeeId?: string;
  managerId?: string;
  departmentId?: string;
  phone?: string;
  bio?: string;
  avatar?: string;
  skills?: string[];
  department?: string;
  joinDate?: string;
  managerName?: string;
  earnedBadges?: string[];
  /** Manager profile only. */
  title?: string;
  /** Manager profile only, free text such as "Mon–Fri, 9:00–17:30". */
  workingHours?: string;
}

