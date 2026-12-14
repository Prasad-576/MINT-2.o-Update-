import { CheckSquare, LayoutGrid, Sliders } from 'lucide-react';

interface Props {
  value: 'list' | 'board';
  onChange: (value: 'list' | 'board') => void;
}

/** Which layout /manager/tasks opens in. */
const DefaultTaskViewCard = ({ value, onChange }: Props) => (
  <div className="bg-white rounded-xl border border-gray-200/80 p-5 shadow-xs">
    <div className="flex items-center gap-2 pb-3 mb-4 border-b border-gray-100">
      <Sliders size={18} className="text-teal-primary" aria-hidden="true" />
      <div>
        <h2 className="text-sm font-bold text-gray-900">Default tasks view</h2>
        <p className="text-xs text-gray-500">The layout the Tasks page opens in. You can still switch on the page.</p>
      </div>
    </div>
    <div role="radiogroup" aria-label="Default tasks view" className="grid grid-cols-2 gap-3 max-w-md">
      {(['list', 'board'] as const).map((mode) => {
        const Icon = mode === 'list' ? CheckSquare : LayoutGrid;
        const on = value === mode;
        return (
          <button
            key={mode}
            type="button"
            role="radio"
            aria-checked={on}
            onClick={() => onChange(mode)}
            className={`flex items-center gap-2 p-3 rounded-lg border text-xs font-semibold capitalize transition focus:outline-none focus-visible:ring-2 focus-visible:ring-teal-primary ${
              on ? 'border-teal-primary bg-teal-50/60 text-teal-900 ring-1 ring-teal-primary' : 'border-gray-200 text-gray-700 hover:bg-gray-50'
            }`}
          >
            <Icon size={16} aria-hidden="true" /> {mode} view
          </button>
        );
      })}
    </div>
  </div>
);

export default DefaultTaskViewCard;
