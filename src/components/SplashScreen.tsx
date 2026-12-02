'use client';

import { useEffect, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { LogoLockup } from '@/components/Logo';

const STORAGE_KEY = 'bound-ledger-splash-seen';
const HOLD_MS = 900;

/**
 * Once-per-session splash: obsidian overlay with the ledger mark.
 * Hydration-safe — renders nothing until the client has mounted and
 * checked sessionStorage.
 */
export function SplashScreen() {
  const [phase, setPhase] = useState<'pending' | 'show' | 'gone'>('pending');
  const reduce = useReducedMotion();

  useEffect(() => {
    let seen = false;
    try {
      seen = window.sessionStorage.getItem(STORAGE_KEY) === '1';
    } catch {
      seen = false;
    }
    if (seen) {
      setPhase('gone');
      return;
    }
    setPhase('show');
    const timer = window.setTimeout(() => {
      try {
        window.sessionStorage.setItem(STORAGE_KEY, '1');
      } catch {
        /* private mode — splash simply replays next visit */
      }
      setPhase('gone');
    }, HOLD_MS);
    return () => window.clearTimeout(timer);
  }, []);

  return (
    <AnimatePresence>
      {phase === 'show' && (
        <motion.div
          key="splash"
          className="fixed inset-0 z-[100] flex flex-col items-center justify-center bg-obsidian"
          initial={{ opacity: 1 }}
          exit={{ opacity: 0, y: reduce ? 0 : -12 }}
          transition={{ duration: reduce ? 0.15 : 0.45, ease: [0.22, 1, 0.36, 1] }}
          aria-hidden="true"
        >
          <motion.div
            initial={{ opacity: 0, y: reduce ? 0 : 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: reduce ? 0.1 : 0.5, ease: [0.22, 1, 0.36, 1] }}
          >
            <LogoLockup dark />
          </motion.div>
          <motion.div
            className="mt-6 h-px w-24 bg-accent"
            initial={{ scaleX: 0 }}
            animate={{ scaleX: 1 }}
            transition={{ duration: reduce ? 0.1 : 0.7, ease: [0.22, 1, 0.36, 1] }}
          />
          <p className="mt-4 font-mono text-[10px] tracking-[0.3em] text-stage/50 uppercase">
            Form 10-K · Archive of Record
          </p>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
