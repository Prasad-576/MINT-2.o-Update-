import { Task } from '../types/task';
import { Submission } from '../types/submission';
import { weeklyCompletedCounts, completedInRange, isOnTime, averageReviewTurnaroundHours } from './metrics';

export interface WeekPerformance {
  label: string;
  completed: number;
  /** null when nothing was completed that week. */
  onTimePct: number | null;
}

/** Completed-per-week and on-time % for the last `weeks` weeks (oldest first). */
export const weeklyPerformance = (tasks: Task[], submissions: Submission[], weeks = 8): WeekPerformance[] =>
  weeklyCompletedCounts(tasks, submissions, weeks).map((w) => {
    const done = completedInRange(tasks, submissions, w.startDate, w.endDate);
    const onTime = done.filter((t) => isOnTime(t, submissions)).length;
    return {
      label: new Intl.DateTimeFormat(undefined, { month: 'short', day: 'numeric' }).format(w.startDate),
      completed: done.length,
      onTimePct: done.length ? Math.round((onTime / done.length) * 100) : null,
    };
  });

export interface ReviewQuality {
  averageRating: number | null;
  ratedCount: number;
  /** Hours from submission to review; null when nothing has been reviewed. */
  averageTurnaroundHours: number | null;
  /** Share of submissions that needed at least one round of changes; null with no submissions. */
  reworkRatePct: number | null;
  submissionCount: number;
}

export const reviewQuality = (submissions: Submission[]): ReviewQuality => {
  const rated = submissions.filter((s) => s.rating !== undefined);
  const reviewed = submissions.filter((s) => s.reviewedAt);
  const reworked = submissions.filter((s) => s.previousVersions.length > 0 || s.status === 'Changes Requested');
  return {
    averageRating: rated.length ? Math.round((rated.reduce((n, s) => n + (s.rating ?? 0), 0) / rated.length) * 10) / 10 : null,
    ratedCount: rated.length,
    averageTurnaroundHours: reviewed.length ? averageReviewTurnaroundHours(submissions) : null,
    reworkRatePct: submissions.length ? Math.round((reworked.length / submissions.length) * 100) : null,
    submissionCount: submissions.length,
  };
};
