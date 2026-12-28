import { trackEvent } from '@/analytics';
import type { BoardFilters } from '@/common/board/filters';
import { monthLabel } from '@/common/board/periods';
import { useTheme } from '@/components/common/use-theme';
import { CalendarIcon } from '@/components/icons/calendar';
import { InfoIcon } from '@/components/icons/info';
import { MoonIcon } from '@/components/icons/moon';
import { SunIcon } from '@/components/icons/sun';
import Image from 'next/image';
import Link from 'next/link';
import { useEffect, useState } from 'react';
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
  const { href, current, latestMonth } = useBoardLinks(filters);
  const [about, setAbout] = useState(false);
  const { isDarkTheme, setTheme } = useTheme();

  useEffect(() => {
    const url = new URL(window.location.href);
    if (url.searchParams.get('about') !== '1') return;
    setAbout(true);
    url.searchParams.delete('about');
    window.history.replaceState(null, '', url);
  }, []);
  return (
    <header className="board-header">
      <Link href="/" className="wordmark" prefetch={false}>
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
        <Link
          href={href('/')}
          prefetch={false}
          aria-current={current('/')}
          onClick={() => trackEvent(['navbar'], { page: 'Explore' })}
        >
          <Icon name="chart" />
          Explore
        </Link>
        <Link
          href={href('/month')}
          prefetch={false}
          aria-current={current('/month')}
          onClick={() =>
            trackEvent(['navbar'], { page: 'Monthly redemptions' })
          }
        >
          <CalendarIcon />
          Monthly redemptions
        </Link>
        <Link
          href={href('/insights')}
          prefetch={false}
          aria-current={current('/insights')}
          onClick={() => trackEvent(['navbar'], { page: 'Insights' })}
        >
          <Icon name="compass" />
          Insights
        </Link>
      </nav>
      <div className="header-actions">
        <Link
          href={'/month/' + latestMonth}
          prefetch={false}
          className="latest"
          onClick={() =>
            trackEvent(['navbar'], { page: 'Latest month', month: latestMonth })
          }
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
          onClick={() => {
            trackEvent(['about']);
            setAbout(true);
          }}
        >
          <InfoIcon />
        </button>
        <button
          aria-label="Switch theme"
          title="Switch theme"
          className="icon-button"
          onClick={() => {
            const theme = isDarkTheme ? 'light' : 'dark';
            trackEvent(['theme', theme]);
            setTheme(theme);
          }}
        >
          <SunIcon className="hidden dark:block" />
          <MoonIcon className="dark:hidden" />
        </button>
      </div>
      {about && (
        <AboutDialog
          includeSilkAir={includeSilkAir}
          update={update}
          onClose={() => setAbout(false)}
        />
      )}
    </header>
  );
}
