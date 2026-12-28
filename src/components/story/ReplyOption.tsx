import { ArrowRightIcon } from '@/components/ui/icons';

interface ReplyOptionProps {
  text: string;
  description?: string;
  disabled?: boolean;
  onSelect: () => void;
}

/**
 * Satu pilihan balasan di ujung percakapan. Mengetuknya langsung mengirim
 * balasan tanpa langkah alasan tambahan.
 */
export function ReplyOption({ text, description, disabled = false, onSelect }: ReplyOptionProps) {
  return (
    <button
      type="button"
      disabled={disabled}
      onClick={onSelect}
      className="group flex w-full items-start gap-3.5 rounded-card border-2 border-ink bg-surface p-4 text-left shadow-soft transition duration-150 ease-soft hover:-translate-y-0.5 hover:bg-peach/30 hover:shadow-card focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus active:translate-y-0 disabled:cursor-not-allowed disabled:opacity-60 disabled:hover:translate-y-0 disabled:hover:bg-surface disabled:hover:shadow-soft sm:gap-4 sm:p-5"
    >
      <span className="min-w-0 flex-1">
        <span className="block text-base leading-snug font-bold text-ink">{text}</span>
        {description ? (
          <span className="mt-1 block text-sm leading-relaxed text-ink-soft">{description}</span>
        ) : null}
      </span>
      <span
        aria-hidden="true"
        className="mt-0.5 grid size-8 shrink-0 place-items-center rounded-full border-2 border-ink bg-primary-soft text-ink transition-colors duration-150 group-hover:bg-peach"
      >
        <ArrowRightIcon className="size-4" />
      </span>
    </button>
  );
}
