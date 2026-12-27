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

const Queries = createContext<Record<string, string>>({});

// Insights has its own filters. Keep each tab's last URL in the v3 layout
// so visiting Insights doesn't discard an open route or travel month.
export function BoardNavigation({ children }: { children: ReactNode }) {
  const path = usePathname();
  const { searchParams } = useSearchParams();
  const [queries, setQueries] = useState<Record<string, string>>({});
  useEffect(() => {
    const query = window.location.search;
    setQueries((saved) =>
      saved[path] === query ? saved : { ...saved, [path]: query },
    );
  }, [path, searchParams]);

  return <Queries.Provider value={queries}>{children}</Queries.Provider>;
}

export function useBoardLinks(filters: BoardFilters) {
  const path = usePathname();
  const queries = useContext(Queries);

  function href(tab: string) {
    if (tab === '/v3' && path === tab) return tab;
    const independent = tab === '/v3/insights' || path === '/v3/insights';
    const params = independent
      ? new URLSearchParams(queries[tab])
      : getSharedParams(filters);
    if (filters.includeSilkAir) params.set('silk', '1');
    else params.delete('silk');
    return tab + (params.size ? '?' + params : '');
  }

  return {
    href,
    current: (tab: string) => (path === tab ? ('page' as const) : undefined),
  };
}
