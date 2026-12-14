import { Link } from 'react-router-dom';
import { CalendarDays, Clock, Flag } from 'lucide-react';
import { AgendaItem } from '@hooks/useManagerDashboard';
import { formatTime } from '@utils/date';

/** Today's meetings and deadlines in time order. */
const TodayAgenda = ({ items }: { items: AgendaItem[] }) => (
  <section aria-labelledby="agenda-heading" className="bg-white rounded-xl border border-gray-200/80 p-4 shadow-xs">
    <div className="flex items-center gap-2 mb-3">
      <CalendarDays size={16} className="text-teal-primary" aria-hidden="true" />
      <h2 id="agenda-heading" className="text-sm font-bold text-gray-900">Today</h2>
      <span className="ml-auto text-[11px] text-gray-500">{items.length} {items.length === 1 ? 'item' : 'items'}</span>
    </div>
    {items.length === 0 ? (
      <p className="text-[12px] text-gray-500">No meetings or deadlines today.</p>
    ) : (
      <ul className="space-y-1">
        {items.map((i) => {
          const Icon = i.kind === 'meeting' ? Clock : Flag;
          return (
            <li key={i.id}>
              <Link to={i.href} className="flex items-start gap-2.5 p-2 -mx-2 rounded-lg hover:bg-gray-50 focus:outline-none focus-visible:ring-2 focus-visible:ring-teal-primary">
                <span className="text-[11px] font-semibold text-gray-500 w-14 shrink-0 pt-0.5">{formatTime(i.at)}</span>
                <Icon size={14} className={`mt-0.5 shrink-0 ${i.kind === 'meeting' ? 'text-blue-500' : i.overdue ? 'text-red-500' : 'text-amber-600'}`} aria-hidden="true" />
                <span className="min-w-0">
                  <span className="block text-[12px] font-semibold text-gray-900 truncate">{i.title}</span>
                  <span className="block text-[11px] text-gray-500 truncate">
                    {i.kind === 'meeting' ? 'Meeting' : i.overdue ? 'Deadline passed' : 'Deadline'} · {i.detail}
                  </span>
                </span>
              </Link>
            </li>
          );
        })}
      </ul>
    )}
  </section>
);

export default TodayAgenda;
