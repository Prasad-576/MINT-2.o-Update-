import { WeekPerformance } from '@utils/performance';

/** Hand-built SVG charts. Each is one series, so the title names it and no legend is needed. */
const W = 480;
const H = 180;
const PAD = { top: 22, right: 12, bottom: 26, left: 30 };
const plotW = W - PAD.left - PAD.right;
const plotH = H - PAD.top - PAD.bottom;
const GRID = 'stroke-gray-200';
const AXIS_TEXT = 'fill-gray-500 text-[10px]';

const Gridlines = ({ max, suffix = '' }: { max: number; suffix?: string }) => (
  <g aria-hidden="true">
    {[0, 0.5, 1].map((f) => {
      const y = PAD.top + plotH - f * plotH;
      return (
        <g key={f}>
          <line x1={PAD.left} x2={W - PAD.right} y1={y} y2={y} className={GRID} strokeWidth={1} />
          <text x={PAD.left - 6} y={y + 3} textAnchor="end" className={AXIS_TEXT}>{Math.round(max * f)}{suffix}</text>
        </g>
      );
    })}
  </g>
);

export const CompletedBars = ({ data }: { data: WeekPerformance[] }) => {
  const max = Math.max(4, ...data.map((d) => d.completed));
  const slot = plotW / data.length;
  const barW = Math.min(28, slot - 8);
  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="w-full h-auto" role="img" aria-label={`Tasks completed per week: ${data.map((d) => `${d.label} ${d.completed}`).join(', ')}`}>
      <Gridlines max={max} />
      {data.map((d, i) => {
        const h = (d.completed / max) * plotH;
        const x = PAD.left + i * slot + (slot - barW) / 2;
        const y = PAD.top + plotH - h;
        const r = Math.min(4, h / 2);
        return (
          <g key={d.label}>
            <title>{`Week of ${d.label}: ${d.completed} completed`}</title>
            {/* Invisible full-height hit target so small bars still get the tooltip. */}
            <rect x={PAD.left + i * slot} y={PAD.top} width={slot} height={plotH} fill="transparent" />
            {h > 0 && (
              <path
                d={`M${x},${y + h} V${y + r} Q${x},${y} ${x + r},${y} H${x + barW - r} Q${x + barW},${y} ${x + barW},${y + r} V${y + h} Z`}
                className="fill-teal-primary"
              />
            )}
            <text x={x + barW / 2} y={y - 5} textAnchor="middle" className="fill-gray-800 text-[10px] font-semibold">{d.completed}</text>
            <text x={x + barW / 2} y={H - 8} textAnchor="middle" className={AXIS_TEXT}>{d.label}</text>
          </g>
        );
      })}
    </svg>
  );
};

export const OnTimeLine = ({ data }: { data: WeekPerformance[] }) => {
  const slot = plotW / data.length;
  const px = (i: number) => PAD.left + i * slot + slot / 2;
  const py = (v: number) => PAD.top + plotH - (v / 100) * plotH;
  // Weeks with no completions break the line instead of pretending to be 0%.
  const segments: string[] = [];
  let current = '';
  data.forEach((d, i) => {
    if (d.onTimePct === null) { if (current) segments.push(current); current = ''; return; }
    current += `${current ? 'L' : 'M'}${px(i)},${py(d.onTimePct)} `;
  });
  if (current) segments.push(current);

  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="w-full h-auto" role="img" aria-label={`On-time percentage per week: ${data.map((d) => `${d.label} ${d.onTimePct === null ? 'no completions' : `${d.onTimePct}%`}`).join(', ')}`}>
      <Gridlines max={100} suffix="%" />
      {segments.map((d) => <path key={d} d={d} fill="none" strokeWidth={2} strokeLinejoin="round" className="stroke-indigo-600" />)}
      {data.map((d, i) => (
        <g key={d.label}>
          <title>{`Week of ${d.label}: ${d.onTimePct === null ? 'no completions' : `${d.onTimePct}% on time`}`}</title>
          <rect x={PAD.left + i * slot} y={PAD.top} width={slot} height={plotH} fill="transparent" />
          {d.onTimePct !== null ? (
            <>
              <circle cx={px(i)} cy={py(d.onTimePct)} r={4} strokeWidth={2} className="fill-indigo-600 stroke-white" />
              <text x={px(i)} y={py(d.onTimePct) - 8} textAnchor="middle" className="fill-gray-800 text-[10px] font-semibold">{d.onTimePct}%</text>
            </>
          ) : (
            <text x={px(i)} y={PAD.top + plotH - 4} textAnchor="middle" className="fill-gray-400 text-[10px]">—</text>
          )}
          <text x={px(i)} y={H - 8} textAnchor="middle" className={AXIS_TEXT}>{d.label}</text>
        </g>
      ))}
    </svg>
  );
};

export const PerformanceTable = ({ data }: { data: WeekPerformance[] }) => (
  <table className="w-full text-[12px]">
    <caption className="sr-only">Weekly performance</caption>
    <thead className="bg-gray-50 border-y border-gray-100">
      <tr>
        <th scope="col" className="px-3 py-2 text-left font-bold text-gray-500">Week of</th>
        <th scope="col" className="px-3 py-2 text-right font-bold text-gray-500">Completed</th>
        <th scope="col" className="px-3 py-2 text-right font-bold text-gray-500">On time</th>
      </tr>
    </thead>
    <tbody className="divide-y divide-gray-100">
      {data.map((d) => (
        <tr key={d.label}>
          <td className="px-3 py-1.5 text-gray-700">{d.label}</td>
          <td className="px-3 py-1.5 text-right text-gray-900 font-semibold">{d.completed}</td>
          <td className="px-3 py-1.5 text-right text-gray-900">{d.onTimePct === null ? '—' : `${d.onTimePct}%`}</td>
        </tr>
      ))}
    </tbody>
  </table>
);
