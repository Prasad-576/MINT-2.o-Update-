import React, { useMemo } from 'react';
import PageTransition from '@components/Common/PageTransition';
import { useAppData } from '@hooks/useAppData';
import { useAuth } from '@hooks/useAuth';
import { useDocumentTitle } from '@hooks/useDocumentTitle';
import { LeaveRequest } from '../types/leave';
import { LeaveBalancesCard } from '@components/Dashboard/Leave/LeaveBalancesCard';
import { LeaveRequestForm } from '@components/Dashboard/Leave/LeaveRequestForm';
import { LeaveRequestsList } from '@components/Dashboard/Leave/LeaveRequestsList';
import { UpcomingHolidaysCard } from '@components/Dashboard/Leave/UpcomingHolidaysCard';

export const LeavePage: React.FC = () => {
  useDocumentTitle('Leave Management');
  const { state, submitLeaveRequest, cancelLeaveRequest } = useAppData();
  const { user } = useAuth();
  const employeeId = user?.employeeId || 'emp-1';

  const userBalance = useMemo(() => {
    return (
      state.leaveBalances[employeeId] || {
        Casual: 12,
        Sick: 8,
        Earned: 15,
      }
    );
  }, [state.leaveBalances, employeeId]);

  const userRequests = useMemo(() => {
    return state.leaveRequests.filter((r: LeaveRequest) => r.employeeId === employeeId);
  }, [state.leaveRequests, employeeId]);

  return (
    <PageTransition>
      <div className="space-y-6 pb-12">
        {/* Header */}
        <div>
          <h1 className="text-2xl font-bold text-gray-900 tracking-tight">Leave Management</h1>
          <p className="text-sm text-gray-500 mt-1">
            Apply for leave, check available quotas, track approval status, and view holiday calendars.
          </p>
        </div>

        {/* Leave Balances Row */}
        <LeaveBalancesCard balances={userBalance} />

        {/* Form and Lists Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <div className="lg:col-span-5">
            <LeaveRequestForm
              employeeId={employeeId}
              balances={userBalance}
              existingRequests={userRequests}
              onSubmitRequest={submitLeaveRequest}
            />
          </div>

          <div className="lg:col-span-7 space-y-6">
            <LeaveRequestsList
              requests={userRequests}
              onCancelRequest={cancelLeaveRequest}
            />

            <UpcomingHolidaysCard holidays={state.holidays} />
          </div>
        </div>
      </div>
    </PageTransition>
  );
};

export default LeavePage;
