import Card from '../../Common/Card';
import { WeeklyDataPoint } from '../../../utils/metrics';
import { BarChart3 } from 'lucide-react';

export interface TasksPerWeekChartProps {
  data: WeeklyDataPoint[];
}

export const TasksPerWeekChart = ({ data }: TasksPerWeekChartProps) => {
  const totalCompleted = data.reduce((sum, d) => sum + d.count, 0);
  const maxCount = Math.max(4, ...data.map((d) => d.count));

  // Chart dimensions
  const width = 500;
  const height = 210;
  const paddingLeft = 32;
  const paddingRight = 16;
  const paddingTop = 30;
  const paddingBottom = 32;

  const chartWidth = width - paddingLeft - paddingRight;
  const chartHeight = height - paddingTop - paddingBottom;

  const barWidth = Math.min(32, chartWidth / data.length - 12);
  const stepX = chartWidth / data.length;

  // Grid levels (0, mid, max)
  const gridSteps = [0, Math.ceil(maxCount / 2), maxCount];

  const srSummary = `Weekly completion summary for the last 8 weeks: ${data
    .map((d) => `${d.weekLabel}: ${d.count} tasks`)
    .join(', ')}. Total: ${totalCompleted} tasks completed.`;

  return (
    <Card className="!p-5 border-gray-200/80 bg-white flex flex-col h-full shadow-2xs">
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center gap-2">
          <div className="p-1.5 rounded-lg bg-teal-primary/10 text-teal-primary">
            <BarChart3 size={15} />
          </div>
          <div>
            <h3 className="text-xs font-bold text-gray-900">Tasks Completed per Week</h3>
            <p className="text-[11px] text-gray-500">Activity across the last 8 weeks</p>
          </div>
        </div>
        <span className="text-[11px] font-bold text-teal-primary bg-teal-50 px-2 py-0.5 rounded-full border border-teal-200">
          {totalCompleted} Total
        </span>
      </div>

      <div className="sr-only">{srSummary}</div>

      {totalCompleted === 0 ? (
        <div className="flex-1 min-h-[170px] flex flex-col items-center justify-center p-6 text-center border border-dashed border-gray-200 rounded-xl bg-gray-50/50">
          <BarChart3 size={24} className="text-gray-300 mb-2" />
          <p className="text-xs font-bold text-gray-700 mb-0.5">No completed tasks yet</p>
          <p className="text-[11px] text-gray-400">
            Tasks approved by your manager will populate your weekly activity bars.
          </p>
        </div>
      ) : (
        <div className="w-full overflow-hidden">
          <svg
            viewBox={`0 0 ${width} ${height}`}
            className="w-full h-auto text-xs select-none"
            role="img"
            aria-label="Tasks completed per week bar chart"
          >
            {/* Horizontal Grid lines */}
            {gridSteps.map((val, idx) => {
              const y = paddingTop + chartHeight - (val / maxCount) * chartHeight;
              return (
                <g key={idx}>
                  <line
                    x1={paddingLeft}
                    y1={y}
                    x2={width - paddingRight}
                    y2={y}
                    stroke="#F3F4F6"
                    strokeDasharray={val === 0 ? '0' : '3 3'}
                    strokeWidth={val === 0 ? '1.5' : '1'}
                  />
                  <text
                    x={paddingLeft - 8}
                    y={y + 3.5}
                    textAnchor="end"
                    fill="#9CA3AF"
                    fontSize="10"
                    fontWeight="500"
                  >
                    {val}
                  </text>
                </g>
              );
            })}

            {/* Bars and labels */}
            {data.map((point, index) => {
              const barHeight = (point.count / maxCount) * chartHeight;
              const x = paddingLeft + index * stepX + (stepX - barWidth) / 2;
              const y = paddingTop + chartHeight - barHeight;

              return (
                <g key={index} className="group">
                  {/* Bar */}
                  <rect
                    x={x}
                    y={point.count > 0 ? y : paddingTop + chartHeight - 2}
                    width={barWidth}
                    height={point.count > 0 ? barHeight : 2}
                    rx="4"
                    fill={point.count > 0 ? '#0F766E' : '#E5E7EB'}
                    className="transition-colors hover:opacity-85 cursor-pointer"
                  >
                    <title>{`${point.weekLabel}: ${point.count} tasks completed`}</title>
                  </rect>

                  {/* Value printed on/above bar */}
                  <text
                    x={x + barWidth / 2}
                    y={point.count > 0 ? Math.max(16, y - 5) : paddingTop + chartHeight - 8}
                    textAnchor="middle"
                    fill={point.count > 0 ? '#0F766E' : '#9CA3AF'}
                    fontSize="11"
                    fontWeight="700"
                  >
                    {point.count}
                  </text>

                  {/* X Axis Label */}
                  <text
                    x={x + barWidth / 2}
                    y={height - 10}
                    textAnchor="middle"
                    fill="#6B7280"
                    fontSize="9.5"
                    fontWeight="500"
                  >
                    {point.weekLabel}
                  </text>
                </g>
              );
            })}
          </svg>
        </div>
      )}
    </Card>
  );
};

export default TasksPerWeekChart;

