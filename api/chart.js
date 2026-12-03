/* ============================================================
   Bound Ledger — live chart data (Vercel serverless function)
   GET /api/chart?t=<SYMBOL>
   Fetches daily closes from the Yahoo Finance chart API back
   to 2020-01-01, aggregates them to weekly closes (last close
   per ISO week) and returns JSON:
     { ticker, latestClose, latestDate, weekly: [[iso, close]] }
   Stock pages render instantly from baked data and refresh
   from this endpoint when it answers; on any failure here the
   pages simply keep their baked series.
   ============================================================ */
"use strict";

/* Accepted inputs -> { yahoo symbol, canonical ticker }.
   Plain tickers and Yahoo symbols are both accepted. */
var LOOKUP = {};
function reg(input, yahoo, ticker) { LOOKUP[input] = { yahoo: yahoo, ticker: ticker }; }
["AMZN", "WMT", "AAPL", "GOOGL", "MSFT", "NVDA", "META", "JPM", "TSLA"]
  .forEach(function (t) { reg(t, t, t); });
reg("BRK.B", "BRK-B", "BRK.B");
reg("BRK-B", "BRK-B", "BRK.B");
["BBCA", "BMRI", "BBRI", "BYAN", "TLKM", "ASII"].forEach(function (t) {
  reg(t, t + ".JK", t);
  reg(t + ".JK", t + ".JK", t);
});

var UA = "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) " +
  "AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0 Safari/537.36";

/* ISO-8601 week key (week-year * 100 + week) for a UTC date. */
function isoWeekKey(d) {
  var date = new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate()));
  var dayNum = (date.getUTCDay() + 6) % 7;              /* Mon = 0 */
  date.setUTCDate(date.getUTCDate() - dayNum + 3);      /* this week's Thursday */
  var firstThu = new Date(Date.UTC(date.getUTCFullYear(), 0, 4));
  var fDay = (firstThu.getUTCDay() + 6) % 7;
  firstThu.setUTCDate(firstThu.getUTCDate() - fDay + 3); /* first Thursday */
  var week = 1 + Math.round((date - firstThu) / (7 * 24 * 3600 * 1000));
  return date.getUTCFullYear() * 100 + week;
}

function send(res, code, obj, cache) {
  res.statusCode = code;
  res.setHeader("Content-Type", "application/json; charset=utf-8");
  if (cache) res.setHeader("Cache-Control", cache);
  res.end(JSON.stringify(obj));
}

module.exports = async function handler(req, res) {
  var t = "";
  try {
    t = new URL(req.url, "http://localhost").searchParams.get("t") || "";
  } catch (e) { /* fall through to 400 */ }
  var entry = LOOKUP[String(t).toUpperCase()];
  if (!entry) return send(res, 400, { error: "unknown ticker" });

  var period1 = Math.floor(Date.UTC(2020, 0, 1) / 1000);
  var period2 = Math.floor(Date.now() / 1000);
  var url = "https://query1.finance.yahoo.com/v8/finance/chart/" +
    encodeURIComponent(entry.yahoo) +
    "?period1=" + period1 + "&period2=" + period2 + "&interval=1d";

  var json;
  try {
    var r = await fetch(url, {
      headers: { "User-Agent": UA, "Accept": "application/json" }
    });
    if (!r.ok) return send(res, 502, { error: "upstream status " + r.status });
    json = await r.json();
  } catch (e) {
    return send(res, 502, { error: "upstream fetch failed" });
  }

  var result = json && json.chart && json.chart.result && json.chart.result[0];
  var quote = result && result.indicators && result.indicators.quote &&
    result.indicators.quote[0];
  var ts = result && result.timestamp;
  var closes = quote && quote.close;
  if (!ts || !closes) return send(res, 502, { error: "unexpected upstream payload" });

  var byWeek = new Map();
  for (var i = 0; i < ts.length; i++) {
    var c = closes[i];
    if (c === null || c === undefined) continue;
    var d = new Date(ts[i] * 1000);
    var iso = d.toISOString().slice(0, 10);
    byWeek.set(isoWeekKey(d), [iso, Math.round(c * 100) / 100]);
  }
  var weekly = Array.from(byWeek.values());
  if (!weekly.length) return send(res, 502, { error: "no data" });

  var last = weekly[weekly.length - 1];
  return send(res, 200, {
    ticker: entry.ticker,
    latestClose: last[1],
    latestDate: last[0],
    weekly: weekly
  }, "s-maxage=900, stale-while-revalidate=3600");
};
