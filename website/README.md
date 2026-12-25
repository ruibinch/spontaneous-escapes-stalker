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
