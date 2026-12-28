import { calendarMonths, monthLabel } from '@/common/board/periods';
import { monthNumToShortNameMap } from '@/common/months-map';
import { CalendarIcon } from '@/components/icons/calendar';
import { ChevronLeftIcon } from '@/components/icons/chevron-left';
import { ChevronRightIcon } from '@/components/icons/chevron-right';
import { useState } from 'react';
import { Dialog } from './controls';
import { calendarYears, latestMonth, recordedMonths } from './use-board';

const years = [...calendarYears].reverse();

export interface TravelMonthProps {
  month: string;
  onChange: (
    month: string,
    source: 'picker' | 'previous' | 'next' | 'latest' | 'trend',
  ) => void;
}

export function MonthPicker({ month, onChange }: TravelMonthProps) {
  const [year, setYear] = useState('');
  const previous = recordedMonths.filter((m) => m < month).at(-1);
  const next = recordedMonths.find((m) => m > month);

  const select: TravelMonthProps['onChange'] = (value, source) => {
    onChange(value, source);
    setYear('');
  };

  return (
    <div className="month-picker">
      <button
        aria-label="Previous recorded month"
        disabled={!previous}
        onClick={() => previous && select(previous, 'previous')}
      >
        <ChevronLeftIcon width={17} />
      </button>
      <button
        className="choose-month"
        aria-haspopup="dialog"
        aria-label={'Travel month, ' + monthLabel(month, true)}
        onClick={() => setYear(month.slice(0, 4))}
      >
        <CalendarIcon width={17} />
        {monthLabel(month, true)}
      </button>
      <button
        aria-label="Next recorded month"
        disabled={!next}
        onClick={() => next && select(next, 'next')}
      >
        <ChevronRightIcon width={17} />
      </button>
      {year && (
        <Dialog title="Travel month" onClose={() => setYear('')}>
          <div className="year-picker">
            {years.map((y) => (
              <button
                key={y}
                aria-pressed={year === y}
                disabled={!recordedMonths.some((m) => m.startsWith(y))}
                onClick={() => setYear(y)}
              >
                {y}
              </button>
            ))}
          </div>
          <div className="month-grid" aria-label={year} role="group">
            {calendarMonths.map((m) => {
              const date = year + m;
              return (
                <button
                  key={m}
                  data-focus={month === date || undefined}
                  aria-label={monthLabel(date)}
                  aria-pressed={month === date}
                  disabled={!recordedMonths.includes(date)}
                  onClick={() => select(date, 'picker')}
                >
                  {monthNumToShortNameMap[m]}
                </button>
              );
            })}
          </div>
          <div className="dialog-actions">
            <small>Months without records are disabled.</small>
            <button
              className="text-link whitespace-nowrap"
              onClick={() => select(latestMonth, 'latest')}
            >
              Latest month
            </button>
          </div>
        </Dialog>
      )}
    </div>
  );
}
