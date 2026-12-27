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
        'group relative flex items-start gap-3.5 rounded-2xl border-2 p-4 shadow-soft transition duration-200 ease-soft sm:gap-4 sm:p-5',
        'has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-focus',
        checked
          ? 'border-primary bg-primary-soft/70 shadow-card'
          : 'border-transparent bg-white hover:border-periwinkle/80 hover:shadow-card',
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
          'grid size-9 shrink-0 place-items-center rounded-xl text-sm font-extrabold transition-colors duration-200',
          checked ? 'bg-primary text-white' : 'bg-primary-soft text-primary',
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
          'mt-0.5 grid size-6 shrink-0 place-items-center rounded-full border-2 transition-colors duration-200',
          checked
            ? 'border-primary bg-primary text-white'
            : 'border-ink-muted/50 bg-white text-transparent',
        )}
      >
        <CheckIcon className="size-3.5" />
      </span>
    </label>
  );
}
