import { Link } from 'react-router';
import { Brand } from '@/components/ui/Brand';
import { buttonClassName } from '@/components/ui/buttonStyles';
import { cn } from '@/lib/cn';

const navLinkClass =
  'min-h-10 shrink-0 items-center whitespace-nowrap rounded-full px-2.5 text-xs font-bold text-ink-soft transition-colors hover:bg-peach/40 hover:text-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus sm:px-3 sm:text-sm';

export function SiteHeader() {
  return (
    <header className="sticky top-0 z-30 border-b-2 border-ink bg-canvas/95 backdrop-blur-md">
      <div className="mx-auto flex h-14 w-full max-w-6xl items-center justify-between gap-2 px-4 sm:h-[4.25rem] sm:px-6">
        <Brand />
        <nav aria-label="Navigasi utama" className="flex items-center gap-1 sm:gap-2">
          <Link to="/#cara-kerja" className={cn(navLinkClass, 'hidden md:inline-flex')}>
            Cara Main
          </Link>
          <Link to="/#kasus" className={cn(navLinkClass, 'inline-flex')}>
            <span className="sm:hidden">Cerita</span>
            <span className="hidden sm:inline">Jalur Belajar</span>
          </Link>
          <Link to="/gabung" className={cn(navLinkClass, 'inline-flex')}>
            <span className="sm:hidden">Gabung</span>
            <span className="hidden sm:inline">Gabung Kelas</span>
          </Link>
          <Link to="/masuk" className={cn(navLinkClass, 'inline-flex')}>
            Guru
          </Link>
          <span className="ml-1 hidden md:block">
            <Link to="/gabung" className={buttonClassName({ size: 'sm' })}>
              Masuk Kelas
            </Link>
          </span>
        </nav>
      </div>
    </header>
  );
}
