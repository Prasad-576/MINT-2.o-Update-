import { AppData } from '@services/storage';
import { AppDataAction } from './appDataTypes';
import { AttendanceRecord } from '../types/attendance';
import { Notification } from '../types/notification';
import { isLateCheckIn } from '@services/attendanceService';
import { calculateLeaveDays } from '@services/leaveService';
import { managerIdForEmployee, managerNotification, withNotification } from '@services/managerNotificationService';
import { personName } from '@utils/people';

const parseYmd = (ymd: string): Date => {
  const [y, m, d] = ymd.split('-').map(Number);
  return new Date(y, m - 1, d, 12, 0, 0);
};

const formatYmd = (date: Date): string => {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
};

export const handleAttendanceAction = (
  state: AppData,
  action: AppDataAction,
  nowIso: string
): AppData | null => {
  const todayStr = formatYmd(new Date());

  switch (action.type) {
    case 'CHECK_IN': {
      const { employeeId, timestamp } = action.payload;
      const checkInTime = timestamp || nowIso;
      const checkInDate = new Date(checkInTime);
      const isLate = isLateCheckIn(checkInDate);
      const status = isLate ? 'Late' : 'Present';

      const existingRecordIndex = state.attendance.findIndex(
        (r) => r.employeeId === employeeId && r.date === todayStr
      );

      let updatedAttendance: AttendanceRecord[];
      if (existingRecordIndex >= 0) {
        const existing = state.attendance[existingRecordIndex];
        if (existing.checkInAt) {
          // Already checked in today; preserve
          return state;
        }
        const updatedRecord: AttendanceRecord = {
          ...existing,
          checkInAt: checkInTime,
          status: existing.status === 'Holiday' || existing.status === 'Leave' ? existing.status : status,
        };
        updatedAttendance = state.attendance.map((r, i) =>
          i === existingRecordIndex ? updatedRecord : r
        );
      } else {
        const newRecord: AttendanceRecord = {
          id: `att-${todayStr}-${employeeId}`,
          employeeId,
          date: todayStr,
          checkInAt: checkInTime,
          status,
          notes: isLate ? 'Late arrival' : 'On-time check-in',
        };
        updatedAttendance = [newRecord, ...state.attendance];
      }

      return {
        ...state,
        attendance: updatedAttendance,
      };
    }

    case 'CHECK_OUT': {
      const { employeeId, timestamp } = action.payload;
      const checkOutTime = timestamp || nowIso;

      const existingRecordIndex = state.attendance.findIndex(
        (r) => r.employeeId === employeeId && r.date === todayStr
      );

      let updatedAttendance: AttendanceRecord[];
      if (existingRecordIndex >= 0) {
        const existing = state.attendance[existingRecordIndex];
        const updatedRecord: AttendanceRecord = {
          ...existing,
          checkOutAt: checkOutTime,
        };
        updatedAttendance = state.attendance.map((r, i) =>
          i === existingRecordIndex ? updatedRecord : r
        );
      } else {
        // Checked out without checking in
        const newRecord: AttendanceRecord = {
          id: `att-${todayStr}-${employeeId}`,
          employeeId,
          date: todayStr,
          checkOutAt: checkOutTime,
          status: 'Present',
          notes: 'Checkout logged without explicit check-in',
        };
        updatedAttendance = [newRecord, ...state.attendance];
      }

      return {
        ...state,
        attendance: updatedAttendance,
      };
    }

    case 'SUBMIT_LEAVE_REQUEST': {
      const request = action.payload;
      const managerNotif = managerNotification(
        state,
        managerIdForEmployee(state, request.employeeId),
        'leave_requested',
        'Leave requested',
        `${personName(request.employeeId)} asked for ${request.type.toLowerCase()} leave, ${request.fromDate} to ${request.toDate}.`,
        '/manager/approvals'
      );

      return {
        ...state,
        leaveRequests: [request, ...state.leaveRequests],
        notifications: withNotification(state.notifications, managerNotif),
      };
    }

    case 'CANCEL_LEAVE_REQUEST': {
      const { requestId } = action.payload;
      return {
        ...state,
        leaveRequests: state.leaveRequests.map((req) =>
          req.id === requestId ? { ...req, status: 'Cancelled' as const } : req
        ),
      };
    }

    case 'DECIDE_LEAVE_REQUEST': {
      const { requestId, status, decidedById, comment } = action.payload;
      const targetReq = state.leaveRequests.find((r) => r.id === requestId);
      if (!targetReq) return state;

      const updatedRequests = state.leaveRequests.map((r) =>
        r.id === requestId
          ? {
              ...r,
              status,
              decidedAt: nowIso,
              decidedById,
              decisionComment: comment,
            }
          : r
      );

      let updatedBalances = state.leaveBalances;
      const updatedAttendance = [...state.attendance];

      if (status === 'Approved') {
        const leaveDays = calculateLeaveDays(
          targetReq.fromDate,
          targetReq.toDate,
          targetReq.halfDay
        );
        const empBalance = state.leaveBalances[targetReq.employeeId] || {
          Casual: 12,
          Sick: 8,
          Earned: 15,
        };
        const currentTypeBal = empBalance[targetReq.type] || 0;
        const newTypeBal = Math.max(0, currentTypeBal - leaveDays);

        updatedBalances = {
          ...state.leaveBalances,
          [targetReq.employeeId]: {
            ...empBalance,
            [targetReq.type]: newTypeBal,
          },
        };

        // Mark leave days in attendance
        const cursor = parseYmd(targetReq.fromDate);
        const end = parseYmd(targetReq.toDate);

        while (cursor <= end) {
          const dayOfWeek = cursor.getDay();
          if (dayOfWeek !== 0 && dayOfWeek !== 6) {
            const dateStr = formatYmd(cursor);
            const existingIdx = updatedAttendance.findIndex(
              (a) => a.employeeId === targetReq.employeeId && a.date === dateStr
            );
            const noteText = `${targetReq.type} Leave (${targetReq.halfDay ? 'Half Day' : 'Full Day'}, Approved)`;

            if (existingIdx >= 0) {
              updatedAttendance[existingIdx] = {
                ...updatedAttendance[existingIdx],
                status: 'Leave',
                notes: noteText,
              };
            } else {
              updatedAttendance.push({
                id: `att-leave-${targetReq.id}-${dateStr}`,
                employeeId: targetReq.employeeId,
                date: dateStr,
                status: 'Leave',
                notes: noteText,
              });
            }
          }
          cursor.setDate(cursor.getDate() + 1);
        }
      }

      // Notify employee
      const employeeNotif: Notification = {
        id: `notif-${Date.now()}`,
        userId: targetReq.employeeId,
        type: 'leave_decision',
        title: `Leave Request ${status}`,
        body:
          status === 'Approved'
            ? `Your ${targetReq.type} leave for ${targetReq.fromDate} to ${targetReq.toDate} has been approved.`
            : `Your ${targetReq.type} leave was rejected: "${comment || 'No reason provided'}"`,
        createdAt: nowIso,
        readAt: null,
        link: '/dashboard/leave',
      };

      return {
        ...state,
        leaveRequests: updatedRequests,
        leaveBalances: updatedBalances,
        attendance: updatedAttendance,
        notifications: [employeeNotif, ...state.notifications],
      };
    }

    default:
      return null;
  }
};
