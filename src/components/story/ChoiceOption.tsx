import { CheckIcon } from '@/components/ui/icons';
import { cn } from '@/lib/cn';

interface ChoiceOptionProps {
  name: string;
  value: string;
  letter: string;
  text: string;
  description?: string;
  checked: boolean;
  disabled?: boolean;
  onSelect: (value: string) => void;
}

/**
 * Satu opsi pilihan pada formulir adegan.
 * Memakai radio native (tersembunyi secara visual) agar navigasi panah,
 * pembaca layar, dan pemilihan lewat klik label tetap bekerja.
 */
export function ChoiceOption({
  name,
  value,
  letter,
  text,
  description,
  checked,
  disabled = false,
  onSelect,
}: ChoiceOptionProps) {
  const inputId = `${name}-${value}`;
  const descriptionId = description ? `${inputId}-description` : undefined;

  return (
    <label
      htmlFor={inputId}
      className={cn(
        'group relative flex items-start gap-3.5 rounded-xl border-2 border-ink p-4 shadow-soft transition duration-150 ease-soft sm:gap-4 sm:p-5',
        'has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-focus',
        checked
          ? 'bg-peach shadow-card -translate-y-0.5'
          : 'bg-surface hover:bg-peach/25 hover:-translate-y-0.5',
        disabled ? 'cursor-not-allowed opacity-70' : 'cursor-pointer',
      )}
    >
      <input
        id={inputId}
        type="radio"
        name={name}
        value={value}
        checked={checked}
        disabled={disabled}
        aria-describedby={descriptionId}
        onChange={() => onSelect(value)}
        className="sr-only"
      />
      <span
        aria-hidden="true"
        className={cn(
          'grid size-9 shrink-0 place-items-center rounded-lg border-2 border-ink text-sm font-extrabold transition-colors duration-150',
          checked ? 'bg-primary text-white' : 'bg-primary-soft text-ink',
        )}
      >
        {letter}
      </span>
      <span className="min-w-0 flex-1">
        <span className="block text-base leading-snug font-bold text-ink">{text}</span>
        {description ? (
          <span id={descriptionId} className="mt-1 block text-sm leading-relaxed text-ink-soft">
            {description}
          </span>
        ) : null}
      </span>
      <span
        aria-hidden="true"
        className={cn(
          'mt-0.5 grid size-6 shrink-0 place-items-center rounded-md border-2 border-ink transition-colors duration-150',
          checked
            ? 'bg-primary text-white'
            : 'bg-surface text-transparent',
        )}
      >
        <CheckIcon className="size-3.5" />
      </span>
    </label>
  );
}
