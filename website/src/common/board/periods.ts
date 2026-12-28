import { monthNumToNameMap, monthNumToShortNameMap } from '../months-map';

export const calendarMonths = Object.keys(monthNumToNameMap).sort();
export const postCovidStart = '202204';

export function getCalendarMonths(start: string, end: string) {
  const months = [];
  for (let year = +start.slice(0, 4); year <= +end.slice(0, 4); year++) {
    for (const m of calendarMonths) {
      const month = year + m;
      if (month >= start && month <= end) months.push(month);
    }
  }
  return months;
}

export function monthLabel(month: string, full = false) {
  const names = full ? monthNumToNameMap : monthNumToShortNameMap;
  return names[month.slice(4)] + ' ' + month.slice(0, 4);
}

export function periodLabel(months: string[]) {
  if (!months.length) return 'No recorded months';
  const first = monthLabel(months[0]);
  return months.length === 1
    ? first
    : first + ' to ' + monthLabel(months[months.length - 1]);
}

export function getPeriodMonths(months: string[], period: string) {
  if (period === '12' || period === '24') return months.slice(-Number(period));
  if (period === 'post-covid') return months.filter((m) => m >= postCovidStart);
  if (period === 'all') return months;
  if (period.includes(',')) {
    const years = period.split(',');
    return months.filter((m) => years.includes(m.slice(0, 4)));
  }
  const [start, end] = period.split('-');
  return months.filter((m) => m >= start && m <= end);
}

export function getMonthWindows(months: string[]) {
  const windows = [];
  for (let end = months.length; end > 0; end -= 12) {
    windows.push(months.slice(Math.max(0, end - 12), end));
  }
  return windows;
}

export function hasMonthGaps(months: string[]) {
  const monthNumber = (m: string) => +m.slice(0, 4) * 12 + +m.slice(4);
  return months.some(
    (m, i) => i && monthNumber(m) !== monthNumber(months[i - 1]) + 1,
  );
}

export function getTimelineLayout(
  months: string[],
  chartWidth: number,
  trackWidth: number,
) {
  if (months.length <= 12) return 'full';
  if (chartWidth < months.length * 24) return 'paged';
  if (trackWidth >= months.length * 22) return 'full';
  // Month initials are ambiguous when the timeline skips months.
  if (trackWidth >= months.length * 14 && !hasMonthGaps(months))
    return 'compact';
  return 'paged';
}
