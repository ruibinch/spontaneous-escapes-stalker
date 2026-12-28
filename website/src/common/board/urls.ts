import { monthLabel } from './periods';
import type { RoutePair } from './route-pairs';

export const siteUrl = 'https://www.kfseanalysis.com';

export const tabs = {
  '/': 'Explore',
  '/month': 'Monthly redemptions',
  '/insights': 'Insights',
};

export type Tab = keyof typeof tabs;

export function getPageTitle(
  tab: Tab,
  pair?: Pick<RoutePair, 'from' | 'to'>,
  month?: string | null,
) {
  if (tab === '/' && pair)
    return (
      pair.from.name +
      ' and ' +
      pair.to.name +
      ' | Spontaneous Escapes route history'
    );
  if (tab === '/month' && month)
    return monthLabel(month, true) + ' | Spontaneous Escapes redemptions';
  return tabs[tab] + ' | Spontaneous Escapes Analysis Tool';
}

export function getTab(path: string): Tab | undefined {
  if (path.startsWith('/route/')) return '/';
  if (path.startsWith('/month/')) return '/month';
  if (Object.hasOwn(tabs, path)) return path as Tab;
}

// Keep route and month in the filter state even when they live in the path.
// This also accepts the query-only URLs shared during the preview.
export function getPageParams(path: string, query: URLSearchParams) {
  const params = new URLSearchParams(query);
  if (path.startsWith('/route/')) {
    params.set('route', path.slice('/route/'.length).toUpperCase());
  }
  if (path.startsWith('/month/')) {
    params.set('month', path.slice('/month/'.length));
  }
  return params;
}

export function getPageHref(tab: Tab, query: URLSearchParams) {
  const params = new URLSearchParams(query);
  const route = params.get('route');
  const month = params.get('month');
  let path: string = tab;
  if (tab === '/' && route && /^[A-Z]{6}$/.test(route)) {
    path = '/route/' + route;
    params.delete('route');
  }
  if (tab === '/month' && month && /^\d{4}(0[1-9]|1[0-2])$/.test(month)) {
    path = '/month/' + month;
    params.delete('month');
  }
  return path + (params.size ? '?' + params : '');
}
