import { cn } from '@/lib/cn';

/**
 * The Bound Ledger mark: a single bound volume seen from the spine —
 * raised bands above and below a title cartouche.
 */
export function LogoMark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 64 64" className={cn('h-10 w-10', className)} aria-hidden="true">
      <rect x="25" y="6" width="14" height="52" rx="2" className="fill-ink" />
      <rect x="25" y="14" width="14" height="3" className="fill-accent" />
      <rect x="25" y="47" width="14" height="3" className="fill-accent" />
      <rect
        x="28.5"
        y="25"
        width="7"
        height="14"
        fill="none"
        strokeWidth="1.5"
        className="stroke-accent"
      />
    </svg>
  );
}

export function LogoLockup({ dark = false }: { dark?: boolean }) {
  return (
    <span className="flex min-w-0 items-center gap-3">
      {dark ? (
        <svg viewBox="0 0 64 64" className="h-10 w-10 shrink-0" aria-hidden="true">
          <rect x="25" y="6" width="14" height="52" rx="2" fill="#F4F2EC" />
          <rect x="25" y="14" width="14" height="3" fill="#7C2D26" />
          <rect x="25" y="47" width="14" height="3" fill="#7C2D26" />
          <rect x="28.5" y="25" width="7" height="14" fill="none" stroke="#7C2D26" strokeWidth="1.5" />
        </svg>
      ) : (
        <LogoMark className="shrink-0" />
      )}
      <span className="flex min-w-0 flex-col">
        <span
          className={cn(
            'font-serif text-xl leading-none font-bold tracking-tight whitespace-nowrap',
            dark ? 'text-stage' : 'text-ink',
          )}
        >
          Bound Ledger
        </span>
        <span
          className={cn(
            'mt-1 text-[10px] font-medium tracking-[0.18em] uppercase',
            dark ? 'text-stage/60' : 'text-ink-soft',
          )}
        >
          Top 10 U.S. Corporate Financial Filings
        </span>
      </span>
    </span>
  );
}
