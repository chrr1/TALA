import { Mascot } from '@/components/ui/Mascot';
import { cn } from '@/lib/cn';

interface TalaLoadingProps {
  label?: string;
  className?: string;
}

/**
 * Indikator pemuatan bertema maskot Tala dengan titik pixel memantul.
 * Menggantikan spinner polos agar konsisten dengan gaya game pixel-kartun.
 */
export function TalaLoading({ label = 'Memuat…', className }: TalaLoadingProps) {
  return (
    <div
      role="status"
      aria-live="polite"
      className={cn(
        'animate-rise flex flex-col items-center justify-center rounded-panel border-2 border-ink bg-surface px-8 py-10 text-center shadow-card',
        className,
      )}
    >
      <div className="grid size-16 place-items-center rounded-card border-2 border-ink bg-peach/55 shadow-soft">
        <Mascot mood="thinking" size="sm" className="animate-float size-12" />
      </div>

      <div className="mt-4 flex items-center gap-1.5" aria-hidden="true">
        <span className="animate-typing-dot size-2.5 rounded-xs border border-ink bg-peach" />
        <span className="animate-typing-dot size-2.5 rounded-xs border border-ink bg-sky [animation-delay:150ms]" />
        <span className="animate-typing-dot size-2.5 rounded-xs border border-ink bg-lavender [animation-delay:300ms]" />
      </div>

      <p className="mt-3 text-sm font-extrabold text-ink">{label}</p>
    </div>
  );
}
