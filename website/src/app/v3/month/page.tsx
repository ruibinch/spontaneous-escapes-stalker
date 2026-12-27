import { MonthlyRedemptions } from '@/components/board/monthly-redemptions';
import type { Metadata } from 'next';
import './monthly.css';

export const metadata: Metadata = {
  title: 'Monthly redemptions | Spontaneous Escapes Analysis Tool',
};

export default function MonthPage() {
  return <MonthlyRedemptions />;
}
