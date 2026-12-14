import EventChip from './EventChip';
import { CalendarEvent } from '@utils/calendarEvents';
import { formatYmd } from '@utils/ymd';

interface Props { days: string[]; today: string; byDay: Map<string, CalendarEvent[]>; onOpen: (e: CalendarEvent) => void }

/** Day-by-day list for the visible range; empty days are skipped. */
const AgendaView = ({ days, today, byDay, onOpen }: Props) => {
  const withItems = days.filter((d) => (byDay.get(d) ?? []).length > 0);
  if (withItems.length === 0) return <p className="py-12 text-center text-[13px] text-gray-500">Nothing scheduled in this period for the selected layers.</p>;
  return (
    <ol className="divide-y divide-gray-100">
      {withItems.map((d) => (
        <li key={d} id={`agenda-${d}`} className="py-3 grid grid-cols-1 sm:grid-cols-[160px_1fr] gap-2">
          <h3 className={`text-[12px] font-bold ${d === today ? 'text-teal-primary' : 'text-gray-700'}`}>
            {formatYmd(d, { weekday: 'long', day: 'numeric', month: 'short' })}{d === today ? ' · Today' : ''}
          </h3>
          <ul className="space-y-1 max-w-xl">{(byDay.get(d) ?? []).map((e) => <li key={e.id}><EventChip event={e} onClick={onOpen} /></li>)}</ul>
        </li>
      ))}
    </ol>
  );
};

export default AgendaView;
