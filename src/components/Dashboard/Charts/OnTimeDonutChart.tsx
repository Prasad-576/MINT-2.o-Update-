import Card from '../../Common/Card';
import { PieChart, CheckCircle2, AlertTriangle } from 'lucide-react';

export interface OnTimeDonutChartProps {
  onTimeCount: number;
  lateCount: number;
}

export const OnTimeDonutChart = ({ onTimeCount, lateCount }: OnTimeDonutChartProps) => {
  const total = onTimeCount + lateCount;
  const onTimePct = total > 0 ? Math.round((onTimeCount / total) * 100) : 0;
  const latePct = total > 0 ? 100 - onTimePct : 0;

  // SVG Donut geometry
  const size = 180;
  const cx = size / 2;
  const cy = size / 2;
  const radius = 64;
  const strokeWidth = 24;
  const circumference = 2 * Math.PI * radius;

  const onTimeDash = (onTimePct / 100) * circumference;
  const lateDash = (latePct / 100) * circumference;

  const srSummary = `On-time delivery metrics: ${onTimeCount} tasks approved on time (${onTimePct}%), ${lateCount} tasks approved late (${latePct}%). Total evaluated: ${total} tasks.`;

  return (
    <Card className="!p-5 border-gray-200/80 bg-white flex flex-col h-full shadow-2xs">
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center gap-2">
          <div className="p-1.5 rounded-lg bg-teal-primary/10 text-teal-primary">
            <PieChart size={15} />
          </div>
          <div>
            <h3 className="text-xs font-bold text-gray-900">On-Time vs Late</h3>
            <p className="text-[11px] text-gray-500">Deliverable deadline compliance</p>
          </div>
        </div>
        <span className="text-[11px] font-bold text-teal-primary bg-teal-50 px-2 py-0.5 rounded-full border border-teal-200">
          {onTimePct}% On Time
        </span>
      </div>

      <div className="sr-only">{srSummary}</div>

      {total === 0 ? (
        <div className="flex-1 min-h-[170px] flex flex-col items-center justify-center p-6 text-center border border-dashed border-gray-200 rounded-xl bg-gray-50/50">
          <PieChart size={24} className="text-gray-300 mb-2" />
          <p className="text-xs font-bold text-gray-700 mb-0.5">No delivery history yet</p>
          <p className="text-[11px] text-gray-400">
            Completion ratios will calculate as soon as your first deliverable is reviewed.
          </p>
        </div>
      ) : (
        <div className="flex flex-col sm:flex-row items-center justify-around gap-4 py-2">
          {/* Donut SVG */}
          <div className="relative shrink-0">
            <svg
              width={size}
              height={size}
              viewBox={`0 0 ${size} ${size}`}
              className="rotate-[-90deg] select-none"
              role="img"
              aria-label="On-time vs late donut chart"
            >
              {/* Background ring */}
              <circle
                cx={cx}
                cy={cy}
                r={radius}
                fill="none"
                stroke="#F3F4F6"
                strokeWidth={strokeWidth}
              />

              {/* On-Time Slice */}
              {onTimePct > 0 && (
                <circle
                  cx={cx}
                  cy={cy}
                  r={radius}
                  fill="none"
                  stroke="#0F766E"
                  strokeWidth={strokeWidth}
                  strokeDasharray={`${onTimeDash} ${circumference}`}
                  strokeDashoffset="0"
                  className="transition-all duration-500"
                >
                  <title>{`On Time: ${onTimeCount} tasks (${onTimePct}%)`}</title>
                </circle>
              )}

              {/* Late Slice */}
              {latePct > 0 && (
                <circle
                  cx={cx}
                  cy={cy}
                  r={radius}
                  fill="none"
                  stroke="#E11D48"
                  strokeWidth={strokeWidth}
                  strokeDasharray={`${lateDash} ${circumference}`}
                  strokeDashoffset={-onTimeDash}
                  className="transition-all duration-500"
                >
                  <title>{`Late: ${lateCount} tasks (${latePct}%)`}</title>
                </circle>
              )}
            </svg>

            {/* Inner Center Label */}
            <div className="absolute inset-0 flex flex-col items-center justify-center text-center pointer-events-none">
              <span className="text-xl font-extrabold text-gray-900 leading-none">
                {onTimePct}%
              </span>
              <span className="text-[10px] font-bold text-gray-400 mt-0.5 uppercase tracking-wide">
                On Time
              </span>
            </div>
          </div>

          {/* Slices Legend & Printed Values */}
          <div className="flex flex-col gap-2.5 w-full sm:w-auto">
            {/* On-time pill */}
            <div className="flex items-center justify-between gap-3 p-2 rounded-lg bg-teal-50/60 border border-teal-100 min-w-[160px]">
              <div className="flex items-center gap-2">
                <CheckCircle2 size={15} className="text-teal-primary shrink-0" />
                <span className="text-xs font-bold text-gray-800">On Time</span>
              </div>
              <div className="text-right">
                <span className="text-xs font-bold text-teal-primary">{onTimeCount}</span>
                <span className="text-[10px] text-gray-500 ml-1">({onTimePct}%)</span>
              </div>
            </div>

            {/* Late pill */}
            <div className="flex items-center justify-between gap-3 p-2 rounded-lg bg-rose-50/60 border border-rose-100 min-w-[160px]">
              <div className="flex items-center gap-2">
                <AlertTriangle size={15} className="text-rose-600 shrink-0" />
                <span className="text-xs font-bold text-gray-800">Late</span>
              </div>
              <div className="text-right">
                <span className="text-xs font-bold text-rose-600">{lateCount}</span>
                <span className="text-[10px] text-gray-500 ml-1">({latePct}%)</span>
              </div>
            </div>
          </div>
        </div>
      )}
    </Card>
  );
};

export default OnTimeDonutChart;

