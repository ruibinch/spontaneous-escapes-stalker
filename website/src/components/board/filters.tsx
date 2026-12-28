import { trackEvent } from '@/analytics';
import { trackCabins, trackMonths } from '@/analytics/board';
import {
  defaultFilters,
  periodOptions,
  type BoardFilters,
} from '@/common/board/filters';
import {
  calendarMonths,
  getPeriodMonths,
  periodLabel,
} from '@/common/board/periods';
import { cabins } from '@/common/board/route-pairs';
import { monthNumToNameMap, monthNumToShortNameMap } from '@/common/months-map';
import { flightClassCodeToName } from '@/components/common/flight-class-code-to-name';
import { ChevronDownIcon } from '@/components/icons/chevron-down';
import { RefreshIcon } from '@/components/icons/refresh';
import { useState } from 'react';
import { Dialog, Icon, Select } from './controls';
import { Search } from './search';
import {
  recordedMonths,
  regions,
  type Board,
  type UpdateFilters,
} from './use-board';

interface MultiSelectProps<T extends string> {
  label: string;
  plural: string;
  all: string;
  options: T[];
  names?: Record<string, string>;
  selection: T[];
  onChange: (selection: T[]) => void;
}

export function MultiSelect<T extends string>({
  label,
  plural,
  all,
  options,
  names,
  selection,
  onChange,
}: MultiSelectProps<T>) {
  const [draft, setDraft] = useState<T[] | null>(null);
  const seasonal = plural === 'months';
  const name = (item: T) => names?.[item] ?? item;
  const summary =
    selection.length > 1 && !seasonal
      ? selection.length + ' ' + plural
      : selection.map(name).join(', ') || all;

  function apply(values: T[]) {
    const next =
      values.length === options.length
        ? []
        : options.filter((item) => values.includes(item));
    if (next.join() !== selection.join()) onChange(next);
    setDraft(null);
  }

  return (
    <div>
      <span className="field-label">{label}</span>
      <button
        className="board-input"
        aria-haspopup="dialog"
        aria-label={label + ', ' + summary}
        onClick={() => setDraft(selection)}
      >
        {seasonal && <Icon name="months" />}
        <span className="truncate">{summary}</span>
        <ChevronDownIcon />
      </button>
      {draft && (
        <Dialog
          title={seasonal ? 'Choose travel months' : 'Select ' + plural}
          compact
          onClose={() => setDraft(null)}
        >
          <fieldset className={seasonal ? 'season-grid' : 'choices'}>
            <legend className="sr-only">{label}</legend>
            {options.map((item) => (
              <label key={item} className="check">
                <input
                  type="checkbox"
                  value={item}
                  checked={draft.includes(item)}
                  onChange={(e) =>
                    setDraft(
                      e.target.checked
                        ? [...draft, item]
                        : draft.filter((v) => v !== item),
                    )
                  }
                />
                <span data-cabin={plural === 'cabins' ? item : undefined}>
                  {name(item)}
                </span>
              </label>
            ))}
          </fieldset>
          <div className="dialog-actions">
            <button className="text-link" onClick={() => apply([])}>
              {seasonal ? 'Reset' : 'Clear'}
            </button>
            <button className="primary" onClick={() => apply(draft)}>
              Apply {plural}
            </button>
          </div>
        </Dialog>
      )}
    </div>
  );
}

function applyPeriod(current: string, period: string, update: UpdateFilters) {
  if (period === current) return;
  const range = getPeriodMonths(recordedMonths, period);
  const preset = Object.hasOwn(periodOptions, period);
  trackEvent(['monthRangeFilter'], {
    period: preset ? period : 'custom',
    selectedMonthRange: preset ? range[0] + '-' + range.at(-1) : period,
  });
  update({ period });
}

function CustomPeriod({
  filters,
  onClose,
  update,
}: {
  filters: BoardFilters;
  onClose: () => void;
  update: UpdateFilters;
}) {
  const period =
    filters.period.includes(',') || Object.hasOwn(periodOptions, filters.period)
      ? getPeriodMonths(recordedMonths, filters.period)
      : filters.period.split('-');
  const first = recordedMonths[0];
  const last = recordedMonths[recordedMonths.length - 1];
  const [start, setStart] = useState(period[0] ?? first);
  const [end, setEnd] = useState(period.at(-1) ?? last);
  const months = getPeriodMonths(recordedMonths, start + '-' + end);
  const years = Array.from(
    { length: +last.slice(0, 4) - +first.slice(0, 4) + 1 },
    (_, i) => String(+first.slice(0, 4) + i),
  );
  const error =
    start > end
      ? 'The end month can’t come before the start month.'
      : start < first || end > last
      ? 'Choose dates within the archive.'
      : !months.length
      ? 'No records for this period. Try a wider date range.'
      : '';

  function boundary(
    label: string,
    value: string,
    setValue: (v: string) => void,
  ) {
    return (
      <fieldset className="mt-4">
        <legend className="field-label">{label}</legend>
        <div className="grid grid-cols-[3fr_2fr] gap-2">
          <Select
            label={label + ' month'}
            value={value.slice(4)}
            options={monthNumToNameMap}
            order={calendarMonths}
            onChange={(m) => setValue(value.slice(0, 4) + m)}
          />
          <Select
            label={label + ' year'}
            value={value.slice(0, 4)}
            options={Object.fromEntries(years.map((y) => [y, y]))}
            onChange={(y) => setValue(y + value.slice(4))}
          />
        </div>
      </fieldset>
    );
  }

  return (
    <Dialog title="Custom period" onClose={onClose} compact>
      <p>Choose a range from {periodLabel(recordedMonths)}.</p>
      {boundary('Start', start, setStart)}
      {boundary('End', end, setEnd)}
      <p className="mt-4" role="status">
        {error ||
          months.length + ' recorded month' + (months.length === 1 ? '' : 's')}
      </p>
      <div className="dialog-actions">
        <button className="text-link" onClick={onClose}>
          Cancel
        </button>
        <button
          className="primary"
          disabled={!!error}
          onClick={() => {
            applyPeriod(filters.period, start + '-' + end, update);
            onClose();
          }}
        >
          Apply period
        </button>
      </div>
    </Dialog>
  );
}

export function PeriodControl({
  filters,
  update,
}: {
  filters: BoardFilters;
  update: UpdateFilters;
}) {
  const [open, setOpen] = useState(false);
  const custom = !Object.hasOwn(periodOptions, filters.period);
  return (
    <div>
      <div className="field-label flex justify-between">
        Period
        {custom && (
          <button className="text-link" onClick={() => setOpen(true)}>
            Edit dates
          </button>
        )}
      </div>
      <Select
        label="Period"
        value={custom ? 'custom' : filters.period}
        options={{
          ...periodOptions,
          custom: filters.period.includes(',')
            ? filters.period.split(',').join(', ')
            : 'Custom range',
        }}
        onChange={(period) =>
          period === 'custom'
            ? setOpen(true)
            : applyPeriod(filters.period, period, update)
        }
      />
      {open && (
        <CustomPeriod
          filters={filters}
          update={update}
          onClose={() => setOpen(false)}
        />
      )}
    </div>
  );
}

export function CabinFilter({
  filters,
  update,
}: {
  filters: BoardFilters;
  update: UpdateFilters;
}) {
  return (
    <MultiSelect
      label="Cabin"
      plural="cabins"
      all="Any cabin"
      options={cabins}
      names={flightClassCodeToName}
      selection={filters.cabins}
      onChange={(cabins) => {
        trackCabins(cabins, 'filter');
        update({ cabins });
      }}
    />
  );
}

export function RegionAndCabinFilters({
  filters,
  update,
}: {
  filters: BoardFilters;
  update: UpdateFilters;
}) {
  const hasRegion = !filters.route && !filters.country;
  return (
    <>
      {hasRegion && (
        <MultiSelect
          label="Region"
          plural="regions"
          all="All regions"
          options={regions}
          selection={filters.regions}
          onChange={(regions) => {
            trackEvent(['regionFilter'], {
              selectedRegions: regions.join(',') || 'All',
            });
            update({ regions });
          }}
        />
      )}
      <CabinFilter filters={filters} update={update} />
    </>
  );
}

export function Filters({ board }: { board: Board }) {
  const [expanded, setExpanded] = useState(false);
  const { filters, pair, update, reset } = board;
  const hasRegion = !pair && !filters.country;
  const count = [
    hasRegion && filters.regions.length,
    filters.cabins.length,
    filters.period !== defaultFilters.period,
    filters.months.length,
    filters.hideBlocked,
  ].filter(Boolean).length;
  const resetButton = (
    <button
      aria-label="Reset filters"
      className="text-link"
      onClick={() => reset('filters')}
    >
      <RefreshIcon /> Reset
    </button>
  );
  return (
    <aside className="board-filters" aria-label="Filters">
      <div className="filters-heading">
        <Icon name="sliders" />
        <h2>Filters</h2>
        {resetButton}
      </div>
      <div className="flex gap-2">
        <Search board={board} />
        <button
          className="board-input toggle-filters"
          aria-expanded={expanded}
          aria-controls="filter-fields"
          onClick={() => setExpanded(!expanded)}
        >
          <Icon name="sliders" /> Filters {count > 0 && <span>{count}</span>}
        </button>
      </div>
      <div id="filter-fields" className={expanded ? 'expanded' : ''}>
        <RegionAndCabinFilters filters={filters} update={update} />
        <PeriodControl filters={filters} update={update} />
        <MultiSelect
          label="Travel months"
          plural="months"
          all="All months"
          options={calendarMonths}
          names={monthNumToShortNameMap}
          selection={filters.months}
          onChange={(months) => {
            trackMonths(months);
            update({ months });
          }}
        />
        <label className="check exclude">
          <input
            type="checkbox"
            checked={filters.hideBlocked}
            onChange={(e) => {
              trackEvent(['blackoutFilter'], { hideBlocked: e.target.checked });
              update({ hideBlocked: e.target.checked });
            }}
          />
          Hide redemptions with over 80% of days blocked
        </label>
        <div className="mobile-actions">
          {resetButton}
          <button className="primary" onClick={() => setExpanded(false)}>
            View results
          </button>
        </div>
      </div>
    </aside>
  );
}
