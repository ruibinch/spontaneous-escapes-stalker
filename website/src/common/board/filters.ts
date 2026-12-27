import { calendarMonths } from './periods';
import { cabins, getRoutePair, type RoutePair } from './route-pairs';
import type { RedemptionFilters } from './redemption-stats';

export const sortOptions = {
  both: 'Most in both directions',
  from: 'Most from SIN',
  to: 'Most to SIN',
  az: 'Destination A to Z',
};

export interface BoardFilters extends RedemptionFilters {
  route: string;
  country: string;
  regions: string[];
  period: string;
  months: string[];
  window: number;
  both: boolean;
  includeSilkAir: boolean;
  sort: keyof typeof sortOptions;
}

export const defaultFilters: BoardFilters = {
  route: '',
  country: '',
  regions: [],
  cabins: [],
  period: 'post-covid',
  months: [],
  window: 0,
  both: false,
  hideBlocked: false,
  includeSilkAir: false,
  sort: 'both',
};

export const periodOptions = {
  '12': 'Last 12 months',
  '24': 'Last 24 months',
  'post-covid': 'Post-COVID',
  all: 'Full archive',
};

export function getFilters(
  params: URLSearchParams,
  pairs: RoutePair[],
  regions: string[],
): BoardFilters {
  const route = getRoutePair(pairs, params.get('route') ?? '')?.code ?? '';
  const country = params.get('country') ?? '';
  const cabin = params.get('cabin') ?? params.get('flightClass') ?? '';
  const period = params.get('period') ?? '';
  const months = params.get('months')?.split(',') ?? [];
  const selectedRegions = params.get('region')?.split(',') ?? [];
  const window = Number(params.get('window'));
  const sort = params.get('sort') ?? '';
  const custom = /^\d{4}(0[1-9]|1[0-2])-\d{4}(0[1-9]|1[0-2])$/.test(period);
  return {
    route,
    country:
      !route && pairs.some((p) => p.to.country === country) ? country : '',
    regions: regions.filter((region) => selectedRegions.includes(region)),
    cabins: /^[YWJ,]+$/.test(cabin)
      ? cabins.filter((c) => cabin.includes(c))
      : [],
    period:
      Object.keys(periodOptions).includes(period) || custom
        ? period
        : defaultFilters.period,
    months: calendarMonths.filter((m) => months.includes(m)),
    window: Number.isSafeInteger(window) && window > 0 ? window : 0,
    both: params.get('both') === '1',
    hideBlocked: params.get('exclude') === '80',
    includeSilkAir: params.get('silk') === '1',
    sort: Object.keys(sortOptions).includes(sort)
      ? (sort as BoardFilters['sort'])
      : defaultFilters.sort,
  };
}

export function getSharedParams(filters: BoardFilters) {
  const params = new URLSearchParams();
  if (filters.route) params.set('route', filters.route);
  if (filters.country) params.set('country', filters.country);
  if (filters.regions.length) params.set('region', filters.regions.join(','));
  if (filters.cabins.length) params.set('cabin', filters.cabins.join(''));
  if (filters.includeSilkAir) params.set('silk', '1');
  return params;
}

export function getFilterQuery(filters: BoardFilters) {
  const params = getSharedParams(filters);
  if (filters.period !== defaultFilters.period)
    params.set('period', filters.period);
  if (filters.months.length) params.set('months', filters.months.join(','));
  if (filters.window) params.set('window', String(filters.window));
  if (filters.both) params.set('both', '1');
  if (filters.hideBlocked) params.set('exclude', '80');
  if (filters.sort !== defaultFilters.sort) params.set('sort', filters.sort);
  const query = params.toString();
  return query ? '?' + query : '';
}
