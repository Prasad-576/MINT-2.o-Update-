import { CalendarX2 } from 'lucide-react';
import Badge from '@components/Common/Badge';
import { EmployeeDetailData } from '@hooks/useEmployeeDetail';
import { AttendanceStatus } from '../../../types/attendance';
import { LeaveStatus } from '../../../types/leave';
import { formatDate } from '@utils/date';

const STATUSES: AttendanceStatus[] = ['Present', 'Late', 'Absent', 'Leave', 'Holiday'];
const leaveColor: Record<LeaveStatus, 'green' | 'amber' | 'red' | 'gray'> = { Approved: 'green', Pending: 'amber', Rejected: 'red', Cancelled: 'gray' };
const day = (d: string) => formatDate(`${d}T00:00:00`);

const AttendanceLeaveTab = ({ data }: { data: EmployeeDetailData }) => {
  const now = new Date();
  const monthKey = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;
  const month = data.attendance.filter((a) => a.date.startsWith(monthKey));
  const monthName = new Intl.DateTimeFormat(undefined, { month: 'long', year: 'numeric' }).format(now);
  const leave = [...data.leaveRequests].sort((a, b) => b.createdAt.localeCompare(a.createdAt));

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
      <section className="rounded-xl border border-gray-100 p-4">
        <h3 className="text-[13px] font-bold text-gray-900 mb-3">Attendance · {monthName}</h3>
        {month.length === 0 ? (
          <div className="py-6 text-center text-gray-500">
            <CalendarX2 size={24} className="mx-auto mb-2 text-gray-300" aria-hidden="true" />
            <p className="text-[12px]">No attendance records this month.</p>
          </div>
        ) : (
          <dl className="grid grid-cols-5 gap-2 text-center">
            {STATUSES.map((s) => (
              <div key={s} className="bg-gray-50 rounded-lg p-2">
                <dd className="text-[15px] font-bold text-gray-900">{month.filter((a) => a.status === s).length}</dd>
                <dt className="text-[10px] font-semibold text-gray-500">{s}</dt>
              </div>
            ))}
          </dl>
        )}
      </section>

      <section className="rounded-xl border border-gray-100 p-4">
        <h3 className="text-[13px] font-bold text-gray-900 mb-3">Leave history</h3>
        {leave.length === 0 ? (
          <p className="text-[12px] text-gray-500 py-6 text-center">No leave requests.</p>
        ) : (
          <ul className="divide-y divide-gray-100">
            {leave.map((l) => (
              <li key={l.id} className="py-2 flex items-center justify-between gap-2 text-[12px]">
                <span className="text-gray-800">
                  <strong>{l.type}</strong> · {day(l.fromDate)}{l.toDate !== l.fromDate ? ` – ${day(l.toDate)}` : ''}{l.halfDay ? ' (half day)' : ''}
                  <span className="block text-[11px] text-gray-500 truncate">{l.reason}</span>
                </span>
                <Badge color={leaveColor[l.status]}>{l.status}</Badge>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
};

export default AttendanceLeaveTab;
