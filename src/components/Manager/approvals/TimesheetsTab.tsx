import { useState } from 'react';
import toast from 'react-hot-toast';
import { Check, Flag } from 'lucide-react';
import Avatar from '@components/Common/Avatar';
import Badge from '@components/Common/Badge';
import Button from '@components/Common/Button';
import Modal from '@components/Common/Modal';
import PendingHistoryToggle, { ListMode } from './PendingHistoryToggle';
import CommentDecisionForm from './CommentDecisionForm';
import EmptyList from './EmptyList';
import { useApprovals } from '@hooks/useApprovals';
import { flagTimesheetSchema } from '@services/approvalSchemas';
import { TimesheetWeek } from '@services/timesheetService';
import { personName, findPerson, initialsOf } from '@utils/people';
import { formatYmd } from '@utils/ymd';
import { formatDate } from '@utils/date';

const hours = (min: number) => `${Math.round((min / 60) * 10) / 10} h`;
const statusColor = { Pending: 'amber', Approved: 'green', Flagged: 'orange', Open: 'gray' } as const;

const TimesheetsTab = () => {
  const { timesheets, decideTimesheet } = useApprovals();
  const [mode, setMode] = useState<ListMode>('pending');
  const [flagging, setFlagging] = useState<TimesheetWeek | null>(null);

  const pending = timesheets.filter((w) => w.status === 'Pending');
  const history = timesheets.filter((w) => w.status === 'Approved' || w.status === 'Flagged');
  const list = mode === 'pending' ? pending : history;

  const decide = (w: TimesheetWeek, status: 'Approved' | 'Flagged', comment?: string) => {
    const r = decideTimesheet(w.employeeId, w.weekStart, status, comment);
    if (!r.ok) { toast.error(r.error); return false; }
    toast.success(status === 'Approved' ? 'Timesheet approved' : 'Timesheet flagged. The employee has been notified.');
    return true;
  };

  // Time tracking (employee Phase 4) stores entries on tasks; with none at all, say so.
  if (timesheets.length === 0) {
    return <EmptyList title="No time entries from your team yet" hint="Timesheets appear here once team members log time on their tasks." />;
  }

  return (
    <div>
      <PendingHistoryToggle mode={mode} onChange={setMode} pending={pending.length} history={history.length} />
      <p className="text-[11px] text-gray-500 mb-3">A week becomes reviewable after it ends (Monday to Sunday).</p>
      {list.length === 0 ? (
        <EmptyList title={mode === 'pending' ? 'No timesheets waiting' : 'No reviewed timesheets yet'} />
      ) : (
        <ul className="space-y-3">
          {list.map((w) => {
            const name = personName(w.employeeId);
            return (
              <li key={w.key} className="p-4 rounded-xl border border-gray-200 bg-white">
                <div className="flex flex-wrap items-start gap-3">
                  <Avatar initials={findPerson(w.employeeId)?.initials ?? initialsOf(name)} size="sm" className="bg-teal-primary/10 text-teal-hover font-bold" />
                  <div className="flex-1 min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <p className="text-[13px] font-bold text-gray-900">{name}</p>
                      <Badge color={statusColor[w.status]}>{w.status}</Badge>
                    </div>
                    <p className="text-[12px] text-gray-700">Week of {formatYmd(w.weekStart)} – {formatYmd(w.weekEnd, { day: 'numeric', month: 'short', year: 'numeric' })} · <strong>{hours(w.totalMinutes)}</strong> total</p>
                    {w.approval?.decidedAt && (
                      <p className="text-[11px] text-gray-500 mt-0.5">{w.status} on {formatDate(w.approval.decidedAt)}{w.approval.comment ? `: "${w.approval.comment}"` : ''}</p>
                    )}
                  </div>
                  {w.status === 'Pending' && (
                    <div className="flex gap-1.5">
                      <Button onClick={() => decide(w, 'Approved')} className="text-[11px] py-1 px-2.5 gap-1"><Check size={12} aria-hidden="true" /> Approve</Button>
                      <Button variant="outline" onClick={() => setFlagging(w)} className="text-[11px] py-1 px-2.5 gap-1 text-orange-700 border-orange-200 hover:bg-orange-50"><Flag size={12} aria-hidden="true" /> Flag</Button>
                    </div>
                  )}
                </div>
                <table className="w-full mt-3 text-[12px]">
                  <caption className="sr-only">Hours per task</caption>
                  <thead><tr className="text-gray-500 border-b border-gray-100"><th scope="col" className="text-left font-semibold py-1">Task</th><th scope="col" className="text-right font-semibold py-1">Hours</th></tr></thead>
                  <tbody>
                    {w.byTask.map((b) => (
                      <tr key={b.taskId} className="border-b border-gray-50 last:border-0"><td className="py-1 text-gray-800">{b.title}</td><td className="py-1 text-right text-gray-900 font-semibold">{hours(b.minutes)}</td></tr>
                    ))}
                  </tbody>
                </table>
              </li>
            );
          })}
        </ul>
      )}
      <Modal isOpen={!!flagging} onClose={() => setFlagging(null)} title="Flag timesheet" maxWidth="max-w-md">
        {flagging && (
          <CommentDecisionForm
            key={flagging.key}
            schema={flagTimesheetSchema}
            label={`What needs fixing in ${personName(flagging.employeeId)}'s timesheet?`}
            submitLabel="Flag timesheet"
            danger
            onSubmit={(c) => { const ok = decide(flagging, 'Flagged', c); if (ok) setFlagging(null); return ok; }}
            onCancel={() => setFlagging(null)}
          />
        )}
      </Modal>
    </div>
  );
};

export default TimesheetsTab;
