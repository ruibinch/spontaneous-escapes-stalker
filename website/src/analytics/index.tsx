'use client';

import { useSearchParams } from '@/hooks/use-search-params';
import { usePathname } from 'next/navigation';
import Script from 'next/script';
import { useEffect, useRef, useState } from 'react';
import { measurePageTime } from './page-time';

const isAnalyticsEnabled = process.env.NEXT_PUBLIC_VERCEL_ENV === 'production';
const campaignKeys = [
  'utm_source',
  'utm_medium',
  'utm_campaign',
  'utm_term',
  'utm_content',
];

type EventData = Record<string, string | number | boolean | null>;

declare global {
  interface Window {
    umami?: {
      track: (
        callback: (props: { referrer: string }) => object,
      ) => Promise<void>;
    };
  }
}

let lastPath = '';
let previousPath = '';

function getView(path: string) {
  if (path.startsWith('/route/')) return 'route';
  if (path.startsWith('/month')) return 'monthly';
  return path === '/' ? 'explore' : path.slice(1);
}

async function send(
  url: string,
  event?: { name: string; data: EventData; title?: string },
) {
  try {
    await window.umami?.track((props) => ({
      ...props,
      url,
      referrer: previousPath || props.referrer,
      ...event,
    }));
  } catch {
    // A blocked or unavailable tracker must never interrupt the action.
  }
}

// Filters use the History API too. Count actual path changes (including Back
// and Forward) and keep only campaign attribution on the landing page.
function trackPage({ pathname, searchParams }: URL) {
  const campaign = new URLSearchParams();
  if (!lastPath) {
    for (const key of campaignKeys) {
      const value = searchParams.get(key);
      if (value) campaign.set(key, value);
    }
  }
  previousPath = lastPath;
  lastPath = pathname;
  void send(pathname + (campaign.size ? '?' + campaign : ''));

  // The next page's title can already be on screen when this one ends.
  const title = document.title;
  const view = getView(pathname);
  return measurePageTime((seconds) => {
    void send(pathname, {
      name: 'pageTime',
      title,
      // Umami's board counts property values. Events also reports total seconds.
      data: { view, seconds, ...(seconds >= 30 && { engagedView: view }) },
    });
  });
}

export function AnalyticsScript() {
  const [ready, setReady] = useState(false);
  const path = usePathname();
  const { searchParams } = useSearchParams();
  const stopTiming = useRef<(() => void) | null>(null);

  useEffect(() => () => stopTiming.current?.(), []);

  useEffect(() => {
    if (!ready || lastPath === path) return;
    // Wait for the board to resolve bookmarks and update the document title.
    const url = new URL(window.location.href);
    if (
      path === url.pathname &&
      searchParams.toString() === url.searchParams.toString()
    ) {
      stopTiming.current?.();
      stopTiming.current = trackPage(url);
    }
  }, [ready, path, searchParams]);

  if (!isAnalyticsEnabled) return null;
  return (
    <Script
      src="https://umami-production-bb5d.up.railway.app/script.js"
      data-website-id="72c90a3b-768b-4f5e-af4e-87b45cb0d3ce"
      data-auto-track="false"
      data-exclude-search="true"
      data-exclude-hash="true"
      onReady={() => setReady(true)}
    />
  );
}

export function trackEvent(eventNameInput: string[], data?: EventData) {
  if (!isAnalyticsEnabled || typeof window === 'undefined') return;

  const url = window.location.pathname;
  void send(url, {
    name: eventNameInput.map(camelCase).join(':'),
    data: { view: getView(url), ...data },
  });
}

function camelCase(str: string) {
  return str.replace(/(?:^\w|[A-Z]|\b\w|\s+)/g, (match, index) => {
    if (+match === 0) return '';
    return index === 0 ? match.toLowerCase() : match.toUpperCase();
  });
}
