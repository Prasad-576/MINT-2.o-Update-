import { Link } from 'react-router-dom';
import { Download, ArrowRight } from 'lucide-react';
import EmployeeGridCard from './EmployeeGridCard';
import Card from '../Common/Card';
import { useTeam } from '@hooks/useTeam';
import { useTeamStats } from '@hooks/useTeamStats';
import { useTeamCsvExport } from '@hooks/useTeamCsvExport';

const PREVIEW_COUNT = 6;

/** Dashboard preview of the team: first six people, with export and a link to the full directory. */
const DepartmentEmployeesSection = () => {
  const { currentDepartment } = useTeam();
  const members = useTeamStats();
  const exportCsv = useTeamCsvExport();

  return (
    <Card className="mt-8 mb-8 !p-5 md:!p-6 overflow-hidden">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between mb-6 gap-4">
        <div>
          <h2 className="text-[15px] font-bold text-gray-900">Department employees</h2>
          <p className="text-[11px] text-gray-500 mt-0.5">
            {members.length} direct reports in {currentDepartment?.name}
          </p>
        </div>
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => exportCsv()}
            className="inline-flex items-center gap-1.5 text-[12px] font-bold text-teal-primary hover:text-teal-hover transition-colors bg-teal-primary/5 hover:bg-teal-primary/10 px-3 py-1.5 rounded-lg focus:outline-none focus-visible:ring-2 focus-visible:ring-teal-primary"
          >
            <Download size={13} aria-hidden="true" /> Export team CSV
          </button>
          <Link
            to="/manager/employees"
            className="inline-flex items-center gap-1 text-[12px] font-bold text-teal-primary hover:text-teal-hover rounded focus:outline-none focus-visible:ring-2 focus-visible:ring-teal-primary"
          >
            View all <ArrowRight size={13} aria-hidden="true" />
          </Link>
        </div>
      </div>

      {members.length === 0 ? (
        <div className="p-8 text-center bg-white rounded-xl border border-dashed border-gray-200 text-gray-500 text-xs">
          No direct reports found for this department.
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {members.slice(0, PREVIEW_COUNT).map(({ employee, stats }) => (
            <EmployeeGridCard key={employee.id} employee={employee} stats={stats} />
          ))}
        </div>
      )}
    </Card>
  );
};

export default DepartmentEmployeesSection;
