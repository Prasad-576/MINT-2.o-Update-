import { ChevronLeft, ChevronRight, Plus } from 'lucide-react';
import Button from '@components/Common/Button';
import { CalendarLayer, ALL_LAYERS } from '@utils/calendarEvents';
import { Employee } from '../../../types/people';

export type CalendarView = 'month' | 'week' | 'agenda';

interface Props {
  title: string;
  view: CalendarView;
  onView: (v: CalendarView) => void;
  onPrev: () => void;
  onNext: () => void;
  onToday: () => void;
  layers: CalendarLayer[];
  onLayers: (l: CalendarLayer[]) => void;
  employees: Employee[];
  employeeId: string;
  onEmployee: (id: string) => void;
  onSchedule: () => void;
}

const LAYER_LABEL: Record<CalendarLayer, { label: string; dot: string }> = {
  deadlines: { label: 'Deadlines', dot: 'bg-red-500' },
  meetings: { label: 'Meetings', dot: 'bg-blue-500' },
  leave: { label: 'Leave', dot: 'bg-green-500' },
  holidays: { label: 'Holidays', dot: 'bg-gray-400' },
};
const btn = 'px-2.5 py-1.5 text-[12px] font-semibold focus:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-teal-primary';

const CalendarToolbar = (p: Props) => (
  <div className="space-y-3 mb-4">
    <div className="flex flex-wrap items-center gap-2">
      <div className="flex items-center gap-1">
        <button type="button" onClick={p.onPrev} aria-label="Previous" className="p-1.5 rounded-lg border border-gray-200 hover:bg-gray-50 focus:outline-none focus-visible:ring-2 focus-visible:ring-teal-primary"><ChevronLeft size={14} /></button>
        <button type="button" onClick={p.onToday} className="px-2.5 py-1.5 rounded-lg border border-gray-200 text-[12px] font-semibold hover:bg-gray-50 focus:outline-none focus-visible:ring-2 focus-visible:ring-teal-primary">Today</button>
        <button type="button" onClick={p.onNext} aria-label="Next" className="p-1.5 rounded-lg border border-gray-200 hover:bg-gray-50 focus:outline-none focus-visible:ring-2 focus-visible:ring-teal-primary"><ChevronRight size={14} /></button>
      </div>
      <h2 className="text-[15px] font-bold text-gray-900 flex-1 min-w-[160px]" aria-live="polite">{p.title}</h2>
      <div role="group" aria-label="View" className="inline-flex rounded-lg border border-gray-200 overflow-hidden">
        {(['month', 'week', 'agenda'] as const).map((v) => (
          <button key={v} type="button" aria-pressed={p.view === v} onClick={() => p.onView(v)} className={`${btn} capitalize ${p.view === v ? 'bg-teal-primary text-white' : 'bg-white text-gray-600 hover:bg-gray-50'}`}>{v}</button>
        ))}
      </div>
      <Button onClick={p.onSchedule} className="text-[12px] gap-1"><Plus size={13} aria-hidden="true" /> Schedule meeting</Button>
    </div>
    <div className="flex flex-wrap items-center gap-2">
      <div role="group" aria-label="Layers" className="flex flex-wrap gap-1.5">
        {ALL_LAYERS.map((l) => {
          const on = p.layers.includes(l);
          return (
            <button
              key={l}
              type="button"
              aria-pressed={on}
              onClick={() => p.onLayers(on ? p.layers.filter((x) => x !== l) : [...p.layers, l])}
              className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full border text-[12px] font-semibold focus:outline-none focus-visible:ring-2 focus-visible:ring-teal-primary ${on ? 'bg-white border-gray-300 text-gray-800' : 'bg-gray-50 border-gray-200 text-gray-400 line-through'}`}
            >
              <span className={`w-2 h-2 rounded-full ${on ? LAYER_LABEL[l].dot : 'bg-gray-300'}`} aria-hidden="true" />
              {LAYER_LABEL[l].label}
            </button>
          );
        })}
      </div>
      <label htmlFor="cal-employee" className="sr-only">Filter by employee</label>
      <select id="cal-employee" value={p.employeeId} onChange={(e) => p.onEmployee(e.target.value)} className="ml-auto px-2.5 py-1.5 text-[12px] rounded-lg border border-gray-200 bg-white focus:outline-none focus:ring-2 focus:ring-teal-primary">
        <option value="">Whole team</option>
        {p.employees.map((e) => <option key={e.id} value={e.id}>{e.name}</option>)}
      </select>
    </div>
  </div>
);

export default CalendarToolbar;
