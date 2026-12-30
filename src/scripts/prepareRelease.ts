import fs from 'fs';
import { HTMLElement } from 'node-html-parser';
import { analyse } from '../analyse';
import { getNextTravelMonth } from '../config/crontab';
import { loadHtmlViaPuppeteer } from '../loadHtml';
import { Redemption } from '../models/Redemption';
import { RedemptionPeriod } from '../models/RedemptionPeriod';
import { parseRedemptions } from '../parsers/parseRedemptions';
import { postprocessing } from '../postprocessing';
import { compareRedemptions, saveDataFiles } from '../scrape';
import { copyDataFilesToWebsiteFolder } from './copyDataFilesToWebsiteFolder';
import { updateLatestRedemptionAtTimestamp } from './updateLatestRedemptionAtTimestamp';

// Prepare the files in the runner's checkout. Publishing is a separate step.
export async function prepareRelease(html: HTMLElement, now = new Date()) {
  const result = parseRedemptions(html);
  if (!result) throw new Error('No redemptions found on the SE page');

  const { redemptions, redemptionMonth, redemptionTravelPeriod } = result;
  const expected = getNextTravelMonth(now);
  const isNewRelease = !RedemptionPeriod.existsLocal(
    redemptionTravelPeriod.from,
  );

  if (redemptionMonth !== expected) {
    // Until SIA publishes the new promotion, the previous one can still be live.
    if (!isNewRelease && redemptionMonth < expected) {
      console.log(`Still showing ${redemptionMonth}. Waiting for ${expected}.`);
      return;
    }
    throw new Error(
      `Expected ${expected}, found ${redemptionMonth} on the SE page`,
    );
  }

  if (!isNewRelease) {
    const saved = Redemption.queryLocal(redemptionTravelPeriod.from);
    // An incomplete page should never silently remove an archived route.
    const routes = new Set(redemptions.map((r) => r.sortKey));
    if (saved.some((r) => !routes.has(r.sortKey))) {
      throw new Error(
        'Missing archived routes. Check the SE page before updating.',
      );
    }

    if (!compareRedemptions(redemptions, saved).length) {
      console.log(`No changes to ${redemptionMonth}.`);
      return;
    }
  }

  saveDataFiles({ html, isOverrideHtml: false, redemptions, redemptionMonth });
  postprocessing();
  analyse();
  await copyDataFilesToWebsiteFolder();
  if (isNewRelease) updateLatestRedemptionAtTimestamp();

  console.log(
    `Prepared ${redemptions.length} redemptions for ${redemptionMonth}.`,
  );
  return { redemptionMonth, isNewRelease };
}

if (require.main === module) {
  (async () => {
    const release = await prepareRelease(await loadHtmlViaPuppeteer());
    if (release && process.env['GITHUB_OUTPUT']) {
      fs.appendFileSync(
        process.env['GITHUB_OUTPUT'],
        `month=${release.redemptionMonth}\nnew=${release.isNewRelease}\n`,
      );
    }
  })().catch((err) => {
    console.error(err);
    process.exitCode = 1;
  });
}
