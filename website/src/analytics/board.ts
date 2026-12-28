import type { Direction } from '@/common/board/route-pairs';
import { monthNumToNameMap } from '@/common/months-map';
import type { FlightClass } from '@/index';
import { trackEvent } from './index';

// Retain the existing reports for single selections and group multi-selects
// in the same order as the controls, regardless of the order of clicks.
export function trackCabins(
  cabins: FlightClass[],
  source: 'filter' | 'comparison',
) {
  trackEvent(['flightClassFilter'], {
    selectedFlightClassOption: cabins.join(',') || 'All',
    source,
  });
}

export function trackMonths(months: string[], direction?: Direction) {
  trackEvent(['monthFilter'], {
    selectedMonths: months.map((m) => monthNumToNameMap[m]).join(',') || 'All',
    source: direction ? 'heatmap' : 'filter',
    ...(direction && { direction }),
  });
}

export type HistorySource = 'monthly' | 'calendar' | 'paper';

export function trackDetails(
  source: HistorySource | 'route',
  route: string,
  month: string,
  data?: Record<string, string | number | boolean>,
) {
  trackEvent(['redemptionDetails'], { source, route, month, ...data });
}

export function trackHistory(
  source:
    | HistorySource
    | 'table'
    | 'chart'
    | 'rising'
    | 'falling'
    | 'frequent'
    | 'oneWay',
  route: string,
  month?: string,
) {
  trackEvent(['routeHistory'], { source, route, ...(month && { month }) });
}
