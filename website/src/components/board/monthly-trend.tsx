import {
  calendarMonths,
  monthLabel,
  periodLabel,
} from '@/common/board/periods';
import { MONTHS_WITH_NO_REDEMPTION } from '@/common/months-data-info';
import { ChevronDownIcon } from '@/components/icons/chevron-down';
import { useState, type MouseEvent } from 'react';
import type { TravelMonthProps } from './month-picker';
import { calendarYears, latestMonth, recordedMonths } from './use-board';

function getTimeline() {
  const months = calendarYears
    .flatMap((year) => calendarMonths.map((m) => year + m))
    .filter((m) => m >= recordedMonths[0] && m <= latestMonth);
  const series: string[][] = [];
  const gaps: string[][] = [];
  const recorded = new Set(recordedMonths);
  months.forEach((month, i) => {
    const groups = recorded.has(month) ? series : gaps;
    if (!i || recorded.has(months[i - 1]) !== recorded.has(month))
      groups.push([]);
    groups[groups.length - 1].push(month);
  });
  const x = (m: string) => (100 * months.indexOf(m)) / (months.length - 1);
  const notes = gaps.map((gap) => ({
    gap,
    label: periodLabel(gap),
    reason:
      gap[0] === '202004'
        ? 'COVID-19 pause'
        : MONTHS_WITH_NO_REDEMPTION.includes(gap[0])
        ? 'No redemptions'
        : 'No records',
    left: x(gap[0]) - 50 / (months.length - 1),
    width: (100 * gap.length) / (months.length - 1),
  }));
  return { months, series, notes, x };
}

const { months, series, notes, x } = getTimeline();
const ticks = months.filter((m) => m.endsWith('01'));

export function MonthlyTrend({
  month,
  onChange,
  counts,
}: TravelMonthProps & { counts: Record<string, number> }) {
  const [preview, setPreview] = useState('');
  const selected = recordedMonths.indexOf(month);
  const reading = preview || month;
  const note = notes.find(({ gap }) => gap.includes(reading));
  const peak = Math.max(1, ...Object.values(counts));
  const step = peak > 50 ? 20 : peak > 10 ? 5 : 1;
  const max = Math.ceil(peak / step) * step;
  const y = (m: string) => 100 - (100 * counts[m]) / max;
  const total = (m: string) =>
    counts[m] + (counts[m] === 1 ? ' redemption' : ' redemptions');

  function point(e: MouseEvent<HTMLDivElement>) {
    const rect = e.currentTarget.getBoundingClientRect();
    const index = Math.round(
      ((e.clientX - rect.left) / rect.width) * (months.length - 1),
    );
    return months[index] ?? '';
  }

  return (
    <details className="panel monthly-trend" open>
      <summary>
        <span>Redemptions over time</span>
        <span className="trend-reading">
          {note?.label ?? monthLabel(reading)}
          <b>{note?.reason ?? total(reading)}</b>
        </span>
        <ChevronDownIcon width={16} />
      </summary>
      <div
        className="trend-plot"
        role="slider"
        tabIndex={0}
        aria-label="Travel month"
        aria-valuemin={0}
        aria-valuemax={recordedMonths.length - 1}
        aria-valuenow={selected}
        aria-valuetext={monthLabel(month, true) + ', ' + total(month)}
        aria-describedby="trend-notes"
        onPointerMove={(e) => {
          if (e.pointerType === 'mouse') setPreview(point(e));
        }}
        onPointerLeave={(e) => {
          if (e.pointerType === 'mouse') setPreview('');
        }}
        onBlur={() => setPreview('')}
        onClick={(e) => {
          const value = point(e);
          if (!recordedMonths.includes(value)) return setPreview(value);
          setPreview('');
          onChange(value);
        }}
        onKeyDown={(e) => {
          const last = recordedMonths.length - 1;
          const next: Record<string, number> = {
            ArrowLeft: selected - 1,
            ArrowRight: selected + 1,
            ArrowUp: selected + 1,
            ArrowDown: selected - 1,
            PageUp: selected + 12,
            PageDown: selected - 12,
            Home: 0,
            End: last,
          };
          if (!Object.hasOwn(next, e.key)) return;
          e.preventDefault();
          setPreview('');
          onChange(recordedMonths[Math.min(last, Math.max(0, next[e.key]))]);
        }}
      >
        <span className="trend-top">{max}</span>
        <span className="trend-zero">0</span>
        {notes.map(({ label, left, width }) => (
          <span
            key={label}
            className="trend-gap"
            style={{ left: left + '%', width: width + '%' }}
          />
        ))}
        <svg
          viewBox="0 0 100 100"
          preserveAspectRatio="none"
          aria-hidden="true"
        >
          <defs>
            <linearGradient id="trend-fill" x2="0" y2="1">
              <stop stopColor="currentColor" stopOpacity=".22" />
              <stop offset="1" stopColor="currentColor" stopOpacity=".03" />
            </linearGradient>
          </defs>
          {series.map((group) => {
            const points = group.map((m) => x(m) + ',' + y(m)).join(' ');
            return (
              <g key={group[0]}>
                <polygon
                  points={
                    x(group[0]) +
                    ',100 ' +
                    points +
                    ' ' +
                    x(group[group.length - 1]) +
                    ',100'
                  }
                  fill="url(#trend-fill)"
                />
                <polyline
                  points={points}
                  fill="none"
                  stroke="currentColor"
                  strokeWidth={2}
                  strokeLinejoin="round"
                  vectorEffect="non-scaling-stroke"
                />
              </g>
            );
          })}
        </svg>
        {[
          month,
          ...(preview && preview !== month && !note ? [preview] : []),
        ].map((m) => (
          <span className="trend-marker" key={m} style={{ left: x(m) + '%' }}>
            <i style={{ top: y(m) + '%' }} />
          </span>
        ))}
        {ticks.map((m, i) => (
          <span
            className="trend-year"
            key={m}
            data-minor={
              (i < ticks.length - 1 &&
                (i % 2 === 1 || i === ticks.length - 2)) ||
              undefined
            }
            style={{ left: x(m) + '%' }}
          >
            {m.slice(0, 4)}
          </span>
        ))}
      </div>
      <div id="trend-notes" hidden>
        {notes.map(({ label, reason }) => label + ', ' + reason).join('. ')}
      </div>
    </details>
  );
}
