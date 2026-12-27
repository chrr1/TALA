import { cn } from '@/lib/cn';

export type ButtonVariant = 'primary' | 'secondary' | 'ghost';
export type ButtonSize = 'sm' | 'md' | 'lg';

const base =
  'inline-flex items-center justify-center gap-2 rounded-full font-bold tracking-tight transition duration-200 ease-soft focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus disabled:cursor-not-allowed disabled:opacity-60 active:translate-y-px';

const variants: Record<ButtonVariant, string> = {
  primary: 'bg-action text-ink shadow-button border border-white/50 hover:brightness-[1.03]',
  secondary: 'border border-line bg-surface text-ink shadow-soft hover:bg-blush/30',
  ghost: 'text-ink hover:bg-white/70',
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
