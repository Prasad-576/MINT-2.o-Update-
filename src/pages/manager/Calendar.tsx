import { useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import PageTransition from '@components/Common/PageTransition';
import Card from '@components/Common/Card';
import CalendarToolbar, { CalendarView } from '@components/Manager/calendar/CalendarToolbar';
import MonthView from '@components/Manager/calendar/MonthView';
import WeekView from '@components/Manager/calendar/WeekView';
import AgendaView from '@components/Manager/calendar/AgendaView';
import CalendarEventModals from '@components/Manager/calendar/CalendarEventModals';
import MeetingFormModal from '@components/Manager/meetings/MeetingFormModal';
import MeetingDetailModal from '@components/Manager/meetings/MeetingDetailModal';
import { useTeamCalendar } from '@hooks/useTeamCalendar';
import { useTeam } from '@hooks/useTeam';
import { useDocumentTitle } from '@hooks/useDocumentTitle';
import { useAppData } from '@hooks/useAppData';
import { ALL_LAYERS, CalendarEvent, CalendarLayer, monthDaysOf } from '@utils/calendarEvents';
import { addDays, formatYmd, toYmd, weekStartOf, parseYmd } from '@utils/ymd';

const Calendar = () => {
  useDocumentTitle('Team Calendar');
  const today = toYmd(new Date());
  const [view, setView] = useState<CalendarView>('month');
  const { state } = useAppData();
  const [params, setParams] = useSearchParams();
  // A meeting opened from search also moves the calendar to its date.
  const [anchor, setAnchor] = useState(() => {
    const m = state.meetings.find((x) => x.id === params.get('meeting'));
    return m ? toYmd(new Date(m.startAt)) : today;
  });
  const [layers, setLayers] = useState<CalendarLayer[]>(ALL_LAYERS);
  const [employeeId, setEmployeeId] = useState('');
  const [open, setOpen] = useState<CalendarEvent | null>(null);
  const [scheduling, setScheduling] = useState(false);
  const { teamEmployees } = useTeam();
  const { byDay } = useTeamCalendar(layers, employeeId || undefined);

  const weekStart = weekStartOf(parseYmd(anchor));
  const month = anchor.slice(0, 7);
  const step = (dir: 1 | -1) => {
    if (view === 'week') setAnchor((a) => addDays(a, 7 * dir));
    else { const d = parseYmd(anchor); setAnchor(toYmd(new Date(d.getFullYear(), d.getMonth() + dir, 1, 12))); }
  };
  const title = view === 'week'
    ? `${formatYmd(weekStart)} – ${formatYmd(addDays(weekStart, 6), { day: 'numeric', month: 'short', year: 'numeric' })}`
    : formatYmd(`${month}-01`, { month: 'long', year: 'numeric' });

  return (
    <PageTransition>
      <div className="mb-5">
        <h1 className="text-2xl font-bold text-gray-900">Team calendar</h1>
        <p className="text-sm text-gray-500">Deadlines, meetings, leave and holidays for your team.</p>
      </div>
      <Card className="!p-4">
        <CalendarToolbar
          title={title}
          view={view}
          onView={setView}
          onPrev={() => step(-1)}
          onNext={() => step(1)}
          onToday={() => setAnchor(today)}
          layers={layers}
          onLayers={setLayers}
          employees={teamEmployees}
          employeeId={employeeId}
          onEmployee={setEmployeeId}
          onSchedule={() => setScheduling(true)}
        />
        {view === 'month' && <MonthView month={month} today={today} byDay={byDay} onOpen={setOpen} onDay={(d) => { setAnchor(d); setView('agenda'); }} />}
        {view === 'week' && <WeekView weekStart={weekStart} today={today} byDay={byDay} onOpen={setOpen} />}
        {view === 'agenda' && <AgendaView days={monthDaysOf(month)} today={today} byDay={byDay} onOpen={setOpen} />}
      </Card>
      <CalendarEventModals event={open} onClose={() => setOpen(null)} />
      {/* ?meeting=<id> from header search */}
      <MeetingDetailModal meetingId={params.get('meeting')} onClose={() => setParams({}, { replace: true })} />
      <MeetingFormModal isOpen={scheduling} onClose={() => setScheduling(false)} defaultDate={anchor >= today ? anchor : today} />
    </PageTransition>
  );
};

export default Calendar;
