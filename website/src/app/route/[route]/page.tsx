import { getCityPairs } from '@/common/board/route-pairs';
import { getPageTitle } from '@/common/board/urls';
import { Explore } from '@/components/board/explore';
import archive from '@/static/archive.generated.json';
import type { Metadata } from 'next';

export const dynamicParams = false;

const pairs = getCityPairs(archive.routes);

export function generateStaticParams() {
  return Array.from(pairs.keys(), (route) => ({ route }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ route: string }>;
}): Promise<Metadata> {
  const { route } = await params;
  const pair = pairs.get(route);
  if (!pair) return {};
  return {
    title: getPageTitle('/', pair),
    alternates: { canonical: '/route/' + route },
  };
}

export default function RoutePage() {
  return <Explore />;
}
