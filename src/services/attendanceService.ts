import { AttendanceRecord } from '../types/attendance';

export const isLateCheckIn = (date: Date): boolean => {
  const hours = date.getHours();
  const minutes = date.getMinutes();
  return hours > 10 || (hours === 10 && minutes > 0);
};

export const calculateDailyHours = (
  checkInAt?: string,
  checkOutAt?: string
): number => {
  if (!checkInAt) return 0;
  const start = new Date(checkInAt).getTime();
  const end = checkOutAt ? new Date(checkOutAt).getTime() : Date.now();
  const diffMs = Math.max(0, end - start);
  const hours = diffMs / (1000 * 60 * 60);
  return Math.round(hours * 10) / 10;
};

export const formatWorkingHours = (hours: number): string => {
  if (hours <= 0) return '0h';
  const wholeHours = Math.floor(hours);
  const minutes = Math.round((hours - wholeHours) * 60);
  if (wholeHours > 0 && minutes > 0) return `${wholeHours}h ${minutes}m`;
  if (wholeHours > 0) return `${wholeHours}h`;
  return `${minutes}m`;
};

export const calculateMonthStats = (
  records: AttendanceRecord[],
  year: number,
  monthIndex: number // 0-11
) => {
  const monthRecords = records.filter((r) => {
    const d = new Date(r.date);
    return d.getFullYear() === year && d.getMonth() === monthIndex;
  });

  const presentRecords = monthRecords.filter(
    (r) => r.status === 'Present' || r.status === 'Late'
  );
  const lateRecords = monthRecords.filter((r) => r.status === 'Late');

  const completedSessions = monthRecords.filter(
    (r) => r.checkInAt && r.checkOutAt
  );

  const totalSessionHours = completedSessions.reduce(
    (acc, r) => acc + calculateDailyHours(r.checkInAt, r.checkOutAt),
    0
  );

  const avgHours =
    completedSessions.length > 0
      ? Math.round((totalSessionHours / completedSessions.length) * 10) / 10
      : 0;

  return {
    monthRecords,
    daysPresent: presentRecords.length,
    lateCount: lateRecords.length,
    avgHours,
  };
};

export const exportMonthAttendanceCsv = (
  records: AttendanceRecord[],
  monthName: string,
  year: number
): void => {
  const headers = ['Date', 'Status', 'Check In', 'Check Out', 'Total Hours', 'Notes'];

  const rows = records.map((r) => {
    const checkIn = r.checkInAt
      ? new Date(r.checkInAt).toLocaleTimeString('en-US', {
          hour: 'numeric',
          minute: '2-digit',
          hour12: true,
        })
      : '—';

    const checkOut = r.checkOutAt
      ? new Date(r.checkOutAt).toLocaleTimeString('en-US', {
          hour: 'numeric',
          minute: '2-digit',
          hour12: true,
        })
      : '—';

    const hours = calculateDailyHours(r.checkInAt, r.checkOutAt);

    return [
      r.date,
      r.status,
      `"${checkIn}"`,
      `"${checkOut}"`,
      hours > 0 ? `${hours} hrs` : '—',
      `"${r.notes || ''}"`,
    ].join(',');
  });

  const csvContent = [headers.join(','), ...rows].join('\n');
  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.setAttribute('href', url);
  link.setAttribute(
    'download',
    `attendance_${monthName.toLowerCase()}_${year}.csv`
  );
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
};
