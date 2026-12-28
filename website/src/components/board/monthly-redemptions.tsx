'use client';

import { trackEvent } from '@/analytics';
import { trackDetails } from '@/analytics/board';
import {
  defaultFilters,
  getExploreHref,
  getSharedParams,
  type BoardFilters,
} from '@/common/board/filters';
import {
  getMonthlyRedemptions,
  monthlySortOptions,
  type MonthlySort,
} from '@/common/board/monthly';
import { monthLabel, postCovidStart } from '@/common/board/periods';
import { getPairStats } from '@/common/board/redemption-stats';
import type { RoutePair } from '@/common/board/route-pairs';
import { getPageHref } from '@/common/board/urls';
import { MONTHS_WITH_NO_REDEMPTION } from '@/common/months-data-info';
import { RefreshIcon } from '@/components/icons/refresh';
import Link from 'next/link';
import { useState } from 'react';
import { Icon, Select } from './controls';
import { RegionAndCabinFilters } from './filters';
import { BoardHeader } from './header';
import { MonthPicker, type TravelMonthProps } from './month-picker';
import { MonthlyTable, PriorMonths } from './monthly-table';
import { MonthlyTrend } from './monthly-trend';
import { RedemptionDetails } from './redemptions';
import { Search } from './search';
import { latestMonth, recordedMonths, useArchive } from './use-board';

function useMonthlyBoard() {
  const { searchParams, filters, pairs, pair } = useArchive();
  const month = searchParams.get('month') || latestMonth;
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
    window.history.replaceState(null, '', getPageHref('/month', params));
  }

  const reset = (source: 'filters' | 'empty') => {
    const next = { ...defaultFilters, includeSilkAir: filters.includeSilkAir };
    if (
      getSharedParams(filters).toString() !==
        getSharedParams(next).toString() ||
      sort !== 'rare'
    )
      trackEvent(['resetFilters'], { source, month });
    update({ ...next, monthSort: 'rare' });
  };
  return { filters, pairs, pair, update, reset, month, sort };
}

export function MonthlyRedemptions() {
  const board = useMonthlyBoard();
  const { filters, pairs, update, reset, month, sort } = board;
  const [selected, setSelected] = useState<RoutePair>();
  const travelMonth: TravelMonthProps = {
    month,
    onChange: (value, source) => {
      if (month === value) return;
      trackEvent(['travelMonth'], {
        month: value,
        source,
        latest: value === latestMonth,
      });
      update({ month: value });
    },
  };
  if (!recordedMonths.includes(month)) {
    const paused = month >= '202004' && month <= '202203';
    const reason = MONTHS_WITH_NO_REDEMPTION.includes(month)
      ? 'No redemptions'
      : 'Missing records';
    return (
      <div className="board">
        <BoardHeader filters={filters} update={update} />
        <main className="monthly">
          <div className="monthly-intro">
            <h1>Monthly redemptions</h1>
            <MonthPicker {...travelMonth} />
          </div>
          <section className="panel empty mt-4">
            <h2>
              {paused
                ? 'Spontaneous Escapes was paused'
                : reason + ' for ' + monthLabel(month, true)}
            </h2>
            <p>
              {paused
                ? 'There were no releases from April 2020 to March 2022 due to COVID-19.'
                : 'This month is excluded from the archive totals.'}
            </p>
            <button
              className="primary"
              onClick={() => travelMonth.onChange(latestMonth, 'latest')}
            >
              View latest month
            </button>
          </section>
        </main>
      </div>
    );
  }
  const { rows, counts, routes, priorMonths } = getMonthlyRedemptions(
    pairs,
    recordedMonths,
    month,
    filters,
    sort,
  );
  const total = counts[month];
  const historyHref = (pair?: RoutePair) =>
    getExploreHref({
      ...defaultFilters,
      route: pair?.code ?? filters.route,
      country: pair ? '' : filters.country,
      searchTerms: pair ? [] : filters.searchTerms,
      regions: pair ? [] : filters.regions,
      cabins: filters.cabins,
      includeSilkAir: filters.includeSilkAir,
      period: month < postCovidStart ? 'all' : defaultFilters.period,
    });

  return (
    <div className="board">
      <BoardHeader filters={filters} update={update} />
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
            <Search
              board={board}
              title="Select destination"
              otherRoutesLabel="Non-Singapore routes"
            />
          </div>
          <RegionAndCabinFilters filters={filters} update={update} />
          <button
            className="text-link"
            aria-label="Reset filters"
            onClick={() => reset('filters')}
          >
            <RefreshIcon /> Reset
          </button>
        </div>
        <MonthlyTrend {...travelMonth} counts={counts} />
        {rows.length ? (
          <>
            <div className="month-order">
              <PriorMonths count={priorMonths} />
              <Select
                label="Sort monthly redemptions"
                value={sort}
                options={monthlySortOptions}
                icon={<Icon name="sort" size={15} />}
                onChange={(monthSort) => {
                  trackEvent(['sort'], { sort: monthSort });
                  update({ monthSort });
                }}
              />
            </div>
            <MonthlyTable
              rows={rows}
              priorMonths={priorMonths}
              onSelect={({ pair, cabin, frequency, outbound, inbound }) => {
                trackDetails('monthly', pair.code, month, {
                  cabin,
                  frequency,
                  priorMonths,
                  warning: !!(
                    outbound?.blackouts.over80Percent ||
                    inbound?.blackouts.over80Percent
                  ),
                  sort,
                  latest: month === latestMonth,
                });
                setSelected(pair);
              }}
            />
          </>
        ) : (
          <div className="panel empty mt-4">
            <h2>No matching redemptions this month</h2>
            <p>Choose another month or clear your filters.</p>
            <button className="primary" onClick={() => reset('empty')}>
              Clear filters
            </button>
            <Link
              className="text-link"
              href={historyHref()}
              prefetch={false}
              onClick={() =>
                trackEvent(['fullHistory'], { source: 'empty', month })
              }
            >
              View route history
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
            history={{ href: historyHref(selected), source: 'monthly' }}
            onClose={() => setSelected(undefined)}
          />
        )}
      </main>
    </div>
  );
}
