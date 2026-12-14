import { Palmtree } from 'lucide-react';
import { LeaveRequest } from '../../../types/leave';
import { personName } from '@utils/people';
import { formatYmd } from '@utils/ymd';
import { calculateLeaveDays } from '@services/leaveService';

/** Small read-only card for an approved leave on the calendar. */
const LeaveCard = ({ leave }: { leave: LeaveRequest }) => {
  const days = calculateLeaveDays(leave.fromDate, leave.toDate, leave.halfDay);
  return (
    <div className="p-5 text-[13px]">
      <div className="flex items-center gap-2 mb-2">
        <Palmtree size={16} className="text-green-600" aria-hidden="true" />
        <p className="font-bold text-gray-900">{personName(leave.employeeId)}</p>
      </div>
      <p className="text-gray-700">{leave.type} leave · {days} {days === 1 ? 'day' : 'days'}{leave.halfDay ? ' (half day)' : ''}</p>
      <p className="text-gray-700">{formatYmd(leave.fromDate, { weekday: 'short', day: 'numeric', month: 'short' })}{leave.toDate !== leave.fromDate ? ` – ${formatYmd(leave.toDate, { weekday: 'short', day: 'numeric', month: 'short' })}` : ''}</p>
      <p className="text-gray-500 italic mt-2">"{leave.reason}"</p>
      <p className="text-[11px] text-green-700 font-semibold mt-2">Approved</p>
    </div>
  );
};

export default LeaveCard;
