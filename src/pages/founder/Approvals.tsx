import toast from 'react-hot-toast';
import { ClipboardCheck } from 'lucide-react';
import PageTransition from '@components/Common/PageTransition';
import ForwardedItemCard from '@components/Founder/approvals/ForwardedItemCard';
import { useFounderApprovals } from '@hooks/useFounderApprovals';
import { useAppData } from '@hooks/useAppData';
import { useDocumentTitle } from '@hooks/useDocumentTitle';

/** Work managers approved and forwarded for the founder's sign-off. */
const FounderApprovals = () => {
  useDocumentTitle('Task Approvals');
  const { state } = useAppData();
  const { items, decide } = useFounderApprovals();

  const approve = (id: string) => {
    const r = decide(id, 'approve');
    if (!r.ok) toast.error(r.error);
    else toast.success('Approved. The manager and employee were notified.');
  };

  const sendBack = (id: string, comment: string): boolean => {
    const r = decide(id, 'sendBack', comment);
    if (!r.ok) {
      toast.error(r.error);
      return false;
    }
    toast.success('Sent back. The manager and employee were notified.');
    return true;
  };

  return (
    <PageTransition>
      <div className="max-w-4xl">
        <div className="mb-5">
          <h1 className="text-2xl font-bold text-gray-900">Task approvals</h1>
          <p className="text-sm text-gray-500">
            {items.length === 0
              ? 'Nothing is waiting for your sign-off.'
              : `${items.length} forwarded ${items.length === 1 ? 'item is' : 'items are'} waiting for your sign-off.`}
          </p>
        </div>

        {items.length === 0 ? (
          <div className="bg-white rounded-xl border border-dashed border-gray-200 p-10 text-center">
            <ClipboardCheck size={30} className="mx-auto mb-2 text-gray-300" aria-hidden="true" />
            <p className="text-[13px] font-semibold text-gray-700">All caught up</p>
            <p className="text-[12px] text-gray-500 mt-1">When a manager forwards work to you, it appears here.</p>
          </div>
        ) : (
          <div className="space-y-4">
            {items.map((s) => (
              <ForwardedItemCard
                key={s.id}
                submission={s}
                task={state.tasks.find((t) => t.id === s.taskId)}
                onApprove={() => approve(s.id)}
                onSendBack={(comment) => sendBack(s.id, comment)}
              />
            ))}
          </div>
        )}
      </div>
    </PageTransition>
  );
};

export default FounderApprovals;
