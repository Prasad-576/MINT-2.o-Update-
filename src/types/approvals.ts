export type TimesheetStatus = 'Pending' | 'Approved' | 'Flagged';

/** A manager's decision on one employee-week of time entries. Weeks start on Monday (YYYY-MM-DD). */
export interface TimesheetApproval {
  employeeId: string;
  weekStart: string; // YYYY-MM-DD, local Monday
  status: TimesheetStatus;
  comment?: string;
  decidedAt?: string; // ISO string
  decidedById?: string;
}
