import { trackDetails } from '@/analytics/board';
import { monthLabel } from '@/common/board/periods';
import { getPairStats } from '@/common/board/redemption-stats';
import type { RoutePair } from '@/common/board/route-pairs';
import { ChevronLeftIcon } from '@/components/icons/chevron-left';
import type { FlightClass } from '@/index';
import {
  useId,
  useLayoutEffect,
  useRef,
  useState,
  type KeyboardEvent,
  type ReactNode,
} from 'react';
import { Dialog } from './controls';
import { RedemptionContent, RedemptionDetails } from './redemptions';

interface NetworkEntry {
  id: string;
  month: string;
  pair: RoutePair;
  cabins: FlightClass[];
  label: ReactNode;
}

export function NetworkDialog({
  title,
  monthSummary,
  entries,
  historyHref,
  onClose,
}: {
  title: string;
  monthSummary?: ReactNode;
  entries: NetworkEntry[];
  historyHref: (pair: RoutePair) => string;
  onClose: () => void;
}) {
  const [selected, setSelected] = useState(0);
  const [showDetails, setShowDetails] = useState(false);
  const [compact, setCompact] = useState(false);
  const list = useRef<HTMLDivElement>(null);
  const back = useRef<HTMLButtonElement>(null);
  const id = useId();
  const monthly = !!monthSummary;
  const source = monthly ? 'calendar' : 'paper';
  const { month, pair, cabins } = entries[selected];
  const stats = getPairStats(pair, [month], { cabins, hideBlocked: false });
  const history = { href: historyHref(pair), source } as const;

  useLayoutEffect(() => {
    const screen = window.matchMedia('(max-width: 800px)');
    const update = () => setCompact(screen.matches);
    update();
    screen.addEventListener('change', update);
    return () => screen.removeEventListener('change', update);
  }, []);

  if (entries.length === 1)
    return (
      <RedemptionDetails
        month={month}
        stats={stats}
        history={history}
        onClose={onClose}
      />
    );

  function select(index: number) {
    const entry = entries[index];
    if (compact || selected !== index)
      trackDetails(source, entry.pair.code, entry.month, {
        cabin: entry.cabins.join(',') || 'All',
      });
    setSelected(index);
    setShowDetails(true);
    if (compact) requestAnimationFrame(() => back.current?.focus());
  }

  function showList() {
    setShowDetails(false);
    requestAnimationFrame(() => {
      list.current
        ?.querySelectorAll('button')
        [selected]?.focus({ preventScroll: true });
    });
  }

  function navigate(e: KeyboardEvent<HTMLButtonElement>, index: number) {
    if (compact) return;
    const last = entries.length - 1;
    const next: Record<string, number> = {
      ArrowDown: index === last ? 0 : index + 1,
      ArrowUp: index === 0 ? last : index - 1,
      Home: 0,
      End: last,
    };
    if (!Object.hasOwn(next, e.key)) return;
    e.preventDefault();
    select(next[e.key]);
    list.current?.querySelectorAll('button')[next[e.key]].focus();
  }

  return (
    <Dialog title={title} onClose={onClose}>
      <div className="network-browser" data-compact={compact || undefined}>
        <div hidden={compact && showDetails}>
          {monthSummary && (
            <div className="network-summary">{monthSummary}</div>
          )}
          <div
            className="network-list"
            ref={list}
            role={compact ? 'group' : 'tablist'}
            aria-label={monthly ? 'Routes' : 'Paper redemptions'}
            aria-orientation={compact ? undefined : 'vertical'}
          >
            {entries.map(({ id: key, label }, i) => (
              <button
                className={
                  'network-entry' + (monthly ? '' : ' restricted-fare')
                }
                key={key}
                id={id + i}
                role={compact ? undefined : 'tab'}
                aria-selected={compact ? undefined : selected === i}
                aria-controls={compact ? undefined : id}
                tabIndex={compact || selected === i ? 0 : -1}
                onClick={() => select(i)}
                onKeyDown={(e) => navigate(e, i)}
              >
                {label}
              </button>
            ))}
          </div>
        </div>
        {(!compact || showDetails) && (
          <div
            key={selected}
            className="network-detail"
            id={id}
            role={compact ? undefined : 'tabpanel'}
            aria-labelledby={compact ? undefined : id + selected}
            tabIndex={compact ? undefined : 0}
          >
            {compact && (
              <button className="text-link" ref={back} onClick={showList}>
                <ChevronLeftIcon width={16} />
                {monthly ? 'Back to routes' : 'Back to list'}
              </button>
            )}
            {!monthly && <small>{monthLabel(month, true)}</small>}
            <RedemptionContent month={month} stats={stats} history={history} />
          </div>
        )}
      </div>
    </Dialog>
  );
}
