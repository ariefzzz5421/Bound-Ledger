'use client';

import { motion, useReducedMotion } from 'motion/react';
import type { StatementRow } from '@/data/filings';
import { fmtValue } from '@/lib/format';
import { cn } from '@/lib/cn';

/**
 * Mini bar chart for one statement row. Bars grow from the baseline
 * (origin-bottom); earlier periods in ink, the latest in the accent.
 * Negative flows keep the baseline and render in muted stone, signed.
 */
export function MiniBarChart({ row, periods }: { row: StatementRow; periods: string[] }) {
  const reduce = useReducedMotion();
  const max = Math.max(...row.values.map((v) => Math.abs(v)), 0.0001);
  const last = row.values.length - 1;

  return (
    <div className="flex items-end gap-4 px-1 pt-2 pb-1" role="img" aria-label={`${row.label} by period`}>
      {row.values.map((value, i) => {
        const height = Math.max((Math.abs(value) / max) * 100, 2);
        const negative = value < 0;
        return (
          <div key={periods[i] ?? i} className="flex min-w-0 flex-col items-center gap-1">
            <span
              className={cn(
                'font-mono text-[10px] whitespace-nowrap tabular-nums',
                negative ? 'text-ink-soft' : 'text-ink',
                i === last && !negative && 'font-semibold text-accent',
              )}
            >
              {fmtValue(value, row.unit, 'compact')}
            </span>
            <div className="flex h-24 items-end">
              <motion.div
                className={cn(
                  'w-8 origin-bottom sm:w-9',
                  negative ? 'bg-stone-400' : i === last ? 'bg-accent' : 'bg-ink/50',
                )}
                style={{ height: `${height}%` }}
                initial={{ scaleY: reduce ? 1 : 0 }}
                animate={{ scaleY: 1 }}
                transition={{ type: 'spring', stiffness: 320, damping: 28, delay: reduce ? 0 : i * 0.05 }}
              />
            </div>
            <span className="font-mono text-[10px] tracking-wide text-ink-soft">{periods[i]}</span>
          </div>
        );
      })}
    </div>
  );
}
