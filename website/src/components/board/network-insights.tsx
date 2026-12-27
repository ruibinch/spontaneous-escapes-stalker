'use client';

import {
  defaultFilters,
  getFilterQuery,
  getSharedParams,
  periodOptions,
  type BoardFilters,
} from '@/common/board/filters';
import {
  directionOptions,
  getNetwork,
  type NetworkDirection,
  type InsightSelection,
} from '@/common/board/insights';
import { getPeriodMonths, periodLabel } from '@/common/board/periods';
import { getPairStats } from '@/common/board/redemption-stats';
import type { RoutePair } from '@/common/board/route-pairs';
import { useState } from 'react';
import { Select } from './controls';
import { CabinFilter, PeriodControl } from './filters';
import { BoardHeader } from './header';
import { NetworkBlackouts } from './network-blackouts';
import { NetworkCalendar } from './network-calendar';
import { NetworkRankings } from './network-rankings';
import { RedemptionDetails } from './redemptions';
import { recordedMonths, useArchive } from './use-board';

export function NetworkInsights() {
  const { pairs, filters: shared, searchParams } = useArchive();
  const [selected, setSelected] = useState<InsightSelection>();
  const requested = searchParams.get('direction');
  const direction =
    requested === 'from' || requested === 'to' ? requested : 'all';
  const filters = {
    ...defaultFilters,
    includeSilkAir: shared.includeSilkAir,
    cabins: shared.cabins,
    period:
      searchParams.get('period') === shared.period ? shared.period : 'all',
  };
  const { period, cabins, includeSilkAir } = filters;
  const months = getPeriodMonths(recordedMonths, period);
  const network = getNetwork(pairs, months, cabins, direction);
  const custom = !Object.hasOwn(periodOptions, period);
  const [first, last] = custom
    ? period.split('-')
    : [months[0], months[months.length - 1]];

  function update(
    changes: Partial<BoardFilters> & { direction?: NetworkDirection },
  ) {
    const reset = changes.includeSilkAir !== undefined;
    const next = { ...filters, ...changes };
    const params = getSharedParams(next);
    const scope = changes.direction ?? direction;
    if (!reset && scope !== 'all') params.set('direction', scope);
    if (!reset && next.period !== 'all') params.set('period', next.period);
    window.history.replaceState(
      null,
      '',
      window.location.pathname + (params.size ? '?' + params : ''),
    );
  }

  const historyHref = (pair: RoutePair, range = period) =>
    '/v3' + getFilterQuery({ ...filters, period: range, route: pair.code });

  return (
    <div className="board">
      <BoardHeader filters={filters} update={update} />
      <main className="network">
        <div className="network-top">
          <div>
            <h1>Network insights</h1>
            <p role="status">
              {network.routes.length} route
              {network.routes.length === 1 ? '' : 's'} across {months.length}{' '}
              recorded month{months.length === 1 ? '' : 's'}
              {months.length > 0 &&
                (custom || period === 'post-covid') &&
                (first === last
                  ? ' in ' + periodLabel(months)
                  : ' from ' + periodLabel([first, last]))}
              {includeSilkAir && ' including SilkAir'}
            </p>
          </div>
          <div className="network-filters">
            <div>
              <span className="field-label">Direction</span>
              <Select
                label="Direction"
                value={direction}
                options={directionOptions}
                onChange={(direction) => update({ direction })}
              />
            </div>
            <CabinFilter filters={filters} update={update} />
            <PeriodControl filters={filters} update={update} />
          </div>
        </div>
        {months.length ? (
          <>
            <NetworkCalendar
              network={network}
              cabins={cabins}
              first={first}
              last={last}
              direction={direction}
              onSelect={setSelected}
            />
            {network.routes.length ? (
              <>
                <NetworkBlackouts
                  blackouts={network.blackouts}
                  onSelect={setSelected}
                />
                <NetworkRankings
                  routes={network.routes}
                  months={months}
                  last={last}
                  direction={direction}
                  historyHref={historyHref}
                />
              </>
            ) : (
              <div className="panel empty">
                <h2>No matching redemptions</h2>
                <p>Try another cabin, direction or period.</p>
              </div>
            )}
          </>
        ) : (
          <div className="panel empty">
            <h2>No records for this period</h2>
            <button
              className="primary"
              onClick={() => update({ period: 'all' })}
            >
              Show full history
            </button>
          </div>
        )}
        {selected && (
          <RedemptionDetails
            month={selected.month}
            stats={getPairStats(selected.pair, [selected.month], {
              cabins: selected.cabin ? [selected.cabin] : cabins,
              hideBlocked: false,
            })}
            historyHref={historyHref(selected.pair)}
            onClose={() => setSelected(undefined)}
          />
        )}
      </main>
    </div>
  );
}
