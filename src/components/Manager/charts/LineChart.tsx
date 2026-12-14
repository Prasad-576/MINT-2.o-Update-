import ChartFrame from './ChartFrame';
import DataTable from './DataTable';
import { SERIES_INDIGO } from '@utils/chartColors';

export interface LineDatum { label: string; value: number | null }

const W = 520, H = 200, L = 36, R = 12, T = 22, B = 28;

/** Percentage line (0–100). Null points break the line and print "—". */
const LineChart = ({ title, data, emptyText }: { title: string; data: LineDatum[]; emptyText?: string }) => {
  const known = data.filter((d): d is { label: string; value: number } => d.value !== null);
  const plotW = W - L - R, plotH = H - T - B;
  const slot = plotW / Math.max(1, data.length);
  const px = (i: number) => L + i * slot + slot / 2;
  const py = (v: number) => T + plotH - (v / 100) * plotH;
  const segments: string[] = [];
  let cur = '';
  data.forEach((d, i) => {
    if (d.value === null) { if (cur) segments.push(cur); cur = ''; return; }
    cur += `${cur ? 'L' : 'M'}${px(i)},${py(d.value)} `;
  });
  if (cur) segments.push(cur);
  const avg = known.length ? Math.round(known.reduce((n, d) => n + d.value, 0) / known.length) : 0;
  const summary = known.length
    ? `Weekly on-time rate averaged ${avg}% across ${known.length} ${known.length === 1 ? 'week' : 'weeks'} with completions; latest ${known[known.length - 1].value}% (week of ${known[known.length - 1].label}).`
    : '';

  return (
    <ChartFrame title={title} summary={summary} isEmpty={known.length === 0} emptyText={emptyText ?? 'No tasks were completed in this period.'} table={<DataTable caption={title} head={['Week of', 'On time']} rows={data.map((d) => [d.label, d.value === null ? '— (none completed)' : `${d.value}%`])} />}>
      <svg viewBox={`0 0 ${W} ${H}`} className="w-full h-auto" role="img" aria-label={`${title}. ${summary}`}>
        {[0, 50, 100].map((v) => (
          <g key={v} aria-hidden="true">
            <line x1={L} x2={W - R} y1={py(v)} y2={py(v)} stroke="#e5e7eb" />
            <text x={L - 6} y={py(v) + 3} textAnchor="end" fontSize="10" fill="#6b7280">{v}%</text>
          </g>
        ))}
        {segments.map((d) => <path key={d} d={d} fill="none" stroke={SERIES_INDIGO} strokeWidth={2} strokeLinejoin="round" />)}
        {data.map((d, i) => (
          <g key={`${d.label}-${i}`}>
            <title>{`${d.label}: ${d.value === null ? 'no completions' : `${d.value}% on time`}`}</title>
            <rect x={L + i * slot} y={T} width={slot} height={plotH} fill="transparent" />
            {d.value !== null ? (
              <>
                <circle cx={px(i)} cy={py(d.value)} r={4} fill={SERIES_INDIGO} stroke="#fff" strokeWidth={2} />
                <text x={px(i)} y={py(d.value) - 9} textAnchor="middle" fontSize="10" fontWeight="600" fill="#1f2937">{d.value}%</text>
              </>
            ) : (
              <text x={px(i)} y={T + plotH - 4} textAnchor="middle" fontSize="10" fill="#9ca3af">—</text>
            )}
            <text x={px(i)} y={H - 9} textAnchor="middle" fontSize="10" fill="#6b7280">{d.label}</text>
          </g>
        ))}
      </svg>
    </ChartFrame>
  );
};

export default LineChart;
