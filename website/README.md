# KrisFlyer Spontaneous Escapes Analysis Tool (SEAT)

A site for analysing historical KrisFlyer Spontaneous Escapes flight redemptions.

The list of redemptions is scraped from the live and archived versions of the KrisFlyer Spontaneous Escapes page as well as parsing the data published on the MileLion/MainlyMiles blogs for older releases.

## Local development

Use Node.js 22.15 or later in the 22.x series. From `website/`, run `npm ci` and `npm run dev`. Open [localhost:3000](http://localhost:3000). Browsing the archive requires no API credentials. Only the feedback endpoint needs the two server-side settings in `.env.sample`.

## Pages and bookmarks

| Page                | Example                                                                                   | What it shows                                                                                                                   |
| ------------------- | ----------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------- |
| Explore             | [All destinations](http://localhost:3000/)                                                | Frequency by destination and travel month                                                                                       |
| Route history       | [Singapore and San Francisco](http://localhost:3000/route/SINSFO)                         | Redemptions and blackout dates in both directions                                                                               |
| Monthly redemptions | [Latest](http://localhost:3000/month) or [April 2024](http://localhost:3000/month/202404) | Flight details, restrictions, miles and recent frequency                                                                        |
| Insights            | [Business to Singapore](http://localhost:3000/insights?direction=to&cabin=J)              | Network trends, rankings and blackout analysis                                                                                  |
| About the data      | [Help](http://localhost:3000/help)                                                        | Archive coverage, sources, SilkAir, [Changelog](http://localhost:3000/changelog) and [Feedback](http://localhost:3000/feedback) |

A route has one address for both directions. Singapore comes first where applicable. Other pairs use alphabetical city order. For example, `/route/SFOSIN` redirects to `/route/SINSFO` and `/route/HNDSIN` to `/route/SINTYO`. Lowercase and mixed-case codes also work. Each static page declares its canonical URL. The sitemap lists the city pairs and recorded travel months.

The previous `/route` directory now opens Explore. `/analysis` opens Insights, `/help` opens About the data and the five `/v3` preview links redirect to their public equivalents. Saved filters are applied in the browser. For example, `/route/SFOSIN?flightClass=J&year=2024` becomes `/route/SINSFO?cabin=J&period=202401-202412`. Older links with multiple search terms or non-consecutive years keep their selections until you change or clear the corresponding filter.

## Exploring the archive

- Press `/` to search by city, country, IATA code or city pair. Route history rows can also be opened in a new tab.
- Explore and individual routes default to Post-COVID, from April 2022 through the latest recorded month. Reset returns to this period. Shared links can specify another period, including [the full archive](http://localhost:3000/?period=all).
- Try [Last 24 months](http://localhost:3000/?period=24) on a desktop and a phone. The chart and monthly pills show the whole period when it fits. Otherwise, use the arrows or month selector to browse up to 12 months at a time. Route totals and rankings always cover all selected travel months.
- [Beijing](http://localhost:3000/route/SINBJS?period=24) groups PEK and PKX. Select a cabin or calendar month, then open a redemption to see the flight numbers and restrictions.
- [Johannesburg in April 2024](http://localhost:3000/route/SINJNB?period=202404-202404&cabin=Y) shows how a fully blocked month can belong to a promotion spanning two months.
- Monthly redemptions opens on the latest recorded month. Use the month picker, arrows or trend chart to change months. The chart counts each direction and cabin separately and leaves gaps for months without records.
- Rarest first ranks each route and cabin by appearances in the previous 24 recorded months, counting a month once if either direction appeared. Ties favour first listings, then the oldest previous appearance. Last seen looks back through the full archive.
- Open [April 2024](http://localhost:3000/month/202404?route=SINJNB) and hover over, focus or tap a warning to see how many dates were blocked. Select a row for flight details and a link to the route history.
- Insights opens on the full archive. It keeps its own direction, cabin and period filters. Try [Business to Singapore](http://localhost:3000/insights?direction=to&cabin=J). Use the navigation to return to the route or month you were viewing.
- Select a heatmap cell to see matching routes and open a route for flight details. Each city pair counts once a month. Monthly averages include recorded months with zero matches and skip gaps. One-way rankings count months when only one direction matched the cabin filter.
- Open the list of redemptions with over 80% of dates blocked to check the individual flights. Two-month promotions are marked separately.
- Changes in route frequency compares the final two consecutive 12-month periods in the selected range. All 24 calendar months must have records. Each list shows up to ten routes with a change of at least three months. Select a route to see the comparison period in Explore.
- Open **About the data** to visit [Changelog](http://localhost:3000/changelog) or [Feedback](http://localhost:3000/feedback). The back link returns to the last analysis tab with its filters. A direct visit in a new tab defaults to Explore.
- Try drafting feedback, following the back link to check a route and reopening Feedback. The message and optional email stay in memory until a successful submission or a page reload. Sending uses the existing `/api/feedback` endpoint.

The site defaults to flights with an SQ flight number. To see historical SilkAir redemptions, enable them in About the data, then choose Full archive. This preference is stored in the URL.

The functions in `src/common/board/` group the existing archive by city pair. Frequency counts a direction once per recorded travel month. Blackout impact counts each cabin and direction separately. A day is blocked only when every included flight is excluded. The percentages pool calendar dates across matching redemptions. Months without records stay out of the denominators.

Board components live in `src/components/board/`. Theme variables, fonts, controls and responsive layout styles are in `src/app/`.

## How data reaches the site

The existing monthly pipeline copies three inputs into `website/src/static/` before deployment.

- `route-analysis.json` contains both directions, cabin details, flight numbers, blackout dates, network coverage and route notes.
- `month-summary-analysis.json` contains the recorded months, totals and monthly notes.
- `month-order.json` preserves the source order of each month's rows, including ties. Each key joins the two IATA codes and the cabin code, for example `SINSFOJ`.

To refresh the three JSON inputs locally after running the analysis, install the root dependencies and run `npm run update-data-files` from `website/`. This only copies local data. Restart the development server or rebuild after changing the inputs. The existing S3 upload can continue independently.

At development startup and production build time, `scripts/prepare-archive.ts` checks the inputs, encodes one row per redemption and verifies a lossless round trip to the route data. The generated JSON stays out of Git. Next.js bundles it in a shared, content-hashed JavaScript file. Rebuilding after a correction updates the archive and affected pages together.

Next.js prebuilds one page per city pair and the calendar from September 2017 through the latest recorded month. Months without records have explanatory pages and stay out of the recorded dataset. The default view is present in the initial HTML. Changing filters or navigating within Explore and Monthly redemptions uses browser history. Selecting a route and opening Full history each add a history entry so Back can restore the previous view. Only the feedback POST requires a server function.

## Checking a release

Run the production build from `website/`. It uses only the files in that directory and generates the archive before checking types.

```sh
npm run build
npm run typecheck
npm run lint
npm start
```

- Try `/route/SFOSIN?flightClass=J&year=2024`, `/route/sinbjs` and `/v3/month?month=202404&route=SINJNB`. Check the selected filters, route title, Back, Forward and reload.
- In the network panel, check that changing a cabin, period or travel month makes no page or server component requests.
- Check `/month/201711` with and without SilkAir. Open `/month/201709`, `/month/201802` and `/month/202101` to check the different reasons for gaps. Use the arrows to reach a recorded month.
- Try both themes on mobile and desktop. Use a mocked feedback endpoint to check success, failure and retry without sending a real message.
- After updating the archive, compare the latest month with a route from that month and the corresponding heatmap cell in Insights.

## Releasing v3.0.0

When the release date is known, add a `# 3.0.0 - YYYY-MM-DD` entry to `src/docs/changelog.md`. Suggested notes follow.

- See both directions of a route together and compare redemption months with blackout dates across years.
- Browse a month's redemptions and see how often each route and cabin appeared in the previous 24 recorded months.
- Explore seasonal patterns, one-way redemptions and changes in route frequency across the network.

Review the full stack together before merging. Keep the previous deployment available for rollback. After deployment, verify the redirects and check that route and month visits do not invoke page functions. Compare Fast Origin Transfer and active CPU over a full billing cycle with similar traffic, including a monthly release. Browser download sizes and Vercel origin transfer measure different traffic.

## Tech stack

- Next.js 15 and React 19
- Tailwind CSS
- Vercel
