import { Link } from 'react-router-dom';
import Avatar from '@components/Common/Avatar';
import WorkloadChip from '../WorkloadChip';
import { TeamMemberStats } from '@hooks/useTeamStats';

const th = 'px-3 py-2 text-left text-[11px] font-bold text-gray-500 uppercase tracking-wide';
const td = 'px-3 py-2.5 text-[12px] text-gray-700';

const EmployeeDirectoryTable = ({ rows }: { rows: TeamMemberStats[] }) => (
  <div className="overflow-x-auto">
    <table className="w-full min-w-[760px]">
      <caption className="sr-only">Team members and their task numbers</caption>
      <thead className="bg-gray-50 border-y border-gray-100">
        <tr>
          <th scope="col" className={th}>Name</th>
          <th scope="col" className={th}>Role</th>
          <th scope="col" className={`${th} text-right`}>Active</th>
          <th scope="col" className={`${th} text-right`}>Overdue</th>
          <th scope="col" className={`${th} text-right`}>In review</th>
          <th scope="col" className={`${th} text-right`}>Done this month</th>
          <th scope="col" className={`${th} text-right`}>On time</th>
          <th scope="col" className={th}>Workload</th>
          <th scope="col" className={th}><span className="sr-only">Actions</span></th>
        </tr>
      </thead>
      <tbody className="divide-y divide-gray-100">
        {rows.map(({ employee: e, stats: s }) => (
          <tr key={e.id} className="hover:bg-gray-50/60">
            <td className={td}>
              <div className="flex items-center gap-2">
                <Avatar initials={e.avatarInitials} size="sm" className="bg-teal-primary/10 text-teal-hover font-bold" />
                <div>
                  <p className="font-bold text-gray-900">{e.name}</p>
                  <p className="text-[10px] text-gray-500">{e.email}</p>
                </div>
              </div>
            </td>
            <td className={td}>{e.role}</td>
            <td className={`${td} text-right`}>{s.active}</td>
            <td className={`${td} text-right ${s.overdue > 0 ? 'text-red-600 font-bold' : ''}`}>{s.overdue}</td>
            <td className={`${td} text-right`}>{s.inReview}</td>
            <td className={`${td} text-right`}>{s.completedMonth}</td>
            <td className={`${td} text-right`}>{s.onTimePct === null ? '—' : `${s.onTimePct}%`}</td>
            <td className={td}><WorkloadChip level={s.workload.level} score={s.workload.score} /></td>
            <td className={`${td} whitespace-nowrap text-right space-x-2`}>
              <Link to={`/manager/assign?employee=${e.id}`} className="text-teal-primary font-semibold hover:underline rounded focus:outline-none focus-visible:ring-2 focus-visible:ring-teal-primary" aria-label={`Assign a task to ${e.name}`}>Assign</Link>
              <Link to={`/manager/employees/${e.id}`} className="text-teal-primary font-semibold hover:underline rounded focus:outline-none focus-visible:ring-2 focus-visible:ring-teal-primary" aria-label={`Open ${e.name}'s profile`}>Profile</Link>
              <Link to={`/manager/employees/${e.id}?tab=tasks`} className="text-teal-primary font-semibold hover:underline rounded focus:outline-none focus-visible:ring-2 focus-visible:ring-teal-primary" aria-label={`Open ${e.name}'s task history`}>History</Link>
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  </div>
);

export default EmployeeDirectoryTable;
