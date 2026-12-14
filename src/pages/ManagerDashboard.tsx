import { useState, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { useApprovals } from '@hooks/useApprovals';
import StatCard from '@components/Dashboard/StatCard';
import TaskCard, { TaskData, taskToCardData } from '@components/Dashboard/TaskCard';
import ManagerCalendarWidget from '@components/ManagerDashboard/ManagerCalendarWidget';
import ManagerUpcomingMeetings from '@components/ManagerDashboard/ManagerUpcomingMeetings';
import TaskDetailsModal from '@components/Dashboard/TaskDetailsModal';
import AssignTaskSection from '@components/ManagerDashboard/AssignTaskSection';
import DepartmentEmployeesSection from '@components/ManagerDashboard/DepartmentEmployeesSection';
import TaskReviewCenterSection from '@components/ManagerDashboard/TaskReviewCenterSection';
import ManagerRecentSubmissions from '@components/ManagerDashboard/ManagerRecentSubmissions';
import PageTransition from '@components/Common/PageTransition';
import AttentionPanel from '@components/ManagerDashboard/home/AttentionPanel';
import TeamWorkloadCompact from '@components/ManagerDashboard/home/TeamWorkloadCompact';
import TodayAgenda from '@components/ManagerDashboard/home/TodayAgenda';
import RecentActivityFeed from '@components/ManagerDashboard/home/RecentActivityFeed';
import { useManagerDashboard } from '@hooks/useManagerDashboard';
import { CheckSquare, Clock, CheckCircle, ArrowUpRight, Users, Calendar, Check, X } from 'lucide-react';
import { useAppData } from '@hooks/useAppData';
import { useAuth } from '@hooks/useAuth';
import { useTeam } from '@hooks/useTeam';
import { useDocumentTitle } from '@hooks/useDocumentTitle';
import { greeting, formatDate } from '@utils/date';
import { calculateLeaveDays } from '@services/leaveService';
import toast from 'react-hot-toast';

const ManagerDashboard = () => {
  useDocumentTitle('Manager Dashboard');
  const [selectedTask, setSelectedTask] = useState<TaskData | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [rejectingId, setRejectingId] = useState<string | null>(null);
  const [rejectComment, setRejectComment] = useState('');

  const { state } = useAppData();
  const { decideLeave } = useApprovals();
  const { user } = useAuth();
  const { teamLeaveRequests, currentDepartment, getEmployeeById } = useTeam();
  const { attention, stats, workload, agenda, activity } = useManagerDashboard();
  const managerFirstName = user?.name?.split(' ')[0] ?? '';
  const managerId = user?.employeeId ?? '';

  const managerActiveTasks = useMemo(() => {
    return state.tasks
      .filter((t) => t.assigneeId === managerId && t.status !== 'Completed' && t.status !== 'Approved')
      .map((t) => taskToCardData(t));
  }, [state.tasks, managerId]);

  const pendingLeaveRequests = useMemo(() => teamLeaveRequests.filter((r) => r.status === 'Pending'), [teamLeaveRequests]);

  // Same permission and balance checks as the approvals hub.
  const handleApproveLeave = (reqId: string) => {
    const r = decideLeave(reqId, 'Approved', 'Approved by department manager');
    if (!r.ok) { toast.error(r.error); return; }
    toast.success('Leave request approved! Balance and attendance updated.');
  };

  const handleRejectLeave = (reqId: string) => {
    if (!rejectComment.trim()) { toast.error('A comment is required when rejecting a leave request.'); return; }
    const r = decideLeave(reqId, 'Rejected', rejectComment.trim());
    if (!r.ok) { toast.error(r.error); return; }
    toast.success('Leave request rejected.');
    setRejectingId(null);
    setRejectComment('');
  };

  return (
    <PageTransition>
      <div className="grid grid-cols-1 xl:grid-cols-[1fr_320px] gap-8">
        <div className="flex flex-col">
          <div className="mb-6">
            <div className="flex items-center gap-2 mb-1">
              <h1 className="text-2xl font-bold text-gray-900">{greeting()}, {managerFirstName}</h1>
              <span className="text-2xl animate-wave origin-bottom-right">👋</span>
            </div>
            <p className="text-teal-primary font-semibold text-sm mb-2">
              {currentDepartment?.name} Department Manager
            </p>
            <p className="text-gray-500 text-sm">Manage your department efficiently and review employee submissions.</p>
          </div>

          <AttentionPanel rows={attention} />

          {/* Counts are scoped to direct reports; trends compare the last 30 days with the 30 before. */}
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4 lg:gap-5 mb-8">
            <StatCard icon={<CheckSquare className="text-teal-primary" size={20} />} iconBg="bg-teal-primary/10" count={String(stats.assigned.value)} label="Tasks Assigned" trend={stats.assigned.trend} trendText={stats.assigned.text} href="/manager/tasks" />
            <StatCard icon={<Clock className="text-orange-600" size={20} />} iconBg="bg-orange-100" count={String(stats.pending.value)} label="Pending Review" trend={stats.pending.trend} trendText={stats.pending.text} href="/manager/reviews" />
            <StatCard icon={<CheckCircle className="text-green-600" size={20} />} iconBg="bg-green-100" count={String(stats.completed.value)} label="Completed (30 days)" trend={stats.completed.trend} trendText={stats.completed.text} />
            <StatCard icon={<ArrowUpRight className="text-purple-600" size={20} />} iconBg="bg-purple-100" count={String(stats.forwarded.value)} label="Sent to Founder" trend={stats.forwarded.trend} trendText={stats.forwarded.text} href="/manager/reviews?tab=forwarded" />
            <StatCard icon={<Users className="text-indigo-600" size={20} />} iconBg="bg-indigo-100" count={String(stats.employees.value)} label="Department Employees" trend={stats.employees.trend} trendText={stats.employees.text} href="/manager/employees" />
          </div>

          <TeamWorkloadCompact members={workload} />

          <div className="mb-8">
            <div className="flex justify-between items-center mb-5">
              <h2 className="text-lg font-bold text-gray-900">My active tasks</h2>
              <Link to="/manager/tasks?tab=mine" className="text-sm font-semibold text-teal-primary hover:text-teal-hover rounded focus:outline-none focus-visible:ring-2 focus-visible:ring-teal-primary">
                {managerActiveTasks.length} active · View all
              </Link>
            </div>
            {managerActiveTasks.length > 0 ? (
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {managerActiveTasks.map((task) => (
                  <TaskCard
                    key={task.id || task.title}
                    task={task}
                    hideProgress
                    onContinue={() => {
                      setSelectedTask(task);
                      setIsModalOpen(true);
                    }}
                  />
                ))}
              </div>
            ) : (
              <div className="p-8 text-center bg-white rounded-xl border border-dashed border-gray-200 text-gray-500 text-xs">
                No active manager tasks assigned at the moment.
              </div>
            )}
          </div>

          <AssignTaskSection />
          <DepartmentEmployeesSection />
          <TaskReviewCenterSection />

          {/* Department Leave Requests Card */}
          <div className="bg-white rounded-xl border border-gray-200/80 p-5 shadow-xs mb-8">
            <div className="flex items-center justify-between pb-3 mb-4 border-b border-gray-100">
              <div className="flex items-center gap-2">
                <Calendar size={18} className="text-teal-primary" />
                <h2 className="text-base font-bold text-gray-900">Leave requests</h2>
              </div>
              <span className="text-xs font-semibold px-2 py-0.5 rounded-full bg-teal-50 text-teal-800 border border-teal-200">
                {pendingLeaveRequests.length} Pending
              </span>
            </div>

            {pendingLeaveRequests.length === 0 ? (
              <p className="text-xs text-gray-500 py-3 text-center">
                No pending leave requests for the department.
              </p>
            ) : (
              <div className="space-y-3">
                {pendingLeaveRequests.map((req) => {
                  const emp = getEmployeeById(req.employeeId);
                  const days = calculateLeaveDays(req.fromDate, req.toDate, req.halfDay);
                  const isRejecting = rejectingId === req.id;

                  return (
                    <div key={req.id} className="p-3.5 rounded-lg border border-gray-200 bg-gray-50/40 flex flex-col gap-2">
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                        <div>
                          <div className="flex items-center gap-2">
                            <span className="text-xs font-bold text-gray-900">{emp?.name || 'Team Member'}</span>
                            <span className="text-gray-300">•</span>
                            <span className="text-xs font-semibold text-teal-primary">{req.type} Leave</span>
                            <span className="text-[11px] text-gray-500">
                              ({days} {days === 1 ? 'day' : 'days'} {req.halfDay ? 'Half Day' : ''})
                            </span>
                          </div>
                          <p className="text-xs text-gray-500 mt-0.5">
                            Dates: <strong className="text-gray-800">{formatDate(`${req.fromDate}T00:00:00`)}</strong> to <strong className="text-gray-800">{formatDate(`${req.toDate}T00:00:00`)}</strong>
                          </p>
                        </div>

                        {!isRejecting && (
                          <div className="flex items-center gap-2 self-start sm:self-auto">
                            <button
                              type="button"
                              onClick={() => handleApproveLeave(req.id)}
                              className="inline-flex items-center gap-1 px-3 py-1.5 rounded-md text-xs font-semibold bg-teal-primary text-white hover:bg-teal-hover transition shadow-2xs"
                            >
                              <Check size={13} />
                              Approve
                            </button>
                            <button
                              type="button"
                              onClick={() => { setRejectingId(req.id); setRejectComment(''); }}
                              className="inline-flex items-center gap-1 px-3 py-1.5 rounded-md text-xs font-semibold bg-white border border-rose-200 text-rose-700 hover:bg-rose-50 transition"
                            >
                              <X size={13} />
                              Reject
                            </button>
                          </div>
                        )}
                      </div>

                      <p className="text-xs text-gray-600 italic bg-white p-2 rounded border border-gray-200/60">
                        "{req.reason}"
                      </p>

                      {isRejecting && (
                        <div className="mt-2 p-2.5 rounded-md bg-rose-50/60 border border-rose-200 space-y-2">
                          <label className="block text-xs font-semibold text-rose-900">
                            Rejection Reason (required):
                          </label>
                          <input
                            type="text"
                            value={rejectComment}
                            onChange={(e) => setRejectComment(e.target.value)}
                            placeholder="Provide reason for rejecting..."
                            className="w-full text-xs rounded border border-rose-300 p-2 bg-white text-gray-900 focus:outline-hidden focus:ring-1 focus:ring-rose-500"
                            autoFocus
                          />
                          <div className="flex justify-end gap-2">
                            <button
                              type="button"
                              onClick={() => setRejectingId(null)}
                              className="px-2.5 py-1 rounded text-xs font-medium text-gray-600 hover:bg-gray-200/50"
                            >
                              Cancel
                            </button>
                            <button
                              type="button"
                              onClick={() => handleRejectLeave(req.id)}
                              className="px-3 py-1 rounded text-xs font-semibold bg-rose-600 text-white hover:bg-rose-700"
                            >
                              Confirm Rejection
                            </button>
                          </div>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          <ManagerRecentSubmissions />
        </div>

        <div className="flex flex-col gap-4">
          <TodayAgenda items={agenda} />
          <RecentActivityFeed items={activity} />
          <ManagerCalendarWidget />
          <ManagerUpcomingMeetings />
        </div>
        
        <TaskDetailsModal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} task={selectedTask} />
      </div>
    </PageTransition>
  );
};

export default ManagerDashboard;
