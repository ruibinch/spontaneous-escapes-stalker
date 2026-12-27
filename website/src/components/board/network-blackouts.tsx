import {
  routeName,
  type Network,
  type InsightSelection,
  type RestrictedRedemption,
} from '@/common/board/insights';
import { monthLabel } from '@/common/board/periods';
import { flightClassCodeToName } from '@/components/common/flight-class-code-to-name';
import { ChevronRightIcon } from '@/components/icons/chevron-right';
import { useState } from 'react';
import { Dialog, FlightCodes } from './controls';

export function NetworkBlackouts({
  blackouts: { total, unblocked, restricted },
  onSelect,
}: {
  blackouts: Network['blackouts'];
  onSelect: (selection: InsightSelection) => void;
}) {
  const [open, setOpen] = useState(false);
  const joint = restricted.filter(
    ({ fare }) => fare.jointRelease && !fare.blackouts.eligibleDays,
  ).length;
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
          {jointRelease && <small>Two-month promotion</small>}
        </span>
        <span>
          <b>
            {blackouts.blockedDays.length}/{blackouts.days}
          </b>
          <small>days blocked</small>
        </span>
        <ChevronRightIcon width={15} />
      </button>
    );
  }

  return (
    <section className="panel network-blackouts">
      <div>
        <h2>Blackout dates</h2>
        <p>
          Across {total.toLocaleString('en-US')} redemption
          {total === 1 ? '' : 's'}, a date counts as blocked only if every
          listed flight was blocked.
          {joint > 0 && (
            <>
              {' '}
              <b>{joint}</b>{' '}
              {joint === 1 ? 'redemption had' : 'redemptions had'} a fully
              blocked month within a two-month promotion.
            </>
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
            <h3>Over 80% of days blocked</h3>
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
        <Dialog title="Over 80% of days blocked" onClose={() => setOpen(false)}>
          <div className="network-list">{restricted.map(row)}</div>
        </Dialog>
      )}
    </section>
  );
}
