import { trackMonths } from '@/analytics/board';
import { getBlackoutImpact } from '@/common/board/blackouts';
import { calendarMonths } from '@/common/board/periods';
import {
  getPairStats,
  getSeasonality,
  type PairStats,
} from '@/common/board/redemption-stats';
import { directions, type Direction } from '@/common/board/route-pairs';
import { monthNumToNameMap, monthNumToShortNameMap } from '@/common/months-map';
import { FlightCodes } from './controls';
import type { Board } from './use-board';

export function MonthlyHeatmap({
  board,
  stats,
}: {
  board: Pick<Board, 'period' | 'months' | 'filters' | 'update'>;
  stats: PairStats;
}) {
  const { period, months, filters, update } = board;
  const { pair } = stats;
  const frequency = getPairStats(pair, period, filters);
  const showYears = period.length > 12;
  const seasonality = {
    outbound: getSeasonality([frequency], period, 'outbound'),
    inbound: getSeasonality([frequency], period, 'inbound'),
  };

  function row(direction: Direction, group: string[], blocked: boolean) {
    const values = seasonality[direction];
    const route =
      direction === 'outbound'
        ? pair.from.code + ' to ' + pair.to.code
        : pair.to.code + ' to ' + pair.from.code;
    return (
      <div key={direction} className={'heat-row ' + direction}>
        <FlightCodes pair={pair} direction={direction} />
        {group.map((m) => {
          const selected = filters.months.includes(m);
          const label = route + ' in ' + monthNumToNameMap[m];
          const { count, total } = values[Number(m) - 1];
          if (
            !total ||
            (blocked && !months.some((key) => key.slice(4) === m))
          ) {
            return (
              <span
                key={m}
                className="missing"
                role="img"
                aria-label={label + ', outside selection'}
              />
            );
          }
          if (!blocked)
            return (
              <button
                key={m}
                className="years"
                data-level={Math.ceil((5 * count) / total)}
                aria-label={count + '/' + total + ' years, ' + label}
                aria-pressed={selected}
                onClick={() => {
                  const months =
                    selected && filters.months.length === 1 ? [] : [m];
                  trackMonths(months, direction);
                  update({ months });
                }}
              >
                {count}/{total}
              </button>
            );
          const fares = stats[direction].rows.filter(
            (r) => r.month.slice(4) === m,
          );
          const impact = getBlackoutImpact(fares);
          if (impact.percent === null)
            return (
              <span
                className="no-fare"
                key={m}
                aria-label={label + ', no redemption'}
                role="img"
              >
                -
              </span>
            );
          const title =
            label +
            ' – ' +
            impact.blocked +
            ' of ' +
            impact.days +
            ' blackout dates across ' +
            impact.count +
            ' redemption' +
            (impact.count > 1 ? 's' : '');
          return (
            <span
              key={m}
              className="blocked"
              role="img"
              aria-label={title}
              title={title}
              data-level={Math.ceil(impact.percent / 20)}
            >
              {Math.round(impact.percent)}%
            </span>
          );
        })}
      </div>
    );
  }
  return (
    <section className="panel">
      <h2>
        {showYears ? 'Years with redemptions by month' : 'Blackout dates'}
      </h2>
      <p>
        {showYears
          ? 'Select a month below to view its history.'
          : 'The percentage of travel dates blocked on every listed flight.'}
      </p>
      <div className="heatmap">
        {[calendarMonths.slice(0, 6), calendarMonths.slice(6)].map((group) => (
          <div key={group[0]}>
            <div className="heat-row heat-labels">
              <span />
              {group.map((m) => (
                <span key={m}>{monthNumToShortNameMap[m]}</span>
              ))}
            </div>
            {showYears && (
              <>
                {directions.map((d) => row(d, group, false))}
                <h3>Blackout dates</h3>
              </>
            )}
            {directions.map((d) => row(d, group, true))}
          </div>
        ))}
      </div>
      <div className="legend mt-3">
        <span>- No redemption</span>
        <span>
          0%{' '}
          <span className="heat-scale" aria-hidden="true">
            {[0, 1, 2, 3, 4, 5].map((level) => (
              <i key={level} className="blocked" data-level={level} />
            ))}
          </span>
          100% blocked
        </span>
      </div>
    </section>
  );
}
