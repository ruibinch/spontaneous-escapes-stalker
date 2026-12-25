import assert from 'node:assert/strict';
import fs from 'fs';
import path from 'path';
import {
  decodeRoutes,
  type RedemptionArchive,
} from '../src/common/redemption-archive';
import type {
  FlightClass,
  MonthSummaryAnalysisEntry,
  RouteAnalysisEntry,
} from '../src/index';

const staticFolderPath = path.join(process.cwd(), 'src', 'static');
const readStaticFile = (file: string) =>
  JSON.parse(fs.readFileSync(path.join(staticFolderPath, file), 'utf8'));

/**
 * Generate the shared archive and return the route IATA codes for Next.js.
 */
export function prepareArchive() {
  const routeAnalysisList: RouteAnalysisEntry[] = readStaticFile(
    'route-analysis.json',
  );
  const monthSummaryAnalysisList: MonthSummaryAnalysisEntry[] = readStaticFile(
    'month-summary-analysis.json',
  );
  const redemptionOrderByMonth: Record<string, string[]> =
    readStaticFile('month-order.json');
  const months = monthSummaryAnalysisList.map(({ month }) => month);

  assert(months.length && routeAnalysisList.length, 'Empty redemption archive');
  assert.deepEqual(
    Object.keys(redemptionOrderByMonth),
    months,
    'Monthly index is out of sync',
  );

  const routeIndexByIata = new Map<string, number>();
  const archive: RedemptionArchive = {
    version: 1,
    routes: routeAnalysisList.map(({ details, ...route }, routeIndex) => {
      const routeIata = route.originIata + route.destinationIata;
      assert(
        /^[A-Z]{6}$/.test(routeIata) && !routeIndexByIata.has(routeIata),
        `Invalid or duplicate route ${routeIata}`,
      );
      routeIndexByIata.set(routeIata, routeIndex);
      assert.deepEqual(
        details.map((d) => d.month),
        months,
        `Inconsistent months for ${routeIata}`,
      );

      const coverage = details
        .map(({ oagData }) => {
          if (!oagData) return '-';
          if (oagData.hasSiaFlights) {
            return oagData.hasSilkairFlights ? 'B' : 'S';
          }
          return oagData.hasSilkairFlights ? 'M' : '0';
        })
        .join('');
      return { ...route, coverage };
    }),
    months: {},
  };

  monthSummaryAnalysisList.forEach(({ month, count }, monthIndex) => {
    const redemptionKeys = redemptionOrderByMonth[month];
    assert(/^\d{4}(0[1-9]|1[0-2])$/.test(month), `Invalid month ${month}`);
    assert.equal(
      redemptionKeys.length,
      count,
      `Incorrect redemption count in ${month}`,
    );
    assert.equal(
      new Set(redemptionKeys).size,
      count,
      `Duplicate redemption in ${month}`,
    );

    archive.months[month] = redemptionKeys.map((key) => {
      const routeIndex = routeIndexByIata.get(key.slice(0, 6));
      assert(
        routeIndex !== undefined && /^[A-Z]{6}[YWJ]$/.test(key),
        `Invalid key ${key} in ${month}`,
      );
      const flightClassCode = key[6] as FlightClass;
      const redemptionInfo =
        routeAnalysisList[routeIndex].details[monthIndex].redemptionDetails[
          flightClassCode
        ];
      assert(redemptionInfo, `Missing redemption for ${key} in ${month}`);
      return [
        routeIndex,
        flightClassCode,
        redemptionInfo.milesRequired,
        redemptionInfo.flightNos,
        redemptionInfo.blackoutPeriod,
        redemptionInfo.blackoutPct,
      ];
    });
  });

  // Check the serialized form too, including coverage flags and null cabins.
  const json = JSON.stringify(archive);
  assert.deepEqual(decodeRoutes(JSON.parse(json)), routeAnalysisList);
  const file = path.join(staticFolderPath, 'archive.generated.json');
  if (!fs.existsSync(file) || fs.readFileSync(file, 'utf8') !== json) {
    fs.writeFileSync(file, json);
  }
  return Array.from(routeIndexByIata.keys());
}
