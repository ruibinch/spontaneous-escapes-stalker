import { shouldScrape } from './config/crontab';
import { scrape } from './scrape';
import { sleep } from './utils';
import { deleteLogs, sendLogs } from './utils/log';

process.env.TZ = 'UTC';
const MAX_DELAY_SECS = Number(process.env['MAX_DELAY_SECS'] ?? 0);

(async () => {
  if (!shouldScrape()) return;

  // add some delay to avoid calling the SE page at the same time everyday
  await sleep(Math.random() * MAX_DELAY_SECS);

  try {
    const { shouldSendLogs } = await scrape();

    if (shouldSendLogs) {
      await sendLogs();
    } else {
      deleteLogs();
    }
    process.exit(0);
  } catch (err) {
    console.error(err);
    await sendLogs();
    process.exit(1);
  }
})();
