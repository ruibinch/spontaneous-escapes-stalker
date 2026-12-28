import {
  PHASE_DEVELOPMENT_SERVER,
  PHASE_PRODUCTION_BUILD,
} from 'next/constants';
import { prepareArchive } from './scripts/prepare-archive';
import { getCityCodes, getCityPairs } from './src/common/board/route-pairs';

export default function nextConfig(phase: string) {
  if (phase !== PHASE_DEVELOPMENT_SERVER && phase !== PHASE_PRODUCTION_BUILD) {
    return {};
  }

  const pairs = getCityPairs(prepareArchive());
  const redirects = new Map<string, string>([
    ['/route', '/'],
    ['/analysis', '/insights'],
    ['/help', '/?about=1'],
    ['/v3', '/'],
    ['/v3/month', '/month'],
    ['/v3/insights', '/insights'],
    ['/v3/changelog', '/changelog'],
    ['/v3/feedback', '/feedback'],
  ]);

  for (const { from, to, code } of Array.from(pairs.values())) {
    for (const a of getCityCodes(from.code)) {
      for (const b of getCityCodes(to.code)) {
        for (const alias of [a + b, b + a]) {
          if (alias !== code)
            redirects.set('/route/' + alias, '/route/' + code);
        }
      }
    }
  }

  return {
    async redirects() {
      return Array.from(redirects, ([source, destination]) => ({
        source,
        destination,
        permanent: true,
      }));
    },
    // Next matches sources case-insensitively. A redirect for a case-only
    // difference would also match the destination and loop.
    async rewrites() {
      return Array.from(pairs.keys(), (code) => ({
        source: '/route/' + code.toLowerCase(),
        destination: '/route/' + code,
      }));
    },
  };
}
