/* ============================================================
   Bound Ledger — stock endpoint page generator (Phase C)
   Generates stocks/stock.css, the shared page runtime
   stocks/chart.js, and one static archive page per stock
   (stocks/<slug>.html) from the research datasets and the
   STOCKS tables embedded in app.js (extracted, not copied).
   Each page embeds only its own data as a JSON script tag;
   chart.js renders the charts (baked data first, then a live
   refresh from /api/chart), the performance section and the
   financial statements.
   Run: node gen-pages.mjs
   ============================================================ */
import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { dirname } from "node:path";
import { fileURLToPath } from "node:url";

const DIR = dirname(fileURLToPath(import.meta.url));
const readJson = (name) => JSON.parse(readFileSync(`${DIR}/${name}`, "utf8"));
const mergeTickers = (...objs) => {
  const out = {};
  for (const o of objs) {
    const { _meta, ...rest } = o;
    Object.assign(out, rest);
  }
  return out;
};

/* ---------- extract STOCKS_US / STOCKS_ID / LOGOS from app.js ---------- */
const appSrc = readFileSync(`${DIR}/app.js`, "utf8");

function extractLiteral(name) {
  const start = appSrc.indexOf("var " + name + " =");
  if (start < 0) throw new Error("not found in app.js: " + name);
  let i = appSrc.indexOf("=", start) + 1;
  while (/\s/.test(appSrc[i])) i++;
  const open = appSrc[i];
  const close = open === "[" ? "]" : "}";
  let depth = 0, inStr = false, esc = false;
  for (let j = i; j < appSrc.length; j++) {
    const c = appSrc[j];
    if (inStr) {
      if (esc) esc = false;
      else if (c === "\\") esc = true;
      else if (c === '"') inStr = false;
      continue;
    }
    if (c === '"') { inStr = true; continue; }
    if (c === open) depth++;
    else if (c === close) {
      depth--;
      if (depth === 0) return appSrc.slice(i, j + 1);
    }
  }
  throw new Error("unterminated literal: " + name);
}

const STOCKS_US = eval("(" + extractLiteral("STOCKS_US") + ")");
const STOCKS_ID = eval("(" + extractLiteral("STOCKS_ID") + ")");
const LOGOS = eval("(" + extractLiteral("LOGOS") + ")");

/* ---------- datasets ---------- */
const marketUS = readJson("market.json");
const marketID = mergeTickers(
  readJson("market-id.json"),
  readJson("market-id2.json")
);
const annualUS = readJson("financials.json");
const annualID = mergeTickers(
  readJson("financials-id.json"),
  readJson("financials-id2.json")
);
for (const t of Object.keys(annualID)) {
  if (!annualID[t].currency) annualID[t].currency = t === "BYAN" ? "USD" : "IDR";
}
/* US quarterly statements are stored compactly — one file per ticker
   under financials-quarterly/ (row metadata once, per-year
   [values, derived] pairs aligned to it). Pages embed the compact
   form; stocks/chart.js expands it back at load. */
const quartUS = {};
for (const t of ["AMZN", "WMT", "AAPL", "GOOGL", "BRK.B", "MSFT", "NVDA", "META", "JPM", "TSLA"]) {
  quartUS[t] = readJson(`financials-quarterly/${t.replace(".", "")}.json`);
}
const quartID = mergeTickers(
  readJson("financials-id-quarterly.json"),
  readJson("financials-id2-quarterly.json")
);

const logosID = {};
for (const t of ["BBCA", "BMRI", "BBRI", "TLKM", "ASII"]) {
  logosID[t] = "data:image/svg+xml;base64," +
    readFileSync(`${DIR}/logos-id/${t}.svg`).toString("base64");
}

/* ---------- formatting (mirrors app.js) ---------- */
const group = (s) => String(s).replace(/\B(?=(\d{3})+(?!\d))/g, ",");
const MONTHS = ["JAN", "FEB", "MAR", "APR", "MAY", "JUN",
                "JUL", "AUG", "SEP", "OCT", "NOV", "DEC"];
const humanDate = (iso) => {
  const p = String(iso).split("-");
  return MONTHS[parseInt(p[1], 10) - 1] + " " + parseInt(p[2], 10) + ", " + p[0];
};
const isID = (st) => st.market === "id";
function fmtMoneyB(st, v) {
  if (isID(st) && st.cur !== "USD") {
    return v >= 1000 ? "Rp" + (v / 1000).toFixed(1) + "T" : "Rp" + v.toFixed(1) + "B";
  }
  return "$" + v.toFixed(1) + "B";
}
function fmtMcap(st) {
  if (isID(st)) return st.mcap >= 1000 ? "Rp" + (st.mcap / 1000).toFixed(1) + "T" : "Rp" + st.mcap.toFixed(1) + "B";
  return st.mcap >= 1000 ? "$" + (st.mcap / 1000).toFixed(2) + "T" : "$" + st.mcap.toFixed(1) + "B";
}
function fmtClose(st, v) {
  if (isID(st)) return "Rp" + group(Math.round(v));
  const fixed = v.toFixed(2);
  const dot = fixed.indexOf(".");
  return "$" + group(fixed.slice(0, dot)) + fixed.slice(dot);
}
const slugOf = (st) => st.ticker.toLowerCase().replace(/\./g, "");
const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;");
function yahooSymbol(st) {
  if (isID(st)) return st.ticker + ".JK";
  return st.ticker === "BRK.B" ? "BRK-B" : st.ticker;
}

/* ---------- header logo markup ---------- */
function headerLogo(st) {
  if (st.logo === "mono") {
    return '<span class="page-logo-brk" style="color:' + st.logoFill + '">' + st.mono + "</span>";
  }
  if (isID(st)) return '<img src="' + logosID[st.ticker] + '" alt="' + esc(st.name) + ' logo">';
  if (st.logo === "brk") return '<span class="page-logo-brk" style="color:' + st.logoFill + '">BH</span>';
  if (st.logo === "msft") {
    return '<svg viewBox="0 0 24 24" aria-hidden="true">' +
      '<rect x="1.5" y="1.5" width="10" height="10" fill="#F25022"/>' +
      '<rect x="12.5" y="1.5" width="10" height="10" fill="#7FBA00"/>' +
      '<rect x="1.5" y="12.5" width="10" height="10" fill="#00A4EF"/>' +
      '<rect x="12.5" y="12.5" width="10" height="10" fill="#FFB900"/></svg>';
  }
  return '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="' + LOGOS[st.logo] +
    '" fill="' + st.logoFill + '"/></svg>';
}

/* ---------- shared stylesheet for the endpoint pages ---------- */
const STOCK_CSS = `/* Bound Ledger — stock archive pages (generated by gen-pages.mjs) */
:root {
  --paper: #EDEBE6;
  --sheet: #F4F2ED;
  --ink: #141414;
  --muted: #6D6A63;
  --cobalt: #1F3FB0;
  --rule: rgba(20, 20, 20, .9);
  --ease: cubic-bezier(.2, .8, .2, 1);
}
* { margin: 0; padding: 0; box-sizing: border-box; }
body {
  background: var(--paper);
  color: var(--ink);
  font-family: "Inter Tight", "Noto Sans JP", system-ui, sans-serif;
  -webkit-font-smoothing: antialiased;
  text-rendering: optimizeLegibility;
}
a { color: inherit; }
:focus-visible { outline: 1.5px solid var(--cobalt); outline-offset: 3px; }
.lbl {
  font-family: "Inter Tight", "Noto Sans JP", sans-serif;
  font-size: 10.5px;
  font-weight: 600;
  letter-spacing: .09em;
  text-transform: uppercase;
  white-space: nowrap;
}
.box {
  display: inline-flex;
  align-items: center;
  min-height: 21px;
  padding: 0 8px;
  border: 1px solid var(--rule);
  background: transparent;
  color: var(--ink);
  text-decoration: none;
}
.muted { color: var(--muted); }
.cobalt { color: var(--cobalt); }

.page-top {
  height: 84px;
  padding: 0 32px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
}
.page-main {
  max-width: 1180px;
  margin: 0 auto;
  padding: 16px 32px 72px;
}
.page-head {
  display: flex;
  align-items: center;
  gap: 20px;
}
.page-logo { flex: none; display: flex; align-items: center; height: 44px; }
.page-logo svg { display: block; height: 44px; width: 44px; }
.page-logo img { display: block; height: 40px; width: auto; max-width: 132px; }
.page-logo-brk {
  font-family: "Newsreader", Georgia, serif;
  font-size: 36px;
  letter-spacing: .02em;
  line-height: 1;
}
.page-name {
  font-family: "Newsreader", Georgia, serif;
  font-weight: 400;
  font-size: 44px;
  line-height: 1.02;
  letter-spacing: -.02em;
}
.page-kicker { margin-top: 7px; }
.page-blurb {
  margin-top: 20px;
  font-family: "Newsreader", Georgia, serif;
  font-size: 17px;
  line-height: 1.55;
  max-width: 62ch;
}

.stats {
  margin-top: 30px;
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 18px;
}
.stat {
  border-top: 1px solid var(--rule);
  padding-top: 10px;
  display: flex;
  flex-direction: column;
  gap: 4px;
  min-width: 0;
}
.stat-val {
  font-family: "Newsreader", Georgia, serif;
  font-size: 27px;
  line-height: 1.1;
  white-space: nowrap;
}
.stat-sub { font-size: 9px; }
.stat-note { display: block; margin-top: 16px; white-space: normal; line-height: 1.5; }

.chart-card, .sheet-card {
  background: #FBFAF7;
  border: 1px solid rgba(20, 20, 20, .9);
  border-radius: 2px;
  padding: 18px;
  min-width: 0;
}
.chart-card { margin-top: 34px; margin-inline: -32px; }
.chart-head {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  gap: 16px;
  flex-wrap: wrap;
}
.chart-value {
  display: block;
  margin-top: 5px;
  font-family: "Newsreader", Georgia, serif;
  font-size: 30px;
  line-height: 1.05;
}
.chart-toggle { display: flex; }
.pill {
  height: 23px;
  padding: 0 11px;
  margin-left: -1px;
  border: 1px solid var(--rule);
  background: transparent;
  color: var(--ink);
  cursor: pointer;
  transition: color .3s, background-color .3s;
}
.pill:first-child { margin-left: 0; }
.pill.is-active { background: var(--cobalt); color: #fff; }
.chart-wrap { margin-top: 14px; touch-action: none; cursor: grab; }
.chart-wrap:active { cursor: grabbing; }
.chart-wrap svg { display: block; width: 100%; height: auto; }
.inspect-line { stroke: var(--ink); stroke-opacity: .35; stroke-width: 1; }
.unit-note { font-size: 10px; font-weight: 400; color: var(--muted); letter-spacing: .01em; white-space: nowrap; }
@media (min-width: 768px) {
  .stat-pe { grid-column: 3; }
  .stat-pbv { grid-column: 4; }
}
.grid-line { stroke: rgba(20, 20, 20, .14); stroke-width: 1; }
.axis-label {
  font-family: "Inter Tight", sans-serif;
  font-size: 11px;
  letter-spacing: .05em;
  fill: var(--muted);
}
.minmax-label {
  font-family: "Inter Tight", sans-serif;
  font-size: 11px;
  fill: var(--muted);
}
.last-label {
  font-family: "Inter Tight", sans-serif;
  font-size: 13px;
  font-weight: 600;
  fill: var(--ink);
}
.chart-note { display: block; margin-top: 12px; white-space: normal; line-height: 1.5; }
.live-tag { color: #1E7D32; font-weight: 700; margin-left: 8px; }

/* performance */
.perf { margin-top: 34px; }
.perf-head {
  display: flex;
  justify-content: space-between;
  align-items: baseline;
  gap: 16px;
  margin-bottom: 14px;
}
.perf-chips {
  display: grid;
  grid-template-columns: repeat(5, 1fr);
  gap: 18px;
}
.perf-chip {
  border-top: 1px solid var(--rule);
  padding-top: 10px;
  display: flex;
  flex-direction: column;
  gap: 4px;
  min-width: 0;
}
.perf-chip-val {
  font-family: "Newsreader", Georgia, serif;
  font-size: 24px;
  line-height: 1.1;
  white-space: nowrap;
}
.pos { color: #1E7D32; }
.neg { color: #B3261E; }
.perf-years-wrap { margin-top: 22px; overflow-x: auto; }
.perf-table { border-collapse: collapse; }
.perf-table th {
  font-family: "Inter Tight", sans-serif;
  font-size: 10.5px;
  font-weight: 600;
  letter-spacing: .09em;
  color: var(--muted);
  text-align: left;
  padding: 0 26px 6px 0;
  white-space: nowrap;
}
.perf-table td {
  font-size: 15px;
  font-variant-numeric: tabular-nums;
  padding: 0 26px 0 0;
  white-space: nowrap;
}

.page-statements { margin-top: 40px; }
.statements-head {
  display: flex;
  justify-content: space-between;
  align-items: baseline;
  gap: 16px;
  margin-bottom: 16px;
}
.statements-period { text-align: right; }
.period-control { display: flex; align-items: center; gap: 12px; margin-bottom: 18px; }
.period-select {
  font-family: "Inter Tight", "Noto Sans JP", sans-serif;
  font-size: 13px;
  font-weight: 600;
  letter-spacing: .04em;
  min-height: 34px;
  padding: 0 34px 0 12px;
  background-color: var(--sheet);
  background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='10' height='6'%3E%3Cpath d='M1 1l4 4 4-4' fill='none' stroke='%23141414' stroke-width='1.5'/%3E%3C/svg%3E");
  background-repeat: no-repeat;
  background-position: right 12px center;
  border: 1px solid var(--rule);
  border-radius: 2px;
  color: var(--ink);
  cursor: pointer;
  appearance: none;
  -webkit-appearance: none;
}
.period-marker {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 12px;
  margin: 0 0 20px;
  text-align: center;
}
.period-marker-logo { display: flex; align-items: center; height: 30px; }
.period-marker-logo svg { display: block; height: 30px; width: 30px; }
.period-marker-logo img { display: block; height: 26px; width: auto; max-width: 110px; }
.period-marker-logo .page-logo-brk { font-size: 24px; }
.period-marker-label {
  font-family: "Newsreader", Georgia, serif;
  font-weight: 700;
  font-size: 25px;
  letter-spacing: .01em;
  color: var(--ink);
}
.people { margin-top: 40px; }
.people-grid {
  display: grid;
  grid-template-columns: 1fr;
  gap: 24px;
  align-items: stretch;
}
@media (min-width: 768px) {
  .people-grid { grid-template-columns: 1fr 1fr; }
  .people-grid.people-single { grid-template-columns: 1fr; }
}
.person-card {
  background: var(--sheet);
  border: 1px solid var(--rule);
  border-radius: 3px;
  overflow: hidden;
  display: flex;
  flex-direction: column;
}
.person-photo {
  aspect-ratio: 16 / 10;
  background: #e8e2d5;
  overflow: hidden;
}
.person-photo img {
  display: block;
  width: 100%;
  height: 100%;
  object-fit: contain;
  object-position: center center;
}
.person-mono {
  display: flex;
  align-items: center;
  justify-content: center;
}
.person-mono span {
  font-family: "Newsreader", Georgia, serif;
  font-size: 84px;
  line-height: 1;
  color: var(--ink);
  opacity: .55;
}
.person-body { padding: 18px 20px 20px; display: flex; flex-direction: column; gap: 6px; }
.person-role { color: var(--cobalt); }
.person-name {
  font-family: "Newsreader", Georgia, serif;
  font-size: 27px;
  font-weight: 600;
  line-height: 1.1;
  letter-spacing: -.01em;
  margin: 0;
}
.person-meta { font-size: 13.5px; line-height: 1.55; color: var(--ink); margin: 0; }
.person-note .person-body { justify-content: center; height: 100%; }
.person-nw {
  margin-top: 10px;
  padding-top: 12px;
  border-top: 1px solid var(--rule);
  display: flex;
  flex-direction: column;
  gap: 2px;
}
.person-nw-value {
  font-family: "Newsreader", Georgia, serif;
  font-size: 30px;
  font-weight: 700;
  line-height: 1.05;
}
.person-nw-src { font-size: 11px; color: var(--ink); opacity: .55; letter-spacing: .04em; }
.sheet-scroll {
  overflow-x: auto;
  -webkit-overflow-scrolling: touch;
  overscroll-behavior-x: contain;
  scroll-snap-type: x proximity;
  cursor: grab;
  scrollbar-width: thin;
  scrollbar-color: var(--cobalt) transparent;
}
.sheet-scroll:active { cursor: grabbing; }
.sheet-scroll::-webkit-scrollbar { height: 4px; }
.sheet-scroll::-webkit-scrollbar-thumb { background: var(--cobalt); border-radius: 2px; }
.sheet-scroll .sheet-label, .sheet-scroll .perf-table th:first-child, .sheet-scroll .perf-table td:first-child {
  position: sticky;
  left: 0;
  z-index: 1;
  background: var(--sheet);
  box-shadow: 8px 0 10px -8px rgba(20, 16, 10, .35);
}
.swipe-hint {
  display: none;
  align-items: center;
  gap: 8px;
  margin-top: 10px;
  color: var(--cobalt);
}
.swipe-hint .swipe-arrow { animation: swipeNudge 1.8s ease-in-out infinite; }
@keyframes swipeNudge { 0%,100% { transform: translateX(0); } 50% { transform: translateX(5px); } }
@media (prefers-reduced-motion: reduce) { .swipe-hint .swipe-arrow { animation: none; } }

/* book-open entrance (panel injected by chart.js) */
.book-open-wrap {
  position: fixed;
  inset: 0;
  z-index: 80;
  perspective: 1600px;
}
.book-cover {
  position: absolute;
  inset: 0;
  background: var(--sheet);
  color: var(--ink);
  transform-origin: left center;
  backface-visibility: hidden;
  -webkit-backface-visibility: hidden;
  justify-content: center;
  gap: 34px;
  padding-bottom: 5vh;
  display: flex;
  flex-direction: column;
  align-items: center;
  box-shadow: 12px 0 32px -18px rgba(20, 16, 10, .35);
  will-change: transform, opacity;
}
.book-cover-name {
  margin-top: 0;
  padding: 0 24px;
  font-family: "Newsreader", Georgia, serif;
  font-size: clamp(30px, 6vw, 54px);
  line-height: 1.05;
  letter-spacing: -.01em;
  text-align: center;
}
.book-cover-logo {
  flex: none;
  display: flex;
  align-items: center;
  justify-content: center;
  padding-bottom: 0;
}
.book-cover-logo svg { display: block; width: 132px; height: 132px; }
.book-cover-logo img { display: block; height: 84px; width: auto; max-width: 78%; }
.book-cover-logo .page-logo-brk { font-size: 96px; }
.sheets {
  display: grid;
  grid-template-columns: 1fr;
  gap: 24px;
  align-items: start;
}
@media (min-width: 1024px) {
  .sheets { grid-template-columns: repeat(3, 1fr); }
}
.sheet-num { color: var(--cobalt); }
.sheet-title {
  margin-top: 7px;
  font-family: "Newsreader", Georgia, serif;
  font-weight: 400;
  font-size: 20px;
  line-height: 1.1;
}
.sheet-table { width: 100%; margin-top: 14px; border-collapse: collapse; }
.sheet-table th, .sheet-table td { padding: 5px 0; }
.sheet-year { text-align: right; color: var(--muted); padding-left: 8px; }
.sheet-label { font-size: 13px; line-height: 1.3; padding-right: 10px; }
.sheet-val {
  font-size: 13px;
  font-variant-numeric: tabular-nums;
  text-align: right;
  white-space: nowrap;
  padding-left: 8px;
}
.sheet-val sup { font-size: 9px; color: var(--cobalt); }
.sheet-row-em td { font-weight: 700; border-top: 1px solid var(--ink); }
.sheet-note { display: block; margin-top: 14px; color: var(--muted); }
.derived-note { display: block; margin-top: 16px; white-space: normal; line-height: 1.5; }

.page-foot {
  max-width: 1180px;
  margin: 0 auto;
  padding: 20px 32px 30px;
  display: flex;
  justify-content: space-between;
  gap: 16px;
  flex-wrap: wrap;
}
.grain {
  position: fixed;
  inset: 0;
  z-index: 40;
  pointer-events: none;
  mix-blend-mode: multiply;
  opacity: .55;
  background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='300' height='300'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.85' numOctaves='3' stitchTiles='stitch'/%3E%3CfeColorMatrix type='matrix' values='0 0 0 0 0.45 0 0 0 0 0.42 0 0 0 0 0.36 0 0 0 0.22 0'/%3E%3C/filter%3E%3Crect width='300' height='300' filter='url(%23n)'/%3E%3C/svg%3E");
}

@media (max-width: 767px) {
  .page-top { height: 64px; padding: 0 16px; }
  .page-main { padding: 8px 22px 56px; }
  .chart-card { margin-inline: -10px; }
  .page-head { gap: 14px; }
  .page-logo { height: 36px; }
  .page-logo svg { height: 36px; width: 36px; }
  .page-logo img { height: 30px; }
  .page-logo-brk { font-size: 29px; }
  .page-name { font-size: 34px; }
  .page-blurb { font-size: 16px; }
  .stats { grid-template-columns: repeat(2, 1fr); gap: 14px; }
  .stat-val { font-size: 22px; }
  .perf-chips { grid-template-columns: repeat(2, 1fr); gap: 14px; }
  .perf-chip-val { font-size: 20px; }
  .chart-card, .sheet-card { padding: 14px; }
  .chart-value { font-size: 24px; }
  .statements-head { flex-wrap: wrap; margin-bottom: 14px; }
  .statements-period { white-space: normal; text-align: left; }
  .sheet-label, .sheet-val { font-size: 12px; }
  .period-control { flex-direction: column; align-items: stretch; gap: 8px; }
  .period-select { width: 100%; }
  .sheet-scroll { scrollbar-width: thin; }
  .swipe-hint { display: flex; }
  .sheet-scroll .sheet-table { min-width: 520px; }
  .sheet-scroll .perf-table { min-width: 560px; }
  .book-cover-logo svg { width: 104px; height: 104px; }
  .book-cover-logo img { height: 64px; }
  .book-cover-logo .page-logo-brk { font-size: 76px; }
  .page-foot { padding: 18px 22px 26px; }
}
`;

/* ---------- shared page runtime (stocks/chart.js) ---------- */
const CHART_JS = `/* ============================================================
   Bound Ledger — stock archive page runtime (generated by
   gen-pages.mjs; shared by every /stocks/<slug> page).
   Renders the price / market-cap charts, the PERFORMANCE
   section and the financial statements from the page's baked
   data (the JSON script tag), then refreshes charts, stats
   and performance from /api/chart when the live endpoint
   answers. If the fetch fails, the baked rendering stays.
   ============================================================ */
(function () {
  "use strict";
  var D = JSON.parse(document.getElementById("stock-data").textContent);

  /* US pages embed quarterly statements in compact form (row metadata
     once + per-year [values, derived] pairs); expand to the full shape
     before anything reads D.quarterly. ID pages embed the full shape
     already and pass through untouched. */
  if (D.quarterly && D.quarterly.rows) {
    var qYears = {};
    Object.keys(D.quarterly.years).forEach(function (y) {
      var srcY = D.quarterly.years[y];
      var outY = {};
      ["income", "balance", "cashflow"].forEach(function (sec) {
        outY[sec] = D.quarterly.rows[sec].map(function (m, i) {
          var pair = srcY[sec][i];
          return { key: m.key, label: m.label, concept: m.concept, values: pair[0], derived: pair[1] };
        });
      });
      qYears[y] = outY;
    });
    D.quarterly = { years: qYears };
  }

  /* ---------------- formatting ---------------- */
  function group(s) { return String(s).replace(/\\B(?=(\\d{3})+(?!\\d))/g, ","); }
  var MONTHS = ["JAN", "FEB", "MAR", "APR", "MAY", "JUN",
                "JUL", "AUG", "SEP", "OCT", "NOV", "DEC"];
  function humanDate(iso) {
    var p = String(iso).split("-");
    return MONTHS[parseInt(p[1], 10) - 1] + " " + parseInt(p[2], 10) + ", " + p[0];
  }
  function fmtClose(v) {
    if (D.priceCur === "IDR") return "Rp" + group(Math.round(v));
    var f = v.toFixed(2);
    var d = f.indexOf(".");
    return "$" + group(f.slice(0, d)) + f.slice(d);
  }
  function fmtPriceTick(v) {
    if (D.priceCur === "IDR") return "Rp" + group(Math.round(v));
    return "$" + group(Math.round(v));
  }
  function fmtCap(v) {
    if (D.capCur === "IDR") {
      return v >= 1e12 ? "Rp" + (v / 1e12).toFixed(1) + "T" : "Rp" + (v / 1e9).toFixed(1) + "B";
    }
    return v >= 1e12 ? "$" + (v / 1e12).toFixed(2) + "T" : "$" + (v / 1e9).toFixed(1) + "B";
  }
  function fmtCapTick(v) {
    if (D.capCur === "IDR") {
      return v >= 1e12 ? "Rp" + (v / 1e12).toFixed(1) + "T" : "Rp" + Math.round(v / 1e9) + "B";
    }
    return v >= 1e12 ? "$" + (v / 1e12).toFixed(1) + "T" : "$" + Math.round(v / 1e9) + "B";
  }
  function fmtPct(v) {
    if (v === null || v === undefined || isNaN(v)) return "\\u2014";
    return (v > 0 ? "+" : "") + Number(v).toFixed(2) + "%";
  }
  function pctClass(v) { return v > 0 ? "pos" : v < 0 ? "neg" : ""; }

  /* ---------------- chart geometry (ported renderer) ---------------- */
  /* Chart geometry: viewBox 1000x440. The render window (view.a..view.b)
     selects which points are drawn; at the full window the output is
     identical to the original full-series chart. */
  var CW = 1000, CH = 440, CPL = 68, CPR = 16, CPT = 22, CPB = 32;
  function chartScale(series, a, b) {
    var min = Infinity, max = -Infinity, minI = a, maxI = a;
    for (var i = a; i <= b; i++) {
      if (series[i][1] < min) { min = series[i][1]; minI = i; }
      if (series[i][1] > max) { max = series[i][1]; maxI = i; }
    }
    var pad = (max - min) * 0.06 || 1;
    return { min: min, max: max, minI: minI, maxI: maxI, lo: min - pad, hi: max + pad };
  }
  function chartSVG(series, fmtTick, fmtLast, view) {
    var W = CW, H = CH, PL = CPL, PR = CPR, PT = CPT, PB = CPB;
    var iw = W - PL - PR, ih = H - PT - PB;
    var a = view ? view.a : 0, b = view ? view.b : series.length - 1;
    var sc = chartScale(series, a, b);
    var min = sc.min, max = sc.max, minI = sc.minI, maxI = sc.maxI, lo = sc.lo, hi = sc.hi;
    var X = function (i) { return PL + (iw * (i - a)) / Math.max(1, b - a); };
    var Y = function (v) { return PT + ih * (1 - (v - lo) / (hi - lo)); };
    var f1 = function (n) { return Math.round(n * 10) / 10; };

    var out = '<svg viewBox="0 0 ' + W + " " + H + '" role="img" aria-label="Weekly chart since 2020">';
    for (var g = 0; g <= 4; g++) {
      var v = lo + ((hi - lo) * g) / 4;
      var y = f1(Y(v));
      out += '<line class="grid-line" x1="' + PL + '" y1="' + y + '" x2="' + (W - PR) + '" y2="' + y + '"/>';
      out += '<text class="axis-label" x="' + (PL - 8) + '" y="' + f1(y + 3) + '" text-anchor="end">' + fmtTick(v) + "</text>";
    }
    var lastYear = null;
    for (var yi = a; yi <= b; yi++) {
      var yr = series[yi][0].slice(0, 4);
      if (yr !== lastYear) {
        lastYear = yr;
        out += '<text class="axis-label" x="' + f1(X(yi)) + '" y="' + (H - 10) + '">' + yr + "</text>";
      }
    }
    var line = "";
    for (var li = a; li <= b; li++) {
      line += (li === a ? "M" : "L") + f1(X(li)) + " " + f1(Y(series[li][1])) + " ";
    }
    var area = line + "L" + f1(X(b)) + " " + f1(PT + ih) +
      " L" + f1(X(a)) + " " + f1(PT + ih) + " Z";
    out += '<path d="' + area + '" fill="' + D.color + '" opacity="0.12"/>';
    out += '<path d="' + line + '" fill="none" stroke="' + D.color + '" stroke-width="2" stroke-linejoin="round"/>';
    var mm = function (i, val, above) {
      var x = Math.min(Math.max(X(i), PL + 34), W - PR - 34);
      var yy = above ? Y(val) - 9 : Y(val) + 17;
      return '<text class="minmax-label" x="' + f1(x) + '" y="' + f1(yy) + '" text-anchor="middle">' + fmtTick(val) + "</text>";
    };
    out += mm(maxI, max, true);
    out += mm(minI, min, false);
    var lx = X(b), ly = Y(series[b][1]);
    out += '<circle cx="' + f1(lx) + '" cy="' + f1(ly) + '" r="4" fill="' + D.color + '"/>';
    if (b === series.length - 1) {
      out += '<text class="last-label" x="' + f1(lx - 10) + '" y="' + f1(ly + 4) + '" text-anchor="end">' +
        fmtLast(series[b][1]) + "</text>";
    }
    out += '<g class="inspect" opacity="0"><line class="inspect-line" x1="0" y1="' + PT + '" x2="0" y2="' + (H - PB) + '"/><circle class="inspect-dot" r="4.5" fill="#fff" stroke="' + D.color + '" stroke-width="2"/></g>';
    out += "</svg>";
    return out;
  }

  /* ---------------- state + rendering ---------------- */
  var state = {
    weekly: D.weekly,
    performance: D.performance,
    latestClose: D.bakedClose,
    latestDate: D.bakedDate,
    mode: "price"
  };
  var priceEl = document.getElementById("chartPrice");
  var capEl = document.getElementById("chartCap");

  function capSeries() {
    return state.weekly.map(function (p) { return [p[0], p[1] * D.shares]; });
  }
  function renderHeadline() {
    var isPrice = state.mode === "price";
    priceEl.hidden = !isPrice;
    capEl.hidden = isPrice;
    document.getElementById("chartValue").textContent =
      isPrice ? fmtClose(state.latestClose) : fmtCap(state.latestClose * D.shares);
    document.getElementById("chartLabel").textContent =
      isPrice ? "LATEST CLOSE" : "MARKET CAP";
  }
  /* Interactive chart controller: drag to pan across the whole
     history, wheel / pinch to zoom, hover or touch to inspect the
     nearest point (the headline value becomes that point's value and
     date), double-click resets to the full view. Listeners live on
     the container, so re-rendering the SVG never detaches them. */
  function makeChart(el, getSeries, fmtTick, fmtVal, fmtLast) {
    var view = { a: 0, b: getSeries().length - 1 };
    var drag = null;
    var pointers = {};
    var pinch = null;
    function len() { return getSeries().length; }
    function draw() { el.innerHTML = chartSVG(getSeries(), fmtTick, fmtLast, view); }
    function reset() { view = { a: 0, b: len() - 1 }; draw(); }
    function idxAt(clientX) {
      var r = el.getBoundingClientRect();
      var sx = (clientX - r.left) * (CW / r.width);
      var i = view.a + Math.round(((sx - CPL) / (CW - CPL - CPR)) * (view.b - view.a));
      return Math.max(view.a, Math.min(view.b, i));
    }
    function inspect(i) {
      var svg = el.querySelector("svg");
      if (!svg) return;
      var series = getSeries();
      var sc = chartScale(series, view.a, view.b);
      var X = CPL + ((CW - CPL - CPR) * (i - view.a)) / Math.max(1, view.b - view.a);
      var Y = CPT + (CH - CPT - CPB) * (1 - (series[i][1] - sc.lo) / (sc.hi - sc.lo));
      var g = svg.querySelector(".inspect");
      if (!g) return;
      var line = g.querySelector(".inspect-line");
      var dot = g.querySelector(".inspect-dot");
      line.setAttribute("x1", X); line.setAttribute("x2", X);
      dot.setAttribute("cx", X); dot.setAttribute("cy", Y);
      g.setAttribute("opacity", "1");
      document.getElementById("chartValue").textContent = fmtVal(series[i][1]);
      document.getElementById("chartLabel").textContent = humanDate(series[i][0]);
    }
    function endInspect() {
      var g = el.querySelector(".inspect");
      if (g) g.setAttribute("opacity", "0");
      renderHeadline();
    }
    function setWindow(a, span) {
      var n = len();
      span = Math.max(11, Math.min(n - 1, span));
      a = Math.max(0, Math.min(n - 1 - span, a));
      view = { a: a, b: a + span };
    }
    function zoomAt(clientX, factor) {
      var i = idxAt(clientX);
      var span = view.b - view.a;
      var newSpan = Math.round(span * factor);
      var frac = span === 0 ? 0.5 : (i - view.a) / span;
      setWindow(Math.round(i - frac * newSpan), newSpan);
      draw();
    }
    el.addEventListener("pointerdown", function (e) {
      pointers[e.pointerId] = { x: e.clientX, y: e.clientY };
      var pts = Object.keys(pointers).map(function (k) { return pointers[k]; });
      if (pts.length === 2) {
        pinch = { d: Math.hypot(pts[0].x - pts[1].x, pts[0].y - pts[1].y), mid: (pts[0].x + pts[1].x) / 2, a: view.a, span: view.b - view.a };
        drag = null;
      } else {
        drag = { x: e.clientX, a: view.a, span: view.b - view.a };
      }
      if (el.setPointerCapture) { try { el.setPointerCapture(e.pointerId); } catch (err) { /* noop */ } }
      inspect(idxAt(e.clientX));
    });
    el.addEventListener("pointermove", function (e) {
      if (pointers[e.pointerId]) pointers[e.pointerId] = { x: e.clientX, y: e.clientY };
      var pts = Object.keys(pointers).map(function (k) { return pointers[k]; });
      if (pinch && pts.length === 2) {
        var d2 = Math.hypot(pts[0].x - pts[1].x, pts[0].y - pts[1].y);
        if (pinch.d > 0 && d2 > 0) {
          var i = idxAt(pinch.mid);
          var newSpan = Math.round(pinch.span * (pinch.d / d2));
          var frac = pinch.span === 0 ? 0.5 : (i - pinch.a) / pinch.span;
          setWindow(Math.round(i - frac * newSpan), newSpan);
          draw();
          inspect(idxAt((pts[0].x + pts[1].x) / 2));
        }
        return;
      }
      if (drag) {
        var r = el.getBoundingClientRect();
        var di = Math.round(((drag.x - e.clientX) * (CW / r.width) / (CW - CPL - CPR)) * drag.span);
        if (di !== 0) { setWindow(drag.a + di, drag.span); draw(); }
        inspect(idxAt(e.clientX));
      } else if (e.pointerType === "mouse") {
        inspect(idxAt(e.clientX));
      }
    });
    function release(e) {
      delete pointers[e.pointerId];
      if (Object.keys(pointers).length < 2) pinch = null;
      if (Object.keys(pointers).length === 0) { drag = null; endInspect(); }
    }
    el.addEventListener("pointerup", release);
    el.addEventListener("pointercancel", release);
    el.addEventListener("pointerleave", function (e) {
      if (!drag && e.pointerType === "mouse") endInspect();
    });
    el.addEventListener("wheel", function (e) {
      e.preventDefault();
      zoomAt(e.clientX, e.deltaY > 0 ? 1.25 : 0.8);
      inspect(idxAt(e.clientX));
    }, { passive: false });
    el.addEventListener("dblclick", function () { reset(); endInspect(); });
    return { draw: draw, reset: reset };
  }
  var priceChart = makeChart(priceEl, function () { return state.weekly; }, fmtPriceTick, fmtClose, fmtClose);
  var capChart = makeChart(capEl, capSeries, fmtCapTick,
    function (v) { return fmtCap(v); },
    function () { return fmtCap(state.latestClose * D.shares); });
  function renderCharts() {
    priceChart.reset();
    capChart.reset();
    renderHeadline();
  }
  function fmtRatio(price, perShare) {
    if (perShare === null || perShare === undefined || !isFinite(perShare) || perShare <= 0) return "—";
    var v = price / perShare;
    if (!isFinite(v)) return "—";
    return (Math.round(v * 100) / 100).toFixed(2) + "×";
  }
  function renderStats() {
    document.getElementById("statClose").textContent = fmtClose(state.latestClose);
    document.getElementById("statCloseDate").textContent = humanDate(state.latestDate);
    document.getElementById("statCap").textContent = fmtCap(state.latestClose * D.shares);
    document.getElementById("statPE").textContent = fmtRatio(state.latestClose, D.eps);
    document.getElementById("statPBV").textContent =
      fmtRatio(state.latestClose, D.equity ? (D.equity * 1e6) / D.shares : null);
  }

  /* ---------------- performance ---------------- */
  function renderPerformance() {
    var p = state.performance, pr = p.periodReturns;
    var chips = [
      ["1Y", pr.y1], ["3Y", pr.y3], ["5Y", pr.y5],
      ["SINCE 2020", pr.full], ["CAGR SINCE 2020", p.cagrFull]
    ];
    document.getElementById("perfChips").innerHTML = chips.map(function (c) {
      return '<div class="perf-chip"><span class="lbl muted">' + c[0] +
        '</span><span class="perf-chip-val ' + pctClass(c[1]) + '">' +
        fmtPct(c[1]) + "</span></div>";
    }).join("");
    var head = "", cells = "";
    p.yearlyReturns.forEach(function (yr) {
      head += "<th>" + yr.year + (yr.ytd ? " YTD" : "") + "</th>";
      cells += '<td class="' + pctClass(yr.returnPct) + '">' + fmtPct(yr.returnPct) + "</td>";
    });
    document.getElementById("perfYears").innerHTML =
      "<thead><tr>" + head + "</tr></thead><tbody><tr>" + cells + "</tr></tbody>";
  }

  function r2(v) { return Math.round(v * 100) / 100; }
  function computePerformance(weekly) {
    var first = weekly[0], last = weekly[weekly.length - 1];
    var yearEnd = {};
    weekly.forEach(function (p) { yearEnd[p[0].slice(0, 4)] = p[1]; });
    var years = Object.keys(yearEnd).sort();
    var yearly = years.map(function (y, i) {
      var prev = i === 0 ? D.baseClose2019 : yearEnd[years[i - 1]];
      return {
        year: parseInt(y, 10),
        close: yearEnd[y],
        returnPct: prev ? r2((yearEnd[y] / prev - 1) * 100) : null,
        ytd: i === years.length - 1 && last[0] < y + "-12-31"
      };
    });
    function nearestReturn(back) {
      var target = new Date(last[0] + "T00:00:00Z");
      target.setUTCFullYear(target.getUTCFullYear() - back);
      var best = null, bd = Infinity;
      weekly.forEach(function (p) {
        var dd = Math.abs(new Date(p[0] + "T00:00:00Z") - target);
        if (dd < bd) { bd = dd; best = p; }
      });
      return best ? r2((last[1] / best[1] - 1) * 100) : null;
    }
    var full = (last[1] / first[1] - 1) * 100;
    var spanYears = (new Date(last[0] + "T00:00:00Z") - new Date(first[0] + "T00:00:00Z")) /
      (365.25 * 24 * 3600 * 1000);
    return {
      yearlyReturns: yearly,
      periodReturns: {
        y1: nearestReturn(1), y3: nearestReturn(3),
        y5: nearestReturn(5), full: r2(full)
      },
      cagrFull: r2((Math.pow(last[1] / first[1], 1 / spanYears) - 1) * 100)
    };
  }

  /* ---------------- chart toggle ---------------- */
  var btns = document.querySelectorAll(".chart-toggle .pill");
  Array.prototype.forEach.call(btns, function (b) {
    b.addEventListener("click", function () {
      Array.prototype.forEach.call(btns, function (x) {
        x.classList.toggle("is-active", x === b);
      });
      state.mode = b.getAttribute("data-chart");
      renderHeadline();
    });
  });

  /* ---------------- financial statements ---------------- */
  var EMPHASIS = { grossProfit: 1, operatingIncome: 1, netIncome: 1, totalAssets: 1, totalLiabilities: 1, totalEquity: 1, operatingCashFlow: 1, freeCashFlow: 1 };
  function fmtInt(v) {
    if (v === null || v === undefined) return "—";
    var neg = v < 0;
    var s = group(String(Math.abs(Math.round(v))));
    return neg ? "(" + s + ")" : s;
  }
  function fmtEps(v) {
    if (v === null || v === undefined) return "—";
    var neg = v < 0;
    var f = Math.abs(v).toFixed(2);
    var d = f.indexOf(".");
    var s = group(f.slice(0, d)) + f.slice(d);
    return neg ? "(" + s + ")" : s;
  }
  /* Small parenthetical scale next to a millions value so magnitude
     reads at a glance: 716,924 ($716.92B) · 107,985,614 (Rp107.99T) ·
     180 ($0.18B). EPS rows are per-share and never get one. */
  function trimScaled(x) {
    var s = x.toFixed(2);
    if (s.indexOf(".") >= 0) s = s.replace(/0+$/, "").replace(/\\.$/, "");
    return s;
  }
  function fmtScale(v) {
    var sym = D.currency === "IDR" ? "Rp" : "$";
    var a = Math.abs(v);
    var body = a >= 1e6 ? trimScaled(a / 1e6) + "T" : trimScaled(a / 1e3) + "B";
    return "(" + (v < 0 ? "-" : "") + sym + body + ")";
  }
  function fmtCell(row, v, derived) {
    var t = row.key === "epsDiluted" ? fmtEps(v) : fmtInt(v);
    if (derived && v !== null && v !== undefined) t += "<sup>†</sup>";
    if (row.key !== "epsDiluted" && v !== null && v !== undefined) {
      t += ' <span class="unit-note">' + fmtScale(v) + "</span>";
    }
    return t;
  }
  function card(num, title, header, rows, foot) {
    var html = '<article class="sheet-card"><header class="sheet-head"><span class="sheet-num lbl">SHEET ' + num + '</span><h3 class="sheet-title">' + title + '</h3></header><div class="sheet-scroll"><table class="sheet-table"><thead><tr><th scope="col"></th>';
    html += '<th scope="col" class="sheet-year lbl">' + header + "</th>";
    html += "</tr></thead><tbody>";
    rows.forEach(function (r) {
      html += "<tr" + (EMPHASIS[r.key] ? ' class="sheet-row-em"' : "") + '><td class="sheet-label">' + r.label + "</td>";
      html += '<td class="sheet-val">' + fmtCell(r, r.value, r.derived) + "</td>";
      html += "</tr>";
    });
    html += "</tbody></table></div>" + '<footer class="sheet-note lbl">' + foot + "</footer></article>";
    return html;
  }
  var SECTIONS = [
    ["01", "Income Statement", "income", true],
    ["02", "Balance Sheet", "balance", false],
    ["03", "Cash Flow Statement", "cashflow", false]
  ];
  function footFor(isIncome) {
    return D.currency + " MILLIONS" + (isIncome ? " &middot; EPS IN " + D.currency : "");
  }

  /* Period dropdown: one option per quarter that exists in the
     quarterly dataset, plus the full-year option when annual
     data exists — years descending, quarters before their FY. */
  function quarterExists(qy, qi) {
    return SECTIONS.some(function (sec) {
      return qy[sec[2]].some(function (r) {
        return r.values && r.values[qi] !== null && r.values[qi] !== undefined;
      });
    });
  }
  function buildPeriods() {
    var seen = {}, years = [];
    D.annual.fiscalYears.forEach(function (y) {
      if (!seen[y]) { seen[y] = 1; years.push(y); }
    });
    Object.keys(D.quarterly.years).forEach(function (y) {
      var n = parseInt(y, 10);
      if (!seen[n]) { seen[n] = 1; years.push(n); }
    });
    years.sort(function (a, b) { return b - a; });
    var list = [];
    years.forEach(function (y) {
      var qy = D.quarterly.years[String(y)];
      if (qy) {
        for (var qi = 0; qi < 4; qi++) {
          if (quarterExists(qy, qi)) {
            list.push({ value: y + "/Q" + (qi + 1), year: y, q: qi, header: "Q" + (qi + 1) + " " + y });
          }
        }
      }
      if (D.annual.fiscalYears.indexOf(y) >= 0) {
        list.push({ value: y + "/FY" + y, year: y, q: -1, header: "FY" + y });
      }
    });
    return list;
  }
  function periodValue(secKey, rowKey, p) {
    var rows, i, row;
    if (p.q < 0) {
      rows = D.annual[secKey];
      var ai = D.annual.fiscalYears.indexOf(p.year);
      for (i = 0; i < rows.length; i++) {
        if (rows[i].key === rowKey) return { value: rows[i].values[ai], derived: false };
      }
      return { value: null, derived: false };
    }
    var qy = D.quarterly.years[String(p.year)];
    if (!qy) return { value: null, derived: false };
    rows = qy[secKey];
    for (i = 0; i < rows.length; i++) {
      if (rows[i].key === rowKey) {
        row = rows[i];
        return { value: row.values[p.q], derived: !!(row.derived && row.derived[p.q]) };
      }
    }
    return { value: null, derived: false };
  }
  var PERIODS = buildPeriods();
  function rowVisible(secKey, rowKey) {
    for (var i = 0; i < PERIODS.length; i++) {
      var pv = periodValue(secKey, rowKey, PERIODS[i]);
      if (pv.value !== null && pv.value !== undefined) return true;
    }
    return false;
  }
  function renderPeriod(p) {
    var anyDerived = false;
    var html = '<div class="sheets">';
    SECTIONS.forEach(function (sec) {
      var rows = [];
      D.annual[sec[2]].forEach(function (r) {
        if (!rowVisible(sec[2], r.key)) return;
        var pv = periodValue(sec[2], r.key, p);
        if (pv.derived && pv.value !== null && pv.value !== undefined) anyDerived = true;
        rows.push({ key: r.key, label: r.label, value: pv.value, derived: pv.derived });
      });
      html += card(sec[0], sec[1], p.header, rows, footFor(sec[3]));
    });
    html += "</div>";
    document.getElementById("sheets").innerHTML = html;
    var periodMarker = document.getElementById("periodMarker");
    if (periodMarker) periodMarker.textContent = p.header;
    document.getElementById("derivedNote").hidden = !anyDerived;
  }
  var periodSelect = document.getElementById("periodSelect");
  PERIODS.forEach(function (p) {
    var opt = document.createElement("option");
    opt.value = p.value;
    opt.textContent = p.value;
    periodSelect.appendChild(opt);
  });
  function periodByValue(v) {
    for (var i = 0; i < PERIODS.length; i++) {
      if (PERIODS[i].value === v) return PERIODS[i];
    }
    return PERIODS[0];
  }
  var defaultPeriod = PERIODS[0];
  var latestFy = Math.max.apply(null, D.annual.fiscalYears);
  PERIODS.forEach(function (p) {
    if (p.q < 0 && p.year === latestFy) defaultPeriod = p;
  });
  periodSelect.value = defaultPeriod.value;
  periodSelect.addEventListener("change", function () {
    renderPeriod(periodByValue(periodSelect.value));
  });

  /* ---------------- book-open entrance ----------------
     Arriving via the shelf's poster / FINANCIALS STATEMENT hint click sets
     sessionStorage "bl-open" to this page's slug: replay the
     swing here — a paper cover panel hinged on its left edge
     opens over the page, then is removed from the DOM. */
  (function bookOpen() {
    var flag = null;
    try {
      flag = window.sessionStorage.getItem("bl-open");
      if (flag) window.sessionStorage.removeItem("bl-open");
    } catch (e) { /* storage unavailable */ }
    if (!flag || flag !== D.slug) return;
    if (window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    var wrap = document.createElement("div");
    wrap.className = "book-open-wrap";
    wrap.setAttribute("aria-hidden", "true");
    wrap.innerHTML = '<div class="book-cover"><div class="book-cover-name">' + D.name +
      '</div><div class="book-cover-logo">' + D.coverLogo + "</div></div>";
    document.body.appendChild(wrap);
    var cover = wrap.firstChild;
    var done = false;
    function finish() {
      if (done) return;
      done = true;
      if (wrap.parentNode) wrap.parentNode.removeChild(wrap);
    }
    wrap.addEventListener("pointerdown", finish);
    window.setTimeout(finish, 1600);
    /* Continuation of the shelf swing, not a second one: the homepage
       poster already opened halfway and navigation started mid-swing,
       so this cover begins at -58deg and simply finishes the motion
       (480ms) straight onto the data. Starts on the first frames after
       insertion — the initial render runs synchronously in this same
       script, so the data beneath has painted by the second frame. */
    var started = false;
    function start() {
      if (started || done) return;
      started = true;
      try {
        var anim = cover.animate([
          { transform: "rotateY(-58deg)", opacity: "1" },
          { transform: "rotateY(-84deg)", opacity: "0.95", offset: 0.55 },
          { transform: "rotateY(-102deg)", opacity: "0" }
        ], { duration: 480, delay: 0, easing: "cubic-bezier(.65,0,.25,1)", fill: "both" });
        anim.onfinish = finish;
      } catch (e) {
        finish();
      }
    }
    var startTimer = window.setTimeout(start, 200);
    function kick() {
      window.clearTimeout(startTimer);
      start();
    }
    if (window.requestAnimationFrame) {
      window.requestAnimationFrame(function () {
        window.requestAnimationFrame(kick);
      });
    } else {
      kick();
    }
  })();


  /* ---------------- swipeable tables + back-nav cleanup ----------------
     Statement/performance tables scroll sideways on phones (native
     touch swipe) and drag with a grab cursor on desktop; a small
     hint sits under any table that actually overflows. On bfcache
     back-navigation, remove any leftover book-open cover so no
     ghost layer overlaps the page end. */
  function initSwipeTables() {
    document.querySelectorAll(".sheet-scroll").forEach(function (scroller) {
      if (scroller.dataset.swipeReady) return;
      scroller.dataset.swipeReady = "1";
      var down = false, startX = 0, startScroll = 0, moved = false;
      scroller.addEventListener("pointerdown", function (e) {
        if (e.pointerType !== "mouse") return;
        down = true; moved = false; startX = e.clientX; startScroll = scroller.scrollLeft;
      });
      scroller.addEventListener("pointermove", function (e) {
        if (!down) return;
        var dx = e.clientX - startX;
        if (Math.abs(dx) > 4) moved = true;
        scroller.scrollLeft = startScroll - dx;
      });
      ["pointerup", "pointercancel", "pointerleave"].forEach(function (type) {
        scroller.addEventListener(type, function () { down = false; });
      });
      scroller.addEventListener("click", function (e) {
        if (moved) { e.preventDefault(); e.stopPropagation(); moved = false; }
      }, true);
      if (scroller.scrollWidth > scroller.clientWidth + 8 &&
          !scroller.parentNode.querySelector(".swipe-hint")) {
        var hint = document.createElement("div");
        hint.className = "swipe-hint lbl";
        hint.innerHTML = '<span aria-hidden="true">&#8592;</span> SWIPE <span class="swipe-arrow" aria-hidden="true">&#8594;</span>';
        scroller.parentNode.insertBefore(hint, scroller.nextSibling);
      }
    });
  }
  window.addEventListener("pageshow", function (event) {
    if (!event.persisted) return;
    document.querySelectorAll(".book-open-wrap").forEach(function (el) { el.remove(); });
    initSwipeTables();
  });

  /* ---------------- initial render (baked) ---------------- */
  renderCharts();
  renderStats();
  renderPerformance();
  renderPeriod(defaultPeriod);
  initSwipeTables();

  /* ---------------- live refresh ---------------- */
  if (window.fetch) {
    fetch("/api/chart?t=" + encodeURIComponent(D.yahoo))
      .then(function (r) {
        if (!r.ok) throw new Error("live chart unavailable");
        return r.json();
      })
      .then(function (j) {
        if (!j || !j.weekly || !j.weekly.length) return;
        state.weekly = j.weekly;
        state.latestClose = j.latestClose;
        state.latestDate = j.latestDate;
        state.performance = computePerformance(j.weekly);
        renderCharts();
        renderStats();
        renderPerformance();
        var tag = document.getElementById("liveTag");
        if (tag) tag.hidden = false;
      })
      .catch(function () { /* baked rendering stays */ });
  }
})();
`;

/* ---------- page assembly ---------- */
const FONTS_LINK = '<link href="https://fonts.googleapis.com/css2?family=Newsreader:opsz,wght@6..72,400;6..72,500&family=Inter+Tight:wght@500;600&family=Noto+Serif+SC:wght@700&family=Noto+Sans+JP:wght@500;600&display=swap" rel="stylesheet">';

/* Founder & CEO data — researched 2026-12-05 (Forbes Real-Time Billionaires
   snapshots for net worth; Wikimedia Commons portraits, HTTP-verified).
   null = no reliable published figure / no Commons portrait; never estimated.
   Source detail: ~/workspace/bound-ledger-people.json */
const PEOPLE = {
 "AMZN": {
  "founder": {
   "name": "Jeff Bezos",
   "photo": "https://upload.wikimedia.org/wikipedia/commons/f/fc/260202-D-PM193-2205_SECWAR_Arsenal_of_Freedom_Tour_-_Florida_%283x4_cropped_on_Bezos_and_rotated%29.jpg",
   "nw": 377400000000,
   "nwAsOf": "2026-12-01"
  },
  "founderNote": "Founded Amazon in 1994 (Bellevue, Washington). Stepped down as CEO in 2021; remains executive chair.",
  "ceo": {
   "name": "Andy Jassy",
   "photo": "https://upload.wikimedia.org/wikipedia/commons/0/07/Andy_Jassy.jpg",
   "nw": null,
   "nwAsOf": null,
   "since": "2021-07-05"
  }
 },
 "WMT": {
  "founder": {
   "name": "Sam Walton",
   "photo": "https://upload.wikimedia.org/wikipedia/commons/a/a6/Sam_Walton_%281992_2%29_%28cropped%29.jpg",
   "nw": null,
   "nwAsOf": null
  },
  "founderNote": "Founded Walmart in 1962 (Rogers, Arkansas). Died 1992-04-05, so net worth is null (deceased).",
  "ceo": {
   "name": "John Furner",
   "photo": "https://upload.wikimedia.org/wikipedia/commons/9/9b/John_Furner_headshot_2019.jpg",
   "nw": null,
   "nwAsOf": null,
   "since": "2026-02-01"
  }
 },
 "AAPL": {
  "founder": {
   "name": "Steve Jobs",
   "photo": "https://upload.wikimedia.org/wikipedia/commons/a/ae/Steve_Jobs_Headshot_2010_%28cropped_6%29.jpg",
   "nw": null,
   "nwAsOf": null
  },
  "founderNote": "Co-founded Apple in 1976 with Steve Wozniak and Ronald Wayne. Jobs died 2011-10-05, so net worth is null (deceased).",
  "ceo": {
   "name": "John Ternus",
   "photo": "https://upload.wikimedia.org/wikipedia/commons/3/38/John_Ternus_May_2026.jpg",
   "nw": null,
   "nwAsOf": null,
   "since": "2026-09-01"
  }
 },
 "GOOGL": {
  "founder": {
   "name": "Larry Page & Sergey Brin",
   "photo": "https://upload.wikimedia.org/wikipedia/commons/2/2a/Larry_Page_in_the_European_Parliament%2C_17.06.2009_%28cropped_2%29.jpg",
   "nw": 244000000000,
   "nwAsOf": "2026-12-01"
  },
  "founderNote": "Co-founded Google in 1998. The netWorthUsd shown is Larry Page's figure; Sergey Brin's was $224.6B (Forbes Real-Time Billionaires, 2026-12-01). The photo shown is Page; a verified Commons portrait of Brin is at https://upload.wikimedia.org/wikipedia/commons/1/12/Sergey_Brin_DC_Summit_2026_%28cropped%29.jpg",
  "ceo": {
   "name": "Sundar Pichai",
   "photo": "https://upload.wikimedia.org/wikipedia/commons/c/c3/Sundar_Pichai_-_2023_%28cropped%29.jpg",
   "nw": 1600000000,
   "nwAsOf": "2026-10-11",
   "since": "2019-12-03"
  }
 },
 "BRK.B": {
  "founder": {
   "name": "Warren Buffett",
   "photo": "https://upload.wikimedia.org/wikipedia/commons/d/d4/Warren_Buffett_at_the_2015_SelectUSA_Investment_Summit_%28cropped%29.jpg",
   "nw": null,
   "nwAsOf": null
  },
  "founderNote": "Berkshire Hathaway began as a textile manufacturer founded by Oliver Chace in 1839; Warren Buffett took control in 1965 and built the modern conglomerate, so he is the founder figure for the modern company. Buffett died 2026-12-01 (age 96), so net worth is null (deceased).",
  "ceo": {
   "name": "Greg Abel",
   "photo": "https://upload.wikimedia.org/wikipedia/commons/4/4e/Greg_Abel.jpg",
   "nw": null,
   "nwAsOf": null,
   "since": "2026-01-01"
  }
 },
 "MSFT": {
  "founder": {
   "name": "Bill Gates",
   "photo": "https://upload.wikimedia.org/wikipedia/commons/d/d9/Bill_Gates_at_the_European_Commission_-_P067383-987995_%28cropped%29_5.jpg",
   "nw": 119600000000,
   "nwAsOf": "2026-12-01"
  },
  "founderNote": "Co-founded Microsoft in 1975 with Paul Allen (died 2018-10-15).",
  "ceo": {
   "name": "Satya Nadella",
   "photo": "https://upload.wikimedia.org/wikipedia/commons/7/78/MS-Exec-Nadella-Satya-2017-08-31-22_%28cropped%29.jpg",
   "nw": 1400000000,
   "nwAsOf": "2026-10-10",
   "since": "2014-02-04"
  }
 },
 "NVDA": {
  "founder": {
   "name": "Jensen Huang",
   "photo": "https://upload.wikimedia.org/wikipedia/commons/c/c8/Jensen_Huang_Stanford_2026-04-30_010_%28cropped%29.jpg",
   "nw": 133000000000,
   "nwAsOf": "2026-12-01"
  },
  "founderNote": "Co-founded NVIDIA in 1993 with Chris Malachowsky and Curtis Priem; has been president & CEO since founding. Founder and CEO are the same person.",
  "ceo": {
   "name": "Jensen Huang",
   "photo": "https://upload.wikimedia.org/wikipedia/commons/c/c8/Jensen_Huang_Stanford_2026-04-30_010_%28cropped%29.jpg",
   "nw": 133000000000,
   "nwAsOf": "2026-12-01",
   "since": "1993-04-05"
  }
 },
 "META": {
  "founder": {
   "name": "Mark Zuckerberg",
   "photo": "https://upload.wikimedia.org/wikipedia/commons/1/12/P20260929DT-1655_%2855561811540%29_%28cropped_2%29.jpg",
   "nw": 217600000000,
   "nwAsOf": "2026-12-01"
  },
  "founderNote": "Co-founded Facebook in 2004 with Eduardo Saverin, Andrew McCollum, Dustin Moskovitz and Chris Hughes. Founder and CEO are the same person.",
  "ceo": {
   "name": "Mark Zuckerberg",
   "photo": "https://upload.wikimedia.org/wikipedia/commons/1/12/P20260929DT-1655_%2855561811540%29_%28cropped_2%29.jpg",
   "nw": 217600000000,
   "nwAsOf": "2026-12-01",
   "since": "2004-02-04"
  }
 },
 "JPM": {
  "founder": {
   "name": "J.P. Morgan",
   "photo": "https://upload.wikimedia.org/wikipedia/commons/d/d0/J.P._Morgan_%28cropped%29.jpg",
   "nw": null,
   "nwAsOf": null
  },
  "founderNote": "John Pierpont Morgan (1837–1913), founder figure per the brief: his banking house traces to Drexel, Morgan & Co. (1871), renamed J.P. Morgan & Co. in 1895. Today's JPMorgan Chase was formed through later mergers (incl. Chase Manhattan, 2000). Deceased, so net worth is null.",
  "ceo": {
   "name": "Jamie Dimon",
   "photo": "https://upload.wikimedia.org/wikipedia/commons/0/00/Chancellor_Rachel_Reeves_meets_Jamie_Dimon_%2854838700663%29_%28cropped%29_%28cropped%29.jpg",
   "nw": 3000000000,
   "nwAsOf": "2026-12-02",
   "since": "2006-01-01"
  }
 },
 "TSLA": {
  "founder": {
   "name": "Martin Eberhard",
   "photo": "https://upload.wikimedia.org/wikipedia/commons/6/61/Martin_Eberhard_%28cropped%29.jpg",
   "nw": null,
   "nwAsOf": null
  },
  "founderNote": "Co-founded Tesla in 2003 with Marc Tarpenning and was its first CEO. Elon Musk joined in 2004 as lead investor and chairman and is also recognized as a co-founder under a 2009 legal settlement. No Forbes/Bloomberg net worth published for Eberhard, so null.",
  "ceo": {
   "name": "Elon Musk",
   "photo": "https://upload.wikimedia.org/wikipedia/commons/6/69/Elon_Musk_-_54820081119_%283x4_cropped%2C_Rule_of_thirds%29.jpg",
   "nw": 890400000000,
   "nwAsOf": "2026-12-01",
   "since": "2008-10"
  }
 },
 "ASII": {
  "founder": {
   "name": "William Soeryadjaya",
   "photo": null,
   "nw": null,
   "nwAsOf": null
  },
  "founderNote": "William Soeryadjaya (Tjia Kian Liong) founded PT Astra International on 1957-02-20 with his brother Tjia Kian Tie. He died 2010-04-02, so net worth is null (deceased). No portrait of him exists on Wikimedia Commons (checked 2026-12-05), so photo is null.",
  "ceo": {
   "name": "Rudy",
   "photo": null,
   "nw": null,
   "nwAsOf": null,
   "since": "2026-04-23"
  }
 },
 "TLKM": {
  "founder": null,
  "founderNote": "No single founder — state-owned enterprise. Origins in the colonial telegraph service (first electromagnetic telegraph line, 1856); the operating company was corporatized as PT Telekomunikasi Indonesia (Persero) in 1991 from the state Perumtel.",
  "ceo": {
   "name": "Dian Siswarini",
   "photo": null,
   "nw": null,
   "nwAsOf": null,
   "since": "2025-05-27"
  }
 },
 "BMRI": {
  "founder": null,
  "founderNote": "No single founder — state-owned bank created on 1998-10-02 by merging four state banks (Bank Bumi Daya, Bank Dagang Negara, Bank Ekspor Impor Indonesia and Bapindo) during the Asian financial crisis restructuring.",
  "ceo": {
   "name": "Riduan",
   "photo": null,
   "nw": null,
   "nwAsOf": null,
   "since": "2025-08-04"
  }
 },
 "BBRI": {
  "founder": null,
  "founderNote": "No single founder (state-owned bank). Origins in 1895 in Purwokerto, where Raden Bei Aria Wirjaatmadja founded De Poerwokertosche Hulp en Spaarbank der Inlandsche Hoofden, the savings bank that became BRI; the modern PT Bank Rakyat Indonesia (Persero) Tbk is a state-owned enterprise.",
  "ceo": {
   "name": "Hery Gunardi",
   "photo": null,
   "nw": null,
   "nwAsOf": null,
   "since": "2025-03-24"
  }
 },
 "BBCA": {
  "founder": {
   "name": "Sudono Salim (Liem Sioe Liong)",
   "photo": null,
   "nw": null,
   "nwAsOf": null
  },
  "founderNote": "Founder credit verified: Wikipedia's BCA infobox lists 'Liem Sioe Liong' (Sudono Salim) as founder. The entity began in 1955 as NV Perseroan Dagang dan Industrie Semarang Knitting Factory; banking operations began 1957-02-21 (BCA official milestones). Salim died 2012-06-10, so net worth is null (deceased). His portrait exists only as a local id.wikipedia upload, not on Wikimedia Commons, so photo is null.",
  "ceo": {
   "name": "Gregory Hendra Lembong",
   "photo": "https://upload.wikimedia.org/wikipedia/commons/2/28/Gregory_Hendra_Lembong.jpg",
   "nw": null,
   "nwAsOf": null,
   "since": "2025"
  }
 },
 "BYAN": {
  "founder": {
   "name": "Low Tuck Kwong",
   "photo": null,
   "nw": 10200000000,
   "nwAsOf": "2026-11-30"
  },
  "founderNote": "Founded PT Bayan Resources Tbk on 2004-10-07 to consolidate his Indonesian coal interests. He was president director until November 2026 (see CEO + flags). No portrait of him exists on Wikimedia Commons (checked 2026-12-05), so photo is null.",
  "ceo": {
   "name": "Ary Bastari",
   "photo": null,
   "nw": null,
   "nwAsOf": null,
   "since": "2026-11"
  }
 }
};

function fmtNw(usd) {
  if (usd === null || usd === undefined) return null;
  if (usd >= 1e12) return "$" + (usd / 1e12).toFixed(2).replace(/0$/, "") + "T";
  var b = usd / 1e9;
  return "$" + (b >= 100 ? b.toFixed(1) : b >= 10 ? b.toFixed(1) : b.toFixed(2)).replace(/\.0$/, "") + "B";
}
var MONTHS_EN = ["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"];
var MONTHS_ID = ["Jan","Feb","Mar","Apr","Mei","Jun","Jul","Agu","Sep","Okt","Nov","Des"];
function fmtNwDate(iso, id) {
  if (!iso) return "";
  var p = iso.split("-");
  var m = (id ? MONTHS_ID : MONTHS_EN)[parseInt(p[1], 10) - 1];
  return m + " " + parseInt(p[2], 10) + ", " + p[0];
}
function fmtSince(since, id) {
  if (!since) return "";
  var p = since.split("-");
  if (p.length === 1) return p[0];
  var m = (id ? MONTHS_ID : MONTHS_EN)[parseInt(p[1], 10) - 1];
  return m + " " + p[0];
}
function personPhoto(p, roleLabel) {
  if (p.photo) {
    return '<div class="person-photo"><img src="' + p.photo + '" alt="' + esc(p.name) + '" loading="lazy" referrerpolicy="no-referrer"></div>';
  }
  var initials = p.name.replace(/[^A-Za-z .]/g, "").split(/\s+/).filter(Boolean).slice(0, 2).map(function (w) { return w[0]; }).join("");
  return '<div class="person-photo person-mono" aria-hidden="true"><span>' + esc(initials.toUpperCase()) + "</span></div>";
}
function personCard(p, roleLabel, metaLine, id) {
  var nw = "";
  if (p.nw !== null && p.nw !== undefined) {
    nw = '<div class="person-nw"><span class="lbl muted">' + (id ? "KEKAYAAN BERSIH" : "NET WORTH") + '</span>' +
      '<span class="person-nw-value">' + fmtNw(p.nw) + '</span>' +
      '<span class="person-nw-src">Forbes &middot; ' + fmtNwDate(p.nwAsOf, id) + "</span></div>";
  }
  return '<article class="person-card">' + personPhoto(p) +
    '<div class="person-body"><span class="lbl person-role">' + roleLabel + "</span>" +
    '<h3 class="person-name">' + esc(p.name) + "</h3>" +
    (metaLine ? '<p class="person-meta">' + metaLine + "</p>" : "") + nw + "</div></article>";
}
function peopleSection(st) {
  var P = PEOPLE[st.ticker];
  if (!P) return "";
  var id = isID(st);
  var cards = [];
  var samePerson = P.founder && P.ceo && P.founder.name === P.ceo.name;
  if (samePerson) {
    cards.push(personCard(P.ceo, id ? "PENDIRI & CEO" : "FOUNDER & CEO",
      esc(P.founderNote) + '<br><span class="muted">' + (id ? "CEO sejak " : "CEO since ") + fmtSince(P.ceo.since, id) + "</span>", id));
  } else {
    if (P.founder) {
      cards.push(personCard(P.founder, id ? "PENDIRI" : "FOUNDER", esc(P.founderNote), id));
    } else if (P.founderNote) {
      cards.push('<article class="person-card person-note"><div class="person-body"><span class="lbl person-role">' +
        (id ? "PENDIRI" : "FOUNDER") + '</span><p class="person-meta">' + esc(P.founderNote) + "</p></div></article>");
    }
    if (P.ceo) {
      cards.push(personCard(P.ceo, "CEO",
        '<span class="muted">' + (id ? "CEO sejak " : "CEO since ") + fmtSince(P.ceo.since, id) + "</span>", id));
    }
  }
  return '\n  <section class="people" aria-label="' + (id ? "Pendiri dan CEO" : "Founder and CEO") + '">' +
    '\n    <div class="statements-head"><span class="lbl muted">' + (id ? "PENDIRI & CEO" : "FOUNDER & CEO") + "</span>" +
    '<span class="lbl muted statements-period">PORTRAITS &middot; WIKIMEDIA COMMONS</span></div>' +
    '\n    <div class="people-grid' + (samePerson ? " people-single" : "") + '">' + cards.join("") + "</div>" +
    "\n  </section>";
}

function buildPage(st, rank, mkt, annual, quarterly) {
  const id = isID(st);
  const cur = id ? (annual.currency || "IDR") : "USD";
  const latestEnd = annual.periodEnds[annual.periodEnds.length - 1];

  const rowDerived = (r) => (Array.isArray(r) ? r[1] : r.derived) || [];
  const hasDerived = quarterly ? Object.values(quarterly.years).some((yr) =>
    ["income", "balance", "cashflow"].some((sec) =>
      yr[sec].some((r) => rowDerived(r).some(Boolean)))) : false;

  const yr0 = (mkt.performance.yearlyReturns || [])[0] || {};

  /* PE / PBV inputs: latest fiscal-year diluted EPS and total equity
     (millions of the reporting currency). Only meaningful when the
     reporting currency equals the listing currency — BYAN reports in
     USD but trades in IDR, so its ratios stay null (shown as —)
     rather than mixing currencies. Missing source values (e.g.
     BRK.B has no EDGAR EPS tag) likewise stay null. */
  const priceCur = id ? "IDR" : "USD";
  const lastIdx = annual.periodEnds.length - 1;
  const rowLast = (rows, key) => {
    const r = (rows || []).find((x) => x.key === key);
    return r && r.values && r.values[lastIdx] !== undefined ? r.values[lastIdx] : null;
  };
  const peEps = cur === priceCur ? rowLast(annual.income, "epsDiluted") : null;
  const peEquity = cur === priceCur ? rowLast(annual.balance, "totalEquity") : null;
  const peBaked = peEps !== null && peEps > 0 ? mkt.latestClose / peEps : null;
  const pbvBaked = peEquity !== null && peEquity > 0
    ? mkt.latestClose / ((peEquity * 1e6) / mkt.sharesOutstanding) : null;
  const fmtRatioBaked = (v) =>
    (v === null || !isFinite(v)) ? "—" : (Math.round(v * 100) / 100).toFixed(2) + "×";

  const pageData = {
    ticker: st.ticker,
    slug: slugOf(st),
    name: st.name,
    coverLogo: headerLogo(st),
    yahoo: yahooSymbol(st),
    color: st.brand,
    shares: mkt.sharesOutstanding,
    priceCur: id ? "IDR" : "USD",
    capCur: id ? "IDR" : "USD",
    weekly: mkt.weekly,
    performance: mkt.performance,
    baseClose2019: yr0.baseClose !== undefined ? yr0.baseClose : null,
    bakedClose: mkt.latestClose,
    bakedDate: mkt.latestDate,
    annual: annual,
    quarterly: quarterly,
    eps: peEps,
    equity: peEquity,
    currency: cur,
    hasDerived: hasDerived
  };
  const dataJson = JSON.stringify(pageData).replace(/<\//g, "<\\/");

  const credit = id ? "Source: IDX company filings" : "Source: SEC EDGAR (Form 10-K / 10-Q)";
  /* MSFT FY2016/17: quarters are as originally filed (pre-ASC 606)
     while the annual figures carry the later recast — disclosed on
     the page per the owner's decision (option A, 2026-12-03). */
  const basisNote = st.ticker === "MSFT"
    ? '\n    <span class="derived-note lbl muted">FY2016&ndash;FY2017 quarters are as originally filed (pre-ASC 606); the full-year figures are the recast amounts, so the four quarters do not sum to the fiscal year.</span>'
    : "";
  const byanNote = st.cur === "USD"
    ? '\n    <span class="stat-note lbl muted">Financial statements reported in US dollars (company\'s reporting currency); share price and market cap in IDR.</span>'
    : "";

  return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0, viewport-fit=cover">
<title>${esc(st.name)} (${esc(st.ticker)}) — Bound Ledger Stock Archive</title>
<meta name="description" content="Bound Ledger archive for ${esc(st.name)} (${esc(st.ticker)}): price and market-cap charts since 2020, performance, and full financial statements.">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
${FONTS_LINK}
<link rel="stylesheet" href="/stocks/stock.css">
</head>
<body>

<header class="page-top">
  <a class="box lbl" href="/">&#8592; BACK</a>
  <span class="lbl muted">STOCK ARCHIVE</span>
</header>

<main class="page-main">
  <section class="page-head">
    <div class="page-logo">${headerLogo(st)}</div>
    <div>
      <h1 class="page-name">${esc(st.name)}</h1>
      <p class="page-kicker lbl cobalt">${esc(st.ticker)} &middot; ${esc(st.exchange)} &middot; ${esc(st.sectorLabel)} &middot; RANK ${rank}</p>
    </div>
  </section>

  <p class="page-blurb">${esc(st.blurb)}</p>

  <section class="stats" aria-label="Key figures">
    <div class="stat"><span class="lbl muted">LATEST CLOSE</span><span class="stat-val" id="statClose">${fmtClose(st, mkt.latestClose)}</span><span class="stat-sub lbl muted" id="statCloseDate">${humanDate(mkt.latestDate)}</span></div>
    <div class="stat"><span class="lbl muted">MARKET CAP</span><span class="stat-val" id="statCap">${fmtMcap(st)}</span><span class="stat-sub lbl muted">PRICE &times; SHARES</span></div>
    <div class="stat"><span class="lbl muted">REVENUE</span><span class="stat-val">${fmtMoneyB(st, st.rev)}</span><span class="stat-sub lbl muted">LATEST FISCAL YEAR</span></div>
    <div class="stat"><span class="lbl muted">EARNINGS</span><span class="stat-val">${fmtMoneyB(st, st.ni)}</span><span class="stat-sub lbl muted">NET INCOME</span></div>
    <div class="stat stat-pe"><span class="lbl muted">PE RATIO</span><span class="stat-val" id="statPE">${fmtRatioBaked(peBaked)}</span><span class="stat-sub lbl muted">PRICE / DILUTED EPS</span></div>
    <div class="stat stat-pbv"><span class="lbl muted">PBV</span><span class="stat-val" id="statPBV">${fmtRatioBaked(pbvBaked)}</span><span class="stat-sub lbl muted">PRICE / BOOK VALUE</span></div>
  </section>${byanNote}

  <section class="chart-card" aria-label="Price and market cap chart">
    <div class="chart-head">
      <div><span class="lbl muted" id="chartLabel">LATEST CLOSE</span><span class="chart-value" id="chartValue">${fmtClose(st, mkt.latestClose)}</span><span class="live-tag lbl" id="liveTag" hidden>&#9679; LIVE</span></div>
      <div class="chart-toggle" role="group" aria-label="Chart metric">
        <button type="button" class="pill lbl is-active" data-chart="price">PRICE</button>
        <button type="button" class="pill lbl" data-chart="cap">MARKET CAP</button>
      </div>
    </div>
    <div class="chart-wrap" id="chartPrice"></div>
    <div class="chart-wrap" id="chartCap" hidden></div>
  </section>

  <section class="perf" aria-label="Performance">
    <div class="perf-head">
      <span class="lbl muted">PERFORMANCE</span>
      <span class="lbl muted">PRICE RETURN &middot; SPLIT-ADJUSTED</span>
    </div>
    <div class="perf-chips" id="perfChips"></div>
    <div class="perf-years-wrap sheet-scroll"><table class="perf-table" id="perfYears"></table></div>
  </section>

  <section class="page-statements" aria-label="Financial statements">
    <div class="statements-head">
      <span class="lbl muted">FINANCIAL STATEMENTS</span>
      <span class="lbl muted statements-period">${id ? "LAPORAN KEUANGAN" : "FORM 10-K"} &middot; FY ENDED ${humanDate(latestEnd)}</span>
    </div>
    <div class="period-control">
      <label class="lbl muted" for="periodSelect">PERIOD</label>
      <select class="period-select" id="periodSelect" aria-label="Statement period"></select>
    </div>
    <div class="period-marker" aria-live="polite"><span class="period-marker-logo">${headerLogo(st)}</span><span class="period-marker-label" id="periodMarker"></span></div>
    <div id="sheets"></div>
    <span class="derived-note lbl muted" id="derivedNote" hidden>&#8224; Derived from cumulative filings (full-year minus Q1&ndash;Q3); companies do not file a separate Q4 report.</span>${basisNote}
  </section>${peopleSection(st)}
</main>

<footer class="page-foot">
  <span class="lbl">&copy; BOUND LEDGER</span>
  <span class="lbl muted">${credit}</span>
</footer>

<div class="grain" aria-hidden="true"></div>

<script type="application/json" id="stock-data">${dataJson}</script>
<script src="/stocks/chart.js"></script>
</body>
</html>
`;
}

/* ---------- main ---------- */
mkdirSync(`${DIR}/stocks`, { recursive: true });
writeFileSync(`${DIR}/stocks/stock.css`, STOCK_CSS);
writeFileSync(`${DIR}/stocks/chart.js`, CHART_JS);

const jobs = [];
STOCKS_US.forEach((st, i) => jobs.push({
  st, rank: i + 1,
  mkt: marketUS[st.ticker],
  annual: annualUS[st.ticker],
  quarterly: quartUS[st.ticker]
}));
STOCKS_ID.forEach((st, i) => jobs.push({
  st, rank: i + 1,
  mkt: marketID[st.ticker],
  annual: annualID[st.ticker],
  quarterly: quartID[st.ticker]
}));

for (const job of jobs) {
  if (!job.mkt || !job.annual || !job.quarterly) {
    throw new Error("missing dataset for " + job.st.ticker);
  }
  const html = buildPage(job.st, job.rank, job.mkt, job.annual, job.quarterly);
  writeFileSync(`${DIR}/stocks/${slugOf(job.st)}.html`, html);
  console.log("gen-pages: stocks/" + slugOf(job.st) + ".html (" + html.length + " bytes)");
}
console.log("gen-pages: wrote stocks/stock.css + stocks/chart.js + " + jobs.length + " pages");
