import { excludeSilkairFlightsFromRouteAnalysis } from '@/common/exclude-silkair-flights';
import { decodeRoutes } from '@/common/redemption-archive';
import { useSilkairRoutesToggleContext } from '@/contexts/silkair-routes-toggle-context';
import archive from '@/static/archive.generated.json';
import { useMemo } from 'react';

const routeAnalysisListFull = decodeRoutes(archive);

export const useRouteAnalysis = () => {
  const { showSilkairRoutes } = useSilkairRoutesToggleContext();

  return useMemo(
    () =>
      showSilkairRoutes
        ? routeAnalysisListFull
        : excludeSilkairFlightsFromRouteAnalysis(routeAnalysisListFull),
    [showSilkairRoutes],
  );
};
