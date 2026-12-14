/**
 * Workload score = active + 2 x overdue + 0.5 x in review (see utils/workload.ts).
 * Upper bounds (inclusive) for each level; anything above HEAVY_MAX is Overloaded.
 */
export const WORKLOAD_LIGHT_MAX = 2;
export const WORKLOAD_BALANCED_MAX = 4;
export const WORKLOAD_HEAVY_MAX = 6;
