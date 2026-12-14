import { Workload } from '@utils/workload';
import { WORKLOAD_HEAVY_MAX } from '@constants/workload';

const barColor: Record<Workload['level'], string> = {
  Light: 'bg-green-500',
  Balanced: 'bg-indigo-500',
  Heavy: 'bg-amber-500',
  Overloaded: 'bg-red-500',
};

/** Workload bar with the level and score as text. Full width = just past the Heavy limit. */
const WorkloadBar = ({ workload }: { workload: Workload }) => {
  const pct = Math.min(100, Math.round((workload.score / (WORKLOAD_HEAVY_MAX + 2)) * 100));
  return (
    <div>
      <div className="flex justify-between text-[10px] font-semibold text-gray-500 mb-1">
        <span>Workload: <span className="text-gray-800">{workload.level}</span></span>
        <span>score {workload.score}</span>
      </div>
      <div
        role="meter"
        aria-label="Workload"
        aria-valuemin={0}
        aria-valuemax={WORKLOAD_HEAVY_MAX + 2}
        aria-valuenow={workload.score}
        aria-valuetext={`${workload.level}, score ${workload.score}`}
        className="h-1.5 w-full rounded-full bg-gray-100 overflow-hidden"
      >
        <div className={`h-full rounded-full ${barColor[workload.level]}`} style={{ width: `${pct}%` }} />
      </div>
    </div>
  );
};

export default WorkloadBar;
