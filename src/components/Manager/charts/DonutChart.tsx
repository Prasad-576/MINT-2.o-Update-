import ChartFrame from './ChartFrame';
import DataTable from './DataTable';

export interface DonutDatum { label: string; value: number; color: string }

const SIZE = 180, R = 70, STROKE = 26, C = 2 * Math.PI * R;

/** Donut with a text legend (label, count, %). Segments are separated by surface gaps. */
const DonutChart = ({ title, data, centerLabel = 'tasks' }: { title: string; data: DonutDatum[]; centerLabel?: string }) => {
  const shown = data.filter((d) => d.value > 0);
  const total = shown.reduce((n, d) => n + d.value, 0);
  const share = (v: number) => Math.round((v / total) * 100);
  const summary = total ? `${total} ${centerLabel}: ${shown.map((d) => `${d.label} ${d.value} (${share(d.value)}%)`).join(', ')}.` : '';
  const gap = shown.length > 1 ? 2 : 0;
  let offset = 0;

  return (
    <ChartFrame title={title} summary={summary} isEmpty={total === 0} table={<DataTable caption={title} head={['Status', 'Tasks']} rows={shown.map((d) => [d.label, `${d.value} (${share(d.value)}%)`])} />}>
      <div className="flex flex-col sm:flex-row items-center gap-4">
        <svg viewBox={`0 0 ${SIZE} ${SIZE}`} className="w-40 h-40 shrink-0" role="img" aria-label={`${title}. ${summary}`}>
          <g transform={`rotate(-90 ${SIZE / 2} ${SIZE / 2})`}>
            {shown.map((d) => {
              const len = (d.value / total) * C;
              const el = (
                <circle key={d.label} cx={SIZE / 2} cy={SIZE / 2} r={R} fill="none" stroke={d.color} strokeWidth={STROKE} strokeDasharray={`${Math.max(0, len - gap)} ${C}`} strokeDashoffset={-offset}>
                  <title>{`${d.label}: ${d.value} (${share(d.value)}%)`}</title>
                </circle>
              );
              offset += len;
              return el;
            })}
          </g>
          {/* Values on the marks: each segment's count at its midpoint (big enough segments only; the legend has all). */}
          {(() => {
            let acc = 0;
            return shown.map((d) => {
              const mid = ((acc + d.value / 2) / total) * 2 * Math.PI - Math.PI / 2;
              acc += d.value;
              if (d.value / total < 0.07) return null;
              return <text key={`v-${d.label}`} x={SIZE / 2 + R * Math.cos(mid)} y={SIZE / 2 + R * Math.sin(mid) + 4} textAnchor="middle" fontSize="11" fontWeight="700" fill="#fff">{d.value}</text>;
            });
          })()}
          <text x={SIZE / 2} y={SIZE / 2 - 2} textAnchor="middle" fontSize="22" fontWeight="700" fill="#111827">{total}</text>
          <text x={SIZE / 2} y={SIZE / 2 + 15} textAnchor="middle" fontSize="10" fill="#6b7280">{centerLabel}</text>
        </svg>
        <ul className="space-y-1 text-[12px] w-full" aria-label="Legend">
          {shown.map((d) => (
            <li key={d.label} className="flex items-center gap-2">
              <span className="w-2.5 h-2.5 rounded-sm shrink-0" style={{ background: d.color }} aria-hidden="true" />
              <span className="flex-1 text-gray-700">{d.label}</span>
              <span className="font-semibold text-gray-900">{d.value}</span>
              <span className="text-gray-500 w-10 text-right">{share(d.value)}%</span>
            </li>
          ))}
        </ul>
      </div>
    </ChartFrame>
  );
};

export default DonutChart;
