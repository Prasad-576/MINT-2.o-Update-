import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import Card from '../Common/Card';
import Avatar from '../Common/Avatar';
import Badge from '../Common/Badge';
import { useAppData } from '@hooks/useAppData';
import { useTeam } from '@hooks/useTeam';
import { formatDate } from '@utils/date';
import { priorityColor, submissionStatusColor } from '@utils/reviewStatus';
import { Submission } from '../../types/submission';

const ManagerRecentSubmissions = () => {
  const { state } = useAppData();
  const { getEmployeeById, teamSubmissions } = useTeam();
  // Latest eight by submission time.
  const submissions = [...teamSubmissions]
    .sort((a, b) => new Date(b.submittedAt).getTime() - new Date(a.submittedAt).getTime())
    .slice(0, 8);

  return (
    <Card className="mt-8 mb-6 !p-6">
      {/* Header */}
      <div className="flex justify-between items-center mb-6">
        <div>
          <h2 className="text-[17px] font-bold text-gray-900">Recent submissions</h2>
          <p className="text-xs text-gray-400 font-medium">Deliverables submitted across your department</p>
        </div>
        <Link
          to="/manager/reviews?tab=all&sort=newest"
          className="inline-flex items-center gap-1 text-xs font-semibold text-teal-primary hover:text-teal-hover rounded focus:outline-none focus-visible:ring-2 focus-visible:ring-teal-primary"
        >
          View all ({teamSubmissions.length}) <ArrowRight size={13} aria-hidden="true" />
        </Link>
      </div>

      {/* Table */}
      <div className="overflow-x-auto">
        {submissions.length > 0 ? (
          <table className="w-full min-w-[800px] text-left border-collapse">
            <thead>
              <tr className="border-b border-gray-100">
                <th className="pb-3 text-[11px] font-bold text-gray-500 uppercase tracking-wider w-[220px]">Employee</th>
                <th className="pb-3 text-[11px] font-bold text-gray-500 uppercase tracking-wider w-[280px]">Task</th>
                <th className="pb-3 text-[11px] font-bold text-gray-500 uppercase tracking-wider w-[140px]">Submitted</th>
                <th className="pb-3 text-[11px] font-bold text-gray-500 uppercase tracking-wider w-[100px]">Priority</th>
                <th className="pb-3 text-[11px] font-bold text-gray-500 uppercase tracking-wider w-[140px]">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {submissions.map((submission: Submission) => {
                const emp = getEmployeeById(submission.employeeId);
                const employee = emp || {
                  id: submission.employeeId,
                  name: 'Team Member',
                  avatarInitials: 'TM',
                };
                const task = state.tasks.find((t) => t.id === submission.taskId);

                return (
                  <tr key={submission.id} className="hover:bg-gray-50/50 transition-colors group">
                    <td className="py-4 align-middle">
                      <div className="flex items-center gap-3">
                        <Avatar
                          initials={employee.avatarInitials}
                          size="md"
                          className="bg-teal-primary text-white font-semibold text-sm"
                        />
                        <span className="text-[13px] font-bold text-gray-900 leading-tight">
                          {employee.name}
                        </span>
                      </div>
                    </td>
                    <td className="py-4 align-middle pr-4">
                      <span className="text-[13px] font-bold text-gray-900 leading-snug block">
                        {task?.title || 'Submitted Deliverable'}
                      </span>
                      <span className="text-[11px] text-gray-400 font-medium">
                        {task?.project || 'General'}
                      </span>
                    </td>
                    <td className="py-4 align-middle text-[12px] font-semibold text-gray-600">
                      {formatDate(submission.submittedAt)}
                    </td>
                    <td className="py-4 align-middle">
                      <Badge color={priorityColor(task?.priority, true)} className="px-2 py-0.5 rounded text-[11px]">
                        {task?.priority || 'Medium'}
                      </Badge>
                    </td>
                    <td className="py-4 align-middle">
                      <Badge color={submissionStatusColor(submission.status)} className="px-2.5 py-1 rounded-md text-[11px]">
                        {submission.status}
                      </Badge>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        ) : (
          <div className="py-12 text-center text-gray-400 text-sm">
            No submissions recorded yet.
          </div>
        )}
      </div>
    </Card>
  );
};

export default ManagerRecentSubmissions;
