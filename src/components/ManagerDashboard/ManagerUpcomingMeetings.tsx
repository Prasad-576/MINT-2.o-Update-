import { useState, useMemo } from 'react';
import { ExternalLink, Plus } from 'lucide-react';
import Card from '../Common/Card';
import MeetingFormModal from '../Manager/meetings/MeetingFormModal';
import MeetingDetailModal from '../Manager/meetings/MeetingDetailModal';
import { useMyMeetings } from '@hooks/useMyMeetings';
import { formatTime, isToday, isTomorrow } from '@utils/date';

/** The manager's meetings today and tomorrow, from the store. */
const ManagerUpcomingMeetings = () => {
  const mine = useMyMeetings();
  const [scheduling, setScheduling] = useState(false);
  const [openId, setOpenId] = useState<string | null>(null);

  const groups = useMemo(() => {
    const sorted = [...mine].sort((a, b) => a.startAt.localeCompare(b.startAt));
    return [
      { label: 'Today', items: sorted.filter((m) => isToday(m.startAt)) },
      { label: 'Tomorrow', items: sorted.filter((m) => isTomorrow(m.startAt)) },
    ];
  }, [mine]);

  return (
    <Card className="!p-3">
      <div className="flex items-center justify-between mb-2">
        <h3 className="text-[13px] font-bold text-gray-900">Upcoming meetings</h3>
        <button type="button" onClick={() => setScheduling(true)} className="inline-flex items-center gap-1 text-[11px] font-bold text-teal-primary hover:text-teal-hover rounded focus:outline-none focus-visible:ring-2 focus-visible:ring-teal-primary">
          <Plus size={12} aria-hidden="true" /> Schedule meeting
        </button>
      </div>
      {groups.map((g) => (
        <div key={g.label} className="mb-2 last:mb-0">
          <p className="text-[10px] font-bold text-gray-400 uppercase tracking-wide mb-1">{g.label}</p>
          {g.items.length === 0 ? (
            <p className="text-[11px] text-gray-500 mb-1">No meetings.</p>
          ) : (
            <ul className="space-y-1.5">
              {g.items.map((m) => (
                <li key={m.id} className="flex items-center gap-2">
                  <span className="text-[11px] font-bold text-teal-primary w-14 shrink-0">{formatTime(m.startAt)}</span>
                  <button type="button" onClick={() => setOpenId(m.id)} className="flex-1 min-w-0 text-left rounded focus:outline-none focus-visible:ring-2 focus-visible:ring-teal-primary">
                    <span className="block text-[12px] font-bold text-gray-900 truncate">{m.title}</span>
                    <span className="block text-[10px] text-gray-500 truncate">{m.people}</span>
                  </button>
                  {m.link && (
                    <a href={m.link} target="_blank" rel="noopener noreferrer" aria-label={`Join ${m.title}`} className="inline-flex items-center gap-0.5 px-1.5 py-0.5 text-[10px] font-semibold text-teal-primary bg-teal-primary/5 hover:bg-teal-primary/10 rounded focus:outline-none focus-visible:ring-2 focus-visible:ring-teal-primary">
                      <ExternalLink size={10} aria-hidden="true" /> Join
                    </a>
                  )}
                </li>
              ))}
            </ul>
          )}
        </div>
      ))}
      <MeetingFormModal isOpen={scheduling} onClose={() => setScheduling(false)} />
      <MeetingDetailModal meetingId={openId} onClose={() => setOpenId(null)} />
    </Card>
  );
};

export default ManagerUpcomingMeetings;
