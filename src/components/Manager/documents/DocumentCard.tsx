import { Link2, StickyNote, Pencil, Trash2, Users, Lock } from 'lucide-react';
import { DepartmentDocument } from '../../../types/document';
import { formatRelativeTime } from '@utils/date';

interface Props { doc: DepartmentDocument; onEdit: () => void; onDelete: () => void; onToggleShared: () => void }

const iconBtn = 'p-1.5 rounded-lg text-gray-500 hover:bg-gray-100 hover:text-gray-800 focus:outline-none focus-visible:ring-2 focus-visible:ring-teal-primary';

const DocumentCard = ({ doc, onEdit, onDelete, onToggleShared }: Props) => (
  <article className="rounded-xl border border-gray-200 bg-white p-4 flex flex-col">
    <div className="flex items-start justify-between gap-2">
      <div className="flex items-center gap-2 min-w-0">
        <span className="w-8 h-8 rounded-lg bg-teal-primary/10 text-teal-hover flex items-center justify-center shrink-0">
          {doc.kind === 'link' ? <Link2 size={15} aria-hidden="true" /> : <StickyNote size={15} aria-hidden="true" />}
        </span>
        <div className="min-w-0">
          <h3 className="text-[13px] font-bold text-gray-900 truncate">{doc.title}</h3>
          <p className="text-[11px] text-gray-500">{doc.folder} · {doc.kind === 'link' ? 'Link' : 'Note'}</p>
        </div>
      </div>
      <div className="flex shrink-0">
        <button type="button" onClick={onEdit} className={iconBtn} aria-label={`Edit ${doc.title}`} title="Edit"><Pencil size={14} /></button>
        <button type="button" onClick={onDelete} className={`${iconBtn} hover:text-red-600`} aria-label={`Delete ${doc.title}`} title="Delete"><Trash2 size={14} /></button>
      </div>
    </div>
    {doc.description && <p className="text-[12px] text-gray-600 mt-2 line-clamp-2">{doc.description}</p>}
    {doc.kind === 'link' && doc.link && (
      <a href={doc.link} target="_blank" rel="noopener noreferrer" className="text-[11px] text-teal-hover hover:underline mt-2 truncate focus:outline-none focus-visible:ring-2 focus-visible:ring-teal-primary rounded">
        {doc.link}<span className="sr-only"> (opens in a new tab)</span>
      </a>
    )}
    {doc.kind === 'note' && doc.note && <p className="text-[11px] text-gray-700 mt-2 bg-gray-50 rounded-lg p-2 line-clamp-3 whitespace-pre-wrap">{doc.note}</p>}
    {doc.tags.length > 0 && (
      <ul className="flex flex-wrap gap-1 mt-2" aria-label="Tags">
        {doc.tags.map((t) => <li key={t} className="text-[10px] px-1.5 py-0.5 rounded bg-gray-100 text-gray-600">#{t}</li>)}
      </ul>
    )}
    <div className="mt-auto pt-3 flex items-center justify-between gap-2 text-[11px]">
      <span className="text-gray-400">{formatRelativeTime(doc.updatedAt ?? doc.createdAt)}</span>
      <label className="inline-flex items-center gap-1.5 cursor-pointer text-gray-700">
        <input type="checkbox" checked={doc.shared} onChange={onToggleShared} className="w-3.5 h-3.5 accent-teal-600" />
        {doc.shared ? <Users size={12} aria-hidden="true" /> : <Lock size={12} aria-hidden="true" />}
        {doc.shared ? 'Shared with team' : 'Private'}
      </label>
    </div>
  </article>
);

export default DocumentCard;
