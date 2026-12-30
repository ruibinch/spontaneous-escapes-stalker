import fs from 'fs';
import { isDeepStrictEqual } from 'util';
import { loadHtmlViaPuppeteer } from '../loadHtml';
import { Redemption } from '../models/Redemption';
import { parseRedemptions } from '../parsers/parseRedemptions';

process.env.TZ = 'UTC';

// Keep this separate from scrape(), which can notify subscribers and publish data.
async function checkScraper() {
  const html = await loadHtmlViaPuppeteer();
  const result = parseRedemptions(html);
  if (!result) throw new Error('No redemptions found on the SE page');

  const { redemptions, redemptionMonth, redemptionTravelPeriod } = result;
  const latestFile = fs
    .readdirSync('data')
    .filter((filename) => /^\d{6}-redemptions\.json$/.test(filename))
    .sort()
    .pop();
  if (!latestFile) throw new Error('No archived redemptions found');
  if (latestFile !== `${redemptionMonth}-redemptions.json`) {
    throw new Error(
      `Found ${redemptionMonth} on the SE page. The latest archive is ${latestFile}.`,
    );
  }

  // Compare all saved fields, including miles and blackout dates.
  const archived = Redemption.queryLocal(redemptionTravelPeriod.from);
  if (!isDeepStrictEqual(JSON.parse(JSON.stringify(redemptions)), archived)) {
    throw new Error(
      `The SE page differs from ${latestFile} (${redemptions.length} live, ${archived.length} archived).`,
    );
  }
  console.log(`All ${redemptions.length} redemptions match ${latestFile}.`);
}

console.time('Scraper check');
checkScraper()
  .catch((err) => {
    console.error(err);
    process.exitCode = 1;
  })
  .finally(() => console.timeEnd('Scraper check'));
