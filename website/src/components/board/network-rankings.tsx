import { trackHistory } from '@/analytics/board';
import {
  getFrequencyChanges,
  routeName,
  type NetworkDirection,
  type NetworkRoute,
} from '@/common/board/insights';
import { periodLabel } from '@/common/board/periods';
import type { RoutePair } from '@/common/board/route-pairs';
import { ChevronRightIcon } from '@/components/icons/chevron-right';
import Link from 'next/link';
import { Fraction } from './controls';
import { latestMonth } from './use-board';

interface RankingProps {
  routes: NetworkRoute[];
  months: string[];
  direction: NetworkDirection;
  last: string;
  historyHref: (pair: RoutePair, period?: string) => string;
}

function RouteLabel({ pair }: { pair: RoutePair }) {
  return (
    <span className="ranking-route">
      <span className="iata">
        {pair.from.code === 'SIN'
          ? pair.to.code
          : pair.from.code + ' / ' + pair.to.code}
      </span>
      <b>{routeName(pair)}</b>
    </span>
  );
}

function FrequencyChanges({ routes, months, last, historyHref }: RankingProps) {
  const comparison = getFrequencyChanges(routes, months);
  if (!comparison || months.at(-1) !== last) return null;
  const { earlier, later, changes } = comparison;
  const period = last === latestMonth ? '24' : earlier[0] + '-' + last;
  function group(rising: boolean) {
    const rows = changes
      .filter(({ delta }) => (rising ? delta > 0 : delta < 0))
      .slice(0, 10);
    return (
      <div>
        <div className="change-row">
          <h3>{rising ? 'Rising' : 'Falling'}</h3>
          <span>Earlier</span>
          <span>Later</span>
          <span>Change</span>
        </div>
        {rows.map(({ pair, before, after, delta }) => (
          <Link
            className="network-entry change-row"
            key={pair.code}
            href={historyHref(pair, period)}
            onClick={() =>
              trackHistory(rising ? 'rising' : 'falling', pair.code)
            }
            prefetch={false}
          >
            <RouteLabel pair={pair} />
            <span>
              <span className="sr-only">Earlier months </span>
              {before}
            </span>
            <span>
              <span className="sr-only">Later months </span>
              {after}
            </span>
            <strong className={rising ? 'outbound' : 'inbound'}>
              {rising ? '+' : ''}
              {delta}
            </strong>
            <ChevronRightIcon width={15} />
          </Link>
        ))}
        {!rows.length && <p className="mt-3">No matching routes.</p>}
      </div>
    );
  }

  return (
    <section className="panel network-changes">
      <h2>Changes in route frequency</h2>
      <p>
        Routes qualify only when the number of redemption months changed with a
        delta of at least 3.
      </p>
      <div className="comparison-periods">
        <span>
          Earlier <b>{periodLabel(earlier)}</b>
        </span>
        <span>
          Later <b>{periodLabel(later)}</b>
        </span>
      </div>
      <div className="change-grid">
        {group(true)}
        {group(false)}
      </div>
    </section>
  );
}

export function NetworkRankings(props: RankingProps) {
  const { routes, months, direction, historyHref } = props;
  function ranking(oneWay: boolean) {
    const score = (r: NetworkRoute) => (oneWay ? r.oneWay : r.months.size);
    const rows = routes
      .filter((r) => score(r) > 0)
      .sort(
        (a, b) =>
          score(b) - score(a) ||
          routeName(a.pair).localeCompare(routeName(b.pair), 'en'),
      )
      .slice(0, 10);
    const scope =
      direction === 'all'
        ? oneWay
          ? 'in just one direction'
          : 'in either direction'
        : direction + ' Singapore' + (oneWay ? ' only' : '');
    return (
      <section className="panel">
        <h2 className="text-pretty">
          {oneWay
            ? 'Most frequent one-way redemption routes'
            : 'Most frequent redemption routes'}
        </h2>
        <p>Months with a redemption {scope}.</p>
        {rows.map((row) => {
          const { pair } = row;
          return (
            <Link
              className="network-entry rank-entry"
              key={pair.code}
              href={historyHref(pair)}
              onClick={() =>
                trackHistory(oneWay ? 'oneWay' : 'frequent', pair.code)
              }
              prefetch={false}
            >
              <RouteLabel pair={pair} />
              <Fraction count={score(row)} total={months.length} />
              <span className="sr-only"> months</span>
              <ChevronRightIcon width={15} />
            </Link>
          );
        })}
        {!rows.length && <p>No matching routes in this period.</p>}
      </section>
    );
  }
  return (
    <>
      <FrequencyChanges {...props} />
      <div className="network-ranks">
        {ranking(false)}
        {ranking(true)}
      </div>
    </>
  );
}
