/* ============================================================
   Bound Ledger — Top 10 U.S. Stocks
   A continuous requestAnimationFrame physics loop drives a row
   of 30 "filing" tapes (10 stocks × 3 loops). Each tape is a 3D
   box whose spine face morphs into its cover face as it nears
   the centre.
   ============================================================ */
(function () {
  "use strict";

  var motionMq = window.matchMedia("(prefers-reduced-motion: reduce)");
  var reduced = motionMq.matches;
  if (typeof motionMq.addEventListener === "function") {
    motionMq.addEventListener("change", function (e) { reduced = e.matches; });
  }

  /* ---------------- official brand logos (Simple Icons) ----------------
     Inline SVG paths, viewBox 0 0 24 24. Microsoft is drawn as
     its four squares; Berkshire Hathaway as a serif monogram,
     matching its real wordmark. */

  var LOGOS = {
    amazon: "M.045 18.02c.072-.116.187-.124.348-.022 3.636 2.11 7.594 3.166 11.87 3.166 2.852 0 5.668-.533 8.447-1.595l.315-.14c.138-.06.234-.1.293-.13.226-.088.39-.046.525.13.12.174.09.336-.12.48-.256.19-.6.41-1.006.654-1.244.743-2.64 1.316-4.185 1.726a17.617 17.617 0 01-10.951-.577 17.88 17.88 0 01-5.43-3.35c-.1-.074-.151-.15-.151-.22 0-.047.021-.09.051-.13zm6.565-6.218c0-1.005.247-1.863.743-2.577.495-.71 1.17-1.25 2.04-1.615.796-.335 1.756-.575 2.912-.72.39-.046 1.033-.103 1.92-.174v-.37c0-.93-.105-1.558-.3-1.875-.302-.43-.78-.65-1.44-.65h-.182c-.48.046-.896.196-1.246.46-.35.27-.575.63-.675 1.096-.06.3-.206.465-.435.51l-2.52-.315c-.248-.06-.372-.18-.372-.39 0-.046.007-.09.022-.15.247-1.29.855-2.25 1.82-2.88.976-.616 2.1-.975 3.39-1.05h.54c1.65 0 2.957.434 3.888 1.29.135.15.27.3.405.48.12.165.224.314.283.45.075.134.15.33.195.57.06.254.105.42.135.51.03.104.062.3.076.615.01.313.02.493.02.553v5.28c0 .376.06.72.165 1.036.105.313.21.54.315.674l.51.674c.09.136.136.256.136.36 0 .12-.06.226-.18.314-1.2 1.05-1.86 1.62-1.963 1.71-.165.135-.375.15-.63.045a6.062 6.062 0 01-.526-.496l-.31-.347a9.391 9.391 0 01-.317-.42l-.3-.435c-.81.886-1.603 1.44-2.4 1.665-.494.15-1.093.227-1.83.227-1.11 0-2.04-.343-2.76-1.034-.72-.69-1.08-1.665-1.08-2.94l-.05-.076zm3.753-.438c0 .566.14 1.02.425 1.364.285.34.675.512 1.155.512.045 0 .106-.007.195-.02.09-.016.134-.023.166-.023.614-.16 1.08-.553 1.424-1.178.165-.28.285-.58.36-.91.09-.32.12-.59.135-.8.015-.195.015-.54.015-1.005v-.54c-.84 0-1.484.06-1.92.18-1.275.36-1.92 1.17-1.92 2.43l-.035-.02zm9.162 7.027c.03-.06.075-.11.132-.17.362-.243.714-.41 1.05-.5a8.094 8.094 0 011.612-.24c.14-.012.28 0 .41.03.65.06 1.05.168 1.172.33.063.09.099.228.099.39v.15c0 .51-.149 1.11-.424 1.8-.278.69-.664 1.248-1.156 1.68-.073.06-.14.09-.197.09-.03 0-.06 0-.09-.012-.09-.044-.107-.12-.064-.24.54-1.26.806-2.143.806-2.64 0-.15-.03-.27-.087-.344-.145-.166-.55-.257-1.224-.257-.243 0-.533.016-.87.046-.363.045-.7.09-1 .135-.09 0-.148-.014-.18-.044-.03-.03-.036-.047-.02-.077 0-.017.006-.03.02-.063v-.06z",
    walmart: "M21.41818 9.10219c-.22048 0-.39583.12308-.39583.27297l.13393 1.51627c.01478.09132.12669.16185.26197.16185.13555-.00017.24705-.07065.26214-.16185l.13424-1.51627c0-.1499-.17555-.27297-.39645-.27297zM-.00002 10.3184s.59713 2.44699.69242 2.84417c.11123.46362.3117.63419.88954.51913l.37291-1.51718c.0945-.37683.1579-.64553.21866-1.02883h.01065c.04269.3871.10354.65314.18131 1.03017 0 0 .15176.68869.22949 1.05042.07795.36163.29482.5895.86083.46542l.88851-3.3633h-.71735l-.30339 1.45411c-.08155.42325-.15544.75396-.21251 1.14117h-.01022c-.05189-.38347-.11777-.70096-.20072-1.11331l-.31586-1.48197h-.7474l-.3378 1.44462c-.09569.43899-.18528.79337-.2422 1.16745h-.01023c-.05832-.35224-.13599-.7977-.22006-1.22261 0 0-.20074-1.03328-.27115-1.38946zm6.83845 0v3.3633h.68299v-3.3633zm9.6188 0v2.48118c0 .34202.0644.5817.20213.72811.12033.12806.31854.21094.55604.21094.20193 0 .40062-.0383.49426-.07317l-.0088-.53367c-.06968.01711-.1498.03078-.25942.03078-.23265 0-.31068-.149-.31068-.45611v-.94921h.59479v-.64351h-.59481v-.79533zm2.77885 0c-.11446.0027-.24452.08936-.32723.23277-.11062.19096-.09105.40434.03838.47923l1.3799.64254c.0862.03205.20323-.02912.27103-.14597.06814-.11745.0629-.2496-.0088-.3082l-1.24635-.8741c-.03237-.01874-.06877-.02717-.10693-.02627zm4.36427 0c-.03815-.0009-.0745.0075-.1068.02628l-1.2464.8741c-.07112.05846-.07653.1901-.0092.30734.00006.00013.00015.00023.00025.00036.00009.00016.00015.00033.00024.00049.06804.11686.18472.17803.27091.14598l1.38004-.64254c.12997-.0749.14861-.28827.03874-.47923-.08309-.1434-.21333-.23006-.32777-.23277zM5.312 11.0981c-.42444 0-.76136.11916-.94501.22529l.13442.46019c.16808-.10595.43566-.19366.68907-.19366.41954-.0011.48817.23728.48817.39012v.03613c-.9142-.0014-1.49164.31493-1.49164.9598 0 .3937.29399.76266.80512.76266.31466 0 .57778-.12554.73548-.32662h.01545s.10445.4367.67982.26969c-.03022-.18174-.04002-.37546-.04002-.60884v-.89849c0-.57263-.24452-1.07627-1.07086-1.07627zm4.08552 0c-.42739 0-.61944.2166-.7359.40034h-.01016v-.34335h-.65173v2.5266h.68658V12.2c0-.06945.00799-.1429.03223-.2068.05689-.1492.19565-.3237.41725-.3237.27704 0 .40667.2342.40667.57222v1.44h.68585v-1.4996c0-.06636.0091-.14622.02859-.20486.05639-.16969.20602-.30776.41201-.30776.28086 0 .41567.23012.41567.62788v1.38434h.68633v-1.48805c0-.78478-.39845-1.09555-.8483-1.09555-.19922 0-.35646.04996-.49863.13722-.1195.07334-.22655.17753-.32006.3147h-.0101c-.10853-.27228-.36375-.45192-.6963-.45192zm3.7702 0c-.42435 0-.76113.11916-.94495.22529l.13454.46019c.16792-.10595.43572-.19366.689-.19366.41926-.0011.48806.23728.48806.39012v.03613c-.91407-.0014-1.49164.31494-1.49164.9598 0 .3937.29418.76266.8056.76266.31441 0 .57759-.12554.735-.32662h.01557s.10437.4367.67982.26969c-.03027-.18174-.03996-.37546-.03996-.60884v-.89849c0-.57263-.24458-1.07627-1.07104-1.07627zm2.85129 0c-.26292 0-.56205.1697-.68761.53354h-.0191v-.47655h-.6181v2.5266h.70453V12.388c0-.06985.0042-.1307.01527-.1865.0521-.27102.25945-.44425.55696-.44425.08167 0 .1401.0088.20333.018v-.66151c-.05302-.0107-.0893-.01563-.15528-.01563zm4.35946 1.22067c-.01785-.00025-.03513.0026-.05134.0087l-1.3799.6418c-.12943.07519-.149.28868-.03838.47984.11028.1906.30469.28118.43415.20644l1.24634-.87349c.0717-.05929.07696-.19127.0088-.30862l.0006.00025c-.05507-.09558-.14292-.15388-.22027-.15492zm2.07955 0c-.07727.001-.1649.05934-.22012.15491l.00049-.00025c-.06781.11735-.06254.24934.0088.30862l1.2464.87349c.12921.07474.3238-.01584.43458-.20644.10986-.19116.09122-.40466-.03875-.47983l-1.38012-.64181c-.0162-.0061-.03344-.0089-.05128-.0087zm-16.75741.14518v.31519c0 .0466-.00406.09467-.01697.13673-.05286.17506-.23415.32303-.46086.32303-.18901 0-.33916-.1073-.33916-.33422 0-.34707.38204-.443.81699-.44073zm7.85577 0v.31519c0 .0466-.0041.09467-.0169.13673-.05287.17506-.23421.32303-.46093.32303-.18905 0-.3392-.1073-.3392-.33422 0-.34707.38209-.443.81703-.44073zm7.86138.48324c-.13506.00016-.24672.07024-.26148.16137l-.13393 1.5162c0 .15015.17535.27304.39583.27304.2209 0 .39645-.12289.39645-.27303l-.13424-1.51621c-.01509-.09113-.12659-.1612-.26214-.16137z",
    apple: "M12.152 6.896c-.948 0-2.415-1.078-3.96-1.04-2.04.027-3.91 1.183-4.961 3.014-2.117 3.675-.546 9.103 1.519 12.09 1.013 1.454 2.208 3.09 3.792 3.039 1.52-.065 2.09-.987 3.935-.987 1.831 0 2.35.987 3.96.948 1.637-.026 2.676-1.48 3.676-2.948 1.156-1.688 1.636-3.325 1.662-3.415-.039-.013-3.182-1.221-3.22-4.857-.026-3.04 2.48-4.494 2.597-4.559-1.429-2.09-3.623-2.324-4.39-2.376-2-.156-3.675 1.09-4.61 1.09zM15.53 3.83c.843-1.012 1.4-2.427 1.245-3.83-1.207.052-2.662.805-3.532 1.818-.78.896-1.454 2.338-1.273 3.714 1.338.104 2.715-.688 3.559-1.701",
    google: "M12.48 10.92v3.28h7.84c-.24 1.84-.853 3.187-1.787 4.133-1.147 1.147-2.933 2.4-6.053 2.4-4.827 0-8.6-3.893-8.6-8.72s3.773-8.72 8.6-8.72c2.6 0 4.507 1.027 5.907 2.347l2.307-2.307C18.747 1.44 16.133 0 12.48 0 5.867 0 .307 5.387.307 12s5.56 12 12.173 12c3.573 0 6.267-1.173 8.373-3.36 2.16-2.16 2.84-5.213 2.84-7.667 0-.76-.053-1.467-.173-2.053H12.48z",
    nvidia: "M8.948 8.798v-1.43a6.7 6.7 0 0 1 .424-.018c3.922-.124 6.493 3.374 6.493 3.374s-2.774 3.851-5.75 3.851c-.398 0-.787-.062-1.158-.185v-4.346c1.528.185 1.837.857 2.747 2.385l2.04-1.714s-1.492-1.952-4-1.952a6.016 6.016 0 0 0-.796.035m0-4.735v2.138l.424-.027c5.45-.185 9.01 4.47 9.01 4.47s-4.08 4.964-8.33 4.964c-.37 0-.733-.035-1.095-.097v1.325c.3.035.61.062.91.062 3.957 0 6.82-2.023 9.593-4.408.459.371 2.34 1.263 2.73 1.652-2.633 2.208-8.772 3.984-12.253 3.984-.335 0-.653-.018-.971-.053v1.864H24V4.063zm0 10.326v1.131c-3.657-.654-4.673-4.46-4.673-4.46s1.758-1.944 4.673-2.262v1.237H8.94c-1.528-.186-2.73 1.245-2.73 1.245s.68 2.412 2.739 3.11M2.456 10.9s2.164-3.197 6.5-3.533V6.201C4.153 6.59 0 10.653 0 10.653s2.35 6.802 8.948 7.42v-1.237c-4.84-.6-6.492-5.936-6.492-5.936z",
    meta: "M6.915 4.03c-1.968 0-3.683 1.28-4.871 3.113C.704 9.208 0 11.883 0 14.449c0 .706.07 1.369.21 1.973a6.624 6.624 0 0 0 .265.86 5.297 5.297 0 0 0 .371.761c.696 1.159 1.818 1.927 3.593 1.927 1.497 0 2.633-.671 3.965-2.444.76-1.012 1.144-1.626 2.663-4.32l.756-1.339.186-.325c.061.1.121.196.183.3l2.152 3.595c.724 1.21 1.665 2.556 2.47 3.314 1.046.987 1.992 1.22 3.06 1.22 1.075 0 1.876-.355 2.455-.843a3.743 3.743 0 0 0 .81-.973c.542-.939.861-2.127.861-3.745 0-2.72-.681-5.357-2.084-7.45-1.282-1.912-2.957-2.93-4.716-2.93-1.047 0-2.088.467-3.053 1.308-.652.57-1.257 1.29-1.82 2.05-.69-.875-1.335-1.547-1.958-2.056-1.182-.966-2.315-1.303-3.454-1.303zm10.16 2.053c1.147 0 2.188.758 2.992 1.999 1.132 1.748 1.647 4.195 1.647 6.4 0 1.548-.368 2.9-1.839 2.9-.58 0-1.027-.23-1.664-1.004-.496-.601-1.343-1.878-2.832-4.358l-.617-1.028a44.908 44.908 0 0 0-1.255-1.98c.07-.109.141-.224.211-.327 1.12-1.667 2.118-2.602 3.358-2.602zm-10.201.553c1.265 0 2.058.791 2.675 1.446.307.327.737.871 1.234 1.579l-1.02 1.566c-.757 1.163-1.882 3.017-2.837 4.338-1.191 1.649-1.81 1.817-2.486 1.817-.524 0-1.038-.237-1.383-.794-.263-.426-.464-1.13-.464-2.046 0-2.221.63-4.535 1.66-6.088.454-.687.964-1.226 1.533-1.533a2.264 2.264 0 0 1 1.088-.285z",
    tesla: "M12 5.362l2.475-3.026s4.245.09 8.471 2.054c-1.082 1.636-3.231 2.438-3.231 2.438-.146-1.439-1.154-1.79-4.354-1.79L12 24 8.619 5.034c-3.18 0-4.188.354-4.335 1.792 0 0-2.146-.795-3.229-2.43C5.28 2.431 9.525 2.34 9.525 2.34L12 5.362l-.004.002H12v-.002zm0-3.899c3.415-.03 7.326.528 11.328 2.28.535-.968.672-1.395.672-1.395C19.625.612 15.528.015 12 0 8.472.015 4.375.61 0 2.349c0 0 .195.525.672 1.396C4.674 1.989 8.585 1.435 12 1.46v.003z",
    chase: "M0 15.415c0 .468.38.85.848.85h5.937V.575L0 7.72v7.695m15.416 8.582c.467 0 .846-.38.846-.849v-5.937H.573l7.146 6.785h7.697M24 8.587a.844.844 0 0 0-.847-.846h-5.938V23.43l6.782-7.148L24 8.586M8.585.003a.847.847 0 0 0-.847.847v5.94h15.688L16.282.003H8.585Z"
  };

  function logoMarkup(stock, color) {
    if (stock.logo === "msft") {
      return '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">' +
        '<rect x="1.5" y="1.5" width="10" height="10" fill="#F25022"/>' +
        '<rect x="12.5" y="1.5" width="10" height="10" fill="#7FBA00"/>' +
        '<rect x="1.5" y="12.5" width="10" height="10" fill="#00A4EF"/>' +
        '<rect x="12.5" y="12.5" width="10" height="10" fill="#FFB900"/></svg>';
    }
    if (stock.logo === "brk") {
      return '<svg viewBox="0 0 48 24" aria-hidden="true" focusable="false">' +
        '<text x="24" y="18.5" text-anchor="middle" font-family="Newsreader, Georgia, serif" ' +
        'font-size="17" letter-spacing="1" fill="' + color + '">BH</text></svg>';
    }
    return '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">' +
      '<path d="' + LOGOS[stock.logo] + '" fill="' + color + '"/></svg>';
  }

  /* ---------------- stock data (EDGAR-verified, ranked by 10-K revenue) ---------------- */

  var STOCKS = [
    { ticker: "AMZN", name: "Amazon", exchange: "NASDAQ", sector: "retail", sectorLabel: "RETAIL",
      rev: 716.9, ni: 77.7, fiscal: null, brand: "#131A22", accent: "#FF9900",
      logo: "amazon", logoFill: "#131A22",
      blurb: "Amazon.com, Inc. — the largest U.S. retailer by revenue, spanning e-commerce, Amazon Web Services cloud infrastructure, advertising and subscription services." },
    { ticker: "WMT", name: "Walmart", exchange: "NYSE", sector: "retail", sectorLabel: "RETAIL",
      rev: 713.2, ni: 21.9, fiscal: null, brand: "#0071CE", accent: "#FFC220",
      logo: "walmart", logoFill: "#0071CE",
      blurb: "Walmart Inc. — the largest U.S. grocery and general-merchandise retailer, operating supercenters, discount stores and Sam's Club warehouses nationwide." },
    { ticker: "AAPL", name: "Apple", exchange: "NASDAQ", sector: "bigtech", sectorLabel: "BIG TECH",
      rev: 478.8, ni: 132.2, fiscal: null, brand: "#000000", accent: null,
      logo: "apple", logoFill: "#000000",
      blurb: "Apple Inc. — designer of the iPhone, Mac and Apple Watch, with a growing services segment spanning the App Store, iCloud and Apple TV+." },
    { ticker: "GOOGL", name: "Alphabet", exchange: "NASDAQ", sector: "cloudai", sectorLabel: "CLOUD & AI",
      rev: 402.8, ni: 132.2, fiscal: null, brand: "#4285F4", accent: null,
      logo: "google", logoFill: "#4285F4",
      blurb: "Alphabet Inc. — parent company of Google; revenue is led by Search and YouTube advertising, with Google Cloud its fastest-growing segment." },
    { ticker: "BRK.B", name: "Berkshire Hathaway", exchange: "NYSE", sector: "financials", sectorLabel: "FINANCIALS",
      rev: 371.4, ni: 67.0, fiscal: null, brand: "#0A1F44", accent: null,
      logo: "brk", logoFill: "#0A1F44",
      blurb: "Berkshire Hathaway Inc. — the Omaha conglomerate built by Warren Buffett: insurance, BNSF rail, energy, manufacturing and a large public-equity portfolio." },
    { ticker: "MSFT", name: "Microsoft", exchange: "NASDAQ", sector: "cloudai", sectorLabel: "CLOUD & AI",
      rev: 331.8, ni: 133.7, fiscal: "FY2026", brand: "#00A4EF", accent: null,
      logo: "msft", logoFill: null,
      blurb: "Microsoft Corporation — Azure cloud, Microsoft 365, Windows and LinkedIn; FY2026 growth was driven by cloud and AI services." },
    { ticker: "NVDA", name: "NVIDIA", exchange: "NASDAQ", sector: "semiconductors", sectorLabel: "SEMICONDUCTORS",
      rev: 215.9, ni: 120.1, fiscal: null, brand: "#76B900", accent: null,
      logo: "nvidia", logoFill: "#76B900",
      blurb: "NVIDIA Corporation — designer of the GPUs and accelerated-computing platforms that power most large-scale AI training and inference." },
    { ticker: "META", name: "Meta Platforms", exchange: "NASDAQ", sector: "bigtech", sectorLabel: "BIG TECH",
      rev: 201.0, ni: 60.5, fiscal: null, brand: "#0082FB", accent: null,
      logo: "meta", logoFill: "#0082FB",
      blurb: "Meta Platforms, Inc. — operator of Facebook, Instagram, WhatsApp and Messenger; nearly all revenue comes from advertising." },
    { ticker: "JPM", name: "JPMorgan Chase", exchange: "NYSE", sector: "financials", sectorLabel: "FINANCIALS",
      rev: 182.4, ni: 57.0, fiscal: null, brand: "#2B2118", accent: null,
      logo: "chase", logoFill: "#117ACA",
      blurb: "JPMorgan Chase & Co. — the largest U.S. bank by assets and deposits, spanning consumer banking, investment banking, markets and asset management." },
    { ticker: "TSLA", name: "Tesla", exchange: "NASDAQ", sector: "automotive", sectorLabel: "AUTOMOTIVE",
      rev: 94.8, ni: 3.8, fiscal: "FY2025", brand: "#CC0000", accent: null,
      logo: "tesla", logoFill: "#CC0000",
      blurb: "Tesla, Inc. — electric vehicles, energy storage and generation, plus AI programmes spanning self-driving and the Optimus humanoid robot." }
  ];

  var N = STOCKS.length;     /* 10 */
  var LOOPS = 3;             /* 30 virtual tapes */
  var TOTAL = N * LOOPS;

  function sectorOf(stock) { return stock.sector; }
  function money(v) { return "$" + v.toFixed(1) + "B"; }
  function rankLabel(i) { return "RANK " + ("0" + (i + 1)).slice(-2); }

  /* ---------------- elements ---------------- */

  var shelf = document.getElementById("shelf");
  var stage = document.getElementById("stage");
  var playBtn = document.getElementById("playBtn");
  var cursorEl = document.getElementById("cursor");
  var prevBtn = document.getElementById("prevBtn");
  var nextBtn = document.getElementById("nextBtn");
  var tabs = Array.prototype.slice.call(document.querySelectorAll(".tab"));
  var indicator = document.querySelector(".decades .indicator");
  var marketBtns = Array.prototype.slice.call(document.querySelectorAll(".market-btn"));
  var topbarRight = document.querySelector(".topbar-right .lbl");
  var masks = {
    title: document.getElementById("capTitleMask"),
    sub: document.getElementById("capSubMask"),
    year: document.getElementById("capYearMask")
  };
  var detail = document.getElementById("detail");
  var closeBtn = document.getElementById("detailClose");
  var detailKicker = document.getElementById("detailKicker");
  var detailTitle = document.getElementById("detailTitle");
  var detailMeta = document.getElementById("detailMeta");
  var detailSynopsis = document.getElementById("detailSynopsis");
  var filingLink = document.getElementById("filingLink");
  var detailPoster = document.getElementById("detailPoster");
  var statementsEl = document.getElementById("statements");

  /* ---------------- state ---------------- */

  var W = window.innerWidth, H = 0, ws = 0, d = 0, gap = 0;
  var market = "us";              /* "us" | "indo" (indo is an empty state) */
  var s = 0, T = 0;               /* scroll position / target (AMZN) */
  var active = -1;
  var isOpen = false, closing = false;
  var dragging = false;
  var hover = -1;
  var mx = window.innerWidth / 2, my = window.innerHeight / 2;
  var cx = mx, cy = my;
  var tiltX = 0, tiltY = 0;
  var suppressClick = false;
  var dragState = null;
  var wheelTimer = null;
  var last = performance.now();
  var tapes = [];

  /* ---------------- helpers ---------------- */

  function mod(n, m) { return ((n % m) + m) % m; }
  function clamp(x, a, b) { return Math.min(b, Math.max(a, x)); }
  function smooth(x) { return x * x * (3 - 2 * x); }
  function relative(v, pos) { return mod(v - pos + TOTAL / 2, TOTAL) - TOTAL / 2; }

  function placement(r) {
    var B = Math.abs(r) < 1
      ? (r + Math.sin(Math.PI * r) / Math.PI) / 2
      : Math.sign(r) * 0.5;
    return r * (ws + gap) + (d - ws + 1.6 * gap) * B;
  }

  /* ---------------- face content builders ---------------- */

  function spineColor(stock) { return stock.accent ? stock.accent : "#FFFFFF"; }

  function spineInner(stock) {
    var color = spineColor(stock);
    return '<span class="spine-inner">' +
      '<span class="spine-logo">' + logoMarkup(stock, color) + "</span>" +
      '<span class="spine-title"><span>' + stock.ticker + "</span></span>" +
      '<span class="spine-foot"><span class="spine-tag">10-K</span></span>' +
      '<span class="spine-edge" aria-hidden="true"></span>' +
      "</span>";
  }

  function coverInner(stock) {
    var titleCls = stock.name.length >= 9 ? "cover-title cover-title-long" : "cover-title";
    return '<span class="cover-inner">' +
      '<span class="' + titleCls + '">' + stock.name + "</span>" +
      '<span class="cover-logo">' + logoMarkup(stock, stock.logoFill) + "</span>" +
      "</span>";
  }

  /* ---------------- build tapes ---------------- */

  for (var v = 0; v < TOTAL; v++) {
    (function (v) {
      var stock = STOCKS[v % N];
      var el = document.createElement("button");
      el.type = "button";
      el.className = "tape";
      el.setAttribute("aria-label", stock.name + " (" + stock.ticker + ")");

      var sp = document.createElement("span");
      sp.className = "face sp";
      sp.style.backgroundColor = stock.brand;
      sp.style.color = spineColor(stock);
      sp.innerHTML = spineInner(stock);

      var cv = document.createElement("span");
      cv.className = "face cv";
      cv.style.backgroundColor = "#F4F2ED";
      cv.style.color = "#141414";
      cv.innerHTML = coverInner(stock);

      el.appendChild(sp);
      el.appendChild(cv);
      stage.appendChild(el);

      var tp = { v: v, el: el, sp: sp, cv: cv, lift: 0, r: 0 };
      tapes.push(tp);

      el.addEventListener("click", function () {
        if (suppressClick) { suppressClick = false; return; }
        if (isOpen || market !== "us") return;
        var r = tp.r;
        if (Math.abs(r) < 0.5) openDetail();
        else T = Math.round(T + r);
      });
      el.addEventListener("pointerenter", function () { hover = v; });
      el.addEventListener("pointerleave", function () { if (hover === v) hover = -1; });
    })(v);
  }

  /* ---------------- measure ---------------- */

  var probe = document.createElement("div");
  probe.style.cssText = "position:absolute;left:0;top:0;width:0;height:var(--H);visibility:hidden;pointer-events:none;";
  probe.setAttribute("aria-hidden", "true");
  document.body.appendChild(probe);

  function measure() {
    W = window.innerWidth;
    H = probe.getBoundingClientRect().height;
    ws = H * 142 / 840;
    d = H * 474 / 900;
    gap = H * 0.03;
    stage.style.setProperty("--ws", ws + "px");
    stage.style.setProperty("--d", d + "px");
    document.documentElement.style.setProperty("--ws", ws + "px");
    document.documentElement.style.setProperty("--d", d + "px");
    updateIndicator();
  }

  /* ---------------- caption ---------------- */

  function captionLine(mask, value, dir, initial) {
    if (initial || reduced) {
      mask.innerHTML = "";
      var only = document.createElement("span");
      only.textContent = value;
      mask.appendChild(only);
      return;
    }
    var prev = mask.lastElementChild;
    var prevTransform = "none";
    if (prev) {
      var cs = window.getComputedStyle(prev).transform;
      if (cs && cs !== "none") prevTransform = cs;
    }
    if (mask.getAnimations) {
      mask.getAnimations({ subtree: true }).forEach(function (a) { a.cancel(); });
    }
    Array.prototype.slice.call(mask.children).forEach(function (child) {
      if (child !== prev) child.remove();
    });
    var incoming = document.createElement("span");
    incoming.textContent = value;
    mask.appendChild(incoming);
    var ease = "cubic-bezier(.2,.8,.2,1)";
    var animIn = incoming.animate(
      [{ transform: "translateY(" + dir * 105 + "%)" }, { transform: "translateY(0%)" }],
      { duration: 650, easing: ease, fill: "both" }
    );
    animIn.onfinish = function () {
      animIn.cancel();
      if (mask.lastElementChild === incoming) incoming.style.transform = "translateY(0)";
    };
    if (prev) {
      var animOut = prev.animate(
        [{ transform: prevTransform }, { transform: "translateY(" + (-dir * 105) + "%)" }],
        { duration: 650, easing: ease, fill: "both" }
      );
      animOut.onfinish = function () { prev.remove(); };
    }
  }

  function updateIndicator() {
    var cur = null;
    tabs.forEach(function (t) { if (t.getAttribute("aria-current") === "true") cur = t; });
    if (!cur) { indicator.style.width = "0px"; return; }
    indicator.style.width = cur.offsetWidth + "px";
    indicator.style.transform = "translateX(" + cur.offsetLeft + "px)";
  }

  function setActive(i, dir, initial) {
    active = mod(i, N);
    var st = STOCKS[active];
    captionLine(masks.title, st.name, dir, initial);
    captionLine(masks.sub, st.ticker + " · " + st.exchange, dir, initial);
    captionLine(masks.year, rankLabel(active) + " · REVENUE " + money(st.rev), dir, initial);
    var sec = sectorOf(st);
    tabs.forEach(function (t) {
      if (t.getAttribute("data-sector") === sec) t.setAttribute("aria-current", "true");
      else t.removeAttribute("aria-current");
    });
    updateIndicator();
  }

  /* ---------------- navigation ---------------- */

  function move(n) {
    if (isOpen || market !== "us") return;
    T = Math.round(T) + n;
  }

  prevBtn.addEventListener("click", function () { move(-1); });
  nextBtn.addEventListener("click", function () { move(1); });
  playBtn.addEventListener("click", function () { openDetail(); });

  tabs.forEach(function (tab) {
    tab.addEventListener("click", function () {
      if (isOpen || market !== "us") return;
      var sector = tab.getAttribute("data-sector");
      var idx = 0;
      if (sector !== "all") {
        for (var i = 0; i < N; i++) {
          if (sectorOf(STOCKS[i]) === sector) { idx = i; break; }
        }
      }
      var current = mod(Math.round(T), N);
      var delta = mod(idx - current + N / 2, N) - N / 2;
      T = Math.round(T) + delta;
    });
  });

  /* ---------------- market switch ----------------
     "indo" is an empty state for now (the owner will add IDX
     stocks later): the stage, arrows and sector nav are parked
     via body[data-market="indo"] CSS, every shelf input is
     guarded on market !== "us", and the caption shows a
     coming-soon card. Switching back restores the US shelf and
     re-sets the caption to the featured stock instantly. */

  function setMarket(m) {
    if (m === market) return;
    market = m;
    document.body.setAttribute("data-market", m);
    marketBtns.forEach(function (b) {
      var on = b.getAttribute("data-market") === m;
      b.classList.toggle("is-active", on);
      b.setAttribute("aria-pressed", on ? "true" : "false");
    });
    if (m === "indo") {
      topbarRight.textContent = "INDO STOCK · IDX";
      captionLine(masks.title, "Indonesian Stocks", 1, true);
      captionLine(masks.sub, "INDO · IDX", 1, true);
      captionLine(masks.year, "COMING SOON", 1, true);
    } else {
      topbarRight.textContent = "TOP 10 · U.S. STOCKS";
      setActive(active, 1, true);
    }
  }

  marketBtns.forEach(function (b) {
    b.addEventListener("click", function () {
      setMarket(b.getAttribute("data-market"));
    });
  });

  /* ---------------- wheel + drag on the shelf ---------------- */

  shelf.addEventListener("wheel", function (e) {
    if (isOpen || market !== "us") return;
    e.preventDefault();
    var delta = Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.deltaY;
    T += delta / (ws + gap) * 0.5;
    window.clearTimeout(wheelTimer);
    wheelTimer = window.setTimeout(function () { T = Math.round(T); }, 160);
  }, { passive: false });

  shelf.addEventListener("pointerdown", function (e) {
    if (isOpen || market !== "us") return;
    dragState = { x: e.clientX, target: T };
    dragging = false;
    try { shelf.setPointerCapture(e.pointerId); } catch (err) { /* noop */ }
  });
  shelf.addEventListener("pointermove", function (e) {
    if (!dragState) return;
    var dx = e.clientX - dragState.x;
    if (Math.abs(dx) > 5) dragging = true;
    if (dragging) T = dragState.target - dx / (ws + gap);
  });
  function endDrag() {
    if (!dragState) return;
    if (dragging) {
      T = Math.round(T);
      suppressClick = true;
      window.setTimeout(function () { suppressClick = false; }, 120);
    }
    dragging = false;
    dragState = null;
  }
  shelf.addEventListener("pointerup", endDrag);
  shelf.addEventListener("pointercancel", endDrag);

  window.addEventListener("pointermove", function (e) {
    mx = e.clientX;
    my = e.clientY;
  });

  /* ---------------- keyboard ---------------- */

  window.addEventListener("keydown", function (e) {
    if (e.key === "Escape" && isOpen) { closeDetail(); return; }
    if (isOpen) return;
    if (e.key === "ArrowLeft") { e.preventDefault(); move(-1); }
    else if (e.key === "ArrowRight") { e.preventDefault(); move(1); }
    else if (e.key === "Enter" &&
             (document.activeElement === document.body || document.activeElement === shelf)) {
      e.preventDefault();
      openDetail();
    }
  });

  /* ---------------- financial statements archive ---------------- */

  var MONTHS = ["JAN", "FEB", "MAR", "APR", "MAY", "JUN",
                "JUL", "AUG", "SEP", "OCT", "NOV", "DEC"];

  function humanDate(iso) {
    var parts = String(iso).split("-");
    return MONTHS[parseInt(parts[1], 10) - 1] + " " +
      parseInt(parts[2], 10) + ", " + parts[0];
  }

  function groupThousands(intStr) {
    return intStr.replace(/\B(?=(\d{3})+(?!\d))/g, ",");
  }

  function fmtInt(v) {
    if (v === null || v === undefined) return "—";
    var neg = v < 0;
    var str = groupThousands(String(Math.abs(Math.round(v))));
    return neg ? "(" + str + ")" : str;
  }

  function fmtEps(v) {
    if (v === null || v === undefined) return "—";
    var neg = v < 0;
    var fixed = Math.abs(v).toFixed(2);
    var dot = fixed.indexOf(".");
    var str = groupThousands(fixed.slice(0, dot)) + fixed.slice(dot);
    return neg ? "(" + str + ")" : str;
  }

  var EMPHASIS_ROWS = {
    grossProfit: true, operatingIncome: true, netIncome: true,
    totalAssets: true, totalLiabilities: true, totalEquity: true,
    operatingCashFlow: true, freeCashFlow: true
  };

  function sheetCard(num, title, rows, years, footNote) {
    var html = '<article class="sheet-card">' +
      '<header class="sheet-head"><span class="sheet-num lbl">SHEET ' + num + "</span>" +
      '<h3 class="sheet-title">' + title + "</h3></header>" +
      '<table class="sheet-table"><thead><tr><th scope="col"></th>';
    years.forEach(function (y) {
      html += '<th scope="col" class="sheet-year lbl">' + y + "</th>";
    });
    html += "</tr></thead><tbody>";
    rows.forEach(function (row) {
      var allNull = row.values.every(function (v) { return v === null || v === undefined; });
      if (allNull) return;
      html += '<tr' + (EMPHASIS_ROWS[row.key] ? ' class="sheet-row-em"' : "") + ">" +
        '<td class="sheet-label">' + row.label + "</td>";
      row.values.forEach(function (v) {
        html += '<td class="sheet-val">' +
          (row.key === "epsDiluted" ? fmtEps(v) : fmtInt(v)) + "</td>";
      });
      html += "</tr>";
    });
    html += "</tbody></table>" +
      '<footer class="sheet-note lbl">' + footNote + "</footer></article>";
    return html;
  }

  function renderStatements(st) {
    var data = window.FINANCIALS ? window.FINANCIALS[st.ticker] : null;
    if (!data) { statementsEl.innerHTML = ""; return; }
    var years = data.fiscalYears;
    var latestEnd = data.periodEnds[data.periodEnds.length - 1];
    statementsEl.innerHTML =
      '<div class="statements-head">' +
        '<span class="lbl muted">FINANCIAL STATEMENTS</span>' +
        '<span class="lbl muted statements-period">FORM 10-K &middot; FY ENDED ' +
          humanDate(latestEnd) + "</span>" +
      "</div>" +
      '<div class="sheets">' +
        sheetCard("01", "Income Statement", data.income, years, "USD MILLIONS &middot; EPS IN USD") +
        sheetCard("02", "Balance Sheet", data.balance, years, "USD MILLIONS") +
        sheetCard("03", "Cash Flow Statement", data.cashflow, years, "USD MILLIONS") +
      "</div>";
  }

  /* ---------------- detail ---------------- */

  function centeredTape() {
    var best = null, bestR = Infinity;
    tapes.forEach(function (tp) {
      var r = Math.abs(relative(tp.v, s));
      if (r < bestR) { bestR = r; best = tp; }
    });
    return best;
  }

  function coverInset() {
    var rect = centeredTape().cv.getBoundingClientRect();
    return {
      rect: rect,
      css: "inset(" + Math.round(rect.top) + "px " +
        Math.round(window.innerWidth - rect.right) + "px " +
        Math.round(window.innerHeight - rect.bottom) + "px " +
        Math.round(rect.left) + "px round 3px)"
    };
  }

  function setShellInert(on) {
    Array.prototype.slice.call(document.body.children).forEach(function (el) {
      if (el === detail || el === cursorEl || el === probe) return;
      if (el.classList && el.classList.contains("grain")) return;
      if (el.tagName === "SCRIPT") return;
      el.inert = on;
    });
  }

  function openDetail() {
    if (isOpen || market !== "us") return;
    isOpen = true;
    T = Math.round(s);
    s = T;
    var idx = mod(Math.round(s), N);
    var st = STOCKS[idx];
    detailKicker.textContent = st.ticker + " · " + st.exchange + " · " + st.sectorLabel;
    detailTitle.textContent = st.name;
    var formLabel = st.fiscal ? st.fiscal + " FORM 10-K" : "FORM 10-K";
    detailMeta.textContent = rankLabel(idx) + " / " + formLabel + " / REVENUE " + money(st.rev) +
      (st.ni !== null ? " · NET INCOME " + money(st.ni) : "");
    detailSynopsis.textContent = st.blurb + " Its latest Form 10-K reports revenue of " +
      money(st.rev) + (st.ni !== null ? " and net income of " + money(st.ni) + "." : ".");
    var cik = st.ticker === "BRK.B" ? "BRK" : st.ticker;
    filingLink.href = "https://www.sec.gov/cgi-bin/browse-edgar?action=getcompany&CIK=" +
      cik + "&type=10-K";

    detailPoster.innerHTML = "";
    var poster = document.createElement("div");
    poster.className = "poster";
    poster.style.backgroundColor = "#F4F2ED";
    poster.style.color = "#141414";
    poster.innerHTML = coverInner(st);
    detailPoster.appendChild(poster);

    renderStatements(st);

    var info = coverInset();
    detail.style.visibility = "visible";
    detail.setAttribute("aria-hidden", "false");
    setShellInert(true);
    detail.style.transformOrigin =
      (info.rect.left + info.rect.width / 2) + "px " +
      (info.rect.top + info.rect.height / 2) + "px";
    detail.scrollTop = 0;

    var anim = detail.animate(
      [{ clipPath: info.css, transform: "rotate(-4.5deg)" },
       { clipPath: "inset(0px 0px 0px 0px round 0px)", transform: "rotate(0deg)" }],
      { duration: reduced ? 1 : 1050, easing: "cubic-bezier(.76,0,.18,1)", fill: "both" }
    );
    anim.onfinish = function () {
      detail.style.transform = "none";
      anim.cancel();
    };

    var inners = detail.querySelectorAll(".detail-copy .reveal > *");
    Array.prototype.forEach.call(inners, function (el, i) {
      var a = el.animate(
        [{ transform: "translateY(110%)" }, { transform: "translateY(0%)" }],
        { duration: reduced ? 1 : 900, delay: reduced ? 0 : 620 + i * 75,
          easing: "cubic-bezier(.2,.8,.2,1)", fill: "both" }
      );
      a.onfinish = function () {
        a.cancel();
        el.style.transform = "translateY(0)";
      };
    });

    var bloom = poster.animate(
      [{ clipPath: "circle(0% at 50% 50%)", opacity: "0" },
       { clipPath: "circle(75% at 50% 50%)", opacity: "1" }],
      { duration: reduced ? 1 : 1250, delay: reduced ? 0 : 500,
        easing: "cubic-bezier(.2,.8,.2,1)", fill: "both" }
    );
    bloom.onfinish = function () {
      bloom.cancel();
      poster.style.clipPath = "none";
      poster.style.opacity = "1";
    };

    closeBtn.focus();
  }

  function closeDetail() {
    if (!isOpen || closing) return;
    closing = true;
    var info = coverInset();
    var anim = detail.animate(
      [{ clipPath: "inset(0px 0px 0px 0px round 0px)", transform: "rotate(0deg)" },
       { clipPath: info.css, transform: "rotate(-4.5deg)" }],
      { duration: reduced ? 1 : 850, easing: "cubic-bezier(.76,0,.18,1)", fill: "both" }
    );
    anim.onfinish = function () {
      anim.cancel();
      detail.style.visibility = "hidden";
      detail.setAttribute("aria-hidden", "true");
      if (detail.getAnimations) {
        detail.getAnimations({ subtree: true }).forEach(function (a) { a.cancel(); });
      }
      detail.style.transform = "";
      setShellInert(false);
      isOpen = false;
      closing = false;
      playBtn.focus();
    };
  }

  closeBtn.addEventListener("click", closeDetail);

  /* ---------------- frame loop ---------------- */

  function frame(now) {
    var dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    if (!(dt > 0)) dt = 0.016;

    /* damped scroll toward target */
    var k = reduced ? 1000 : dragging ? 18 : 5.2;
    s += (T - s) * (1 - Math.exp(-k * dt));
    if (Math.abs(s) > N * 4) {
      var shift = 0;
      while (Math.abs(s) > N * 4) { var step = Math.sign(s) * N; s -= step; shift += step; }
      T -= shift;
    }

    var nextActive = mod(Math.round(s), N);
    if (nextActive !== active && market === "us") {
      setActive(nextActive, Math.sign(T - s) || 1);
    }

    /* mouse tilt */
    var cyShelf = window.innerHeight / 2;
    var inCover = market === "us" && !isOpen &&
      Math.abs(mx - W / 2) < 0.55 * d &&
      Math.abs(my - cyShelf) < 0.55 * H &&
      Math.abs(T - s) < 0.3;
    var tiltTargetY = inCover ? (mx - W / 2) / (0.55 * d) * 9 : (mx - W / 2) / W * 5;
    var tiltTargetX = inCover ? -(my - cyShelf) / (H / 2) * 6 : 0;
    var tf = 1 - Math.exp(-7 * dt);
    tiltY += (tiltTargetY - tiltY) * tf;
    tiltX += (tiltTargetX - tiltX) * tf;

    /* tapes */
    for (var i = 0; i < tapes.length; i++) {
      var tp = tapes[i];
      var r = relative(tp.v, s);
      tp.r = r;
      var liftTarget = (!isOpen && hover === tp.v && Math.abs(r) > 0.5) ? 1 : 0;
      tp.lift += (liftTarget - tp.lift) * (reduced ? 1 : 1 - Math.exp(-12 * dt));
      var x = placement(r);
      if (Math.abs(x) > W / 2 + 1.5 * d) {
        tp.el.style.visibility = "hidden";
        continue;
      }
      tp.el.style.visibility = "visible";
      var o = smooth(clamp(1 - Math.abs(r), 0, 1));
      var y = -o * 0.025 * H - tp.lift * 0.045 * H;
      var z = o * 0.2 * H;
      tp.el.style.transform =
        "translate3d(" + x + "px," + y + "px," + z + "px)" +
        " rotateZ(" + (-4.5 * o) + "deg)" +
        " rotateX(" + (tiltX * o) + "deg)" +
        " rotateY(" + (-90 * o + tiltY * o) + "deg)";
      tp.el.style.zIndex = String(Math.round(100 - Math.abs(r) * 4));
      tp.sp.style.setProperty("--shade", (o * 0.55).toFixed(3));
      tp.cv.style.setProperty("--shade", ((1 - o) * 0.5).toFixed(3));
      tp.el.tabIndex = Math.abs(r) < 7 ? 0 : -1;
    }

    /* play button (parked while the INDO empty state is showing) */
    var p = smooth(clamp(1 - Math.abs(T - s) * 3, 0, 1));
    var playOff = isOpen || market !== "us";
    playBtn.style.transform = "scale(" + (playOff ? 0 : p) + ")";
    playBtn.style.pointerEvents = (playOff || p < 0.5) ? "none" : "auto";

    /* custom cursor */
    var cf = 1 - Math.exp(-16 * dt);
    cx += (mx - cx) * cf;
    cy += (my - cy) * cf;
    cursorEl.style.transform = "translate3d(" + cx + "px," + cy + "px,0)";
    var hit = document.elementFromPoint(mx, my);
    var btn = hit && hit.closest ? hit.closest("button, a") : null;
    var cls = "cursor" + (inCover ? " open"
      : (!isOpen && hover >= 0) ? " spine"
      : btn ? " btn" : "");
    if (cursorEl.className !== cls) cursorEl.className = cls;

    window.requestAnimationFrame(frame);
  }

  /* ---------------- init ---------------- */

  measure();
  window.addEventListener("resize", measure);
  window.addEventListener("load", measure);
  if (document.fonts && document.fonts.ready) {
    document.fonts.ready.then(updateIndicator);
  }
  setActive(0, 1, true);
  window.requestAnimationFrame(function (now) {
    last = now;
    window.requestAnimationFrame(frame);
  });
})();
