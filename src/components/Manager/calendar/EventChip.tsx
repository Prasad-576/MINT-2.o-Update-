import { CalendarClock, Users, Palmtree, Flag } from 'lucide-react';
import { CalendarEvent, eventLabel } from '@utils/calendarEvents';
import { formatTime } from '@utils/date';

const style = (e: CalendarEvent): string => {
  if (e.kind === 'deadline') return e.overdue ? 'bg-red-100 text-red-800 border-red-200' : 'bg-white text-gray-800 border-red-200';
  if (e.kind === 'meeting') return 'bg-blue-50 text-blue-900 border-blue-200';
  if (e.kind === 'leave') return 'bg-green-50 text-green-900 border-green-200';
  return 'bg-gray-100 text-gray-700 border-gray-200';
};

const Icon = ({ e }: { e: CalendarEvent }) => {
  const cls = 'shrink-0';
  if (e.kind === 'deadline') return <Flag size={10} className={cls} aria-hidden="true" />;
  if (e.kind === 'meeting') return <Users size={10} className={cls} aria-hidden="true" />;
  if (e.kind === 'leave') return <Palmtree size={10} className={cls} aria-hidden="true" />;
  return <CalendarClock size={10} className={cls} aria-hidden="true" />;
};

const EventChip = ({ event, onClick, showTime = true }: { event: CalendarEvent; onClick: (e: CalendarEvent) => void; showTime?: boolean }) => (
  <button
    type="button"
    onClick={() => onClick(event)}
    aria-label={eventLabel(event)}
    className={`w-full flex items-center gap-1 px-1.5 py-0.5 rounded border text-[10px] font-semibold text-left truncate focus:outline-none focus-visible:ring-2 focus-visible:ring-teal-primary ${style(event)}`}
  >
    <Icon e={event} />
    {event.kind === 'deadline' && event.overdue && <span className="uppercase text-[9px]">Overdue</span>}
    {event.kind === 'meeting' && showTime && <span className="font-bold">{formatTime(event.at)}</span>}
    <span className="truncate">{event.title}</span>
  </button>
);

export default EventChip;
