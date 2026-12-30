import fs from 'node:fs';

// Keep this dependency-free so Actions can skip a run before npm ci.
export function getNextTravelMonth(now = new Date()) {
  const singapore = new Date(now.getTime() + 8 * 60 * 60 * 1000);
  singapore.setUTCMonth(singapore.getUTCMonth() + 1, 1);
  return singapore.toISOString().slice(0, 7).replace('-', '');
}

export function shouldScrape(now = new Date(), schedule?: string) {
  const singapore = new Date(now.getTime() + 8 * 60 * 60 * 1000);
  const day = singapore.getUTCDay();
  const hour = singapore.getUTCHours();
  if (day === 0 || day === 6 || hour < 7 || hour >= 23) return false;

  // Use the scheduled slot for the daily check even if the runner starts late.
  const daily = schedule
    ? schedule === '7 7 * * 1-5'
    : hour === 7 && singapore.getUTCMinutes() < 5;
  if (daily) return true;

  if (singapore.getUTCDate() < 13) return false;
  return !fs.existsSync(`data/${getNextTravelMonth(now)}-redemptions.json`);
}
