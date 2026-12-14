import { FileText, Link2, StickyNote } from 'lucide-react';
import Card from '../Common/Card';
import { useSharedDocuments } from '@hooks/useDocuments';

/** Read-only list of documents the manager shared with the team. Notes show inline; links open in a new tab. */
const DepartmentDocumentsCard = () => {
  const docs = useSharedDocuments().slice(0, 5);

  return (
    <Card className="!p-4">
      <div className="flex items-center gap-2 mb-3">
        <FileText size={16} className="text-teal-primary" aria-hidden="true" />
        <h2 className="text-[14px] font-bold text-gray-900">Department documents</h2>
      </div>
      {docs.length === 0 ? (
        <p className="text-[12px] text-gray-500">Your manager hasn't shared any documents yet.</p>
      ) : (
        <ul className="space-y-2">
          {docs.map((d) => (
            <li key={d.id} className="p-2.5 rounded-lg border border-gray-100 bg-gray-50/60">
              <div className="flex items-start gap-2">
                {d.kind === 'link' ? <Link2 size={14} className="text-gray-500 mt-0.5 shrink-0" aria-hidden="true" /> : <StickyNote size={14} className="text-gray-500 mt-0.5 shrink-0" aria-hidden="true" />}
                <div className="min-w-0">
                  {d.kind === 'link' && d.link ? (
                    <a href={d.link} target="_blank" rel="noopener noreferrer" className="text-[12px] font-semibold text-teal-hover hover:underline focus:outline-none focus-visible:ring-2 focus-visible:ring-teal-primary rounded">
                      {d.title}<span className="sr-only"> (opens in a new tab)</span>
                    </a>
                  ) : (
                    <p className="text-[12px] font-semibold text-gray-900">{d.title}</p>
                  )}
                  <p className="text-[10px] text-gray-500">{d.folder}{d.kind === 'note' ? ' · Note' : ' · Link'}</p>
                  {d.kind === 'note' && d.note && <p className="text-[11px] text-gray-700 mt-1 line-clamp-3">{d.note}</p>}
                </div>
              </div>
            </li>
          ))}
        </ul>
      )}
    </Card>
  );
};

export default DepartmentDocumentsCard;
