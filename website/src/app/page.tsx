import { getPageTitle } from '@/common/board/urls';
import { Explore } from '@/components/board/explore';
import type { Metadata } from 'next';

export const metadata: Metadata = {
  alternates: { canonical: '/' },
  title: getPageTitle('/'),
};

export default function ExplorePage() {
  return <Explore />;
}
