import { Folder, FolderOpen } from 'lucide-react';
import { DOCUMENT_FOLDERS, DocumentFolder } from '../../../types/document';

export type FolderFilter = DocumentFolder | 'All';

interface Props { active: FolderFilter; counts: Record<FolderFilter, number>; onChange: (f: FolderFilter) => void }

const FolderSidebar = ({ active, counts, onChange }: Props) => (
  <nav aria-label="Folders" className="bg-white rounded-xl border border-gray-200 p-2 h-fit">
    <ul className="space-y-0.5">
      {(['All', ...DOCUMENT_FOLDERS] as FolderFilter[]).map((f) => {
        const on = active === f;
        return (
          <li key={f}>
            <button type="button" onClick={() => onChange(f)} aria-current={on ? 'true' : undefined}
              className={`w-full flex items-center justify-between gap-2 px-2.5 py-1.5 rounded-lg text-[12px] focus:outline-none focus-visible:ring-2 focus-visible:ring-teal-primary ${on ? 'bg-teal-primary/10 text-teal-hover font-semibold' : 'text-gray-700 hover:bg-gray-50'}`}>
              <span className="flex items-center gap-2">{on ? <FolderOpen size={14} aria-hidden="true" /> : <Folder size={14} aria-hidden="true" />}{f === 'All' ? 'All documents' : f}</span>
              <span className="text-[11px] text-gray-500">{counts[f]}</span>
            </button>
          </li>
        );
      })}
    </ul>
  </nav>
);

export default FolderSidebar;
