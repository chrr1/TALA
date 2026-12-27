import { Link } from 'react-router';
import { cn } from '@/lib/cn';

/** Tanda merek ThinkTrail: tiga titik yang terhubung seperti jalur bercabang. */
export function BrandMark({ className }: { className?: string }) {
  return (
    <span
      aria-hidden="true"
      className={cn(
        'bg-action text-ink shadow-button inline-grid size-9 place-items-center rounded-[0.85rem] border border-white/50',
        className,
      )}
    >
      <svg
        viewBox="0 0 24 24"
        className="size-5"
        fill="none"
        stroke="currentColor"
        strokeWidth={2}
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <circle cx="12" cy="5" r="2" fill="currentColor" stroke="none" />
        <path d="M12 7v4c0 2-3 2.5-4.5 4.5" />
        <path d="M12 11c0 2 3 2.5 4.5 4.5" />
        <circle cx="6.5" cy="18" r="1.8" fill="currentColor" stroke="none" />
        <circle cx="17.5" cy="18" r="1.8" fill="currentColor" stroke="none" />
      </svg>
    </span>
  );
}

interface BrandProps {
  className?: string;
  to?: string;
  showWordmark?: boolean;
}

export function Brand({ className, to = '/', showWordmark = true }: BrandProps) {
  return (
    <Link
      to={to}
      aria-label="ThinkTrail — kembali ke beranda"
      className={cn(
        'focus-visible:outline-focus inline-flex min-h-11 items-center gap-2.5 rounded-full focus-visible:outline-2 focus-visible:outline-offset-4',
        className,
      )}
    >
      <BrandMark />
      {showWordmark ? <span className="text-ink text-xl font-extrabold tracking-tight">ThinkTrail</span> : null}
    </Link>
  );
}
