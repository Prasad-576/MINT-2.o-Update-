import ChartFrame from './ChartFrame';
import DataTable from './DataTable';

export interface HBarDatum { id: string; label: string; value: number }

/** Horizontal bars in CSS (labels stay crisp and wrap-free). Value printed at each bar end. */
const HorizontalBarChart = ({ title, data, valueLabel = 'Tasks' }: { title: string; data: HBarDatum[]; valueLabel?: string }) => {
  const total = data.reduce((n, d) => n + d.value, 0);
  const max = Math.max(1, ...data.map((d) => d.value));
  const top = data[0];
  const summary = total ? `${total} ${valueLabel.toLowerCase()} across ${data.length} people; most: ${top.label} with ${top.value}.` : '';

  return (
    <ChartFrame title={title} summary={summary} isEmpty={total === 0} table={<DataTable caption={title} head={['Employee', valueLabel]} rows={data.map((d) => [d.label, String(d.value)])} />}>
      <ul className="space-y-1.5" role="img" aria-label={`${title}. ${summary}`}>
        {data.map((d) => (
          <li key={d.id} className="grid grid-cols-[110px_1fr] items-center gap-2" title={`${d.label}: ${d.value}`}>
            <span className="text-[11px] text-gray-700 truncate text-right">{d.label}</span>
            <span className="flex items-center gap-1.5">
              <span className="h-3.5 rounded-r bg-teal-primary" style={{ width: `${(d.value / max) * 85}%`, minWidth: d.value ? 3 : 0 }} />
              <span className="text-[11px] font-semibold text-gray-800">{d.value}</span>
            </span>
          </li>
        ))}
      </ul>
    </ChartFrame>
  );
};

export default HorizontalBarChart;
