'use client';

import { useEffect } from 'react';
import { motion, useMotionValue, useReducedMotion, useSpring, useTransform } from 'motion/react';
import { fmtUsdCompact } from '@/lib/format';
import { cn } from '@/lib/cn';

interface SpeedCounterProps {
  value: number;
  format?: (n: number) => string;
  className?: string;
}

/**
 * Reactive animated figure. The `value` prop drives a spring, so switching
 * books re-animates the number in place — the component instance is never
 * remounted (no key={value}, per the anti-freeze rule).
 */
export function SpeedCounter({ value, format = fmtUsdCompact, className }: SpeedCounterProps) {
  const reduce = useReducedMotion();
  const source = useMotionValue(0);
  const spring = useSpring(source, { stiffness: 82, damping: 21, mass: 0.9 });
  const display = useTransform(spring, (v) => format(v));

  useEffect(() => {
    source.set(value);
  }, [source, value]);

  if (reduce) {
    return <span className={cn('tabular-nums', className)}>{format(value)}</span>;
  }

  return <motion.span className={cn('tabular-nums', className)}>{display}</motion.span>;
}
