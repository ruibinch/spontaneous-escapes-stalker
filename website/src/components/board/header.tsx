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
import { recordedMonths, type UpdateFilters } from './use-board';

const latest = recordedMonths[recordedMonths.length - 1];

export function BoardHeader({
  includeSilkAir,
  update,
}: {
  includeSilkAir: boolean;
  update: UpdateFilters;
}) {
  const [about, setAbout] = useState(false);
  const { isDarkTheme, setTheme } = useTheme();
  return (
    <header className="board-header">
      <Link href="/v3" className="wordmark">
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
        <Link href="/v3" aria-current="page">
          <Icon name="chart" />
          Explore
        </Link>
        <Link href="/month" prefetch={false}>
          <CalendarIcon />
          Monthly redemptions
        </Link>
        <Link href="/analysis" prefetch={false}>
          <Icon name="compass" />
          Insights
        </Link>
      </nav>
      <div className="header-actions">
        <Link
          href={'/month/' + latest}
          prefetch={false}
          className="latest"
          aria-label={monthLabel(latest) + ' redemptions'}
        >
          <CalendarIcon />
          <span>
            {monthLabel(latest)}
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
          months={recordedMonths}
          includeSilkAir={includeSilkAir}
          update={update}
          onClose={() => setAbout(false)}
        />
      )}
    </header>
  );
}
