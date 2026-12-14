import React from 'react';
import { Calendar, PartyPopper } from 'lucide-react';
import { Holiday } from '../../../types/attendance';

interface UpcomingHolidaysCardProps {
  holidays: Holiday[];
}

export const UpcomingHolidaysCard: React.FC<UpcomingHolidaysCardProps> = ({ holidays }) => {
  const todayStr = new Date().toISOString().split('T')[0];

  // Sort chronologically and display
  const sortedHolidays = [...holidays].sort((a, b) => a.date.localeCompare(b.date));

  const formatHolidayDate = (dateStr: string) => {
    const [y, m, d] = dateStr.split('-').map(Number);
    const date = new Date(y, m - 1, d);
    return date.toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      weekday: 'short',
    });
  };

  return (
    <div className="bg-white rounded-xl border border-gray-200/80 p-5 shadow-xs">
      <div className="flex items-center justify-between pb-3 mb-4 border-b border-gray-100">
        <div className="flex items-center gap-2">
          <PartyPopper size={18} className="text-teal-primary" />
          <h3 className="text-base font-bold text-gray-900">Official Company Holidays</h3>
        </div>
        <span className="text-xs text-gray-400">Calendar Year</span>
      </div>

      <div className="space-y-2.5">
        {sortedHolidays.map((h) => {
          const isPassed = h.date < todayStr;

          return (
            <div
              key={h.id}
              className={`p-2.5 rounded-lg border flex items-center justify-between text-xs transition ${
                isPassed
                  ? 'bg-gray-50/60 border-gray-100 text-gray-400'
                  : 'bg-white border-gray-200/80 text-gray-800 hover:border-gray-300'
              }`}
            >
              <div className="flex items-center gap-2.5">
                <div
                  className={`w-8 h-8 rounded-md flex items-center justify-center shrink-0 ${
                    isPassed ? 'bg-gray-100 text-gray-400' : 'bg-teal-primary/10 text-teal-primary font-bold'
                  }`}
                >
                  <Calendar size={14} />
                </div>
                <div>
                  <h4 className={`font-semibold ${isPassed ? 'text-gray-500' : 'text-gray-900'}`}>
                    {h.name}
                  </h4>
                  <p className="text-[11px] text-gray-400">{formatHolidayDate(h.date)}</p>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <span
                  className={`px-2 py-0.5 rounded text-[10px] font-semibold border ${
                    isPassed
                      ? 'bg-gray-100 text-gray-400 border-gray-200'
                      : 'bg-purple-50 text-purple-700 border-purple-200'
                  }`}
                >
                  {h.type || 'Holiday'}
                </span>
                {isPassed && (
                  <span className="text-[10px] text-gray-400 italic">Passed</span>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
