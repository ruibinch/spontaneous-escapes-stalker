import { defaultFilters, getFilterQuery } from '@/common/board/filters';
import { periodLabel } from '@/common/board/periods';
import { BookOpenIcon } from '@/components/icons/book-open';
import { ChevronDownIcon } from '@/components/icons/chevron-down';
import { CoffeeIcon } from '@/components/icons/coffee';
import { MessageCircleIcon } from '@/components/icons/message-circle';
import Link from 'next/link';
import type { ReactNode } from 'react';
import { Dialog } from './controls';
import type { UpdateFilters } from './use-board';

function Question({ title, children }: { title: string; children: ReactNode }) {
  return (
    <details>
      <summary>
        {title}
        <ChevronDownIcon aria-hidden="true" />
      </summary>
      {children}
    </details>
  );
}

function ExternalLink({
  href,
  children,
}: {
  href: string;
  children: ReactNode;
}) {
  return (
    <a href={href} target="_blank" rel="noopener noreferrer">
      {children}
    </a>
  );
}

interface AboutDialogProps {
  months: string[];
  includeSilkAir: boolean;
  update: UpdateFilters;
  onClose: () => void;
}

export function AboutDialog({
  months,
  includeSilkAir,
  update,
  onClose,
}: AboutDialogProps) {
  const supportQuery = includeSilkAir ? '?silk=1' : '';
  const example = getFilterQuery({
    ...defaultFilters,
    route: 'SINDPS',
    cabins: ['J'],
    months: ['12'],
    includeSilkAir,
  });

  return (
    <Dialog title="About the data" onClose={onClose}>
      <div className="about">
        <h3>What is Spontaneous Escapes?</h3>
        <p>
          It’s a monthly Singapore Airlines promotion for KrisFlyer members. You
          typically need <strong>30% fewer miles</strong> to book selected
          flights for travel the following month.
        </p>
        <p>
          The routes and cabins change each month. Search past promotions to see
          how often a route appeared in each direction and which dates were
          blacked out. Try{' '}
          <Link href={'/v3' + example} prefetch={false} onClick={onClose}>
            Business Class to Bali in December
          </Link>
          .
        </p>
        <p>
          See the{' '}
          <ExternalLink href="https://www.singaporeair.com/en_UK/sg/plan-travel/promotions/global/kf/kf-promo/kfescapes/">
            latest promotion
          </ExternalLink>{' '}
          or get{' '}
          <ExternalLink href="https://t.me/kfspontaneousescapes">
            Telegram alerts
          </ExternalLink>
          .
        </p>

        <Question title="Which months are included?">
          <p>
            The archive covers {months.length} travel months from{' '}
            {periodLabel(months)}. We group redemptions by the month you fly.
            For example, a promotion announced in March for travel in April
            appears under April.
          </p>
          <p>
            Spontaneous Escapes began in September 2017. We’re missing the first
            two months. There were no redemptions for February 2018, and the
            promotion paused from April 2020 to March 2022 during COVID-19.
            These months are excluded from the totals.
          </p>
        </Question>
        <Question title="How are redemptions counted?">
          <p>
            Each cabin and direction counts once per travel month, regardless of
            the number of flights. If Singapore to Bali appears in Economy and
            Business Class in December, that’s two redemptions. The route
            history counts December once for that direction.
          </p>
          <p>
            In Explore, “Both directions” means the promotion included flights
            both ways in the same travel month. The cabins can differ.
          </p>
        </Question>
        <Question title="How are airports grouped?">
          <p>
            We group airports by city. For example, Tokyo (TYO) includes both
            Haneda (HND) and Narita (NRT). Search for any of these three codes
            to see the same route history.
          </p>
        </Question>
        <Question title="How do blackout dates work?">
          <p>
            A blackout date is a day when the discount doesn’t apply. We count a
            date as blocked only if every flight listed for that cabin and
            direction was blocked that day.
          </p>
          <p>
            A single promotion can cover two months. For example, the March and
            April 2024 promotion included Singapore to Johannesburg. Every day
            in April was blocked, while all of March was eligible.
          </p>
        </Question>
        <Question title="Where does the data come from?">
          <p>
            We collect Singapore Airlines’ published redemption lists from its
            website and archived copies. For older promotions, we also use
            reports from{' '}
            <ExternalLink href="https://milelion.com/?s=spontaneous">
              The MileLion
            </ExternalLink>{' '}
            and{' '}
            <ExternalLink href="https://mainlymiles.com/?s=spontaneous">
              MainlyMiles
            </ExternalLink>
            . Each entry represents a published discount. We don’t track how
            many seats were available or booked.
          </p>
          <p>
            This is a personal project with no affiliation to Singapore
            Airlines.{' '}
            <ExternalLink href="https://milelion.com/2024/04/07/now-live-krisflyer-spontaneous-escapes-analysis-tool-seat/">
              Read more about the project on The MileLion
            </ExternalLink>
            .
          </p>
        </Question>

        <label className="check">
          <input
            type="checkbox"
            checked={includeSilkAir}
            onChange={(e) => {
              update({
                ...defaultFilters,
                includeSilkAir: e.target.checked,
              });
              onClose();
            }}
          />
          Include historical SilkAir flights
        </label>
        <p>
          Earlier promotions also included SilkAir before it merged with
          Singapore Airlines. Changing this setting resets your filters.
        </p>
        <footer>
          <Link
            href={'/v3/changelog' + supportQuery}
            prefetch={false}
            onClick={onClose}
          >
            <BookOpenIcon />
            Changelog
          </Link>
          <Link
            href={'/v3/feedback' + supportQuery}
            prefetch={false}
            onClick={onClose}
          >
            <MessageCircleIcon />
            Feedback
          </Link>
          <ExternalLink href="https://www.buymeacoffee.com/ruibinch">
            <CoffeeIcon />
            Buy me a kopi
          </ExternalLink>
        </footer>
      </div>
    </Dialog>
  );
}
