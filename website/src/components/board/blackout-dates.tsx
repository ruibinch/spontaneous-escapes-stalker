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

// Flights sharing the same dates need just one strip, even if the source
// lists their restrictions as separate or overlapping intervals.
function flightSchedules({ flightNos, blackouts }: Redemption) {
  const groups = new Map<string, { flights: string[]; blocked: Set<number> }>();
  for (const flight of flightNos) {
    const blocked = new Set<number>();
    for (const interval of blackouts.intervals) {
      if (!interval.flightNos.includes(flight)) continue;
      for (let d = interval.start; d <= interval.end; d++) blocked.add(d);
    }
    const dates = dateRanges(Array.from(blocked).sort((a, b) => a - b));
    const group = groups.get(dates) ?? { flights: [], blocked };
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
      {schedules.map(({ flights, blocked, dates }) => {
        const showStrip = blocked.size > 0 && blocked.size < days;
        return (
          <div key={flights[0]} className="blackout-schedule">
            <div className="flight-dates">
              <span>{flights.join(', ')}</span>
              <span>
                {!blocked.size
                  ? 'No blackout dates'
                  : blocked.size === days
                  ? 'All ' + days + ' days blocked'
                  : blocked.size + ' of ' + days + ' days blocked'}
              </span>
            </div>
            {showStrip && (
              <>
                <div className="blackout-strip" aria-hidden="true">
                  {Array.from({ length: days }, (_, i) => {
                    const day = i + 1;
                    const excluded = blocked.has(day);
                    return (
                      <span
                        key={day}
                        className={excluded ? 'blacked-out' : ''}
                        title={
                          day +
                          ' ' +
                          month +
                          (excluded ? ', blackout date' : ', no blackout')
                        }
                      />
                    );
                  })}
                </div>
                <div className="blackout-ranges">
                  <span>Blackout dates</span>
                  <b>
                    {dates} {month}
                  </b>
                </div>
              </>
            )}
          </div>
        );
      })}
    </div>
  );
}
