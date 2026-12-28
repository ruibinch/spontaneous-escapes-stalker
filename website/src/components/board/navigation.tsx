'use client';

import { getSharedParams, type BoardFilters } from '@/common/board/filters';
import { useSearchParams } from '@/hooks/use-search-params';
import { usePathname } from 'next/navigation';
import {
  createContext,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from 'react';

const tabs = {
  '/v3': 'Explore',
  '/v3/month': 'Monthly redemptions',
  '/v3/insights': 'Insights',
};

type Tab = keyof typeof tabs;

interface Navigation {
  latestMonth: string;
  queries: Partial<Record<Tab, string>>;
  lastTab: Tab;
  reset: () => void;
}

const NavigationContext = createContext<Navigation | null>(null);

function isTab(path: string): path is Tab {
  return Object.hasOwn(tabs, path);
}

function savedParams(tab: Tab, queries: Navigation['queries']) {
  if (queries[tab] !== undefined || tab === '/v3/insights') {
    return new URLSearchParams(queries[tab]);
  }

  // On a first visit from a supporting page, carry over the other tab's
  // destination and cabin filters without its month, period or sort order.
  const other = tab === '/v3' ? '/v3/month' : '/v3';
  const params = new URLSearchParams(queries[other]);
  const shared = new URLSearchParams();
  for (const key of ['route', 'country', 'region', 'cabin', 'flightClass']) {
    const value = params.get(key);
    if (value) shared.set(key, value);
  }
  return shared;
}

// Visiting Insights, Changelog or Feedback should not discard an open route
// or travel month. Only the three analysis tabs have filters to remember.
export function BoardNavigation({
  children,
  latestMonth,
}: {
  children: ReactNode;
  latestMonth: string;
}) {
  const path = usePathname();
  const { searchParams } = useSearchParams();
  const [queries, setQueries] = useState<Navigation['queries']>({});
  const [lastTab, setLastTab] = useState<Tab>('/v3');

  useEffect(() => {
    if (!isTab(path)) return;
    const query = window.location.search;
    setLastTab(path);
    setQueries((saved) =>
      saved[path] === query ? saved : { ...saved, [path]: query },
    );
  }, [path, searchParams]);

  return (
    <NavigationContext.Provider
      value={{ latestMonth, queries, lastTab, reset: () => setQueries({}) }}
    >
      {children}
    </NavigationContext.Provider>
  );
}

export function useBoardLinks(filters: BoardFilters) {
  const path = usePathname();
  const { latestMonth, queries, lastTab, reset } =
    useContext(NavigationContext)!;

  function href(tab: Tab) {
    if (tab === '/v3' && path === tab) return tab;
    let params: URLSearchParams;
    if (!isTab(path)) params = savedParams(tab, queries);
    else if (tab === '/v3/insights' || path === '/v3/insights') {
      params = new URLSearchParams(queries[tab]);
    } else {
      params = getSharedParams(filters);
    }
    if (filters.includeSilkAir) params.set('silk', '1');
    else params.delete('silk');
    return tab + (params.size ? '?' + params : '');
  }

  return {
    href,
    current: (tab: Tab) => (path === tab ? ('page' as const) : undefined),
    back: { href: href(lastTab), label: tabs[lastTab] },
    latestMonth,
    reset,
  };
}
