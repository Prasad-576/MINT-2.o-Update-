import React from 'react';
import { Clock, CheckCircle2, XCircle, Ban, Calendar, MessageSquare } from 'lucide-react';
import { LeaveRequest, LeaveStatus } from '../../../types/leave';
import { calculateLeaveDays } from '@services/leaveService';
import toast from 'react-hot-toast';

interface LeaveRequestsListProps {
  requests: LeaveRequest[];
  onCancelRequest: (requestId: string) => void;
}

const statusBadge: Record<
  LeaveStatus,
  { label: string; bg: string; text: string; border: string; icon: React.ReactNode }
> = {
  Pending: {
    label: 'Pending Review',
    bg: 'bg-amber-50',
    text: 'text-amber-800',
    border: 'border-amber-200',
    icon: <Clock size={12} />,
  },
  Approved: {
    label: 'Approved',
    bg: 'bg-emerald-50',
    text: 'text-emerald-800',
    border: 'border-emerald-200',
    icon: <CheckCircle2 size={12} />,
  },
  Rejected: {
    label: 'Rejected',
    bg: 'bg-rose-50',
    text: 'text-rose-800',
    border: 'border-rose-200',
    icon: <XCircle size={12} />,
  },
  Cancelled: {
    label: 'Cancelled',
    bg: 'bg-gray-100',
    text: 'text-gray-600',
    border: 'border-gray-200',
    icon: <Ban size={12} />,
  },
};

export const LeaveRequestsList: React.FC<LeaveRequestsListProps> = ({
  requests,
  onCancelRequest,
}) => {
  const sortedRequests = [...requests].sort(
    (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
  );

  const handleCancel = (requestId: string) => {
    if (window.confirm('Are you sure you want to cancel this leave request?')) {
      onCancelRequest(requestId);
      toast.success('Leave request cancelled successfully.');
    }
  };

  return (
    <div className="bg-white rounded-xl border border-gray-200/80 p-5 shadow-xs">
      <div className="flex items-center justify-between pb-3 mb-4 border-b border-gray-100">
        <div>
          <h3 className="text-base font-bold text-gray-900">My Leave Applications</h3>
          <p className="text-xs text-gray-500">Track current status and historical requests</p>
        </div>
        <span className="text-xs font-semibold text-gray-500 bg-gray-100 px-2 py-0.5 rounded-full">
          {requests.length} total
        </span>
      </div>

      {sortedRequests.length === 0 ? (
        <div className="py-8 text-center text-gray-500">
          <Calendar size={28} className="mx-auto mb-2 text-gray-300" />
          <p className="text-xs font-medium">No leave requests submitted yet.</p>
          <p className="text-[11px] text-gray-400 mt-0.5">Use the form to apply for leave.</p>
        </div>
      ) : (
        <div className="space-y-3">
          {sortedRequests.map((req) => {
            const days = calculateLeaveDays(req.fromDate, req.toDate, req.halfDay);
            const badge = statusBadge[req.status];

            return (
              <div
                key={req.id}
                className="p-3.5 rounded-lg border border-gray-200/70 hover:border-gray-300 transition bg-white flex flex-col gap-2"
              >
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-bold text-gray-900">
                      {req.type} Leave
                    </span>
                    <span className="text-gray-300">•</span>
                    <span className="text-xs text-gray-600 font-medium">
                      {req.fromDate} {req.fromDate !== req.toDate ? `to ${req.toDate}` : ''}
                    </span>
                    <span className="text-[11px] font-semibold text-teal-primary bg-teal-50 px-2 py-0.5 rounded">
                      {days} {days === 1 ? 'day' : 'days'} {req.halfDay ? '(Half Day)' : ''}
                    </span>
                  </div>

                  <div className="flex items-center gap-2 self-start sm:self-auto">
                    <span
                      className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold border ${badge.bg} ${badge.text} ${badge.border}`}
                    >
                      {badge.icon}
                      {badge.label}
                    </span>

                    {req.status === 'Pending' && (
                      <button
                        type="button"
                        onClick={() => handleCancel(req.id)}
                        className="text-xs font-semibold text-rose-600 hover:text-rose-700 hover:bg-rose-50 px-2 py-0.5 rounded transition border border-rose-200"
                        title="Cancel this pending leave request"
                      >
                        Cancel
                      </button>
                    )}
                  </div>
                </div>

                {/* Reason */}
                <p className="text-xs text-gray-600 italic">
                  "{req.reason}"
                </p>

                {/* Manager Decision Feedback */}
                {req.decisionComment && (
                  <div className="mt-1 p-2 rounded bg-gray-50 border border-gray-200/60 text-xs flex items-start gap-1.5 text-gray-700">
                    <MessageSquare size={14} className="text-teal-primary shrink-0 mt-0.5" />
                    <div>
                      <span className="font-semibold text-gray-900">Manager comment: </span>
                      <span>{req.decisionComment}</span>
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
