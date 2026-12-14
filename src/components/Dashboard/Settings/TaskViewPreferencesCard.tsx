import React from 'react';
import { Sliders, CheckSquare, Calendar } from 'lucide-react';
import { UserSettings } from '../../../types/settings';

interface TaskViewPreferencesCardProps {
  settings: UserSettings;
  onUpdate: (updated: Partial<UserSettings>) => void;
}

export const TaskViewPreferencesCard: React.FC<TaskViewPreferencesCardProps> = ({
  settings,
  onUpdate,
}) => {
  return (
    <div className="bg-white rounded-xl border border-gray-200/80 p-5 shadow-xs">
      <div className="flex items-center gap-2 pb-3 mb-4 border-b border-gray-100">
        <Sliders size={18} className="text-teal-primary" />
        <div>
          <h3 className="text-sm font-bold text-gray-900">Display & View Defaults</h3>
          <p className="text-xs text-gray-500">
            Customize preferred workspace views and datetime presentation.
          </p>
        </div>
      </div>

      <div className="space-y-5">
        {/* Default Tasks View */}
        <div>
          <label className="block text-xs font-semibold text-gray-700 mb-2">
            Default Tasks Layout
          </label>
          <div className="grid grid-cols-2 gap-3 max-w-md">
            {(['list', 'board'] as const).map((mode) => (
              <button
                key={mode}
                type="button"
                onClick={() => onUpdate({ defaultTaskView: mode })}
                className={`flex items-center gap-2 p-3 rounded-lg border text-xs font-semibold capitalize transition ${
                  settings.defaultTaskView === mode
                    ? 'border-teal-primary bg-teal-50/60 text-teal-900 ring-1 ring-teal-primary'
                    : 'border-gray-200 text-gray-600 hover:bg-gray-50'
                }`}
              >
                <CheckSquare size={16} className={settings.defaultTaskView === mode ? 'text-teal-primary' : 'text-gray-400'} />
                <span>{mode} View</span>
              </button>
            ))}
          </div>
        </div>

        {/* Date Format */}
        <div>
          <label className="block text-xs font-semibold text-gray-700 mb-2">
            Date Presentation Format
          </label>
          <div className="grid grid-cols-2 gap-3 max-w-md">
            {(['DD Mon YYYY', 'MM/DD/YYYY'] as const).map((fmt) => (
              <button
                key={fmt}
                type="button"
                onClick={() => onUpdate({ dateFormat: fmt })}
                className={`flex items-center gap-2 p-3 rounded-lg border text-xs font-semibold transition ${
                  settings.dateFormat === fmt
                    ? 'border-teal-primary bg-teal-50/60 text-teal-900 ring-1 ring-teal-primary'
                    : 'border-gray-200 text-gray-600 hover:bg-gray-50'
                }`}
              >
                <Calendar size={16} className={settings.dateFormat === fmt ? 'text-teal-primary' : 'text-gray-400'} />
                <span>{fmt}</span>
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
