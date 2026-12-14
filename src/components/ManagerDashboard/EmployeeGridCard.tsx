import { useNavigate } from 'react-router-dom';
import Card from '../Common/Card';
import Avatar from '../Common/Avatar';
import Button from '../Common/Button';
import WorkloadBar from '../Manager/WorkloadBar';
import { Employee } from '../../types/people';
import { EmployeeStats } from '@utils/teamStats';

interface EmployeeGridCardProps {
  employee: Employee;
  stats: EmployeeStats;
}

const Stat = ({ value, label, alert }: { value: number | string; label: string; alert?: boolean }) => (
  <div className="text-center p-1.5 bg-gray-50 rounded-lg">
    <p className={`text-[13px] font-bold ${alert ? 'text-red-600' : 'text-gray-900'}`}>{value}</p>
    <p className="text-[9px] font-semibold text-gray-500 uppercase tracking-wide">{label}</p>
  </div>
);

/** Team member card. Every number comes from utils/teamStats, same as the detail page. */
const EmployeeGridCard = ({ employee, stats }: EmployeeGridCardProps) => {
  const navigate = useNavigate();
  const presence = employee.sampleOnline ? 'Online' : 'Offline';

  return (
    <Card hoverEffect className="!p-3 flex flex-col h-full border-gray-100 shadow-sm">
      <div className="flex items-center gap-2.5 mb-3">
        <div className="relative">
          <Avatar initials={employee.avatarInitials} size="md" className="bg-teal-primary/10 text-teal-hover" />
          <span
            title={`${presence} (sample data)`}
            className={`absolute bottom-0 right-0 w-2.5 h-2.5 border-2 border-white rounded-full ${employee.sampleOnline ? 'bg-emerald-500' : 'bg-gray-400'}`}
          />
          <span className="sr-only">{presence} (sample data)</span>
        </div>
        <div className="overflow-hidden flex-1">
          <h3 className="text-[13px] font-bold text-gray-900 leading-tight truncate">{employee.name}</h3>
          <p className="text-[10px] font-medium text-gray-500 truncate mt-0.5">{employee.role}</p>
        </div>
        <span className="text-[10px] font-semibold text-gray-500 shrink-0" title="On-time rate of completed tasks">
          {stats.onTimePct === null ? 'No completions' : `${stats.onTimePct}% on time`}
        </span>
      </div>

      <div className="grid grid-cols-4 gap-1.5 mb-3">
        <Stat value={stats.active} label="Active" />
        <Stat value={stats.overdue} label="Overdue" alert={stats.overdue > 0} />
        <Stat value={stats.inReview} label="Review" />
        <Stat value={stats.completedMonth} label="Done/mo" />
      </div>

      <div className="mb-4"><WorkloadBar workload={stats.workload} /></div>

      <div className="mt-auto grid grid-cols-3 gap-2">
        <Button variant="primary" onClick={() => navigate(`/manager/assign?employee=${employee.id}`)} className="py-2 px-1 text-xs shadow-sm shadow-blue-500/20" aria-label={`Assign a task to ${employee.name}`}>
          Assign
        </Button>
        <Button variant="outline" onClick={() => navigate(`/manager/employees/${employee.id}`)} className="py-2 px-1 text-xs border-gray-200" aria-label={`Open ${employee.name}'s profile`}>
          Profile
        </Button>
        <Button variant="outline" onClick={() => navigate(`/manager/employees/${employee.id}?tab=tasks`)} className="py-2 px-1 text-xs border-gray-200" aria-label={`Open ${employee.name}'s task history`}>
          History
        </Button>
      </div>
    </Card>
  );
};

export default EmployeeGridCard;
