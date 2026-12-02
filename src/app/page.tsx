import Link from 'next/link';
import { FILINGS, latestNetIncome, latestRevenue, latestYear } from '@/data/filings';
import { fmtUsdCompact, toRoman } from '@/lib/format';
import { BoundLedgerShelf } from '@/components/BoundLedgerShelf';
import { LogoMark } from '@/components/Logo';

export default function HomePage() {
  return (
    <div className="min-w-0">
      {/* Centered director-style mark */}
      <div className="px-4 pt-10 text-center sm:pt-14">
        <LogoMark className="mx-auto h-12 w-12" />
        <h1 className="mt-4 font-serif text-[22px] font-black tracking-[0.32em] text-ink uppercase sm:text-2xl">
          Bound Ledger
        </h1>
        <p className="mt-3 font-serif text-2xl font-semibold tracking-tight text-ink sm:text-[28px]">
          Top 10 U.S. Corporate Financial Filings
        </p>
        <p className="mt-3 font-mono text-[10px] tracking-[0.24em] text-ink-soft uppercase">
          Form 10-K · Income statement · Balance sheet · Cash flow — as filed
        </p>
      </div>

      <div className="mt-10">
        <BoundLedgerShelf />
      </div>

      {/* Index of volumes */}
      <section
        id="index"
        className="mx-auto mt-20 w-full max-w-[1240px] scroll-mt-6 px-4 sm:px-8"
        aria-label="Index of volumes"
      >
        <div className="flex min-w-0 flex-wrap items-baseline justify-between gap-2">
          <h2 className="font-serif text-2xl font-bold tracking-tight text-ink">Index of Volumes</h2>
          <span className="font-mono text-[10px] tracking-[0.2em] text-ink-soft uppercase">
            Ranked by revenue · latest fiscal year
          </span>
        </div>
        <div className="mt-4 w-full overflow-x-auto border border-hairline bg-sheet">
          <table className="w-full min-w-[760px] border-collapse text-sm">
            <thead>
              <tr className="border-b border-hairline text-left">
                <th className="px-4 py-3 font-mono text-[10px] font-medium tracking-[0.18em] text-ink-soft uppercase">Vol.</th>
                <th className="px-4 py-3 font-mono text-[10px] font-medium tracking-[0.18em] text-ink-soft uppercase">Ticker</th>
                <th className="px-4 py-3 font-mono text-[10px] font-medium tracking-[0.18em] text-ink-soft uppercase">Company</th>
                <th className="px-4 py-3 font-mono text-[10px] font-medium tracking-[0.18em] text-ink-soft uppercase">Mark</th>
                <th className="px-4 py-3 text-right font-mono text-[10px] font-medium tracking-[0.18em] text-ink-soft uppercase">Revenue</th>
                <th className="px-4 py-3 text-right font-mono text-[10px] font-medium tracking-[0.18em] text-ink-soft uppercase">Net income</th>
                <th className="px-4 py-3 text-right font-mono text-[10px] font-medium tracking-[0.18em] text-ink-soft uppercase">Latest FY</th>
              </tr>
            </thead>
            <tbody>
              {FILINGS.map((f) => {
                const ni = latestNetIncome(f);
                return (
                  <tr key={f.ticker} className="border-b border-hairline/70 transition-colors last:border-b-0 hover:bg-stage/70">
                    <td className="px-4 py-3 font-mono text-[13px] text-ink-soft tabular-nums">{toRoman(f.rank)}</td>
                    <td className="px-4 py-3">
                      <Link href={`/filings/${f.ticker}`} className="font-mono text-[13px] font-bold text-ink transition-colors hover:text-accent">
                        {f.ticker}
                      </Link>
                    </td>
                    <td className="px-4 py-3">
                      <Link href={`/filings/${f.ticker}`} className="font-medium text-ink transition-colors hover:text-accent">
                        {f.name}
                      </Link>
                    </td>
                    <td className="px-4 py-3 font-mono text-[11px] tracking-[0.12em] text-ink-soft">{f.flag}</td>
                    <td className="px-4 py-3 text-right font-mono text-[13px] font-semibold text-ink tabular-nums">
                      {fmtUsdCompact(latestRevenue(f))}
                    </td>
                    <td className="px-4 py-3 text-right font-mono text-[13px] text-ink tabular-nums">
                      {ni !== undefined ? fmtUsdCompact(ni) : '—'}
                    </td>
                    <td className="px-4 py-3 text-right font-mono text-[13px] text-ink-soft tabular-nums">{latestYear(f)}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
