import { useState } from 'react';
import { Download, Info } from 'lucide-react';
import PageTransition from '@components/Common/PageTransition';
import Card from '@components/Common/Card';
import Modal from '@components/Common/Modal';
import TodayBoard from '@components/Manager/attendance/TodayBoard';
import MonthGrid, { Legend } from '@components/Manager/attendance/MonthGrid';
import DayDetail from '@components/Manager/attendance/DayDetail';
import { useTeamAttendance, AttendanceRow } from '@hooks/useTeamAttendance';
import { useDocumentTitle } from '@hooks/useDocumentTitle';
import { GridCell, CODE_LABEL } from '@utils/attendanceGrid';
import { toCsv, downloadCsv } from '@utils/csv';
import { formatYmd, toYmd } from '@utils/ymd';
import toast from 'react-hot-toast';

const Stat = ({ label, value }: { label: string; value: string }) => (
  <div className="rounded-xl border border-gray-100 bg-white p-3">
    <p className="text-[11px] font-semibold text-gray-500 uppercase tracking-wide">{label}</p>
    <p className="text-xl font-bold text-gray-900">{value}</p>
  </div>
);

const Attendance = () => {
  useDocumentTitle('Department Attendance');
  const [monthKey, setMonthKey] = useState(() => toYmd(new Date()).slice(0, 7));
  const { days, rows, board, today, summary, todayHoliday } = useTeamAttendance(monthKey);
  const [selected, setSelected] = useState<{ row: AttendanceRow; cell: GridCell } | null>(null);
  const monthName = formatYmd(`${monthKey}-01`, { month: 'long', year: 'numeric' });

  const exportCsv = () => {
    if (rows.length === 0) { toast.error('There is no one to export.'); return; }
    const columns = [
      { header: 'Employee', value: (r: AttendanceRow) => r.employee.name },
      ...days.map((d, i) => ({ header: d, value: (r: AttendanceRow) => r.cells[i].code ?? (r.cells[i].weekend ? 'Weekend' : '') })),
    ];
    const legend = `\r\n\r\nLegend,${Object.entries(CODE_LABEL).map(([k, v]) => `${k} = ${v}`).join(',')}`;
    downloadCsv(`attendance-${monthKey}.csv`, toCsv(rows, columns) + legend);
    toast.success(`Exported ${monthName}`);
  };

  return (
    <PageTransition>
      <div className="mb-5">
        <h1 className="text-2xl font-bold text-gray-900">Department attendance</h1>
        <p className="text-sm text-gray-500 flex items-center gap-1"><Info size={13} aria-hidden="true" /> Includes sample data for the demo; sample rows are labelled.</p>
      </div>

      <Card className="!p-4 mb-5">
        <h2 className="text-[14px] font-bold text-gray-900 mb-3">
          Today · {formatYmd(today, { weekday: 'long', day: 'numeric', month: 'long' })}
          {todayHoliday && <span className="ml-2 text-[12px] font-semibold text-sky-700">Holiday: {todayHoliday.name}</span>}
        </h2>
        {rows.length === 0 ? <p className="text-[12px] text-gray-500">No direct reports.</p> : <TodayBoard board={board} />}
      </Card>

      <Card className="!p-4">
        <div className="flex flex-wrap items-center gap-3 mb-4">
          <h2 className="text-[14px] font-bold text-gray-900 flex-1">Month view</h2>
          <label htmlFor="att-month" className="text-[12px] font-semibold text-gray-600">Month</label>
          <input
            id="att-month"
            type="month"
            value={monthKey}
            onChange={(e) => e.target.value && setMonthKey(e.target.value)}
            className="px-2.5 py-1.5 text-[12px] rounded-lg border border-gray-200 focus:outline-none focus:ring-2 focus:ring-teal-primary"
          />
          <button type="button" onClick={exportCsv} className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-[12px] font-bold text-teal-primary bg-teal-primary/5 hover:bg-teal-primary/10 focus:outline-none focus-visible:ring-2 focus-visible:ring-teal-primary">
            <Download size={13} aria-hidden="true" /> Export month CSV
          </button>
        </div>

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 mb-4">
          <Stat label="Average attendance" value={summary.attendancePct === null ? '—' : `${summary.attendancePct}%`} />
          <Stat label="Late arrivals" value={String(summary.late)} />
          <Stat label="Absences" value={String(summary.absent)} />
          <Stat label="Leave days" value={String(summary.leaveDays)} />
        </div>

        {rows.length === 0 ? (
          <p className="text-[12px] text-gray-500 py-8 text-center">No direct reports to show.</p>
        ) : (
          <>
            <MonthGrid rows={rows} days={days} today={today} onSelect={(row, cell) => setSelected({ row, cell })} />
            <div className="mt-3"><Legend /></div>
          </>
        )}
      </Card>

      <Modal isOpen={!!selected} onClose={() => setSelected(null)} title="Day details" maxWidth="max-w-sm">
        {selected && <DayDetail employee={selected.row.employee} cell={selected.cell} />}
      </Modal>
    </PageTransition>
  );
};

export default Attendance;
