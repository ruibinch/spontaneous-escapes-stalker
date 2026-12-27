# KrisFlyer Spontaneous Escapes Analysis Tool (SEAT)

A site for analysing historical KrisFlyer Spontaneous Escapes flight redemptions.

The list of redemptions is scraped from the live and archived versions of the KrisFlyer Spontaneous Escapes page as well as parsing the data published on the MileLion/MainlyMiles blogs for older releases.

## Features

- **Playground**
  - Explore the full dataset of past SE redemptions with filters on:
    - City
    - Country
    - Airport IATA code
    - Region
    - Flight class
    - Month
    - Period range
- **Analysis**
  - Provides analysis on segments of the data, e.g. comparison of SE trends, blackout percentages, and route network coverage
- **View by Month**
  - Explore redemptions for a specific month, with similar accompanying filters as that available on the Playground page
- **View by Route**
  - Drill down on specific city pairs to check how often and when they appeared in Spontaneous Escapes, along with route-specific stats

## Local development

Use Node.js 22.15 or later in the 22.x series. From `website/`, run `npm ci` and `npm run dev`. Open [localhost:3000](http://localhost:3000). Browsing the archive requires no API credentials. Only the feedback endpoint needs the two server-side settings in `.env.sample`.

## v3 preview

Visit [Explore](http://localhost:3000/v3), [Monthly redemptions](http://localhost:3000/v3/month) or [Insights](http://localhost:3000/v3/insights) after starting the development server. The existing site still opens at `/`. The five preview pages are statically generated and excluded from indexing.

- Press `/` to search by city, country, IATA code or city pair. [SFO to SIN](http://localhost:3000/v3?route=SFOSIN) opens the same history as SIN to SFO. Singapore comes first where applicable. Other city pairs use alphabetical city order.
- Explore and individual routes default to Post-COVID, from April 2022 through the latest recorded month. Reset returns to this period. Shared links can specify another period, including [the full archive](http://localhost:3000/v3?period=all).
- Try [Last 24 months](http://localhost:3000/v3?period=24) on a desktop and a phone. The chart and monthly pills show the whole period when it fits. Otherwise, use the arrows or month selector to browse up to 12 months at a time. Route totals and rankings always cover all selected travel months.
- [Beijing](http://localhost:3000/v3?route=SINBJS&period=24) groups PEK and PKX. Select a cabin or calendar month, then open a redemption to see the flight numbers and restrictions.
- [Johannesburg in April 2024](http://localhost:3000/v3?route=SINJNB&period=202404-202404&cabin=Y) shows how a fully blocked month can belong to a promotion spanning two months.
- Monthly redemptions opens on the latest recorded month. Use the month picker, arrows or trend chart to change months. The chart counts each direction and cabin separately and leaves gaps for months without records.
- Rarest first ranks each route and cabin by appearances in the previous 24 recorded months, counting a month once if either direction appeared. Ties favour first listings, then the oldest previous appearance. Last seen looks back through the full archive.
- Open [April 2024](http://localhost:3000/v3/month?month=202404&route=SINJNB) and hover over, focus or tap a warning to see how many dates were blocked. Select a row for flight details and a link to the route history.
- Insights opens on the full archive. It keeps its own direction, cabin and period filters. Try [Business to Singapore](http://localhost:3000/v3/insights?direction=to&cabin=J). Use the navigation to return to the route or month you were viewing.
- Select a heatmap cell to see matching routes and open a route for flight details. Each city pair counts once a month. Monthly averages include recorded months with zero matches and skip gaps. One-way rankings count months when only one direction matched the cabin filter.
- Open the list of redemptions with over 80% of dates blocked to check the individual flights. Two-month promotions are marked separately.
- Changes in route frequency compares the final two consecutive 12-month periods in the selected range. All 24 calendar months must have records. Each list shows up to ten routes with a change of at least three months. Select a route to see the comparison period in Explore.
- Open **About the data** to visit [Changelog](http://localhost:3000/v3/changelog) or [Feedback](http://localhost:3000/v3/feedback). The back link returns to the last analysis tab with its filters. A direct visit in a new tab defaults to Explore.
- Try drafting feedback, following the back link to check a route and reopening Feedback. The message and optional email stay in memory until a successful submission or a page reload. Sending uses the existing `/api/feedback` endpoint.

The preview defaults to flights with an SQ flight number. To see historical SilkAir redemptions, enable them in About the data, then choose Full archive. The preview keeps this choice and the filters in the URL, independent of the current site's saved settings.

The functions in `src/common/board/` group the existing archive by city pair. Frequency counts a direction once per recorded travel month. Blackout impact counts each cabin and direction separately. A day is blocked only when every included flight is excluded. The percentages pool calendar dates across matching redemptions. Months without records stay out of the denominators.

Board components live in `src/components/board/`. Theme variables, fonts, controls and responsive layout styles are scoped to the preview in `src/app/v3/`.

### Preparing v3.0.0 for release

1. Review the About text and add a dated entry to `src/docs/changelog.md` when the release date is known. Both versions read the same file. Use a `# 3.0.0 - YYYY-MM-DD` heading followed by one `- ` line per change.
2. Switch the public routes together. Keep links to `/changelog` and `/feedback` working and map `/analysis` to Insights. Check existing route links in both directions, lowercase codes, airport aliases and `flightClass` filters. Preserve the explanations for missing months such as `/month/201709` and `/month/202101`. The preview month picker only offers recorded months.
3. Remove the preview indexing restriction from the public pages. Verify direct loads, browser Back and Forward, theme switching and the static build. Check the feedback success and retry paths with a mocked endpoint before using a live inbox.
4. Keep the previous deployment available for rollback. After a monthly update, compare the latest month with the same redemptions in Explore and Insights, then check origin transfer and CPU over a full billing cycle.

Draft release notes for v3.0.0

- See both directions of a route together and compare redemption months with blackout dates across years.
- Browse a month's redemptions and see how often each route and cabin appeared in the previous 24 recorded months.
- Explore seasonal patterns, one-way redemptions and changes in route frequency across the network.

## How data reaches the site

The existing monthly pipeline copies three inputs into `website/src/static/` before deployment.

- `route-analysis.json` contains both directions, cabin details, flight numbers, blackout dates, network coverage and route notes.
- `month-summary-analysis.json` contains the recorded months, totals and monthly notes.
- `month-order.json` preserves the source order of each month's rows, including ties. Each key joins the two IATA codes and the cabin code, for example `SINSFOJ`.

The timestamp in `.latest-redemption-at` controls the new release notice. To refresh the three JSON inputs locally after running the analysis, install the root dependencies and run `npm run update-data-files` from `website/`. This only copies local data. Restart the development server or rebuild after changing the inputs. The existing S3 upload can continue independently.

At development startup and production build time, `scripts/prepare-archive.ts` checks the inputs, encodes one row per redemption and verifies a lossless round trip to the route data. The generated JSON stays out of Git. Next.js bundles it in a shared, content-hashed JavaScript file. Rebuilding after a correction updates the archive and affected pages together.

Next.js prebuilds directional route pages and the calendar from September 2017 through the latest recorded month. Months without records have explanatory pages and stay out of the recorded dataset. The default view is present in the initial HTML. The browser applies URL filters and saved SilkAir preferences after hydration. Filter changes replace the current history entry, preserving shareable links without fetching another page. The feedback POST remains a server endpoint.

## Verification

Run these commands from `website/`. The production build uses only the files in that directory.

```sh
npm run typecheck
npm run lint
npm run build
npm start
```

For a local smoke test, open `/route/SINSFO?flightClass=J`, change the year, reset, then navigate to a month and back. In the browser network panel, filter changes should make no page or server component requests. Check `/month/201711` with and without SilkAir entries and `/month/202101` for a gap.

After deployment, check that route and month visits no longer invoke page functions. Compare Fast Origin Transfer and active CPU across similar traffic periods including a monthly release. Browser download sizes and Vercel origin transfer measure different traffic.

## Tech stack

- Next.js 15 and React 19
- Tailwind CSS
- Chart.js via react-chartjs-2
- Vercel
