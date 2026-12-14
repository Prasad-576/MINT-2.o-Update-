import React from 'react';
import { Award, Zap, Send, ShieldCheck, CheckCircle2, Lock } from 'lucide-react';
import { BadgeItem } from '../../../types/metrics';

interface ProfileBadgesCardProps {
  badges: BadgeItem[];
}

export const ProfileBadgesCard: React.FC<ProfileBadgesCardProps> = ({ badges }) => {
  const getBadgeIcon = (iconName: string, earned: boolean) => {
    const size = 18;
    const colorClass = earned ? 'text-teal-primary' : 'text-gray-400';
    switch (iconName) {
      case 'Send':
        return <Send size={size} className={colorClass} />;
      case 'Zap':
        return <Zap size={size} className={colorClass} />;
      case 'ShieldCheck':
        return <ShieldCheck size={size} className={colorClass} />;
      default:
        return <Award size={size} className={colorClass} />;
    }
  };

  const earnedCount = badges.filter((b) => b.earned).length;

  return (
    <div className="bg-white rounded-xl border border-gray-200/80 p-5 shadow-xs">
      <div className="flex items-center justify-between pb-3 mb-4 border-b border-gray-100">
        <div className="flex items-center gap-2">
          <Award size={18} className="text-teal-primary" />
          <h3 className="text-sm font-bold text-gray-900">Achievements & Badges</h3>
        </div>
        <span className="text-xs font-semibold px-2 py-0.5 rounded-full bg-teal-50 text-teal-800 border border-teal-200">
          {earnedCount} of {badges.length} Unlocked
        </span>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        {badges.map((b) => (
          <div
            key={b.id}
            className={`p-3 rounded-lg border transition flex flex-col justify-between ${
              b.earned
                ? 'bg-teal-50/30 border-teal-200 text-teal-950'
                : 'bg-gray-50/60 border-gray-200/80 text-gray-500 opacity-75'
            }`}
          >
            <div>
              <div className="flex items-center justify-between mb-2">
                <div
                  className={`w-8 h-8 rounded-lg flex items-center justify-center ${
                    b.earned ? 'bg-teal-primary/10' : 'bg-gray-200/60'
                  }`}
                >
                  {getBadgeIcon(b.iconName, b.earned)}
                </div>

                {b.earned ? (
                  <span className="inline-flex items-center gap-1 text-[11px] font-bold text-teal-700 bg-white px-2 py-0.5 rounded-full border border-teal-200 shadow-2xs">
                    <CheckCircle2 size={11} /> Unlocked
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1 text-[11px] font-medium text-gray-500 bg-white px-2 py-0.5 rounded-full border border-gray-200">
                    <Lock size={11} /> Locked
                  </span>
                )}
              </div>

              <h4 className="text-xs font-bold text-gray-900">{b.name}</h4>
              <p className="text-[11px] text-gray-500 mt-1 leading-snug">{b.description}</p>
            </div>

            <p className="text-[10px] text-gray-400 mt-3 pt-2 border-t border-gray-200/40">
              Criteria: {b.howToEarn}
            </p>
          </div>
        ))}
      </div>
    </div>
  );
};
