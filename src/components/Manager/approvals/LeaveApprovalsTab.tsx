import { useState } from 'react';
import toast from 'react-hot-toast';
import Modal from '@components/Common/Modal';
import LeaveApprovalCard from './LeaveApprovalCard';
import PendingHistoryToggle, { ListMode } from './PendingHistoryToggle';
import CommentDecisionForm from './CommentDecisionForm';
import EmptyList from './EmptyList';
import { useApprovals } from '@hooks/useApprovals';
import { useAppData } from '@hooks/useAppData';
import { useAuth } from '@hooks/useAuth';
import { leaveApprovalService } from '@services/leaveApprovalService';
import { approveLeaveSchema, rejectLeaveSchema } from '@services/approvalSchemas';
import { LeaveRequest } from '../../../types/leave';

const LeaveApprovalsTab = () => {
  const { leaveRequests, decideLeave } = useApprovals();
  const { state } = useAppData();
  const { user } = useAuth();
  const [mode, setMode] = useState<ListMode>('pending');
  const [deciding, setDeciding] = useState<{ req: LeaveRequest; status: 'Approved' | 'Rejected' } | null>(null);

  const pending = leaveRequests.filter((r) => r.status === 'Pending').sort((a, b) => a.fromDate.localeCompare(b.fromDate));
  const history = leaveRequests.filter((r) => r.status !== 'Pending').sort((a, b) => (b.decidedAt ?? b.createdAt).localeCompare(a.decidedAt ?? a.createdAt));
  const list = mode === 'pending' ? pending : history;

  const submit = (comment: string) => {
    if (!deciding) return false;
    const r = decideLeave(deciding.req.id, deciding.status, comment);
    if (!r.ok) { toast.error(r.error); return false; }
    toast.success(deciding.status === 'Approved' ? 'Leave approved. Balance and attendance updated.' : 'Leave rejected. The employee has been notified.');
    setDeciding(null);
    return true;
  };

  return (
    <div>
      <PendingHistoryToggle mode={mode} onChange={setMode} pending={pending.length} history={history.length} />
      {list.length === 0 ? (
        <EmptyList title={mode === 'pending' ? 'No leave requests waiting' : 'No decided leave requests yet'} />
      ) : (
        <ul className="space-y-3">
          {list.map((req) => (
            <LeaveApprovalCard
              key={req.id}
              request={req}
              impact={leaveApprovalService.balanceImpact(state, req)}
              conflict={req.status === 'Pending' ? leaveApprovalService.conflicts(state, req, user?.employeeId) : undefined}
              onApprove={() => setDeciding({ req, status: 'Approved' })}
              onReject={() => setDeciding({ req, status: 'Rejected' })}
            />
          ))}
        </ul>
      )}
      <Modal isOpen={!!deciding} onClose={() => setDeciding(null)} title={deciding?.status === 'Approved' ? 'Approve leave' : 'Reject leave'} maxWidth="max-w-md">
        {deciding && (
          <CommentDecisionForm
            key={`${deciding.req.id}-${deciding.status}`}
            schema={deciding.status === 'Approved' ? approveLeaveSchema : rejectLeaveSchema}
            label={deciding.status === 'Approved' ? 'Comment (optional)' : 'Reason for rejecting'}
            submitLabel={deciding.status === 'Approved' ? 'Approve' : 'Reject'}
            danger={deciding.status === 'Rejected'}
            onSubmit={submit}
            onCancel={() => setDeciding(null)}
          />
        )}
      </Modal>
    </div>
  );
};

export default LeaveApprovalsTab;
