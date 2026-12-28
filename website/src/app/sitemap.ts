import { getCityPairs } from '@/common/board/route-pairs';
import { siteUrl, tabs } from '@/common/board/urls';
import archive from '@/static/archive.generated.json';
import type { MetadataRoute } from 'next';

export default function sitemap(): MetadataRoute.Sitemap {
  const pairs = getCityPairs(archive.routes);
  return [
    ...Object.keys(tabs),
    '/changelog',
    '/feedback',
    ...Array.from(pairs.keys(), (code) => '/route/' + code),
    ...Object.keys(archive.months).map((month) => '/month/' + month),
  ].map((path) => ({ url: siteUrl + path }));
}
