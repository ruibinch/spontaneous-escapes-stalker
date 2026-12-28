import { BoardPreview } from '@/components/board/preview';
import { SearchParamsContextProvider } from '@/contexts/search-params-context';
import type { Metadata } from 'next';
import './board.css';
import './explore.css';

export const metadata: Metadata = {
  title: 'Explore | Spontaneous Escapes Analysis Tool',
  robots: { index: false, follow: false },
};

export default function Preview() {
  return (
    <SearchParamsContextProvider>
      <BoardPreview />
    </SearchParamsContextProvider>
  );
}
