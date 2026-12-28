import { ArrowRightIcon } from '@/components/ui/icons';
import { cn } from '@/lib/cn';

interface ReplyOptionProps {
  text: string;
  description?: string;
  disabled?: boolean;
  compact?: boolean;
  onSelect: () => void;
}

/**
 * Satu pilihan balasan di baki bawah percakapan. Mengetuknya langsung mengirim
 * balasan tanpa langkah alasan tambahan.
 */
export function ReplyOption({
  text,
  description,
  disabled = false,
  compact = false,
  onSelect,
}: ReplyOptionProps) {
  return (
    <button
      type="button"
      disabled={disabled}
      onClick={onSelect}
      className={cn(
        'group flex h-full w-full cursor-pointer items-start rounded-card border-2 border-ink bg-surface text-left shadow-soft transition duration-150 ease-soft hover:-translate-y-0.5 hover:bg-peach/30 hover:shadow-card focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus active:translate-y-0 disabled:cursor-not-allowed disabled:opacity-60 disabled:hover:translate-y-0 disabled:hover:bg-surface disabled:hover:shadow-soft',
        compact ? 'gap-2.5 px-3 py-2.5 sm:px-3.5 sm:py-3' : 'gap-3.5 p-4 sm:gap-4 sm:p-5',
      )}
    >
      <span className="min-w-0 flex-1">
        <span
          className={cn(
            'block font-extrabold text-ink',
            compact ? 'text-sm leading-snug' : 'text-base leading-snug',
          )}
        >
          {text}
        </span>
        {description ? (
          <span
            className={cn(
              'block text-ink-soft',
              compact ? 'mt-0.5 text-xs leading-snug' : 'mt-1 text-sm leading-relaxed',
            )}
          >
            {description}
          </span>
        ) : null}
      </span>
      <span
        aria-hidden="true"
        className={cn(
          'grid shrink-0 place-items-center rounded-full border-2 border-ink bg-primary-soft text-ink transition-colors duration-150 group-hover:bg-peach',
          compact ? 'mt-0.5 size-6' : 'mt-0.5 size-8',
        )}
      >
        <ArrowRightIcon className={compact ? 'size-3.5' : 'size-4'} />
      </span>
    </button>
  );
}
