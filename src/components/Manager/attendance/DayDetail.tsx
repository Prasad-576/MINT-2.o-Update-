import { CODE_LABEL, GridCell, isSampleRecord } from '@utils/attendanceGrid';
import { formatYmd } from '@utils/ymd';
import { formatTime } from '@utils/date';
import { Employee } from '../../../types/people';

const Row = ({ label, value }: { label: string; value: string }) => (
  <div className="flex justify-between gap-4 py-1.5 border-b border-gray-100 last:border-0 text-[13px]">
    <dt className="text-gray-500">{label}</dt>
    <dd className="text-gray-900 font-medium text-right">{value}</dd>
  </div>
);

const DayDetail = ({ employee, cell }: { employee: Employee; cell: GridCell }) => {
  const r = cell.record;
  return (
    <div className="p-5">
      <p className="text-[14px] font-bold text-gray-900">{employee.name}</p>
      <p className="text-[12px] text-gray-500 mb-3">{formatYmd(cell.day, { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })}</p>
      <dl>
        <Row label="Status" value={cell.code ? CODE_LABEL[cell.code] : cell.weekend ? 'Weekend' : cell.future ? 'Upcoming' : 'No record'} />
        {r?.checkInAt && <Row label="Checked in" value={formatTime(r.checkInAt)} />}
        {r?.checkOutAt && <Row label="Checked out" value={formatTime(r.checkOutAt)} />}
        {r?.checkInAt && !r.checkOutAt && <Row label="Checked out" value="Not yet" />}
        {cell.holiday && <Row label="Holiday" value={cell.holiday.name} />}
        {r?.notes && <Row label="Notes" value={r.notes} />}
        {r && <Row label="Source" value={isSampleRecord(r) ? 'Sample data' : 'Recorded in app'} />}
      </dl>
    </div>
  );
};

export default DayDetail;
