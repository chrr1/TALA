import { cn } from '@/lib/cn';

export type ButtonVariant = 'primary' | 'secondary' | 'ghost';
export type ButtonSize = 'sm' | 'md' | 'lg';

const base =
  'inline-flex items-center justify-center gap-2 rounded-xl border-2 border-ink font-extrabold tracking-tight transition duration-150 ease-soft focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus disabled:cursor-not-allowed disabled:opacity-60 hover:-translate-y-0.5 active:translate-y-0.5';

const variants: Record<ButtonVariant, string> = {
  primary: 'bg-action text-ink shadow-button hover:brightness-[1.03]',
  secondary: 'bg-surface text-ink shadow-soft hover:bg-sky/50',
  ghost: 'border-transparent text-ink hover:border-ink hover:bg-peach/40',
};

const sizes: Record<ButtonSize, string> = {
  sm: 'min-h-11 px-5 text-sm',
  md: 'min-h-12 px-6 text-sm sm:text-base',
  lg: 'min-h-14 px-7 text-base',
};

export interface ButtonStyleOptions {
  variant?: ButtonVariant;
  size?: ButtonSize;
  className?: string;
}

export function buttonClassName(options: ButtonStyleOptions = {}): string {
  const { variant = 'primary', size = 'md', className } = options;
  return cn(base, variants[variant], sizes[size], className);
}
