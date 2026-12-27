import type { MonthlyRow } from '@/common/board/monthly';
import { monthLabel } from '@/common/board/periods';
import {
  directions,
  type Direction,
  type Redemption,
  type RoutePair,
} from '@/common/board/route-pairs';
import { flightClassCodeToName } from '@/components/common/flight-class-code-to-name';
import { ChevronRightIcon } from '@/components/icons/chevron-right';
import { InfoIcon } from '@/components/icons/info';
import { useId, useState, type ReactNode } from 'react';
import { CabinBadge, FlightCodes, Fraction } from './controls';

function MonthlyHint({
  label,
  warning = false,
  children,
}: {
  label: string;
  warning?: boolean;
  children: ReactNode;
}) {
  const id = useId();
  const [open, setOpen] = useState(false);
  return (
    <span className="monthly-hint">
      <button
        className={warning ? 'blackout-warning' : 'prior-info'}
        aria-label={label}
        aria-describedby={id}
        onMouseEnter={() => setOpen(true)}
        onMouseLeave={() => setOpen(false)}
        onFocus={() => setOpen(true)}
        onBlur={() => setOpen(false)}
        onClick={(e) => {
          e.currentTarget.focus();
          setOpen(true);
        }}
        onKeyDown={(e) => {
          if (e.key === 'Escape') setOpen(false);
        }}
      >
        {warning ? (
          <span aria-hidden="true">!</span>
        ) : (
          <InfoIcon width={15} height={15} aria-hidden="true" />
        )}
      </button>
      <span role="tooltip" id={id} hidden={!open}>
        {children}
      </span>
    </span>
  );
}

export function PriorMonths({ count }: { count: number }) {
  return (
    <span className="prior-months">
      {count
        ? 'Prior ' + count + (count === 1 ? ' month' : ' months')
        : 'No prior months'}
      {count > 0 && (
        <MonthlyHint label="How prior months are counted">
          A month counts once if this cabin appeared in one or both directions.
        </MonthlyHint>
      )}
    </span>
  );
}

function BlackoutWarning({
  fare,
  pair,
  direction,
}: {
  fare: Redemption;
  pair: RoutePair;
  direction: Direction;
}) {
  const { blackouts, jointRelease, cabin } = fare;
  const { blockedDays, days } = blackouts;
  const blocked = blockedDays.length;
  const percent = Math.round((blocked * 100) / days);
  const caption =
    (direction === 'outbound'
      ? pair.from.code + ' to ' + pair.to.code
      : pair.to.code + ' to ' + pair.from.code) +
    ', ' +
    flightClassCodeToName[cabin];
  const detail =
    blocked +
    ' of ' +
    days +
    ' dates blocked (' +
    percent +
    '%).' +
    (jointRelease
      ? ' Part of a two-month promotion starting in ' +
        monthLabel(jointRelease) +
        '.'
      : '');
  return (
    <MonthlyHint warning label={'Blackout dates for ' + caption}>
      <b>{caption}</b>
      {detail}
    </MonthlyHint>
  );
}

function RedemptionRow({
  row,
  priorMonths,
  onSelect,
}: {
  row: MonthlyRow;
  priorMonths: number;
  onSelect: (pair: RoutePair) => void;
}) {
  const { pair, cabin, destination, frequency, lastSeen } = row;
  const singapore = pair.from.code === 'SIN';
  return (
    <div className="monthly-row">
      <button
        className="monthly-destination"
        aria-haspopup="dialog"
        onClick={() => onSelect(pair)}
      >
        {singapore && <span className="iata">{pair.to.code}</span>}
        <b>{destination}</b>
        <span className="sr-only">
          , {flightClassCodeToName[cabin]}. View redemption details
        </span>
      </button>
      <span className="monthly-cabin">
        <CabinBadge cabin={cabin} />
        <span aria-hidden="true">{flightClassCodeToName[cabin]}</span>
      </span>
      {directions.map((direction) => {
        const fare = row[direction];
        return (
          <span key={direction} className={'monthly-fare ' + direction}>
            <FlightCodes pair={pair} direction={direction} />
            {fare ? (
              <span className="monthly-price">
                {fare.milesRequired.toLocaleString('en-US')} miles
                {fare.blackouts.over80Percent && (
                  <BlackoutWarning
                    fare={fare}
                    pair={pair}
                    direction={direction}
                  />
                )}
              </span>
            ) : (
              '-'
            )}
          </span>
        );
      })}
      <span className="monthly-frequency">
        {priorMonths ? (
          <>
            <Fraction count={frequency} total={priorMonths} />
            <span> prior month{priorMonths === 1 ? '' : 's'}</span>
          </>
        ) : (
          'No history'
        )}
      </span>
      <span className="monthly-last">
        {lastSeen ? (
          <>
            <span>Last seen in </span>
            {monthLabel(lastSeen)}
          </>
        ) : (
          <b>First listing</b>
        )}
      </span>
      <ChevronRightIcon width={16} />
    </div>
  );
}

export function MonthlyTable({
  rows,
  priorMonths,
  onSelect,
}: {
  rows: MonthlyRow[];
  priorMonths: number;
  onSelect: (pair: RoutePair) => void;
}) {
  function table(entries: MonthlyRow[], other = false) {
    if (!entries.length) return null;
    return (
      <>
        {other && <h2 className="mt-6 mb-3">Other routes</h2>}
        <div className={'month-table' + (other ? ' other-routes' : '')}>
          <div className="monthly-row monthly-head">
            <span>{other ? 'Route' : 'Destination'}</span>
            <span>Cabin</span>
            {other ? (
              <span className="col-span-2">Miles by direction</span>
            ) : (
              <>
                <span>From SIN</span>
                <span>To SIN</span>
              </>
            )}
            <PriorMonths count={priorMonths} />
            <span>Last seen</span>
          </div>
          {entries.map((row) => (
            <RedemptionRow
              key={row.pair.code + row.cabin}
              row={row}
              priorMonths={priorMonths}
              onSelect={onSelect}
            />
          ))}
        </div>
      </>
    );
  }
  return (
    <>
      {table(rows.filter((r) => r.pair.from.code === 'SIN'))}
      {table(
        rows.filter((r) => r.pair.from.code !== 'SIN'),
        true,
      )}
    </>
  );
}
