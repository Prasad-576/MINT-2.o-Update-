import { useState } from 'react';
import { Inbox } from 'lucide-react';
import Badge from '@components/Common/Badge';
import ProgressBar from '@components/Common/ProgressBar';
import { EmployeeDetailData } from '@hooks/useEmployeeDetail';
import { TaskBucket } from '@utils/teamStats';
import { formatDate, isOverdue } from '@utils/date';
import { priorityColor, taskStatusColor } from '@utils/reviewStatus';
import { Task } from '../../../types/task';

/** Labels match the card stats exactly, so the numbers can be compared one to one. */
const BUCKETS: { key: TaskBucket; label: string }[] = [
  { key: 'all', label: 'All' },
  { key: 'active', label: 'Active' },
  { key: 'overdue', label: 'Overdue' },
  { key: 'inReview', label: 'In review' },
  { key: 'completedMonth', label: 'Done this month' },
  { key: 'closed', label: 'Closed' },
];

const EmployeeTasksTab = ({ data, onOpen }: { data: EmployeeDetailData; onOpen: (task: Task) => void }) => {
  const [bucket, setBucket] = useState<TaskBucket>('all');
  const rows = [...data.buckets[bucket]].sort((a, b) => b.dueAt.localeCompare(a.dueAt));

  return (
    <div>
      <div role="group" aria-label="Filter tasks" className="flex flex-wrap gap-1.5 mb-4">
        {BUCKETS.map((b) => (
          <button
            key={b.key}
            type="button"
            aria-pressed={bucket === b.key}
            onClick={() => setBucket(b.key)}
            className={`px-2.5 py-1 rounded-full text-[12px] font-semibold border focus:outline-none focus-visible:ring-2 focus-visible:ring-teal-primary ${bucket === b.key ? 'bg-teal-primary text-white border-teal-primary' : 'bg-white text-gray-600 border-gray-200 hover:bg-gray-50'}`}
          >
            {b.label} ({data.buckets[b.key].length})
          </button>
        ))}
      </div>
      {rows.length === 0 ? (
        <div className="py-10 text-center text-gray-500">
          <Inbox size={26} className="mx-auto mb-2 text-gray-300" aria-hidden="true" />
          <p className="text-[13px] font-semibold">No tasks in this view</p>
        </div>
      ) : (
        <ul className="divide-y divide-gray-100">
          {rows.map((t) => {
            const late = isOverdue(t.dueAt, t.status);
            const cancelled = t.status === 'Cancelled';
            return (
              <li key={t.id}>
                <button type="button" onClick={() => onOpen(t)} className="w-full text-left py-2.5 px-1 flex flex-col md:flex-row md:items-center gap-2 hover:bg-gray-50/60 rounded-lg focus:outline-none focus-visible:ring-2 focus-visible:ring-teal-primary">
                  <div className="flex-1 min-w-0">
                    <p className={`text-[13px] font-bold ${cancelled ? 'text-gray-400 line-through' : 'text-gray-900'}`}>{t.title}</p>
                    <p className="text-[11px] text-gray-500">{t.project} · <span className={late ? 'text-red-600 font-semibold' : ''}>due {formatDate(t.dueAt)}{late ? ' (overdue)' : ''}</span></p>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <Badge color={priorityColor(t.priority)}>{t.priority}</Badge>
                    <Badge color={taskStatusColor(t.status)}>{t.status}</Badge>
                  </div>
                  <div className="w-full md:w-28 flex items-center gap-2">
                    <div className="flex-1"><ProgressBar progress={t.progress} /></div>
                    <span className="text-[11px] text-gray-600 w-8 text-right">{t.progress}%</span>
                  </div>
                </button>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
};

export default EmployeeTasksTab;
