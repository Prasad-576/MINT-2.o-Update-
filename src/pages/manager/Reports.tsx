import { Download, Printer } from 'lucide-react';
import PageTransition from '@components/Common/PageTransition';
import Card from '@components/Common/Card';
import Button from '@components/Common/Button';
import ReportFilters from '@components/Manager/reports/ReportFilters';
import SummaryCards from '@components/Manager/reports/SummaryCards';
import EmployeeReportTable from '@components/Manager/reports/EmployeeReportTable';
import BarChart from '@components/Manager/charts/BarChart';
import DonutChart from '@components/Manager/charts/DonutChart';
import HorizontalBarChart from '@components/Manager/charts/HorizontalBarChart';
import LineChart from '@components/Manager/charts/LineChart';
import { useReport } from '@hooks/useReport';
import { useReportExports } from '@hooks/useReportExports';
import { useTeam } from '@hooks/useTeam';
import { useAuth } from '@hooks/useAuth';
import { useDocumentTitle } from '@hooks/useDocumentTitle';
import { formatYmd } from '@utils/ymd';
import '../../styles/print.css';

const Reports = () => {
  useDocumentTitle('Performance Reports');
  const r = useReport();
  const { teamEmployees, currentDepartment } = useTeam();
  const { user } = useAuth();
  const { downloadTable, downloadTasks } = useReportExports(r.range, r.showHours);
  const fmt = (d: string) => formatYmd(d, { day: 'numeric', month: 'short', year: 'numeric' });
  const rangeLabel = `${fmt(r.range.from)} – ${fmt(r.range.to)}`;
  const peopleLabel = r.selected.length === 0 ? 'Whole team' : r.selected.map((id) => teamEmployees.find((e) => e.id === id)?.name).filter(Boolean).join(', ');

  return (
    <PageTransition>
      <div className="report-print">
        <div className="print-only mb-4 border-b border-gray-300 pb-2">
          <p className="text-lg font-bold">Performance report · {currentDepartment?.name}</p>
          <p className="text-sm">Prepared by {user?.name} · {rangeLabel} · {peopleLabel}</p>
        </div>

        <div className="no-print flex flex-wrap items-start justify-between gap-3 mb-4">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Performance reports</h1>
            <p className="text-sm text-gray-500">{rangeLabel} · {peopleLabel}</p>
          </div>
          <div className="flex flex-wrap gap-2">
            <Button variant="outline" onClick={() => downloadTable(r.table)} className="text-[12px] gap-1"><Download size={13} aria-hidden="true" /> Download table (CSV)</Button>
            <Button variant="outline" onClick={() => downloadTasks(r.tasks, r.submissions)} className="text-[12px] gap-1"><Download size={13} aria-hidden="true" /> Download tasks (CSV)</Button>
            <Button onClick={() => window.print()} className="text-[12px] gap-1"><Printer size={13} aria-hidden="true" /> Print report</Button>
          </div>
        </div>

        <ReportFilters
          key={`${r.preset}-${r.range.from}-${r.range.to}`}
          preset={r.preset}
          range={r.range}
          onPreset={r.setPreset}
          onCustom={r.setCustom}
          employees={teamEmployees}
          selected={r.selected}
          onSelected={r.setSelected}
        />

        <SummaryCards current={r.current} previous={r.previous} previousHasData={r.previousHasData} showHours={r.showHours} prevLabel={`${fmt(r.prevRange.from)} – ${fmt(r.prevRange.to)}`} />

        <div className="grid grid-cols-1 xl:grid-cols-2 gap-4 mb-5">
          <BarChart title="Tasks completed per week" data={r.perWeek} valueLabel="Completed" />
          <DonutChart title="Tasks by status" data={r.byStatus} centerLabel="assigned" />
          <HorizontalBarChart title="Tasks assigned per employee" data={r.perEmployee} />
          <LineChart title="On-time % per week" data={r.onTime} />
        </div>

        <Card className="!p-4">
          <h2 className="text-[14px] font-bold text-gray-900 mb-1">Employees</h2>
          <p className="text-[11px] text-gray-500 mb-3 no-print">Select a column to sort, or a row to open the profile.</p>
          <EmployeeReportTable rows={r.table} showHours={r.showHours} />
        </Card>
      </div>
    </PageTransition>
  );
};

export default Reports;
