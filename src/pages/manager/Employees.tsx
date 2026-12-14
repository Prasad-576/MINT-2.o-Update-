import { useState } from 'react';
import { Users } from 'lucide-react';
import PageTransition from '@components/Common/PageTransition';
import Card from '@components/Common/Card';
import EmployeeGridCard from '@components/ManagerDashboard/EmployeeGridCard';
import EmployeeDirectoryToolbar from '@components/Manager/employees/EmployeeDirectoryToolbar';
import EmployeeDirectoryTable from '@components/Manager/employees/EmployeeDirectoryTable';
import { useEmployeeDirectory } from '@hooks/useEmployeeDirectory';
import { useTeamCsvExport } from '@hooks/useTeamCsvExport';
import { useTeam } from '@hooks/useTeam';
import { useDocumentTitle } from '@hooks/useDocumentTitle';

const Employees = () => {
  useDocumentTitle('Department Employees');
  const { currentDepartment } = useTeam();
  const { filters, set, reset, hasActive, rows, total, roles } = useEmployeeDirectory();
  const exportCsv = useTeamCsvExport();
  const [view, setView] = useState<'cards' | 'table'>('cards');

  return (
    <PageTransition>
      <div className="mb-5">
        <h1 className="text-2xl font-bold text-gray-900">Department employees</h1>
        <p className="text-sm text-gray-500">
          {total} direct reports in {currentDepartment?.name ?? 'your department'}
          {hasActive ? ` · showing ${rows.length}` : ''}
        </p>
      </div>
      <Card className="!p-4">
        <EmployeeDirectoryToolbar
          filters={filters}
          set={set}
          reset={reset}
          hasActive={hasActive}
          roles={roles}
          view={view}
          onViewChange={setView}
          // Exports what is on screen, so a filtered list exports filtered.
          onExport={() => exportCsv(rows)}
        />
        {rows.length === 0 ? (
          <div className="py-12 text-center text-gray-500">
            <Users size={28} className="mx-auto mb-2 text-gray-300" aria-hidden="true" />
            <p className="text-[13px] font-semibold">{hasActive ? 'No one matches these filters' : 'No direct reports yet'}</p>
            {hasActive && <p className="text-[11px] text-gray-400 mt-1">Try clearing the filters.</p>}
          </div>
        ) : view === 'cards' ? (
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
            {rows.map(({ employee, stats }) => <EmployeeGridCard key={employee.id} employee={employee} stats={stats} />)}
          </div>
        ) : (
          <EmployeeDirectoryTable rows={rows} />
        )}
      </Card>
    </PageTransition>
  );
};

export default Employees;
