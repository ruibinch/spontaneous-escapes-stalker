import {
  routeName,
  type Network,
  type InsightSelection,
  type RestrictedRedemption,
} from '@/common/board/insights';
import { monthLabel } from '@/common/board/periods';
import { jointReleases } from '@/common/board/route-pairs';
import { monthNumToShortNameMap } from '@/common/months-map';
import { flightClassCodeToName } from '@/components/common/flight-class-code-to-name';
import { ChevronRightIcon } from '@/components/icons/chevron-right';
import { useState } from 'react';
import { Dialog, FlightCodes, Hint } from './controls';

export function NetworkBlackouts({
  blackouts: { total, unblocked, restricted },
  onSelect,
}: {
  blackouts: Network['blackouts'];
  onSelect: (selection: InsightSelection) => void;
}) {
  const [open, setOpen] = useState(false);
  const fullyBlocked = restricted.filter(
    ({ fare }) => fare.jointRelease && !fare.blackouts.eligibleDays,
  );
  const periods = jointReleases
    .filter(([start]) =>
      fullyBlocked.some(({ fare }) => fare.jointRelease === start),
    )
    .map(([start, end]) => {
      const first =
        start.slice(0, 4) === end.slice(0, 4)
          ? monthNumToShortNameMap[start.slice(4)]
          : monthLabel(start);
      return first + '-' + monthLabel(end);
    });
  const bands = [
    { label: 'No days blocked', count: unblocked },
    {
      label: '1% to 80% blocked',
      count: total - unblocked - restricted.length,
    },
    { label: 'Over 80% blocked', count: restricted.length },
  ];

  function row({ pair, direction, fare }: RestrictedRedemption) {
    const { cabin, month, blackouts, jointRelease } = fare;
    return (
      <button
        className="network-entry restricted-fare"
        aria-haspopup="dialog"
        key={pair.code + direction + month + cabin}
        onClick={() => onSelect({ pair, month, cabin })}
      >
        <span>
          <b>{routeName(pair)}</b>
          <FlightCodes pair={pair} direction={direction} />
        </span>
        <span>
          {monthLabel(month)}
          <small>{flightClassCodeToName[cabin]}</small>
        </span>
        <span>
          <b>
            {blackouts.blockedDays.length}/{blackouts.days}
          </b>
          <small>days blocked</small>
        </span>
        <ChevronRightIcon width={15} />
        {jointRelease && <small>2-month promotion period</small>}
      </button>
    );
  }

  return (
    <section className="panel network-blackouts">
      <div>
        <h2>Blackout dates</h2>
        <p>
          A date is considered blocked if every listed flight was blocked on
          that date.
          {fullyBlocked.length > 0 && (
            <Hint label="Fully blocked months in 2-month promotions">
              {fullyBlocked.length}{' '}
              {fullyBlocked.length === 1 ? 'redemption' : 'redemptions'} had a
              fully blocked month within a 2-month promotion period{' '}
              <span className="inline-block">({periods.join(', ')}).</span>
            </Hint>
          )}
        </p>
        {bands.map(({ label, count }) => {
          const share = (100 * count) / total;
          return (
            <div key={label} className="blackout-band">
              <span>{label}</span>
              <span className="network-bar">
                <i style={{ width: share + '%' }} />
              </span>
              <b>{count.toLocaleString('en-US')}</b>
              <small>
                {share > 0 && share < 0.1 ? '<0.1' : +share.toFixed(1)}%
              </small>
            </div>
          );
        })}
      </div>
      {restricted.length > 0 && (
        <div>
          <div className="section-title">
            <div className="flex items-center">
              <h3>Paper redemptions</h3>
              <Hint label="What are paper redemptions?">
                Redemptions with more than 80% of the month’s travel dates
                blocked.
              </Hint>
            </div>
            {restricted.length > 3 && (
              <button
                className="text-link"
                aria-haspopup="dialog"
                onClick={() => setOpen(true)}
              >
                View all {restricted.length}
                <ChevronRightIcon width={15} />
              </button>
            )}
          </div>
          {restricted.slice(0, 3).map(row)}
        </div>
      )}
      {open && (
        <Dialog title="Paper redemptions" onClose={() => setOpen(false)}>
          <div className="network-list">{restricted.map(row)}</div>
        </Dialog>
      )}
    </section>
  );
}
