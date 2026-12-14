import { CellCode, CODE_LABEL, GridCell } from '@utils/attendanceGrid';
import { AttendanceRow } from '@hooks/useTeamAttendance';
import { parseYmd, formatYmd } from '@utils/ymd';

const CELL_STYLE: Record<CellCode, string> = {
  P: 'bg-green-100 text-green-800',
  L: 'bg-amber-100 text-amber-800',
  A: 'bg-red-100 text-red-700',
  V: 'bg-purple-100 text-purple-800',
  H: 'bg-sky-100 text-sky-800',
};

const cellLabel = (name: string, c: GridCell) =>
  `${name}, ${formatYmd(c.day, { weekday: 'long', day: 'numeric', month: 'long' })}: ${c.code ? CODE_LABEL[c.code] : c.weekend ? 'weekend' : c.future ? 'upcoming' : 'no record'}`;

export const Legend = () => (
  <ul aria-label="Legend" className="flex flex-wrap gap-3 text-[11px] text-gray-600">
    {(Object.keys(CODE_LABEL) as CellCode[]).map((c) => (
      <li key={c} className="flex items-center gap-1">
        <span className={`inline-flex w-5 h-5 items-center justify-center rounded font-bold ${CELL_STYLE[c]}`}>{c}</span> {CODE_LABEL[c]}
      </li>
    ))}
    <li className="flex items-center gap-1"><span className="inline-block w-5 h-5 rounded bg-gray-100" /> Weekend</li>
    <li className="flex items-center gap-1"><span className="inline-flex w-5 h-5 items-center justify-center rounded border border-dashed border-gray-300 text-gray-400">·</span> No record</li>
  </ul>
);

const MonthGrid = ({ rows, days, today, onSelect }: { rows: AttendanceRow[]; days: string[]; today: string; onSelect: (row: AttendanceRow, cell: GridCell) => void }) => (
  <div className="overflow-x-auto">
    <table className="border-separate border-spacing-0.5">
      <caption className="sr-only">Attendance by person and day</caption>
      <thead>
        <tr>
          <th scope="col" className="sticky left-0 bg-white text-left text-[11px] font-bold text-gray-500 pr-3 min-w-[140px]">Employee</th>
          {days.map((d) => (
            <th key={d} scope="col" className={`text-[10px] font-semibold w-7 ${d === today ? 'text-teal-primary' : 'text-gray-500'}`}>
              <span aria-hidden="true">{parseYmd(d).getDate()}</span>
              <span className="sr-only">{formatYmd(d, { weekday: 'short', day: 'numeric' })}</span>
            </th>
          ))}
        </tr>
      </thead>
      <tbody>
        {rows.map((row) => (
          <tr key={row.employee.id}>
            <th scope="row" className="sticky left-0 bg-white text-left text-[12px] font-semibold text-gray-800 pr-3 whitespace-nowrap">{row.employee.name}</th>
            {row.cells.map((c) => (
              <td key={c.day} className="p-0">
                <button
                  type="button"
                  onClick={() => onSelect(row, c)}
                  aria-label={cellLabel(row.employee.name, c)}
                  className={`w-7 h-7 rounded text-[11px] font-bold focus:outline-none focus-visible:ring-2 focus-visible:ring-teal-primary ${
                    c.code ? CELL_STYLE[c.code] : c.weekend ? 'bg-gray-100 text-gray-300' : c.future ? 'bg-white text-gray-200' : 'border border-dashed border-gray-200 text-gray-300'
                  } ${c.day === today ? 'outline outline-2 outline-teal-primary/50' : ''}`}
                >
                  {c.code ?? (c.weekend ? '' : '·')}
                </button>
              </td>
            ))}
          </tr>
        ))}
      </tbody>
    </table>
  </div>
);

export default MonthGrid;
