'use client';

import { HeroUIProvider } from '@heroui/react';
import { ThemeProvider } from 'next-themes';
import { useRouter, useSelectedLayoutSegment } from 'next/navigation';
import { Layout } from '../layout/layout';

export function Providers({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const segment = useSelectedLayoutSegment();

  return (
    // HeroUI Link component will use nextjs' router for navigation
    <HeroUIProvider navigate={router.push}>
      <ThemeProvider defaultTheme="light" attribute="class" enableSystem>
        {segment === 'v3' ? children : <Layout>{children}</Layout>}
      </ThemeProvider>
    </HeroUIProvider>
  );
}
