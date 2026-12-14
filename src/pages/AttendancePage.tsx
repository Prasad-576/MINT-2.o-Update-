import React, { useState, useMemo } from 'react';
import PageTransition from '@components/Common/PageTransition';
import { useAppData } from '@hooks/useAppData';
import { useAuth } from '@hooks/useAuth';
import { useDocumentTitle } from '@hooks/useDocumentTitle';
import { AttendanceRecord } from '../types/attendance';
import { CheckInOutCard } from '@components/Dashboard/Attendance/CheckInOutCard';
import { AttendanceSummaryCards } from '@components/Dashboard/Attendance/AttendanceSummaryCards';
import { AttendanceCalendar } from '@components/Dashboard/Attendance/AttendanceCalendar';
import { AttendanceHistoryTable } from '@components/Dashboard/Attendance/AttendanceHistoryTable';
import { calculateMonthStats } from '@services/attendanceService';
import { Sparkles, CalendarDays } from 'lucide-react';

export const AttendancePage: React.FC = () => {
  useDocumentTitle('Attendance & Timesheet');
  const { state } = useAppData();
  const { user } = useAuth();
  const employeeId = user?.employeeId || 'emp-1';

  const [currentCalendarDate, setCurrentCalendarDate] = useState(new Date());

  const year = currentCalendarDate.getFullYear();
  const month = currentCalendarDate.getMonth();

  const userRecords = useMemo(
    () => state.attendance.filter((r: AttendanceRecord) => r.employeeId === employeeId),
    [state.attendance, employeeId]
  );

  const monthStats = useMemo(
    () => calculateMonthStats(userRecords, year, month),
    [userRecords, year, month]
  );

  const monthName = currentCalendarDate.toLocaleDateString('en-US', { month: 'long' });

  // Total working days in month (excluding weekends)
  const totalWorkingDays = useMemo(() => {
    const daysInMonth = new Date(year, month + 1, 0).getDate();
    let count = 0;
    for (let d = 1; d <= daysInMonth; d++) {
      const dayOfWeek = new Date(year, month, d).getDay();
      if (dayOfWeek !== 0 && dayOfWeek !== 6) count++;
    }
    return count;
  }, [year, month]);

  return (
    <PageTransition>
      <div className="space-y-6 pb-12">
        {/* Page Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-gray-900 tracking-tight">Attendance & Timesheet</h1>
            <p className="text-sm text-gray-500 mt-1">
              Log daily check-ins, view attendance history, and review working hour statistics.
            </p>
          </div>

          {/* Sample Data Demo Banner */}
          <div className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-teal-50 border border-teal-200/80 text-teal-800 text-xs font-semibold self-start sm:self-auto shadow-2xs">
            <Sparkles size={14} className="text-teal-primary" />
            <span>Sample Data: 20 Working Days Pre-loaded</span>
          </div>
        </div>

        {/* Top Section: Punch Card + Month Overview */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-stretch">
          <div className="lg:col-span-1">
            <CheckInOutCard />
          </div>
          <div className="lg:col-span-2 flex flex-col justify-between gap-4">
            <div className="bg-gradient-to-r from-teal-900 to-teal-800 rounded-xl p-5 text-white shadow-xs">
              <div className="flex items-center gap-2 mb-2 text-teal-200 text-xs font-medium uppercase tracking-wider">
                <CalendarDays size={16} />
                <span>Monthly Overview • {monthName} {year}</span>
              </div>
              <p className="text-sm text-teal-100 max-w-xl">
                Standard office hours start at 9:00 AM. Check-ins after 10:00 AM are marked as Late. 
                Regular shift duration is 8 hours excluding breaks.
              </p>
            </div>

            <AttendanceSummaryCards
              daysPresent={monthStats.daysPresent}
              lateCount={monthStats.lateCount}
              avgHours={monthStats.avgHours}
              totalWorkingDays={totalWorkingDays}
            />
          </div>
        </div>

        {/* Calendar View */}
        <AttendanceCalendar
          currentDate={currentCalendarDate}
          onMonthChange={setCurrentCalendarDate}
          records={userRecords}
          holidays={state.holidays}
        />

        {/* History Table */}
        <AttendanceHistoryTable
          records={monthStats.monthRecords}
          monthName={monthName}
          year={year}
        />
      </div>
    </PageTransition>
  );
};

export default AttendancePage;
