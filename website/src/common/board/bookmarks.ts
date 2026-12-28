import { MONTHS_WITH_MISSING_DATA } from '../months-data-info';
import { monthNameToNumMap } from '../months-map';
import { calendarMonths } from './periods';
import { getCityCodes, getRoutePair, type RoutePair } from './route-pairs';
import { getPageParams, getTab } from './urls';

const monthPattern = /^\d{4}(0[1-9]|1[0-2])$/;

function getBookmarkPeriod(
  params: URLSearchParams,
  first: string,
  last: string,
) {
  const years = params.get('year');
  if (years === 'All') return 'all';
  if (years) {
    const selected = Array.from(
      new Set(years.split(',').filter((y) => /^\d{4}$/.test(y))),
    ).sort();
    if (!selected.length) return;
    const start = selected[0];
    const end = selected[selected.length - 1];
    // A range would silently include years omitted from a saved selection.
    if (+end - +start + 1 !== selected.length) return selected.join(',');
    return (
      (start === first.slice(0, 4) ? first : start + '01') +
      '-' +
      (end === last.slice(0, 4) ? last : end + '12')
    );
  }
  if (params.has('startMonth') || params.has('endMonth')) {
    const start = params.get('startMonth') || first;
    const end = params.get('endMonth') || last;
    if (monthPattern.test(start) && monthPattern.test(end) && start <= end)
      return start + '-' + end;
  }
}

// Translate old Playground, route and preview links on first load. Preserve
// unrelated query parameters when replacing the URL in browser history.
export function getBookmarkParams(
  path: string,
  query: URLSearchParams,
  pairs: RoutePair[],
  recordedMonths: string[],
) {
  const params = getPageParams(path, query);
  const tab = getTab(path);
  const first = recordedMonths[0];
  const last = recordedMonths[recordedMonths.length - 1];
  const cabin = params.get('flightClass');
  if (!params.has('cabin') && cabin && /^[YWJ,]+$/.test(cabin))
    params.set('cabin', cabin.replaceAll(',', ''));
  params.delete('flightClass');
  if (params.get('region') === 'All') params.delete('region');

  if (tab === '/') {
    const period = getBookmarkPeriod(params, first, last);
    if (!params.has('period') && period) params.set('period', period);
    for (const key of ['startMonth', 'endMonth', 'year']) params.delete(key);

    const months = params
      .get('month')
      ?.split(',')
      .map((name) => monthNameToNumMap[name])
      .filter((month) => calendarMonths.includes(month));
    if (!params.has('months') && months?.length)
      params.set('months', months.join(','));
    params.delete('month');

    const term = params.get('searchTerm')?.trim().toUpperCase();
    if (term && !params.has('country') && !params.has('route')) {
      const place = pairs.find(
        ({ from, to }) =>
          from.code === 'SIN' &&
          (to.name.toUpperCase() === term ||
            getCityCodes(to.code).includes(term)),
      );
      const country = pairs.find(({ to }) => to.country.toUpperCase() === term);
      const route = place ?? getRoutePair(pairs, term);
      if (route) params.set('route', route.code);
      else if (country) params.set('country', country.to.country);
      if (route || country) params.delete('searchTerm');
    }
  }

  if (tab === '/month') {
    const month = params.get('month');
    if (
      month &&
      (!monthPattern.test(month) ||
        month < MONTHS_WITH_MISSING_DATA[0] ||
        month > last)
    )
      params.delete('month');
  }

  if (params.has('route')) {
    const pair = getRoutePair(pairs, params.get('route') ?? '');
    if (pair) params.set('route', pair.code);
    else params.delete('route');
  }
  return params;
}
