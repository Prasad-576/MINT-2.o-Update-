import { useState } from 'react';
import { RotateCcw } from 'lucide-react';
import Modal from '@components/Common/Modal';
import Button from '@components/Common/Button';

/** Restores the sample data after a confirmation. Everything saved in this browser is replaced. */
const ResetDemoDataCard = ({ onReset }: { onReset: () => void }) => {
  const [confirming, setConfirming] = useState(false);
  return (
    <div className="bg-white rounded-xl border border-red-200/80 p-5 shadow-xs">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-start gap-2">
          <RotateCcw size={18} className="text-red-600 mt-0.5" aria-hidden="true" />
          <div>
            <h2 className="text-sm font-bold text-gray-900">Reset demo data</h2>
            <p className="text-xs text-gray-500">Restore the original sample tasks, submissions, approvals and settings for every role.</p>
          </div>
        </div>
        <button
          type="button"
          onClick={() => setConfirming(true)}
          className="px-4 py-2 rounded-lg text-xs font-bold text-red-700 bg-white border border-red-300 hover:bg-red-50 focus:outline-none focus-visible:ring-2 focus-visible:ring-red-600"
        >
          Reset demo data
        </button>
      </div>
      <Modal isOpen={confirming} onClose={() => setConfirming(false)} title="Reset demo data?" maxWidth="max-w-sm">
        <div className="p-5">
          <p className="text-[13px] text-gray-700 mb-4">
            All changes made in this browser (tasks, reviews, approvals, messages and settings) will be replaced by the sample data. This cannot be undone.
          </p>
          <div className="flex justify-end gap-2">
            <Button variant="ghost" onClick={() => setConfirming(false)} className="text-[12px]">Cancel</Button>
            <Button
              onClick={() => { setConfirming(false); onReset(); }}
              className="text-[12px] bg-red-600 hover:bg-red-700 text-white"
            >
              Reset data
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  );
};

export default ResetDemoDataCard;
