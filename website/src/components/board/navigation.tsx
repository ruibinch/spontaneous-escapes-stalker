'use client';

import { getSharedParams, type BoardFilters } from '@/common/board/filters';
import {
  getPageHref,
  getPageParams,
  getTab,
  tabs,
  type Tab,
} from '@/common/board/urls';
import { useSearchParams } from '@/hooks/use-search-params';
import { usePathname } from 'next/navigation';
import {
  createContext,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from 'react';

interface Navigation {
  latestMonth: string;
  queries: Partial<Record<Tab, string>>;
  lastTab: Tab;
  reset: () => void;
}

const NavigationContext = createContext<Navigation | null>(null);

function savedParams(tab: Tab, queries: Navigation['queries']) {
  if (queries[tab] !== undefined || tab === '/insights') {
    return new URLSearchParams(queries[tab]);
  }

  // On a first visit from a supporting page, carry over the other tab's
  // destination and cabin filters without its month, period or sort order.
  const other = tab === '/' ? '/month' : '/';
  const params = new URLSearchParams(queries[other]);
  const shared = new URLSearchParams();
  for (const key of ['route', 'country', 'region', 'cabin', 'searchTerm']) {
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
  const [lastTab, setLastTab] = useState<Tab>('/');

  useEffect(() => {
    const tab = getTab(path);
    if (!tab) return;
    const query = getPageParams(
      path,
      new URLSearchParams(window.location.search),
    ).toString();
    setLastTab(tab);
    setQueries((saved) =>
      saved[tab] === query ? saved : { ...saved, [tab]: query },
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
  const currentTab = getTab(usePathname());
  const { latestMonth, queries, lastTab, reset } =
    useContext(NavigationContext)!;

  function href(tab: Tab) {
    if (tab === '/' && currentTab === tab) return tab;
    let params: URLSearchParams;
    if (!currentTab) params = savedParams(tab, queries);
    else if (tab === '/insights' || currentTab === '/insights') {
      params = new URLSearchParams(queries[tab]);
    } else {
      params = getSharedParams(filters);
    }
    if (filters.includeSilkAir) params.set('silk', '1');
    else params.delete('silk');
    return getPageHref(tab, params);
  }

  return {
    href,
    current: (tab: Tab) => (currentTab === tab ? ('page' as const) : undefined),
    back: { href: href(lastTab), label: tabs[lastTab] },
    latestMonth,
    reset,
  };
}
