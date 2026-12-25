'use client';
import { getMonthsList } from '@/common/get-data-time-range';
import { MissingMonthData } from '@/components/by-month/missing-month-data';
import { PageNotFoundIllustration } from '@/components/icons/page-not-found';
import { useMounted } from '@/hooks/use-mounted';
import { usePathname } from 'next/navigation';
import RouteNotFound from './route/[route]/not-found';

export default function NotFound() {
  // A single static 404 handles unknown URLs without running a page function.
  const pathname = usePathname();
  const mounted = useMounted();
  const month = pathname.match(/^\/month\/([^/]+)$/)?.[1];
  if (mounted && month) {
    return <MissingMonthData monthsList={getMonthsList()} month={month} />;
  }
  if (mounted && /^\/route\/[^/]+$/.test(pathname)) {
    return <RouteNotFound />;
  }

  return (
    <div className="flex flex-col mt-8 gap-16 items-center justify-center">
      <PageNotFoundIllustration className="w-2/3 h-2/3" />

      <h1 className="text-2xl font-semibold">Page not found</h1>
    </div>
  );
}
