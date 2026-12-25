import { MONTHS_WITH_MISSING_DATA } from '@/common/months-data-info';
import { yyyymmToDate } from '@/common/yyyymm-to-date';
import { NoDataIllustration } from '@/components/icons/no-data';
import { isAfter, isBefore } from 'date-fns';
import Image from 'next/image';

export function MissingMonthData({
  monthsList,
  month,
}: {
  monthsList: string[];
  month: string;
}) {
  const isMonthValid = /^\d{4}(0[1-9]|1[0-2])$/.test(month);
  const monthDate = yyyymmToDate(month);
  const isMonthInFuture = isMonthValid && isAfter(monthDate, new Date());

  return (
    <div className="pt-12 px-4">
      {isMonthInFuture ? (
        <div className="flex justify-center">
          <Image
            src="/patience-my-young-padawan.jpg"
            alt="Patience my young padawan"
            height="900"
            width="442"
          />
        </div>
      ) : (
        <div className="flex flex-col gap-16 items-center justify-center">
          <NoDataIllustration className="w-1/2 h-1/2" />

          <h1 className="text-2xl font-semibold">
            {(() => {
              if (!isMonthValid) {
                return 'Invalid month';
              }
              if (MONTHS_WITH_MISSING_DATA.includes(month)) {
                return 'Missing data for this month';
              }
              if (isBefore(monthDate, yyyymmToDate(monthsList[0]))) {
                return 'Pre-Spontaneous Escapes era';
              }
              return 'No Spontaneous Escapes redemption for this month';
            })()}
          </h1>
        </div>
      )}
    </div>
  );
}
