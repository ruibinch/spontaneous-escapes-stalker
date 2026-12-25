import { ByRouteContent } from '@/components/by-route/content';
import { SearchParamsContextProvider } from '@/contexts/search-params-context';
import archive from '@/static/archive.generated.json';
import { notFound } from 'next/navigation';

type ByRouteParams = Promise<{ route: string }>;

export const dynamicParams = false;

export function generateStaticParams() {
  return archive.routes.map(({ originIata, destinationIata }) => ({
    route: originIata + destinationIata,
  }));
}

export default async function ByRoute({ params }: { params: ByRouteParams }) {
  const { route } = await params;
  const routeAnalysisEntry = archive.routes.find(
    ({ originIata, destinationIata }) => originIata + destinationIata === route,
  );
  if (!routeAnalysisEntry) {
    notFound();
  }

  const { origin, destination, originIata, destinationIata } =
    routeAnalysisEntry;
  return (
    <SearchParamsContextProvider>
      <ByRouteContent
        routeMetadata={{ origin, destination, originIata, destinationIata }}
      />
    </SearchParamsContextProvider>
  );
}
