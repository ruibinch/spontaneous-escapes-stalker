import { getPageTitle } from '@/common/board/urls';
import { NetworkInsights } from '@/components/board/network-insights';
import type { Metadata } from 'next';
import './insights.css';

export const metadata: Metadata = {
  alternates: { canonical: '/insights' },
  title: getPageTitle('/insights'),
};

export default function InsightsPage() {
  return <NetworkInsights />;
}
