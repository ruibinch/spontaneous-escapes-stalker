import type { Redemption } from '@/common/board/route-pairs';
import { monthNumToShortNameMap } from '@/common/months-map';

function dateRanges(days: number[]) {
  const ranges: string[] = [];
  for (let i = 0; i < days.length; i++) {
    const start = days[i];
    while (days[i + 1] === days[i] + 1) i++;
    ranges.push(start === days[i] ? String(start) : start + '–' + days[i]);
  }
  return ranges.join(', ');
}

// Group by the actual days so separate or overlapping intervals can match.
function flightSchedules({ flightNos, blackouts }: Redemption) {
  const groups = new Map<string, { flights: string[]; count: number }>();
  for (const flight of flightNos) {
    const blocked = new Set<number>();
    for (const interval of blackouts.intervals) {
      if (!interval.flightNos.includes(flight)) continue;
      for (let d = interval.start; d <= interval.end; d++) blocked.add(d);
    }
    const dates = dateRanges(Array.from(blocked).sort((a, b) => a - b));
    const group = groups.get(dates) ?? { flights: [], count: blocked.size };
    group.flights.push(flight);
    groups.set(dates, group);
  }
  return Array.from(groups, ([dates, group]) => ({ dates, ...group }));
}

export function BlackoutDates({ fare }: { fare: Redemption }) {
  const { days, blockedDays } = fare.blackouts;
  const schedules = flightSchedules(fare);
  const month = monthNumToShortNameMap[fare.month.slice(4)];
  const varies = schedules.length > 1;
  return (
    <div className="blackout-dates">
      {varies && (
        <div className="blackout-total">
          {blockedDays.length
            ? 'All flights blocked on ' + dateRanges(blockedDays) + ' ' + month
            : 'Blackout dates vary by flight'}
        </div>
      )}
      {schedules.map(({ flights, count, dates }) => (
        <div key={flights[0]} className="flight-dates">
          <span>{flights.join(', ')}</span>
          {count > 0 && count < days && (
            <span className="blackout-ranges">
              {!varies && 'Blackout dates '}
              {dates} {month}
            </span>
          )}
          <span>
            {!count
              ? 'No blackout dates'
              : count === days
              ? 'All ' + days + ' days blocked'
              : count + ' of ' + days + ' days blocked'}
          </span>
        </div>
      ))}
    </div>
  );
}
