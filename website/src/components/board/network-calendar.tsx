import { trackEvent } from '@/analytics';
import {
  routeName,
  type Network,
  type NetworkDirection,
} from '@/common/board/insights';
import { calendarMonths, monthLabel } from '@/common/board/periods';
import type { RoutePair } from '@/common/board/route-pairs';
import { monthNumToNameMap, monthNumToShortNameMap } from '@/common/months-map';
import { flightClassCodeToName } from '@/components/common/flight-class-code-to-name';
import type { FlightClass } from '@/index';
import { useState } from 'react';
import { FlightCodes, Icon } from './controls';
import { NetworkDialog } from './network-dialog';
import { calendarYears } from './use-board';

function MonthlyAverages({ averages }: Pick<Network, 'averages'>) {
  const repeated = averages.some(({ years }) => years > 1);
  const peak = averages[0].mean;
  return (
    <section className="panel">
      <h2>{repeated ? 'Average routes by month' : 'Months by route count'}</h2>
      <p>
        {repeated
          ? 'Years with no records for that month are not considered.'
          : 'Months ranked by the number of routes with redemptions.'}
      </p>
      <ol
        className="network-averages"
        style={{
          gridTemplateRows:
            'repeat(' + Math.ceil(averages.length / 2) + ', auto)',
        }}
      >
        {averages.map(({ month, mean, years }) => (
          <li key={month}>
            <span>{monthNumToNameMap[month]}</span>
            <span className="network-bar">
              <i style={{ width: (peak ? (100 * mean) / peak : 0) + '%' }} />
            </span>
            <b>{mean.toFixed(repeated ? 1 : 0)}</b>
            {repeated && (
              <small>
                {years} year{years === 1 ? '' : 's'}
              </small>
            )}
          </li>
        ))}
      </ol>
    </section>
  );
}

export function NetworkCalendar({
  network: { byMonth, averages },
  cabins,
  first,
  last,
  direction,
  historyHref,
}: {
  network: Network;
  cabins: FlightClass[];
  first: string;
  last: string;
  direction: NetworkDirection;
  historyHref: (pair: RoutePair) => string;
}) {
  const [selected, setSelected] = useState('');
  const matches = byMonth
    .get(selected)
    ?.slice()
    .sort((a, b) => routeName(a.pair).localeCompare(routeName(b.pair), 'en'));
  const years = calendarYears
    .filter((y) => y >= first.slice(0, 4) && y <= last.slice(0, 4))
    .reverse();
  const peak = Math.max(...Array.from(byMonth.values(), (rows) => rows.length));
  const gaps = years.some((y) =>
    calendarMonths.some(
      (m) => y + m >= first && y + m <= last && !byMonth.has(y + m),
    ),
  );

  function cell(month: string) {
    if (month < first || month > last) return <span key={month} />;
    const count = byMonth.get(month)?.length;
    const label =
      monthLabel(month, true) +
      ', ' +
      (count === undefined
        ? 'no record'
        : count + (count === 1 ? ' route' : ' routes'));
    if (!count)
      return (
        <span
          key={month}
          className={count === 0 ? 'years' : 'missing'}
          role="img"
          title={label}
          aria-label={label}
        >
          {count}
        </span>
      );
    return (
      <button
        className="years"
        aria-haspopup="dialog"
        key={month}
        data-level={Math.ceil((5 * count) / peak)}
        title={label}
        aria-label={label}
        onClick={() => {
          trackEvent(['insightsCalendar'], {
            month,
            direction,
            cabins: cabins.join(',') || 'All',
            routes: count,
          });
          setSelected(month);
        }}
      >
        {count}
      </button>
    );
  }

  return (
    <div
      className={'network-calendar' + (byMonth.size <= 60 ? ' compact' : '')}
    >
      <section className="panel">
        <h2>Routes by travel month</h2>
        <p>
          {direction === 'all'
            ? 'Each city pair is counted at most once.'
            : 'Each route ' +
              direction +
              ' Singapore counts once a month, even if several cabins appeared.'}
        </p>
        <div className="network-grid">
          <div className="network-year">
            <span />
            {calendarMonths.map((m) => (
              <span key={m}>{monthNumToShortNameMap[m]}</span>
            ))}
          </div>
          {years.map((year) => (
            <div className="network-year" key={year}>
              <b>{year}</b>
              {calendarMonths.map((m) => cell(year + m))}
            </div>
          ))}
        </div>
        <div className="network-key">
          {gaps && (
            <span>
              <i className="missing" />
              No record
            </span>
          )}
          <span>
            Fewer{' '}
            {[1, 2, 3, 4, 5].map((n) => (
              <i key={n} className="years" data-level={n} />
            ))}{' '}
            More
          </span>
        </div>
      </section>
      <MonthlyAverages averages={averages} />
      {!!matches?.length && (
        <NetworkDialog
          title={monthLabel(selected, true)}
          monthSummary={
            <>
              {matches.length} route{matches.length === 1 ? '' : 's'}
              <Icon name="seat" size={15} />
              {cabins.map((cabin) => flightClassCodeToName[cabin]).join(', ') ||
                'Any cabin'}
            </>
          }
          entries={matches.map(({ pair, outbound, both }) => {
            const leg =
              direction === 'all' && both.has(selected)
                ? 'both'
                : direction === 'to' || !outbound.months.has(selected)
                ? 'inbound'
                : 'outbound';
            return {
              id: pair.code,
              pair,
              month: selected,
              cabins,
              label: (
                <>
                  <b>{routeName(pair)}</b>
                  <FlightCodes pair={pair} direction={leg} />
                </>
              ),
            };
          })}
          historyHref={historyHref}
          onClose={() => setSelected('')}
        />
      )}
    </div>
  );
}
