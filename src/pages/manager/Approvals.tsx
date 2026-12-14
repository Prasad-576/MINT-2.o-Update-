import { useSearchParams } from 'react-router-dom';
import PageTransition from '@components/Common/PageTransition';
import Card from '@components/Common/Card';
import LeaveApprovalsTab from '@components/Manager/approvals/LeaveApprovalsTab';
import TimesheetsTab from '@components/Manager/approvals/TimesheetsTab';
import ExtensionsTab from '@components/Manager/approvals/ExtensionsTab';
import { useApprovals } from '@hooks/useApprovals';
import { useDocumentTitle } from '@hooks/useDocumentTitle';

type Tab = 'leave' | 'timesheets' | 'extensions';

const Approvals = () => {
  useDocumentTitle('Approvals');
  const { counts } = useApprovals();
  const [params, setParams] = useSearchParams();
  const raw = params.get('tab');
  const tab: Tab = raw === 'timesheets' || raw === 'extensions' ? raw : 'leave';

  const tabs: { key: Tab; label: string; count: number }[] = [
    { key: 'leave', label: 'Leave', count: counts.leave },
    { key: 'timesheets', label: 'Timesheets', count: counts.timesheets },
    { key: 'extensions', label: 'Extension requests', count: counts.extensions },
  ];

  return (
    <PageTransition>
      <div className="mb-5">
        <h1 className="text-2xl font-bold text-gray-900">Approvals</h1>
        <p className="text-sm text-gray-500">{counts.total === 0 ? 'Nothing is waiting for you.' : `${counts.total} ${counts.total === 1 ? 'item is' : 'items are'} waiting for your decision.`}</p>
      </div>
      <div role="tablist" aria-label="Approval types" className="flex gap-1 border-b border-gray-200 mb-4 overflow-x-auto">
        {tabs.map((t) => (
          <button
            key={t.key}
            type="button"
            role="tab"
            id={`approvals-tab-${t.key}`}
            aria-selected={tab === t.key}
            aria-controls="approvals-panel"
            onClick={() => setParams(t.key === 'leave' ? {} : { tab: t.key })}
            className={`relative whitespace-nowrap inline-flex items-center gap-1.5 px-3 py-2 text-[13px] font-semibold rounded-t-md focus:outline-none focus-visible:ring-2 focus-visible:ring-teal-primary ${tab === t.key ? 'text-teal-primary' : 'text-gray-500 hover:text-gray-900'}`}
          >
            {t.label}
            <span className={`text-[11px] px-1.5 py-0.5 rounded-full ${t.count > 0 ? 'bg-amber-100 text-amber-800' : 'bg-gray-100 text-gray-500'}`}>
              {t.count}<span className="sr-only"> pending</span>
            </span>
            {tab === t.key && <span className="absolute left-0 right-0 -bottom-px h-0.5 bg-teal-primary" />}
          </button>
        ))}
      </div>
      <Card className="!p-4">
        <div id="approvals-panel" role="tabpanel" aria-labelledby={`approvals-tab-${tab}`}>
          {tab === 'leave' && <LeaveApprovalsTab />}
          {tab === 'timesheets' && <TimesheetsTab />}
          {tab === 'extensions' && <ExtensionsTab />}
        </div>
      </Card>
    </PageTransition>
  );
};

export default Approvals;
