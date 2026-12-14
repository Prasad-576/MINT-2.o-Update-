import { z } from 'zod';

const ymd = z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Choose a date.').refine((v) => !Number.isNaN(new Date(`${v}T00:00:00`).getTime()), 'Enter a valid date.');

export const MAX_RANGE_DAYS = 366;

export const customRangeSchema = z
  .object({ from: ymd, to: ymd })
  .refine((v) => v.from <= v.to, { path: ['to'], message: 'The end date must be on or after the start date.' })
  .refine((v) => (new Date(`${v.to}T00:00:00`).getTime() - new Date(`${v.from}T00:00:00`).getTime()) / 864e5 < MAX_RANGE_DAYS, {
    path: ['to'],
    message: `Choose a range of at most ${MAX_RANGE_DAYS} days.`,
  });
export type CustomRangeValues = z.infer<typeof customRangeSchema>;
