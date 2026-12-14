import { Pin, PinOff, Pencil, Trash2, Users, CalendarClock } from 'lucide-react';
import { Announcement } from '../../../types/announcement';
import { formatRelativeTime } from '@utils/date';
import { formatYmd } from '@utils/ymd';
import { personName } from '@utils/people';

interface Props { a: Announcement; expired?: boolean; onEdit: () => void; onDelete: () => void; onTogglePin: () => void }

const iconBtn = 'p-1.5 rounded-lg text-gray-500 hover:bg-gray-100 hover:text-gray-800 focus:outline-none focus-visible:ring-2 focus-visible:ring-teal-primary';

const audienceText = (a: Announcement) =>
  a.audience === 'people' ? (a.recipientIds ?? []).map((id) => personName(id)).join(', ') : `Whole team (${a.recipientIds?.length ?? 0})`;

const ManagerAnnouncementCard = ({ a, expired, onEdit, onDelete, onTogglePin }: Props) => (
  <article className={`rounded-xl border p-4 bg-white ${a.isPinned && !expired ? 'border-teal-primary/40' : 'border-gray-200'}`}>
    <div className="flex items-start justify-between gap-3">
      <div className="min-w-0">
        <div className="flex items-center gap-2 flex-wrap">
          {a.isPinned && (
            <span className="inline-flex items-center gap-1 text-[10px] font-bold uppercase tracking-wide text-teal-hover bg-teal-primary/10 px-1.5 py-0.5 rounded">
              <Pin size={10} aria-hidden="true" /> Pinned
            </span>
          )}
          {expired && <span className="text-[10px] font-bold uppercase tracking-wide text-gray-600 bg-gray-100 px-1.5 py-0.5 rounded">Expired</span>}
          <h3 className="text-[14px] font-bold text-gray-900">{a.title}</h3>
        </div>
        <p className="text-[12px] text-gray-700 mt-1.5 whitespace-pre-wrap break-words">{a.content}</p>
      </div>
      <div className="flex items-center shrink-0">
        {!expired && (
          <button type="button" onClick={onTogglePin} className={iconBtn} aria-label={a.isPinned ? `Unpin ${a.title}` : `Pin ${a.title}`} title={a.isPinned ? 'Unpin' : 'Pin'}>
            {a.isPinned ? <PinOff size={15} /> : <Pin size={15} />}
          </button>
        )}
        <button type="button" onClick={onEdit} className={iconBtn} aria-label={`Edit ${a.title}`} title="Edit"><Pencil size={15} /></button>
        <button type="button" onClick={onDelete} className={`${iconBtn} hover:text-red-600`} aria-label={`Delete ${a.title}`} title="Delete"><Trash2 size={15} /></button>
      </div>
    </div>
    <div className="flex flex-wrap items-center gap-x-4 gap-y-1 mt-3 text-[11px] text-gray-500">
      <span>{formatRelativeTime(a.createdAt)}{a.updatedAt ? ' · edited' : ''}</span>
      <span className="inline-flex items-center gap-1 min-w-0"><Users size={12} aria-hidden="true" /><span className="truncate max-w-[320px]">{audienceText(a)}</span></span>
      {a.expiresOn && <span className="inline-flex items-center gap-1"><CalendarClock size={12} aria-hidden="true" />{expired ? 'Expired' : 'Shown until'} {formatYmd(a.expiresOn)}</span>}
    </div>
  </article>
);

export default ManagerAnnouncementCard;
