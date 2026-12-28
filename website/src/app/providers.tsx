'use client';

import { ThemeProvider } from 'next-themes';
import type { ReactNode } from 'react';
import { FeedbackDraftProvider } from '@/components/board/feedback-draft';
import { BoardNavigation } from '@/components/board/navigation';
import { SearchParamsContextProvider } from '@/contexts/search-params-context';

export function Providers({
  children,
  latestMonth,
}: {
  children: ReactNode;
  latestMonth: string;
}) {
  return (
    <ThemeProvider defaultTheme="light" attribute="class" enableSystem>
      <SearchParamsContextProvider>
        <BoardNavigation latestMonth={latestMonth}>
          <FeedbackDraftProvider>{children}</FeedbackDraftProvider>
        </BoardNavigation>
      </SearchParamsContextProvider>
    </ThemeProvider>
  );
}
