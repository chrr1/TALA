import { Link } from 'react-router';
import { cn } from '@/lib/cn';

const LOGO_SRC = `${import.meta.env.BASE_URL}tala.png`;

/** Tanda merek TALA memakai gambar maskot resmi `tala.png`. */
export function BrandMark({ className }: { className?: string }) {
  return (
    <span
      aria-hidden="true"
      className={cn(
        'inline-grid size-9 shrink-0 place-items-center overflow-hidden rounded-xl border-2 border-ink bg-peach/50 p-0.5 shadow-soft',
        className,
      )}
    >
      <img
        src={LOGO_SRC}
        alt=""
        className="h-full w-full object-contain select-none"
      />
    </span>
  );
}

interface BrandProps {
  className?: string;
  to?: string;
}

export function Brand({ className, to = '/' }: BrandProps) {
  return (
    <Link
      to={to}
      aria-label="TALA — kembali ke beranda"
      className={cn(
        'focus-visible:outline-focus inline-flex min-h-10 shrink-0 items-center gap-2 whitespace-nowrap rounded-lg px-1 focus-visible:outline-2 focus-visible:outline-offset-4',
        className,
      )}
    >
      <BrandMark />
      <span className="text-ink text-xl font-black tracking-[-0.04em] sm:text-2xl">TALA</span>
    </Link>
  );
}
