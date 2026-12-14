import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import Card from '../Common/Card';
import EventChip from '../Manager/calendar/EventChip';
import CalendarEventModals from '../Manager/calendar/CalendarEventModals';
import { useTeamCalendar } from '@hooks/useTeamCalendar';
import { monthMatrix, shiftMonth, CalendarEvent, CalendarLayer } from '@utils/calendarEvents';
import { toYmd, formatYmd, parseYmd } from '@utils/ymd';

const LAYERS: CalendarLayer[] = ['deadlines', 'meetings', 'leave'];
const WEEKDAYS = ['S', 'M', 'T', 'W', 'T', 'F', 'S'];

/** Team month calendar: red = deadlines, blue = meetings, green = approved leave. Click a day for its agenda. */
const ManagerCalendarWidget = () => {
  const today = toYmd(new Date());
  const [month, setMonth] = useState(today.slice(0, 7));
  const [selected, setSelected] = useState(today);
  const [open, setOpen] = useState<CalendarEvent | null>(null);
  const { byDay } = useTeamCalendar(LAYERS);
  const days = monthMatrix(month);
  const agenda = byDay.get(selected) ?? [];

  const dayLabel = (d: string) => {
    const ev = byDay.get(d) ?? [];
    const n = (k: CalendarEvent['kind']) => ev.filter((e) => e.kind === k).length;
    const parts = [n('deadline') && `${n('deadline')} deadlines`, n('meeting') && `${n('meeting')} meetings`, n('leave') && `${n('leave')} on leave`].filter(Boolean);
    return `${formatYmd(d, { weekday: 'long', day: 'numeric', month: 'long' })}${d === today ? ', today' : ''}${parts.length ? `: ${parts.join(', ')}` : ''}`;
  };

  return (
    <Card className="!p-3">
      <div className="flex items-center justify-between mb-2">
        <h3 className="text-[13px] font-bold text-gray-900">{formatYmd(`${month}-01`, { month: 'long', year: 'numeric' })}</h3>
        <div className="flex gap-1">
          <button type="button" onClick={() => setMonth((m) => shiftMonth(m, -1))} aria-label="Previous month" className="p-0.5 rounded text-gray-500 hover:text-gray-900 focus:outline-none focus-visible:ring-2 focus-visible:ring-teal-primary"><ChevronLeft size={14} /></button>
          <button type="button" onClick={() => setMonth((m) => shiftMonth(m, 1))} aria-label="Next month" className="p-0.5 rounded text-gray-500 hover:text-gray-900 focus:outline-none focus-visible:ring-2 focus-visible:ring-teal-primary"><ChevronRight size={14} /></button>
        </div>
      </div>

      <div className="grid grid-cols-7 text-center mb-1" aria-hidden="true">
        {WEEKDAYS.map((d, i) => <div key={i} className="text-[9px] font-bold text-gray-400 uppercase">{d}</div>)}
      </div>
      <div className="grid grid-cols-7 text-center gap-y-0.5">
        {days.map((d) => {
          const ev = byDay.get(d) ?? [];
          const inMonth = d.startsWith(month);
          const isSel = d === selected;
          return (
            <button
              key={d}
              type="button"
              onClick={() => setSelected(d)}
              aria-label={dayLabel(d)}
              aria-pressed={isSel}
              className={`relative flex flex-col items-center py-1 rounded-lg text-[12px] font-medium focus:outline-none focus-visible:ring-2 focus-visible:ring-teal-primary ${
                isSel ? 'bg-teal-primary text-white' : d === today ? 'bg-teal-primary/10 text-teal-primary font-bold' : inMonth ? 'text-gray-700 hover:bg-gray-50' : 'text-gray-300'
              }`}
            >
              {parseYmd(d).getDate()}
              <span className="flex gap-0.5 h-1 mt-0.5" aria-hidden="true">
                {ev.some((e) => e.kind === 'deadline') && <span className="w-1 h-1 rounded-full bg-red-500" />}
                {ev.some((e) => e.kind === 'meeting') && <span className="w-1 h-1 rounded-full bg-blue-500" />}
                {ev.some((e) => e.kind === 'leave') && <span className="w-1 h-1 rounded-full bg-green-500" />}
              </span>
            </button>
          );
        })}
      </div>
      <p className="mt-2 flex flex-wrap gap-x-3 gap-y-1 text-[10px] text-gray-500">
        <span className="flex items-center gap-1"><span className="w-1.5 h-1.5 rounded-full bg-red-500" aria-hidden="true" />Deadline</span>
        <span className="flex items-center gap-1"><span className="w-1.5 h-1.5 rounded-full bg-blue-500" aria-hidden="true" />Meeting</span>
        <span className="flex items-center gap-1"><span className="w-1.5 h-1.5 rounded-full bg-green-500" aria-hidden="true" />Leave</span>
      </p>

      <div className="mt-3 pt-3 border-t border-gray-100">
        <div className="flex justify-between items-center mb-2">
          <h4 className="text-[12px] font-bold text-gray-800">{formatYmd(selected, { weekday: 'short', day: 'numeric', month: 'short' })}</h4>
          <Link to="/manager/calendar" className="text-[11px] font-semibold text-teal-primary hover:underline rounded focus:outline-none focus-visible:ring-2 focus-visible:ring-teal-primary">Open calendar</Link>
        </div>
        {agenda.length === 0 ? (
          <p className="text-[11px] text-gray-500">Nothing scheduled.</p>
        ) : (
          <ul className="space-y-1">{agenda.map((e) => <li key={e.id}><EventChip event={e} onClick={setOpen} /></li>)}</ul>
        )}
      </div>
      <CalendarEventModals event={open} onClose={() => setOpen(null)} />
    </Card>
  );
};

export default ManagerCalendarWidget;
