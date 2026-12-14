import { Task } from '../types/task';
import { Submission } from '../types/submission';
import { AttendanceRecord } from '../types/attendance';
import { isOverdue } from './date';
import { WeeklyDataPoint, CurrentWeekSummaryResult, BadgeItem } from '../types/metrics';

export type { WeeklyDataPoint, CurrentWeekSummaryResult, BadgeItem };

export const getFinalApprovalDate = (
  task: Task,
  submissions: Submission[]
): Date | null => {
  if (task.status !== 'Completed' && task.status !== 'Approved') return null;

  const sub = submissions.find((s) => s.taskId === task.id);
  if (sub) {
    const approvalEvent = [...(sub.history || [])]
      .reverse()
      .find((h) => h.action.toLowerCase().includes('approved'));

    if (approvalEvent?.at) {
      const d = new Date(approvalEvent.at);
      if (!isNaN(d.getTime())) return d;
    }

    if (sub.reviewedAt && sub.status === 'Approved') {
      const d = new Date(sub.reviewedAt);
      if (!isNaN(d.getTime())) return d;
    }

    if (sub.submittedAt) {
      const d = new Date(sub.submittedAt);
      if (!isNaN(d.getTime())) return d;
    }
  }

  const fallback = new Date(task.dueAt || task.assignedAt);
  return isNaN(fallback.getTime()) ? null : fallback;
};

export const isOnTime = (task: Task, submissions: Submission[]): boolean => {
  if (task.status !== 'Completed' && task.status !== 'Approved') return false;

  const approvalDate = getFinalApprovalDate(task, submissions);
  if (!approvalDate) return false;

  const dueDate = new Date(task.dueAt);
  if (isNaN(dueDate.getTime())) return false;

  return approvalDate.getTime() <= dueDate.getTime();
};

export const onTimePercentage = (
  tasks: Task[],
  submissions: Submission[]
): number => {
  const completed = tasks.filter(
    (t) => t.status === 'Completed' || t.status === 'Approved'
  );

  if (completed.length === 0) return 100;

  const onTimeCount = completed.filter((t) => isOnTime(t, submissions)).length;
  return Math.round((onTimeCount / completed.length) * 100);
};

export const completedInRange = (
  tasks: Task[],
  submissions: Submission[],
  startDate: Date,
  endDate: Date
): Task[] => {
  const startMs = startDate.getTime();
  const endMs = endDate.getTime();

  return tasks.filter((t) => {
    if (t.status !== 'Completed' && t.status !== 'Approved') return false;
    const approvalDate = getFinalApprovalDate(t, submissions);
    if (!approvalDate) return false;
    const approvalMs = approvalDate.getTime();
    return approvalMs >= startMs && approvalMs <= endMs;
  });
};

export const averageReviewTurnaroundHours = (submissions: Submission[]): number => {
  const reviewed = submissions.filter((s) => s.submittedAt && s.reviewedAt);
  if (reviewed.length === 0) return 0;

  const totalHours = reviewed.reduce((sum, s) => {
    const start = new Date(s.submittedAt).getTime();
    const end = new Date(s.reviewedAt!).getTime();
    const diffHours = (end - start) / (1000 * 60 * 60);
    return sum + Math.max(0, diffHours);
  }, 0);

  const avg = totalHours / reviewed.length;
  return Math.round(avg * 10) / 10;
};

export const weeklyCompletedCounts = (
  tasks: Task[],
  submissions: Submission[],
  weeks = 8
): WeeklyDataPoint[] => {
  const points: WeeklyDataPoint[] = [];
  const now = new Date();

  const day = now.getDay();
  const diffToMonday = now.getDate() - day + (day === 0 ? -6 : 1);
  const currentMonday = new Date(now);
  currentMonday.setDate(diffToMonday);
  currentMonday.setHours(0, 0, 0, 0);

  for (let i = weeks - 1; i >= 0; i--) {
    const start = new Date(currentMonday);
    start.setDate(currentMonday.getDate() - i * 7);

    const end = new Date(start);
    end.setDate(start.getDate() + 6);
    end.setHours(23, 59, 59, 999);

    const completed = completedInRange(tasks, submissions, start, end);
    const month = start.toLocaleDateString('en-US', { month: 'short' });
    const dateNum = start.getDate();

    points.push({
      weekLabel: `${month} ${dateNum}`,
      count: completed.length,
      startDate: start,
      endDate: end,
    });
  }

  return points;
};

export const onTimeStreak = (
  tasks: Task[],
  submissions: Submission[]
): number => {
  const completed = tasks.filter(
    (t) => t.status === 'Completed' || t.status === 'Approved'
  );

  completed.sort((a, b) => {
    const dateA = getFinalApprovalDate(a, submissions)?.getTime() || 0;
    const dateB = getFinalApprovalDate(b, submissions)?.getTime() || 0;
    return dateB - dateA;
  });

  let streak = 0;
  for (const t of completed) {
    if (isOnTime(t, submissions)) {
      streak += 1;
    } else {
      break;
    }
  }

  return streak;
};

export const currentWeekSummary = (
  tasks: Task[],
  submissions: Submission[]
): CurrentWeekSummaryResult => {
  const now = new Date();
  const day = now.getDay();
  const diffToMonday = now.getDate() - day + (day === 0 ? -6 : 1);
  const monday = new Date(now);
  monday.setDate(diffToMonday);
  monday.setHours(0, 0, 0, 0);

  const sunday = new Date(monday);
  sunday.setDate(monday.getDate() + 6);
  sunday.setHours(23, 59, 59, 999);

  const weekCompleted = completedInRange(tasks, submissions, monday, sunday);
  const lateCount = weekCompleted.filter((t) => !isOnTime(t, submissions)).length;

  const mondayMs = monday.getTime();
  const totalMinutes = tasks.reduce((sum, t) => {
    const taskMin = (t.timeEntries || []).reduce((tSum, entry) => {
      const entryTime = new Date(entry.startedAt).getTime();
      return entryTime >= mondayMs ? tSum + (entry.minutes || 0) : tSum;
    }, 0);
    return sum + taskMin;
  }, 0);

  const hoursLogged = Math.round((totalMinutes / 60) * 10) / 10;
  const completedCount = weekCompleted.length;
  const taskWord = completedCount === 1 ? 'task' : 'tasks';
  const lateWord = lateCount === 1 ? 'was' : 'were';
  const hourWord = hoursLogged === 1 ? 'hour' : 'hours';
  const sentence = `You completed ${completedCount} ${taskWord}, ${lateCount} ${lateWord} late, ${hoursLogged} ${hourWord} logged.`;

  return { completedCount, lateCount, hoursLogged, sentence };
};

export const calculateRealAttendancePercentage = (
  records: AttendanceRecord[],
  employeeId: string
): number => {
  const emp = records.filter((r) => r.employeeId === employeeId && r.status !== 'Holiday');
  if (emp.length === 0) return 100;
  const attended = emp.filter((r) => r.status !== 'Absent').length;
  return Math.round((attended / emp.length) * 100);
};

export const calculateBadges = (
  tasks: Task[],
  submissions: Submission[],
  employeeId: string
): BadgeItem[] => {
  const streak = onTimeStreak(tasks, submissions);
  const hasSubmission = submissions.some((s) => s.employeeId === employeeId);
  const hasZeroOverdue = tasks.filter((t) => isOverdue(t.dueAt, t.status)).length === 0;

  return [
    {
      id: 'first-submission',
      name: 'First Submission',
      description: 'Submitted your first task deliverable for manager review',
      howToEarn: 'Submit your first task deliverable for review.',
      earned: hasSubmission,
      iconName: 'Send',
    },
    {
      id: 'five-on-time',
      name: 'Five On Time In A Row',
      description: 'Maintained a streak of 5 consecutive on-time deliverable approvals',
      howToEarn: 'Complete 5 tasks on time in a row without a late delivery.',
      earned: streak >= 5,
      iconName: 'Zap',
    },
    {
      id: 'zero-overdue-week',
      name: 'Zero Overdue Week',
      description: 'No overdue tasks across the entire active workboard',
      howToEarn: 'Maintain zero overdue tasks across your assignments.',
      earned: hasZeroOverdue && tasks.length > 0,
      iconName: 'ShieldCheck',
    },
  ];
};
