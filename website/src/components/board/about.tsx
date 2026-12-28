import { trackEvent } from '@/analytics';
import { defaultFilters } from '@/common/board/filters';
import { BookOpenIcon } from '@/components/icons/book-open';
import { ChevronDownIcon } from '@/components/icons/chevron-down';
import { CoffeeIcon } from '@/components/icons/coffee';
import { MessageCircleIcon } from '@/components/icons/message-circle';
import Link from 'next/link';
import type { ReactNode } from 'react';
import { Dialog } from './controls';
import type { UpdateFilters } from './use-board';

const promotionUrl =
  'https://www.singaporeair.com/en_UK/sg/plan-travel/promotions/global/kf/kf-promo/kfescapes/';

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
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      onClick={() => {
        const domain = new URL(href).hostname;
        if (domain === 'www.buymeacoffee.com') trackEvent(['coffeeExternal']);
        else trackEvent(['outbound'], { domain });
      }}
    >
      {children}
    </a>
  );
}

interface AboutDialogProps {
  includeSilkAir: boolean;
  update: UpdateFilters;
  onClose: () => void;
}

export function AboutDialog({
  includeSilkAir,
  update,
  onClose,
}: AboutDialogProps) {
  const supportQuery = includeSilkAir ? '?silk=1' : '';
  return (
    <Dialog title="About the data" onClose={onClose}>
      <div className="about">
        <h3>What is Spontaneous Escapes?</h3>
        <p>
          It is a monthly Singapore Airlines promotion for KrisFlyer members,
          where the number of miles required for a ticket redemption in the
          following month is reduced, typically by <strong>30%</strong>.
        </p>
        <p>
          The redemption routes and cabins vary from month to month. This site
          collates the historical redemptions data, allowing for searching and
          uncovering useful insights.
        </p>
        <p>
          See the{' '}
          <ExternalLink href={promotionUrl}>
            latest redemption on the official SIA page
          </ExternalLink>{' '}
          and subscribe to{' '}
          <ExternalLink href="https://t.me/kfspontaneousescapes">
            the Telegram channel
          </ExternalLink>{' '}
          for notifications upon the release of a new redemption.
        </p>

        <Question title="Which months are included?">
          <p>
            The archive range runs from Nov 2017 till present, with the
            exception of February 2018 - when no redemptions were released - and
            April 2020 to March 2022 - when redemptions were paused due to
            COVID-19.
          </p>
        </Question>
        <Question title="How are airports grouped?">
          <p>
            Airports are grouped by city, for cities that have multiple
            associated airport codes. For example, Tokyo (TYO) includes both
            Haneda (HND) and Narita (NRT). Search for any of these three codes
            to see the same route history.
          </p>
        </Question>
        <Question title="Where does the data come from?">
          <p>
            A combination of scraping the live and archived versions of the{' '}
            <ExternalLink href={promotionUrl}>
              KrisFlyer Spontaneous Escapes page
            </ExternalLink>{' '}
            as well as parsing the data published on the{' '}
            <ExternalLink href="https://milelion.com/?s=spontaneous">
              MileLion
            </ExternalLink>
            /
            <ExternalLink href="https://mainlymiles.com/?s=spontaneous">
              MainlyMiles
            </ExternalLink>{' '}
            blogs for older releases.
          </p>
          <p>
            This is a personal project with no affiliation to Singapore
            Airlines.
          </p>
        </Question>

        <label className="check">
          <input
            type="checkbox"
            checked={includeSilkAir}
            onChange={(e) => {
              trackEvent(['silkAir'], { enabled: e.target.checked });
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
            href={'/changelog' + supportQuery}
            prefetch={false}
            onClick={onClose}
          >
            <BookOpenIcon />
            Changelog
          </Link>
          <Link
            href={'/feedback' + supportQuery}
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
