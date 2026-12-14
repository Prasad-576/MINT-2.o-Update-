import { useMemo, useState } from 'react';
import toast from 'react-hot-toast';
import { ArrowLeft, ClipboardCheck, Inbox, ListChecks, X } from 'lucide-react';
import PageTransition from '@components/Common/PageTransition';
import Card from '@components/Common/Card';
import Button from '@components/Common/Button';
import Modal from '@components/Common/Modal';
import ReviewSubmissionCard from '@components/ManagerDashboard/ReviewSubmissionCard';
import ReviewTabs from '@components/ManagerDashboard/reviews/ReviewTabs';
import ReviewToolbar from '@components/ManagerDashboard/reviews/ReviewToolbar';
import ReviewListRow from '@components/ManagerDashboard/reviews/ReviewListRow';
import { useReviewFilters, ReviewTab } from '@hooks/useReviewFilters';
import { useReviewActions } from '@hooks/useReviewActions';
import { useDocumentTitle } from '@hooks/useDocumentTitle';
import { useManagerSettings } from '@hooks/useManagerSettings';

const Reviews = () => {
  useDocumentTitle('Task Reviews');
  const { filters, setFilter, clearFilters, hasActiveFilters, rows, counts, projects, teamEmployees } = useReviewFilters();
  const { bulkApprove } = useReviewActions();
  const { settings } = useManagerSettings();
  const [bulkMode, setBulkMode] = useState(false);
  const [checked, setChecked] = useState<Set<string>>(new Set());
  const [confirmBulk, setConfirmBulk] = useState(false);

  const selectedRow = useMemo(() => rows.find((r) => r.submission.id === filters.sel), [rows, filters.sel]);
  const isWaitingTab = filters.tab === 'waiting';

  const changeTab = (tab: ReviewTab) => {
    setFilter('tab', tab === 'waiting' ? '' : tab);
    setBulkMode(false);
    setChecked(new Set());
  };

  // After a decision, move to the next waiting item in the current list order.
  const handleActionDone = (actedId: string) => {
    const idx = rows.findIndex((r) => r.submission.id === actedId);
    const waiting = rows.filter((r) => r.submission.status === 'Waiting Review' && r.submission.id !== actedId);
    const next = waiting.find((r) => rows.indexOf(r) > idx) ?? waiting[0];
    setFilter('sel', next?.submission.id ?? '');
  };

  const toggleCheck = (id: string) => {
    setChecked((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  // Only rows still visible in the Waiting tab can be bulk approved.
  const checkedIds = rows.filter((r) => checked.has(r.submission.id)).map((r) => r.submission.id);

  const runBulkApprove = () => {
    const result = bulkApprove(checkedIds);
    setConfirmBulk(false);
    if (!result.ok) {
      toast.error(result.error);
      return;
    }
    toast.success(`${checkedIds.length} ${checkedIds.length === 1 ? 'submission' : 'submissions'} approved`);
    if (checkedIds.includes(filters.sel)) setFilter('sel', '');
    setChecked(new Set());
    setBulkMode(false);
  };

  return (
    <PageTransition>
      <div className="mb-5">
        <h1 className="text-2xl font-bold text-gray-900">Task reviews</h1>
        <p className="text-sm text-gray-500">Review your team's submitted work, request changes or forward to the founder.</p>
      </div>

      <ReviewTabs active={filters.tab} counts={counts} onChange={changeTab} />

      {filters.wait && (
        <div role="status" className={`mb-4 inline-flex items-center gap-2 rounded-lg border px-3 py-1.5 text-[12px] font-semibold ${filters.wait === 'red' ? 'border-red-200 bg-red-50 text-red-700' : 'border-amber-200 bg-amber-50 text-amber-800'}`}>
          Showing submissions waiting {filters.wait === 'red' ? `${settings.redHours} hours or more` : `${settings.amberHours} to ${settings.redHours} hours`}
          <button type="button" onClick={() => setFilter('wait', '')} aria-label="Clear waiting-time filter" className="rounded p-0.5 hover:bg-white/70 focus:outline-none focus-visible:ring-2 focus-visible:ring-teal-primary">
            <X size={13} aria-hidden="true" />
          </button>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-[minmax(320px,400px)_1fr] gap-5 items-start">
        {/* List: hidden on small screens while a submission is open */}
        <Card className={`!p-3 ${selectedRow ? 'hidden lg:block' : ''}`}>
          <ReviewToolbar
            filters={filters}
            setFilter={setFilter}
            clearFilters={clearFilters}
            hasActiveFilters={hasActiveFilters}
            employees={teamEmployees}
            projects={projects}
          />

          {isWaitingTab && rows.length > 0 && (
            <div className="flex items-center justify-between gap-2 mb-2 px-1">
              <button
                type="button"
                onClick={() => { setBulkMode((v) => !v); setChecked(new Set()); }}
                aria-pressed={bulkMode}
                className="inline-flex items-center gap-1 text-[11px] font-semibold text-teal-primary hover:text-teal-hover px-1.5 py-1 rounded focus:outline-none focus-visible:ring-2 focus-visible:ring-teal-primary"
              >
                <ListChecks size={13} aria-hidden="true" />
                {bulkMode ? 'Exit bulk mode' : 'Bulk approve Low priority'}
              </button>
              {bulkMode && (
                <Button
                  onClick={() => setConfirmBulk(true)}
                  disabled={checkedIds.length === 0}
                  className="text-[11px] py-1 bg-green-600 hover:bg-green-700 text-white disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  Approve selected ({checkedIds.length})
                </Button>
              )}
            </div>
          )}

          {rows.length === 0 ? (
            <div className="py-10 text-center text-gray-500">
              <Inbox size={28} className="mx-auto mb-2 text-gray-300" aria-hidden="true" />
              <p className="text-[13px] font-semibold">
                {hasActiveFilters ? 'No submissions match these filters' : 'Nothing here right now'}
              </p>
              <p className="text-[11px] text-gray-400 mt-1">
                {hasActiveFilters ? 'Try clearing the filters.' : isWaitingTab ? 'Your team has no work waiting for review.' : 'Submissions will appear here once reviewed.'}
              </p>
            </div>
          ) : (
            <ul aria-label="Submissions" className="max-h-[calc(100vh-300px)] overflow-y-auto -mx-3">
              {rows.map((row) => (
                <ReviewListRow
                  key={row.submission.id}
                  row={row}
                  selected={row.submission.id === filters.sel}
                  onSelect={() => setFilter('sel', row.submission.id)}
                  bulkMode={bulkMode}
                  checked={checked.has(row.submission.id)}
                  onToggleCheck={() => toggleCheck(row.submission.id)}
                />
              ))}
            </ul>
          )}
        </Card>

        {/* Detail panel: right side on wide screens, full page on small screens */}
        <div className={selectedRow ? '' : 'hidden lg:block'}>
          {selectedRow ? (
            <>
              <button
                type="button"
                onClick={() => setFilter('sel', '')}
                className="lg:hidden inline-flex items-center gap-1 mb-3 text-[12px] font-semibold text-gray-600 hover:text-gray-900 focus:outline-none focus-visible:ring-2 focus-visible:ring-teal-primary rounded"
              >
                <ArrowLeft size={14} aria-hidden="true" /> Back to list
              </button>
              <ReviewSubmissionCard
                key={selectedRow.submission.id}
                submission={selectedRow.submission}
                onAction={handleActionDone}
              />
            </>
          ) : (
            <Card className="!p-10 text-center text-gray-500">
              <ClipboardCheck size={32} className="mx-auto mb-2 text-gray-300" aria-hidden="true" />
              <p className="text-[13px] font-semibold">Select a submission to review</p>
              <p className="text-[11px] text-gray-400 mt-1">Details, history and actions appear here.</p>
            </Card>
          )}
        </div>
      </div>

      <Modal isOpen={confirmBulk} onClose={() => setConfirmBulk(false)} title="Approve selected submissions" maxWidth="max-w-md">
        <div className="p-5 space-y-4">
          <p className="text-[13px] text-gray-700">
            Approve {checkedIds.length} Low-priority {checkedIds.length === 1 ? 'submission' : 'submissions'} without individual notes?
            Each employee is notified.
          </p>
          <div className="flex justify-end gap-2 pt-3 border-t border-gray-100">
            <Button variant="ghost" onClick={() => setConfirmBulk(false)} className="text-[12px]">Cancel</Button>
            <Button onClick={runBulkApprove} className="text-[12px] bg-green-600 hover:bg-green-700 text-white" autoFocus>
              Approve {checkedIds.length}
            </Button>
          </div>
        </div>
      </Modal>
    </PageTransition>
  );
};

export default Reviews;
