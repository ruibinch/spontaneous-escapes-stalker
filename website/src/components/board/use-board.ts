import {
  defaultFilters,
  getFilterQuery,
  getFilters,
  type BoardFilters,
} from '@/common/board/filters';
import { getMonthWindows, getPeriodMonths } from '@/common/board/periods';
import { getRoutePairs } from '@/common/board/route-pairs';
import { decodeRoutes } from '@/common/redemption-archive';
import { useSearchParams } from '@/hooks/use-search-params';
import archive from '@/static/archive.generated.json';
import { useEffect, useMemo } from 'react';

const routes = decodeRoutes(archive);
export const recordedMonths = Object.keys(archive.months);
export const latestMonth = recordedMonths[recordedMonths.length - 1];
const firstYear = +recordedMonths[0].slice(0, 4);
const latestYear = +latestMonth.slice(0, 4);
export const calendarYears = Array.from(
  { length: latestYear - firstYear + 1 },
  (_, i) => String(firstYear + i),
);
export const regions = Array.from(new Set(routes.map((r) => r.region))).sort();

export type UpdateFilters = (changes: Partial<BoardFilters>) => void;

export function useArchive() {
  const { searchParams } = useSearchParams();
  const includeSilkAir = searchParams.get('silk') === '1';
  const pairs = useMemo(
    () => getRoutePairs(routes, includeSilkAir),
    [includeSilkAir],
  );
  const filters = getFilters(searchParams, pairs, regions);
  const pair = pairs.find((p) => p.code === filters.route);

  useEffect(() => {
    if (filters.route && searchParams.get('route') !== filters.route) {
      const url = new URL(window.location.href);
      url.searchParams.set('route', filters.route);
      window.history.replaceState(null, '', url);
    }
  }, [filters.route, searchParams]);

  return { pairs, pair, filters, searchParams };
}

export function useBoard() {
  const { pairs, pair, filters } = useArchive();
  const period = getPeriodMonths(recordedMonths, filters.period);
  const months = period.filter(
    (m) => !filters.months.length || filters.months.includes(m.slice(4)),
  );
  const windows = getMonthWindows(months);
  const index = windows[filters.window] ? filters.window : 0;

  const update = (
    changes: Partial<BoardFilters>,
    history: 'push' | 'replace' = 'replace',
  ) => {
    const next = { ...filters, ...changes };
    if (changes.period || changes.months) next.window = 0;
    const url = window.location.pathname + getFilterQuery(next);
    const placeChanged =
      next.route !== filters.route || next.country !== filters.country;
    if (placeChanged || history === 'push') {
      window.history.pushState(null, '', url);
      if (placeChanged) window.scrollTo(0, 0);
    } else {
      window.history.replaceState(null, '', url);
    }
  };

  return {
    pairs,
    pair,
    filters,
    period,
    months,
    windows,
    index,
    update,
    showFullHistory: (changes: Partial<BoardFilters> = {}) =>
      update({ ...changes, period: 'all', months: [] }, 'push'),
    reset: () =>
      update({ ...defaultFilters, includeSilkAir: filters.includeSilkAir }),
  };
}

export type Board = ReturnType<typeof useBoard>;
