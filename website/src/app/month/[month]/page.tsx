import { getCalendarMonths } from '@/common/board/periods';
import { getPageTitle } from '@/common/board/urls';
import { MONTHS_WITH_MISSING_DATA } from '@/common/months-data-info';
import { MonthlyRedemptions } from '@/components/board/monthly-redemptions';
import archive from '@/static/archive.generated.json';
import type { Metadata } from 'next';
import '../monthly.css';

export const dynamicParams = false;

export function generateStaticParams() {
  const months = Object.keys(archive.months);
  const start = MONTHS_WITH_MISSING_DATA[0];
  const end = months[months.length - 1];
  return getCalendarMonths(start, end).map((month) => ({ month }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ month: string }>;
}): Promise<Metadata> {
  const { month } = await params;
  return {
    title: getPageTitle('/month', undefined, month),
    alternates: { canonical: '/month/' + month },
  };
}

export default function MonthPage() {
  return <MonthlyRedemptions />;
}
