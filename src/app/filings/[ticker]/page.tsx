import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ArrowLeft, ArrowRight, ExternalLink } from 'lucide-react';
import {
  FILINGS,
  adjacentFilings,
  epsRow,
  freeCashFlowRow,
  getFiling,
  latestNetIncome,
  latestRevenue,
  latestYear,
  type Filing,
  type StatementRow,
} from '@/data/filings';
import { fmtDate, fmtEps, fmtFiscalYearEnd, fmtUsdCompact, fmtUsdFull, toRoman } from '@/lib/format';
import { CompanyLogo } from '@/components/CompanyLogo';
import { SpeedCounter } from '@/components/SpeedCounter';
import { cn } from '@/lib/cn';

export function generateStaticParams() {
  return FILINGS.map((f) => ({ ticker: f.ticker }));
}

type PageProps = { params: Promise<{ ticker: string }> };

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { ticker } = await params;
  const filing = getFiling(decodeURIComponent(ticker));
  if (!filing) return { title: 'Filing not found — Bound Ledger' };
  return {
    title: `${filing.name} (${filing.ticker}) — Form 10-K · Bound Ledger`,
    description: `${filing.name} latest Form 10-K: revenue ${fmtUsdCompact(latestRevenue(filing))} in ${latestYear(filing)}, with full income statement, balance sheet, and cash flow statement as filed with the SEC.`,
  };
}

function StatementTable({
  filing,
  sheetNo,
  title,
  rows,
}: {
  filing: Filing;
  sheetNo: string;
  title: string;
  rows: StatementRow[];
}) {
  const periods = rows[0]?.periods ?? filing.years;
  return (
    <section className="min-w-0 border border-hairline bg-sheet p-4 sm:p-6" aria-label={title}>
      <header className="mb-3 flex items-baseline justify-between gap-2">
        <h2 className="min-w-0 font-serif text-xl font-bold tracking-tight text-ink">{title}</h2>
        <span className="shrink-0 font-mono text-[10px] tracking-[0.2em] text-ink-soft uppercase">
          Sheet {sheetNo}
        </span>
      </header>
      <div className="w-full overflow-x-auto">
        <table className="w-full min-w-[560px] border-collapse text-sm">
          <thead>
            <tr className="border-b border-ink/15 text-left">
              <th className="py-2 pr-4 font-mono text-[10px] font-medium tracking-[0.18em] text-ink-soft uppercase">
                Line item
              </th>
              {periods.map((p) => (
                <th
                  key={p}
                  className="py-2 pl-4 text-right font-mono text-[10px] font-medium tracking-[0.18em] text-ink-soft uppercase"
                >
                  {p}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map((row) => {
              const isTotal = /^(total|net income|net earnings)/i.test(row.label);
              return (
                <tr key={row.label} className="border-b border-hairline/70 last:border-b-0">
                  <td className={cn('py-2 pr-4', isTotal ? 'font-semibold text-ink' : 'text-ink/80')}>{row.label}</td>
                  {row.values.map((v, i) => (
                    <td
                      key={i}
                      className={cn(
                        'py-2 pl-4 text-right font-mono text-[13px] whitespace-nowrap tabular-nums',
                        isTotal ? 'font-semibold text-ink' : 'text-ink/80',
                      )}
                    >
                      {row.unit === 'eps' ? fmtEps(v) : fmtUsdFull(v)}
                    </td>
                  ))}
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </section>
  );
}

export default async function FilingPage({ params }: PageProps) {
  const { ticker } = await params;
  const filing = getFiling(decodeURIComponent(ticker));
  if (!filing) notFound();

  const revenue = latestRevenue(filing);
  const ni = latestNetIncome(filing);
  const eps = epsRow(filing);
  const fcf = freeCashFlowRow(filing);
  const { prev, next } = adjacentFilings(filing);

  return (
    <div className="mx-auto w-full max-w-[1240px] min-w-0 px-4 py-8 sm:px-8 sm:py-10">
      <Link
        href="/"
        className="inline-flex items-center gap-2 text-sm font-medium text-ink-soft transition-colors hover:text-accent"
      >
        <ArrowLeft className="h-4 w-4" aria-hidden="true" />
        Back to the shelf
      </Link>

      {/* Volume header */}
      <div className="mt-6 flex min-w-0 flex-wrap items-start gap-4">
        <CompanyLogo filing={filing} className="h-16 w-16" />
        <div className="min-w-0">
          <p className="font-mono text-[11px] tracking-[0.24em] text-accent uppercase">
            Volume {toRoman(filing.rank)} · {filing.flag}
          </p>
          <h1 className="mt-2 font-serif text-3xl font-bold tracking-tight text-ink sm:text-4xl">{filing.name}</h1>
          <p className="mt-2 font-mono text-[11px] tracking-[0.14em] text-ink-soft uppercase">
            {filing.ticker} · Form 10-K · Filed {fmtDate(filing.filingDate)} · Fiscal year ends{' '}
            {fmtFiscalYearEnd(filing.fiscalYearEnd)}
          </p>
        </div>
      </div>

      {/* Headline figures */}
      <div className="mt-8 grid grid-cols-2 gap-4 border-y border-ink/10 py-5 lg:grid-cols-4">
        <div className="min-w-0">
          <p className="text-[10px] font-medium tracking-[0.18em] text-ink-soft uppercase">
            Revenue · {latestYear(filing)}
          </p>
          <SpeedCounter value={revenue} className="mt-1 block font-mono text-[26px] font-semibold text-ink sm:text-3xl" />
          <p className="mt-1 font-mono text-[11px] text-ink-soft tabular-nums">{fmtUsdFull(revenue)}</p>
        </div>
        <div className="min-w-0">
          <p className="text-[10px] font-medium tracking-[0.18em] text-ink-soft uppercase">
            Net income · {latestYear(filing)}
          </p>
          {ni !== undefined ? (
            <>
              <SpeedCounter value={ni} className="mt-1 block font-mono text-[26px] font-semibold text-ink sm:text-3xl" />
              <p className="mt-1 font-mono text-[11px] text-ink-soft tabular-nums">{fmtUsdFull(ni)}</p>
            </>
          ) : (
            <span className="mt-1 block font-mono text-[26px] font-semibold text-ink">—</span>
          )}
        </div>
        <div className="min-w-0">
          <p className="text-[10px] font-medium tracking-[0.18em] text-ink-soft uppercase">Diluted EPS</p>
          <span className="mt-1 block font-mono text-[26px] font-semibold text-ink tabular-nums sm:text-3xl">
            {eps ? fmtEps(eps.values[eps.values.length - 1]) : '—'}
          </span>
        </div>
        <div className="min-w-0">
          <p className="text-[10px] font-medium tracking-[0.18em] text-ink-soft uppercase">Free cash flow</p>
          <span className="mt-1 block font-mono text-[26px] font-semibold text-ink tabular-nums sm:text-3xl">
            {fcf ? fmtUsdCompact(fcf.values[fcf.values.length - 1]) : '—'}
          </span>
          {fcf && (
            <p className="mt-1 font-mono text-[11px] text-ink-soft tabular-nums">
              {fmtUsdFull(fcf.values[fcf.values.length - 1])}
            </p>
          )}
        </div>
      </div>

      {/* Segment revenue */}
      <section className="mt-10 min-w-0" aria-label="Revenue by segment">
        <h2 className="font-serif text-2xl font-bold tracking-tight text-ink">
          Revenue by Segment — {latestYear(filing)}
        </h2>
        <div className="mt-4 flex flex-col gap-4 border border-hairline bg-sheet p-4 sm:p-6">
          {filing.segments.map((seg) => {
            const share = (seg.revenueUsd / revenue) * 100;
            return (
              <div key={seg.label} className="min-w-0">
                <div className="flex min-w-0 flex-wrap items-baseline justify-between gap-2">
                  <span className="min-w-0 text-sm font-medium text-ink">{seg.label}</span>
                  <span className="font-mono text-[13px] text-ink tabular-nums">
                    {fmtUsdCompact(seg.revenueUsd)} · {share.toFixed(1)}%
                  </span>
                </div>
                <div className="mt-1.5 h-2.5 w-full bg-ink/10" role="img" aria-label={`${seg.label}: ${share.toFixed(1)}% of revenue`}>
                  <div className="h-full bg-ink" style={{ width: `${Math.min(share, 100)}%` }} />
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* The three sheets */}
      <div className="mt-10 flex min-w-0 flex-col gap-6">
        <StatementTable filing={filing} sheetNo="01" title="Income Statement" rows={filing.statements.income} />
        <StatementTable filing={filing} sheetNo="02" title="Balance Sheet" rows={filing.statements.balance} />
        <StatementTable filing={filing} sheetNo="03" title="Cash Flow Statement" rows={filing.statements.cashflow} />
      </div>

      {/* Filing actions */}
      <div className="mt-8 flex flex-wrap items-center gap-4">
        <a
          href={filing.filingUrl}
          target="_blank"
          rel="noreferrer"
          className="inline-flex items-center gap-2 bg-accent px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-accent-deep"
        >
          OPEN FULL FILING
          <ExternalLink className="h-4 w-4" aria-hidden="true" />
        </a>
        <p className="text-sm text-ink">
          <span className="font-semibold">Source:</span>{' '}
          <a
            href="https://www.sec.gov/edgar"
            target="_blank"
            rel="noreferrer"
            className="underline decoration-accent decoration-2 underline-offset-4 transition-colors hover:text-accent"
          >
            SEC EDGAR (Form 10-K)
          </a>
        </p>
      </div>

      {/* Prev / next volume */}
      <nav className="mt-12 flex min-w-0 items-stretch justify-between gap-4 border-t border-ink/10 pt-6" aria-label="Adjacent volumes">
        {prev ? (
          <Link href={`/filings/${prev.ticker}`} className="group min-w-0">
            <span className="flex items-center gap-2 font-mono text-[10px] tracking-[0.18em] text-ink-soft uppercase transition-colors group-hover:text-accent">
              <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" /> Previous volume
            </span>
            <span className="mt-1 block truncate font-serif text-lg font-bold text-ink transition-colors group-hover:text-accent">
              Vol. {toRoman(prev.rank)} — {prev.name}
            </span>
          </Link>
        ) : (
          <span className="min-w-0 opacity-50">
            <span className="flex items-center gap-2 font-mono text-[10px] tracking-[0.18em] text-ink-soft uppercase">
              <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" /> Previous volume
            </span>
            <span className="mt-1 block font-serif text-lg font-bold text-ink">First volume on the shelf</span>
          </span>
        )}
        {next ? (
          <Link href={`/filings/${next.ticker}`} className="group min-w-0 text-right">
            <span className="flex items-center justify-end gap-2 font-mono text-[10px] tracking-[0.18em] text-ink-soft uppercase transition-colors group-hover:text-accent">
              Next volume <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </span>
            <span className="mt-1 block truncate font-serif text-lg font-bold text-ink transition-colors group-hover:text-accent">
              Vol. {toRoman(next.rank)} — {next.name}
            </span>
          </Link>
        ) : (
          <span className="min-w-0 text-right opacity-50">
            <span className="flex items-center justify-end gap-2 font-mono text-[10px] tracking-[0.18em] text-ink-soft uppercase">
              Next volume <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </span>
            <span className="mt-1 block font-serif text-lg font-bold text-ink">Last volume on the shelf</span>
          </span>
        )}
      </nav>
    </div>
  );
}
