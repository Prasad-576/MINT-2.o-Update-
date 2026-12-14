import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import EmployeePicker from './EmployeePicker';
import { Err } from '../tasks/FormBits';
import { customRangeSchema, CustomRangeValues } from '@services/reportSchemas';
import { DateRange } from '@services/reportService';
import { RangePreset } from '@hooks/useReportFilters';
import { Employee } from '../../../types/people';

interface Props {
  preset: RangePreset;
  range: DateRange;
  onPreset: (p: Exclude<RangePreset, 'custom'>) => void;
  onCustom: (from: string, to: string) => void;
  employees: Employee[];
  selected: string[];
  onSelected: (ids: string[]) => void;
}

const PRESETS: { key: RangePreset; label: string }[] = [
  { key: 'week', label: 'This week' },
  { key: 'month', label: 'This month' },
  { key: '30d', label: 'Last 30 days' },
  { key: 'custom', label: 'Custom' },
];
const dateCls = 'px-2 py-1.5 text-[12px] rounded-lg border border-gray-200 focus:outline-none focus:ring-2 focus:ring-teal-primary';

const ReportFilters = ({ preset, range, onPreset, onCustom, employees, selected, onSelected }: Props) => {
  const [customOpen, setCustomOpen] = useState(preset === 'custom');
  const { register, handleSubmit, formState: { errors } } = useForm<CustomRangeValues>({ resolver: zodResolver(customRangeSchema), defaultValues: range });

  return (
    <div className="no-print flex flex-wrap items-start gap-2 mb-4">
      <div role="group" aria-label="Date range" className="inline-flex rounded-lg border border-gray-200 overflow-hidden">
        {PRESETS.map((p) => {
          const active = p.key === 'custom' ? customOpen || preset === 'custom' : preset === p.key && !customOpen;
          return (
            <button
              key={p.key}
              type="button"
              aria-pressed={active}
              onClick={() => { if (p.key === 'custom') setCustomOpen(true); else { setCustomOpen(false); onPreset(p.key); } }}
              className={`px-3 py-1.5 text-[12px] font-semibold focus:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-teal-primary ${active ? 'bg-teal-primary text-white' : 'bg-white text-gray-600 hover:bg-gray-50'}`}
            >
              {p.label}
            </button>
          );
        })}
      </div>
      {customOpen && (
        <form onSubmit={handleSubmit((v) => onCustom(v.from, v.to))} noValidate className="flex flex-wrap items-start gap-2">
          <div>
            <label htmlFor="rep-from" className="sr-only">From</label>
            <input id="rep-from" type="date" {...register('from')} aria-invalid={!!errors.from} className={dateCls} />
            <Err msg={errors.from?.message} />
          </div>
          <span className="text-[12px] text-gray-500 py-1.5">to</span>
          <div>
            <label htmlFor="rep-to" className="sr-only">To</label>
            <input id="rep-to" type="date" {...register('to')} aria-invalid={!!errors.to} className={dateCls} />
            <Err msg={errors.to?.message} />
          </div>
          <button type="submit" className="px-3 py-1.5 rounded-lg bg-teal-primary text-white text-[12px] font-semibold hover:bg-teal-hover focus:outline-none focus-visible:ring-2 focus-visible:ring-teal-primary focus-visible:ring-offset-1">Apply</button>
        </form>
      )}
      <div className="ml-auto"><EmployeePicker employees={employees} selected={selected} onChange={onSelected} /></div>
    </div>
  );
};

export default ReportFilters;
