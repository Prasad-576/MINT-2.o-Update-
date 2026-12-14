import { ReactNode, useId, useState } from 'react';
import { BarChart3, Table2 } from 'lucide-react';

interface Props {
  title: string;
  /** Plain-text description of the result, read by screen readers and shown under the title. */
  summary: string;
  isEmpty: boolean;
  emptyText?: string;
  table: ReactNode;
  children: ReactNode;
}

/** Shared chart shell: title, text summary, "Show data table" toggle and empty state. */
const ChartFrame = ({ title, summary, isEmpty, emptyText = 'No data for this period.', table, children }: Props) => {
  const [asTable, setAsTable] = useState(false);
  const id = useId();
  return (
    <figure className="rounded-xl border border-gray-100 bg-white p-4 flex flex-col break-inside-avoid" aria-labelledby={`${id}-t`} aria-describedby={`${id}-s`}>
      <div className="flex items-start justify-between gap-2">
        <h3 id={`${id}-t`} className="text-[13px] font-bold text-gray-900">{title}</h3>
        {!isEmpty && (
          <button
            type="button"
            onClick={() => setAsTable((v) => !v)}
            aria-pressed={asTable}
            className="no-print inline-flex items-center gap-1 text-[11px] font-semibold text-teal-primary px-2 py-1 rounded-lg hover:bg-teal-primary/5 focus:outline-none focus-visible:ring-2 focus-visible:ring-teal-primary"
          >
            {asTable ? <BarChart3 size={12} aria-hidden="true" /> : <Table2 size={12} aria-hidden="true" />}
            {asTable ? 'Show chart' : 'Show data table'}
          </button>
        )}
      </div>
      <figcaption id={`${id}-s`} className="text-[11px] text-gray-500 mb-2">{isEmpty ? emptyText : summary}</figcaption>
      {isEmpty ? (
        <div className="flex-1 min-h-[140px] flex items-center justify-center rounded-lg border border-dashed border-gray-200 text-[12px] text-gray-400">{emptyText}</div>
      ) : asTable ? (
        <div className="overflow-x-auto">{table}</div>
      ) : (
        children
      )}
    </figure>
  );
};

export default ChartFrame;
