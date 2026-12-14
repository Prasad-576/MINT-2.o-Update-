import { useState, useMemo } from 'react';
import Card from '../Common/Card';
import Badge from '../Common/Badge';
import { ChevronLeft, ChevronRight, Clock, ExternalLink } from 'lucide-react';
import { useTasks } from '@hooks/useTasks';
import { useMyMeetings } from '@hooks/useMyMeetings';
import { isSameDay, formatTime, formatDate } from '@utils/date';

interface CalendarCell {
  day: number;
  date: Date;
  currentMonth: boolean;
  isToday: boolean;
  isSelected: boolean;
  hasDeadline: boolean;
  hasMeeting: boolean;
}

const CalendarWidget = () => {
  const [currentMonth, setCurrentMonth] = useState(() => new Date());
  const [selectedDate, setSelectedDate] = useState<Date>(() => new Date());

  const { myTasks } = useTasks();
  // Only meetings this employee is invited to or organises.
  const myMeetings = useMyMeetings();

  const year = currentMonth.getFullYear();
  const month = currentMonth.getMonth();

  const title = new Intl.DateTimeFormat('en-US', { month: 'long', year: 'numeric' }).format(currentMonth);

  const prevMonth = () => {
    setCurrentMonth(new Date(year, month - 1, 1));
  };

  const nextMonth = () => {
    setCurrentMonth(new Date(year, month + 1, 1));
  };

  const firstDayOfWeek = new Date(year, month, 1).getDay();
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const daysInPrevMonth = new Date(year, month, 0).getDate();

  const cells: CalendarCell[] = useMemo(() => {
    const today = new Date();
    const result: CalendarCell[] = [];

    // Prev month padding
    for (let i = firstDayOfWeek - 1; i >= 0; i--) {
      const d = daysInPrevMonth - i;
      const cellDate = new Date(year, month - 1, d);
      result.push({
        day: d,
        date: cellDate,
        currentMonth: false,
        isToday: isSameDay(cellDate, today),
        isSelected: isSameDay(cellDate, selectedDate),
        hasDeadline: myTasks.some((t) => isSameDay(t.dueAt, cellDate) && t.status !== 'Completed' && t.status !== 'Approved'),
        hasMeeting: myMeetings.some((m) => isSameDay(m.startAt, cellDate)),
      });
    }

    // Current month
    for (let i = 1; i <= daysInMonth; i++) {
      const cellDate = new Date(year, month, i);
      result.push({
        day: i,
        date: cellDate,
        currentMonth: true,
        isToday: isSameDay(cellDate, today),
        isSelected: isSameDay(cellDate, selectedDate),
        hasDeadline: myTasks.some((t) => isSameDay(t.dueAt, cellDate) && t.status !== 'Completed' && t.status !== 'Approved'),
        hasMeeting: myMeetings.some((m) => isSameDay(m.startAt, cellDate)),
      });
    }

    // Next month padding
    const remaining = (7 - (result.length % 7)) % 7;
    for (let i = 1; i <= remaining; i++) {
      const cellDate = new Date(year, month + 1, i);
      result.push({
        day: i,
        date: cellDate,
        currentMonth: false,
        isToday: isSameDay(cellDate, today),
        isSelected: isSameDay(cellDate, selectedDate),
        hasDeadline: myTasks.some((t) => isSameDay(t.dueAt, cellDate) && t.status !== 'Completed' && t.status !== 'Approved'),
        hasMeeting: myMeetings.some((m) => isSameDay(m.startAt, cellDate)),
      });
    }

    return result;
  }, [year, month, firstDayOfWeek, daysInMonth, daysInPrevMonth, selectedDate, myTasks, myMeetings]);

  // Selected Day Agenda Items
  const dayTasks = useMemo(() => {
    return myTasks.filter((t) => isSameDay(t.dueAt, selectedDate));
  }, [myTasks, selectedDate]);

  const dayMeetings = useMemo(() => {
    return myMeetings.filter((m) => isSameDay(m.startAt, selectedDate));
  }, [myMeetings, selectedDate]);

  return (
    <Card className="!p-4">
      {/* Month Header */}
      <div className="flex items-center justify-between mb-3">
        <h3 className="text-sm font-semibold text-gray-900">{title}</h3>
        <div className="flex gap-1.5">
          <button
            aria-label="Previous month"
            onClick={prevMonth}
            className="text-gray-400 hover:text-gray-900 p-0.5 rounded transition-colors focus:outline-none focus:ring-1 focus:ring-teal-primary"
          >
            <ChevronLeft size={14} />
          </button>
          <button
            aria-label="Next month"
            onClick={nextMonth}
            className="text-gray-400 hover:text-gray-900 p-0.5 rounded transition-colors focus:outline-none focus:ring-1 focus:ring-teal-primary"
          >
            <ChevronRight size={14} />
          </button>
        </div>
      </div>
      
      {/* Day of Week Labels */}
      <div className="grid grid-cols-7 text-center mb-2">
        {['S', 'M', 'T', 'W', 'T', 'F', 'S'].map((day, idx) => (
          <div key={`${day}-${idx}`} className="text-[10px] font-semibold text-gray-400">
            {day}
          </div>
        ))}
      </div>
      
      {/* Days Grid */}
      <div className="grid grid-cols-7 text-center gap-y-1 mb-3">
        {cells.map((cell, idx) => {
          const formattedLabel = `${formatDate(cell.date)}${cell.isToday ? ', today' : ''}${
            cell.hasDeadline ? ', has task deadline' : ''
          }${cell.hasMeeting ? ', has meeting' : ''}`;

          return (
            <button
              key={idx}
              type="button"
              aria-label={formattedLabel}
              onClick={() => setSelectedDate(cell.date)}
              className={`relative mx-auto w-7 h-7 flex flex-col items-center justify-center rounded-full text-xs transition-colors focus:outline-none focus:ring-2 focus:ring-teal-primary/40 ${
                cell.isToday
                  ? 'bg-teal-primary text-white font-bold'
                  : cell.isSelected
                    ? 'ring-2 ring-teal-primary text-gray-900 font-bold bg-teal-primary/10'
                    : cell.currentMonth
                      ? 'text-gray-700 hover:bg-gray-100'
                      : 'text-gray-300'
              }`}
            >
              <span>{cell.day}</span>

              {/* Dots under days: red = deadline, blue = meeting */}
              {(cell.hasDeadline || cell.hasMeeting) && (
                <div className="absolute -bottom-0.5 flex items-center gap-0.5">
                  {cell.hasDeadline && (
                    <span className="w-1 h-1 rounded-full bg-red-500" />
                  )}
                  {cell.hasMeeting && (
                    <span className="w-1 h-1 rounded-full bg-blue-500" />
                  )}
                </div>
              )}
            </button>
          );
        })}
      </div>

      {/* Selected Day Agenda */}
      <div className="pt-3 border-t border-gray-100">
        <div className="flex items-center justify-between mb-2">
          <h4 className="text-[11px] font-bold text-gray-900 uppercase tracking-wider">
            Agenda · {formatDate(selectedDate, { month: 'short', day: 'numeric' })}
          </h4>
          <span className="text-[10px] text-gray-400">
            {dayTasks.length + dayMeetings.length} scheduled
          </span>
        </div>

        <div className="space-y-1.5 max-h-36 overflow-y-auto">
          {dayMeetings.map((m) => (
            <div
              key={m.id}
              className="p-1.5 rounded-lg bg-blue-50/60 border border-blue-100 flex items-center justify-between text-xs"
            >
              <div className="truncate mr-2">
                <span className="font-semibold text-blue-900 truncate block text-[11px]">{m.title}</span>
                <span className="text-[10px] text-blue-700">{formatTime(m.startAt)} · {m.people}</span>
              </div>
              {m.link && (
                <a
                  href={m.link}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="p-1 text-blue-600 hover:bg-blue-100 rounded shrink-0"
                  aria-label={`Join ${m.title}`}
                >
                  <ExternalLink size={12} />
                </a>
              )}
            </div>
          ))}

          {dayTasks.map((t) => (
            <div
              key={t.id}
              className="p-1.5 rounded-lg bg-gray-50 border border-gray-100 flex items-center justify-between text-xs"
            >
              <div className="truncate mr-2">
                <span className="font-semibold text-gray-900 truncate block text-[11px]">{t.title}</span>
                <span className="text-[10px] text-gray-500">Due {formatTime(t.dueAt)}</span>
              </div>
              <Badge color={t.priority === 'High' ? 'red' : t.priority === 'Medium' ? 'orange' : 'green'}>
                {t.priority}
              </Badge>
            </div>
          ))}

          {dayTasks.length === 0 && dayMeetings.length === 0 && (
            <div className="py-2 text-center text-[11px] text-gray-400 flex items-center justify-center gap-1.5">
              <Clock size={12} />
              <span>Nothing scheduled for this day</span>
            </div>
          )}
        </div>
      </div>
    </Card>
  );
};

export default CalendarWidget;
