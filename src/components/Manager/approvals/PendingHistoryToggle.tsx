export type ListMode = 'pending' | 'history';

/** Pending / History switch used by every approvals tab. */
const PendingHistoryToggle = ({ mode, onChange, pending, history }: { mode: ListMode; onChange: (m: ListMode) => void; pending: number; history: number }) => (
  <div role="group" aria-label="Show" className="inline-flex rounded-lg border border-gray-200 overflow-hidden mb-4">
    {(['pending', 'history'] as const).map((m) => (
      <button
        key={m}
        type="button"
        aria-pressed={mode === m}
        onClick={() => onChange(m)}
        className={`px-3 py-1.5 text-[12px] font-semibold focus:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-teal-primary ${mode === m ? 'bg-teal-primary text-white' : 'bg-white text-gray-600 hover:bg-gray-50'}`}
      >
        {m === 'pending' ? `Pending (${pending})` : `History (${history})`}
      </button>
    ))}
  </div>
);

export default PendingHistoryToggle;
