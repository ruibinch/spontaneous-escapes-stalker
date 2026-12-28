import type { Direction, RoutePair } from '@/common/board/route-pairs';
import { flightClassCodeToName } from '@/components/common/flight-class-code-to-name';
import { ChevronDownIcon } from '@/components/icons/chevron-down';
import { InfoIcon } from '@/components/icons/info';
import { XIcon } from '@/components/icons/x';
import type { FlightClass } from '@/index';
import { type ReactNode, useEffect, useId, useRef, useState } from 'react';

const paths = {
  chart: 'M3 20h18 M5 16V9m7 7V4m7 12v-5',
  compass:
    'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0 M16 8l-2.5 5.5L8 16l2.5-5.5z',
  sliders:
    'M3 7h4m4 0h10M3 17h10m4 0h4M11 7a2 2 0 1 1-4 0 2 2 0 1 1 4 0M17 17a2 2 0 1 1-4 0 2 2 0 1 1 4 0',
  arrow: 'M4 12h16m-6-6 6 6-6 6',
  swap: 'M3 8h17l-4-4 M21 16H4l4 4',
  months:
    'M2 5h2v2H2z M8 5h2v2H8z M14 5h2v2h-2z M20 5h2v2h-2z M2 11h2v2H2z M8 11h2v2H8z M14 11h2v2h-2z M20 11h2v2h-2z M2 17h2v2H2z M8 17h2v2H8z M14 17h2v2h-2z M20 17h2v2h-2z',
  seat: 'M6 4a2 2 0 1 1-4 0 2 2 0 1 1 4 0M5 9l3 7h9M2 11l3 8h10M8 7l2 6h8l3 6',
  sort: 'M3 6h18M3 12h12M3 18h6',
  plane: 'M2 20h20M3 14l16-5q4-1 2-3l-2-.4-5 1.6-6-4-2 .8 4 5-5 2-3-1-1 1Z',
};

export function Icon({
  name,
  size = 17,
}: {
  name: keyof typeof paths;
  size?: number;
}) {
  return (
    <svg
      aria-hidden="true"
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d={paths[name]} />
    </svg>
  );
}

export function Hint({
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
    <span className="hint">
      <button
        className={warning ? 'blackout-warning' : undefined}
        aria-label={label}
        aria-describedby={id}
        onPointerEnter={(e) => {
          if (e.pointerType === 'mouse') setOpen(true);
        }}
        onPointerLeave={(e) => {
          if (e.pointerType === 'mouse') setOpen(false);
        }}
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

interface DialogProps {
  title: string;
  children: ReactNode;
  onClose: () => void;
  compact?: boolean;
}

export function Dialog({ title, children, onClose, compact }: DialogProps) {
  const ref = useRef<HTMLDialogElement>(null);
  const id = useId();
  useEffect(() => {
    const dialog = ref.current!;
    const previous = document.activeElement;
    dialog.showModal();
    dialog.querySelector<HTMLElement>('[data-focus]')?.focus();
    return () => {
      dialog.close();
      if (previous instanceof HTMLElement)
        previous.focus({ preventScroll: true });
    };
  }, []);
  return (
    <dialog
      ref={ref}
      aria-labelledby={id}
      className={compact ? 'compact' : ''}
      onCancel={onClose}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="dialog-body">
        <div className="flex items-center justify-between gap-2 mb-3">
          <h2 id={id}>{title}</h2>
          <button className="icon-button" aria-label="Close" onClick={onClose}>
            <XIcon />
          </button>
        </div>
        {children}
      </div>
    </dialog>
  );
}

interface SelectProps<T extends string> {
  label: string;
  value: T;
  options: Record<T, string>;
  onChange: (value: T) => void;
  icon?: ReactNode;
  order?: string[];
}

export function Select<T extends string>({
  label,
  value,
  options,
  onChange,
  icon,
  order = Object.keys(options),
}: SelectProps<T>) {
  return (
    <div className="board-select">
      {icon}
      <select
        aria-label={label}
        value={value}
        onChange={(e) => onChange(e.target.value as T)}
      >
        {order.map((key) => (
          <option key={key} value={key}>
            {options[key as T]}
          </option>
        ))}
      </select>
      <ChevronDownIcon width={15} height={15} />
    </div>
  );
}

export function Segment({
  label,
  options,
  second,
  onChange,
}: {
  label: string;
  options: [string, string];
  second: boolean;
  onChange: (second: boolean) => void;
}) {
  return (
    <div className="segment" role="group" aria-label={label}>
      {options.map((name, i) => (
        <button
          key={name}
          aria-pressed={second === (i === 1)}
          onClick={() => onChange(i === 1)}
        >
          {name}
        </button>
      ))}
    </div>
  );
}

export function CabinBadge({ cabin }: { cabin: FlightClass }) {
  return (
    <span
      className="cabin-badge"
      data-cabin={cabin}
      title={flightClassCodeToName[cabin]}
    >
      <span aria-hidden="true">{cabin}</span>
      <span className="sr-only">{flightClassCodeToName[cabin]}</span>
    </span>
  );
}

export function FlightCodes({
  pair,
  direction,
}: {
  pair: RoutePair;
  direction: Direction | 'both';
}) {
  const { from, to } = pair;
  const outbound = direction !== 'inbound';
  return (
    <span className="flight-codes">
      {outbound ? from.code : to.code}
      <span className="sr-only">{direction === 'both' ? ' and ' : ' to '}</span>
      <Icon name={direction === 'both' ? 'swap' : 'arrow'} size={14} />
      {outbound ? to.code : from.code}
    </span>
  );
}

export function Fraction({ count, total }: { count: number; total: number }) {
  return total ? (
    <span className="fraction">
      {count}
      <small> / {total}</small>
    </span>
  ) : (
    <span title="No redemptions">-</span>
  );
}
