import { FeedbackDraftProvider } from '@/components/board/feedback-draft';
import { BoardNavigation } from '@/components/board/navigation';
import { SearchParamsContextProvider } from '@/contexts/search-params-context';
import archive from '@/static/archive.generated.json';
import type { Metadata } from 'next';
import type { ReactNode } from 'react';
import './board.css';
import './explore.css';

export const metadata: Metadata = {
  robots: { index: false, follow: false },
};

const months = Object.keys(archive.months);

export default function BoardLayout({ children }: { children: ReactNode }) {
  return (
    <SearchParamsContextProvider>
      <BoardNavigation latestMonth={months[months.length - 1]}>
        <FeedbackDraftProvider>{children}</FeedbackDraftProvider>
      </BoardNavigation>
    </SearchParamsContextProvider>
  );
}
