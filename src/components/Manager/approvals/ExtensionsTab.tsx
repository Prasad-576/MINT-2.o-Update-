import { useState } from 'react';
import { ArrowRight } from 'lucide-react';
import Badge from '@components/Common/Badge';
import ExtensionRequestsPanel from '../ExtensionRequestsPanel';
import PendingHistoryToggle, { ListMode } from './PendingHistoryToggle';
import EmptyList from './EmptyList';
import { useApprovals } from '@hooks/useApprovals';
import { useAppData } from '@hooks/useAppData';
import { personName } from '@utils/people';
import { formatDate } from '@utils/date';

/** Pending list reuses ExtensionRequestsPanel from M2; history is listed here. */
const ExtensionsTab = () => {
  const { counts, extensionHistory } = useApprovals();
  const { state } = useAppData();
  const [mode, setMode] = useState<ListMode>('pending');

  return (
    <div>
      <PendingHistoryToggle mode={mode} onChange={setMode} pending={counts.extensions} history={extensionHistory.length} />
      {mode === 'pending' ? (
        <ExtensionRequestsPanel />
      ) : extensionHistory.length === 0 ? (
        <EmptyList title="No decided extension requests yet" />
      ) : (
        <ul className="space-y-2">
          {extensionHistory.map((r) => (
            <li key={r.id} className="p-3 rounded-xl border border-gray-200 text-[12px]">
              <div className="flex flex-wrap items-center gap-2">
                <strong className="text-gray-900">{personName(r.employeeId)}</strong>
                <span className="text-gray-700">· {state.tasks.find((t) => t.id === r.taskId)?.title ?? 'Task'}</span>
                <Badge color={r.status === 'Approved' ? 'green' : 'red'}>{r.status}</Badge>
              </div>
              <p className="text-gray-600 mt-0.5 flex items-center gap-1">Asked for <ArrowRight size={11} aria-hidden="true" /> {formatDate(r.requestedDueAt)} · "{r.reason}"</p>
              {r.decidedAt && <p className="text-[11px] text-gray-500 mt-0.5">Decided {formatDate(r.decidedAt)}{r.comment ? `: "${r.comment}"` : ''}</p>}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
};

export default ExtensionsTab;
