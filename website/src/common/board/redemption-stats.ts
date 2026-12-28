import type { FlightClass } from '../../index';
import type { Redemption, RoutePair } from './route-pairs';

export interface RedemptionFilters {
  cabins: FlightClass[];
  hideBlocked: boolean;
}

function getDirectionStats(
  redemptions: Redemption[],
  months: Set<string>,
  filters: RedemptionFilters,
) {
  const rows = redemptions.filter(
    (r) =>
      months.has(r.month) &&
      (!filters.cabins.length || filters.cabins.includes(r.cabin)) &&
      (!filters.hideBlocked || !r.blackouts.over80Percent),
  );
  return {
    rows,
    months: new Set(rows.map((r) => r.month)),
    last: rows.at(-1)?.month,
  };
}

export function getPairStats(
  pair: RoutePair,
  months: string[],
  filters: RedemptionFilters,
) {
  const recorded = new Set(months);
  const outbound = getDirectionStats(pair.outbound, recorded, filters);
  const inbound = getDirectionStats(pair.inbound, recorded, filters);
  const both = new Set(
    months.filter((m) => outbound.months.has(m) && inbound.months.has(m)),
  );
  const either = new Set(
    months.filter((m) => outbound.months.has(m) || inbound.months.has(m)),
  );
  return { pair, outbound, inbound, both, either };
}

export type PairStats = ReturnType<typeof getPairStats>;

// Count a year only once even if several routes or cabins qualified.
export function getSeasonality(
  stats: PairStats[],
  recordedMonths: string[],
  direction: 'outbound' | 'inbound' | 'both' | 'either',
) {
  const appearances = new Set<string>();
  for (const entry of stats) {
    const months =
      direction === 'both' || direction === 'either'
        ? entry[direction]
        : entry[direction].months;
    months.forEach((m) => appearances.add(m));
  }

  return Array.from({ length: 12 }, (_, i) => {
    const months = recordedMonths.filter((m) => +m.slice(4) === i + 1);
    return {
      count: months.filter((m) => appearances.has(m)).length,
      total: months.length,
    };
  });
}

export function getDestinationCounts(data: PairStats[], months: string[]) {
  return months.map((month) => ({
    month,
    outbound: data.filter((r) => r.outbound.months.has(month)).length,
    inbound: data.filter((r) => r.inbound.months.has(month)).length,
    both: data.filter((r) => r.both.has(month)).length,
    either: data.filter((r) => r.either.has(month)).length,
  }));
}
