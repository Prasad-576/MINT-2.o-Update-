import React from 'react';
import { CheckCircle2, Clock, Hourglass } from 'lucide-react';

interface AttendanceSummaryCardsProps {
  daysPresent: number;
  lateCount: number;
  avgHours: number;
  totalWorkingDays: number;
}

export const AttendanceSummaryCards: React.FC<AttendanceSummaryCardsProps> = ({
  daysPresent,
  lateCount,
  avgHours,
  totalWorkingDays,
}) => {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
      {/* Days Present Card */}
      <div className="bg-white rounded-xl border border-gray-200/80 p-4 shadow-xs flex items-center gap-3">
        <div className="w-10 h-10 rounded-lg bg-emerald-50 text-emerald-600 flex items-center justify-center shrink-0">
          <CheckCircle2 size={20} />
        </div>
        <div>
          <span className="text-xs font-medium text-gray-500 block">Days Present</span>
          <div className="flex items-baseline gap-1.5 mt-0.5">
            <span className="text-xl font-bold text-gray-900">{daysPresent}</span>
            <span className="text-xs text-gray-400">/ {totalWorkingDays} days</span>
          </div>
        </div>
      </div>

      {/* Late Arrivals Card */}
      <div className="bg-white rounded-xl border border-gray-200/80 p-4 shadow-xs flex items-center gap-3">
        <div className="w-10 h-10 rounded-lg bg-amber-50 text-amber-600 flex items-center justify-center shrink-0">
          <Clock size={20} />
        </div>
        <div>
          <span className="text-xs font-medium text-gray-500 block">Late Arrivals</span>
          <div className="flex items-baseline gap-1.5 mt-0.5">
            <span className="text-xl font-bold text-gray-900">{lateCount}</span>
            <span className="text-xs text-amber-600 font-medium">
              {lateCount === 0 ? 'Perfect timing' : 'After 10:00 AM'}
            </span>
          </div>
        </div>
      </div>

      {/* Average Hours Card */}
      <div className="bg-white rounded-xl border border-gray-200/80 p-4 shadow-xs flex items-center gap-3">
        <div className="w-10 h-10 rounded-lg bg-teal-primary/10 text-teal-primary flex items-center justify-center shrink-0">
          <Hourglass size={20} />
        </div>
        <div>
          <span className="text-xs font-medium text-gray-500 block">Average Hours</span>
          <div className="flex items-baseline gap-1.5 mt-0.5">
            <span className="text-xl font-bold text-gray-900">{avgHours}</span>
            <span className="text-xs text-gray-400">hrs / day</span>
          </div>
        </div>
      </div>
    </div>
  );
};

