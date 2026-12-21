import type { ButtonHTMLAttributes, ReactNode } from 'react';
import { Loader2 } from 'lucide-react';

interface GoldButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  children: ReactNode;
  variant?: 'solid' | 'outline' | 'ghost';
  loading?: boolean;
}

export function GoldButton({
  children,
  variant = 'solid',
  loading = false,
  className = '',
  disabled,
  ...rest
}: GoldButtonProps) {
  const base =
    'gold-ring-focus inline-flex min-h-[52px] items-center justify-center gap-2 rounded-full px-7 py-3 text-base font-semibold tracking-wide transition-all duration-300 disabled:cursor-not-allowed disabled:opacity-50';
  const styles =
    variant === 'solid'
      ? 'bg-gradient-to-r from-gold-deep via-gold to-gold-light text-ink shadow-gold hover:shadow-gold hover:brightness-110 active:scale-[0.98]'
      : variant === 'outline'
        ? 'border border-gold/60 bg-transparent text-gold-light hover:border-gold hover:bg-gold/10 active:scale-[0.98]'
        : 'text-gold-light underline-offset-4 hover:underline';
  return (
    <button
      className={`${base} ${styles} ${className}`}
      disabled={disabled || loading}
      {...rest}
    >
      {loading ? <Loader2 className="h-5 w-5 animate-spin" aria-hidden="true" /> : null}
      {children}
    </button>
  );
}

export function Divider({ className = '' }: { className?: string }) {
  return (
    <div className={`flex items-center justify-center gap-3 ${className}`} aria-hidden="true">
      <span className="gold-hairline w-16 sm:w-24" />
      <span className="h-1.5 w-1.5 rotate-45 bg-gold" />
      <span className="gold-hairline w-16 sm:w-24" />
    </div>
  );
}

export function FullPageSpinner({ label = 'Preparing something special…' }: { label?: string }) {
  return (
    <div className="flex min-h-[100dvh] flex-col items-center justify-center gap-4 bg-ink px-6 text-center">
      <Loader2 className="h-8 w-8 animate-spin text-gold" aria-label="Loading" />
      <p className="font-letter text-xl italic text-muted">{label}</p>
    </div>
  );
}

export function inputClassName(extra = ''): string {
  return `gold-ring-focus w-full rounded-xl border border-gold/20 bg-coal px-4 py-3 text-base text-ivory placeholder:text-muted/60 transition-colors focus:border-gold/60 ${extra}`;
}

export function formatDateTime(iso: string | null): string {
  if (!iso) return '—';
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return '—';
  return date.toLocaleString(undefined, {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  });
}

export function formatDate(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return '—';
  return date.toLocaleDateString(undefined, { day: 'numeric', month: 'short', year: 'numeric' });
}
