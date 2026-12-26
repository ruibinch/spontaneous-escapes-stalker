'use client';
import { useRouteAnalysis } from '@/hooks/use-route-analysis';
import { MonthSummaryAnalysisEntry } from '@/index';
import summaries from '@/static/month-summary-analysis.json';
import { Divider, cn } from '@heroui/react';
import {
  ArcElement,
  BarElement,
  CategoryScale,
  Chart as ChartJS,
  Legend,
  LineElement,
  LinearScale,
  PointElement,
  Title,
  Tooltip,
} from 'chart.js';
import { PageHeader } from '../common/page-header';
import { SilkairRoutesToggle } from '../common/silkair-routes-toggle';
import { CommonStyles } from '../common/styles';
import { BlackoutPct } from './blackout-pct';
import { ComparisonWithRouteNetwork } from './comparison-with-route-network';

ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  BarElement,
  LineElement,
  ArcElement,
  Title,
  Tooltip,
  Legend,
);

const monthSummaryAnalysisList = summaries as MonthSummaryAnalysisEntry[];

export function AnalysisContent() {
  const routeAnalysisList = useRouteAnalysis();

  return (
    <div>
      <PageHeader title="Analysis" rightComponent={<SilkairRoutesToggle />} />

      <div className={cn(CommonStyles.Page(), 'flex flex-col gap-6')}>
        <ComparisonWithRouteNetwork
          monthSummaryAnalysisList={monthSummaryAnalysisList}
          routeAnalysisList={routeAnalysisList}
        />

        <Divider />
        <BlackoutPct
          monthSummaryAnalysisList={monthSummaryAnalysisList}
          routeAnalysisList={routeAnalysisList}
        />

        {/* TODO: by region drilldown? */}
      </div>
    </div>
  );
}
