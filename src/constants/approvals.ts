/** Warn when approving leave would leave more than this share of the team away on any day. */
export const LEAVE_TEAM_AWAY_RATIO = 0.3;
/** Minimum characters when flagging a timesheet. */
export const TIMESHEET_FLAG_MIN_LENGTH = 10;
/**
 * Fallback balance when an employee has none stored. Must match the default the
 * DECIDE_LEAVE_REQUEST reducer applies, so "balance after" equals what gets saved.
 */
export const DEFAULT_LEAVE_BALANCE = { Casual: 12, Sick: 8, Earned: 15 } as const;
