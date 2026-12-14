import { Link } from 'react-router-dom';
import { Gauge } from 'lucide-react';
import WorkloadChip from '@components/Manager/WorkloadChip';
import { TeamMemberStats } from '@hooks/useTeamStats';

/** One stacked bar per person: on-time active, overdue and in-review tasks, always with text labels. */
const TeamWorkloadCompact = ({ members }: { members: TeamMemberStats[] }) => {
  const max = Math.max(1, ...members.map((m) => m.stats.workload.active + m.stats.workload.inReview));
  return (
    <section aria-labelledby="workload-heading" className="bg-white rounded-xl border border-gray-200/80 p-5 shadow-xs mb-8">
      <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
        <div className="flex items-center gap-2">
          <Gauge size={17} className="text-teal-primary" aria-hidden="true" />
          <h2 id="workload-heading" className="text-base font-bold text-gray-900">Team workload</h2>
        </div>
        <div className="flex items-center gap-3 text-[11px] text-gray-500" aria-hidden="true">
          <span className="flex items-center gap-1"><span className="w-2.5 h-2.5 rounded-sm bg-indigo-500" /> Active</span>
          <span className="flex items-center gap-1"><span className="w-2.5 h-2.5 rounded-sm bg-red-500" /> Overdue</span>
          <span className="flex items-center gap-1"><span className="w-2.5 h-2.5 rounded-sm bg-amber-400" /> In review</span>
        </div>
      </div>
      {members.length === 0 ? (
        <p className="text-[12px] text-gray-500">No direct reports yet.</p>
      ) : (
        <ul className="space-y-2.5">
          {members.map(({ employee, stats }) => {
            const w = stats.workload;
            const onTime = Math.max(0, w.active - w.overdue);
            const pct = (n: number) => `${(n / max) * 100}%`;
            const summary = `${w.active} active, ${w.overdue} overdue, ${w.inReview} in review`;
            return (
              <li key={employee.id} className="grid grid-cols-[minmax(7rem,10rem)_1fr] sm:grid-cols-[10rem_1fr_auto] items-center gap-x-3 gap-y-1">
                <Link to={`/manager/employees/${employee.id}`} className="text-[12px] font-semibold text-gray-800 truncate hover:text-teal-primary focus:outline-none focus-visible:ring-2 focus-visible:ring-teal-primary rounded">
                  {employee.name}
                </Link>
                <div className="flex h-3 w-full rounded-full bg-gray-100 overflow-hidden" role="img" aria-label={`${employee.name}: ${summary}, ${w.level}`}>
                  <div className="h-full bg-indigo-500" style={{ width: pct(onTime) }} />
                  <div className="h-full bg-red-500" style={{ width: pct(w.overdue) }} />
                  <div className="h-full bg-amber-400" style={{ width: pct(w.inReview) }} />
                </div>
                <div className="col-span-2 sm:col-span-1 flex items-center gap-2 justify-end">
                  <span className="text-[11px] text-gray-500 whitespace-nowrap">{summary}</span>
                  <WorkloadChip level={w.level} score={w.score} />
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
};

export default TeamWorkloadCompact;
