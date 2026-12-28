# Reading SEAT's Umami reports

## Private board

In Umami, open **Boards** and choose **How people use KFSEAnalysis**. Set the hostname to `www.kfseanalysis.com` to exclude Vercel URLs. Start with the last 30 days to include a monthly release.

- **Most visited pages** and **Route history** show visitors per path. A visitor who opens three routes can appear on three rows. The percentages describe the mix of rows shown.
- **Filter use** counts events whose names end in `Filter`. That keeps navigation and timing out of the ranking. A visitor changing the cabin three times contributes three changes. To compare reach, check the number of visits with each event.
- **Destination choices** uses the original picker labels. Older selections of `HND` and Tokyo appear separately. **Countries and territories** and **Cities** use the new destination fields described below. Earlier records have no values for these fields.
- **Active for 30s or more** counts stretches of activity with at least 30 recorded seconds. It uses the `engagedView` field on the existing timing event. One visit can include several stretches. Use the numeric report below to compare total time.

## What counts as a pageview?

The [tracker](../src/analytics/index.tsx) records the landing page and each change of path. Opening `/route/SINTYO` or switching from `/month/202604` to `/month/202605` adds a pageview. Selecting Business, changing sort order or opening a dialog on the same path does not. Back and Forward follow the same rule.

Earlier versions could count a filter change as a pageview. Compare visits and completed actions across the tracking change. A drop in pageviews per visit can simply reflect the new counting rule.

## Where do people spend time?

Open **Events** and choose **Properties**. Select the `pageTime` event and its numeric `seconds` property. Add a property filter for `view` equal to `explore`, `route`, `monthly` or `insights`. Compare **Total** over the same dates for each section. **Median** describes a typical recorded stretch of activity. To inspect one route, filter by its page path, for example `/route/SINTYO`.

Each event covers one stretch of visible time. A path change, a hidden tab or leaving the page ends that stretch. A filter change keeps it going. A single visit can generate several events, so exclude `pageTime` from interaction counts.

The [timer](../src/analytics/page-time.ts) pauses after 60 seconds without a scroll, key press or pointer press. The next interaction resumes it. No input values are recorded by the timer. Stretches under one second are skipped and the browser may drop the last event on exit. Report this separately from historical estimates based on gaps between events.

## Questions to explore

Every custom event includes the originating `view`, such as `explore`, `route`, `monthly` or `insights`. Use visits with an event to measure reach. Use event counts to measure repeated actions.

| Question | What to look at in Umami |
| --- | --- |
| Do people look up a city or explore a country? | Group `autocompleteSearchTermFilter` by `type` and `searchTerms`. The latter contains the selected archive label. The `source` distinguishes typed searches, browsing and non-Singapore connections. |
| Which destinations are popular? | For `autocompleteSearchTermFilter`, `destinationCountry` includes explicit country choices and the country of a selected Singapore route. `destinationCity` groups airport aliases by city. Non-Singapore pairs keep the route code only, since either end could be the destination. Umami's built-in country report describes where visitors are located. |
| Where do people discover routes? | Compare route pageviews with `routeHistory` clicks by `source`. The sources cover the table, destination chart, monthly details, Insights calendar, paper redemptions and each ranking. Destination picker selections use the search event instead. Direct visits have no click event. |
| Do people look beyond the latest release? | Compare `navbar` clicks for Latest month with `travelMonth` changes. Group changes by `latest` and `source` to compare the picker, previous and next buttons, latest shortcut and trend chart. |
| Which redemptions prompt a closer look? | Group `redemptionDetails` by `source`, `route` and `month`. For Monthly redemptions, `cabin` and `sort` describe the clicked row. `frequency` counts appearances in either direction over `priorMonths`, up to 24. `warning` indicates that at least one direction had over 80% of dates blocked. |
| Do Insights lead to route research? | Look for visits with `insightsCalendar` or `paperRedemptions` followed by `routeHistory`. The first entry displayed automatically in a detail panel does not generate a selection event. `paperRedemptions` means View all. A direct click on a paper redemption records `redemptionDetails` with source `paper`. |
| What do people do when nothing matches? | `searchNoResults` records dismissing a search with no matches. `resetFilters` and `fullHistory` with source `empty` record use of recovery buttons. These counts measure actions, not the total number of empty results shown. |

## Filters and other actions

- `flightClassFilter`, `regionFilter`, `monthFilter` and `monthRangeFilter` keep the earlier property names `selectedFlightClassOption`, `selectedRegions`, `selectedMonths` and `selectedMonthRange`. Multiple selections use comma-separated values. Clearing a selection records `All`. A range is recorded only once it is applied.
- Cabin and month changes include a `source` to distinguish the filters from the cabin comparison and route heatmap. Use `directionFilter`, `blackoutFilter`, `sort`, `timeline`, `destinationChart` and `showMiles` for the other analysis controls.
- `about`, `silkAir`, `theme:light` and `theme:dark` cover site preferences and help. `outbound` records the destination domain. `coffeeExternal` records a click on Buy me a kopi.
- `feedback` records the submission outcome as `sent` or `error`. Message text, email addresses and typed search strings are excluded.

## Release check

Analytics runs only when `NEXT_PUBLIC_VERCEL_ENV` is `production`. The landing page retains `utm_source`, `utm_medium`, `utm_campaign`, `utm_term` and `utm_content`. Other query parameters and fragments are excluded. Use campaign labels that contain no personal information.

When checking locally, intercept Umami's `/api/send` requests before loading a production build so the checks stay out of live reports. Applying a cabin should send one filter event and no pageview. Cancelling the picker should send neither. Opening a route should send a pageview for that route.
