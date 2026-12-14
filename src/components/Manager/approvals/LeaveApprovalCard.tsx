import { AlertTriangle, Check, X } from 'lucide-react';
import Avatar from '@components/Common/Avatar';
import Badge from '@components/Common/Badge';
import Button from '@components/Common/Button';
import { LeaveRequest } from '../../../types/leave';
import { LeaveConflict } from '@services/leaveApprovalService';
import { personName, findPerson, initialsOf } from '@utils/people';
import { formatYmd } from '@utils/ymd';
import { LEAVE_TEAM_AWAY_RATIO } from '@constants/approvals';
import { formatDate, formatRelativeTime } from '@utils/date';

interface Props {
  request: LeaveRequest;
  impact: { days: number; before: number; after: number; insufficient: boolean };
  conflict?: LeaveConflict;
  onApprove?: () => void;
  onReject?: () => void;
}

const statusColor = { Approved: 'green', Pending: 'amber', Rejected: 'red', Cancelled: 'gray' } as const;
const range = (r: LeaveRequest) => (r.fromDate === r.toDate ? formatYmd(r.fromDate, { weekday: 'short', day: 'numeric', month: 'short' }) : `${formatYmd(r.fromDate)} – ${formatYmd(r.toDate, { day: 'numeric', month: 'short', year: 'numeric' })}`);

const LeaveApprovalCard = ({ request: r, impact, conflict, onApprove, onReject }: Props) => {
  const name = personName(r.employeeId);
  const pending = r.status === 'Pending';
  const hasConflict = !!conflict && (conflict.overlapping.length > 0 || conflict.busyDays.length > 0);

  return (
    <li className="p-4 rounded-xl border border-gray-200 bg-white">
      <div className="flex flex-wrap items-start gap-3">
        <Avatar initials={findPerson(r.employeeId)?.initials ?? initialsOf(name)} size="sm" className="bg-teal-primary/10 text-teal-hover font-bold" />
        <div className="flex-1 min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <p className="text-[13px] font-bold text-gray-900">{name}</p>
            <Badge color="indigo">{r.type}</Badge>
            {!pending && <Badge color={statusColor[r.status]}>{r.status}</Badge>}
          </div>
          <p className="text-[12px] text-gray-700 mt-0.5">
            {range(r)} · <strong>{impact.days} {impact.days === 1 ? 'day' : 'days'}</strong>{r.halfDay ? ' (half day)' : ''}
            <span className="text-gray-400"> · requested {formatRelativeTime(r.createdAt)}</span>
          </p>
          <p className="text-[12px] text-gray-600 italic mt-1">"{r.reason}"</p>
          {pending && (
            <p className={`text-[11px] mt-1.5 ${impact.insufficient ? 'text-red-600 font-semibold' : 'text-gray-500'}`}>
              {r.type} balance: {impact.before} → {impact.after} days after approval{impact.insufficient ? ' (not enough balance)' : ''}
            </p>
          )}
          {!pending && r.decidedAt && (
            <p className="text-[11px] text-gray-500 mt-1.5">{r.status} by {personName(r.decidedById ?? '', 'manager')} on {formatDate(r.decidedAt)}{r.decisionComment ? `: "${r.decisionComment}"` : ''}</p>
          )}
        </div>
        {pending && (
          <div className="flex gap-1.5">
            <Button onClick={onApprove} disabled={impact.insufficient} className="text-[11px] py-1 px-2.5 gap-1"><Check size={12} aria-hidden="true" /> Approve</Button>
            <Button variant="outline" onClick={onReject} className="text-[11px] py-1 px-2.5 gap-1 text-red-700 border-red-200 hover:bg-red-50"><X size={12} aria-hidden="true" /> Reject</Button>
          </div>
        )}
      </div>

      {pending && hasConflict && conflict && (
        <div role="note" className="mt-3 flex gap-2 p-2.5 rounded-lg bg-amber-50 border border-amber-200 text-[12px] text-amber-900">
          <AlertTriangle size={15} className="shrink-0 mt-0.5" aria-hidden="true" />
          <div>
            <p className="font-bold">Conflict warning</p>
            {conflict.overlapping.length > 0 && (
              <p>Already on approved leave: {conflict.overlapping.map((o) => `${personName(o.employeeId)} (${o.days.map((d) => formatYmd(d)).join(', ')})`).join('; ')}.</p>
            )}
            {conflict.busyDays.map((d) => (
              <p key={d.day}>{formatYmd(d.day, { weekday: 'short', day: 'numeric', month: 'short' })}: {d.away} of {d.teamSize} people away ({Math.round((d.away / d.teamSize) * 100)}%, over ${Math.round(LEAVE_TEAM_AWAY_RATIO * 100)}%).</p>
            ))}
          </div>
        </div>
      )}
    </li>
  );
};

export default LeaveApprovalCard;
