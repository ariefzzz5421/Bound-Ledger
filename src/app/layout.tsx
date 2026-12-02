import type { Metadata } from 'next';
import { Fraunces, Inter, JetBrains_Mono } from 'next/font/google';
import Link from 'next/link';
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
      <body className="bg-stage font-sans text-ink antialiased">
        <SplashScreen />
        <div className="paper-grain relative flex min-h-screen w-full flex-col bg-stage">
          {/* Small editorial nav: boxed link left, plain small-caps right */}
          <header className="flex items-center justify-between gap-4 px-4 pt-5 sm:px-8">
            <Link
              href="/#index"
              className="border border-ink/40 px-2.5 py-1 font-mono text-[10px] tracking-[0.22em] text-ink uppercase transition-colors hover:border-accent hover:text-accent"
            >
              Index
            </Link>
            <p className="font-mono text-[10px] tracking-[0.22em] text-ink-soft uppercase">
              SEC EDGAR · Form 10-K Archive
            </p>
          </header>

          <main className="w-full min-w-0 flex-1">{children}</main>

          <footer className="flex min-w-0 flex-wrap items-center justify-between gap-3 px-4 py-6 sm:px-8">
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
      </body>
    </html>
  );
}
