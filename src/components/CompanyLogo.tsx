'use client';

import { useState } from 'react';
import { Building2, Car, Cloud, Cpu, Landmark, Store, type LucideIcon } from 'lucide-react';
import type { Filing } from '@/data/filings';
import { cn } from '@/lib/cn';

const FALLBACK_ICONS: Record<Filing['sector'], LucideIcon> = {
  RETAIL: Store,
  TECH: Building2,
  'CLOUD/AI': Cloud,
  FINANCE: Landmark,
  'AI/SEMI': Cpu,
  AUTO: Car,
};

/**
 * Official company logo in a shrink-0 ivory frame. If the logo fails to
 * load, a sector Lucide icon takes its place — never a broken image.
 */
export function CompanyLogo({
  filing,
  className,
  imgClassName,
}: {
  filing: Filing;
  className?: string;
  imgClassName?: string;
}) {
  const [failed, setFailed] = useState(false);
  const Fallback = FALLBACK_ICONS[filing.sector];

  return (
    <span
      className={cn(
        'flex h-12 w-12 shrink-0 items-center justify-center border border-hairline bg-white p-2',
        className,
      )}
    >
      {failed ? (
        <Fallback className="h-6 w-6 text-ink-soft" aria-hidden="true" />
      ) : (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={filing.logoUrl}
          alt={`${filing.name} logo`}
          className={cn('max-h-full max-w-full object-contain', imgClassName)}
          loading="lazy"
          onError={() => setFailed(true)}
        />
      )}
    </span>
  );
}
