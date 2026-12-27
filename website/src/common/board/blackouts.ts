import type { BlackoutPeriod } from '../../index';

export const eligibleDayThresholds = [7, 14, 21];

export function getBlackouts(
  month: string,
  flightNos: string[],
  periods: BlackoutPeriod[],
) {
  const year = month.slice(0, 4);
  const monthNumber = month.slice(4);
  const days = new Date(Date.UTC(+year, +monthNumber, 0)).getUTCDate();
  const prefix = year + '-' + monthNumber + '-';
  const flights = new Set(flightNos);
  const excludedByDay = new Map<number, Set<string>>();
  const intervals = [];

  for (const period of periods) {
    const from = period.from < prefix + '01' ? prefix + '01' : period.from;
    const to = period.to > prefix + days ? prefix + days : period.to;
    const applicable = period.flightNos?.length
      ? period.flightNos.filter((flight) => flights.has(flight))
      : flightNos;
    if (from > to || !applicable.length) continue;

    const start = +from.slice(-2);
    const end = +to.slice(-2);
    intervals.push({ start, end, flightNos: applicable });
    for (let day = start; day <= end; day++) {
      const excluded = excludedByDay.get(day) ?? new Set<string>();
      applicable.forEach((flight) => excluded.add(flight));
      excludedByDay.set(day, excluded);
    }
  }

  // Separate flight-specific intervals can together block an entire day.
  const blockedDays = Array.from(excludedByDay)
    .filter(([, excluded]) => excluded.size === flights.size)
    .map(([day]) => day)
    .sort((a, b) => a - b);
  return {
    days,
    intervals,
    blockedDays,
    eligibleDays: days - blockedDays.length,
    over80Percent: blockedDays.length / days > 0.8,
  };
}

type WithBlackouts = { blackouts: ReturnType<typeof getBlackouts> };

export function getBlackoutImpact(redemptions: WithBlackouts[]) {
  const days = redemptions.reduce((sum, r) => sum + r.blackouts.days, 0);
  const blocked = redemptions.reduce(
    (sum, r) => sum + r.blackouts.blockedDays.length,
    0,
  );
  return {
    count: redemptions.length,
    days,
    blocked,
    percent: days ? (blocked / days) * 100 : null,
    eligible: eligibleDayThresholds.map(
      (threshold) =>
        redemptions.filter((r) => r.blackouts.eligibleDays >= threshold).length,
    ),
  };
}
