import { loadHtml } from '../loadHtml';
import { parseRedemptions } from '../parsers/parseRedemptions';
import {
  sendNewRedemptionPeriodNotification,
  sendRedemptionsInfoNotification,
} from '../utils/sender';

process.env.TZ = 'UTC';

async function announceRelease(month: string) {
  if (!/^\d{6}$/.test(month)) throw new Error('Expected a YYYYMM travel month');
  if (
    !process.env['TELEGRAM_PROD_BOT_TOKEN'] ||
    !process.env['TELEGRAM_PROD_CHANNEL_ID']
  ) {
    throw new Error('Missing Telegram production credentials');
  }

  // Use the deployed snapshot even if the live page has since changed.
  const { html } = await loadHtml({
    htmlFilepath: `data/${month}-content.html`,
  });
  const result = parseRedemptions(html);
  if (!result || result.redemptionMonth !== month) {
    throw new Error(`Could not verify the archived promotion for ${month}`);
  }

  await sendNewRedemptionPeriodNotification();
  await sendRedemptionsInfoNotification({
    redemptions: result.redemptions,
    redemptionEndDate: result.redemptionEndDate,
    travelPeriod: result.redemptionTravelPeriod,
  });
}

if (require.main === module) {
  announceRelease(process.argv[2]).catch((err) => {
    console.error(err);
    process.exitCode = 1;
  });
}
