import type { ReactNode } from 'react';
import { SiteFooter } from '@/components/layout/SiteFooter';
import { SiteHeader } from '@/components/layout/SiteHeader';

export function SiteLayout({ children }: { children: ReactNode }) {
  return (
    <div className="bg-page flex min-h-dvh flex-col overflow-x-hidden">
      <a
        href="#konten-utama"
        className="sr-only focus:not-sr-only focus:fixed focus:top-4 focus:left-4 focus:z-50 focus:rounded-full focus:bg-surface focus:px-5 focus:py-3 focus:text-sm focus:font-bold focus:text-ink focus:shadow-card focus:outline-2 focus:outline-focus"
      >
        Lewati ke konten utama
      </a>
      <SiteHeader />
      <main id="konten-utama" tabIndex={-1} className="flex-1 outline-none">
        {children}
      </main>
      <SiteFooter />
    </div>
  );
}
