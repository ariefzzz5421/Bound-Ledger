# Bound Ledger — Deep-History Financials: Coverage Report

Research date: 2026-12-03. Goal: extend all 16 stocks' financials as far back as the
authoritative structured sources genuinely go. No invented years, no estimated values,
no currency conversion (BYAN stays USD). Nulls stay null; derived values stay flagged.

## Files produced (in this directory)

| File | Contents |
|---|---|
| `financials-ext.json` | US annual, all years served by EDGAR (replaces `financials.json` wholesale after review) |
| `financials-quarterly-ext.json` | US quarterly, all years with 10-Q coverage (replaces `financials-quarterly.json`) |
| `financials-id-ext.json` | BBCA / BMRI / BBRI annual FY2016–2025 |
| `financials-id2-ext.json` | TLKM / ASII / BYAN annual FY2016–2025 |
| `financials-id-quarterly-ext.json` | ID bank quarterly — same coverage as shipped (source-capped, see below) |
| `financials-id2-quarterly-ext.json` | ID non-bank quarterly — same coverage as shipped (source-capped) |
| `edgar_extract_ext.py`, `edgar_extract_quarterly_ext.py` | US extractors (same concept mapping/method as the shipped ones, window removed) |
| `google_id_extract_ext.py`, `google_id_build_ext.py` | ID slot-map derivation/validation + builder |

Shapes are byte-for-byte the shipped shapes (same row keys/labels/concepts/order,
`periodEnds[]` ascending, `fiscalYears[]`; quarterly `years{"<FY>"}` with `derived[]` flags).

---

## US — SEC EDGAR company-facts (10 tickers)

Method: identical to `edgar_extract.py` / `edgar_extract_quarterly.py` (same 29 rows,
same us-gaap concept map, same fiscal-year alignment and labelling), with the 3-year
window removed. Where a filer's tag for a row changed over time, values were merged
across the tag's known successor/predecessor tags (the shipped concept is listed first;
every splice is a documented rename — ASC 606 revenue `SalesRevenueNet` →
`RevenueFromContractWithCustomerExcludingAssessedTax`, pre-2018 minority-interest
wording on pretax income, AFS-securities successor tags at JPM, `LongTermDebt` →
`LongTermDebtNoncurrent`, capex finance-lease variants at AMZN 2015–2018, early-XBRL
one-off tags at GOOGL). FCF remains derived (`operatingCashFlow − capex`, from rounded
millions, as shipped). Quarterly method unchanged: Q1–Q3 from 10-Q frames/YTD
derivation, Q4 income = FY − 9M (derived-flagged), CF quarters derived from YTD,
balance Q4 = annual.

### Coverage

| Ticker | Annual | Quarterly (years with any data) | Notes |
|---|---|---|---|
| AMZN | FY2007–2025 (19) | FY2007–2025 (17 complete-revenue years) | Balance sheet starts FY2008 (see "first-year balance" note) |
| WMT | FY2008–2026 (19) | FY2008–2026 (17) | Jan year-end labelling as shipped |
| AAPL | FY2007–2026 (20) | FY2007–2026 (18) | Anchor-verified (below) |
| GOOGL | FY2013–2025 (13) | FY2013–2025 (11) | Facts begin with the FY2013 reporting era; FY2013 balance sheet partial (no prior-year comparative in the first filing) |
| BRK.B | FY2007–2025 (19) | FY2007–2025 (17) | Sparse balance-sheet tags in some years (filer presentation) — nulls kept |
| MSFT | FY2008–2026 (19) | FY2008–2026 (18) | Quarterly FY2016/FY2017 basis flag (below) |
| NVDA | FY2008–2026 (19) | FY2008–2026 (16) | Feb year-end labelling as shipped |
| META | FY2010–2025 (16) | FY2010–2025 (14) | Pre-IPO years from the first 10-K comparatives |
| JPM | FY2007–2025 (19) | FY2007–2025 (17) | Bank presentation: no cost-of-revenue/gross-profit/capex rows (as shipped) |
| TSLA | FY2009–2025 (17) | FY2009–2025 (15) | FY2009 balance sheet partial (first-filing comparatives) |

"First-year balance" note: for every ticker the earliest income year has no balance
sheet. The pre-XBRL-era years are reconstructed from comparative columns of later
XBRL filings; income statements are carried 3 years back in comparatives, balance
sheets only 2 — so the first income year never has a tagged balance sheet in the
facts. This is a source property, not an extraction gap.

Early quarterly years are likewise partial where only comparative columns exist
(e.g. AMZN FY2008 has Q2/Q3 revenue only); Q4 is never derived when Q1–Q3 are
incomplete — it stays null.

Known tag gap: AAPL 10-Qs tagged operating cash flow as
`…OperatingActivitiesContinuingOperations` in calendar 2013–2016 and BRK.B has
plain-tag holes in 2011–2016, so some OCF quarters there are null. The mandated
concept map (same as shipped) contains only the plain tag; left null, not remapped.

### Validation

**(a) Quarter-sum checks (revenue, Q1+Q2+Q3+Q4 vs FY)** — 160 company-years with
complete revenue quarters: **157 exact (diff 0)**, 1 rounding, 2 basis-flagged:

| Case | Result |
|---|---|
| TSLA FY2014 | Quarters sum 3,199 vs FY 3,198 — **+$1M**, source millions-rounding |
| MSFT FY2016 | Quarters sum 85,320 vs FY 91,154 — **−$5,834M** ⚠️ |
| MSFT FY2017 | Quarters sum 89,950 vs FY 96,571 — **−$6,621M** ⚠️ |

⚠️ MSFT FY2016/17: the discrete quarters are as originally filed (pre-ASC 606;
85,320 is Microsoft's originally reported FY2016 revenue), while the annual file
carries the later ASC 606-recast figures. Each file is internally consistent
(the quarterly Q4 was derived within the quarters' own basis). **Flagged, not
hand-fixed** — a basis decision for the owner.

**(b) Anchor checks** (extracted revenue, $M):

| Anchor | Expected | Extracted | Verdict |
|---|---|---|---|
| AAPL FY2007 | 24,578 | 24,578 | ✅ exact |
| AAPL FY2010 | 65,225 | 65,225 | ✅ exact |
| MSFT FY2000 | 22,956 | — | ⛔ not served by the source |
| MSFT FY2005 | 39,788 | — | ⛔ not served |
| AMZN FY1999 | 1,640 | — | ⛔ not served |
| AMZN FY2004 | 6,921 | — | ⛔ not served |
| WMT FY2000 | 165,013 | — | ⛔ not served |

"Not served" is proven, not assumed: an exhaustive sweep of every revenue-like tag
in each filer's company-facts shows the earliest revenue fiscal years are MSFT
FY2008, AMZN FY2007, WMT FY2008 (Jan-2008 FY). The pre-XBRL paper-era filings were
never retro-tagged into company-facts. Those years are absent from the datasets —
not filled from any secondary source.

**(c) Regression vs shipped datasets** — revenue + net income (and, checked more
strictly, **every row**) for the 3 most recent years of all 10 tickers match
`financials.json` / `financials-quarterly.json` **exactly, 0 diffs**. The quarterly
extractor also reproduces the shipped quarterly file's recent years identically.

---

## Indonesia — Google Finance embedded filings dataset (6 tickers)

Method: the quote pages' embedded filings payload (106-slot statement template).
The slot map was **re-derived from scratch** by matching every shipped FY2023–2025
value across all 6 tickers (23 of 27 concepts resolve to a unique slot globally),
then validated against AAPL's EDGAR ground truth on the same template (all matched;
the one apparent diff — `cashAndShortTermInvestmentsBucket` vs EDGAR's
securities-only row — is definitional: the bucket is cash + securities, which is
what the ID files carry). Findings the shipped files already embodied, re-proven:

- Two statement layouts exist. `totalOperatingExpenses` = slot 19 (banks) vs
  slot 38 (standard); `incomeBeforeTaxes` = slot 48 (banks) vs slot 49 (standard).
- EPS (`epsDiluted`) resolves via the fallback chain slot 2 → slot 9 → slot 51,
  which reproduces all 18 shipped annual EPS values and AAPL's EDGAR EPS exactly.
- Dividends live in two identical slots (98 = 100 in all 101 records checked);
  capex (slot 103) and dividends are served negative and stored as positive
  magnitudes, as shipped. FCF is computed from raw slot values (reproduces the
  shipped BYAN 3-decimal FCFs exactly).

### Coverage

**Annual: FY2016–2025 (10 full years) for all six tickers** — 7 years added beyond
the shipped FY2023–2025. The payload *does* contain annual records back to
ASII 1994 / TLKM 1995 / BBCA 1999 / BMRI & BBRI 2003, but pre-2016 records are
5–8-slot key-statistics stubs (revenue, EPS, two ratios, currency, period-end —
no net income, no balance sheet, no cash flow). Full statement records
(64–88 slots populated) begin exactly at FY2016 (BYAN's records begin 2016 and
are full from the start). The stub years were **not** extracted: they are not
statements, and for banks the stub revenue sits on the quarterly-publication
(gross) presentation basis that does not reconcile to the annual statements.

**Quarterly: NOT extendable — the source caps at the shipped window.**
Full statement records exist only for **2024Q3–2026Q3** (the 9 quarters already
shipped). Older quarterly records (back to 2004Q3) are the same 8-slot stubs:
net income is absent from *every* pre-2024Q3 record, and bank stub revenue sums
miss the annual figures by −27%…+60% depending on year (gross presentation
basis), while TLKM/ASII stub revenue sums reconcile exactly (1.000) but still
lack every other statement row. The quarterly ext files therefore carry the
same fiscal years as shipped (2024–2026), regenerated through the validated
slot map — regression vs shipped: **0 diffs**.

### Validation

- **Regression:** ext annual FY2023–2025 + all shipped quarters reproduce the
  shipped ID files **exactly, 0 diffs** (all rows, all six tickers).
- **Identities, every extracted year (60 company-years): 0 failures** —
  totalAssets = totalLiabilities + totalEquity (all tickers);
  revenue − operatingExpenses = operatingIncome (banks);
  revenue − costOfRevenue = grossProfit (non-banks).
- **Quarter sums (FY2025, the one full statement year):** 12 company/metric
  pairs — 8 exact, 2 within 0.1%, and 2 source-inherent presentation diffs that
  exist identically in the shipped files: BBCA revenue −2.35% (bank quarterly
  presentation) and TLKM net income −4.23% (quarterly NI attribution differs
  from the annual figure as served). Flagged, not adjusted.

---

## Where coverage could NOT be extended

| Scope | Bound | Reason |
|---|---|---|
| MSFT / AMZN / WMT pre-XBRL years (incl. all pre-2007 anchors) | Facts start FY2007–2008 | Paper-era filings never retro-tagged into EDGAR company-facts (proven by full tag sweep) |
| GOOGL before FY2013, TSLA before FY2009, META before FY2010 | First XBRL-era filings | Same as above |
| ID annual before FY2016 | Records exist to 1994–2003 | Key-statistics stubs only — no statements served |
| ID quarterly before 2024Q3 | Records exist to 2004Q3 | 8-slot stubs; no net income; bank revenue on a non-comparable basis |
| AAPL/BRK.B some OCF quarters, 2011–2016 | — | Filers used a `ContinuingOperations` tag variant outside the shipped concept map; left null |

No PDFs were scraped and no values were estimated, converted, or hand-adjusted
anywhere in these datasets.
