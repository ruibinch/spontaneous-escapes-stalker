import {
  PHASE_DEVELOPMENT_SERVER,
  PHASE_PRODUCTION_BUILD,
} from 'next/constants';
import { prepareArchive } from './scripts/prepare-archive';

export default function nextConfig(phase: string) {
  if (phase === PHASE_DEVELOPMENT_SERVER || phase === PHASE_PRODUCTION_BUILD) {
    const routes = prepareArchive();
    return {
      // Next matches rewrite sources case-insensitively. Keep old bookmarks
      // working while generating only the uppercase route pages.
      async rewrites() {
        return routes.map((route) => ({
          source: `/route/${route.toLowerCase()}`,
          destination: `/route/${route}`,
        }));
      },
    };
  }
  return {};
}
