import { useEffect, useRef, useState } from 'react';
import { ChevronDown, Users } from 'lucide-react';
import { Employee } from '../../../types/people';

interface Props { employees: Employee[]; selected: string[]; onChange: (ids: string[]) => void }

/** Multi-select dropdown. Empty selection means the whole team. Escape or a click outside closes it. */
const EmployeePicker = ({ employees, selected, onChange }: Props) => {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') setOpen(false); };
    const onClick = (e: MouseEvent) => { if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false); };
    document.addEventListener('keydown', onKey);
    document.addEventListener('mousedown', onClick);
    return () => { document.removeEventListener('keydown', onKey); document.removeEventListener('mousedown', onClick); };
  }, [open]);

  const label = selected.length === 0 ? `Whole team (${employees.length})` : selected.length === 1 ? employees.find((e) => e.id === selected[0])?.name ?? '1 person' : `${selected.length} people`;
  const toggle = (id: string) => onChange(selected.includes(id) ? selected.filter((x) => x !== id) : [...selected, id]);

  return (
    <div ref={ref} className="relative">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        aria-haspopup="true"
        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-gray-200 bg-white text-[12px] font-semibold text-gray-700 hover:bg-gray-50 focus:outline-none focus-visible:ring-2 focus-visible:ring-teal-primary"
      >
        <Users size={13} aria-hidden="true" /> {label} <ChevronDown size={13} aria-hidden="true" />
      </button>
      {open && (
        <div className="absolute right-0 mt-1 w-60 z-30 bg-white border border-gray-200 rounded-xl shadow-lg p-2">
          <button type="button" onClick={() => onChange([])} className="w-full text-left px-2 py-1.5 text-[12px] font-semibold text-teal-primary rounded hover:bg-gray-50 focus:outline-none focus-visible:ring-2 focus-visible:ring-teal-primary">
            Whole team
          </button>
          <fieldset className="max-h-64 overflow-y-auto">
            <legend className="sr-only">Employees</legend>
            {employees.map((e) => (
              <label key={e.id} className="flex items-center gap-2 px-2 py-1.5 text-[12px] text-gray-800 rounded hover:bg-gray-50 cursor-pointer">
                <input type="checkbox" checked={selected.includes(e.id)} onChange={() => toggle(e.id)} className="accent-teal-primary" />
                {e.name}
              </label>
            ))}
          </fieldset>
        </div>
      )}
    </div>
  );
};

export default EmployeePicker;
