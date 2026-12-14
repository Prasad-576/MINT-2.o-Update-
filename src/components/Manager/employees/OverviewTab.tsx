import { CheckCircle2, Circle } from 'lucide-react';
import Badge from '@components/Common/Badge';
import WorkloadBar from '../WorkloadBar';
import { EmployeeDetailData } from '@hooks/useEmployeeDetail';
import { calculateBadges } from '@utils/metrics';
import { formatDate, relativeDue, isOverdue } from '@utils/date';
import { isActiveTask } from '@utils/workload';
import { submissionStatusColor } from '@utils/reviewStatus';

const Section = ({ title, children }: { title: string; children: React.ReactNode }) => (
  <section className="rounded-xl border border-gray-100 p-4">
    <h3 className="text-[13px] font-bold text-gray-900 mb-3">{title}</h3>
    {children}
  </section>
);
const Empty = ({ text }: { text: string }) => <p className="text-[12px] text-gray-500 py-2">{text}</p>;

const OverviewTab = ({ data }: { data: EmployeeDetailData }) => {
  const { stats, tasks, submissions, employee } = data;
  const nextDeadlines = tasks.filter(isActiveTask).sort((a, b) => a.dueAt.localeCompare(b.dueAt)).slice(0, 5);
  const latest = [...submissions].sort((a, b) => b.submittedAt.localeCompare(a.submittedAt)).slice(0, 5);
  const badges = calculateBadges(tasks, submissions, employee.id);
  const title = (taskId: string) => tasks.find((t) => t.id === taskId)?.title ?? 'Task';

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
      <Section title="Workload breakdown">
        <dl className="grid grid-cols-4 gap-2 mb-3 text-center">
          {[
            ['Active', stats.workload.active],
            ['Overdue', stats.workload.overdue],
            ['In review', stats.workload.inReview],
            ['Score', stats.workload.score],
          ].map(([label, v]) => (
            <div key={label} className="bg-gray-50 rounded-lg p-2">
              <dd className="text-[15px] font-bold text-gray-900">{v}</dd>
              <dt className="text-[10px] font-semibold text-gray-500 uppercase">{label}</dt>
            </div>
          ))}
        </dl>
        <WorkloadBar workload={stats.workload} />
        <p className="text-[11px] text-gray-500 mt-2">Score = active + 2 × overdue + 0.5 × in review.</p>
      </Section>

      <Section title="Next deadlines">
        {nextDeadlines.length === 0 ? <Empty text="No open tasks." /> : (
          <ul className="space-y-2">
            {nextDeadlines.map((t) => {
              const late = isOverdue(t.dueAt, t.status);
              return (
                <li key={t.id} className="flex justify-between gap-2 text-[12px]">
                  <span className="font-semibold text-gray-800 truncate">{t.title}</span>
                  <span className={`shrink-0 ${late ? 'text-red-600 font-semibold' : 'text-gray-500'}`}>{late ? 'Overdue · ' : ''}{formatDate(t.dueAt)} ({relativeDue(t.dueAt)})</span>
                </li>
              );
            })}
          </ul>
        )}
      </Section>

      <Section title="Latest submissions">
        {latest.length === 0 ? <Empty text="No submissions yet." /> : (
          <ul className="space-y-2">
            {latest.map((s) => (
              <li key={s.id} className="flex items-center justify-between gap-2 text-[12px]">
                <span className="truncate text-gray-800"><strong>{title(s.taskId)}</strong> · {formatDate(s.submittedAt)}</span>
                <Badge color={submissionStatusColor(s.status)}>{s.status}</Badge>
              </li>
            ))}
          </ul>
        )}
      </Section>

      <Section title="Badges">
        <ul className="space-y-2">
          {badges.map((b) => (
            <li key={b.id} className="flex items-start gap-2 text-[12px]">
              {b.earned ? <CheckCircle2 size={15} className="text-green-600 shrink-0 mt-0.5" aria-hidden="true" /> : <Circle size={15} className="text-gray-300 shrink-0 mt-0.5" aria-hidden="true" />}
              <span>
                <strong className={b.earned ? 'text-gray-900' : 'text-gray-500'}>{b.name}</strong>
                <span className="text-gray-500"> · {b.earned ? 'Earned' : 'Not yet'}</span>
                <span className="block text-[11px] text-gray-500">{b.earned ? b.description : b.howToEarn}</span>
              </span>
            </li>
          ))}
        </ul>
      </Section>
    </div>
  );
};

export default OverviewTab;
