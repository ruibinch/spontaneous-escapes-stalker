import { monthLabel } from '@/common/board/periods';
import type { PairStats } from '@/common/board/redemption-stats';
import { cabins, directions } from '@/common/board/route-pairs';
import { monthNumToShortNameMap } from '@/common/months-map';
import { flightClassCodeToName } from '@/components/common/flight-class-code-to-name';
import Link from 'next/link';
import { useState } from 'react';
import { ComparisonRow } from './comparison-row';
import { CabinBadge, Dialog, FlightCodes, Icon } from './controls';

export function RedemptionDetails({
  month,
  stats,
  historyHref,
  onClose,
}: {
  month: string;
  stats: PairStats;
  historyHref?: string;
  onClose: () => void;
}) {
  const fares = directions.flatMap((d) =>
    stats[d].rows.filter((r) => r.month === month),
  );
  const joint = fares.find((r) => r.jointRelease)?.jointRelease;
  return (
    <Dialog title={monthLabel(month, true)} onClose={onClose}>
      <p className="flex items-center gap-2">
        {stats.pair.from.name} <Icon name="swap" /> {stats.pair.to.name}
      </p>
      {joint && (
        <p className="mt-2">
          {fares.every((r) => r.jointRelease)
            ? 'This route was'
            : 'Some fares were'}{' '}
          part of the{' '}
          {joint === '202403' ? 'March and April 2024' : 'April and May 2022'}{' '}
          promotion. Blackout dates below cover{' '}
          {monthNumToShortNameMap[month.slice(4)]} only.
        </p>
      )}
      {directions.map((d) => {
        const fares = stats[d].rows.filter((r) => r.month === month);
        return (
          <div key={d} className="fare-leg">
            <h3>
              <i className={'marker ' + d} />
              <FlightCodes pair={stats.pair} direction={d} />
            </h3>
            {!fares.length && <span>-</span>}
            {fares.map(({ cabin, milesRequired, flightNos, blackouts }) => (
              <div key={cabin} className="fare">
                <div className="flex items-center justify-between gap-2">
                  <b data-cabin={cabin}>{flightClassCodeToName[cabin]}</b>
                  <b>{milesRequired.toLocaleString('en-US')} miles</b>
                </div>
                <small>{flightNos.join(', ')}</small>
                {!!blackouts.intervals.length && (
                  <details>
                    <summary>
                      Blackout dates{' '}
                      <span>
                        {blackouts.blockedDays.length
                          ? blackouts.blockedDays.length +
                            ' of ' +
                            blackouts.days +
                            ' days blocked'
                          : 'Selected flights only'}
                      </span>
                    </summary>
                    {blackouts.intervals.map(
                      ({ start, end, flightNos: excluded }, i) => (
                        <p key={i}>
                          {start}
                          {start !== end ? ' to ' + end : ''}{' '}
                          {monthNumToShortNameMap[month.slice(4)]}
                          {excluded.length < flightNos.length &&
                            ' (' + excluded.join(', ') + ')'}
                        </p>
                      ),
                    )}
                  </details>
                )}
              </div>
            ))}
          </div>
        );
      })}
      {historyHref && (
        <Link
          className="primary view-history"
          href={historyHref}
          prefetch={false}
        >
          View route history <Icon name="arrow" />
        </Link>
      )}
    </Dialog>
  );
}

export function RedemptionTable({ stats }: { stats: PairStats }) {
  const [miles, setMiles] = useState(false);
  const [month, setMonth] = useState('');
  return (
    <section>
      <div className="section-title">
        <h2>Redemptions by travel month</h2>
        <label className="check">
          <input
            type="checkbox"
            checked={miles}
            onChange={(e) => setMiles(e.target.checked)}
          />
          Show miles
        </label>
      </div>
      <div className="legend my-3">
        {cabins.map((cabin) => (
          <span key={cabin}>
            <CabinBadge cabin={cabin} />
            {flightClassCodeToName[cabin]}
          </span>
        ))}
      </div>
      <div className="route-list fares">
        <ComparisonRow title="Travel month">
          {(d) => <FlightCodes pair={stats.pair} direction={d} />}
        </ComparisonRow>
        {Array.from(stats.either)
          .reverse()
          .map((m) => (
            <button key={m} onClick={() => setMonth(m)}>
              <ComparisonRow title={monthLabel(m)}>
                {(d) => {
                  const fares = stats[d].rows.filter((r) => r.month === m);
                  return fares.length ? (
                    <span className="fare-badges">
                      {fares.map((r) => (
                        <span key={r.cabin}>
                          <CabinBadge cabin={r.cabin} />
                          {miles && r.milesRequired.toLocaleString('en-US')}
                          {r.blackouts.over80Percent && (
                            <b
                              className="warning"
                              title="Over 80% of dates blocked"
                            >
                              !
                              <span className="sr-only">
                                {' '}
                                Over 80% of dates blocked
                              </span>
                            </b>
                          )}
                        </span>
                      ))}
                    </span>
                  ) : (
                    '-'
                  );
                }}
              </ComparisonRow>
            </button>
          ))}
      </div>
      {month && (
        <RedemptionDetails
          stats={stats}
          month={month}
          onClose={() => setMonth('')}
        />
      )}
    </section>
  );
}
