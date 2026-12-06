#!/usr/bin/env node
/* ============================================================
   Bound Ledger — daily market-data refresh
   Refreshes ONLY the price-derived fields of the baked market
   datasets (market.json, market-id.json, market-id2.json) from
   Yahoo Finance v8 chart data, reproducing the datasets'
   original construction exactly:

     - daily split-adjusted closes from 2019-12-01 (browser UA,
       query1 with query2 fallback; null closes skipped, so a
       freshest bar whose close is still null leaves the
       previous close standing)
     - weekly          = last close per ISO week, from the
                         first week of 2020, rounded to 2dp
     - marketCapWeekly = round(RAW weekly close x shares)
     - marketCap       = round(RAW latest close x shares)
     - min/max (5Y)    = extremes over daily closes, 2020->now
     - yearlyReturns   = last daily close of each calendar year
                         (2020 based on the last 2019 close),
                         returnPct from the raw closes
     - periodReturns   = from the weekly series (nearest point
                         to 1/3/5 years back; full = last/first)
     - cagrFull        = over the actual span (365.25-day years)
     - changePct5Y     = periodReturns.full (full 2020->now
                         window; the field name is historical)

   sharesOutstanding / sharesAsOf / sharesSource and _meta are
   PRESERVED (only _meta.generatedAt is bumped, and only when a
   file's data actually changed). A ticker whose fetch fails or
   whose rebuilt series would move backwards keeps its stored
   record and logs a warning. Exit 0 when at least one ticker
   refreshed; exit 1 only when every ticker failed.

   Yahoo rate-limits datacenter IPs (GitHub Actions runners hit
   429s): each host is retried up to 3 times with 20s/40s
   backoff on 429 / 5xx / network errors, and tickers are
   fetched 1.5s apart. The Dec 4 scheduled run failed in ~14s
   with exit 1 — every ticker failing that fast means immediate
   HTTP rejections, not timeouts — so retries are the fix most
   likely to turn the next scheduled run green. Stooq was
   checked as a fallback on 2026-12-05 and is NOT usable: it
   returns a JS proof-of-work challenge page instead of CSV.

   2026-12-06 UPDATE: the retry patch was tested by scheduled run
   #3 (2026-12-05) and STILL failed — but that run took ~33 min,
   i.e. every ticker burned its full retry budget on both hosts,
   which means sustained 429 rejections, not a transient blip.
   The missing piece is almost certainly the cookie + crumb
   handshake: this script has been hitting the v8 chart endpoint
   with a bare browser UA and no session cookie, while Yahoo now
   gates chart data behind it. The same handshake already works
   from datacenter IPs in this portfolio — IDX Stock Terminal's
   lib/market-data/global.ts does fc.yahoo.com -> getcrumb and its
   /global board fetches Yahoo live from Vercel. So this script
   now performs that handshake once per run (20-min reuse) and
   sends Cookie + crumb with every chart request; a 401 forces
   one session refresh and a retry. If the handshake itself
   fails, the script falls back to exactly the old bare requests,
   so this patch cannot make a working setup worse.

   Run: node scripts/refresh-market.mjs
   (Followed in CI by: node gen-data.mjs && node gen-pages.mjs)
   ============================================================ */
import { readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const UA =
  "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) " +
  "AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0 Safari/537.36";
const PERIOD1 = Math.floor(Date.UTC(2019, 11, 1) / 1000); // 2019-12-01
const MIN_DAILY_ROWS = 500;

const FILES = [
  { name: "market.json", jk: false },
  { name: "market-id.json", jk: true },
  { name: "market-id2.json", jk: true },
];

const r2 = (v) => Math.round(v * 100) / 100;

const yahooSymbol = (ticker, jk) =>
  ticker === "BRK.B" ? "BRK-B" : jk ? `${ticker}.JK` : ticker;

/* ISO-8601 week key (week-year * 100 + week) for a UTC date. */
function isoWeekKey(d) {
  const date = new Date(
    Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate())
  );
  const dayNum = (date.getUTCDay() + 6) % 7; // Mon = 0
  date.setUTCDate(date.getUTCDate() - dayNum + 3); // this week's Thursday
  const firstThu = new Date(Date.UTC(date.getUTCFullYear(), 0, 4));
  const fDay = (firstThu.getUTCDay() + 6) % 7;
  firstThu.setUTCDate(firstThu.getUTCDate() - fDay + 3); // first Thursday
  const week = 1 + Math.round((date - firstThu) / (7 * 24 * 3600 * 1000));
  return date.getUTCFullYear() * 100 + week;
}

async function fetchWithTimeout(url, ms, extraHeaders = {}) {
  const ctl = new AbortController();
  const timer = setTimeout(() => ctl.abort(), ms);
  try {
    return await fetch(url, {
      headers: { "User-Agent": UA, Accept: "application/json, */*", ...extraHeaders },
      signal: ctl.signal,
    });
  } finally {
    clearTimeout(timer);
  }
}

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

/* ------------------------- crumb handshake ------------------------
   Same pattern as IDX Stock Terminal lib/market-data/global.ts:
   fc.yahoo.com sets the session cookies the API demands, then
   /v1/test/getcrumb exchanges them for a crumb. Cached 20 min
   (crumbs live far longer). Returns null on any failure — the
   caller then falls back to the old bare requests. */
const CRUMB_TTL_MS = 20 * 60_000;
let crumbSession = null;

async function fetchCrumbSession() {
  try {
    const seed = await fetch("https://fc.yahoo.com", {
      headers: { "User-Agent": UA },
      redirect: "manual",
      signal: AbortSignal.timeout(6000),
    });
    const cookies = (seed.headers.getSetCookie?.() ?? [])
      .map((h) => h.split(";")[0])
      .filter(Boolean);
    if (!cookies.length) return null;
    const cookie = cookies.join("; ");
    const crumbResponse = await fetch(
      "https://query1.finance.yahoo.com/v1/test/getcrumb",
      {
        headers: { "User-Agent": UA, Cookie: cookie },
        signal: AbortSignal.timeout(6000),
      }
    );
    if (!crumbResponse.ok) return null;
    const crumb = (await crumbResponse.text()).trim();
    if (!crumb || crumb.length > 64 || /[<>{}\s]/.test(crumb)) return null;
    return { cookie, crumb, at: Date.now() };
  } catch (e) {
    console.warn(`yahoo crumb handshake failed (${e.message}) — continuing without crumb`);
    return null;
  }
}

async function getCrumbSession(force = false) {
  if (!force && crumbSession && Date.now() - crumbSession.at < CRUMB_TTL_MS)
    return crumbSession;
  crumbSession = await fetchCrumbSession();
  return crumbSession;
}

/* Daily [isoDate, rawClose] rows from 2019-12-01; null closes skipped.
   Retries each host up to 3 times on 429 / 5xx / network errors only;
   other 4xx responses fail that host immediately. */
async function fetchDaily(symbol) {
  const period2 = Math.floor(Date.now() / 1000);
  let lastErr = null;
  for (const host of ["query1", "query2"]) {
    let crumbRefreshed = false;
    for (let attempt = 1; attempt <= 3; attempt++) {
      let session = null;
      try {
        session = await getCrumbSession();
        const url =
          `https://${host}.finance.yahoo.com/v8/finance/chart/` +
          `${encodeURIComponent(symbol)}?period1=${PERIOD1}` +
          `&period2=${period2}&interval=1d` +
          (session ? `&crumb=${encodeURIComponent(session.crumb)}` : "");
        const r = await fetchWithTimeout(
          url,
          15000,
          session ? { Cookie: session.cookie } : {}
        );
        if (!r.ok) throw new Error(`yahoo ${host} status ${r.status}`);
        const json = await r.json();
        const result =
          json && json.chart && json.chart.result && json.chart.result[0];
        const quote =
          result &&
          result.indicators &&
          result.indicators.quote &&
          result.indicators.quote[0];
        const ts = result && result.timestamp;
        const closes = quote && quote.close;
        if (!ts || !closes) throw new Error(`yahoo ${host} payload`);
        const rows = [];
        for (let i = 0; i < ts.length; i++) {
          if (closes[i] === null || closes[i] === undefined) continue;
          rows.push([
            new Date(ts[i] * 1000).toISOString().slice(0, 10),
            closes[i],
          ]);
        }
        if (rows.length < MIN_DAILY_ROWS)
          throw new Error(`yahoo ${host} thin data (${rows.length} rows)`);
        rows.sort((a, b) => (a[0] < b[0] ? -1 : a[0] > b[0] ? 1 : 0));
        return rows;
      } catch (e) {
        lastErr = e;
        const m = /status (\d+)/.exec(e.message);
        const status = m ? Number(m[1]) : 0;
        // A 401 with a session means the crumb went stale: refresh the
        // session once per host and retry instead of failing the host.
        if (status === 401 && session && !crumbRefreshed) {
          crumbRefreshed = true;
          console.warn(`${symbol}: yahoo ${host} 401 — refreshing crumb session and retrying`);
          await getCrumbSession(true);
          continue;
        }
        const retryable =
          status === 429 || status >= 500 || status === 0;
        if (!retryable || attempt === 3) break;
        console.warn(
          `${symbol}: yahoo ${host} attempt ${attempt} failed (${e.message}) — retrying in ${attempt * 20}s`
        );
        await sleep(attempt * 20000);
      }
    }
  }
  throw lastErr || new Error("yahoo fetch failed");
}

/* Period returns + CAGR from the (rounded) weekly series — the same
   computation the stock pages apply client-side (stocks/chart.js). */
function computePeriods(weekly) {
  const first = weekly[0];
  const last = weekly[weekly.length - 1];
  function nearest(back) {
    const target = new Date(last[0] + "T00:00:00Z");
    target.setUTCFullYear(target.getUTCFullYear() - back);
    let best = null;
    let bd = Infinity;
    for (const p of weekly) {
      const dd = Math.abs(new Date(p[0] + "T00:00:00Z") - target);
      if (dd < bd) {
        bd = dd;
        best = p;
      }
    }
    return r2((last[1] / best[1] - 1) * 100);
  }
  const full = (last[1] / first[1] - 1) * 100;
  const spanYears =
    (new Date(last[0] + "T00:00:00Z") - new Date(first[0] + "T00:00:00Z")) /
    (365.25 * 24 * 3600 * 1000);
  return {
    periodReturns: {
      y1: nearest(1),
      y3: nearest(3),
      y5: nearest(5),
      full: r2(full),
    },
    cagrFull: r2((Math.pow(last[1] / first[1], 1 / spanYears) - 1) * 100),
  };
}

/* Rebuild one ticker record from daily rows, preserving the
   stored share-count fields. Throws if the rebuild would move
   the series backwards (stale/partial upstream data). */
function buildRecord(rows, old) {
  const shares = old.sharesOutstanding;

  const byWeek = new Map();
  for (const [d, c] of rows) {
    byWeek.set(isoWeekKey(new Date(d + "T00:00:00Z")), [d, c]);
  }
  const weeklyRaw = [...byWeek.values()].filter(([d]) => d >= "2020-01-01");
  const weekly = weeklyRaw.map(([d, c]) => [d, r2(c)]);
  const marketCapWeekly = weeklyRaw.map(([d, c]) => [
    d,
    Math.round(c * shares),
  ]);

  const [latestDate, latestRaw] = rows[rows.length - 1];
  if (latestDate < old.latestDate)
    throw new Error(
      `stale data: latest ${latestDate} < stored ${old.latestDate}`
    );
  if (weekly.length < old.weekly.length)
    throw new Error(
      `shrinking series: ${weekly.length} < ${old.weekly.length} weeks`
    );

  let min = null;
  let max = null;
  const yearEndRaw = {};
  for (const [d, c] of rows) {
    yearEndRaw[d.slice(0, 4)] = c;
    if (d < "2020-01-01") continue;
    if (!min || c < min.close) min = { date: d, close: c };
    if (!max || c > max.close) max = { date: d, close: c };
  }

  const years = Object.keys(yearEndRaw)
    .filter((y) => y >= "2020")
    .sort();
  const yearlyReturns = years.map((y, i) => {
    const prev = yearEndRaw[String(Number(y) - 1)];
    const entry = {
      year: Number(y),
      close: r2(yearEndRaw[y]),
      returnPct: r2((yearEndRaw[y] / prev - 1) * 100),
    };
    if (i === 0) {
      entry.baseClose = r2(prev);
      entry.baseYear = Number(y) - 1;
    }
    if (i === years.length - 1) entry.ytd = true;
    return entry;
  });

  const { periodReturns, cagrFull } = computePeriods(weekly);

  return {
    latestClose: r2(latestRaw),
    latestDate,
    sharesOutstanding: old.sharesOutstanding,
    sharesAsOf: old.sharesAsOf,
    sharesSource: old.sharesSource,
    marketCap: Math.round(latestRaw * shares),
    changePct5Y: periodReturns.full,
    min5Y: { date: min.date, close: r2(min.close) },
    max5Y: { date: max.date, close: r2(max.close) },
    weekly,
    marketCapWeekly,
    performance: { yearlyReturns, periodReturns, cagrFull },
  };
}

let refreshed = 0;
let failed = 0;

for (const { name, jk } of FILES) {
  const path = join(ROOT, name);
  let data;
  try {
    data = JSON.parse(readFileSync(path, "utf8"));
  } catch (e) {
    console.error(`${name}: cannot read/parse (${e.message}) — skipped`);
    failed++;
    continue;
  }

  let fileChanged = false;
  for (const ticker of Object.keys(data)) {
    if (ticker === "_meta") continue;
    const old = data[ticker];
    try {
      const rows = await fetchDaily(yahooSymbol(ticker, jk));
      const next = buildRecord(rows, old);
      refreshed++;
      if (JSON.stringify(next) !== JSON.stringify(old)) {
        data[ticker] = next;
        fileChanged = true;
        console.log(
          `${ticker}: updated — latest ${next.latestDate} @ ${next.latestClose}` +
            ` (was ${old.latestDate} @ ${old.latestClose}), ${next.weekly.length} weekly points`
        );
      } else {
        console.log(`${ticker}: unchanged — latest ${old.latestDate} @ ${old.latestClose}`);
      }
    } catch (e) {
      failed++;
      console.warn(`${ticker}: KEPT stored data (${e.message})`);
    }
    await sleep(1500); // stagger tickers so Yahoo sees a trickle, not a burst
  }

  if (fileChanged) {
    if (data._meta)
      data._meta.generatedAt = new Date().toISOString().slice(0, 10);
    writeFileSync(path, JSON.stringify(data, null, 1));
    console.log(`${name}: written (generatedAt bumped)`);
  } else {
    console.log(`${name}: no changes — file untouched`);
  }
}

console.log(`refresh-market: ${refreshed} refreshed, ${failed} kept/failed`);
if (refreshed === 0) {
  console.error("refresh-market: every ticker failed — exiting 1");
  process.exit(1);
}
