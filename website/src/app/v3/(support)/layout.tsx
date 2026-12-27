'use client';

import { defaultFilters } from '@/common/board/filters';
import { BoardHeader } from '@/components/board/header';
import { useBoardLinks } from '@/components/board/navigation';
import { ChevronLeftIcon } from '@/components/icons/chevron-left';
import { useSearchParams } from '@/hooks/use-search-params';
import Link from 'next/link';
import type { ReactNode } from 'react';
import './support.css';

export default function SupportLayout({ children }: { children: ReactNode }) {
  const { searchParams } = useSearchParams();
  const filters = {
    ...defaultFilters,
    includeSilkAir: searchParams.get('silk') === '1',
  };
  const { back, reset } = useBoardLinks(filters);

  return (
    <div className="board">
      <BoardHeader
        filters={filters}
        update={({ includeSilkAir }) => {
          reset();
          window.history.replaceState(
            null,
            '',
            window.location.pathname + (includeSilkAir ? '?silk=1' : ''),
          );
        }}
      />
      <main className="support-page">
        <Link className="text-link page-back" href={back.href} prefetch={false}>
          <ChevronLeftIcon width={16} />
          Back to {back.label}
        </Link>
        {children}
      </main>
    </div>
  );
}
