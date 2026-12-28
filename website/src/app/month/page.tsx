import { getPageTitle } from '@/common/board/urls';
import { MonthlyRedemptions } from '@/components/board/monthly-redemptions';
import type { Metadata } from 'next';
import './monthly.css';

export const metadata: Metadata = {
  alternates: { canonical: '/month' },
  title: getPageTitle('/month'),
};

export default function MonthPage() {
  return <MonthlyRedemptions />;
}
