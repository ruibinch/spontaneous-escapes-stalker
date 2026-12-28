import { trackEvent } from '@/analytics';
import { getBookmarkParams } from '@/common/board/bookmarks';
import {
  defaultFilters,
  getExploreHref,
  getFilters,
  type BoardFilters,
} from '@/common/board/filters';
import { getMonthWindows, getPeriodMonths } from '@/common/board/periods';
import { getRoutePairs } from '@/common/board/route-pairs';
import {
  getPageHref,
  getPageTitle,
  getTab,
  siteUrl,
} from '@/common/board/urls';
import { decodeRoutes } from '@/common/redemption-archive';
import { useSearchParams } from '@/hooks/use-search-params';
import archive from '@/static/archive.generated.json';
import { usePathname } from 'next/navigation';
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
  const path = usePathname();
  const { searchParams: query } = useSearchParams();
  const includeSilkAir = query.get('silk') === '1';
  const pairs = useMemo(
    () => getRoutePairs(routes, includeSilkAir),
    [includeSilkAir],
  );
  const searchParams = useMemo(
    () => getBookmarkParams(path, query, pairs, recordedMonths),
    [path, query, pairs],
  );
  const filters = getFilters(searchParams, pairs, regions);
  const pair = pairs.find((p) => p.code === filters.route);

  useEffect(() => {
    const tab = getTab(path);
    const url = new URL(window.location.href);
    // The search params listener runs after the static page has hydrated.
    if (
      !tab ||
      path !== url.pathname ||
      query.toString() !== url.searchParams.toString()
    )
      return;
    const href = getPageHref(tab, searchParams);
    if (href !== path + url.search) {
      window.history.replaceState(null, '', href + url.hash);
    }
    // Route and month changes use native history, so Next keeps the metadata
    // from the previous page until the next server navigation.
    const title = getPageTitle(tab, pair, searchParams.get('month'));
    if (document.title !== title) document.title = title;
    const canonical = document.querySelector<HTMLLinkElement>(
      'link[rel="canonical"]',
    );
    if (canonical && canonical.href !== siteUrl + window.location.pathname)
      canonical.href = siteUrl + window.location.pathname;
  }, [pair, path, query, searchParams]);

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
    const url = getExploreHref(next);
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
    showFullHistory: (
      source: 'summary' | 'empty',
      changes: Partial<BoardFilters> = {},
    ) => {
      trackEvent(['fullHistory'], {
        source,
        period: filters.period,
        cabins: filters.cabins.join(',') || 'All',
        ...(pair && { route: pair.code }),
      });
      update({ ...changes, period: 'all', months: [] }, 'push');
    },
    reset: (source: 'filters' | 'empty') => {
      const next = {
        ...defaultFilters,
        includeSilkAir: filters.includeSilkAir,
      };
      if (getExploreHref(filters) !== getExploreHref(next))
        trackEvent(['resetFilters'], { source });
      update(next);
    },
  };
}

export type Board = ReturnType<typeof useBoard>;
