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
const quartUS = readJson("financials-quarterly.json");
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
.chart-card { margin-top: 34px; }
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
.chart-wrap { margin-top: 14px; }
.chart-wrap svg { display: block; width: 100%; height: auto; }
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
.sheet-scroll { overflow-x: auto; -webkit-overflow-scrolling: touch; }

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
  display: flex;
  flex-direction: column;
  align-items: center;
  box-shadow: 30px 0 60px -30px rgba(20, 16, 10, .45);
  will-change: transform, opacity;
}
.book-cover-name {
  margin-top: 11vh;
  padding: 0 24px;
  font-family: "Newsreader", Georgia, serif;
  font-size: clamp(30px, 6vw, 54px);
  line-height: 1.05;
  letter-spacing: -.01em;
  text-align: center;
}
.book-cover-logo {
  flex: 1;
  display: flex;
  align-items: center;
  justify-content: center;
  padding-bottom: 8vh;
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
  .sheet-scroll {
    scrollbar-width: thin;
    -webkit-mask-image: linear-gradient(to right, #000 93%, transparent);
    mask-image: linear-gradient(to right, #000 93%, transparent);
  }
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
  function chartSVG(series, fmtTick, fmtLast) {
    var W = 1000, H = 360, PL = 68, PR = 16, PT = 22, PB = 32;
    var iw = W - PL - PR, ih = H - PT - PB;
    var min = Infinity, max = -Infinity, minI = 0, maxI = 0;
    series.forEach(function (p, i) {
      if (p[1] < min) { min = p[1]; minI = i; }
      if (p[1] > max) { max = p[1]; maxI = i; }
    });
    var pad = (max - min) * 0.06 || 1;
    var lo = min - pad, hi = max + pad;
    var X = function (i) { return PL + (iw * i) / (series.length - 1); };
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
    series.forEach(function (p, i) {
      var yr = p[0].slice(0, 4);
      if (yr !== lastYear) {
        lastYear = yr;
        out += '<text class="axis-label" x="' + f1(X(i)) + '" y="' + (H - 10) + '">' + yr + "</text>";
      }
    });
    var line = "";
    series.forEach(function (p, i) {
      line += (i === 0 ? "M" : "L") + f1(X(i)) + " " + f1(Y(p[1])) + " ";
    });
    var area = line + "L" + f1(X(series.length - 1)) + " " + f1(PT + ih) +
      " L" + f1(X(0)) + " " + f1(PT + ih) + " Z";
    out += '<path d="' + area + '" fill="' + D.color + '" opacity="0.12"/>';
    out += '<path d="' + line + '" fill="none" stroke="' + D.color + '" stroke-width="2" stroke-linejoin="round"/>';
    var mm = function (i, val, above) {
      var x = Math.min(Math.max(X(i), PL + 34), W - PR - 34);
      var yy = above ? Y(val) - 9 : Y(val) + 17;
      return '<text class="minmax-label" x="' + f1(x) + '" y="' + f1(yy) + '" text-anchor="middle">' + fmtTick(val) + "</text>";
    };
    out += mm(maxI, max, true);
    out += mm(minI, min, false);
    var lx = X(series.length - 1), ly = Y(series[series.length - 1][1]);
    out += '<circle cx="' + f1(lx) + '" cy="' + f1(ly) + '" r="4" fill="' + D.color + '"/>';
    out += '<text class="last-label" x="' + f1(lx - 10) + '" y="' + f1(ly + 4) + '" text-anchor="end">' +
      fmtLast(series[series.length - 1][1]) + "</text>";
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
  function renderCharts() {
    priceEl.innerHTML = chartSVG(state.weekly, fmtPriceTick, fmtClose);
    capEl.innerHTML = chartSVG(capSeries(), fmtCapTick, function () {
      return fmtCap(state.latestClose * D.shares);
    });
    renderHeadline();
  }
  function renderStats() {
    document.getElementById("statClose").textContent = fmtClose(state.latestClose);
    document.getElementById("statCloseDate").textContent = humanDate(state.latestDate);
    document.getElementById("statCap").textContent = fmtCap(state.latestClose * D.shares);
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
  function fmtCell(row, v, derived) {
    var t = row.key === "epsDiluted" ? fmtEps(v) : fmtInt(v);
    if (derived && v !== null && v !== undefined) t += "<sup>†</sup>";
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
    var anim = cover.animate([
      { transform: "rotateY(0deg)", opacity: "1" },
      { transform: "rotateY(-88deg)", opacity: "0.92", offset: 0.7 },
      { transform: "rotateY(-100deg)", opacity: "0" }
    ], { duration: 900, delay: 150, easing: "cubic-bezier(.76,0,.18,1)", fill: "both" });
    anim.onfinish = finish;
    window.setTimeout(finish, 1800);
  })();

  /* ---------------- initial render (baked) ---------------- */
  renderCharts();
  renderStats();
  renderPerformance();
  renderPeriod(defaultPeriod);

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

function buildPage(st, rank, mkt, annual, quarterly) {
  const id = isID(st);
  const cur = id ? (annual.currency || "IDR") : "USD";
  const latestEnd = annual.periodEnds[annual.periodEnds.length - 1];

  const hasDerived = quarterly ? Object.values(quarterly.years).some((yr) =>
    ["income", "balance", "cashflow"].some((sec) =>
      yr[sec].some((r) => (r.derived || []).some(Boolean)))) : false;

  const yr0 = (mkt.performance.yearlyReturns || [])[0] || {};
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
    currency: cur,
    hasDerived: hasDerived
  };
  const dataJson = JSON.stringify(pageData).replace(/<\//g, "<\\/");

  const chartNote = "WEEKLY CLOSES &middot; SINCE 2020 &middot; SOURCE: YAHOO FINANCE &middot; MARKET CAP = PRICE &times; LATEST REPORTED SHARES OUTSTANDING" +
    (id ? "" : " (EDGAR)");
  const credit = id ? "Source: IDX company filings" : "Source: SEC EDGAR (Form 10-K / 10-Q)";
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
  </section>${byanNote}

  <section class="chart-card" aria-label="Price and market cap chart">
    <div class="chart-head">
      <div><span class="lbl muted" id="chartLabel">LATEST CLOSE</span><span class="chart-value" id="chartValue">${fmtClose(st, mkt.latestClose)}</span></div>
      <div class="chart-toggle" role="group" aria-label="Chart metric">
        <button type="button" class="pill lbl is-active" data-chart="price">PRICE</button>
        <button type="button" class="pill lbl" data-chart="cap">MARKET CAP</button>
      </div>
    </div>
    <div class="chart-wrap" id="chartPrice"></div>
    <div class="chart-wrap" id="chartCap" hidden></div>
    <span class="chart-note lbl muted">${chartNote}<span class="live-tag" id="liveTag" hidden>&#9679; LIVE</span></span>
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
    <div id="sheets"></div>
    <span class="derived-note lbl muted" id="derivedNote" hidden>&#8224; Derived from cumulative filings (full-year minus Q1&ndash;Q3); companies do not file a separate Q4 report.</span>
  </section>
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
