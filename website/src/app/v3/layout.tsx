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

export default function BoardLayout({ children }: { children: ReactNode }) {
  return (
    <SearchParamsContextProvider>
      <BoardNavigation months={Object.keys(archive.months)}>
        <FeedbackDraftProvider>{children}</FeedbackDraftProvider>
      </BoardNavigation>
    </SearchParamsContextProvider>
  );
}
