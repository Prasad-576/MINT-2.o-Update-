import EventChip from './EventChip';
import { CalendarEvent, eventLabel } from '@utils/calendarEvents';
import { addDays, formatYmd } from '@utils/ymd';
import { formatTime } from '@utils/date';

const START_H = 8;
const END_H = 20;
const ROW = 44; // px per hour

interface Props { weekStart: string; today: string; byDay: Map<string, CalendarEvent[]>; onOpen: (e: CalendarEvent) => void }

/** 7 columns; deadlines, leave and holidays in an all-day row, meetings placed by time. */
const WeekView = ({ weekStart, today, byDay, onOpen }: Props) => {
  const days = Array.from({ length: 7 }, (_, i) => addDays(weekStart, i));
  const hours = Array.from({ length: END_H - START_H }, (_, i) => START_H + i);
  const minutesOf = (iso: string) => { const d = new Date(iso); return d.getHours() * 60 + d.getMinutes(); };

  return (
    <div className="overflow-x-auto">
      <div className="min-w-[760px]">
        <div className="grid grid-cols-[48px_repeat(7,1fr)] border-b border-gray-200">
          <div />
          {days.map((d) => (
            <div key={d} className={`px-1.5 py-1 text-[11px] font-bold ${d === today ? 'text-teal-primary' : 'text-gray-600'}`}>{formatYmd(d, { weekday: 'short', day: 'numeric' })}{d === today ? ' · Today' : ''}</div>
          ))}
        </div>
        <div className="grid grid-cols-[48px_repeat(7,1fr)] border-b border-gray-200 bg-gray-50/60">
          <div className="text-[10px] text-gray-400 px-1 py-1">All day</div>
          {days.map((d) => (
            <div key={d} className="p-1 space-y-0.5 min-h-[32px] border-l border-gray-100">
              {(byDay.get(d) ?? []).filter((e) => e.kind !== 'meeting').map((e) => <EventChip key={e.id} event={e} onClick={onOpen} />)}
            </div>
          ))}
        </div>
        <div className="grid grid-cols-[48px_repeat(7,1fr)] relative">
          <div>
            {hours.map((h) => (
              <div key={h} style={{ height: ROW }} className="text-[10px] text-gray-400 pr-1 text-right -mt-1.5">{formatTime(new Date(2000, 0, 1, h))}</div>
            ))}
          </div>
          {days.map((d) => (
            <div key={d} className="relative border-l border-gray-100" style={{ height: ROW * hours.length }}>
              {hours.map((h) => <div key={h} style={{ height: ROW }} className="border-t border-gray-100" />)}
              {(byDay.get(d) ?? []).filter((e): e is Extract<CalendarEvent, { kind: 'meeting' }> => e.kind === 'meeting').map((e) => {
                const top = Math.max(0, ((minutesOf(e.at) - START_H * 60) / 60) * ROW);
                const height = Math.max(20, ((minutesOf(e.endAt) - minutesOf(e.at)) / 60) * ROW - 2);
                return (
                  <button
                    key={e.id}
                    type="button"
                    onClick={() => onOpen(e)}
                    aria-label={eventLabel(e)}
                    style={{ top, height }}
                    className="absolute left-0.5 right-0.5 rounded-md bg-blue-50 border border-blue-200 text-blue-900 text-[10px] font-semibold text-left px-1.5 py-0.5 overflow-hidden focus:outline-none focus-visible:ring-2 focus-visible:ring-teal-primary"
                  >
                    <span className="block font-bold">{formatTime(e.at)}</span>
                    <span className="block truncate">{e.title}</span>
                  </button>
                );
              })}
            </div>
          ))}
        </div>
        <p className="text-[10px] text-gray-400 mt-1">Shows {formatTime(new Date(2000, 0, 1, START_H))} to {formatTime(new Date(2000, 0, 1, END_H))}. Earlier or later meetings are pinned to the edge.</p>
      </div>
    </div>
  );
};

export default WeekView;
