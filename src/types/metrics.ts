export interface WeeklyDataPoint {
  weekLabel: string;
  count: number;
  startDate: Date;
  endDate: Date;
}

export interface CurrentWeekSummaryResult {
  completedCount: number;
  lateCount: number;
  hoursLogged: number;
  sentence: string;
}

export interface BadgeItem {
  id: string;
  name: string;
  description: string;
  howToEarn: string;
  earned: boolean;
  earnedAt?: string;
  iconName: 'Send' | 'Zap' | 'ShieldCheck';
}

