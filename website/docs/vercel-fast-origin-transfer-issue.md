# Why KFSEAnalysis exceeded Vercel's Fast Origin Transfer allowance

**28 Dec 2026** | [v3 Phase 1, PR #1](https://github.com/ruibinch/spontaneous-escapes-stalker/pull/1)

Fast Origin Transfer fell **94.6%** on the first full day after Phase 1, from a daily average of 675.4 MB to 36.7 MB. The site handled 28.3% more requests that day.

## Issue

Vercel alerted us when KFSEAnalysis reached 156% of the [Hobby plan's 10 GB allowance](https://vercel.com/docs/plans/hobby). We upgraded to Pro at US$20 per month to keep the site available. The completed billing period from 19 Nov to 18 Dec 2026 recorded **16.53 GB** of Fast Origin Transfer.

[Vercel tracks two kinds of transfer](https://vercel.com/docs/manage-cdn-usage). Fast Origin Transfer covers traffic between Vercel's CDN and services such as server functions and the data cache. Fast Data Transfer covers traffic between the CDN and visitors. Visitors used only 7.32 GB of the 100 GB Fast Data Transfer allowance that month.

## Root cause

The archive changes roughly once a month, but Next.js rendered route and month pages on every request. Static JSON files still led to repeated server work.

- Opening `/route/SINSFO` sent the browser the entire route archive twice, once with historical SilkAir flights and once without. The same happened for every other route.
- Opening a recorded month fetched its JSON from CloudFront during rendering and passed both versions of the month's redemptions to the browser.
- Changing a filter triggered a Next.js navigation that could transfer the same data again. In a local production build, selecting Business on `/route/SINSFO` made the browser download another 327 KB of compressed server component data.

Route pages accounted for 97% of the Fast Origin Transfer attributed to production functions in Vercel's 21 to 28 Dec metrics. This made repeated route rendering the largest source of function traffic.

## Fix

[Phase 1](https://github.com/ruibinch/spontaneous-escapes-stalker/commit/d1031171b41308c565c577ca8e203639e641c280) went live on 26 Dec at 8:20 am Singapore time. It kept JSON as the source format and changed how the site delivers the data.

1. [The build script](../scripts/prepare-archive.ts) combines the local inputs into one compact archive, stores each redemption once and verifies that decoding it reproduces the original route data. Next.js bundles the archive in a shared, cacheable file.
2. Next.js prebuilds route and month pages with `generateStaticParams`. The CDN can serve them directly, including pages explaining gaps in the archive. Monthly pages no longer fetch JSON from CloudFront at request time.
3. The browser applies filters, excludes SilkAir flights by default and updates the URL through browser history. Only feedback submissions need a server function.

New redemptions and corrections now require a [rebuild and deployment](../README.md#how-data-reaches-the-site).

## Results

Vercel's [billing dates use Pacific time](https://vercel.com/docs/cli/usage). Phase 1 went live on 25 Dec Pacific time, so we excluded that day. We also excluded 27 Dec because it was incomplete and included the full v3 rollout.

| KFSEAnalysis project usage | 19 to 24 Dec daily average | 26 Dec | Change |
| --- | ---: | ---: | ---: |
| Fast Origin Transfer | 675.4 MB | 36.7 MB | −94.6% |
| Fast Origin Transfer per 1,000 edge requests | 284.3 MB | 12.0 MB | −95.8% |
| Fast Data Transfer | 261.9 MB | 72.3 MB | −72.4% |
| Edge requests | 2,376 | 3,049 | +28.3% |
| Function invocations | 741 | 0 | −100% |
| ISR reads | 45,601 | 4,797 | −89.5% |

We calculated transfer per 1,000 requests from each period's total bytes and total edge requests. This accounts for the difference in traffic volume.

Vercel's production metrics also show how the CDN served route and month requests. We grouped requests by deployment from 23 Dec at 16:00 UTC through 28 Dec at 07:03 UTC. The deployments were live for different lengths of time.

| Deployment | Cache hits | Served from static storage | Cache misses |
| --- | ---: | ---: | ---: |
| Before Phase 1 (`1d7b0f3`) | 0 | 0 | 1,495 |
| Phase 1 (`d103117`) | 661 | 323 | 0 |

All 984 requests on the Phase 1 deployment came from [cache or static storage](https://vercel.com/docs/headers/response-headers). Vercel recorded no production function invocations for that deployment.
