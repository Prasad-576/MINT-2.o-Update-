import { useState } from 'react';
import { BarChart3, Table2 } from 'lucide-react';
import { EmployeeDetailData } from '@hooks/useEmployeeDetail';
import { weeklyPerformance, reviewQuality } from '@utils/performance';
import { CompletedBars, OnTimeLine, PerformanceTable } from './PerformanceCharts';

const Tile = ({ label, value, hint }: { label: string; value: string; hint: string }) => (
  <div className="rounded-xl border border-gray-100 p-3">
    <p className="text-[11px] font-semibold text-gray-500 uppercase tracking-wide">{label}</p>
    <p className="text-xl font-bold text-gray-900 mt-0.5">{value}</p>
    <p className="text-[11px] text-gray-500">{hint}</p>
  </div>
);

const PerformanceTab = ({ data }: { data: EmployeeDetailData }) => {
  const [asTable, setAsTable] = useState(false);
  const weeks = weeklyPerformance(data.tasks, data.submissions);
  const q = reviewQuality(data.submissions);
  const hasWeeklyData = weeks.some((w) => w.completed > 0);

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
        <Tile label="On time" value={data.stats.onTimePct === null ? '—' : `${data.stats.onTimePct}%`} hint="of all completed tasks" />
        <Tile label="Average rating" value={q.averageRating === null ? '—' : `${q.averageRating} / 5`} hint={q.ratedCount ? `from ${q.ratedCount} rated submissions` : 'No rated submissions yet'} />
        <Tile label="Review turnaround" value={q.averageTurnaroundHours === null ? '—' : `${q.averageTurnaroundHours} h`} hint="average time from submit to review" />
        <Tile label="Rework rate" value={q.reworkRatePct === null ? '—' : `${q.reworkRatePct}%`} hint={q.submissionCount ? `of ${q.submissionCount} submissions needed changes` : 'No submissions yet'} />
      </div>

      <section className="rounded-xl border border-gray-100 p-4">
        <div className="flex items-center justify-between mb-2">
          <h3 className="text-[13px] font-bold text-gray-900">Last 8 weeks</h3>
          <button
            type="button"
            onClick={() => setAsTable((v) => !v)}
            aria-pressed={asTable}
            className="inline-flex items-center gap-1 text-[12px] font-semibold text-teal-primary px-2 py-1 rounded-lg hover:bg-teal-primary/5 focus:outline-none focus-visible:ring-2 focus-visible:ring-teal-primary"
          >
            {asTable ? <BarChart3 size={13} aria-hidden="true" /> : <Table2 size={13} aria-hidden="true" />}
            {asTable ? 'Show charts' : 'Show data table'}
          </button>
        </div>
        {!hasWeeklyData ? (
          <p className="text-[12px] text-gray-500 py-8 text-center">No tasks completed in the last 8 weeks.</p>
        ) : asTable ? (
          <PerformanceTable data={weeks} />
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <figure>
              <figcaption className="text-[12px] font-semibold text-gray-700 mb-1">Tasks completed per week</figcaption>
              <CompletedBars data={weeks} />
            </figure>
            <figure>
              <figcaption className="text-[12px] font-semibold text-gray-700 mb-1">On-time % per week <span className="font-normal text-gray-500">(— = nothing completed)</span></figcaption>
              <OnTimeLine data={weeks} />
            </figure>
          </div>
        )}
      </section>
    </div>
  );
};

export default PerformanceTab;
