import type { FlightClass } from '../../index';
import { calendarMonths, hasMonthGaps } from './periods';
import { getPairStats, type PairStats } from './redemption-stats';
import {
  directions,
  type Direction,
  type Redemption,
  type RoutePair,
} from './route-pairs';

export const directionOptions = {
  all: 'All routes',
  from: 'From Singapore',
  to: 'To Singapore',
};

export type NetworkDirection = keyof typeof directionOptions;

export function routeName(pair: RoutePair) {
  return pair.from.code === 'SIN'
    ? pair.to.name
    : pair.from.name + ' / ' + pair.to.name;
}

export interface NetworkRoute {
  pair: RoutePair;
  months: Set<string>;
  oneWay: number;
}

export interface InsightSelection {
  pair: RoutePair;
  month: string;
  cabin?: FlightClass;
}

export interface RestrictedRedemption {
  pair: RoutePair;
  direction: Direction;
  fare: Redemption;
}

export function getNetwork(
  pairs: RoutePair[],
  months: string[],
  cabins: FlightClass[],
  direction: NetworkDirection,
) {
  const routes: NetworkRoute[] = [];
  const byMonth = new Map<string, PairStats[]>(months.map((m) => [m, []]));
  const restricted: RestrictedRedemption[] = [];
  let total = 0;
  let unblocked = 0;
  const leg = direction === 'from' ? 'outbound' : 'inbound';

  for (const pair of pairs) {
    if (direction !== 'all' && pair.from.code !== 'SIN') continue;
    const stats = getPairStats(pair, months, { cabins, hideBlocked: false });
    const seen = direction === 'all' ? stats.either : stats[leg].months;
    if (!seen.size) continue;

    // Check the opposite direction before limiting the results to one leg.
    routes.push({ pair, months: seen, oneWay: seen.size - stats.both.size });
    seen.forEach((month) => byMonth.get(month)!.push(stats));

    for (const d of directions) {
      if (direction !== 'all' && d !== leg) continue;
      for (const fare of stats[d].rows) {
        total++;
        if (!fare.blackouts.blockedDays.length) unblocked++;
        if (fare.blackouts.over80Percent)
          restricted.push({ pair, direction: d, fare });
      }
    }
  }

  const averages = calendarMonths.flatMap((month) => {
    const samples = months.filter((m) => m.slice(4) === month);
    if (!samples.length) return [];
    const sum = samples.reduce((n, m) => n + byMonth.get(m)!.length, 0);
    return { month, mean: sum / samples.length, years: samples.length };
  });
  averages.sort((a, b) => b.mean - a.mean);
  restricted.sort(
    (a, b) =>
      b.fare.month.localeCompare(a.fare.month) ||
      b.fare.blackouts.blockedDays.length -
        a.fare.blackouts.blockedDays.length ||
      a.pair.code.localeCompare(b.pair.code),
  );

  return {
    routes,
    byMonth,
    averages,
    blackouts: { total, unblocked, restricted },
  };
}

export type Network = ReturnType<typeof getNetwork>;

export function getFrequencyChanges(routes: NetworkRoute[], months: string[]) {
  const period = months.slice(-24);
  if (period.length !== 24 || hasMonthGaps(period)) return;

  const earlier = period.slice(0, 12);
  const later = period.slice(12);
  const changes = routes.flatMap(({ pair, months: seen }) => {
    const before = earlier.filter((m) => seen.has(m)).length;
    const after = later.filter((m) => seen.has(m)).length;
    const delta = after - before;
    return Math.abs(delta) >= 3 ? [{ pair, before, after, delta }] : [];
  });
  changes.sort(
    (a, b) =>
      Math.abs(b.delta) - Math.abs(a.delta) ||
      b.after - a.after ||
      a.pair.code.localeCompare(b.pair.code),
  );
  return { earlier, later, changes };
}
