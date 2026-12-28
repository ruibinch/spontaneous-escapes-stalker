'use client';
import { trackEvent } from '@/analytics';
import { periodLabel } from '@/common/board/periods';
import { airportCodes, type City } from '@/common/board/route-pairs';
import { monthNumToShortNameMap } from '@/common/months-map';
import { flightClassCodeToName } from '@/components/common/flight-class-code-to-name';
import { CalendarIcon } from '@/components/icons/calendar';
import { GlobeIcon } from '@/components/icons/globe';
import { Icon, Segment } from './controls';
import { Filters } from './filters';
import { BoardHeader } from './header';
import { RouteOverview } from './route-overview';
import { RouteSummary } from './route-summary';
import { recordedMonths, useBoard, type Board } from './use-board';

function CityName({ city }: { city: City }) {
  return (
    <span className="city">
      {city.name} <b className="iata">{city.code}</b>
    </span>
  );
}

function Intro({ board }: { board: Board }) {
  const { pair, filters, period, update, showFullHistory } = board;
  const place =
    filters.country ||
    filters.searchTerms.join(', ') ||
    filters.regions.join(', ');
  const airports = pair
    ? [pair.from, pair.to].flatMap((c) => airportCodes[c.code] ?? [])
    : [];
  const showFull =
    (pair || filters.country || filters.searchTerms.length > 0) &&
    (period.length !== recordedMonths.length || filters.months.length > 0);
  return (
    <>
      <div className="board-intro">
        {pair ? (
          <h1 className="route-title">
            <CityName city={pair.from} />
            <Icon name="swap" size={24} />
            <CityName city={pair.to} />
          </h1>
        ) : (
          <>
            <h1>Route frequency</h1>
            <Segment
              label="Redemption directions"
              options={['Either direction', 'Both directions']}
              second={filters.both}
              onChange={(both) => {
                if (both !== filters.both)
                  trackEvent(['directionFilter'], {
                    direction: both ? 'both' : 'either',
                  });
                update({ both });
              }}
            />
          </>
        )}
      </div>
      <div className="board-context">
        {!pair && place && (
          <span>
            <GlobeIcon />
            {place}
          </span>
        )}
        {!!airports.length && (
          <span>
            <Icon name="plane" />
            Airports{' '}
            {airports.map((code) => (
              <b className="iata" key={code}>
                {code}
              </b>
            ))}
          </span>
        )}
        <span>
          <Icon name="seat" />
          {filters.cabins.map((c) => flightClassCodeToName[c]).join(', ') ||
            'Any cabin'}
        </span>
        <span>
          <CalendarIcon />
          {filters.period.includes(',')
            ? filters.period.split(',').join(', ')
            : periodLabel(period)}
          {showFull && (
            <button
              className="text-link underline underline-offset-4"
              onClick={() => showFullHistory('summary')}
            >
              Full history
            </button>
          )}
        </span>
        {!!filters.months.length && (
          <span>
            <Icon name="months" />
            {filters.months.map((m) => monthNumToShortNameMap[m]).join(', ')}
          </span>
        )}
        {filters.hideBlocked && (
          <span>
            <Icon name="sliders" /> Up to 80% blocked
          </span>
        )}
        {filters.includeSilkAir && (
          <span>
            <Icon name="plane" /> Includes SilkAir
          </span>
        )}
      </div>
    </>
  );
}

export function Explore() {
  const board = useBoard();
  const { pair, filters, months, update } = board;
  return (
    <div className="board">
      <BoardHeader filters={filters} update={update} />
      <main className="board-layout">
        <Filters board={board} />
        <div className="board-stage">
          <Intro board={board} />
          {!months.length ? (
            <div className="panel empty" role="status">
              <h2>No records for this period</h2>
              <p>
                There are no records for the selected months in this period.
              </p>
              <button
                className="primary"
                onClick={() => board.showFullHistory('empty')}
              >
                Show full history
              </button>
            </div>
          ) : pair ? (
            <RouteSummary key={pair.code} pair={pair} board={board} />
          ) : (
            <RouteOverview board={board} />
          )}
        </div>
      </main>
    </div>
  );
}
