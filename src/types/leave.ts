export type LeaveType = 'Casual' | 'Sick' | 'Earned';

export type LeaveStatus = 'Pending' | 'Approved' | 'Rejected' | 'Cancelled';

export interface LeaveRequest {
  id: string;
  employeeId: string;
  type: LeaveType;
  fromDate: string; // YYYY-MM-DD
  toDate: string; // YYYY-MM-DD
  halfDay: boolean;
  reason: string;
  status: LeaveStatus;
  createdAt: string; // ISO string
  decidedAt?: string; // ISO string
  decidedById?: string;
  decisionComment?: string;
}

export interface LeaveBalance {
  Casual: number;
  Sick: number;
  Earned: number;
}

