import React, { useState } from 'react';
import { ChevronLeft, ChevronRight, Calendar as CalendarIcon, Info } from 'lucide-react';
import { AttendanceRecord, AttendanceStatus, Holiday } from '../../../types/attendance';
import { calculateDailyHours } from '@services/attendanceService';

interface AttendanceCalendarProps {
  currentDate: Date;
  onMonthChange: (newDate: Date) => void;
  records: AttendanceRecord[];
  holidays: Holiday[];
}

const statusConfig: Record<
  AttendanceStatus,
  { label: string; bg: string; text: string; border: string; legend: string }
> = {
  Present: { label: 'Present', bg: 'bg-emerald-50', text: 'text-emerald-700', border: 'border-emerald-200', legend: 'Checked in on time (before 10:00 AM)' },
  Late: { label: 'Late', bg: 'bg-amber-50', text: 'text-amber-700', border: 'border-amber-200', legend: 'Checked in after 10:00 AM' },
  Absent: { label: 'Absent', bg: 'bg-rose-50', text: 'text-rose-700', border: 'border-rose-200', legend: 'Unexcused absence on working day' },
  Leave: { label: 'Leave', bg: 'bg-blue-50', text: 'text-blue-700', border: 'border-blue-200', legend: 'Approved leave request' },
  Holiday: { label: 'Holiday', bg: 'bg-purple-50', text: 'text-purple-700', border: 'border-purple-200', legend: 'Official corporate / public holiday' },
};

export const AttendanceCalendar: React.FC<AttendanceCalendarProps> = ({
  currentDate,
  onMonthChange,
  records,
  holidays,
}) => {
  const [selectedDateStr, setSelectedDateStr] = useState<string | null>(null);

  const year = currentDate.getFullYear();
  const month = currentDate.getMonth();

  const firstDayOfMonth = new Date(year, month, 1);
  const startingDayOfWeek = firstDayOfMonth.getDay();
  const daysInMonth = new Date(year, month + 1, 0).getDate();

  const todayStr = new Date().toISOString().split('T')[0];

  const handlePrevMonth = () => {
    onMonthChange(new Date(year, month - 1, 1));
    setSelectedDateStr(null);
  };

  const handleNextMonth = () => {
    onMonthChange(new Date(year, month + 1, 1));
    setSelectedDateStr(null);
  };

  const handleToday = () => {
    onMonthChange(new Date());
    setSelectedDateStr(todayStr);
  };

  const monthLabel = currentDate.toLocaleDateString('en-US', {
    month: 'long',
    year: 'numeric',
  });

  const getRecordForDay = (day: number) => {
    const dStr = `${year}-${String(month + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
    const foundRecord = records.find((r) => r.date === dStr);
    const foundHoliday = holidays.find((h) => h.date === dStr);

    let status: AttendanceStatus | undefined = foundRecord?.status;
    if (!status && foundHoliday) {
      status = 'Holiday';
    }

    return { dateStr: dStr, record: foundRecord, holiday: foundHoliday, status };
  };

  const activeSelected = selectedDateStr
    ? records.find((r) => r.date === selectedDateStr) ||
      holidays.find((h) => h.date === selectedDateStr)
    : null;

  return (
    <div className="bg-white rounded-xl border border-gray-200/80 p-5 shadow-xs">
      {/* Calendar Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between pb-4 border-b border-gray-100 gap-3">
        <div className="flex items-center gap-2">
          <CalendarIcon size={18} className="text-teal-primary" />
          <h3 className="text-base font-bold text-gray-900">{monthLabel}</h3>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={handleToday}
            className="px-2.5 py-1 text-xs font-semibold rounded-md border border-gray-200 text-gray-700 hover:bg-gray-50 transition"
          >
            Current Month
          </button>
          <div className="flex items-center border border-gray-200 rounded-md">
            <button
              type="button"
              onClick={handlePrevMonth}
              className="p-1.5 text-gray-600 hover:text-gray-900 hover:bg-gray-50 transition"
              aria-label="Previous month"
            >
              <ChevronLeft size={16} />
            </button>
            <span className="w-px h-4 bg-gray-200" />
            <button
              type="button"
              onClick={handleNextMonth}
              className="p-1.5 text-gray-600 hover:text-gray-900 hover:bg-gray-50 transition"
              aria-label="Next month"
            >
              <ChevronRight size={16} />
            </button>
          </div>
        </div>
      </div>

      {/* Weekday Labels */}
      <div className="grid grid-cols-7 gap-1 mt-4 text-center">
        {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map((d) => (
          <div key={d} className="text-xs font-semibold text-gray-400 py-1">
            {d}
          </div>
        ))}
      </div>

      {/* Calendar Days Grid */}
      <div className="grid grid-cols-7 gap-1.5 mt-1">
        {/* Empty cells before 1st of month */}
        {Array.from({ length: startingDayOfWeek }).map((_, i) => (
          <div key={`empty-${i}`} className="min-h-16 p-1 rounded-lg bg-gray-50/50 opacity-40" />
        ))}

        {/* Month Day Cells */}
        {Array.from({ length: daysInMonth }).map((_, i) => {
          const day = i + 1;
          const { dateStr, status, holiday } = getRecordForDay(day);
          const isToday = dateStr === todayStr;
          const isSelected = selectedDateStr === dateStr;
          const config = status ? statusConfig[status] : null;

          return (
            <button
              key={dateStr}
              type="button"
              onClick={() => setSelectedDateStr(dateStr)}
              className={`min-h-16 p-1.5 rounded-lg border text-left transition flex flex-col justify-between ${
                isSelected
                  ? 'ring-2 ring-teal-primary border-transparent bg-teal-50/40'
                  : isToday
                  ? 'border-teal-primary/60 bg-white'
                  : 'border-gray-200/70 bg-white hover:border-gray-300'
              }`}
            >
              <div className="flex items-center justify-between w-full">
                <span
                  className={`text-xs font-bold ${
                    isToday ? 'w-5 h-5 rounded-full bg-teal-primary text-white flex items-center justify-center' : 'text-gray-700'
                  }`}
                >
                  {day}
                </span>
                {holiday && (
                  <span className="text-[10px] text-purple-600 font-semibold truncate max-w-[45px]">
                    🎉
                  </span>
                )}
              </div>

              {config ? (
                <div
                  className={`mt-1 px-1 py-0.5 rounded text-[10px] font-semibold truncate border ${config.bg} ${config.text} ${config.border}`}
                  title={`${config.label}: ${config.legend}`}
                >
                  {config.label}
                </div>
              ) : (
                <span className="text-[10px] text-gray-300 mt-1 block">—</span>
              )}
            </button>
          );
        })}
      </div>

      {/* Selected Day Inspector */}
      {selectedDateStr && (
        <div className="mt-4 p-3 rounded-lg bg-gray-50 border border-gray-200 text-xs">
          <div className="font-semibold text-gray-900 mb-1 flex items-center gap-1.5">
            <Info size={14} className="text-teal-primary" />
            Details for {selectedDateStr}:
          </div>
          {activeSelected && 'checkInAt' in activeSelected ? (
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-gray-600">
              <div>Status: <strong className="text-gray-900">{activeSelected.status}</strong></div>
              <div>
                In:{' '}
                <strong className="text-gray-900">
                  {activeSelected.checkInAt ? new Date(activeSelected.checkInAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : '—'}
                </strong>
              </div>
              <div>
                Out:{' '}
                <strong className="text-gray-900">
                  {activeSelected.checkOutAt ? new Date(activeSelected.checkOutAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : '—'}
                </strong>
              </div>
              <div>
                Hours:{' '}
                <strong className="text-gray-900">
                  {calculateDailyHours(activeSelected.checkInAt, activeSelected.checkOutAt)} hrs
                </strong>
              </div>
            </div>
          ) : activeSelected && 'name' in activeSelected ? (
            <div className="text-purple-700 font-medium">Holiday: {activeSelected.name}</div>
          ) : (
            <div className="text-gray-500">No punch record or holiday on this date.</div>
          )}
        </div>
      )}

      {/* Legend with Text Descriptions (Not Color Alone) */}
      <div className="mt-5 pt-4 border-t border-gray-100">
        <h4 className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-2.5">
          Status Legend (Color & Text)
        </h4>
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-2.5 text-xs">
          {(Object.keys(statusConfig) as AttendanceStatus[]).map((st) => {
            const conf = statusConfig[st];
            return (
              <div key={st} className="flex items-start gap-1.5">
                <span className={`inline-block px-1.5 py-0.5 rounded text-[10px] font-bold border shrink-0 ${conf.bg} ${conf.text} ${conf.border}`}>
                  {conf.label}
                </span>
                <span className="text-[11px] text-gray-500 leading-tight">
                  {conf.legend}
                </span>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
