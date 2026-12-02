/**
 * Bound Ledger — dataset of record.
 * Figures transcribed from each issuer's latest Form 10-K as filed with the
 * U.S. Securities and Exchange Commission (SEC EDGAR). All monetary values in
 * USD; EPS in USD per share. Balance-sheet rows carry their own `periods`
 * (two fiscal year-ends); income and cash-flow rows align to `years`.
 */

export type Sector = 'RETAIL' | 'TECH' | 'CLOUD/AI' | 'FINANCE' | 'AI/SEMI' | 'AUTO';

export type FilterGroup =
  | 'BIG TECH'
  | 'SEMICONDUCTORS'
  | 'CLOUD & AI'
  | 'RETAIL'
  | 'FINANCIALS'
  | 'AUTOMOTIVE';

export interface StatementRow {
  label: string;
  unit: 'usd' | 'eps';
  values: number[];
  /** Balance-sheet rows only: the fiscal year-ends the values belong to. */
  periods?: string[];
}

export interface Statements {
  income: StatementRow[];
  balance: StatementRow[];
  cashflow: StatementRow[];
}

export interface Segment {
  label: string;
  revenueUsd: number;
}

export interface Filing {
  rank: number;
  ticker: string;
  name: string;
  spineName: string;
  sector: Sector;
  /** Mark flag shown on the featured cover and caption, e.g. "US · RETAIL". */
  flag: string;
  filterGroup: FilterGroup;
  /** Month-day the fiscal year ends, e.g. "12-31". */
  fiscalYearEnd: string;
  /** ISO date the latest Form 10-K was filed. */
  filingDate: string;
  filingUrl: string;
  /** Fiscal-year labels for income / cash-flow rows, oldest to newest. */
  years: string[];
  logoUrl: string;
  /** Muted cloth tone of the book spine. */
  spineTone: string;
  segments: Segment[];
  statements: Statements;
}

export const FILINGS: Filing[] = [
  {
    rank: 1,
    ticker: "AMZN",
    name: "Amazon.com, Inc.",
    spineName: "Amazon",
    sector: "RETAIL",
    flag: "US \u00b7 RETAIL",
    filterGroup: "RETAIL",
    fiscalYearEnd: "12-31",
    filingDate: "2026-02-06",
    filingUrl: "https://www.sec.gov/Archives/edgar/data/1018724/000101872426000004/0001018724-26-000004-index.html",
    years: ["FY2023", "FY2024", "FY2025"],
    logoUrl: "https://upload.wikimedia.org/wikipedia/commons/a/a9/Amazon_logo.svg",
    spineTone: "#46586A",
    segments: [
      { label: "North America", revenueUsd: 426305000000 },
      { label: "International", revenueUsd: 161894000000 },
      { label: "Amazon Web Services", revenueUsd: 128725000000 },
    ],
    statements: {
      income: [
        { label: "Total revenue", unit: 'usd', values: [574785000000, 637959000000, 716924000000] },
        { label: "Cost of revenue", unit: 'usd', values: [304739000000, 326288000000, 356414000000] },
        { label: "Sales and marketing", unit: 'usd', values: [44370000000, 43907000000, 47129000000] },
        { label: "General and administrative", unit: 'usd', values: [11816000000, 11359000000, 11172000000] },
        { label: "Other operating (income) expense, net", unit: 'usd', values: [-767000000, -763000000, -4639000000] },
        { label: "Operating income", unit: 'usd', values: [36852000000, 68593000000, 79975000000] },
        { label: "Net income", unit: 'usd', values: [30425000000, 59248000000, 77670000000] },
        { label: "Diluted EPS", unit: 'eps', values: [2.9, 5.53, 7.17] },
      ],
      balance: [
        { label: "Cash and cash equivalents", unit: 'usd', values: [78779000000, 86810000000], periods: ["FY2024", "FY2025"] },
        { label: "Total current assets", unit: 'usd', values: [190867000000, 229083000000], periods: ["FY2024", "FY2025"] },
        { label: "Total assets", unit: 'usd', values: [624894000000, 818042000000], periods: ["FY2024", "FY2025"] },
        { label: "Total current liabilities", unit: 'usd', values: [179431000000, 218005000000], periods: ["FY2024", "FY2025"] },
        { label: "Long-term debt", unit: 'usd', values: [52623000000, 65648000000], periods: ["FY2024", "FY2025"] },
        { label: "Total stockholders' equity", unit: 'usd', values: [285970000000, 411065000000], periods: ["FY2024", "FY2025"] },
      ],
      cashflow: [
        { label: "Net cash from operating activities", unit: 'usd', values: [84946000000, 115877000000, 139514000000] },
        { label: "Capital expenditures", unit: 'usd', values: [52729000000, 82999000000, 131819000000] },
        { label: "Net cash from investing activities", unit: 'usd', values: [-49833000000, -94342000000, -142545000000] },
        { label: "Net cash from financing activities", unit: 'usd', values: [-15879000000, -11812000000, 9661000000] },
        { label: "Free cash flow", unit: 'usd', values: [32217000000, 32878000000, 7695000000] },
      ],
    },
  },
  {
    rank: 2,
    ticker: "WMT",
    name: "Walmart Inc.",
    spineName: "Walmart",
    sector: "RETAIL",
    flag: "US \u00b7 RETAIL",
    filterGroup: "RETAIL",
    fiscalYearEnd: "01-31",
    filingDate: "2026-03-13",
    filingUrl: "https://www.sec.gov/Archives/edgar/data/104169/000010416926000055/0000104169-26-000055-index.html",
    years: ["FY2024", "FY2025", "FY2026"],
    logoUrl: "https://upload.wikimedia.org/wikipedia/commons/5/5b/Walmart_logo_%282025%29.svg",
    spineTone: "#77613A",
    segments: [
      { label: "Walmart U.S.", revenueUsd: 482975000000 },
      { label: "Walmart International", revenueUsd: 130423000000 },
      { label: "Sam's Club U.S.", revenueUsd: 93015000000 },
    ],
    statements: {
      income: [
        { label: "Total revenue", unit: 'usd', values: [648125000000, 680985000000, 713163000000] },
        { label: "Cost of revenue", unit: 'usd', values: [490142000000, 511753000000, 535395000000] },
        { label: "Selling, general and administrative", unit: 'usd', values: [130971000000, 139884000000, 147943000000] },
        { label: "Operating income", unit: 'usd', values: [27012000000, 29348000000, 29825000000] },
        { label: "Net income", unit: 'usd', values: [15511000000, 19436000000, 21893000000] },
        { label: "Diluted EPS", unit: 'eps', values: [1.91, 2.41, 2.73] },
      ],
      balance: [
        { label: "Cash and cash equivalents", unit: 'usd', values: [9037000000, 10727000000], periods: ["FY2025", "FY2026"] },
        { label: "Total current assets", unit: 'usd', values: [79458000000, 84874000000], periods: ["FY2025", "FY2026"] },
        { label: "Total assets", unit: 'usd', values: [260823000000, 284668000000], periods: ["FY2025", "FY2026"] },
        { label: "Total current liabilities", unit: 'usd', values: [96584000000, 107469000000], periods: ["FY2025", "FY2026"] },
        { label: "Long-term debt", unit: 'usd', values: [33401000000, 34624000000], periods: ["FY2025", "FY2026"] },
        { label: "Total stockholders' equity", unit: 'usd', values: [91013000000, 99617000000], periods: ["FY2025", "FY2026"] },
        { label: "Total equity incl. noncontrolling interests", unit: 'usd', values: [97421000000, 105887000000], periods: ["FY2025", "FY2026"] },
      ],
      cashflow: [
        { label: "Net cash from operating activities", unit: 'usd', values: [35726000000, 36443000000, 41565000000] },
        { label: "Capital expenditures", unit: 'usd', values: [20606000000, 23783000000, 26642000000] },
        { label: "Net cash from investing activities", unit: 'usd', values: [-21287000000, -21379000000, -26350000000] },
        { label: "Net cash from financing activities", unit: 'usd', values: [-13414000000, -14822000000, -13553000000] },
        { label: "Free cash flow", unit: 'usd', values: [15120000000, 12660000000, 14923000000] },
      ],
    },
  },
  {
    rank: 3,
    ticker: "AAPL",
    name: "Apple Inc.",
    spineName: "Apple",
    sector: "TECH",
    flag: "US \u00b7 TECH",
    filterGroup: "BIG TECH",
    fiscalYearEnd: "09-25",
    filingDate: "2026-11-03",
    filingUrl: "https://www.sec.gov/Archives/edgar/data/320193/000032019326000026/0000320193-26-000026-index.html",
    years: ["FY2024", "FY2025", "FY2026"],
    logoUrl: "https://upload.wikimedia.org/wikipedia/commons/f/fa/Apple_logo_black.svg",
    spineTone: "#3F4448",
    segments: [
      { label: "iPhone", revenueUsd: 254098000000 },
      { label: "Services", revenueUsd: 123301000000 },
      { label: "Mac", revenueUsd: 37929000000 },
      { label: "Wearables, Home & Accessories", revenueUsd: 35577000000 },
      { label: "iPad", revenueUsd: 27929000000 },
    ],
    statements: {
      income: [
        { label: "Total revenue", unit: 'usd', values: [391035000000, 416161000000, 478834000000] },
        { label: "Cost of revenue", unit: 'usd', values: [210352000000, 220960000000, 245232000000] },
        { label: "Gross profit", unit: 'usd', values: [180683000000, 195201000000, 233602000000] },
        { label: "Research and development", unit: 'usd', values: [31370000000, 34550000000, 45765000000] },
        { label: "Selling, general and administrative", unit: 'usd', values: [26097000000, 27601000000, 29774000000] },
        { label: "Operating income", unit: 'usd', values: [123216000000, 133050000000, 158063000000] },
        { label: "Net income", unit: 'usd', values: [93736000000, 112010000000, 132175000000] },
        { label: "Diluted EPS", unit: 'eps', values: [6.08, 7.46, 8.98] },
      ],
      balance: [
        { label: "Cash and cash equivalents", unit: 'usd', values: [35934000000, 36305000000], periods: ["FY2025", "FY2026"] },
        { label: "Total current assets", unit: 'usd', values: [147957000000, 173857000000], periods: ["FY2025", "FY2026"] },
        { label: "Total assets", unit: 'usd', values: [359241000000, 404548000000], periods: ["FY2025", "FY2026"] },
        { label: "Total current liabilities", unit: 'usd', values: [165631000000, 169915000000], periods: ["FY2025", "FY2026"] },
        { label: "Long-term debt", unit: 'usd', values: [78328000000, 68208000000], periods: ["FY2025", "FY2026"] },
        { label: "Total liabilities", unit: 'usd', values: [285508000000, 292455000000], periods: ["FY2025", "FY2026"] },
        { label: "Total stockholders' equity", unit: 'usd', values: [73733000000, 112093000000], periods: ["FY2025", "FY2026"] },
      ],
      cashflow: [
        { label: "Net cash from operating activities", unit: 'usd', values: [118254000000, 111482000000, 145097000000] },
        { label: "Capital expenditures", unit: 'usd', values: [9447000000, 12715000000, 9041000000] },
        { label: "Net cash from investing activities", unit: 'usd', values: [2935000000, 15195000000, -17280000000] },
        { label: "Net cash from financing activities", unit: 'usd', values: [-121983000000, -120686000000, -127446000000] },
        { label: "Free cash flow", unit: 'usd', values: [108807000000, 98767000000, 136056000000] },
      ],
    },
  },
  {
    rank: 4,
    ticker: "GOOGL",
    name: "Alphabet Inc.",
    spineName: "Alphabet",
    sector: "CLOUD/AI",
    flag: "US \u00b7 CLOUD/AI",
    filterGroup: "CLOUD & AI",
    fiscalYearEnd: "12-31",
    filingDate: "2026-02-05",
    filingUrl: "https://www.sec.gov/Archives/edgar/data/1652044/000165204426000018/0001652044-26-000018-index.html",
    years: ["FY2023", "FY2024", "FY2025"],
    logoUrl: "https://upload.wikimedia.org/wikipedia/commons/2/2f/Google_2015_logo.svg",
    spineTone: "#40513F",
    segments: [
      { label: "Google Services", revenueUsd: 342721000000 },
      { label: "Google Cloud", revenueUsd: 58705000000 },
      { label: "Other Bets", revenueUsd: 1537000000 },
    ],
    statements: {
      income: [
        { label: "Total revenue", unit: 'usd', values: [307394000000, 350018000000, 402836000000] },
        { label: "Cost of revenue", unit: 'usd', values: [133332000000, 146306000000, 162535000000] },
        { label: "Research and development", unit: 'usd', values: [45427000000, 49326000000, 61087000000] },
        { label: "Sales and marketing", unit: 'usd', values: [27917000000, 27808000000, 28693000000] },
        { label: "General and administrative", unit: 'usd', values: [16425000000, 14188000000, 21482000000] },
        { label: "Operating income", unit: 'usd', values: [84293000000, 112390000000, 129039000000] },
        { label: "Net income", unit: 'usd', values: [73795000000, 100118000000, 132170000000] },
        { label: "Diluted EPS", unit: 'eps', values: [5.8, 8.04, 10.81] },
      ],
      balance: [
        { label: "Cash and cash equivalents", unit: 'usd', values: [23466000000, 30708000000], periods: ["FY2024", "FY2025"] },
        { label: "Total current assets", unit: 'usd', values: [163711000000, 206038000000], periods: ["FY2024", "FY2025"] },
        { label: "Total assets", unit: 'usd', values: [450256000000, 595281000000], periods: ["FY2024", "FY2025"] },
        { label: "Total current liabilities", unit: 'usd', values: [89122000000, 102745000000], periods: ["FY2024", "FY2025"] },
        { label: "Long-term debt", unit: 'usd', values: [10883000000, 46547000000], periods: ["FY2024", "FY2025"] },
        { label: "Total liabilities", unit: 'usd', values: [125172000000, 180016000000], periods: ["FY2024", "FY2025"] },
        { label: "Total stockholders' equity", unit: 'usd', values: [325084000000, 415265000000], periods: ["FY2024", "FY2025"] },
      ],
      cashflow: [
        { label: "Net cash from operating activities", unit: 'usd', values: [101746000000, 125299000000, 164713000000] },
        { label: "Capital expenditures", unit: 'usd', values: [32251000000, 52535000000, 91447000000] },
        { label: "Net cash from investing activities", unit: 'usd', values: [-27063000000, -45536000000, -120291000000] },
        { label: "Net cash from financing activities", unit: 'usd', values: [-72093000000, -79733000000, -37388000000] },
        { label: "Free cash flow", unit: 'usd', values: [69495000000, 72764000000, 73266000000] },
      ],
    },
  },
  {
    rank: 5,
    ticker: "BRK.B",
    name: "Berkshire Hathaway Inc.",
    spineName: "Berkshire Hathaway",
    sector: "FINANCE",
    flag: "US \u00b7 FINANCE",
    filterGroup: "FINANCIALS",
    fiscalYearEnd: "12-31",
    filingDate: "2026-03-02",
    filingUrl: "https://www.sec.gov/Archives/edgar/data/1067983/000119312526083899/0001193125-26-083899-index.html",
    years: ["FY2023", "FY2024", "FY2025"],
    logoUrl: "https://upload.wikimedia.org/wikipedia/commons/6/6e/Berkshire-Hathaway-Logo.svg",
    spineTone: "#5E3230",
    segments: [
      { label: "Insurance, corporate and other", revenueUsd: 108390000000 },
      { label: "Manufacturing", revenueUsd: 78390000000 },
      { label: "McLane", revenueUsd: 50215000000 },
      { label: "Service and retailing", revenueUsd: 42560000000 },
      { label: "Pilot Travel Centers", revenueUsd: 42166000000 },
      { label: "Berkshire Hathaway Energy", revenueUsd: 26282000000 },
      { label: "BNSF", revenueUsd: 23441000000 },
    ],
    statements: {
      income: [
        { label: "Total revenues", unit: 'usd', values: [364482000000, 371433000000, 371444000000] },
        { label: "Total costs and expenses", unit: 'usd', values: [321144000000, 315697000000, 318473000000] },
        { label: "Net earnings", unit: 'usd', values: [96223000000, 88995000000, 66968000000] },
      ],
      balance: [
        { label: "Total assets", unit: 'usd', values: [1153881000000, 1222176000000], periods: ["FY2024", "FY2025"] },
        { label: "Total liabilities", unit: 'usd', values: [502226000000, 502473000000], periods: ["FY2024", "FY2025"] },
        { label: "Total stockholders' equity", unit: 'usd', values: [649368000000, 717419000000], periods: ["FY2024", "FY2025"] },
        { label: "Total equity incl. noncontrolling interests", unit: 'usd', values: [651655000000, 719703000000], periods: ["FY2024", "FY2025"] },
      ],
      cashflow: [
        { label: "Net cash from operating activities", unit: 'usd', values: [49196000000, 30592000000, 45969000000] },
        { label: "Capital expenditures", unit: 'usd', values: [19409000000, 18976000000, 20927000000] },
        { label: "Net cash from investing activities", unit: 'usd', values: [-32663000000, -10287000000, -44487000000] },
        { label: "Net cash from financing activities", unit: 'usd', values: [-14405000000, -10360000000, 2233000000] },
        { label: "Free cash flow", unit: 'usd', values: [29787000000, 11616000000, 25042000000] },
      ],
    },
  },
  {
    rank: 6,
    ticker: "MSFT",
    name: "Microsoft Corporation",
    spineName: "Microsoft",
    sector: "CLOUD/AI",
    flag: "US \u00b7 CLOUD/AI",
    filterGroup: "CLOUD & AI",
    fiscalYearEnd: "06-30",
    filingDate: "2026-07-29",
    filingUrl: "https://www.sec.gov/Archives/edgar/data/789019/000119312526323660/0001193125-26-323660-index.html",
    years: ["FY2024", "FY2025", "FY2026"],
    logoUrl: "https://upload.wikimedia.org/wikipedia/commons/4/44/Microsoft_logo.svg",
    spineTone: "#37455A",
    segments: [
      { label: "Productivity & Business Processes", revenueUsd: 139996000000 },
      { label: "Intelligent Cloud", revenueUsd: 137791000000 },
      { label: "More Personal Computing", revenueUsd: 54052000000 },
    ],
    statements: {
      income: [
        { label: "Total revenue", unit: 'usd', values: [245122000000, 281724000000, 331839000000] },
        { label: "Cost of revenue", unit: 'usd', values: [74114000000, 87831000000, 106374000000] },
        { label: "Gross profit", unit: 'usd', values: [171008000000, 193893000000, 225465000000] },
        { label: "Research and development", unit: 'usd', values: [29510000000, 32488000000, 35562000000] },
        { label: "Sales and marketing", unit: 'usd', values: [24456000000, 25654000000, 26710000000] },
        { label: "General and administrative", unit: 'usd', values: [7609000000, 7223000000, 7956000000] },
        { label: "Operating income", unit: 'usd', values: [109433000000, 128528000000, 155237000000] },
        { label: "Net income", unit: 'usd', values: [88136000000, 101832000000, 133749000000] },
        { label: "Diluted EPS", unit: 'eps', values: [11.8, 13.64, 17.95] },
      ],
      balance: [
        { label: "Cash and cash equivalents", unit: 'usd', values: [30242000000, 20935000000], periods: ["FY2025", "FY2026"] },
        { label: "Total current assets", unit: 'usd', values: [191131000000, 207710000000], periods: ["FY2025", "FY2026"] },
        { label: "Total assets", unit: 'usd', values: [619003000000, 758376000000], periods: ["FY2025", "FY2026"] },
        { label: "Total current liabilities", unit: 'usd', values: [141218000000, 168825000000], periods: ["FY2025", "FY2026"] },
        { label: "Long-term debt", unit: 'usd', values: [40152000000, 31067000000], periods: ["FY2025", "FY2026"] },
        { label: "Total liabilities", unit: 'usd', values: [275524000000, 315989000000], periods: ["FY2025", "FY2026"] },
        { label: "Total stockholders' equity", unit: 'usd', values: [343479000000, 442387000000], periods: ["FY2025", "FY2026"] },
      ],
      cashflow: [
        { label: "Net cash from operating activities", unit: 'usd', values: [118548000000, 136162000000, 182935000000] },
        { label: "Capital expenditures", unit: 'usd', values: [44477000000, 64551000000, 115948000000] },
        { label: "Net cash from investing activities", unit: 'usd', values: [-96970000000, -72599000000, -139500000000] },
        { label: "Net cash from financing activities", unit: 'usd', values: [-37757000000, -51699000000, -52546000000] },
        { label: "Free cash flow", unit: 'usd', values: [74071000000, 71611000000, 66987000000] },
      ],
    },
  },
  {
    rank: 7,
    ticker: "NVDA",
    name: "NVIDIA Corporation",
    spineName: "NVIDIA",
    sector: "AI/SEMI",
    flag: "US \u00b7 AI/SEMI",
    filterGroup: "SEMICONDUCTORS",
    fiscalYearEnd: "01-31",
    filingDate: "2026-02-25",
    filingUrl: "https://www.sec.gov/Archives/edgar/data/1045810/000104581026000021/0001045810-26-000021-index.html",
    years: ["FY2024", "FY2025", "FY2026"],
    logoUrl: "https://upload.wikimedia.org/wikipedia/commons/a/a4/NVIDIA_logo.svg",
    spineTone: "#4C5B43",
    segments: [
      { label: "Compute & Networking", revenueUsd: 193479000000 },
      { label: "Graphics", revenueUsd: 22459000000 },
    ],
    statements: {
      income: [
        { label: "Total revenue", unit: 'usd', values: [60922000000, 130497000000, 215938000000] },
        { label: "Cost of revenue", unit: 'usd', values: [16621000000, 32639000000, 62475000000] },
        { label: "Gross profit", unit: 'usd', values: [44301000000, 97858000000, 153463000000] },
        { label: "Research and development", unit: 'usd', values: [8675000000, 12914000000, 18497000000] },
        { label: "Selling, general and administrative", unit: 'usd', values: [2654000000, 3491000000, 4579000000] },
        { label: "Operating income", unit: 'usd', values: [32972000000, 81453000000, 130387000000] },
        { label: "Net income", unit: 'usd', values: [29760000000, 72880000000, 120067000000] },
        { label: "Diluted EPS", unit: 'eps', values: [1.19, 2.94, 4.9] },
      ],
      balance: [
        { label: "Cash and cash equivalents", unit: 'usd', values: [8589000000, 10605000000], periods: ["FY2025", "FY2026"] },
        { label: "Total current assets", unit: 'usd', values: [80126000000, 125605000000], periods: ["FY2025", "FY2026"] },
        { label: "Total assets", unit: 'usd', values: [111601000000, 206803000000], periods: ["FY2025", "FY2026"] },
        { label: "Total current liabilities", unit: 'usd', values: [18047000000, 32163000000], periods: ["FY2025", "FY2026"] },
        { label: "Long-term debt", unit: 'usd', values: [8463000000, 7469000000], periods: ["FY2025", "FY2026"] },
        { label: "Total liabilities", unit: 'usd', values: [32274000000, 49510000000], periods: ["FY2025", "FY2026"] },
        { label: "Total stockholders' equity", unit: 'usd', values: [79327000000, 157293000000], periods: ["FY2025", "FY2026"] },
      ],
      cashflow: [
        { label: "Net cash from operating activities", unit: 'usd', values: [28090000000, 64089000000, 102718000000] },
        { label: "Capital expenditures", unit: 'usd', values: [1069000000, 3236000000, 6042000000] },
        { label: "Net cash from investing activities", unit: 'usd', values: [-10566000000, -20421000000, -52228000000] },
        { label: "Net cash from financing activities", unit: 'usd', values: [-13633000000, -42359000000, -48474000000] },
        { label: "Free cash flow", unit: 'usd', values: [27021000000, 60853000000, 96676000000] },
      ],
    },
  },
  {
    rank: 8,
    ticker: "META",
    name: "Meta Platforms, Inc.",
    spineName: "Meta",
    sector: "TECH",
    flag: "US \u00b7 TECH",
    filterGroup: "BIG TECH",
    fiscalYearEnd: "12-31",
    filingDate: "2026-01-29",
    filingUrl: "https://www.sec.gov/Archives/edgar/data/1326801/000162828026003942/0001628280-26-003942-index.html",
    years: ["FY2023", "FY2024", "FY2025"],
    logoUrl: "https://upload.wikimedia.org/wikipedia/commons/7/7b/Meta_Platforms_Inc._logo.svg",
    spineTone: "#39585A",
    segments: [
      { label: "Family of Apps", revenueUsd: 198759000000 },
      { label: "Reality Labs", revenueUsd: 2207000000 },
    ],
    statements: {
      income: [
        { label: "Total revenue", unit: 'usd', values: [134902000000, 164501000000, 200966000000] },
        { label: "Cost of revenue", unit: 'usd', values: [25959000000, 30161000000, 36175000000] },
        { label: "Research and development", unit: 'usd', values: [38483000000, 43873000000, 57372000000] },
        { label: "Sales and marketing", unit: 'usd', values: [12301000000, 11347000000, 11991000000] },
        { label: "General and administrative", unit: 'usd', values: [11408000000, 9740000000, 12152000000] },
        { label: "Operating income", unit: 'usd', values: [46751000000, 69380000000, 83276000000] },
        { label: "Net income", unit: 'usd', values: [39098000000, 62360000000, 60458000000] },
        { label: "Diluted EPS", unit: 'eps', values: [14.87, 23.86, 23.49] },
      ],
      balance: [
        { label: "Cash and cash equivalents", unit: 'usd', values: [43889000000, 35873000000], periods: ["FY2024", "FY2025"] },
        { label: "Total current assets", unit: 'usd', values: [100045000000, 108722000000], periods: ["FY2024", "FY2025"] },
        { label: "Total assets", unit: 'usd', values: [276054000000, 366021000000], periods: ["FY2024", "FY2025"] },
        { label: "Total current liabilities", unit: 'usd', values: [33596000000, 41836000000], periods: ["FY2024", "FY2025"] },
        { label: "Long-term debt", unit: 'usd', values: [28826000000, 58744000000], periods: ["FY2024", "FY2025"] },
        { label: "Total liabilities", unit: 'usd', values: [93417000000, 148778000000], periods: ["FY2024", "FY2025"] },
        { label: "Total stockholders' equity", unit: 'usd', values: [182637000000, 217243000000], periods: ["FY2024", "FY2025"] },
      ],
      cashflow: [
        { label: "Net cash from operating activities", unit: 'usd', values: [71113000000, 91328000000, 115800000000] },
        { label: "Capital expenditures", unit: 'usd', values: [27045000000, 37256000000, 69691000000] },
        { label: "Net cash from investing activities", unit: 'usd', values: [-24495000000, -47150000000, -102003000000] },
        { label: "Net cash from financing activities", unit: 'usd', values: [-19500000000, -40781000000, -20370000000] },
        { label: "Free cash flow", unit: 'usd', values: [44068000000, 54072000000, 46109000000] },
      ],
    },
  },
  {
    rank: 9,
    ticker: "JPM",
    name: "JPMorgan Chase & Co.",
    spineName: "JPMorgan Chase",
    sector: "FINANCE",
    flag: "US \u00b7 FINANCE",
    filterGroup: "FINANCIALS",
    fiscalYearEnd: "12-31",
    filingDate: "2026-02-13",
    filingUrl: "https://www.sec.gov/Archives/edgar/data/19617/000162828026008131/0001628280-26-008131-index.html",
    years: ["FY2023", "FY2024", "FY2025"],
    logoUrl: "https://upload.wikimedia.org/wikipedia/commons/c/c9/Logo_of_JPMorganChase_2024.svg",
    spineTone: "#4A4238",
    segments: [
      { label: "Commercial & Investment Bank", revenueUsd: 78454000000 },
      { label: "Consumer & Community Banking", revenueUsd: 76029000000 },
      { label: "Asset & Wealth Management", revenueUsd: 24073000000 },
      { label: "Corporate", revenueUsd: 7025000000 },
    ],
    statements: {
      income: [
        { label: "Total net revenue", unit: 'usd', values: [158104000000, 177556000000, 182447000000] },
        { label: "Noninterest expense", unit: 'usd', values: [87172000000, 91797000000, 95640000000] },
        { label: "Income before income taxes", unit: 'usd', values: [61612000000, 75081000000, 72595000000] },
        { label: "Net income", unit: 'usd', values: [49552000000, 58471000000, 57048000000] },
        { label: "Diluted EPS", unit: 'eps', values: [16.23, 19.75, 20.02] },
      ],
      balance: [
        { label: "Total assets", unit: 'usd', values: [4002814000000, 4424900000000], periods: ["FY2024", "FY2025"] },
        { label: "Deposits", unit: 'usd', values: [2406032000000, 2559320000000], periods: ["FY2024", "FY2025"] },
        { label: "Total liabilities", unit: 'usd', values: [3658056000000, 4062462000000], periods: ["FY2024", "FY2025"] },
        { label: "Total stockholders' equity", unit: 'usd', values: [344758000000, 362438000000], periods: ["FY2024", "FY2025"] },
      ],
      cashflow: [
        { label: "Net cash from operating activities", unit: 'usd', values: [12974000000, -42012000000, -147782000000] },
        { label: "Net cash from investing activities", unit: 'usd', values: [67643000000, -163403000000, -265565000000] },
        { label: "Net cash from financing activities", unit: 'usd', values: [-25571000000, 63447000000, 269533000000] },
      ],
    },
  },
  {
    rank: 10,
    ticker: "TSLA",
    name: "Tesla, Inc.",
    spineName: "Tesla",
    sector: "AUTO",
    flag: "US \u00b7 AUTO",
    filterGroup: "AUTOMOTIVE",
    fiscalYearEnd: "12-31",
    filingDate: "2026-01-29",
    filingUrl: "https://www.sec.gov/Archives/edgar/data/1318605/000162828026003952/0001628280-26-003952-index.html",
    years: ["FY2023", "FY2024", "FY2025"],
    logoUrl: "https://upload.wikimedia.org/wikipedia/commons/6/62/Tesla_Motors_Logo.svg",
    spineTone: "#63383E",
    segments: [
      { label: "Automotive", revenueUsd: 82056000000 },
      { label: "Energy generation & storage", revenueUsd: 12771000000 },
    ],
    statements: {
      income: [
        { label: "Total revenue", unit: 'usd', values: [96773000000, 97690000000, 94827000000] },
        { label: "Cost of revenue", unit: 'usd', values: [79113000000, 80240000000, 77733000000] },
        { label: "Gross profit", unit: 'usd', values: [17660000000, 17450000000, 17094000000] },
        { label: "Research and development", unit: 'usd', values: [3969000000, 4540000000, 6411000000] },
        { label: "Selling, general and administrative", unit: 'usd', values: [4800000000, 5150000000, 5834000000] },
        { label: "Operating income", unit: 'usd', values: [8891000000, 7076000000, 4355000000] },
        { label: "Net income", unit: 'usd', values: [14997000000, 7091000000, 3794000000] },
        { label: "Diluted EPS", unit: 'eps', values: [4.3, 2.04, 1.08] },
      ],
      balance: [
        { label: "Cash and cash equivalents", unit: 'usd', values: [16139000000, 16513000000], periods: ["FY2024", "FY2025"] },
        { label: "Total current assets", unit: 'usd', values: [58360000000, 68642000000], periods: ["FY2024", "FY2025"] },
        { label: "Total assets", unit: 'usd', values: [122070000000, 137806000000], periods: ["FY2024", "FY2025"] },
        { label: "Total current liabilities", unit: 'usd', values: [28821000000, 31714000000], periods: ["FY2024", "FY2025"] },
        { label: "Long-term debt", unit: 'usd', values: [5535000000, 6584000000], periods: ["FY2024", "FY2025"] },
        { label: "Total liabilities", unit: 'usd', values: [48390000000, 54941000000], periods: ["FY2024", "FY2025"] },
        { label: "Total stockholders' equity", unit: 'usd', values: [72913000000, 82137000000], periods: ["FY2024", "FY2025"] },
        { label: "Total equity incl. noncontrolling interests", unit: 'usd', values: [73617000000, 82807000000], periods: ["FY2024", "FY2025"] },
      ],
      cashflow: [
        { label: "Net cash from operating activities", unit: 'usd', values: [13256000000, 14923000000, 14747000000] },
        { label: "Capital expenditures", unit: 'usd', values: [8899000000, 11342000000, 8527000000] },
        { label: "Net cash from investing activities", unit: 'usd', values: [-15584000000, -18787000000, -15478000000] },
        { label: "Net cash from financing activities", unit: 'usd', values: [2589000000, 3853000000, 1139000000] },
        { label: "Free cash flow", unit: 'usd', values: [4357000000, 3581000000, 6220000000] },
      ],
    },
  },
];

export function getFiling(ticker: string): Filing | undefined {
  return FILINGS.find((f) => f.ticker === ticker);
}

export function revenueRow(f: Filing): StatementRow {
  const row = f.statements.income.find(
    (r) => r.unit === 'usd' && /total/i.test(r.label) && /revenue/i.test(r.label),
  );
  if (!row) throw new Error(`No revenue row for ${f.ticker}`);
  return row;
}

export function netIncomeRow(f: Filing): StatementRow | undefined {
  return f.statements.income.find((r) => r.label === 'Net income' || r.label === 'Net earnings');
}

export function epsRow(f: Filing): StatementRow | undefined {
  return f.statements.income.find((r) => r.unit === 'eps');
}

export function freeCashFlowRow(f: Filing): StatementRow | undefined {
  return f.statements.cashflow.find((r) => r.label === 'Free cash flow');
}

export function latestRevenue(f: Filing): number {
  const v = revenueRow(f).values;
  return v[v.length - 1];
}

export function latestNetIncome(f: Filing): number | undefined {
  const row = netIncomeRow(f);
  if (!row) return undefined;
  return row.values[row.values.length - 1];
}

export function latestYear(f: Filing): string {
  return f.years[f.years.length - 1];
}

/** Previous / next volume by rank; undefined at the ends of the shelf. */
export function adjacentFilings(f: Filing): { prev?: Filing; next?: Filing } {
  return {
    prev: FILINGS.find((x) => x.rank === f.rank - 1),
    next: FILINGS.find((x) => x.rank === f.rank + 1),
  };
}

export const FILTERS: Array<{ id: FilterGroup | 'ALL'; label: string }> = [
  { id: 'ALL', label: 'ALL (10)' },
  { id: 'BIG TECH', label: 'BIG TECH' },
  { id: 'SEMICONDUCTORS', label: 'SEMICONDUCTORS' },
  { id: 'CLOUD & AI', label: 'CLOUD & AI' },
  { id: 'RETAIL', label: 'RETAIL' },
  { id: 'FINANCIALS', label: 'FINANCIALS' },
  { id: 'AUTOMOTIVE', label: 'AUTOMOTIVE' },
];

