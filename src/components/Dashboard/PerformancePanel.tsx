import Card from '../Common/Card';
import {
  CheckCircle2,
  Calendar,
  Clock,
  UserCheck,
  Sparkles,
} from 'lucide-react';

export interface PerformancePanelProps {
  onTimePct: number;
  completedThisMonth: number;
  reviewTurnaroundHours: number;
  attendancePct: number;
  weeklySummarySentence: string;
}

export const PerformancePanel = ({
  onTimePct,
  completedThisMonth,
  reviewTurnaroundHours,
  attendancePct,
  weeklySummarySentence,
}: PerformancePanelProps) => {
  const metrics = [
    {
      label: 'On-Time Rate',
      value: `${onTimePct}%`,
      subtext: 'Goal: >90%',
      icon: CheckCircle2,
      color: 'text-teal-primary',
      bg: 'bg-teal-primary/10',
    },
    {
      label: 'Completed This Month',
      value: String(completedThisMonth),
      subtext: 'Approved deliverables',
      icon: Calendar,
      color: 'text-indigo-600',
      bg: 'bg-indigo-50',
    },
    {
      label: 'Avg Review Turnaround',
      value: `${reviewTurnaroundHours}h`,
      subtext: 'Manager review time',
      icon: Clock,
      color: 'text-amber-600',
      bg: 'bg-amber-50',
    },
    {
      label: 'Attendance Rate',
      value: `${attendancePct}%`,
      subtext: 'Monthly record',
      icon: UserCheck,
      color: 'text-emerald-600',
      bg: 'bg-emerald-50',
    },
  ];

  return (
    <div className="space-y-4 mb-8">
      <div className="flex items-center justify-between">
        <h2 className="text-lg font-bold text-gray-900">Performance &amp; Insights</h2>
        <span className="text-xs font-semibold text-gray-400">Live store metrics</span>
      </div>

      {/* 4 Metric Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {metrics.map((m, idx) => {
          const Icon = m.icon;
          return (
            <Card key={idx} hoverEffect className="!p-4 border-gray-200/80 bg-white shadow-2xs">
              <div className={`w-7 h-7 rounded-lg flex items-center justify-center mb-2.5 ${m.bg}`}>
                <Icon size={16} className={m.color} />
              </div>
              <h3 className="text-xl font-bold text-gray-900 tracking-tight leading-tight mb-0.5">
                {m.value}
              </h3>
              <p className="text-[12px] font-semibold text-gray-700">{m.label}</p>
              <p className="text-[10px] text-gray-400 mt-0.5">{m.subtext}</p>
            </Card>
          );
        })}
      </div>

      {/* Weekly Summary Card */}
      <Card className="!p-4 bg-teal-50/50 border border-teal-200/60 shadow-2xs">
        <div className="flex items-center gap-2 mb-1 text-teal-primary">
          <Sparkles size={15} />
          <h4 className="text-xs font-bold uppercase tracking-wide">Weekly Summary</h4>
        </div>
        <p className="text-xs font-semibold text-teal-950 leading-relaxed">
          {weeklySummarySentence}
        </p>
      </Card>
    </div>
  );
};

export default PerformancePanel;

