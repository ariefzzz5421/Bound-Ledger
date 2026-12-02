import type { Metadata } from 'next';
import { Fraunces, Inter, JetBrains_Mono } from 'next/font/google';
import Link from 'next/link';
import { LogoLockup } from '@/components/Logo';
import { SplashScreen } from '@/components/SplashScreen';
import './globals.css';

const fraunces = Fraunces({
  subsets: ['latin'],
  weight: ['500', '600', '700', '900'],
  variable: '--font-fraunces',
  display: 'swap',
});

const inter = Inter({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700'],
  variable: '--font-inter',
  display: 'swap',
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700'],
  variable: '--font-jetbrains-mono',
  display: 'swap',
});

export const metadata: Metadata = {
  title: 'Bound Ledger — Top 10 U.S. Corporate Financial Filings',
  description:
    'An archive of the ten largest U.S. corporate Form 10-K filings — income statements, balance sheets, and cash flow statements as filed with the SEC.',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${fraunces.variable} ${inter.variable} ${jetbrainsMono.variable}`}>
      <body className="bg-obsidian font-sans text-ink antialiased">
        <SplashScreen />
        <div className="min-h-screen bg-obsidian xl:px-6 xl:py-6">
          <div className="mx-auto flex min-h-screen w-full max-w-[1480px] flex-col bg-stage shadow-[0_0_60px_rgba(0,0,0,0.55)] xl:min-h-[calc(100vh-3rem)]">
            <header className="flex min-w-0 flex-wrap items-center justify-between gap-4 border-b border-ink/10 px-4 py-5 sm:px-8">
              <Link href="/" aria-label="Bound Ledger — home" className="min-w-0">
                <LogoLockup />
              </Link>
              <nav className="flex items-center gap-5 text-sm" aria-label="Archive">
                <Link href="/" className="font-medium text-ink transition-colors hover:text-accent">
                  The Shelf
                </Link>
                <Link href="/#index" className="font-medium text-ink transition-colors hover:text-accent">
                  Index of Volumes
                </Link>
                <a
                  href="https://www.sec.gov/edgar"
                  target="_blank"
                  rel="noreferrer"
                  className="hidden font-mono text-[11px] tracking-[0.14em] text-ink-soft uppercase transition-colors hover:text-accent sm:inline"
                >
                  SEC EDGAR ↗
                </a>
              </nav>
            </header>

            <main className="w-full min-w-0 flex-1 px-4 py-8 sm:px-8 sm:py-10">{children}</main>

            <footer className="flex min-w-0 flex-wrap items-center justify-between gap-3 border-t border-ink/10 px-4 py-5 sm:px-8">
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
              <p className="font-mono text-[10px] tracking-[0.18em] text-ink-soft uppercase">
                Bound Ledger · Volumes I–X · Figures as filed
              </p>
            </footer>
          </div>
        </div>
      </body>
    </html>
  );
}
