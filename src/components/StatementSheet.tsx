'use client';

import { useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { ChevronDown } from 'lucide-react';
import type { Filing, StatementRow } from '@/data/filings';
import { fmtValue } from '@/lib/format';
import { MiniBarChart } from '@/components/MiniBarChart';
import { cn } from '@/lib/cn';

interface StatementSheetProps {
  filing: Filing;
  sheetNo: string;
  title: string;
  rows: StatementRow[];
}

/**
 * One ivory ledger sheet. Each row shows the latest figure; clicking a row
 * opens its per-period bar chart (income / cash flow use the filing years,
 * balance rows use their own year-end periods).
 */
export function StatementSheet({ filing, sheetNo, title, rows }: StatementSheetProps) {
  const [expanded, setExpanded] = useState<string | null>(null);

  return (
    <section className="flex min-w-0 flex-col border border-hairline bg-sheet p-4 shadow-[0_1px_2px_rgba(28,25,23,0.05)]">
      <header className="mb-2 flex items-baseline justify-between gap-2">
        <h4 className="min-w-0 font-serif text-base font-bold tracking-tight text-ink">{title}</h4>
        <span className="shrink-0 font-mono text-[10px] tracking-[0.2em] text-ink-soft uppercase">
          Sheet {sheetNo}
        </span>
      </header>
      <div className="min-w-0">
        {rows.map((row) => {
          const periods = row.periods ?? filing.years;
          const latest = row.values[row.values.length - 1];
          const isOpen = expanded === row.label;
          const isTotal = /^(total|net income|net earnings)/i.test(row.label);
          return (
            <div key={row.label} className="border-b border-hairline/70 last:border-b-0">
              <button
                type="button"
                onClick={() => setExpanded(isOpen ? null : row.label)}
                aria-expanded={isOpen}
                className="flex w-full min-w-0 items-center justify-between gap-3 py-2 text-left transition-colors hover:text-accent"
              >
                <span
                  className={cn(
                    'flex min-w-0 items-center gap-1 text-[13px] leading-snug',
                    isTotal ? 'font-semibold text-ink' : 'text-ink/80',
                  )}
                >
                  <span className="min-w-0">{row.label}</span>
                  <ChevronDown
                    className={cn('h-3.5 w-3.5 shrink-0 text-ink-soft transition-transform', isOpen && 'rotate-180')}
                    aria-hidden="true"
                  />
                </span>
                <span
                  className={cn(
                    'shrink-0 font-mono text-[13px] tabular-nums',
                    isTotal ? 'font-semibold text-ink' : 'text-ink/80',
                  )}
                >
                  {fmtValue(latest, row.unit, 'compact')}
                </span>
              </button>
              <AnimatePresence initial={false}>
                {isOpen && (
                  <motion.div
                    key="chart"
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: 'auto', opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
                    className="overflow-hidden"
                  >
                    <MiniBarChart row={row} periods={periods} />
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          );
        })}
      </div>
    </section>
  );
}
