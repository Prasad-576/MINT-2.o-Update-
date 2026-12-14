import { LeaveRequest, LeaveBalance, LeaveType } from '../types/leave';
import { z } from 'zod';

export const leaveSchema = z
  .object({
    type: z.enum(['Casual', 'Sick', 'Earned'] as const, {
      required_error: 'Please select a leave category',
    }),
    fromDate: z.string().min(1, 'Start date is required'),
    toDate: z.string().min(1, 'End date is required'),
    halfDay: z.boolean(),
    reason: z
      .string()
      .min(5, 'Reason must be at least 5 characters')
      .max(500, 'Reason cannot exceed 500 characters'),
  })
  .refine((data) => data.toDate >= data.fromDate, {
    message: 'End date cannot be earlier than start date',
    path: ['toDate'],
  });

export type LeaveFormData = z.infer<typeof leaveSchema>;

export interface LeaveRequestInput {
  employeeId: string;
  type: LeaveType;
  fromDate: string;
  toDate: string;
  halfDay: boolean;
  reason: string;
}

export const calculateLeaveDays = (
  fromDate: string,
  toDate: string,
  halfDay: boolean
): number => {
  if (halfDay) return 0.5;

  const start = new Date(fromDate);
  const end = new Date(toDate);
  if (isNaN(start.getTime()) || isNaN(end.getTime()) || end < start) return 0;

  let days = 0;
  const current = new Date(start);

  while (current <= end) {
    const day = current.getDay();
    if (day !== 0 && day !== 6) {
      days++;
    }
    current.setDate(current.getDate() + 1);
  }

  return days;
};

export const datesOverlap = (
  startA: string,
  endA: string,
  startB: string,
  endB: string
): boolean => {
  return startA <= endB && endA >= startB;
};

export const validateLeaveRequest = (
  input: LeaveRequestInput,
  existingRequests: LeaveRequest[],
  balance: LeaveBalance
): { valid: boolean; error?: string; days: number } => {
  const todayStr = new Date().toISOString().split('T')[0];

  if (input.fromDate < todayStr) {
    return { valid: false, error: 'Start date cannot be in the past.', days: 0 };
  }

  if (input.toDate < input.fromDate) {
    return { valid: false, error: 'End date cannot be before start date.', days: 0 };
  }

  if (!input.reason.trim() || input.reason.trim().length < 5) {
    return { valid: false, error: 'Reason must be at least 5 characters.', days: 0 };
  }

  const days = calculateLeaveDays(input.fromDate, input.toDate, input.halfDay);
  if (days <= 0) {
    return { valid: false, error: 'Leave request must cover at least one working day.', days: 0 };
  }

  // Check balance
  const currentAvailable = balance[input.type] || 0;
  if (days > currentAvailable) {
    return {
      valid: false,
      error: `Insufficient ${input.type} leave balance. Requested: ${days} day(s), available: ${currentAvailable} day(s).`,
      days,
    };
  }

  // Check overlap with pending or approved requests
  const hasOverlap = existingRequests.some((req) => {
    if (req.employeeId !== input.employeeId) return false;
    if (req.status !== 'Pending' && req.status !== 'Approved') return false;
    return datesOverlap(input.fromDate, input.toDate, req.fromDate, req.toDate);
  });

  if (hasOverlap) {
    return {
      valid: false,
      error: 'Requested dates overlap with an existing pending or approved leave request.',
      days,
    };
  }

  return { valid: true, days };
};
