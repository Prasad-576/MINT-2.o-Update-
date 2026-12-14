import { AttendanceRecord, Holiday } from '../types/attendance';
import { LeaveRequest, LeaveBalance } from '../types/leave';

/**
 * Generates sample holidays, 20 working days of attendance history,
 * initial leave balances (Casual 12, Sick 8, Earned 15), and sample leave requests.
 * All sample data is explicitly documented for demo purposes.
 */
export const createSeedAttendance = (today: Date) => {
  const currentYear = today.getFullYear();

  // Sample official company holidays across the calendar year
  const holidays: Holiday[] = [
    { id: 'hol-1', name: "New Year's Day", date: `${currentYear}-01-01`, type: 'Public' },
    { id: 'hol-2', name: 'Republic Day', date: `${currentYear}-01-26`, type: 'National' },
    { id: 'hol-3', name: 'Good Friday', date: `${currentYear}-04-03`, type: 'Public' },
    { id: 'hol-4', name: 'Labor Day', date: `${currentYear}-05-01`, type: 'Public' },
    { id: 'hol-5', name: 'Independence Day', date: `${currentYear}-08-15`, type: 'National' },
    { id: 'hol-6', name: 'Thanksgiving', date: `${currentYear}-11-26`, type: 'Company' },
    { id: 'hol-7', name: 'Christmas Day', date: `${currentYear}-12-25`, type: 'Public' },
  ];

  // Initial demo leave balances for emp-1 (Alex Morgan)
  const leaveBalances: Record<string, LeaveBalance> = {
    'emp-1': {
      Casual: 12, // Sample allocation: 12 days
      Sick: 8,    // Sample allocation: 8 days
      Earned: 15, // Sample allocation: 15 days
    },
  };

  // Generate 20 working days backwards from today (skipping weekends Saturday=6, Sunday=0)
  const attendance: AttendanceRecord[] = [];
  const cursor = new Date(today);
  let workingDaysCollected = 0;
  let dayOffset = 0;

  while (workingDaysCollected < 20) {
    const checkDate = new Date(cursor);
    checkDate.setDate(cursor.getDate() - dayOffset);
    const dayOfWeek = checkDate.getDay();

    if (dayOfWeek !== 0 && dayOfWeek !== 6) {
      const dateStr = checkDate.toISOString().split('T')[0];

      if (workingDaysCollected === 0) {
        // Today's attendance: check-in at 09:12 AM, still active
        const checkIn = new Date(checkDate);
        checkIn.setHours(9, 12, 0, 0);
        attendance.push({
          id: `att-${dateStr}`,
          employeeId: 'emp-1',
          date: dateStr,
          checkInAt: checkIn.toISOString(),
          status: 'Present',
          notes: 'Standard morning check-in',
        });
      } else if (workingDaysCollected === 3) {
        // Late arrival example (after 10:00 AM)
        const checkIn = new Date(checkDate);
        checkIn.setHours(10, 24, 0, 0);
        const checkOut = new Date(checkDate);
        checkOut.setHours(18, 30, 0, 0);
        attendance.push({
          id: `att-${dateStr}`,
          employeeId: 'emp-1',
          date: dateStr,
          checkInAt: checkIn.toISOString(),
          checkOutAt: checkOut.toISOString(),
          status: 'Late',
          notes: 'Transit delay on commute',
        });
      } else if (workingDaysCollected === 8) {
        // Second late arrival
        const checkIn = new Date(checkDate);
        checkIn.setHours(10, 15, 0, 0);
        const checkOut = new Date(checkDate);
        checkOut.setHours(18, 45, 0, 0);
        attendance.push({
          id: `att-${dateStr}`,
          employeeId: 'emp-1',
          date: dateStr,
          checkInAt: checkIn.toISOString(),
          checkOutAt: checkOut.toISOString(),
          status: 'Late',
          notes: 'Dentist appointment in morning',
        });
      } else if (workingDaysCollected === 12) {
        // Approved Sick Leave day
        attendance.push({
          id: `att-${dateStr}`,
          employeeId: 'emp-1',
          date: dateStr,
          status: 'Leave',
          notes: 'Sick Leave (Approved by Sarah Chen)',
        });
      } else if (workingDaysCollected === 16) {
        // Sample Holiday day
        attendance.push({
          id: `att-${dateStr}`,
          employeeId: 'emp-1',
          date: dateStr,
          status: 'Holiday',
          notes: 'Official Corporate Holiday',
        });
      } else {
        // Standard full present day (e.g. 09:05 - 18:00)
        const checkIn = new Date(checkDate);
        checkIn.setHours(9, 5 + (workingDaysCollected % 15), 0, 0);
        const checkOut = new Date(checkDate);
        checkOut.setHours(18, (workingDaysCollected * 4) % 30, 0, 0);
        attendance.push({
          id: `att-${dateStr}`,
          employeeId: 'emp-1',
          date: dateStr,
          checkInAt: checkIn.toISOString(),
          checkOutAt: checkOut.toISOString(),
          status: 'Present',
          notes: 'Regular working hours',
        });
      }

      workingDaysCollected++;
    }
    dayOffset++;
  }

  // Sample leave requests (1 approved historical, 1 pending demo request for manager review)
  const leaveDayDate = attendance.find((a) => a.status === 'Leave')?.date || '2026-10-15';

  const upcomingStart = new Date(today);
  upcomingStart.setDate(today.getDate() + 3);
  const upcomingEnd = new Date(upcomingStart);
  upcomingEnd.setDate(upcomingStart.getDate() + 1);

  const leaveRequests: LeaveRequest[] = [
    {
      id: 'leave-sample-1',
      employeeId: 'emp-1',
      type: 'Sick',
      fromDate: leaveDayDate,
      toDate: leaveDayDate,
      halfDay: false,
      reason: 'Fever and viral flu recovery.',
      status: 'Approved',
      createdAt: new Date(new Date(leaveDayDate).getTime() - 86400000).toISOString(),
      decidedAt: new Date(leaveDayDate).toISOString(),
      decidedById: 'mgr-1', // Sarah Chen
      decisionComment: 'Approved. Get well soon Alex!',
    },
    {
      id: 'leave-sample-2',
      employeeId: 'emp-1',
      type: 'Casual',
      fromDate: upcomingStart.toISOString().split('T')[0],
      toDate: upcomingEnd.toISOString().split('T')[0],
      halfDay: false,
      reason: 'Family event and personal travel.',
      status: 'Pending',
      createdAt: new Date(today.getTime() - 7200000).toISOString(),
    },
  ];

  return {
    holidays,
    leaveBalances,
    attendance,
    leaveRequests,
  };
};

