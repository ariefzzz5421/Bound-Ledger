'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { ArrowLeft, ArrowRight, Check, Copy, ExternalLink, X } from 'lucide-react';
import {
  FILTERS,
  FILINGS,
  epsRow,
  freeCashFlowRow,
  latestNetIncome,
  latestRevenue,
  latestYear,
  type Filing,
  type FilterGroup,
} from '@/data/filings';
import { fmtDate, fmtEps, fmtFiscalYearEnd, fmtUsdCompact, fmtUsdFull, toRoman } from '@/lib/format';
import { CompanyLogo } from '@/components/CompanyLogo';
import { SpeedCounter } from '@/components/SpeedCounter';
import { StatementSheet } from '@/components/StatementSheet';
import { cn } from '@/lib/cn';

const SPRING = { type: 'spring', stiffness: 320, damping: 28 } as const;

type FilterId = FilterGroup | 'ALL';

/* ------------------------------------------------------------------ */
/*  Book spine                                                         */
/* ------------------------------------------------------------------ */

function BookSpine({
  filing,
  isOpen,
  reduce,
  onOpen,
  registerRef,
}: {
  filing: Filing;
  isOpen: boolean;
  reduce: boolean;
  onOpen: (f: Filing) => void;
  registerRef: (ticker: string, el: HTMLButtonElement | null) => void;
}) {
  return (
    <div className="flex shrink-0 flex-col items-center gap-2">
      {/* Mark flag above the spine */}
      <span className="flex items-center gap-1.5 border border-ink/25 bg-sheet px-1.5 py-0.5 font-mono text-[9px] font-medium tracking-[0.14em] whitespace-nowrap text-ink-soft">
        <span className="h-1 w-1 rounded-full bg-accent" aria-hidden="true" />
        {filing.flag}
      </span>
      <motion.button
        type="button"
        ref={(el) => registerRef(filing.ticker, el)}
        onClick={() => onOpen(filing)}
        aria-label={`Open the ${filing.name} ledger`}
        aria-pressed={isOpen}
        className={cn(
          'relative block h-[330px] w-[68px] shrink-0 cursor-pointer overflow-hidden rounded-[3px] text-left',
          'shadow-[0_10px_18px_rgba(28,25,23,0.28)] focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-accent',
          isOpen && 'ring-2 ring-accent ring-offset-2 ring-offset-stage',
        )}
        style={{ backgroundColor: filing.spineTone }}
        whileHover={reduce ? undefined : { y: -10 }}
        animate={{ y: isOpen && !reduce ? -14 : 0 }}
        transition={SPRING}
      >
        {/* binding ridge */}
        <span className="absolute inset-y-0 left-0 w-[7px] bg-black/30" aria-hidden="true" />
        <span className="absolute inset-y-0 left-[7px] w-px bg-white/15" aria-hidden="true" />
        {/* raised bands */}
        <span className="absolute inset-x-0 top-7 h-[3px] bg-white/15" aria-hidden="true" />
        <span className="absolute inset-x-0 bottom-7 h-[3px] bg-white/15" aria-hidden="true" />
        {/* volume */}
        <span className="absolute inset-x-0 top-2.5 text-center font-mono text-[9px] tracking-[0.2em] text-white/60">
          VOL. {toRoman(filing.rank)}
        </span>
        {/* vertical title */}
        <span className="absolute inset-0 flex items-center justify-center">
          <span className="rotate-180 font-serif text-[15px] font-semibold tracking-wide whitespace-nowrap text-[#F2EDE3] [writing-mode:vertical-rl]">
            {filing.spineName}
          </span>
        </span>
        {/* ticker + latest fiscal year */}
        <span className="absolute inset-x-0 bottom-2.5 flex flex-col items-center gap-0.5">
          <span className="font-mono text-[10px] font-bold tracking-wider text-white/95">{filing.ticker}</span>
          <span className="font-mono text-[9px] text-white/60">{latestYear(filing)}</span>
        </span>
      </motion.button>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/*  Open ledger spread                                                 */
/* ------------------------------------------------------------------ */

function LedgerBrief({ filing }: { filing: Filing }) {
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    setCopied(false);
  }, [filing.ticker]);

  useEffect(() => {
    if (!copied) return;
    const t = window.setTimeout(() => setCopied(false), 2000);
    return () => window.clearTimeout(t);
  }, [copied]);

  const copy = async () => {
    const ni = latestNetIncome(filing);
    const brief = [
      `${filing.name} (${filing.ticker}) — ${latestYear(filing)}`,
      `Revenue: ${fmtUsdFull(latestRevenue(filing))}`,
      `Net income: ${ni !== undefined ? fmtUsdFull(ni) : '—'}`,
      'Source: SEC EDGAR (Form 10-K)',
    ].join('\n');
    try {
      await navigator.clipboard.writeText(brief);
      setCopied(true);
    } catch {
      const ta = document.createElement('textarea');
      ta.value = brief;
      document.body.appendChild(ta);
      ta.select();
      try {
        document.execCommand('copy');
        setCopied(true);
      } catch {
        /* clipboard unavailable — leave state unchanged */
      }
      document.body.removeChild(ta);
    }
  };

  return (
    <button
      type="button"
      onClick={copy}
      className="inline-flex items-center gap-2 border border-ink/30 px-4 py-2 text-sm font-medium text-ink transition-colors hover:border-accent hover:text-accent"
    >
      {copied ? <Check className="h-4 w-4" aria-hidden="true" /> : <Copy className="h-4 w-4" aria-hidden="true" />}
      {copied ? 'Copied' : 'COPY LEDGER BRIEF'}
    </button>
  );
}

function Spread({ filing, onClose }: { filing: Filing; onClose: () => void }) {
  const eps = epsRow(filing);
  const fcf = freeCashFlowRow(filing);
  const ni = latestNetIncome(filing);

  return (
    <div className="relative border border-hairline bg-sheet p-4 shadow-[0_18px_36px_rgba(28,25,23,0.14)] sm:p-6">
      <button
        type="button"
        onClick={onClose}
        aria-label="Close the open ledger"
        className="absolute top-3 right-3 flex h-8 w-8 items-center justify-center text-ink-soft transition-colors hover:text-accent"
      >
        <X className="h-4 w-4" aria-hidden="true" />
      </button>

      <div className="flex min-w-0 flex-wrap items-start gap-4 pr-8">
        <CompanyLogo filing={filing} className="h-14 w-14" />
        <div className="min-w-0">
          <h3 className="font-serif text-2xl font-bold tracking-tight text-ink">{filing.name}</h3>
          <p className="mt-1 font-mono text-[11px] tracking-[0.14em] text-ink-soft uppercase">
            {filing.flag} · Form 10-K · Filed {fmtDate(filing.filingDate)} · Fiscal year ends{' '}
            {fmtFiscalYearEnd(filing.fiscalYearEnd)}
          </p>
        </div>
      </div>

      <div className="mt-5 grid grid-cols-2 gap-4 border-y border-hairline py-4 lg:grid-cols-4">
        <div className="min-w-0">
          <p className="text-[10px] font-medium tracking-[0.18em] text-ink-soft uppercase">
            Revenue · {latestYear(filing)}
          </p>
          <SpeedCounter
            value={latestRevenue(filing)}
            className="mt-1 block font-mono text-2xl font-semibold text-ink sm:text-[28px]"
          />
        </div>
        <div className="min-w-0">
          <p className="text-[10px] font-medium tracking-[0.18em] text-ink-soft uppercase">
            Net income · {latestYear(filing)}
          </p>
          {ni !== undefined ? (
            <SpeedCounter
              value={ni}
              className="mt-1 block font-mono text-2xl font-semibold text-ink sm:text-[28px]"
            />
          ) : (
            <span className="mt-1 block font-mono text-2xl font-semibold text-ink">—</span>
          )}
        </div>
        <div className="min-w-0">
          <p className="text-[10px] font-medium tracking-[0.18em] text-ink-soft uppercase">Diluted EPS</p>
          <span className="mt-1 block font-mono text-2xl font-semibold text-ink tabular-nums">
            {eps ? fmtEps(eps.values[eps.values.length - 1]) : '—'}
          </span>
        </div>
        <div className="min-w-0">
          <p className="text-[10px] font-medium tracking-[0.18em] text-ink-soft uppercase">Free cash flow</p>
          <span className="mt-1 block font-mono text-2xl font-semibold text-ink tabular-nums">
            {fcf ? fmtUsdCompact(fcf.values[fcf.values.length - 1]) : '—'}
          </span>
        </div>
      </div>

      <div className="mt-6 grid min-w-0 gap-4 lg:grid-cols-3">
        <StatementSheet filing={filing} sheetNo="01" title="Income Statement" rows={filing.statements.income} />
        <StatementSheet filing={filing} sheetNo="02" title="Balance Sheet" rows={filing.statements.balance} />
        <StatementSheet filing={filing} sheetNo="03" title="Cash Flow Statement" rows={filing.statements.cashflow} />
      </div>

      <div className="mt-6 flex flex-wrap items-center gap-3">
        <a
          href={filing.filingUrl}
          target="_blank"
          rel="noreferrer"
          className="inline-flex items-center gap-2 bg-accent px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-accent-deep"
        >
          OPEN FULL FILING
          <ExternalLink className="h-4 w-4" aria-hidden="true" />
        </a>
        <LedgerBrief filing={filing} />
        <Link
          href={`/filings/${filing.ticker}`}
          className="ml-auto text-sm font-medium text-ink underline decoration-accent decoration-2 underline-offset-4 transition-colors hover:text-accent"
        >
          Full filing page →
        </Link>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/*  The shelf                                                          */
/* ------------------------------------------------------------------ */

export function BoundLedgerShelf() {
  const reduce = useReducedMotion() ?? false;
  const [filter, setFilter] = useState<FilterId>('ALL');
  const [openTicker, setOpenTicker] = useState<string | null>(null);
  const [focusIdx, setFocusIdx] = useState(0);

  const trackRef = useRef<HTMLDivElement | null>(null);
  const spineRefs = useRef(new Map<string, HTMLButtonElement>());
  const dragRef = useRef({ active: false, startX: 0, startLeft: 0, moved: false });
  const suppressClickRef = useRef(false);

  const visible = FILINGS.filter((f) => filter === 'ALL' || f.filterGroup === filter);
  const openFiling = openTicker ? FILINGS.find((f) => f.ticker === openTicker) : undefined;

  const registerRef = useCallback((ticker: string, el: HTMLButtonElement | null) => {
    if (el) spineRefs.current.set(ticker, el);
    else spineRefs.current.delete(ticker);
  }, []);

  const focusBook = useCallback(
    (idx: number, list: Filing[]) => {
      const clamped = Math.max(0, Math.min(idx, list.length - 1));
      setFocusIdx(clamped);
      const el = spineRefs.current.get(list[clamped].ticker);
      if (el) {
        el.focus({ preventScroll: true });
        el.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', inline: 'center', block: 'nearest' });
      }
    },
    [reduce],
  );

  const openBook = useCallback(
    (f: Filing) => {
      if (suppressClickRef.current) {
        suppressClickRef.current = false;
        return;
      }
      setOpenTicker(f.ticker);
      const el = spineRefs.current.get(f.ticker);
      el?.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', inline: 'center', block: 'nearest' });
    },
    [reduce],
  );

  /* Drag-to-pan (mouse) + wheel-to-horizontal, both on the shelf track. */
  useEffect(() => {
    const track = trackRef.current;
    if (!track) return;

    const onWheel = (e: WheelEvent) => {
      if (Math.abs(e.deltaY) <= Math.abs(e.deltaX)) return;
      const max = track.scrollWidth - track.clientWidth;
      if (max <= 0) return;
      const next = track.scrollLeft + e.deltaY;
      if (next > 0 && next < max) {
        e.preventDefault();
        track.scrollLeft = next;
      }
    };
    track.addEventListener('wheel', onWheel, { passive: false });
    return () => track.removeEventListener('wheel', onWheel);
  }, []);

  useEffect(() => {
    const onMove = (e: PointerEvent) => {
      const drag = dragRef.current;
      const track = trackRef.current;
      if (!drag.active || !track) return;
      const dx = e.clientX - drag.startX;
      if (Math.abs(dx) > 4) drag.moved = true;
      if (drag.moved) track.scrollLeft = drag.startLeft - dx;
    };
    const onUp = () => {
      if (dragRef.current.active && dragRef.current.moved) {
        suppressClickRef.current = true;
        window.setTimeout(() => {
          suppressClickRef.current = false;
        }, 80);
      }
      dragRef.current.active = false;
      dragRef.current.moved = false;
    };
    window.addEventListener('pointermove', onMove);
    window.addEventListener('pointerup', onUp);
    return () => {
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', onUp);
    };
  }, []);

  /* Escape closes the spread from anywhere. */
  useEffect(() => {
    if (!openTicker) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpenTicker(null);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [openTicker]);

  const onShelfKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'ArrowRight') {
      e.preventDefault();
      focusBook(focusIdx + 1, visible);
    } else if (e.key === 'ArrowLeft') {
      e.preventDefault();
      focusBook(focusIdx - 1, visible);
    } else if (e.key === 'Enter' && e.target === e.currentTarget) {
      e.preventDefault();
      const f = visible[focusIdx];
      if (f) setOpenTicker(f.ticker);
    }
  };

  const scrollShelf = (dir: 1 | -1) => {
    const track = trackRef.current;
    if (!track) return;
    track.scrollBy({ left: dir * track.clientWidth * 0.7, behavior: reduce ? 'auto' : 'smooth' });
  };

  const applyFilter = (id: FilterId) => {
    setFilter(id);
    setFocusIdx(0);
  };

  return (
    <section aria-label="The Bound Ledger shelf" className="min-w-0">
      {/* Sector filter */}
      <div className="flex min-w-0 flex-wrap items-center gap-2" role="group" aria-label="Filter by sector">
        {FILTERS.map((f) => {
          const active = filter === f.id;
          return (
            <button
              key={f.id}
              type="button"
              onClick={() => applyFilter(f.id)}
              aria-pressed={active}
              className={cn(
                'relative border px-3 py-1.5 font-mono text-[11px] tracking-[0.14em] transition-colors',
                active
                  ? 'border-accent text-accent'
                  : 'border-ink/25 text-ink-soft hover:border-ink/50 hover:text-ink',
              )}
            >
              {f.label}
              {active && (
                <motion.span
                  layoutId="filter-underline"
                  className="absolute inset-x-2 -bottom-px h-0.5 bg-accent"
                  transition={SPRING}
                />
              )}
            </button>
          );
        })}
        <div className="ml-auto flex items-center gap-2">
          <button
            type="button"
            onClick={() => scrollShelf(-1)}
            aria-label="Scroll the shelf back"
            className="flex h-8 w-8 items-center justify-center border border-ink/25 text-ink transition-colors hover:border-accent hover:text-accent"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          </button>
          <button
            type="button"
            onClick={() => scrollShelf(1)}
            aria-label="Scroll the shelf forward"
            className="flex h-8 w-8 items-center justify-center border border-ink/25 text-ink transition-colors hover:border-accent hover:text-accent"
          >
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>
      </div>

      {/* Shelf track */}
      <div
        tabIndex={0}
        onKeyDown={onShelfKeyDown}
        aria-label="Book shelf. Use the left and right arrow keys to move between volumes, Enter to open."
        className="mt-6 min-w-0 focus-visible:outline-2 focus-visible:outline-accent"
      >
        <div
          ref={trackRef}
          onPointerDown={(e) => {
            if (e.pointerType !== 'mouse') return;
            dragRef.current = {
              active: true,
              startX: e.clientX,
              startLeft: trackRef.current?.scrollLeft ?? 0,
              moved: false,
            };
          }}
          className="shelf-track flex min-w-0 cursor-grab items-end gap-5 overflow-x-auto px-1 pt-4 active:cursor-grabbing [scrollbar-width:thin]"
        >
          <AnimatePresence mode="popLayout">
            {visible.map((f) => (
              <motion.div
                key={f.ticker}
                layout={!reduce}
                initial={{ opacity: 0, scale: reduce ? 1 : 0.96 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: reduce ? 1 : 0.96 }}
                transition={{ duration: reduce ? 0.1 : 0.25 }}
                className="shrink-0"
              >
                <BookSpine filing={f} isOpen={openTicker === f.ticker} reduce={reduce} onOpen={openBook} registerRef={registerRef} />
              </motion.div>
            ))}
          </AnimatePresence>
        </div>
        {/* shelf plank */}
        <div className="h-[14px] bg-[#3A2C22] shadow-[0_14px_24px_rgba(28,25,23,0.30)]" aria-hidden="true" />
        <div className="h-[6px] bg-[#2C211A]" aria-hidden="true" />
      </div>

      <p className="mt-3 font-mono text-[10px] tracking-[0.18em] text-ink-soft uppercase">
        {visible.length} of 10 volumes · ranked by latest fiscal-year revenue
      </p>

      {/* Open ledger spread */}
      <AnimatePresence initial={false}>
        {openFiling && (
          <motion.div
            key="spread"
            initial={{ opacity: 0, y: reduce ? 0 : 24 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: reduce ? 0 : 16 }}
            transition={SPRING}
            className="mt-8 min-w-0"
          >
            <Spread filing={openFiling} onClose={() => setOpenTicker(null)} />
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}
