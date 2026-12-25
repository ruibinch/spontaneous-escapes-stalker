import type {
  BlackoutPeriod,
  FlightClass,
  RedemptionEntry,
  RedemptionInfoSingle,
  RouteAnalysisEntry,
} from '../index';

type RedemptionArchiveEntry = [
  routeIndex: number,
  flightClassCode: FlightClass,
  milesRequired: number,
  flightNos: string[],
  blackoutPeriod: BlackoutPeriod[],
  blackoutPct: number,
];

export type RedemptionArchive = {
  version: 1;
  routes: (Omit<RouteAnalysisEntry, 'details'> & { coverage: string })[];
  months: Record<string, RedemptionArchiveEntry[]>;
};

function getRedemptionInfo(
  entry: RedemptionArchiveEntry,
): RedemptionInfoSingle {
  const [, , milesRequired, flightNos, blackoutPeriod, blackoutPct] = entry;
  return { milesRequired, flightNos, blackoutPeriod, blackoutPct };
}

/**
 * Reconstruct the full route history, including months without redemptions.
 */
export function decodeRoutes(archive: RedemptionArchive): RouteAnalysisEntry[] {
  if (archive.version !== 1) {
    throw new Error('Unsupported redemption archive');
  }

  const months = Object.keys(archive.months);
  const routeAnalysisList = archive.routes.map(
    ({ coverage, ...route }): RouteAnalysisEntry => ({
      ...route,
      details: months.map((month, monthIndex) => {
        // Missing network data differs from a known month with neither carrier.
        const coverageCode = coverage[monthIndex];
        const oagData = {
          hasSiaFlights: coverageCode === 'S' || coverageCode === 'B',
          hasSilkairFlights: coverageCode === 'M' || coverageCode === 'B',
        };
        return {
          month,
          ...(coverageCode === '-' ? {} : { oagData }),
          redemptionDetails: { Y: null, W: null, J: null },
        };
      }),
    }),
  );

  months.forEach((month, monthIndex) => {
    archive.months[month].forEach((entry) => {
      const [routeIndex, flightClassCode] = entry;
      const { redemptionDetails } =
        routeAnalysisList[routeIndex].details[monthIndex];
      redemptionDetails[flightClassCode] = getRedemptionInfo(entry);
    });
  });

  return routeAnalysisList;
}

/**
 * Get the redemptions in the same order as the postprocessed monthly file.
 */
export function decodeMonth({
  archive,
  month,
  flightClassCodeToName,
}: {
  archive: RedemptionArchive;
  month: string;
  flightClassCodeToName: Record<FlightClass, string>;
}): RedemptionEntry[] {
  return archive.months[month].map((entry) => {
    const [routeIndex, flightClassCode] = entry;
    const {
      origin,
      originIata,
      originCountry,
      destination,
      destinationIata,
      destinationCountry,
      region,
    } = archive.routes[routeIndex];

    return {
      origin,
      originIata,
      originCountry,
      destination,
      destinationIata,
      destinationCountry,
      region,
      flightClass: flightClassCodeToName[flightClassCode],
      ...getRedemptionInfo(entry),
    };
  });
}
