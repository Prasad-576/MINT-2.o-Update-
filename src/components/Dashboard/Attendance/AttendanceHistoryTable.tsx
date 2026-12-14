import React from 'react';
import { Download, FileText } from 'lucide-react';
import { AttendanceRecord, AttendanceStatus } from '../../../types/attendance';
import { calculateDailyHours, exportMonthAttendanceCsv } from '@services/attendanceService';

interface AttendanceHistoryTableProps {
  records: AttendanceRecord[];
  monthName: string;
  year: number;
}

const statusBadgeClasses: Record<AttendanceStatus, string> = {
  Present: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  Late: 'bg-amber-50 text-amber-700 border-amber-200',
  Absent: 'bg-rose-50 text-rose-700 border-rose-200',
  Leave: 'bg-blue-50 text-blue-700 border-blue-200',
  Holiday: 'bg-purple-50 text-purple-700 border-purple-200',
};

export const AttendanceHistoryTable: React.FC<AttendanceHistoryTableProps> = ({
  records,
  monthName,
  year,
}) => {
  const sortedRecords = [...records].sort(
    (a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()
  );

  const handleExportCsv = () => {
    exportMonthAttendanceCsv(sortedRecords, monthName, year);
  };

  const formatTime = (iso?: string) => {
    if (!iso) return '—';
    return new Date(iso).toLocaleTimeString('en-US', {
      hour: 'numeric',
      minute: '2-digit',
      hour12: true,
    });
  };

  const getDayOfWeek = (dateStr: string) => {
    const [y, m, d] = dateStr.split('-').map(Number);
    const date = new Date(y, m - 1, d);
    return date.toLocaleDateString('en-US', { weekday: 'short' });
  };

  return (
    <div className="bg-white rounded-xl border border-gray-200/80 shadow-xs overflow-hidden">
      {/* Header bar */}
      <div className="p-4 sm:p-5 border-b border-gray-100 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h3 className="text-base font-bold text-gray-900">Attendance History Logs</h3>
          <p className="text-xs text-gray-500 mt-0.5">
            Detailed daily punches and attendance status for {monthName} {year}
          </p>
        </div>

        <button
          type="button"
          onClick={handleExportCsv}
          disabled={sortedRecords.length === 0}
          className={`inline-flex items-center gap-2 px-3 py-2 rounded-lg text-xs font-semibold border transition shadow-xs ${
            sortedRecords.length === 0
              ? 'bg-gray-100 text-gray-400 border-gray-200 cursor-not-allowed'
              : 'bg-white text-gray-700 border-gray-300 hover:bg-gray-50 active:scale-[0.98]'
          }`}
          aria-label="Export month attendance as CSV"
        >
          <Download size={14} className="text-teal-primary" />
          Export CSV ({monthName})
        </button>
      </div>

      {/* Table content */}
      {sortedRecords.length === 0 ? (
        <div className="p-12 text-center text-gray-500">
          <FileText size={32} className="mx-auto mb-2 text-gray-300" />
          <p className="text-sm font-medium">No attendance records for {monthName} {year}</p>
          <p className="text-xs text-gray-400 mt-1">Logs will appear here once punches are recorded.</p>
        </div>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="bg-gray-50/75 border-b border-gray-200 text-gray-600 font-semibold uppercase tracking-wider text-[11px]">
                <th className="py-3 px-4">Date</th>
                <th className="py-3 px-4">Day</th>
                <th className="py-3 px-4">Status</th>
                <th className="py-3 px-4">Check In</th>
                <th className="py-3 px-4">Check Out</th>
                <th className="py-3 px-4">Working Hours</th>
                <th className="py-3 px-4">Notes</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {sortedRecords.map((r) => {
                const hours = calculateDailyHours(r.checkInAt, r.checkOutAt);
                const badgeClass = statusBadgeClasses[r.status] || 'bg-gray-50 text-gray-600 border-gray-200';

                return (
                  <tr key={r.id} className="hover:bg-gray-50/60 transition">
                    <td className="py-3 px-4 font-medium text-gray-900 whitespace-nowrap">
                      {r.date}
                    </td>
                    <td className="py-3 px-4 text-gray-500 whitespace-nowrap">
                      {getDayOfWeek(r.date)}
                    </td>
                    <td className="py-3 px-4 whitespace-nowrap">
                      <span className={`inline-block px-2 py-0.5 rounded text-[11px] font-bold border ${badgeClass}`}>
                        {r.status}
                      </span>
                    </td>
                    <td className="py-3 px-4 text-gray-700 font-mono whitespace-nowrap">
                      {formatTime(r.checkInAt)}
                    </td>
                    <td className="py-3 px-4 text-gray-700 font-mono whitespace-nowrap">
                      {formatTime(r.checkOutAt)}
                    </td>
                    <td className="py-3 px-4 text-gray-900 font-semibold whitespace-nowrap">
                      {hours > 0 ? `${hours} hrs` : '—'}
                    </td>
                    <td className="py-3 px-4 text-gray-500 max-w-xs truncate" title={r.notes || ''}>
                      {r.notes || '—'}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};
