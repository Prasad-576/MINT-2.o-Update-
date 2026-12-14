import Card from '../Common/Card';
import { BadgeItem } from '../../utils/metrics';
import {
  Flame,
  Send,
  Zap,
  ShieldCheck,
  Lock,
  CheckCircle2,
  Award,
} from 'lucide-react';

export interface StreakAndBadgesProps {
  streak: number;
  badges: BadgeItem[];
}

export const StreakAndBadges = ({ streak, badges }: StreakAndBadgesProps) => {
  const getBadgeIcon = (iconName: BadgeItem['iconName'], earned: boolean) => {
    const className = earned ? 'text-teal-primary' : 'text-gray-400';
    switch (iconName) {
      case 'Send':
        return <Send size={18} className={className} />;
      case 'Zap':
        return <Zap size={18} className={className} />;
      case 'ShieldCheck':
        return <ShieldCheck size={18} className={className} />;
      default:
        return <Award size={18} className={className} />;
    }
  };

  const earnedCount = badges.filter((b) => b.earned).length;

  return (
    <div className="space-y-4 mb-8">
      {/* Header and Streak highlight */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
        <div>
          <h2 className="text-lg font-bold text-gray-900">Streak &amp; Badges</h2>
          <p className="text-xs text-gray-500">Deliverable milestones and punctuality streak</p>
        </div>

        {/* On-Time Streak Banner */}
        <div className="flex items-center gap-2 px-3.5 py-1.5 rounded-xl bg-orange-50 border border-orange-200 text-orange-800 w-fit">
          <Flame size={18} className="text-orange-500 animate-bounce" />
          <span className="text-xs font-bold">
            {streak > 0 ? `${streak} on-time in a row` : 'Start your streak today'}
          </span>
          <span className="text-[10px] text-orange-600 font-medium">({streak} streak)</span>
        </div>
      </div>

      {/* Badges Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {badges.map((badge) => {
          return (
            <Card
              key={badge.id}
              className={`!p-4 border transition-all ${
                badge.earned
                  ? 'bg-white border-teal-200/90 shadow-2xs'
                  : 'bg-gray-50/70 border-gray-200/60 opacity-60'
              }`}
            >
              <div className="flex items-start justify-between mb-3">
                <div
                  className={`w-9 h-9 rounded-xl flex items-center justify-center ${
                    badge.earned
                      ? 'bg-teal-primary/10 border border-teal-primary/20'
                      : 'bg-gray-200/70'
                  }`}
                >
                  {getBadgeIcon(badge.iconName, badge.earned)}
                </div>

                {badge.earned ? (
                  <span className="inline-flex items-center gap-1 text-[10px] font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-full border border-emerald-200">
                    <CheckCircle2 size={11} /> Earned
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1 text-[10px] font-semibold text-gray-500 bg-gray-100 px-2 py-0.5 rounded-full border border-gray-200">
                    <Lock size={10} /> Locked
                  </span>
                )}
              </div>

              <h4 className="text-xs font-bold text-gray-900 mb-1">{badge.name}</h4>
              <p className="text-[11px] text-gray-500 leading-relaxed mb-2">
                {badge.description}
              </p>

              {!badge.earned && (
                <div className="pt-2 border-t border-gray-200/60 text-[10px] text-gray-500">
                  <span className="font-semibold text-gray-700">How to earn: </span>
                  {badge.howToEarn}
                </div>
              )}
            </Card>
          );
        })}
      </div>

      <p className="text-[11px] text-gray-400 pl-1">
        Earned {earnedCount} of {badges.length} badges. Badges are persisted to your employee record.
      </p>
    </div>
  );
};

export default StreakAndBadges;

