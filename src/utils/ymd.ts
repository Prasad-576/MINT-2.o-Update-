/** Local calendar-day helpers (YYYY-MM-DD), so dates never shift across time zones. */
export const toYmd = (date: Date): string =>
  `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;

export const parseYmd = (ymd: string): Date => {
  const [y, m, d] = ymd.split('-').map(Number);
  return new Date(y, m - 1, d, 12, 0, 0);
};

export const addDays = (ymd: string, days: number): string => {
  const d = parseYmd(ymd);
  d.setDate(d.getDate() + days);
  return toYmd(d);
};

export const isWeekend = (ymd: string): boolean => {
  const day = parseYmd(ymd).getDay();
  return day === 0 || day === 6;
};

/** Monday of the week containing `date`. */
export const weekStartOf = (date: Date): string => {
  const d = new Date(date.getFullYear(), date.getMonth(), date.getDate(), 12);
  const day = d.getDay();
  d.setDate(d.getDate() - (day === 0 ? 6 : day - 1));
  return toYmd(d);
};

/** Every day from `from` to `to` inclusive. */
export const daysBetween = (from: string, to: string): string[] => {
  const out: string[] = [];
  for (let d = from; d <= to; d = addDays(d, 1)) out.push(d);
  return out;
};

export const formatYmd = (ymd: string, opts: Intl.DateTimeFormatOptions = { day: 'numeric', month: 'short' }): string =>
  new Intl.DateTimeFormat(undefined, opts).format(parseYmd(ymd));
