import { trackEvent } from '@/analytics';
import { trackHistory } from '@/analytics/board';
import {
  getExploreHref,
  matchesSearch,
  sortOptions,
  type BoardFilters,
} from '@/common/board/filters';
import {
  getTimelineLayout,
  monthLabel,
  periodLabel,
} from '@/common/board/periods';
import { getPairStats, type PairStats } from '@/common/board/redemption-stats';
import { directions } from '@/common/board/route-pairs';
import { CalendarIcon } from '@/components/icons/calendar';
import { ChevronLeftIcon } from '@/components/icons/chevron-left';
import { ChevronRightIcon } from '@/components/icons/chevron-right';
import Link from 'next/link';
import { useCallback, useState } from 'react';
import {
  DestinationChart,
  Legend,
  MonthAxis,
  labels,
} from './destination-chart';
import { Fraction, Icon, Select } from './controls';
import type { Board } from './use-board';

function useWidth() {
  const [width, setWidth] = useState(0);
  const ref = useCallback((element: HTMLDivElement | null) => {
    if (!element) return;
    const observer = new ResizeObserver(([entry]) =>
      setWidth(entry.contentRect.width),
    );
    observer.observe(element);
    return () => observer.disconnect();
  }, []);
  return [ref, width] as const;
}

function WindowControl({ board }: { board: Board }) {
  const { index, months, update, windows } = board;
  function selectWindow(window: number) {
    trackEvent(['timeline'], { window });
    update({ window });
  }
  return (
    <div className="window-control panel">
      <span className="flex items-center gap-2" aria-live="polite">
        <CalendarIcon width={16} height={16} />
        Chart and timeline
        <small>
          {windows[index].length} of {months.length} months
        </small>
      </span>
      <div className="flex items-center">
        <button
          className="icon-button"
          aria-label="Earlier months"
          disabled={!windows[index + 1]}
          onClick={() => selectWindow(index + 1)}
        >
          <ChevronLeftIcon />
        </button>
        <Select
          label="Months shown"
          value={String(index)}
          onChange={(v) => selectWindow(+v)}
          options={Object.fromEntries(
            windows.map((w, i) => [i, periodLabel(w)]),
          )}
        />
        <button
          className="icon-button"
          aria-label="Later months"
          disabled={!index}
          onClick={() => selectWindow(index - 1)}
        >
          <ChevronRightIcon />
        </button>
      </div>
    </div>
  );
}

function sortValue(entry: PairStats, sort: BoardFilters['sort']) {
  if (sort === 'from') return entry.outbound.months.size;
  if (sort === 'to') return entry.inbound.months.size;
  if (sort === 'both') return entry.both.size;
  return 0;
}

export function RouteOverview({ board }: { board: Board }) {
  const { pairs, filters, months, windows, index, update } = board;
  const { country, regions, both, sort } = filters;
  const [chartRef, chartWidth] = useWidth();
  const [trackRef, trackWidth] = useWidth();
  const layout = getTimelineLayout(months, chartWidth, trackWidth);
  const visibleMonths = layout === 'paged' ? windows[index] : months;
  const columns = visibleMonths.map((month, i) => ({
    month,
    title: monthLabel(month),
    newYear: i > 0 && month.slice(0, 4) !== visibleMonths[i - 1].slice(0, 4),
  }));
  const results = pairs
    .filter(
      (pair) =>
        pair.from.code === 'SIN' &&
        matchesSearch(pair, filters.searchTerms) &&
        (!country || pair.to.country === country) &&
        (!regions.length || regions.includes(pair.region)),
    )
    .map((pair) => getPairStats(pair, months, filters))
    .filter((r) => (both ? r.both : r.either).size)
    .sort(
      (a, b) =>
        sortValue(b, sort) - sortValue(a, sort) ||
        a.pair.to.name.localeCompare(b.pair.to.name, 'en'),
    );
  const selectRoute = (route: string) => update({ route, country: '' });

  function sortBy(value: BoardFilters['sort']) {
    if (value === sort) return;
    trackEvent(['sort'], { sort: value });
    update({ sort: value });
  }

  function heading(key: BoardFilters['sort'], text: string) {
    return (
      <button aria-pressed={sort === key} onClick={() => sortBy(key)}>
        {text}
        {sort === key && (
          <span aria-hidden="true">{key === 'az' ? '↑' : '↓'}</span>
        )}
      </button>
    );
  }
  if (!results.length) {
    return (
      <div className="panel empty" role="status">
        <h2>No matching redemptions</h2>
        <p>Try another cabin, destination or period.</p>
        <button className="primary" onClick={() => board.reset('empty')}>
          Reset filters
        </button>
      </div>
    );
  }
  return (
    <>
      {layout === 'paged' && <WindowControl board={board} />}
      <DestinationChart
        chartRef={chartRef}
        data={results}
        months={visibleMonths}
        both={both}
        selectRoute={selectRoute}
      />
      {both && (
        <p className="mt-3">
          Each destination had at least one month with 2-way redemptions,
          irrespective of cabin class.
        </p>
      )}
      <div className="section-title history-heading">
        <h2>
          Route history{' '}
          <small role="status">
            {results.length} destination{results.length === 1 ? '' : 's'}
          </small>
        </h2>
        <Select
          label="Sort routes"
          options={sortOptions}
          value={sort}
          icon={<Icon name="sort" size={15} />}
          onChange={sortBy}
        />
      </div>
      <Legend blank />
      <div className="route-list">
        <div className="history-row history-labels">
          {heading('az', 'Destination')}
          {heading('from', labels.outbound)}
          {heading('to', labels.inbound)}
          <div className="track" ref={trackRef}>
            <MonthAxis
              months={visibleMonths}
              showYears={windows.length > 1}
              compact={layout === 'compact'}
            />
          </div>
        </div>
        {results.map((r) => (
          <Link
            className="history-row"
            key={r.pair.code}
            href={getExploreHref({
              ...filters,
              route: r.pair.code,
              country: '',
            })}
            prefetch={false}
            onClick={() => trackHistory('table', r.pair.code)}
            onNavigate={(event) => {
              event.preventDefault();
              selectRoute(r.pair.code);
            }}
          >
            <span className="destination">
              <span className="iata">{r.pair.to.code}</span>
              {r.pair.to.name}
            </span>
            {directions.map((d) => (
              <span className={d} key={d}>
                <span className="sr-only">{labels[d]} </span>
                <Fraction count={r[d].months.size} total={months.length} />
                <span className="sr-only"> months</span>
              </span>
            ))}
            <span className="track" aria-hidden="true">
              {columns.map(({ month, title, newYear }) => {
                const label = directions
                  .filter((d) => r[d].months.has(month))
                  .map((d) => labels[d])
                  .join(' and ');
                return (
                  <span
                    className="tiles"
                    key={month}
                    data-year-start={newYear || undefined}
                    title={title + ', ' + (label || 'No redemption')}
                  >
                    {directions.map((d) => (
                      <i key={d} className={r[d].months.has(month) ? d : ''} />
                    ))}
                  </span>
                );
              })}
            </span>
            <ChevronRightIcon width={16} />
          </Link>
        ))}
      </div>
    </>
  );
}
