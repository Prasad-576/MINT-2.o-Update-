import React from 'react';
import { CalendarCheck, HeartPulse, Award, Sparkles } from 'lucide-react';
import { LeaveBalance, LeaveType } from '../../../types/leave';

interface LeaveBalancesCardProps {
  balances: LeaveBalance;
}

interface BalanceConfig {
  type: LeaveType;
  title: string;
  description: string;
  icon: React.ReactNode;
  iconBg: string;
  totalEntitlement: number;
}

const balanceConfigs: BalanceConfig[] = [
  {
    type: 'Casual',
    title: 'Casual Leave (CL)',
    description: 'For personal matters and short planned breaks',
    icon: <CalendarCheck size={20} className="text-teal-primary" />,
    iconBg: 'bg-teal-primary/10',
    totalEntitlement: 12,
  },
  {
    type: 'Sick',
    title: 'Sick Leave (SL)',
    description: 'For medical care, recovery, and wellness',
    icon: <HeartPulse size={20} className="text-rose-600" />,
    iconBg: 'bg-rose-50',
    totalEntitlement: 8,
  },
  {
    type: 'Earned',
    title: 'Earned Leave (EL)',
    description: 'Accrued annual vacation and privilege leave',
    icon: <Award size={20} className="text-amber-600" />,
    iconBg: 'bg-amber-50',
    totalEntitlement: 15,
  },
];

export const LeaveBalancesCard: React.FC<LeaveBalancesCardProps> = ({ balances }) => {
  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <h2 className="text-sm font-bold text-gray-900 uppercase tracking-wider">
          Leave Quotas & Balances
        </h2>
        <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-[11px] font-semibold bg-teal-50 border border-teal-200 text-teal-800">
          <Sparkles size={12} className="text-teal-primary" />
          Sample Data: Demo Allocation
        </span>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {balanceConfigs.map((cfg) => {
          const available = balances[cfg.type] ?? 0;
          const used = Math.max(0, cfg.totalEntitlement - available);
          const percentRemaining = Math.min(100, Math.max(0, (available / cfg.totalEntitlement) * 100));

          return (
            <div
              key={cfg.type}
              className="bg-white rounded-xl border border-gray-200/80 p-5 shadow-xs flex flex-col justify-between"
            >
              <div>
                <div className="flex items-center justify-between mb-3">
                  <div className="flex items-center gap-2.5">
                    <div className={`w-9 h-9 rounded-lg ${cfg.iconBg} flex items-center justify-center shrink-0`}>
                      {cfg.icon}
                    </div>
                    <div>
                      <h3 className="text-sm font-bold text-gray-900">{cfg.title}</h3>
                      <p className="text-[11px] text-gray-400">{cfg.description}</p>
                    </div>
                  </div>
                </div>

                <div className="flex items-baseline gap-2 mb-3">
                  <span className="text-3xl font-extrabold text-gray-900">{available}</span>
                  <span className="text-xs text-gray-500">
                    days available / {cfg.totalEntitlement} total
                  </span>
                </div>
              </div>

              <div>
                {/* Progress bar */}
                <div className="w-full bg-gray-100 h-2 rounded-full overflow-hidden mb-2">
                  <div
                    className="bg-teal-primary h-full rounded-full transition-all duration-300"
                    style={{ width: `${percentRemaining}%` }}
                  />
                </div>
                <div className="flex justify-between text-[11px] text-gray-500">
                  <span>Used: {used} days</span>
                  <span>{Math.round(percentRemaining)}% left</span>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
