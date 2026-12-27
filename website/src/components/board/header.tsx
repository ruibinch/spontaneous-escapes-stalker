import { defaultFilters, type BoardFilters } from '@/common/board/filters';
import { monthLabel, periodLabel } from '@/common/board/periods';
import { useTheme } from '@/components/common/use-theme';
import { BookOpenIcon } from '@/components/icons/book-open';
import { CalendarIcon } from '@/components/icons/calendar';
import { CoffeeIcon } from '@/components/icons/coffee';
import { InfoIcon } from '@/components/icons/info';
import { MessageCircleIcon } from '@/components/icons/message-circle';
import { MoonIcon } from '@/components/icons/moon';
import { SunIcon } from '@/components/icons/sun';
import Image from 'next/image';
import Link from 'next/link';
import { useState } from 'react';
import { Dialog, Icon } from './controls';
import { useBoardLinks } from './navigation';
import type { UpdateFilters } from './use-board';

export function BoardHeader({
  filters,
  update,
}: {
  filters: BoardFilters;
  update: UpdateFilters;
}) {
  const { includeSilkAir } = filters;
  const { href, current, months } = useBoardLinks(filters);
  const latestMonth = months[months.length - 1];
  const supportQuery = includeSilkAir ? '?silk=1' : '';
  const [about, setAbout] = useState(false);
  const { isDarkTheme, setTheme } = useTheme();
  return (
    <header className="board-header">
      <Link href="/v3" className="wordmark" prefetch={false}>
        <Image
          src="/android-chrome-192x192.png"
          alt=""
          width={44}
          height={44}
          unoptimized
        />
        <span>
          <strong>
            <b>S</b>pontaneous <b>E</b>scapes
          </strong>{' '}
          <span>
            <b>A</b>nalysis <b>T</b>ool
          </span>
        </span>
      </Link>
      <nav aria-label="Main">
        <Link href={href('/v3')} prefetch={false} aria-current={current('/v3')}>
          <Icon name="chart" />
          Explore
        </Link>
        <Link
          href={href('/v3/month')}
          prefetch={false}
          aria-current={current('/v3/month')}
        >
          <CalendarIcon />
          Monthly redemptions
        </Link>
        <Link
          href={href('/v3/insights')}
          prefetch={false}
          aria-current={current('/v3/insights')}
        >
          <Icon name="compass" />
          Insights
        </Link>
      </nav>
      <div className="header-actions">
        <Link
          href={'/v3/month?month=' + latestMonth}
          prefetch={false}
          className="latest"
          aria-label={monthLabel(latestMonth) + ' redemptions'}
        >
          <CalendarIcon />
          <span>
            {monthLabel(latestMonth)}
            <span> redemptions</span>
          </span>
          <Icon name="arrow" />
        </Link>
        <button
          aria-label="About the data"
          title="About the data"
          className="icon-button"
          onClick={() => setAbout(true)}
        >
          <InfoIcon />
        </button>
        <button
          aria-label="Switch theme"
          title="Switch theme"
          className="icon-button"
          onClick={() => setTheme(isDarkTheme ? 'light' : 'dark')}
        >
          <SunIcon className="hidden dark:block" />
          <MoonIcon className="dark:hidden" />
        </button>
      </div>
      {about && (
        <Dialog title="About the data" onClose={() => setAbout(false)}>
          <div className="about">
            <p>
              Explore {months.length} months of Singapore Airlines Spontaneous
              Escapes redemptions, from {periodLabel(months)}. We count each
              direction and cabin separately in a travel month.
            </p>
            <h3>Route frequency</h3>
            <p>
              A route counts once per direction each month, even when several
              cabins appear. Both directions means the two appeared in the same
              month. The cabins can differ.
            </p>
            <h3>Gaps in the archive</h3>
            <p>
              There were no redemptions in February 2018. The promotion paused
              from April 2020 to March 2022. We leave these months out of the
              totals.
            </p>
            <h3>Blackout dates</h3>
            <p>
              A day counts as blocked only when the restrictions cover every
              listed flight. Some promotions span two months, so one month can
              be fully blocked.
            </p>
            <h3>Historical flights</h3>
            <label className="check">
              <input
                type="checkbox"
                checked={includeSilkAir}
                onChange={(e) => {
                  update({
                    ...defaultFilters,
                    includeSilkAir: e.target.checked,
                  });
                  setAbout(false);
                }}
              />
              Include historical SilkAir flights
            </label>
            <p>Changing this setting resets the filters.</p>
            <footer>
              <Link
                href={'/v3/changelog' + supportQuery}
                prefetch={false}
                onClick={() => setAbout(false)}
              >
                <BookOpenIcon />
                Changelog
              </Link>
              <Link
                href={'/v3/feedback' + supportQuery}
                prefetch={false}
                onClick={() => setAbout(false)}
              >
                <MessageCircleIcon />
                Feedback
              </Link>
              <a
                href="https://www.buymeacoffee.com/ruibinch"
                target="_blank"
                rel="noopener noreferrer"
              >
                <CoffeeIcon />
                Buy me a kopi
              </a>
            </footer>
          </div>
        </Dialog>
      )}
    </header>
  );
}
