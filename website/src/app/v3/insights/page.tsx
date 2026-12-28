import { NetworkInsights } from '@/components/board/network-insights';
import type { Metadata } from 'next';
import './insights.css';

export const metadata: Metadata = {
  title: 'Insights | Spontaneous Escapes Analysis Tool',
};

export default function InsightsPage() {
  return <NetworkInsights />;
}
