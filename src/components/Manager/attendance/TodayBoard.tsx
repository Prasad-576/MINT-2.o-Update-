import Avatar from '@components/Common/Avatar';
import { TODAY_COLUMNS, TodayColumn, isSampleRecord } from '@utils/attendanceGrid';
import { formatTime } from '@utils/date';
import { Employee } from '../../../types/people';
import { AttendanceRecord } from '../../../types/attendance';

const accent: Record<TodayColumn, string> = {
  Present: 'border-t-green-500',
  Late: 'border-t-amber-500',
  Absent: 'border-t-red-500',
  'On leave': 'border-t-purple-500',
  'Not checked in': 'border-t-gray-300',
};

type Board = Record<TodayColumn, { employee: Employee; record?: AttendanceRecord }[]>;

const TodayBoard = ({ board }: { board: Board }) => (
  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
    {TODAY_COLUMNS.map((col) => (
      <section key={col} aria-label={col} className={`rounded-xl border border-gray-200 border-t-4 ${accent[col]} bg-white p-3`}>
        <h3 className="text-[12px] font-bold text-gray-800 mb-2 flex justify-between">
          {col} <span className="text-gray-500">{board[col].length}</span>
        </h3>
        {board[col].length === 0 ? (
          <p className="text-[11px] text-gray-400">No one</p>
        ) : (
          <ul className="space-y-1.5">
            {board[col].map(({ employee, record }) => (
              <li key={employee.id} className="flex items-center gap-2">
                <Avatar initials={employee.avatarInitials} size="sm" className="bg-teal-primary/10 text-teal-hover font-bold" />
                <div className="min-w-0">
                  <p className="text-[12px] font-semibold text-gray-900 truncate">{employee.name}</p>
                  <p className="text-[10px] text-gray-500">
                    {record?.checkInAt ? `In at ${formatTime(record.checkInAt)}` : col === 'On leave' ? 'Approved leave' : '—'}
                    {record && isSampleRecord(record) ? ' · sample' : ''}
                  </p>
                </div>
              </li>
            ))}
          </ul>
        )}
      </section>
    ))}
  </div>
);

export default TodayBoard;
