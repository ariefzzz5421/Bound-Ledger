/* ============================================================
   Bound Ledger — financial statements data
   Extracted from SEC EDGAR Form 10-K filings (see
   financials.json / edgar_extract.py for provenance).
   Values are USD millions; Diluted EPS in USD.
   ============================================================ */
window.FINANCIALS = {
 "AMZN": {
  "periodEnds": [
   "2023-12-31",
   "2024-12-31",
   "2025-12-31"
  ],
  "fiscalYears": [
   2023,
   2024,
   2025
  ],
  "income": [
   {
    "key": "revenue",
    "label": "Revenue",
    "concept": "RevenueFromContractWithCustomerExcludingAssessedTax",
    "values": [
     574785,
     637959,
     716924
    ]
   },
   {
    "key": "costOfRevenue",
    "label": "Cost of revenue",
    "concept": "CostOfGoodsAndServicesSold",
    "values": [
     304739,
     326288,
     356414
    ]
   },
   {
    "key": "grossProfit",
    "label": "Gross profit",
    "concept": null,
    "values": [
     null,
     null,
     null
    ]
   },
   {
    "key": "rd",
    "label": "Research & development",
    "concept": null,
    "values": [
     null,
     null,
     null
    ]
   },
   {
    "key": "sga",
    "label": "Selling, general & administrative",
    "concept": null,
    "values": [
     null,
     null,
     null
    ]
   },
   {
    "key": "operatingIncome",
    "label": "Operating income",
    "concept": "OperatingIncomeLoss",
    "values": [
     36852,
     68593,
     79975
    ]
   },
   {
    "key": "pretax",
    "label": "Income before taxes",
    "concept": "IncomeLossFromContinuingOperationsBeforeIncomeTaxesMinorityInterestAndIncomeLossFromEquityMethodInvestments",
    "values": [
     37557,
     68614,
     97311
    ]
   },
   {
    "key": "tax",
    "label": "Income tax expense",
    "concept": "IncomeTaxExpenseBenefit",
    "values": [
     7120,
     9265,
     19087
    ]
   },
   {
    "key": "netIncome",
    "label": "Net income",
    "concept": "NetIncomeLoss",
    "values": [
     30425,
     59248,
     77670
    ]
   },
   {
    "key": "epsDiluted",
    "label": "Diluted EPS",
    "concept": "EarningsPerShareDiluted",
    "values": [
     2.9,
     5.53,
     7.17
    ]
   }
  ],
  "balance": [
   {
    "key": "cash",
    "label": "Cash & equivalents",
    "concept": "CashAndCashEquivalentsAtCarryingValue",
    "values": [
     73387,
     78779,
     86810
    ]
   },
   {
    "key": "shortTermInvestments",
    "label": "Short-term investments",
    "concept": "MarketableSecuritiesCurrent",
    "values": [
     13393,
     22423,
     36219
    ]
   },
   {
    "key": "receivables",
    "label": "Accounts receivable",
    "concept": "AccountsReceivableNetCurrent",
    "values": [
     52253,
     55451,
     67729
    ]
   },
   {
    "key": "inventory",
    "label": "Inventory",
    "concept": "InventoryNet",
    "values": [
     33318,
     34214,
     38325
    ]
   },
   {
    "key": "totalCurrentAssets",
    "label": "Total current assets",
    "concept": "AssetsCurrent",
    "values": [
     172351,
     190867,
     229083
    ]
   },
   {
    "key": "ppe",
    "label": "Property & equipment, net",
    "concept": "PropertyPlantAndEquipmentNet",
    "values": [
     null,
     252665,
     357025
    ]
   },
   {
    "key": "totalAssets",
    "label": "Total assets",
    "concept": "Assets",
    "values": [
     527854,
     624894,
     818042
    ]
   },
   {
    "key": "payables",
    "label": "Accounts payable",
    "concept": "AccountsPayableCurrent",
    "values": [
     84981,
     94363,
     121909
    ]
   },
   {
    "key": "totalCurrentLiabilities",
    "label": "Total current liabilities",
    "concept": "LiabilitiesCurrent",
    "values": [
     164917,
     179431,
     218005
    ]
   },
   {
    "key": "longTermDebt",
    "label": "Long-term debt",
    "concept": "LongTermDebtNoncurrent",
    "values": [
     58314,
     52623,
     65648
    ]
   },
   {
    "key": "totalLiabilities",
    "label": "Total liabilities",
    "concept": null,
    "values": [
     null,
     null,
     null
    ]
   },
   {
    "key": "totalEquity",
    "label": "Total equity",
    "concept": "StockholdersEquity",
    "values": [
     201875,
     285970,
     411065
    ]
   }
  ],
  "cashflow": [
   {
    "key": "operatingCashFlow",
    "label": "Operating cash flow",
    "concept": "NetCashProvidedByUsedInOperatingActivities",
    "values": [
     84946,
     115877,
     139514
    ]
   },
   {
    "key": "capex",
    "label": "Capital expenditures",
    "concept": "PaymentsToAcquireProductiveAssets",
    "values": [
     52729,
     82999,
     131819
    ]
   },
   {
    "key": "investingCashFlow",
    "label": "Investing cash flow",
    "concept": "NetCashProvidedByUsedInInvestingActivities",
    "values": [
     -49833,
     -94342,
     -142545
    ]
   },
   {
    "key": "financingCashFlow",
    "label": "Financing cash flow",
    "concept": "NetCashProvidedByUsedInFinancingActivities",
    "values": [
     -15879,
     -11812,
     9661
    ]
   },
   {
    "key": "dividends",
    "label": "Dividends paid",
    "concept": null,
    "values": [
     null,
     null,
     null
    ]
   },
   {
    "key": "buybacks",
    "label": "Share repurchases",
    "concept": "PaymentsForRepurchaseOfCommonStock",
    "values": [
     0,
     0,
     null
    ]
   },
   {
    "key": "freeCashFlow",
    "label": "Free cash flow (derived)",
    "concept": "derived: operatingCashFlow - capex",
    "values": [
     32217,
     32878,
     7695
    ]
   }
  ]
 },
 "WMT": {
  "periodEnds": [
   "2024-01-31",
   "2025-01-31",
   "2026-01-31"
  ],
  "fiscalYears": [
   2024,
   2025,
   2026
  ],
  "income": [
   {
    "key": "revenue",
    "label": "Revenue",
    "concept": "Revenues",
    "values": [
     648125,
     680985,
     713163
    ]
   },
   {
    "key": "costOfRevenue",
    "label": "Cost of revenue",
    "concept": "CostOfRevenue",
    "values": [
     490142,
     511753,
     535395
    ]
   },
   {
    "key": "grossProfit",
    "label": "Gross profit",
    "concept": null,
    "values": [
     null,
     null,
     null
    ]
   },
   {
    "key": "rd",
    "label": "Research & development",
    "concept": null,
    "values": [
     null,
     null,
     null
    ]
   },
   {
    "key": "sga",
    "label": "Selling, general & administrative",
    "concept": "SellingGeneralAndAdministrativeExpense",
    "values": [
     130971,
     139884,
     147943
    ]
   },
   {
    "key": "operatingIncome",
    "label": "Operating income",
    "concept": "OperatingIncomeLoss",
    "values": [
     27012,
     29348,
     29825
    ]
   },
   {
    "key": "pretax",
    "label": "Income before taxes",
    "concept": "IncomeLossFromContinuingOperationsBeforeIncomeTaxesExtraordinaryItemsNoncontrollingInterest",
    "values": [
     21848,
     26309,
     29469
    ]
   },
   {
    "key": "tax",
    "label": "Income tax expense",
    "concept": "IncomeTaxExpenseBenefit",
    "values": [
     5578,
     6152,
     7199
    ]
   },
   {
    "key": "netIncome",
    "label": "Net income",
    "concept": "NetIncomeLoss",
    "values": [
     15511,
     19436,
     21893
    ]
   },
   {
    "key": "epsDiluted",
    "label": "Diluted EPS",
    "concept": "EarningsPerShareDiluted",
    "values": [
     1.91,
     2.41,
     2.73
    ]
   }
  ],
  "balance": [
   {
    "key": "cash",
    "label": "Cash & equivalents",
    "concept": "CashAndCashEquivalentsAtCarryingValue",
    "values": [
     9867,
     9037,
     10727
    ]
   },
   {
    "key": "shortTermInvestments",
    "label": "Short-term investments",
    "concept": null,
    "values": [
     null,
     null,
     null
    ]
   },
   {
    "key": "receivables",
    "label": "Accounts receivable",
    "concept": null,
    "values": [
     null,
     null,
     null
    ]
   },
   {
    "key": "inventory",
    "label": "Inventory",
    "concept": "InventoryNet",
    "values": [
     54892,
     56435,
     58851
    ]
   },
   {
    "key": "totalCurrentAssets",
    "label": "Total current assets",
    "concept": "AssetsCurrent",
    "values": [
     76877,
     79458,
     84874
    ]
   },
   {
    "key": "ppe",
    "label": "Property & equipment, net",
    "concept": "PropertyPlantAndEquipmentNet",
    "values": [
     110810,
     119993,
     136083
    ]
   },
   {
    "key": "totalAssets",
    "label": "Total assets",
    "concept": "Assets",
    "values": [
     252399,
     260823,
     284668
    ]
   },
   {
    "key": "payables",
    "label": "Accounts payable",
    "concept": "AccountsPayableCurrent",
    "values": [
     56812,
     58666,
     63061
    ]
   },
   {
    "key": "totalCurrentLiabilities",
    "label": "Total current liabilities",
    "concept": "LiabilitiesCurrent",
    "values": [
     92415,
     96584,
     107469
    ]
   },
   {
    "key": "longTermDebt",
    "label": "Long-term debt",
    "concept": "LongTermDebtNoncurrent",
    "values": [
     36132,
     33401,
     34624
    ]
   },
   {
    "key": "totalLiabilities",
    "label": "Total liabilities",
    "concept": null,
    "values": [
     null,
     null,
     null
    ]
   },
   {
    "key": "totalEquity",
    "label": "Total equity",
    "concept": "StockholdersEquityIncludingPortionAttributableToNoncontrollingInterest",
    "values": [
     90349,
     97421,
     105887
    ]
   }
  ],
  "cashflow": [
   {
    "key": "operatingCashFlow",
    "label": "Operating cash flow",
    "concept": "NetCashProvidedByUsedInOperatingActivities",
    "values": [
     35726,
     36443,
     41565
    ]
   },
   {
    "key": "capex",
    "label": "Capital expenditures",
    "concept": "PaymentsToAcquirePropertyPlantAndEquipment",
    "values": [
     20606,
     23783,
     26642
    ]
   },
   {
    "key": "investingCashFlow",
    "label": "Investing cash flow",
    "concept": "NetCashProvidedByUsedInInvestingActivities",
    "values": [
     -21287,
     -21379,
     -26350
    ]
   },
   {
    "key": "financingCashFlow",
    "label": "Financing cash flow",
    "concept": "NetCashProvidedByUsedInFinancingActivities",
    "values": [
     -13414,
     -14822,
     -13553
    ]
   },
   {
    "key": "dividends",
    "label": "Dividends paid",
    "concept": "PaymentsOfDividendsCommonStock",
    "values": [
     6140,
     6688,
     7507
    ]
   },
   {
    "key": "buybacks",
    "label": "Share repurchases",
    "concept": "PaymentsForRepurchaseOfCommonStock",
    "values": [
     2779,
     4494,
     8088
    ]
   },
   {
    "key": "freeCashFlow",
    "label": "Free cash flow (derived)",
    "concept": "derived: operatingCashFlow - capex",
    "values": [
     15120,
     12660,
     14923
    ]
   }
  ]
 },
 "AAPL": {
  "periodEnds": [
   "2024-09-28",
   "2025-09-27",
   "2026-09-26"
  ],
  "fiscalYears": [
   2024,
   2025,
   2026
  ],
  "income": [
   {
    "key": "revenue",
    "label": "Revenue",
    "concept": "RevenueFromContractWithCustomerExcludingAssessedTax",
    "values": [
     391035,
     416161,
     478834
    ]
   },
   {
    "key": "costOfRevenue",
    "label": "Cost of revenue",
    "concept": "CostOfGoodsAndServicesSold",
    "values": [
     210352,
     220960,
     245232
    ]
   },
   {
    "key": "grossProfit",
    "label": "Gross profit",
    "concept": "GrossProfit",
    "values": [
     180683,
     195201,
     233602
    ]
   },
   {
    "key": "rd",
    "label": "Research & development",
    "concept": "ResearchAndDevelopmentExpense",
    "values": [
     31370,
     34550,
     45765
    ]
   },
   {
    "key": "sga",
    "label": "Selling, general & administrative",
    "concept": "SellingGeneralAndAdministrativeExpense",
    "values": [
     26097,
     27601,
     29774
    ]
   },
   {
    "key": "operatingIncome",
    "label": "Operating income",
    "concept": "OperatingIncomeLoss",
    "values": [
     123216,
     133050,
     158063
    ]
   },
   {
    "key": "pretax",
    "label": "Income before taxes",
    "concept": "IncomeLossFromContinuingOperationsBeforeIncomeTaxesExtraordinaryItemsNoncontrollingInterest",
    "values": [
     123485,
     132729,
     159237
    ]
   },
   {
    "key": "tax",
    "label": "Income tax expense",
    "concept": "IncomeTaxExpenseBenefit",
    "values": [
     29749,
     20719,
     27062
    ]
   },
   {
    "key": "netIncome",
    "label": "Net income",
    "concept": "NetIncomeLoss",
    "values": [
     93736,
     112010,
     132175
    ]
   },
   {
    "key": "epsDiluted",
    "label": "Diluted EPS",
    "concept": "EarningsPerShareDiluted",
    "values": [
     6.08,
     7.46,
     8.98
    ]
   }
  ],
  "balance": [
   {
    "key": "cash",
    "label": "Cash & equivalents",
    "concept": "CashAndCashEquivalentsAtCarryingValue",
    "values": [
     29943,
     35934,
     36305
    ]
   },
   {
    "key": "shortTermInvestments",
    "label": "Short-term investments",
    "concept": "MarketableSecuritiesCurrent",
    "values": [
     35228,
     18763,
     20417
    ]
   },
   {
    "key": "receivables",
    "label": "Accounts receivable",
    "concept": "AccountsReceivableNetCurrent",
    "values": [
     33410,
     39777,
     43817
    ]
   },
   {
    "key": "inventory",
    "label": "Inventory",
    "concept": "InventoryNet",
    "values": [
     7286,
     5718,
     14541
    ]
   },
   {
    "key": "totalCurrentAssets",
    "label": "Total current assets",
    "concept": "AssetsCurrent",
    "values": [
     152987,
     147957,
     173857
    ]
   },
   {
    "key": "ppe",
    "label": "Property & equipment, net",
    "concept": "PropertyPlantAndEquipmentNet",
    "values": [
     45680,
     49834,
     52084
    ]
   },
   {
    "key": "totalAssets",
    "label": "Total assets",
    "concept": "Assets",
    "values": [
     364980,
     359241,
     404548
    ]
   },
   {
    "key": "payables",
    "label": "Accounts payable",
    "concept": "AccountsPayableCurrent",
    "values": [
     68960,
     69860,
     82252
    ]
   },
   {
    "key": "totalCurrentLiabilities",
    "label": "Total current liabilities",
    "concept": "LiabilitiesCurrent",
    "values": [
     176392,
     165631,
     169915
    ]
   },
   {
    "key": "longTermDebt",
    "label": "Long-term debt",
    "concept": "LongTermDebtNoncurrent",
    "values": [
     85750,
     78328,
     68208
    ]
   },
   {
    "key": "totalLiabilities",
    "label": "Total liabilities",
    "concept": "Liabilities",
    "values": [
     308030,
     285508,
     292455
    ]
   },
   {
    "key": "totalEquity",
    "label": "Total equity",
    "concept": "StockholdersEquity",
    "values": [
     56950,
     73733,
     112093
    ]
   }
  ],
  "cashflow": [
   {
    "key": "operatingCashFlow",
    "label": "Operating cash flow",
    "concept": "NetCashProvidedByUsedInOperatingActivities",
    "values": [
     118254,
     111482,
     145097
    ]
   },
   {
    "key": "capex",
    "label": "Capital expenditures",
    "concept": "PaymentsToAcquirePropertyPlantAndEquipment",
    "values": [
     9447,
     12715,
     9041
    ]
   },
   {
    "key": "investingCashFlow",
    "label": "Investing cash flow",
    "concept": "NetCashProvidedByUsedInInvestingActivities",
    "values": [
     2935,
     15195,
     -17280
    ]
   },
   {
    "key": "financingCashFlow",
    "label": "Financing cash flow",
    "concept": "NetCashProvidedByUsedInFinancingActivities",
    "values": [
     -121983,
     -120686,
     -127446
    ]
   },
   {
    "key": "dividends",
    "label": "Dividends paid",
    "concept": "PaymentsOfDividends",
    "values": [
     15234,
     15421,
     15721
    ]
   },
   {
    "key": "buybacks",
    "label": "Share repurchases",
    "concept": "PaymentsForRepurchaseOfCommonStock",
    "values": [
     94949,
     90711,
     86390
    ]
   },
   {
    "key": "freeCashFlow",
    "label": "Free cash flow (derived)",
    "concept": "derived: operatingCashFlow - capex",
    "values": [
     108807,
     98767,
     136056
    ]
   }
  ]
 },
 "GOOGL": {
  "periodEnds": [
   "2023-12-31",
   "2024-12-31",
   "2025-12-31"
  ],
  "fiscalYears": [
   2023,
   2024,
   2025
  ],
  "income": [
   {
    "key": "revenue",
    "label": "Revenue",
    "concept": "Revenues",
    "values": [
     307394,
     350018,
     402836
    ]
   },
   {
    "key": "costOfRevenue",
    "label": "Cost of revenue",
    "concept": "CostOfRevenue",
    "values": [
     133332,
     146306,
     162535
    ]
   },
   {
    "key": "grossProfit",
    "label": "Gross profit",
    "concept": null,
    "values": [
     null,
     null,
     null
    ]
   },
   {
    "key": "rd",
    "label": "Research & development",
    "concept": "ResearchAndDevelopmentExpense",
    "values": [
     45427,
     49326,
     61087
    ]
   },
   {
    "key": "sga",
    "label": "Selling, general & administrative",
    "concept": null,
    "values": [
     null,
     null,
     null
    ]
   },
   {
    "key": "operatingIncome",
    "label": "Operating income",
    "concept": "OperatingIncomeLoss",
    "values": [
     84293,
     112390,
     129039
    ]
   },
   {
    "key": "pretax",
    "label": "Income before taxes",
    "concept": "IncomeLossFromContinuingOperationsBeforeIncomeTaxesExtraordinaryItemsNoncontrollingInterest",
    "values": [
     85717,
     119815,
     158826
    ]
   },
   {
    "key": "tax",
    "label": "Income tax expense",
    "concept": "IncomeTaxExpenseBenefit",
    "values": [
     11922,
     19697,
     26656
    ]
   },
   {
    "key": "netIncome",
    "label": "Net income",
    "concept": "NetIncomeLoss",
    "values": [
     73795,
     100118,
     132170
    ]
   },
   {
    "key": "epsDiluted",
    "label": "Diluted EPS",
    "concept": "EarningsPerShareDiluted",
    "values": [
     5.8,
     8.04,
     10.81
    ]
   }
  ],
  "balance": [
   {
    "key": "cash",
    "label": "Cash & equivalents",
    "concept": "CashAndCashEquivalentsAtCarryingValue",
    "values": [
     24048,
     23466,
     30708
    ]
   },
   {
    "key": "shortTermInvestments",
    "label": "Short-term investments",
    "concept": "MarketableSecuritiesCurrent",
    "values": [
     86868,
     72191,
     96135
    ]
   },
   {
    "key": "receivables",
    "label": "Accounts receivable",
    "concept": "AccountsReceivableNetCurrent",
    "values": [
     47964,
     52340,
     62886
    ]
   },
   {
    "key": "inventory",
    "label": "Inventory",
    "concept": null,
    "values": [
     null,
     null,
     null
    ]
   },
   {
    "key": "totalCurrentAssets",
    "label": "Total current assets",
    "concept": "AssetsCurrent",
    "values": [
     171530,
     163711,
     206038
    ]
   },
   {
    "key": "ppe",
    "label": "Property & equipment, net",
    "concept": "PropertyPlantAndEquipmentNet",
    "values": [
     134345,
     171036,
     null
    ]
   },
   {
    "key": "totalAssets",
    "label": "Total assets",
    "concept": "Assets",
    "values": [
     402392,
     450256,
     595281
    ]
   },
   {
    "key": "payables",
    "label": "Accounts payable",
    "concept": "AccountsPayableCurrent",
    "values": [
     7493,
     7987,
     12200
    ]
   },
   {
    "key": "totalCurrentLiabilities",
    "label": "Total current liabilities",
    "concept": "LiabilitiesCurrent",
    "values": [
     81814,
     89122,
     102745
    ]
   },
   {
    "key": "longTermDebt",
    "label": "Long-term debt",
    "concept": "LongTermDebtNoncurrent",
    "values": [
     11870,
     10883,
     46547
    ]
   },
   {
    "key": "totalLiabilities",
    "label": "Total liabilities",
    "concept": "Liabilities",
    "values": [
     119013,
     125172,
     180016
    ]
   },
   {
    "key": "totalEquity",
    "label": "Total equity",
    "concept": "StockholdersEquity",
    "values": [
     283379,
     325084,
     415265
    ]
   }
  ],
  "cashflow": [
   {
    "key": "operatingCashFlow",
    "label": "Operating cash flow",
    "concept": "NetCashProvidedByUsedInOperatingActivities",
    "values": [
     101746,
     125299,
     164713
    ]
   },
   {
    "key": "capex",
    "label": "Capital expenditures",
    "concept": "PaymentsToAcquirePropertyPlantAndEquipment",
    "values": [
     32251,
     52535,
     91447
    ]
   },
   {
    "key": "investingCashFlow",
    "label": "Investing cash flow",
    "concept": "NetCashProvidedByUsedInInvestingActivities",
    "values": [
     -27063,
     -45536,
     -120291
    ]
   },
   {
    "key": "financingCashFlow",
    "label": "Financing cash flow",
    "concept": "NetCashProvidedByUsedInFinancingActivities",
    "values": [
     -72093,
     -79733,
     -37388
    ]
   },
   {
    "key": "dividends",
    "label": "Dividends paid",
    "concept": "PaymentsOfDividends",
    "values": [
     0,
     7363,
     10049
    ]
   },
   {
    "key": "buybacks",
    "label": "Share repurchases",
    "concept": "PaymentsForRepurchaseOfCommonStock",
    "values": [
     61504,
     62222,
     45709
    ]
   },
   {
    "key": "freeCashFlow",
    "label": "Free cash flow (derived)",
    "concept": "derived: operatingCashFlow - capex",
    "values": [
     69495,
     72764,
     73266
    ]
   }
  ]
 },
 "BRK.B": {
  "periodEnds": [
   "2023-12-31",
   "2024-12-31",
   "2025-12-31"
  ],
  "fiscalYears": [
   2023,
   2024,
   2025
  ],
  "income": [
   {
    "key": "revenue",
    "label": "Revenue",
    "concept": "Revenues",
    "values": [
     364482,
     371433,
     371444
    ]
   },
   {
    "key": "costOfRevenue",
    "label": "Cost of revenue",
    "concept": null,
    "values": [
     null,
     null,
     null
    ]
   },
   {
    "key": "grossProfit",
    "label": "Gross profit",
    "concept": null,
    "values": [
     null,
     null,
     null
    ]
   },
   {
    "key": "rd",
    "label": "Research & development",
    "concept": null,
    "values": [
     null,
     null,
     null
    ]
   },
   {
    "key": "sga",
    "label": "Selling, general & administrative",
    "concept": null,
    "values": [
     null,
     null,
     null
    ]
   },
   {
    "key": "operatingIncome",
    "label": "Operating income",
    "concept": null,
    "values": [
     null,
     null,
     null
    ]
   },
   {
    "key": "pretax",
    "label": "Income before taxes",
    "concept": "IncomeLossFromContinuingOperationsBeforeIncomeTaxesExtraordinaryItemsNoncontrollingInterest",
    "values": [
     120166,
     110376,
     82459
    ]
   },
   {
    "key": "tax",
    "label": "Income tax expense",
    "concept": "IncomeTaxExpenseBenefit",
    "values": [
     23019,
     20815,
     15199
    ]
   },
   {
    "key": "netIncome",
    "label": "Net income",
    "concept": "NetIncomeLoss",
    "values": [
     96223,
     88995,
     66968
    ]
   },
   {
    "key": "epsDiluted",
    "label": "Diluted EPS",
    "concept": null,
    "values": [
     null,
     null,
     null
    ]
   }
  ],
  "balance": [
   {
    "key": "cash",
    "label": "Cash & equivalents",
    "concept": null,
    "values": [
     null,
     null,
     null
    ]
   },
   {
    "key": "shortTermInvestments",
    "label": "Short-term investments",
    "concept": null,
    "values": [
     null,
     null,
     null
    ]
   },
   {
    "key": "receivables",
    "label": "Accounts receivable",
    "concept": null,
    "values": [
     null,
     null,
     null
    ]
   },
   {
    "key": "inventory",
    "label": "Inventory",
    "concept": "InventoryNet",
    "values": [
     25856,
     24008,
     24424
    ]
   },
   {
    "key": "totalCurrentAssets",
    "label": "Total current assets",
    "concept": null,
    "values": [
     null,
     null,
     null
    ]
   },
   {
    "key": "ppe",
    "label": "Property & equipment, net",
    "concept": null,
    "values": [
     null,
     null,
     null
    ]
   },
   {
    "key": "totalAssets",
    "label": "Total assets",
    "concept": "Assets",
    "values": [
     1069978,
     1153881,
     1222176
    ]
   },
   {
    "key": "payables",
    "label": "Accounts payable",
    "concept": null,
    "values": [
     null,
     null,
     null
    ]
   },
   {
    "key": "totalCurrentLiabilities",
    "label": "Total current liabilities",
    "concept": null,
    "values": [
     null,
     null,
     null
    ]
   },
   {
    "key": "longTermDebt",
    "label": "Long-term debt",
    "concept": null,
    "values": [
     null,
     null,
     null
    ]
   },
   {
    "key": "totalLiabilities",
    "label": "Total liabilities",
    "concept": "Liabilities",
    "values": [
     499208,
     502226,
     502473
    ]
   },
   {
    "key": "totalEquity",
    "label": "Total equity",
    "concept": "StockholdersEquityIncludingPortionAttributableToNoncontrollingInterest",
    "values": [
     567509,
     651655,
     719703
    ]
   }
  ],
  "cashflow": [
   {
    "key": "operatingCashFlow",
    "label": "Operating cash flow",
    "concept": "NetCashProvidedByUsedInOperatingActivities",
    "values": [
     49196,
     30592,
     45969
    ]
   },
   {
    "key": "capex",
    "label": "Capital expenditures",
    "concept": "PaymentsToAcquirePropertyPlantAndEquipment",
    "values": [
     19409,
     18976,
     20927
    ]
   },
   {
    "key": "investingCashFlow",
    "label": "Investing cash flow",
    "concept": "NetCashProvidedByUsedInInvestingActivities",
    "values": [
     -32663,
     -10287,
     -44487
    ]
   },
   {
    "key": "financingCashFlow",
    "label": "Financing cash flow",
    "concept": "NetCashProvidedByUsedInFinancingActivities",
    "values": [
     -14405,
     -10360,
     2233
    ]
   },
   {
    "key": "dividends",
    "label": "Dividends paid",
    "concept": null,
    "values": [
     null,
     null,
     null
    ]
   },
   {
    "key": "buybacks",
    "label": "Share repurchases",
    "concept": "PaymentsForRepurchaseOfCommonStock",
    "values": [
     9171,
     2918,
     null
    ]
   },
   {
    "key": "freeCashFlow",
    "label": "Free cash flow (derived)",
    "concept": "derived: operatingCashFlow - capex",
    "values": [
     29787,
     11616,
     25042
    ]
   }
  ]
 },
 "MSFT": {
  "periodEnds": [
   "2024-06-30",
   "2025-06-30",
   "2026-06-30"
  ],
  "fiscalYears": [
   2024,
   2025,
   2026
  ],
  "income": [
   {
    "key": "revenue",
    "label": "Revenue",
    "concept": "RevenueFromContractWithCustomerExcludingAssessedTax",
    "values": [
     245122,
     281724,
     331839
    ]
   },
   {
    "key": "costOfRevenue",
    "label": "Cost of revenue",
    "concept": "CostOfGoodsAndServicesSold",
    "values": [
     74114,
     87831,
     106374
    ]
   },
   {
    "key": "grossProfit",
    "label": "Gross profit",
    "concept": "GrossProfit",
    "values": [
     171008,
     193893,
     225465
    ]
   },
   {
    "key": "rd",
    "label": "Research & development",
    "concept": "ResearchAndDevelopmentExpense",
    "values": [
     29510,
     32488,
     35562
    ]
   },
   {
    "key": "sga",
    "label": "Selling, general & administrative",
    "concept": null,
    "values": [
     null,
     null,
     null
    ]
   },
   {
    "key": "operatingIncome",
    "label": "Operating income",
    "concept": "OperatingIncomeLoss",
    "values": [
     109433,
     128528,
     155237
    ]
   },
   {
    "key": "pretax",
    "label": "Income before taxes",
    "concept": "IncomeLossFromContinuingOperationsBeforeIncomeTaxesExtraordinaryItemsNoncontrollingInterest",
    "values": [
     107787,
     123627,
     165934
    ]
   },
   {
    "key": "tax",
    "label": "Income tax expense",
    "concept": "IncomeTaxExpenseBenefit",
    "values": [
     19651,
     21795,
     32185
    ]
   },
   {
    "key": "netIncome",
    "label": "Net income",
    "concept": "NetIncomeLoss",
    "values": [
     88136,
     101832,
     133749
    ]
   },
   {
    "key": "epsDiluted",
    "label": "Diluted EPS",
    "concept": "EarningsPerShareDiluted",
    "values": [
     11.8,
     13.64,
     17.95
    ]
   }
  ],
  "balance": [
   {
    "key": "cash",
    "label": "Cash & equivalents",
    "concept": "CashAndCashEquivalentsAtCarryingValue",
    "values": [
     18315,
     30242,
     20935
    ]
   },
   {
    "key": "shortTermInvestments",
    "label": "Short-term investments",
    "concept": "ShortTermInvestments",
    "values": [
     57228,
     64323,
     55908
    ]
   },
   {
    "key": "receivables",
    "label": "Accounts receivable",
    "concept": "AccountsReceivableNetCurrent",
    "values": [
     56924,
     69905,
     80876
    ]
   },
   {
    "key": "inventory",
    "label": "Inventory",
    "concept": "InventoryNet",
    "values": [
     1246,
     938,
     1397
    ]
   },
   {
    "key": "totalCurrentAssets",
    "label": "Total current assets",
    "concept": "AssetsCurrent",
    "values": [
     159734,
     191131,
     207710
    ]
   },
   {
    "key": "ppe",
    "label": "Property & equipment, net",
    "concept": "PropertyPlantAndEquipmentNet",
    "values": [
     135591,
     204966,
     313076
    ]
   },
   {
    "key": "totalAssets",
    "label": "Total assets",
    "concept": "Assets",
    "values": [
     512163,
     619003,
     758376
    ]
   },
   {
    "key": "payables",
    "label": "Accounts payable",
    "concept": "AccountsPayableCurrent",
    "values": [
     21996,
     27724,
     42416
    ]
   },
   {
    "key": "totalCurrentLiabilities",
    "label": "Total current liabilities",
    "concept": "LiabilitiesCurrent",
    "values": [
     125286,
     141218,
     168825
    ]
   },
   {
    "key": "longTermDebt",
    "label": "Long-term debt",
    "concept": "LongTermDebtNoncurrent",
    "values": [
     42688,
     40152,
     31067
    ]
   },
   {
    "key": "totalLiabilities",
    "label": "Total liabilities",
    "concept": "Liabilities",
    "values": [
     243686,
     275524,
     315989
    ]
   },
   {
    "key": "totalEquity",
    "label": "Total equity",
    "concept": "StockholdersEquity",
    "values": [
     268477,
     343479,
     442387
    ]
   }
  ],
  "cashflow": [
   {
    "key": "operatingCashFlow",
    "label": "Operating cash flow",
    "concept": "NetCashProvidedByUsedInOperatingActivities",
    "values": [
     118548,
     136162,
     182935
    ]
   },
   {
    "key": "capex",
    "label": "Capital expenditures",
    "concept": "PaymentsToAcquirePropertyPlantAndEquipment",
    "values": [
     44477,
     64551,
     115948
    ]
   },
   {
    "key": "investingCashFlow",
    "label": "Investing cash flow",
    "concept": "NetCashProvidedByUsedInInvestingActivities",
    "values": [
     -96970,
     -72599,
     -139500
    ]
   },
   {
    "key": "financingCashFlow",
    "label": "Financing cash flow",
    "concept": "NetCashProvidedByUsedInFinancingActivities",
    "values": [
     -37757,
     -51699,
     -52546
    ]
   },
   {
    "key": "dividends",
    "label": "Dividends paid",
    "concept": "PaymentsOfDividendsCommonStock",
    "values": [
     21771,
     24082,
     26445
    ]
   },
   {
    "key": "buybacks",
    "label": "Share repurchases",
    "concept": "PaymentsForRepurchaseOfCommonStock",
    "values": [
     17254,
     18420,
     22271
    ]
   },
   {
    "key": "freeCashFlow",
    "label": "Free cash flow (derived)",
    "concept": "derived: operatingCashFlow - capex",
    "values": [
     74071,
     71611,
     66987
    ]
   }
  ]
 },
 "NVDA": {
  "periodEnds": [
   "2024-01-28",
   "2025-01-26",
   "2026-01-25"
  ],
  "fiscalYears": [
   2024,
   2025,
   2026
  ],
  "income": [
   {
    "key": "revenue",
    "label": "Revenue",
    "concept": "Revenues",
    "values": [
     60922,
     130497,
     215938
    ]
   },
   {
    "key": "costOfRevenue",
    "label": "Cost of revenue",
    "concept": "CostOfRevenue",
    "values": [
     16621,
     32639,
     62475
    ]
   },
   {
    "key": "grossProfit",
    "label": "Gross profit",
    "concept": "GrossProfit",
    "values": [
     44301,
     97858,
     153463
    ]
   },
   {
    "key": "rd",
    "label": "Research & development",
    "concept": "ResearchAndDevelopmentExpense",
    "values": [
     8675,
     12914,
     18497
    ]
   },
   {
    "key": "sga",
    "label": "Selling, general & administrative",
    "concept": "SellingGeneralAndAdministrativeExpense",
    "values": [
     2654,
     3491,
     4579
    ]
   },
   {
    "key": "operatingIncome",
    "label": "Operating income",
    "concept": "OperatingIncomeLoss",
    "values": [
     32972,
     81453,
     130387
    ]
   },
   {
    "key": "pretax",
    "label": "Income before taxes",
    "concept": "IncomeLossFromContinuingOperationsBeforeIncomeTaxesExtraordinaryItemsNoncontrollingInterest",
    "values": [
     33818,
     84026,
     141450
    ]
   },
   {
    "key": "tax",
    "label": "Income tax expense",
    "concept": "IncomeTaxExpenseBenefit",
    "values": [
     4058,
     11146,
     21383
    ]
   },
   {
    "key": "netIncome",
    "label": "Net income",
    "concept": "NetIncomeLoss",
    "values": [
     29760,
     72880,
     120067
    ]
   },
   {
    "key": "epsDiluted",
    "label": "Diluted EPS",
    "concept": "EarningsPerShareDiluted",
    "values": [
     1.19,
     2.94,
     4.9
    ]
   }
  ],
  "balance": [
   {
    "key": "cash",
    "label": "Cash & equivalents",
    "concept": "CashAndCashEquivalentsAtCarryingValue",
    "values": [
     7280,
     8589,
     10605
    ]
   },
   {
    "key": "shortTermInvestments",
    "label": "Short-term investments",
    "concept": "MarketableSecuritiesCurrent",
    "values": [
     18704,
     34621,
     null
    ]
   },
   {
    "key": "receivables",
    "label": "Accounts receivable",
    "concept": "AccountsReceivableNetCurrent",
    "values": [
     9999,
     23065,
     38466
    ]
   },
   {
    "key": "inventory",
    "label": "Inventory",
    "concept": "InventoryNet",
    "values": [
     5282,
     10080,
     21403
    ]
   },
   {
    "key": "totalCurrentAssets",
    "label": "Total current assets",
    "concept": "AssetsCurrent",
    "values": [
     44345,
     80126,
     125605
    ]
   },
   {
    "key": "ppe",
    "label": "Property & equipment, net",
    "concept": "PropertyPlantAndEquipmentNet",
    "values": [
     3914,
     6283,
     10383
    ]
   },
   {
    "key": "totalAssets",
    "label": "Total assets",
    "concept": "Assets",
    "values": [
     65728,
     111601,
     206803
    ]
   },
   {
    "key": "payables",
    "label": "Accounts payable",
    "concept": "AccountsPayableCurrent",
    "values": [
     2699,
     6310,
     9812
    ]
   },
   {
    "key": "totalCurrentLiabilities",
    "label": "Total current liabilities",
    "concept": "LiabilitiesCurrent",
    "values": [
     10631,
     18047,
     32163
    ]
   },
   {
    "key": "longTermDebt",
    "label": "Long-term debt",
    "concept": "LongTermDebtNoncurrent",
    "values": [
     8459,
     8463,
     7469
    ]
   },
   {
    "key": "totalLiabilities",
    "label": "Total liabilities",
    "concept": "Liabilities",
    "values": [
     22750,
     32274,
     49510
    ]
   },
   {
    "key": "totalEquity",
    "label": "Total equity",
    "concept": "StockholdersEquity",
    "values": [
     42978,
     79327,
     157293
    ]
   }
  ],
  "cashflow": [
   {
    "key": "operatingCashFlow",
    "label": "Operating cash flow",
    "concept": "NetCashProvidedByUsedInOperatingActivities",
    "values": [
     28090,
     64089,
     102718
    ]
   },
   {
    "key": "capex",
    "label": "Capital expenditures",
    "concept": "PaymentsToAcquireProductiveAssets",
    "values": [
     1069,
     3236,
     6042
    ]
   },
   {
    "key": "investingCashFlow",
    "label": "Investing cash flow",
    "concept": "NetCashProvidedByUsedInInvestingActivities",
    "values": [
     -10566,
     -20421,
     -52228
    ]
   },
   {
    "key": "financingCashFlow",
    "label": "Financing cash flow",
    "concept": "NetCashProvidedByUsedInFinancingActivities",
    "values": [
     -13633,
     -42359,
     -48474
    ]
   },
   {
    "key": "dividends",
    "label": "Dividends paid",
    "concept": "PaymentsOfDividends",
    "values": [
     395,
     834,
     974
    ]
   },
   {
    "key": "buybacks",
    "label": "Share repurchases",
    "concept": "PaymentsForRepurchaseOfCommonStock",
    "values": [
     9533,
     33706,
     40086
    ]
   },
   {
    "key": "freeCashFlow",
    "label": "Free cash flow (derived)",
    "concept": "derived: operatingCashFlow - capex",
    "values": [
     27021,
     60853,
     96676
    ]
   }
  ]
 },
 "META": {
  "periodEnds": [
   "2023-12-31",
   "2024-12-31",
   "2025-12-31"
  ],
  "fiscalYears": [
   2023,
   2024,
   2025
  ],
  "income": [
   {
    "key": "revenue",
    "label": "Revenue",
    "concept": "RevenueFromContractWithCustomerExcludingAssessedTax",
    "values": [
     134902,
     164501,
     200966
    ]
   },
   {
    "key": "costOfRevenue",
    "label": "Cost of revenue",
    "concept": "CostOfRevenue",
    "values": [
     25959,
     30161,
     36175
    ]
   },
   {
    "key": "grossProfit",
    "label": "Gross profit",
    "concept": null,
    "values": [
     null,
     null,
     null
    ]
   },
   {
    "key": "rd",
    "label": "Research & development",
    "concept": "ResearchAndDevelopmentExpense",
    "values": [
     38483,
     43873,
     57372
    ]
   },
   {
    "key": "sga",
    "label": "Selling, general & administrative",
    "concept": null,
    "values": [
     null,
     null,
     null
    ]
   },
   {
    "key": "operatingIncome",
    "label": "Operating income",
    "concept": "OperatingIncomeLoss",
    "values": [
     46751,
     69380,
     83276
    ]
   },
   {
    "key": "pretax",
    "label": "Income before taxes",
    "concept": "IncomeLossFromContinuingOperationsBeforeIncomeTaxesExtraordinaryItemsNoncontrollingInterest",
    "values": [
     47428,
     70663,
     85932
    ]
   },
   {
    "key": "tax",
    "label": "Income tax expense",
    "concept": "IncomeTaxExpenseBenefit",
    "values": [
     8330,
     8303,
     25474
    ]
   },
   {
    "key": "netIncome",
    "label": "Net income",
    "concept": "NetIncomeLoss",
    "values": [
     39098,
     62360,
     60458
    ]
   },
   {
    "key": "epsDiluted",
    "label": "Diluted EPS",
    "concept": "EarningsPerShareDiluted",
    "values": [
     14.87,
     23.86,
     23.49
    ]
   }
  ],
  "balance": [
   {
    "key": "cash",
    "label": "Cash & equivalents",
    "concept": "CashAndCashEquivalentsAtCarryingValue",
    "values": [
     41862,
     43889,
     35873
    ]
   },
   {
    "key": "shortTermInvestments",
    "label": "Short-term investments",
    "concept": "MarketableSecuritiesCurrent",
    "values": [
     23541,
     33926,
     45719
    ]
   },
   {
    "key": "receivables",
    "label": "Accounts receivable",
    "concept": "AccountsReceivableNetCurrent",
    "values": [
     16169,
     16994,
     19769
    ]
   },
   {
    "key": "inventory",
    "label": "Inventory",
    "concept": null,
    "values": [
     null,
     null,
     null
    ]
   },
   {
    "key": "totalCurrentAssets",
    "label": "Total current assets",
    "concept": "AssetsCurrent",
    "values": [
     85365,
     100045,
     108722
    ]
   },
   {
    "key": "ppe",
    "label": "Property & equipment, net",
    "concept": null,
    "values": [
     null,
     null,
     null
    ]
   },
   {
    "key": "totalAssets",
    "label": "Total assets",
    "concept": "Assets",
    "values": [
     229623,
     276054,
     366021
    ]
   },
   {
    "key": "payables",
    "label": "Accounts payable",
    "concept": "AccountsPayableTradeCurrent",
    "values": [
     4849,
     7687,
     8894
    ]
   },
   {
    "key": "totalCurrentLiabilities",
    "label": "Total current liabilities",
    "concept": "LiabilitiesCurrent",
    "values": [
     31960,
     33596,
     41836
    ]
   },
   {
    "key": "longTermDebt",
    "label": "Long-term debt",
    "concept": "LongTermDebtNoncurrent",
    "values": [
     18385,
     28826,
     58744
    ]
   },
   {
    "key": "totalLiabilities",
    "label": "Total liabilities",
    "concept": "Liabilities",
    "values": [
     76455,
     93417,
     148778
    ]
   },
   {
    "key": "totalEquity",
    "label": "Total equity",
    "concept": "StockholdersEquity",
    "values": [
     153168,
     182637,
     217243
    ]
   }
  ],
  "cashflow": [
   {
    "key": "operatingCashFlow",
    "label": "Operating cash flow",
    "concept": "NetCashProvidedByUsedInOperatingActivities",
    "values": [
     71113,
     91328,
     115800
    ]
   },
   {
    "key": "capex",
    "label": "Capital expenditures",
    "concept": "PaymentsToAcquirePropertyPlantAndEquipment",
    "values": [
     27045,
     37256,
     69691
    ]
   },
   {
    "key": "investingCashFlow",
    "label": "Investing cash flow",
    "concept": "NetCashProvidedByUsedInInvestingActivities",
    "values": [
     -24495,
     -47150,
     -102003
    ]
   },
   {
    "key": "financingCashFlow",
    "label": "Financing cash flow",
    "concept": "NetCashProvidedByUsedInFinancingActivities",
    "values": [
     -19500,
     -40781,
     -20370
    ]
   },
   {
    "key": "dividends",
    "label": "Dividends paid",
    "concept": "PaymentsOfDividends",
    "values": [
     0,
     5072,
     5324
    ]
   },
   {
    "key": "buybacks",
    "label": "Share repurchases",
    "concept": "PaymentsForRepurchaseOfCommonStock",
    "values": [
     19774,
     30125,
     26248
    ]
   },
   {
    "key": "freeCashFlow",
    "label": "Free cash flow (derived)",
    "concept": "derived: operatingCashFlow - capex",
    "values": [
     44068,
     54072,
     46109
    ]
   }
  ]
 },
 "JPM": {
  "periodEnds": [
   "2023-12-31",
   "2024-12-31",
   "2025-12-31"
  ],
  "fiscalYears": [
   2023,
   2024,
   2025
  ],
  "income": [
   {
    "key": "revenue",
    "label": "Revenue",
    "concept": "RevenuesNetOfInterestExpense",
    "values": [
     158104,
     177556,
     182447
    ]
   },
   {
    "key": "costOfRevenue",
    "label": "Cost of revenue",
    "concept": null,
    "values": [
     null,
     null,
     null
    ]
   },
   {
    "key": "grossProfit",
    "label": "Gross profit",
    "concept": null,
    "values": [
     null,
     null,
     null
    ]
   },
   {
    "key": "rd",
    "label": "Research & development",
    "concept": null,
    "values": [
     null,
     null,
     null
    ]
   },
   {
    "key": "sga",
    "label": "Selling, general & administrative",
    "concept": null,
    "values": [
     null,
     null,
     null
    ]
   },
   {
    "key": "operatingIncome",
    "label": "Operating income",
    "concept": null,
    "values": [
     null,
     null,
     null
    ]
   },
   {
    "key": "pretax",
    "label": "Income before taxes",
    "concept": "IncomeLossFromContinuingOperationsBeforeIncomeTaxesExtraordinaryItemsNoncontrollingInterest",
    "values": [
     61612,
     75081,
     72595
    ]
   },
   {
    "key": "tax",
    "label": "Income tax expense",
    "concept": "IncomeTaxExpenseBenefit",
    "values": [
     12060,
     16610,
     15547
    ]
   },
   {
    "key": "netIncome",
    "label": "Net income",
    "concept": "NetIncomeLoss",
    "values": [
     49552,
     58471,
     57048
    ]
   },
   {
    "key": "epsDiluted",
    "label": "Diluted EPS",
    "concept": "EarningsPerShareDiluted",
    "values": [
     16.23,
     19.75,
     20.02
    ]
   }
  ],
  "balance": [
   {
    "key": "cash",
    "label": "Cash & equivalents",
    "concept": null,
    "values": [
     null,
     null,
     null
    ]
   },
   {
    "key": "shortTermInvestments",
    "label": "Short-term investments",
    "concept": null,
    "values": [
     null,
     null,
     null
    ]
   },
   {
    "key": "receivables",
    "label": "Accounts receivable",
    "concept": null,
    "values": [
     null,
     null,
     null
    ]
   },
   {
    "key": "inventory",
    "label": "Inventory",
    "concept": null,
    "values": [
     null,
     null,
     null
    ]
   },
   {
    "key": "totalCurrentAssets",
    "label": "Total current assets",
    "concept": null,
    "values": [
     null,
     null,
     null
    ]
   },
   {
    "key": "ppe",
    "label": "Property & equipment, net",
    "concept": null,
    "values": [
     null,
     null,
     null
    ]
   },
   {
    "key": "totalAssets",
    "label": "Total assets",
    "concept": "Assets",
    "values": [
     3875393,
     4002814,
     4424900
    ]
   },
   {
    "key": "payables",
    "label": "Accounts payable",
    "concept": null,
    "values": [
     null,
     null,
     null
    ]
   },
   {
    "key": "totalCurrentLiabilities",
    "label": "Total current liabilities",
    "concept": null,
    "values": [
     null,
     null,
     null
    ]
   },
   {
    "key": "longTermDebt",
    "label": "Long-term debt",
    "concept": null,
    "values": [
     null,
     null,
     null
    ]
   },
   {
    "key": "totalLiabilities",
    "label": "Total liabilities",
    "concept": "Liabilities",
    "values": [
     3547515,
     3658056,
     4062462
    ]
   },
   {
    "key": "totalEquity",
    "label": "Total equity",
    "concept": "StockholdersEquity",
    "values": [
     327878,
     344758,
     362438
    ]
   }
  ],
  "cashflow": [
   {
    "key": "operatingCashFlow",
    "label": "Operating cash flow",
    "concept": "NetCashProvidedByUsedInOperatingActivities",
    "values": [
     12974,
     -42012,
     -147782
    ]
   },
   {
    "key": "capex",
    "label": "Capital expenditures",
    "concept": null,
    "values": [
     null,
     null,
     null
    ]
   },
   {
    "key": "investingCashFlow",
    "label": "Investing cash flow",
    "concept": "NetCashProvidedByUsedInInvestingActivities",
    "values": [
     67643,
     -163403,
     -265565
    ]
   },
   {
    "key": "financingCashFlow",
    "label": "Financing cash flow",
    "concept": "NetCashProvidedByUsedInFinancingActivities",
    "values": [
     -25571,
     63447,
     269533
    ]
   },
   {
    "key": "dividends",
    "label": "Dividends paid",
    "concept": "PaymentsOfDividends",
    "values": [
     13463,
     14783,
     16625
    ]
   },
   {
    "key": "buybacks",
    "label": "Share repurchases",
    "concept": "PaymentsForRepurchaseOfCommonStock",
    "values": [
     9824,
     18830,
     31591
    ]
   },
   {
    "key": "freeCashFlow",
    "label": "Free cash flow (derived)",
    "concept": "derived: operatingCashFlow - capex",
    "values": [
     null,
     null,
     null
    ]
   }
  ]
 },
 "TSLA": {
  "periodEnds": [
   "2023-12-31",
   "2024-12-31",
   "2025-12-31"
  ],
  "fiscalYears": [
   2023,
   2024,
   2025
  ],
  "income": [
   {
    "key": "revenue",
    "label": "Revenue",
    "concept": "RevenueFromContractWithCustomerExcludingAssessedTax",
    "values": [
     96773,
     97690,
     94827
    ]
   },
   {
    "key": "costOfRevenue",
    "label": "Cost of revenue",
    "concept": "CostOfRevenue",
    "values": [
     79113,
     80240,
     77733
    ]
   },
   {
    "key": "grossProfit",
    "label": "Gross profit",
    "concept": "GrossProfit",
    "values": [
     17660,
     17450,
     17094
    ]
   },
   {
    "key": "rd",
    "label": "Research & development",
    "concept": "ResearchAndDevelopmentExpense",
    "values": [
     3969,
     4540,
     6411
    ]
   },
   {
    "key": "sga",
    "label": "Selling, general & administrative",
    "concept": "SellingGeneralAndAdministrativeExpense",
    "values": [
     4800,
     5150,
     5834
    ]
   },
   {
    "key": "operatingIncome",
    "label": "Operating income",
    "concept": "OperatingIncomeLoss",
    "values": [
     8891,
     7076,
     4355
    ]
   },
   {
    "key": "pretax",
    "label": "Income before taxes",
    "concept": "IncomeLossFromContinuingOperationsBeforeIncomeTaxesExtraordinaryItemsNoncontrollingInterest",
    "values": [
     9973,
     8990,
     5278
    ]
   },
   {
    "key": "tax",
    "label": "Income tax expense",
    "concept": "IncomeTaxExpenseBenefit",
    "values": [
     -5001,
     1837,
     1423
    ]
   },
   {
    "key": "netIncome",
    "label": "Net income",
    "concept": "NetIncomeLoss",
    "values": [
     14997,
     7091,
     3794
    ]
   },
   {
    "key": "epsDiluted",
    "label": "Diluted EPS",
    "concept": "EarningsPerShareDiluted",
    "values": [
     4.3,
     2.04,
     1.08
    ]
   }
  ],
  "balance": [
   {
    "key": "cash",
    "label": "Cash & equivalents",
    "concept": "CashAndCashEquivalentsAtCarryingValue",
    "values": [
     16398,
     16139,
     16513
    ]
   },
   {
    "key": "shortTermInvestments",
    "label": "Short-term investments",
    "concept": "ShortTermInvestments",
    "values": [
     12696,
     20424,
     27546
    ]
   },
   {
    "key": "receivables",
    "label": "Accounts receivable",
    "concept": "AccountsReceivableNetCurrent",
    "values": [
     3508,
     4418,
     4576
    ]
   },
   {
    "key": "inventory",
    "label": "Inventory",
    "concept": "InventoryNet",
    "values": [
     13626,
     12017,
     12392
    ]
   },
   {
    "key": "totalCurrentAssets",
    "label": "Total current assets",
    "concept": "AssetsCurrent",
    "values": [
     49616,
     58360,
     68642
    ]
   },
   {
    "key": "ppe",
    "label": "Property & equipment, net",
    "concept": "PropertyPlantAndEquipmentNet",
    "values": [
     29725,
     35836,
     null
    ]
   },
   {
    "key": "totalAssets",
    "label": "Total assets",
    "concept": "Assets",
    "values": [
     106618,
     122070,
     137806
    ]
   },
   {
    "key": "payables",
    "label": "Accounts payable",
    "concept": "AccountsPayableCurrent",
    "values": [
     14431,
     12474,
     13371
    ]
   },
   {
    "key": "totalCurrentLiabilities",
    "label": "Total current liabilities",
    "concept": "LiabilitiesCurrent",
    "values": [
     28748,
     28821,
     31714
    ]
   },
   {
    "key": "longTermDebt",
    "label": "Long-term debt",
    "concept": "LongTermDebt",
    "values": [
     2682,
     5535,
     6584
    ]
   },
   {
    "key": "totalLiabilities",
    "label": "Total liabilities",
    "concept": "Liabilities",
    "values": [
     43009,
     48390,
     54941
    ]
   },
   {
    "key": "totalEquity",
    "label": "Total equity",
    "concept": "StockholdersEquityIncludingPortionAttributableToNoncontrollingInterest",
    "values": [
     63367,
     73617,
     82807
    ]
   }
  ],
  "cashflow": [
   {
    "key": "operatingCashFlow",
    "label": "Operating cash flow",
    "concept": "NetCashProvidedByUsedInOperatingActivities",
    "values": [
     13256,
     14923,
     14747
    ]
   },
   {
    "key": "capex",
    "label": "Capital expenditures",
    "concept": "PaymentsToAcquirePropertyPlantAndEquipment",
    "values": [
     8899,
     11342,
     8527
    ]
   },
   {
    "key": "investingCashFlow",
    "label": "Investing cash flow",
    "concept": "NetCashProvidedByUsedInInvestingActivities",
    "values": [
     -15584,
     -18787,
     -15478
    ]
   },
   {
    "key": "financingCashFlow",
    "label": "Financing cash flow",
    "concept": "NetCashProvidedByUsedInFinancingActivities",
    "values": [
     2589,
     3853,
     1139
    ]
   },
   {
    "key": "dividends",
    "label": "Dividends paid",
    "concept": null,
    "values": [
     null,
     null,
     null
    ]
   },
   {
    "key": "buybacks",
    "label": "Share repurchases",
    "concept": null,
    "values": [
     null,
     null,
     null
    ]
   },
   {
    "key": "freeCashFlow",
    "label": "Free cash flow (derived)",
    "concept": "derived: operatingCashFlow - capex",
    "values": [
     4357,
     3581,
     6220
    ]
   }
  ]
 }
};
