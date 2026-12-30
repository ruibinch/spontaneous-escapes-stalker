import { HTMLElement } from 'node-html-parser';
import { Redemption } from '../models/Redemption';
import { dateInYYYYMM } from '../utils';
import { getCurrentMonth } from '../utils/getCurrentMonth';
import { clearParserErrors } from '../utils/log';
import { parseRedemptionEndDate } from './parseRedemptionEndDate';
import { parseRedemptionTablesV1 } from './parseRedemptionTablesV1';
import { parseRedemptionTablesV2 } from './parseRedemptionTablesV2';
import { parseRedemptionTablesV3 } from './parseRedemptionTablesV3';
import { parseRedemptionTravelPeriod } from './parseRedemptionTravelPeriod';

export function parseRedemptions(html: HTMLElement) {
  const redemptionTablesInfo =
    parseRedemptionTablesV1(html) ??
    parseRedemptionTablesV2(html) ??
    parseRedemptionTablesV3(html);
  if (!redemptionTablesInfo?.length) return null;

  clearParserErrors();

  const currentMonth = getCurrentMonth(redemptionTablesInfo);
  const redemptionEndDate = parseRedemptionEndDate(html, currentMonth);
  const redemptionTravelPeriod = parseRedemptionTravelPeriod(
    html,
    currentMonth,
  );
  const redemptionMonth = dateInYYYYMM(redemptionTravelPeriod.from);
  const redemptions = redemptionTablesInfo.map((redemptionInfo) =>
    Redemption.create({
      ...redemptionInfo,
      redemptionEndDate,
    }),
  );

  return {
    redemptions,
    redemptionMonth,
    redemptionEndDate,
    redemptionTravelPeriod,
  };
}
