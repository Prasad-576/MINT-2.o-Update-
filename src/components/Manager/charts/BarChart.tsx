import ChartFrame from './ChartFrame';
import DataTable from './DataTable';
import { SERIES_TEAL } from '@utils/chartColors';

export interface BarDatum { label: string; value: number }

const W = 520, H = 200, L = 32, R = 8, T = 20, B = 28;

/** Vertical bars, one series. Values are printed on every bar. */
const BarChart = ({ title, data, valueLabel = 'Value', unit = '' }: { title: string; data: BarDatum[]; valueLabel?: string; unit?: string }) => {
  const total = data.reduce((n, d) => n + d.value, 0);
  const max = Math.max(1, ...data.map((d) => d.value));
  const niceMax = Math.max(4, Math.ceil(max / 4) * 4);
  const plotW = W - L - R, plotH = H - T - B;
  const slot = plotW / Math.max(1, data.length);
  const barW = Math.min(36, slot * 0.6);
  const peak = data.reduce<BarDatum | null>((best, d) => (!best || d.value > best.value ? d : best), null);
  const summary = `${total}${unit} in total across ${data.length} ${data.length === 1 ? 'week' : 'weeks'}${peak && peak.value > 0 ? `; highest ${peak.value}${unit} in the week of ${peak.label}` : ''}.`;

  return (
    <ChartFrame title={title} summary={summary} isEmpty={data.length === 0 || total === 0} table={<DataTable caption={title} head={['Week of', valueLabel]} rows={data.map((d) => [d.label, `${d.value}${unit}`])} />}>
      <svg viewBox={`0 0 ${W} ${H}`} className="w-full h-auto" role="img" aria-label={`${title}. ${summary}`}>
        {[0, 0.5, 1].map((f) => {
          const y = T + plotH - f * plotH;
          return (
            <g key={f} aria-hidden="true">
              <line x1={L} x2={W - R} y1={y} y2={y} stroke="#e5e7eb" />
              <text x={L - 6} y={y + 3} textAnchor="end" fontSize="10" fill="#6b7280">{niceMax * f}</text>
            </g>
          );
        })}
        {data.map((d, i) => {
          const h = (d.value / niceMax) * plotH;
          const x = L + i * slot + (slot - barW) / 2;
          const y = T + plotH - h;
          const r = Math.min(4, h / 2);
          return (
            <g key={`${d.label}-${i}`}>
              <title>{`${d.label}: ${d.value}${unit}`}</title>
              <rect x={L + i * slot} y={T} width={slot} height={plotH} fill="transparent" />
              {h > 0 && <path d={`M${x},${y + h}V${y + r}Q${x},${y} ${x + r},${y}H${x + barW - r}Q${x + barW},${y} ${x + barW},${y + r}V${y + h}Z`} fill={SERIES_TEAL} />}
              <text x={x + barW / 2} y={y - 5} textAnchor="middle" fontSize="10" fontWeight="600" fill="#1f2937">{d.value}</text>
              <text x={x + barW / 2} y={H - 9} textAnchor="middle" fontSize="10" fill="#6b7280">{d.label}</text>
            </g>
          );
        })}
      </svg>
    </ChartFrame>
  );
};

export default BarChart;
