import { Gauge } from 'lucide-react';
import { WorkloadLevel } from '@utils/workload';

const styles: Record<WorkloadLevel, string> = {
  Light: 'bg-green-100 text-green-700',
  Balanced: 'bg-indigo-100 text-indigo-700',
  Heavy: 'bg-amber-100 text-amber-800',
  Overloaded: 'bg-red-100 text-red-700',
};

/** Workload level with text and icon, so colour never carries the meaning alone. */
const WorkloadChip = ({ level, score }: { level: WorkloadLevel; score?: number }) => (
  <span
    className={`inline-flex items-center gap-1 px-1.5 py-0.5 rounded-md text-[10px] font-bold whitespace-nowrap ${styles[level]}`}
    title={score !== undefined ? `Workload score ${score}` : undefined}
  >
    <Gauge size={10} aria-hidden="true" />
    {level}
  </span>
);

export default WorkloadChip;
