import type { BoardFilters } from '@/common/board/filters';
import { monthLabel } from '@/common/board/periods';
import { useTheme } from '@/components/common/use-theme';
import { CalendarIcon } from '@/components/icons/calendar';
import { InfoIcon } from '@/components/icons/info';
import { MoonIcon } from '@/components/icons/moon';
import { SunIcon } from '@/components/icons/sun';
import Image from 'next/image';
import Link from 'next/link';
import { useState } from 'react';
import { AboutDialog } from './about';
import { Icon } from './controls';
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
        <AboutDialog
          months={months}
          includeSilkAir={includeSilkAir}
          update={update}
          onClose={() => setAbout(false)}
        />
      )}
    </header>
  );
}
