'use client';

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import Link from 'next/link';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { ArrowLeft, ArrowRight, Check, Copy, ExternalLink } from 'lucide-react';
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

/** Deterministic per-book spine height (px): 404 base, ±8 by rank. */
function spineHeight(f: Filing): number {
  return 404 + ((f.rank * 37) % 17) - 8;
}

/** Deterministic in-plane tilt for the featured cover, by rank parity. */
function tiltFor(f: Filing): number {
  return f.rank % 2 === 0 ? -2.4 : 2.4;
}

/* ------------------------------------------------------------------ */
/*  Book spine                                                         */
/* ------------------------------------------------------------------ */

function BookSpine({
  filing,
  isFeatured,
  reduce,
  onFeature,
  registerRef,
}: {
  filing: Filing;
  isFeatured: boolean;
  reduce: boolean;
  onFeature: (f: Filing) => void;
  registerRef: (ticker: string, el: HTMLButtonElement | null) => void;
}) {
  return (
    <motion.button
      type="button"
      ref={(el) => registerRef(filing.ticker, el)}
      onClick={() => onFeature(filing)}
      aria-label={`Feature the ${filing.name} volume`}
      aria-current={isFeatured || undefined}
      tabIndex={isFeatured ? -1 : 0}
      style={{ backgroundColor: filing.spineTone, height: spineHeight(filing) }}
      whileHover={reduce || isFeatured ? undefined : { y: -8 }}
      transition={SPRING}
      className={cn(
        'worn relative flex w-16 shrink-0 cursor-pointer flex-col overflow-hidden rounded-md pr-[10px] text-left',
        'shadow-[0_10px_18px_rgba(28,25,23,0.25)] focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-accent',
        'sm:w-[72px]',
        isFeatured && 'invisible',
      )}
    >
      {/* thickness strip down the right edge */}
      <span className="absolute inset-y-0 right-0 w-[10px] bg-black/30" aria-hidden="true" />
      <span className="absolute inset-y-0 right-[10px] w-px bg-white/15" aria-hidden="true" />
      {/* top-third artwork: ivory label holding the company logo */}
      <span className="mx-2 mt-2.5 block bg-sheet p-1 shadow-[0_1px_2px_rgba(28,25,23,0.3)]">
        <CompanyLogo
          filing={filing}
          className="h-8 w-full border-0 bg-transparent p-0"
          imgClassName="max-h-7"
        />
      </span>
      {/* vertical serif title */}
      <span className="flex flex-1 items-center justify-center py-3">
        <span className="rotate-180 font-serif text-[15px] font-semibold tracking-wide whitespace-nowrap text-[#F2EDE3] [writing-mode:vertical-rl]">
          {filing.spineName}
        </span>
      </span>
      {/* maker mark + boxed label */}
      <span className="flex flex-col items-center gap-1.5 pb-3">
        <span className="font-mono text-[9px] font-bold tracking-[0.14em] text-white/85">
          {filing.ticker}
        </span>
        <span className="border border-white/45 px-1 py-px font-mono text-[8px] tracking-[0.18em] text-white/75">
          10-K
        </span>
      </span>
    </motion.button>
  );
}

/* ------------------------------------------------------------------ */
/*  Featured book — front cover in front of the shelf                  */
/* ------------------------------------------------------------------ */

function FeaturedBook({ filing, reduce }: { filing: Filing; reduce: boolean }) {
  const tilt = tiltFor(filing);

  const scrollToLedger = () => {
    document
      .getElementById('ledger')
      ?.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' });
  };

  return (
    <div className="pointer-events-none absolute inset-x-0 bottom-3 z-10 flex justify-center [perspective:1200px]">
      <AnimatePresence mode="wait">
        <motion.div
          key={filing.ticker}
          initial={
            reduce
              ? { opacity: 0 }
              : { opacity: 0, y: 16, rotate: tilt * 1.6, rotateY: -16 }
          }
          animate={
            reduce ? { opacity: 1 } : { opacity: 1, y: 0, rotate: tilt, rotateY: -9 }
          }
          exit={
            reduce
              ? { opacity: 0, transition: { duration: 0.12 } }
              : {
                  opacity: 0,
                  y: 10,
                  rotate: 0,
                  rotateY: 0,
                  transition: { duration: 0.18, ease: 'easeIn' },
                }
          }
          transition={reduce ? { duration: 0.15 } : SPRING}
          className="pointer-events-auto relative w-[210px] sm:w-[250px]"
          style={{ height: spineHeight(filing) + 14 }}
        >
          {/* soft ground shadow */}
          <span
            className="absolute -bottom-5 left-1/2 h-6 w-[72%] -translate-x-1/2 rounded-full bg-[rgba(28,25,23,0.35)] blur-xl"
            aria-hidden="true"
          />
          <div
            className="worn relative flex h-full flex-col overflow-hidden rounded-md shadow-[24px_32px_48px_rgba(28,25,23,0.35)]"
            style={{ backgroundColor: filing.spineTone }}
          >
            {/* spine edge down the left */}
            <span className="absolute inset-y-0 left-0 w-[12px] bg-black/35" aria-hidden="true" />
            <span className="absolute inset-y-0 left-[12px] w-px bg-white/15" aria-hidden="true" />
            {/* inner hairline frame */}
            <span
              className="pointer-events-none absolute inset-3 left-[22px] border border-white/25"
              aria-hidden="true"
            />
            <div className="relative flex h-full flex-col pl-[12px]">
              <p className="px-4 pt-5 text-center font-mono text-[10px] tracking-[0.22em] text-white/75 uppercase">
                Form 10-K · {latestYear(filing)}
              </p>
              <h3 className="px-4 pt-3 text-center font-serif text-[26px] leading-tight font-bold text-[#F2EDE3]">
                {filing.name}
              </h3>
              {/* artwork plate */}
              <div className="flex justify-center px-6 pt-5">
                <span className="flex items-center justify-center bg-sheet px-4 py-3 shadow-[0_2px_6px_rgba(28,25,23,0.3)]">
                  <CompanyLogo
                    filing={filing}
                    className="h-14 w-[120px] border-0 bg-transparent p-0"
                    imgClassName="max-h-12"
                  />
                </span>
              </div>
              {/* bottom row: volume left, boxed label right */}
              <div className="mt-auto flex items-end justify-between px-5 pb-5">
                <span className="font-mono text-[10px] tracking-[0.2em] text-white/70">
                  VOL. {toRoman(filing.rank)}
                </span>
                <span className="border border-white/50 px-1.5 py-0.5 font-mono text-[9px] tracking-[0.18em] text-white/85">
                  10-K
                </span>
              </div>
            </div>
            {/* circular OPEN button */}
            <button
              type="button"
              onClick={scrollToLedger}
              aria-label={`Open the ${filing.name} ledger`}
              className="absolute top-[58%] left-1/2 flex h-[84px] w-[84px] -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full bg-accent pr-0 pl-[0.24em] font-mono text-[11px] font-semibold tracking-[0.24em] text-white shadow-[0_14px_28px_rgba(28,25,23,0.4)] ring-1 ring-white/25 transition-colors hover:bg-accent-deep focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-accent"
            >
              OPEN
            </button>
          </div>
        </motion.div>
      </AnimatePresence>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/*  Open ledger spread (always shows the featured book)                */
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

function Spread({ filing }: { filing: Filing }) {
  const eps = epsRow(filing);
  const fcf = freeCashFlowRow(filing);
  const ni = latestNetIncome(filing);

  return (
    <div className="relative border border-hairline bg-sheet p-4 shadow-[0_18px_36px_rgba(28,25,23,0.14)] sm:p-6">
      <div className="flex min-w-0 flex-wrap items-start gap-4">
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
/*  Bare prev / next arrow                                             */
/* ------------------------------------------------------------------ */

function StepButton({
  dir,
  onClick,
  label,
}: {
  dir: 1 | -1;
  onClick: () => void;
  label: string;
}) {
  const Icon = dir === 1 ? ArrowRight : ArrowLeft;
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={label}
      className="flex h-11 w-11 items-center justify-center text-ink transition-colors hover:text-accent focus-visible:outline-2 focus-visible:outline-accent"
    >
      <Icon className="h-6 w-6" aria-hidden="true" />
    </button>
  );
}

/* ------------------------------------------------------------------ */
/*  The shelf                                                          */
/* ------------------------------------------------------------------ */

export function BoundLedgerShelf() {
  const reduce = useReducedMotion() ?? false;
  const [filter, setFilter] = useState<FilterId>('ALL');
  const [featuredTicker, setFeaturedTicker] = useState<string>(FILINGS[0].ticker);

  const trackRef = useRef<HTMLDivElement | null>(null);
  const shelfWrapRef = useRef<HTMLDivElement | null>(null);
  const spineRefs = useRef(new Map<string, HTMLButtonElement>());
  const dragRef = useRef({ active: false, startX: 0, startLeft: 0, moved: false });
  const suppressClickRef = useRef(false);

  const visible = useMemo(
    () => FILINGS.filter((f) => filter === 'ALL' || f.filterGroup === filter),
    [filter],
  );
  const featured = FILINGS.find((f) => f.ticker === featuredTicker) ?? visible[0];
  const featuredNi = latestNetIncome(featured);

  const registerRef = useCallback((ticker: string, el: HTMLButtonElement | null) => {
    if (el) spineRefs.current.set(ticker, el);
    else spineRefs.current.delete(ticker);
  }, []);

  const centerSpine = useCallback(
    (ticker: string) => {
      const track = trackRef.current;
      const el = spineRefs.current.get(ticker);
      if (!track || !el) return;
      const left = el.offsetLeft - (track.clientWidth - el.clientWidth) / 2;
      track.scrollTo({ left, behavior: reduce ? 'auto' : 'smooth' });
    },
    [reduce],
  );

  /* Keep the featured book's (hidden) slot centered in the track. */
  useEffect(() => {
    centerSpine(featuredTicker);
  }, [featuredTicker, filter, centerSpine]);

  const feature = useCallback((f: Filing) => {
    if (suppressClickRef.current) {
      suppressClickRef.current = false;
      return;
    }
    setFeaturedTicker(f.ticker);
  }, []);

  const step = useCallback(
    (dir: 1 | -1) => {
      const idx = visible.findIndex((f) => f.ticker === featuredTicker);
      const next = visible[(idx + dir + visible.length) % visible.length];
      if (next) setFeaturedTicker(next.ticker);
    },
    [visible, featuredTicker],
  );

  const applyFilter = useCallback((id: FilterId) => {
    setFilter(id);
    const list = id === 'ALL' ? FILINGS : FILINGS.filter((f) => f.filterGroup === id);
    if (list[0]) setFeaturedTicker(list[0].ticker);
  }, []);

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

  const onShelfKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'ArrowRight') {
      e.preventDefault();
      step(1);
    } else if (e.key === 'ArrowLeft') {
      e.preventDefault();
      step(-1);
    } else if (e.key === 'Escape') {
      e.preventDefault();
      shelfWrapRef.current?.focus();
    }
  };

  return (
    <section aria-label="The Bound Ledger shelf" className="min-w-0">
      {/* Segmented sector filter — one fused control, centered */}
      <div className="flex justify-center px-4">
        <div
          role="group"
          aria-label="Filter by sector"
          className="inline-flex max-w-full overflow-x-auto border border-ink/60 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
        >
          {FILTERS.map((f) => {
            const active = filter === f.id;
            return (
              <button
                key={f.id}
                type="button"
                onClick={() => applyFilter(f.id)}
                aria-pressed={active}
                className={cn(
                  'shrink-0 border-l border-ink/25 px-3 py-2 font-mono text-[11px] tracking-[0.12em] whitespace-nowrap uppercase transition-colors first:border-l-0',
                  active
                    ? 'bg-accent text-white'
                    : 'text-ink-soft hover:bg-ink/5 hover:text-ink',
                )}
              >
                {f.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Shelf + featured cover */}
      <div
        ref={shelfWrapRef}
        tabIndex={0}
        onKeyDown={onShelfKeyDown}
        aria-label="Book shelf. Use the left and right arrow keys to move between volumes."
        className="relative mt-6 min-w-0 focus-visible:outline-2 focus-visible:outline-accent"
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
          className="shelf-track flex min-w-0 cursor-grab items-end gap-[3px] overflow-x-auto px-1 pt-8 active:cursor-grabbing [scrollbar-width:thin]"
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
                <BookSpine
                  filing={f}
                  isFeatured={featuredTicker === f.ticker}
                  reduce={reduce}
                  onFeature={feature}
                  registerRef={registerRef}
                />
              </motion.div>
            ))}
          </AnimatePresence>
        </div>
        {/* soft contact shadow under the spines — no plank */}
        <div
          className="mx-6 h-[12px] bg-[radial-gradient(60%_100%_at_50%_0%,rgba(28,25,23,0.35),transparent_75%)]"
          aria-hidden="true"
        />
        <FeaturedBook filing={featured} reduce={reduce} />
      </div>

      {/* Caption — exactly one, swapped with the featured book */}
      <div className="relative mt-3 w-full px-4 sm:px-8">
        <div className="absolute top-1/2 left-4 hidden -translate-y-1/2 sm:block lg:left-10">
          <StepButton dir={-1} onClick={() => step(-1)} label="Previous volume" />
        </div>
        <div className="absolute top-1/2 right-4 hidden -translate-y-1/2 sm:block lg:right-10">
          <StepButton dir={1} onClick={() => step(1)} label="Next volume" />
        </div>
        <div className="mx-auto max-w-2xl min-w-0 text-center">
          <AnimatePresence mode="wait">
            <motion.div
              key={featured.ticker}
              initial={{ opacity: 0, y: reduce ? 0 : 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: reduce ? 0 : -8 }}
              transition={{ duration: reduce ? 0.1 : 0.2 }}
            >
              <h2 className="font-serif text-[28px] font-bold tracking-tight text-ink sm:text-[32px]">
                {featured.name}
              </h2>
              <p className="mt-2 font-mono text-[11px] tracking-[0.24em] text-accent uppercase">
                {featured.flag} · Revenue {fmtUsdCompact(latestRevenue(featured))} · Net income{' '}
                {featuredNi !== undefined ? fmtUsdCompact(featuredNi) : '—'}
              </p>
              <p className="mt-1.5 text-xs text-ink-soft">
                {latestYear(featured)} · Filed {fmtDate(featured.filingDate)}
              </p>
            </motion.div>
          </AnimatePresence>
          {/* mobile arrows flank the caption inline */}
          <div className="mt-2 flex items-center justify-center gap-8 sm:hidden">
            <StepButton dir={-1} onClick={() => step(-1)} label="Previous volume" />
            <StepButton dir={1} onClick={() => step(1)} label="Next volume" />
          </div>
        </div>
      </div>

      {/* Ledger spread for the featured book */}
      <div id="ledger" className="mx-auto mt-12 w-full max-w-[1240px] scroll-mt-6 px-4 sm:px-8">
        <AnimatePresence mode="wait">
          <motion.div
            key={featured.ticker}
            initial={{ opacity: 0, y: reduce ? 0 : 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: reduce ? 0 : -8 }}
            transition={{ duration: reduce ? 0.1 : 0.25 }}
          >
            <Spread filing={featured} />
          </motion.div>
        </AnimatePresence>
      </div>
    </section>
  );
}
