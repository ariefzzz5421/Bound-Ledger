# Bound Ledger

**Top 10 U.S. Corporate Financial Filings** — an interactive financial-filings archive styled as a physical editorial reading room: ten cloth-bound volumes on a shelf, each opening into a three-sheet ledger spread (Income Statement, Balance Sheet, Cash Flow Statement) drawn from the company's latest Form 10-K.

## Features

- **Interactive bookshelf** — 10 book spines with Mark Flags (`US · RETAIL`, `US · TECH`, `US · CLOUD/AI`, `US · FINANCE`, `US · AI/SEMI`, `US · AUTO`), sector filters, horizontal drag/wheel/swipe, Prev/Next arrows, and full keyboard control (ArrowLeft/Right, Enter, Escape).
- **Open ledger spread** — official company logo (with Lucide fallback), reactive SpeedCounter headline revenue, and three statement sheets whose rows expand into 3-year mini bar charts. Includes `OPEN FULL FILING ↗` (SEC EDGAR) and `COPY LEDGER BRIEF`.
- **Filing pages** — `/filings/[ticker]` for all 10 companies: headline metrics, business-segment revenue breakdown, full three-year statement tables, and Prev/Next volume navigation.
- **Data** — every figure comes from the company's latest Form 10-K via SEC EDGAR, structured in `src/data/filings.ts`. No database. Source: SEC EDGAR (Form 10-K) — https://www.sec.gov/edgar

## Running

```bash
npm install
npm run dev
```

## Technology

Next.js 16 · React 19 · TypeScript · Tailwind CSS 4 · Motion · Lucide
