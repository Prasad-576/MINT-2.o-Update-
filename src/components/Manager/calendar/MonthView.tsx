import EventChip from './EventChip';
import { CalendarEvent, monthMatrix } from '@utils/calendarEvents';
import { parseYmd, formatYmd } from '@utils/ymd';

const WEEKDAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
const MAX = 3;

interface Props { month: string; today: string; byDay: Map<string, CalendarEvent[]>; onOpen: (e: CalendarEvent) => void; onDay: (day: string) => void }

const MonthView = ({ month, today, byDay, onOpen, onDay }: Props) => (
  // On narrow screens the month scrolls inside its card instead of squeezing seven columns.
  <div className="overflow-x-auto"><div className="min-w-[560px]">
    <div className="grid grid-cols-7 gap-px mb-px" aria-hidden="true">
      {WEEKDAYS.map((d) => <div key={d} className="text-[11px] font-bold text-gray-500 px-1.5 py-1">{d}</div>)}
    </div>
    <div className="grid grid-cols-7 gap-px bg-gray-200 border border-gray-200 rounded-lg overflow-hidden">
      {monthMatrix(month).map((d) => {
        const ev = byDay.get(d) ?? [];
        const inMonth = d.startsWith(month);
        return (
          <div key={d} className={`min-h-[104px] p-1 flex flex-col gap-0.5 ${inMonth ? 'bg-white' : 'bg-gray-50'}`}>
            <button
              type="button"
              onClick={() => onDay(d)}
              aria-label={`${formatYmd(d, { weekday: 'long', day: 'numeric', month: 'long' })}${d === today ? ', today' : ''}, ${ev.length} items. Open in agenda`}
              className={`self-start text-[11px] font-bold w-6 h-6 rounded-full focus:outline-none focus-visible:ring-2 focus-visible:ring-teal-primary ${d === today ? 'bg-teal-primary text-white' : inMonth ? 'text-gray-700 hover:bg-gray-100' : 'text-gray-400'}`}
            >
              {parseYmd(d).getDate()}
            </button>
            {ev.slice(0, MAX).map((e) => <EventChip key={e.id} event={e} onClick={onOpen} />)}
            {ev.length > MAX && (
              <button type="button" onClick={() => onDay(d)} className="text-[10px] font-semibold text-teal-primary text-left px-1 rounded focus:outline-none focus-visible:ring-2 focus-visible:ring-teal-primary">+{ev.length - MAX} more</button>
            )}
          </div>
        );
      })}
    </div>
  </div></div>
);

export default MonthView;
