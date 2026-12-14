import { useState } from 'react';
import { Navigate, Link, useParams, useSearchParams } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import PageTransition from '@components/Common/PageTransition';
import Card from '@components/Common/Card';
import TaskDetailsModal from '@components/Dashboard/TaskDetailsModal';
import { taskToCardData, TaskData } from '@components/Dashboard/TaskCard';
import EmployeeDetailHeader from '@components/Manager/employees/EmployeeDetailHeader';
import OverviewTab from '@components/Manager/employees/OverviewTab';
import EmployeeTasksTab from '@components/Manager/employees/EmployeeTasksTab';
import PerformanceTab from '@components/Manager/employees/PerformanceTab';
import AttendanceLeaveTab from '@components/Manager/employees/AttendanceLeaveTab';
import PrivateNotes from '@components/Manager/employees/PrivateNotes';
import GoalsPanel from '@components/Manager/employees/GoalsPanel';
import KudosTab from '@components/Manager/employees/KudosTab';
import { useEmployeeDetail } from '@hooks/useEmployeeDetail';
import { useDocumentTitle } from '@hooks/useDocumentTitle';

const TABS = [
  { key: 'overview', label: 'Overview' },
  { key: 'tasks', label: 'Tasks' },
  { key: 'performance', label: 'Performance' },
  { key: 'attendance', label: 'Attendance & leave' },
  { key: 'notes', label: 'Notes & goals' },
  { key: 'kudos', label: 'Kudos' },
] as const;
type TabKey = (typeof TABS)[number]['key'];

const EmployeeDetail = () => {
  const { employeeId } = useParams();
  const [params, setParams] = useSearchParams();
  const data = useEmployeeDetail(employeeId);
  const [detail, setDetail] = useState<TaskData | null>(null);
  useDocumentTitle(data.employee ? data.employee.name : 'Employee');

  // Permission check: anyone outside the manager's team goes back to the directory.
  if (!data.employee) return <Navigate to="/manager/employees" replace />;

  const raw = params.get('tab');
  const tab: TabKey = TABS.some((t) => t.key === raw) ? (raw as TabKey) : 'overview';
  const go = (key: TabKey) => setParams(key === 'overview' ? {} : { tab: key });

  return (
    <PageTransition>
      <Link to="/manager/employees" className="inline-flex items-center gap-1 text-[12px] font-semibold text-gray-500 hover:text-gray-900 mb-3 rounded focus:outline-none focus-visible:ring-2 focus-visible:ring-teal-primary">
        <ArrowLeft size={13} aria-hidden="true" /> All employees
      </Link>
      <Card className="!p-5 mb-4">
        <EmployeeDetailHeader employee={data.employee} workload={data.stats.workload} onGiveKudos={() => go('kudos')} />
      </Card>

      <div role="tablist" aria-label="Employee sections" className="flex gap-1 border-b border-gray-200 mb-4 overflow-x-auto">
        {TABS.map((t) => (
          <button
            key={t.key}
            type="button"
            role="tab"
            id={`tab-${t.key}`}
            aria-selected={tab === t.key}
            aria-controls="employee-tabpanel"
            onClick={() => go(t.key)}
            className={`relative whitespace-nowrap px-3 py-2 text-[13px] font-semibold rounded-t-md focus:outline-none focus-visible:ring-2 focus-visible:ring-teal-primary ${tab === t.key ? 'text-teal-primary' : 'text-gray-500 hover:text-gray-900'}`}
          >
            {t.label}
            {tab === t.key && <span className="absolute left-0 right-0 -bottom-px h-0.5 bg-teal-primary" />}
          </button>
        ))}
      </div>

      <Card className="!p-4" >
        <div id="employee-tabpanel" role="tabpanel" aria-labelledby={`tab-${tab}`}>
          {tab === 'overview' && <OverviewTab data={data} />}
          {tab === 'tasks' && <EmployeeTasksTab data={data} onOpen={(t) => setDetail(taskToCardData(t))} />}
          {tab === 'performance' && <PerformanceTab data={data} />}
          {tab === 'attendance' && <AttendanceLeaveTab data={data} />}
          {tab === 'notes' && (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
              <PrivateNotes employeeId={data.employee.id} />
              <GoalsPanel employeeId={data.employee.id} />
            </div>
          )}
          {tab === 'kudos' && <KudosTab employee={data.employee} />}
        </div>
      </Card>

      <TaskDetailsModal isOpen={!!detail} onClose={() => setDetail(null)} task={detail} />
    </PageTransition>
  );
};

export default EmployeeDetail;
