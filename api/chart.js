/* ============================================================
   Bound Ledger — live chart data (Vercel serverless function)
   GET /api/chart?t=<SYMBOL>
   Returns weekly closes (last close per ISO week) back to
   2020-01-01 as JSON:
     { ticker, source, latestClose, latestDate, weekly }
   Upstream chain: Yahoo Finance chart API (query1, then
   query2) with a Stooq daily-CSV fallback — Yahoo rate-limits
   datacenter IPs (429), Stooq usually answers. Stock pages
   render instantly from baked data and refresh from this
   endpoint when it answers; on total failure the pages simply
   keep their baked series.
   ============================================================ */
"use strict";

/* Accepted inputs -> { yahoo symbol, stooq symbol, ticker }. */
var LOOKUP = {};
function reg(input, yahoo, stooq, ticker) {
  LOOKUP[input] = { yahoo: yahoo, stooq: stooq, ticker: ticker };
}
["AMZN", "WMT", "AAPL", "GOOGL", "MSFT", "NVDA", "META", "JPM", "TSLA"]
  .forEach(function (t) { reg(t, t, t.toLowerCase() + ".us", t); });
reg("BRK.B", "BRK-B", "brkb.us", "BRK.B");
reg("SPX", "^GSPC", "^spx", "SPX");
reg("BRK-B", "BRK-B", "brkb.us", "BRK.B");
["BBCA", "BMRI", "BBRI", "BYAN", "TLKM", "ASII"].forEach(function (t) {
  reg(t, t + ".JK", t.toLowerCase() + ".jk", t);
  reg(t + ".JK", t + ".JK", t.toLowerCase() + ".jk", t);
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

function fetchWithTimeout(url, ms) {
  var ctl = new AbortController();
  var timer = setTimeout(function () { ctl.abort(); }, ms);
  return fetch(url, {
    headers: { "User-Agent": UA, "Accept": "application/json, text/csv, */*" },
    signal: ctl.signal
  }).finally(function () { clearTimeout(timer); });
}

/* Aggregate [[isoDate, close], ...] daily rows to weekly. */
function toWeekly(rows) {
  var byWeek = new Map();
  rows.forEach(function (row) {
    var d = new Date(row[0] + "T00:00:00Z");
    byWeek.set(isoWeekKey(d), [row[0], Math.round(row[1] * 100) / 100]);
  });
  return Array.from(byWeek.values());
}

async function fromYahoo(host, entry, period1, period2) {
  var url = "https://" + host + ".finance.yahoo.com/v8/finance/chart/" +
    encodeURIComponent(entry.yahoo) +
    "?period1=" + period1 + "&period2=" + period2 + "&interval=1d";
  var r = await fetchWithTimeout(url, 7000);
  if (!r.ok) throw new Error("yahoo " + host + " status " + r.status);
  var json = await r.json();
  var result = json && json.chart && json.chart.result && json.chart.result[0];
  var quote = result && result.indicators && result.indicators.quote &&
    result.indicators.quote[0];
  var ts = result && result.timestamp;
  var closes = quote && quote.close;
  if (!ts || !closes) throw new Error("yahoo payload");
  var rows = [];
  for (var i = 0; i < ts.length; i++) {
    if (closes[i] === null || closes[i] === undefined) continue;
    rows.push([new Date(ts[i] * 1000).toISOString().slice(0, 10), closes[i]]);
  }
  if (rows.length < 50) throw new Error("yahoo thin data");
  return rows;
}

async function fromStooq(entry) {
  var url = "https://stooq.com/q/d/l/?s=" + encodeURIComponent(entry.stooq) + "&i=d";
  var r = await fetchWithTimeout(url, 7000);
  if (!r.ok) throw new Error("stooq status " + r.status);
  var text = await r.text();
  var lines = text.split(/\r?\n/);
  if (!lines.length || lines[0].indexOf("Date") !== 0) {
    throw new Error("stooq payload"); /* challenge / denial page */
  }
  var rows = [];
  for (var i = 1; i < lines.length; i++) {
    var parts = lines[i].split(",");
    if (parts.length < 5) continue;
    var close = parseFloat(parts[4]);
    if (!parts[0] || isNaN(close)) continue;
    if (parts[0] < "2020-01-01") continue;
    rows.push([parts[0], close]);
  }
  if (rows.length < 50) throw new Error("stooq thin data");
  return rows;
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

  var attempts = [
    { source: "yahoo", run: function () { return fromYahoo("query1", entry, period1, period2); } },
    { source: "yahoo", run: function () { return fromYahoo("query2", entry, period1, period2); } },
    { source: "stooq", run: function () { return fromStooq(entry); } }
  ];
  var errors = [];
  for (var a = 0; a < attempts.length; a++) {
    try {
      var rows = await attempts[a].run();
      var weekly = toWeekly(rows);
      if (!weekly.length) throw new Error("no weekly data");
      var last = weekly[weekly.length - 1];
      return send(res, 200, {
        ticker: entry.ticker,
        source: attempts[a].source,
        latestClose: last[1],
        latestDate: last[0],
        weekly: weekly
      }, "s-maxage=900, stale-while-revalidate=3600");
    } catch (e) {
      errors.push(attempts[a].source + ": " + (e && e.message ? e.message : "fail"));
    }
  }
  return send(res, 502, { error: "all upstreams failed", detail: errors.join(" · ") });
};
