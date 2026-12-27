import {
  eligibleDayThresholds,
  getBlackoutImpact,
} from '@/common/board/blackouts';
import { getPairStats, type PairStats } from '@/common/board/redemption-stats';
import { cabins, directions, type RoutePair } from '@/common/board/route-pairs';
import { monthLabel } from '@/common/board/periods';
import { flightClassCodeToName } from '@/components/common/flight-class-code-to-name';
import { ComparisonRow, Meter } from './comparison-row';
import { FlightCodes, Fraction } from './controls';
import { MonthlyHeatmap } from './monthly-heatmap';
import { RedemptionTable } from './redemptions';
import type { Board } from './use-board';

function Comparisons({ board, stats }: { board: Board; stats: PairStats }) {
  const { months, filters, update } = board;
  const { pair } = stats;
  return (
    <div className="comparisons">
      <section className="panel">
        <h2>Months with redemptions</h2>
        <div className="direction-totals">
          {directions.map((d) => {
            const { last } = stats[d];
            return (
              <div className={d} key={d}>
                <span className="flex items-center gap-2">
                  <i className={'marker ' + d} />
                  <FlightCodes pair={pair} direction={d} />
                </span>
                <Fraction count={stats[d].months.size} total={months.length} />
                <small>
                  {last
                    ? 'Last listed ' + monthLabel(last)
                    : 'No redemption in period'}
                </small>
              </div>
            );
          })}
        </div>
      </section>
      <section className="panel">
        <ComparisonRow
          title={
            <span role="heading" aria-level={2} className="cabin-heading">
              By cabin
            </span>
          }
        >
          {(d) => <FlightCodes pair={pair} direction={d} />}
        </ComparisonRow>
        {cabins.map((cabin) => {
          const all = getPairStats(pair, months, {
            ...filters,
            cabins: [cabin],
          });
          const selected = filters.cabins.includes(cabin);
          return (
            <button
              key={cabin}
              aria-pressed={selected}
              className={
                'cabin-row' +
                (filters.cabins.length && !selected ? ' muted' : '')
              }
              onClick={() =>
                update({
                  cabins:
                    selected && filters.cabins.length === 1 ? [] : [cabin],
                })
              }
            >
              <ComparisonRow
                title={
                  <span data-cabin={cabin}>{flightClassCodeToName[cabin]}</span>
                }
              >
                {(d) => (
                  <Meter count={all[d].months.size} total={months.length} />
                )}
              </ComparisonRow>
            </button>
          );
        })}
      </section>
    </div>
  );
}

function BlackoutImpact({ stats }: { stats: PairStats }) {
  const impact = {
    outbound: getBlackoutImpact(stats.outbound.rows),
    inbound: getBlackoutImpact(stats.inbound.rows),
  };
  return (
    <section className="panel">
      <h2>Blackout impact</h2>
      <p>
        Each cabin and travel month counts as one redemption per direction. A
        date is eligible if at least one listed flight falls outside the
        blackout.
      </p>
      <ComparisonRow title="Redemptions">
        {(d) => <FlightCodes pair={stats.pair} direction={d} />}
      </ComparisonRow>
      {eligibleDayThresholds.map((threshold, i) => (
        <ComparisonRow
          key={threshold}
          title={'≥ ' + threshold + ' eligible travel dates'}
        >
          {(d) => (
            <Meter count={impact[d].eligible[i]} total={impact[d].count} />
          )}
        </ComparisonRow>
      ))}
    </section>
  );
}

export function RouteSummary({
  pair,
  board,
}: {
  pair: RoutePair;
  board: Board;
}) {
  const { months, filters, showFullHistory } = board;
  const stats = getPairStats(pair, months, filters);
  const hasFlights = pair.outbound.length + pair.inbound.length > 0;
  return (
    <div className="route-summary">
      <Comparisons board={board} stats={stats} />
      {stats.either.size ? (
        <>
          <MonthlyHeatmap board={board} stats={stats} />
          <BlackoutImpact stats={stats} />
          <RedemptionTable stats={stats} />
        </>
      ) : (
        <div className="panel empty" role="status">
          <h2>No redemptions in either direction</h2>
          <button
            className="text-link"
            onClick={() =>
              showFullHistory({
                cabins: [],
                hideBlocked: false,
                includeSilkAir: filters.includeSilkAir || !hasFlights,
              })
            }
          >
            {hasFlights
              ? 'Show full history for all cabins'
              : 'Show historical SilkAir redemptions'}
          </button>
        </div>
      )}
    </div>
  );
}
