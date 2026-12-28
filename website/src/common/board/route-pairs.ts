import type { FlightClass, RouteAnalysisEntry } from '../../index';
import { getBlackouts } from './blackouts';

export const cabins: FlightClass[] = ['Y', 'W', 'J'];
export const directions = ['outbound', 'inbound'] as const;
export type Direction = (typeof directions)[number];

export const airportCodes: Record<string, string[]> = {
  TYO: ['HND', 'NRT'],
  LON: ['LHR', 'LGW'],
  CTU: ['CTU', 'TFU'],
  BJS: ['PEK', 'PKX'],
  NYC: ['JFK', 'EWR'],
  MOW: ['DME', 'SVO'],
};

export interface City {
  name: string;
  code: string;
  country: string;
}

export interface Redemption {
  month: string;
  cabin: FlightClass;
  flightNos: string[];
  milesRequired: number;
  blackouts: ReturnType<typeof getBlackouts>;
  jointRelease: string | undefined;
}

export interface RoutePair {
  code: string;
  from: City;
  to: City;
  region: string;
  outbound: Redemption[];
  inbound: Redemption[];
}

export const jointReleases = [
  ['202204', '202205'],
  ['202403', '202404'],
];

function getRedemptions(route: RouteAnalysisEntry, includeSilkAir: boolean) {
  const redemptions: Redemption[] = [];
  for (const { month, redemptionDetails } of route.details) {
    for (const cabin of cabins) {
      const fare = redemptionDetails[cabin];
      if (!fare) continue;
      const flightNos = fare.flightNos.filter(
        (flight) => flight && (includeSilkAir || flight.startsWith('SQ')),
      );
      if (!flightNos.length) continue;

      // In a second month that also has its own release, only annotate cabins
      // present in the same direction during the first month.
      const joint = jointReleases.find(
        ([first, second]) =>
          month === first ||
          (month === second &&
            redemptions.some((r) => r.month === first && r.cabin === cabin)),
      );
      redemptions.push({
        month,
        cabin,
        flightNos,
        milesRequired: fare.milesRequired,
        blackouts: getBlackouts(month, flightNos, fare.blackoutPeriod),
        jointRelease: joint?.[0],
      });
    }
  }
  return redemptions;
}

type Route = Omit<RouteAnalysisEntry, 'details'>;

function getRouteCities(route: Route) {
  const origin = {
    name: route.origin,
    code: route.originIata,
    country: route.originCountry,
  };
  const destination = {
    name: route.destination,
    code: route.destinationIata,
    country: route.destinationCountry,
  };
  const outbound =
    origin.code === 'SIN' ||
    (destination.code !== 'SIN' &&
      (origin.name.localeCompare(destination.name, 'en') ||
        origin.code.localeCompare(destination.code, 'en')) < 0);
  const [from, to] = outbound ? [origin, destination] : [destination, origin];
  const code = from.code + to.code;
  return { from, to, code, outbound };
}

export function getCityPairs(routes: Route[]) {
  return new Map(
    routes.map((route) => {
      const pair = getRouteCities(route);
      return [pair.code, pair];
    }),
  );
}

export function getCityCodes(city: string) {
  const airports = airportCodes[city] ?? [];
  return airports.includes(city) ? airports : [city, ...airports];
}

/**
 * Group by city, keeping Singapore first and otherwise sorting by city name.
 * A pair can have records in only one direction.
 */
export function getRoutePairs(
  routes: RouteAnalysisEntry[],
  includeSilkAir: boolean,
) {
  const pairs = new Map<string, RoutePair>();
  for (const route of routes) {
    const { from, to, code, outbound } = getRouteCities(route);
    const pair: RoutePair = pairs.get(code) ?? {
      from,
      to,
      code,
      region: route.region,
      outbound: [],
      inbound: [],
    };
    if (outbound) pair.region = route.region;
    pair[outbound ? 'outbound' : 'inbound'] = getRedemptions(
      route,
      includeSilkAir,
    );
    pairs.set(code, pair);
  }
  return Array.from(pairs.values()).sort(
    (a, b) =>
      a.from.name.localeCompare(b.from.name, 'en') ||
      a.to.name.localeCompare(b.to.name, 'en'),
  );
}

export function getRoutePair(pairs: RoutePair[], value: string) {
  const code = value.toUpperCase().replace(/[\s/↔→⇄-]/g, '');
  if (code.length !== 6) return;
  return pairs.find(({ from, to }) =>
    getCityCodes(from.code).some((a) =>
      getCityCodes(to.code).some((b) => a + b === code || b + a === code),
    ),
  );
}
