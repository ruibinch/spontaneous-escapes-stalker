import { trackEvent } from '@/analytics';
import {
  trackDetails,
  trackHistory,
  type HistorySource,
} from '@/analytics/board';
import { monthLabel } from '@/common/board/periods';
import type { PairStats } from '@/common/board/redemption-stats';
import { cabins, directions } from '@/common/board/route-pairs';
import { monthNumToShortNameMap } from '@/common/months-map';
import { flightClassCodeToName } from '@/components/common/flight-class-code-to-name';
import Link from 'next/link';
import { useState } from 'react';
import { BlackoutDates } from './blackout-dates';
import { ComparisonRow } from './comparison-row';
import { CabinBadge, Dialog, FlightCodes, Icon } from './controls';

interface RedemptionProps {
  month: string;
  stats: PairStats;
  history?: { href: string; source: HistorySource };
}

export function RedemptionDetails({
  onClose,
  ...props
}: RedemptionProps & { onClose: () => void }) {
  return (
    <Dialog title={monthLabel(props.month, true)} onClose={onClose}>
      <RedemptionContent {...props} />
    </Dialog>
  );
}

export function RedemptionContent({ month, stats, history }: RedemptionProps) {
  const fares = directions.flatMap((d) =>
    stats[d].rows.filter((r) => r.month === month),
  );
  const joint = fares.find((r) => r.jointRelease)?.jointRelease;
  return (
    <>
      <p className="fare-route flex items-center gap-2">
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
              <FlightCodes pair={stats.pair} direction={d} />
              {!fares.length && <span className="ml-auto">-</span>}
            </h3>
            {fares.map((fare) => (
              <div key={fare.cabin} className="fare">
                <div className="fare-heading">
                  <b>
                    <CabinBadge cabin={fare.cabin} />
                    <span aria-hidden="true">
                      {flightClassCodeToName[fare.cabin]}
                    </span>
                  </b>
                  <b>{fare.milesRequired.toLocaleString('en-US')} miles</b>
                </div>
                <BlackoutDates fare={fare} />
              </div>
            ))}
          </div>
        );
      })}
      {history && (
        <Link
          className="primary view-history"
          href={history.href}
          onClick={() => trackHistory(history.source, stats.pair.code, month)}
          prefetch={false}
        >
          View route history <Icon name="arrow" />
        </Link>
      )}
    </>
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
            onChange={(e) => {
              trackEvent(['showMiles'], { enabled: e.target.checked });
              setMiles(e.target.checked);
            }}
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
            <button
              key={m}
              onClick={() => {
                trackDetails('route', stats.pair.code, m);
                setMonth(m);
              }}
            >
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
