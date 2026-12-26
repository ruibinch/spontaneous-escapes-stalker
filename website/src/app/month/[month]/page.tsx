import { getMonthsList } from '@/common/get-data-time-range';
import { MONTHS_WITH_MISSING_DATA } from '@/common/months-data-info';
import { yyyymmToDate } from '@/common/yyyymm-to-date';
import { ByMonthContent } from '@/components/by-month/content';
import { MissingMonthData } from '@/components/by-month/missing-month-data';
import { SearchParamsContextProvider } from '@/contexts/search-params-context';
import monthSummaryAnalysisList from '@/static/month-summary-analysis.json';
import { eachMonthOfInterval, format } from 'date-fns';

type ByMonthParams = Promise<{ month: string }>;

export const dynamicParams = false;

export function generateStaticParams() {
  // Include the historical gaps so bookmarks still explain missing data.
  const months = getMonthsList();
  return eachMonthOfInterval({
    start: yyyymmToDate(MONTHS_WITH_MISSING_DATA[0]),
    end: yyyymmToDate(months[months.length - 1]),
  }).map((date) => ({ month: format(date, 'yyyyMM') }));
}

export default async function ByMonth({ params }: { params: ByMonthParams }) {
  const { month } = await params;
  const monthSummaryAnalysisEntry = monthSummaryAnalysisList.find(
    (entry) => entry.month === month,
  );
  if (!monthSummaryAnalysisEntry) {
    return <MissingMonthData monthsList={getMonthsList()} month={month} />;
  }

  return (
    <SearchParamsContextProvider>
      <ByMonthContent
        month={month}
        monthSummaryAnalysisEntry={monthSummaryAnalysisEntry}
      />
    </SearchParamsContextProvider>
  );
}
