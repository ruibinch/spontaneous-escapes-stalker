import { AnalyticsScript } from '@/analytics';
import { siteUrl } from '@/common/board/urls';
import archive from '@/static/archive.generated.json';
import type { Metadata } from 'next';
import { Providers } from './providers';
import '../styles/globals.css';
import './board.css';
import './explore.css';

const months = Object.keys(archive.months);

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: 'KrisFlyer Spontaneous Escapes Analysis Tool',
  description:
    'Explore Singapore Airlines Spontaneous Escapes redemptions by route, cabin and travel month. Compare both directions, seasonal patterns and blackout dates.',
  applicationName: 'KrisFlyer SEAT',
  icons: {
    icon: [
      { url: '/favicon.ico', sizes: 'any' },
      { url: '/favicon-32x32.png', sizes: '32x32', type: 'image/png' },
      { url: '/favicon-16x16.png', sizes: '16x16', type: 'image/png' },
    ],
    apple: [{ url: '/apple-touch-icon.png', sizes: '180x180' }],
    other: [
      {
        rel: 'android-chrome',
        url: '/android-chrome-192x192.png',
        sizes: '192x192',
        type: 'image/png',
      },
      {
        rel: 'android-chrome',
        url: '/android-chrome-512x512.png',
        sizes: '512x512',
        type: 'image/png',
      },
    ],
  },
  manifest: '/site.webmanifest',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body>
        <Providers latestMonth={months[months.length - 1]}>
          {children}
          <AnalyticsScript />
        </Providers>
      </body>
    </html>
  );
}
