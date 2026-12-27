'use client';

import {
  defaultFilters,
  getFilterQuery,
  getSharedParams,
  type BoardFilters,
} from '@/common/board/filters';
import {
  getMonthlyRedemptions,
  monthlySortOptions,
  type MonthlySort,
} from '@/common/board/monthly';
import { postCovidStart } from '@/common/board/periods';
import { getPairStats } from '@/common/board/redemption-stats';
import type { RoutePair } from '@/common/board/route-pairs';
import { RefreshIcon } from '@/components/icons/refresh';
import Link from 'next/link';
import { useState } from 'react';
import { Icon, Select } from './controls';
import { RegionAndCabinFilters } from './filters';
import { BoardHeader } from './header';
import { MonthPicker } from './month-picker';
import { MonthlyTable } from './monthly-table';
import { MonthlyTrend } from './monthly-trend';
import { RedemptionDetails } from './redemptions';
import { Search } from './search';
import { latestMonth, recordedMonths, useArchive } from './use-board';

function useMonthlyBoard() {
  const { searchParams, filters, pairs, pair } = useArchive();
  const requested = searchParams.get('month') ?? '';
  const month = recordedMonths.includes(requested) ? requested : latestMonth;
  const order = searchParams.get('sort') ?? '';
  const sort = Object.hasOwn(monthlySortOptions, order)
    ? (order as MonthlySort)
    : 'rare';

  function update(
    changes: Partial<BoardFilters> & {
      month?: string;
      monthSort?: MonthlySort;
    },
  ) {
    const params = getSharedParams({ ...filters, ...changes });
    params.set('month', changes.month ?? month);
    const nextSort = changes.monthSort ?? sort;
    if (nextSort !== 'rare') params.set('sort', nextSort);
    window.history.replaceState(
      null,
      '',
      window.location.pathname + '?' + params,
    );
  }

  const reset = () =>
    update({
      ...defaultFilters,
      includeSilkAir: filters.includeSilkAir,
      monthSort: 'rare',
    });
  return { filters, pairs, pair, update, reset, month, sort };
}

export function MonthlyRedemptions() {
  const board = useMonthlyBoard();
  const { filters, pairs, update, reset, month, sort } = board;
  const [selected, setSelected] = useState<RoutePair>();
  const { rows, counts, routes, priorMonths } = getMonthlyRedemptions(
    pairs,
    recordedMonths,
    month,
    filters,
    sort,
  );
  const total = counts[month];
  const travelMonth = { month, onChange: (month: string) => update({ month }) };
  const historyHref = (pair?: RoutePair) =>
    '/v3' +
    getFilterQuery({
      ...defaultFilters,
      route: pair?.code ?? filters.route,
      country: pair ? '' : filters.country,
      regions: pair ? [] : filters.regions,
      cabins: filters.cabins,
      includeSilkAir: filters.includeSilkAir,
      period: month < postCovidStart ? 'all' : defaultFilters.period,
    });

  return (
    <div className="board">
      <BoardHeader monthly filters={filters} update={update} />
      <main className="monthly">
        <div className="monthly-intro">
          <div>
            <h1>Monthly redemptions</h1>
            <p role="status">
              {total} redemption{total === 1 ? '' : 's'}
              {routes > 1 && ' across ' + routes + ' routes'}
              {filters.includeSilkAir && ' including SilkAir'}
            </p>
          </div>
          <MonthPicker {...travelMonth} />
        </div>
        <div className="monthly-filters">
          <div>
            <span className="field-label">Destination</span>
            <Search board={board} title="Select destination" />
          </div>
          <RegionAndCabinFilters filters={filters} update={update} />
          <button
            className="text-link"
            aria-label="Reset filters"
            onClick={reset}
          >
            <RefreshIcon /> Reset
          </button>
        </div>
        <MonthlyTrend {...travelMonth} counts={counts} />
        {rows.length ? (
          <>
            <div className="month-order">
              <p>
                {!priorMonths
                  ? 'This is the first recorded month.'
                  : sort === 'both'
                  ? 'Routes with redemptions in both directions in the same cabin appear first.'
                  : 'Each prior month counts once if the same cabin was listed in either direction.'}
              </p>
              <Select
                label="Sort monthly redemptions"
                value={sort}
                options={monthlySortOptions}
                icon={<Icon name="sort" size={15} />}
                onChange={(monthSort) => update({ monthSort })}
              />
            </div>
            <MonthlyTable
              rows={rows}
              priorMonths={priorMonths}
              onSelect={setSelected}
            />
          </>
        ) : (
          <div className="panel empty mt-4">
            <h2>No matching redemptions this month</h2>
            <p>Choose another month or clear your filters.</p>
            <button className="primary" onClick={reset}>
              Clear filters
            </button>
            <Link className="text-link" href={historyHref()} prefetch={false}>
              View history
            </Link>
          </div>
        )}
        {selected && (
          <RedemptionDetails
            month={month}
            stats={getPairStats(selected, [month], {
              cabins: filters.cabins,
              hideBlocked: false,
            })}
            historyHref={historyHref(selected)}
            onClose={() => setSelected(undefined)}
          />
        )}
      </main>
    </div>
  );
}
