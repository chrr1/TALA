import { Link } from 'react-router';
import { cn } from '@/lib/cn';

/** Tanda merek TALA sederhana untuk footer. */
export function BrandMark({ className }: { className?: string }) {
  return (
    <span
      aria-hidden="true"
      className={cn(
        'bg-action text-ink shadow-soft inline-grid size-9 place-items-center rounded-xl border-2 border-ink text-xs font-black tracking-tight',
        className,
      )}
    >
      TL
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
        'focus-visible:outline-focus inline-flex min-h-10 shrink-0 items-center whitespace-nowrap rounded-lg px-1 focus-visible:outline-2 focus-visible:outline-offset-4',
        className,
      )}
    >
      <span className="text-ink text-xl font-black tracking-[-0.04em] sm:text-2xl">TALA</span>
    </Link>
  );
}
