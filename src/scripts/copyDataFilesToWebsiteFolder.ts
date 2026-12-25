import fs from 'fs';
import { getFlightClassCode } from '../analysis/generateRouteAnalysis';
import type { RedemptionJsonPostprocessed } from '../utils/types';

export async function copyDataFilesToWebsiteFolder() {
  const readDataFile = (filename: string) =>
    JSON.parse(fs.readFileSync(`data/${filename}`, 'utf8'));
  const writeWebsiteDataFile = (filename: string, data: unknown) =>
    fs.writeFileSync(`website/src/static/${filename}`, JSON.stringify(data));

  const monthSummaryAnalysisList: { month: string }[] = readDataFile(
    'month-summary-analysis.json',
  );

  // The route analysis loses the order of rows tied on region, cabin and miles.
  // Keep just the ordered route and cabin keys, without copying the fares twice.
  const redemptionOrderByMonth: Record<string, string[]> = {};
  monthSummaryAnalysisList.forEach(({ month }) => {
    const redemptions: RedemptionJsonPostprocessed[] = readDataFile(
      `${month}-redemptions-postprocessed.json`,
    );
    redemptionOrderByMonth[month] = redemptions.map(
      ({ originIata, destinationIata, flightClass }) =>
        originIata + destinationIata + getFlightClassCode(flightClass),
    );
  });

  writeWebsiteDataFile(
    'route-analysis.json',
    readDataFile('route-analysis.json'),
  );
  writeWebsiteDataFile('month-summary-analysis.json', monthSummaryAnalysisList);
  writeWebsiteDataFile('month-order.json', redemptionOrderByMonth);
}

(async () => {
  if (require.main === module) {
    await copyDataFilesToWebsiteFolder();
  }
})();
