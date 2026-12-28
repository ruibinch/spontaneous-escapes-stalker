import { trackEvent } from '@/analytics';
import { trackHistory } from '@/analytics/board';
import { hasMonthGaps, monthLabel } from '@/common/board/periods';
import {
  getDestinationCounts,
  type PairStats,
} from '@/common/board/redemption-stats';
import { directions } from '@/common/board/route-pairs';
import { useState, type Ref } from 'react';
import { Dialog } from './controls';

export const labels = {
  outbound: 'From SIN',
  inbound: 'To SIN',
  both: 'Both directions',
};

export function Legend({
  both = false,
  blank = false,
}: {
  both?: boolean;
  blank?: boolean;
}) {
  return (
    <div className="legend">
      {both ? (
        <span>
          <i className="marker both" />
          Both directions
        </span>
      ) : (
        directions.map((d) => (
          <span key={d}>
            <i className={'marker ' + d} />
            {labels[d]}
          </span>
        ))
      )}
      {blank && (
        <span>
          <i className="marker" />
          No redemption
        </span>
      )}
    </div>
  );
}

interface ChartProps {
  chartRef: Ref<HTMLDivElement>;
  data: PairStats[];
  months: string[];
  both: boolean;
  selectRoute: (route: string) => void;
}

export function DestinationChart({
  chartRef,
  data,
  months,
  both,
  selectRoute,
}: ChartProps) {
  const [selected, setSelected] = useState('');
  const series = both ? (['both'] as const) : directions;
  const counts = getDestinationCounts(data, months);
  const peak = Math.max(
    1,
    ...counts.flatMap((c) => series.map((key) => c[key])),
  );
  const step = peak <= 10 ? 2 : 10;
  const axis = Math.ceil(peak / step) * step;
  const matches = data.filter((r) => (both ? r.both : r.either).has(selected));
  return (
    <section className="panel trend">
      <div className="section-title">
        <h2>Destinations by travel month</h2>
        <Legend both={both} />
      </div>
      <div className="column-chart" ref={chartRef}>
        <div className="y-axis" aria-hidden="true">
          <span>{axis}</span>
          <span>{axis / 2}</span>
          <span>0</span>
        </div>
        {counts.map((count) => {
          const title =
            monthLabel(count.month, true) +
            ', ' +
            series
              .map((k) => count[k] + ' ' + labels[k].toLowerCase())
              .join(', ');
          return (
            <button
              key={count.month}
              title={title}
              onClick={() => {
                trackEvent(['destinationChart'], { month: count.month, both });
                setSelected(count.month);
              }}
            >
              <span className="bar-group" aria-hidden="true">
                {series.map((k) => (
                  <span
                    key={k}
                    className={'bar ' + k}
                    style={{ height: (count[k] / axis) * 100 + '%' }}
                  >
                    <b>{count[k]}</b>
                  </span>
                ))}
              </span>
              <span className="sr-only">{title}</span>
            </button>
          );
        })}
        <MonthAxis months={months} />
      </div>
      {selected && (
        <Dialog
          title={monthLabel(selected, true)}
          onClose={() => setSelected('')}
        >
          <div className="place-list">
            {!matches.length && <p>No matching redemptions this month.</p>}
            {matches.map(({ pair, outbound, both }) => (
              <button
                key={pair.code}
                onClick={() => {
                  trackHistory('chart', pair.code, selected);
                  selectRoute(pair.code);
                }}
              >
                <span className="iata">{pair.to.code}</span>
                <b>{pair.to.name}</b>
                <small>
                  {both.has(selected)
                    ? labels.both
                    : outbound.months.has(selected)
                    ? labels.outbound
                    : labels.inbound}
                </small>
              </button>
            ))}
          </div>
        </Dialog>
      )}
    </section>
  );
}

export function MonthAxis({
  months,
  showYears = false,
  compact = false,
}: {
  months: string[];
  showYears?: boolean;
  compact?: boolean;
}) {
  const years: Record<string, number> = {};
  for (const month of months) {
    const year = month.slice(0, 4);
    years[year] = (years[year] ?? 0) + 1;
  }
  const sameMonth =
    months.length > 1 && months.every((m) => m.slice(4) === months[0].slice(4));
  const groupByYear =
    !sameMonth && (showYears || months.length > 12 || hasMonthGaps(months));

  return (
    <div
      className="month-axis"
      style={{
        gridTemplateColumns: 'repeat(' + months.length + ', minmax(0, 1fr))',
      }}
    >
      {groupByYear &&
        Object.entries(years).map(([year, count]) => (
          <span
            className="axis-year"
            key={year}
            style={{ gridColumn: 'span ' + count }}
          >
            <span>{year}</span>
            <span>{'’' + year.slice(2)}</span>
          </span>
        ))}
      {months.map((m) => (
        <span key={m} title={monthLabel(m)}>
          {sameMonth ? m.slice(0, 4) : monthLabel(m).slice(0, compact ? 1 : 3)}
        </span>
      ))}
    </div>
  );
}
