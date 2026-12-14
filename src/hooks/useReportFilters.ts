import { useMemo } from 'react';
import { useSearchParams } from 'react-router-dom';
import { useAuth } from './useAuth';
import { presetRange, scopeEmployees, DateRange } from '@services/reportService';
import { customRangeSchema } from '@services/reportSchemas';

export type RangePreset = 'week' | 'month' | '30d' | 'custom';
const PRESETS: RangePreset[] = ['week', 'month', '30d', 'custom'];

/**
 * Report filters kept in the URL: ?range=week|month|30d|custom&from=&to=&emp=id,id
 * An invalid custom range in the URL falls back to this month.
 */
export const useReportFilters = () => {
  const [params, setParams] = useSearchParams();
  const { user } = useAuth();

  const raw = params.get('range') as RangePreset | null;
  const preset: RangePreset = raw && PRESETS.includes(raw) ? raw : 'month';
  const requested = useMemo(() => (params.get('emp') ?? '').split(',').filter(Boolean), [params]);

  const range: DateRange = useMemo(() => {
    if (preset === 'custom') {
      const parsed = customRangeSchema.safeParse({ from: params.get('from') ?? '', to: params.get('to') ?? '' });
      if (parsed.success) return parsed.data;
    }
    return presetRange(preset === 'custom' ? 'month' : preset);
  }, [preset, params]);

  // Service-level scoping: only direct reports can ever be reported on.
  const employeeIds = useMemo(() => scopeEmployees(user, requested), [user, requested]);
  const selected = useMemo(() => requested.filter((id) => employeeIds.includes(id)), [requested, employeeIds]);

  const update = (patch: Record<string, string | null>) => {
    const next = new URLSearchParams(params);
    Object.entries(patch).forEach(([k, v]) => (v ? next.set(k, v) : next.delete(k)));
    setParams(next, { replace: true });
  };

  return {
    preset,
    range,
    /** Ids actually reported on (whole team when none selected). */
    employeeIds,
    /** Ids the user picked (empty = whole team). */
    selected,
    setPreset: (p: Exclude<RangePreset, 'custom'>) => update({ range: p, from: null, to: null }),
    setCustom: (from: string, to: string) => update({ range: 'custom', from, to }),
    setSelected: (ids: string[]) => update({ emp: ids.length ? ids.join(',') : null }),
  };
};
