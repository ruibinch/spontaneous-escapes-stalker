import type { FlightClass } from '../../index';
import { matchesSearch, type BoardFilters } from './filters';
import {
  cabins,
  directions,
  type Redemption,
  type RoutePair,
} from './route-pairs';

export const monthlySortOptions = {
  rare: 'Rarest first',
  frequent: 'Most frequent',
  both: 'Both directions first',
  business: 'Business first',
  az: 'Destination A to Z',
  miles: 'Lowest miles',
};

export type MonthlySort = keyof typeof monthlySortOptions;

export interface MonthlyRow {
  pair: RoutePair;
  cabin: FlightClass;
  destination: string;
  outbound?: Redemption;
  inbound?: Redemption;
  frequency: number;
  lastSeen: string;
}

function compareRows(sort: MonthlySort) {
  const cabinRank = { J: 0, W: 1, Y: 2 };
  const miles = (r: MonthlyRow) =>
    Math.min(
      r.outbound?.milesRequired ?? Infinity,
      r.inbound?.milesRequired ?? Infinity,
    );
  const both = (r: MonthlyRow) => Number(!!r.outbound && !!r.inbound);
  return (a: MonthlyRow, b: MonthlyRow) => {
    const name =
      a.destination.localeCompare(b.destination, 'en') ||
      cabinRank[a.cabin] - cabinRank[b.cabin];
    const rarity =
      a.frequency - b.frequency || a.lastSeen.localeCompare(b.lastSeen, 'en');
    switch (sort) {
      case 'frequent':
        return -rarity || name;
      case 'both':
        return both(b) - both(a) || rarity || name;
      case 'business':
        return cabinRank[a.cabin] - cabinRank[b.cabin] || rarity || name;
      case 'az':
        return name;
      case 'miles':
        return miles(a) - miles(b) || name;
      default:
        return rarity || name;
    }
  };
}

export function getMonthlyRedemptions(
  pairs: RoutePair[],
  recordedMonths: string[],
  month: string,
  filters: BoardFilters,
  sort: MonthlySort,
) {
  const { route, country, regions } = filters;
  const selectedCabins = filters.cabins.length ? filters.cabins : cabins;
  const index = recordedMonths.indexOf(month);
  const prior = recordedMonths.slice(Math.max(0, index - 24), index);
  const counts: Record<string, number> = Object.fromEntries(
    recordedMonths.map((m) => [m, 0]),
  );
  const rows: MonthlyRow[] = [];
  for (const pair of pairs) {
    const singapore = pair.from.code === 'SIN';
    if (!matchesSearch(pair, filters.searchTerms)) continue;
    if (route && route !== pair.code) continue;
    if (country && (!singapore || pair.to.country !== country)) continue;
    if (!route && !country && regions.length && !regions.includes(pair.region))
      continue;

    for (const cabin of selectedCabins) {
      const row: MonthlyRow = {
        pair,
        cabin,
        destination: singapore
          ? pair.to.name
          : pair.from.name + ' / ' + pair.to.name,
        frequency: 0,
        lastSeen: '',
      };
      // The chart counts each direction. Frequency counts a prior month once.
      const seen = new Set<string>();
      for (const direction of directions) {
        for (const fare of pair[direction]) {
          if (fare.cabin !== cabin) continue;
          counts[fare.month]++;
          if (fare.month === month) row[direction] = fare;
          if (fare.month < month) {
            seen.add(fare.month);
            if (fare.month > row.lastSeen) row.lastSeen = fare.month;
          }
        }
      }
      if (!row.outbound && !row.inbound) continue;
      row.frequency = prior.filter((m) => seen.has(m)).length;
      rows.push(row);
    }
  }
  return {
    counts,
    rows: rows.sort(compareRows(sort)),
    routes: new Set(rows.map((r) => r.pair.code)).size,
    priorMonths: prior.length,
  };
}
