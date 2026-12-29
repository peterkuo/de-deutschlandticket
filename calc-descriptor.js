'use strict';
// Auto-generated calculator-kit descriptor payload for classic script & CommonJS adapters.
(function (root) {
  const descriptor = Object.freeze({
  "schemaVersion": "1.0.0",
  "id": "de-deutschlandticket",
  "revision": "1.0.0",
  "mode": "production",
  "templates": [
    "E",
    "B"
  ],
  "crossPeriodPolicy": "eventDate",
  "LAW_META": {
    "region": "DE",
    "jurisdiction": "DE-National",
    "taxYear": 2026,
    "effectiveFrom": "2025-01-01",
    "effectiveTo": "2027-12-31",
    "reviewDue": "2027-12-01",
    "authority": "Bundesministerium für Digitales und Verkehr (BMDV) / VDV",
    "officialUrl": "https://www.bahn.de/angebot/regio/deutschland-ticket",
    "checkedAt": "2026-12-30",
    "timeZone": "Europe/Berlin",
    "sources": [
      "Deutschlandticket-Tarifbestimmungen (BMDV / Verkehrsministerkonferenz / VDV / DB): 58,00 €/Monat (2025), 63,00 €/Monat (2026), 66,80 €/Monat (ab 01.01.2027), sowie frei wählbarer Tarif",
      "VDV-Jobticket-Richtlinie & § 3 Nr. 15 EStG (i. V. m. BMF LStH 2026 Anhang 17a): Ab mindestens 25 % Arbeitgeberzuschuss auf den regulären Ticketpreis gewähren Verkehrsverbünde 5 % Jobticket-Rabatt; Steuerfreiheit nach § 3 Nr. 15 EStG gilt nur bis maximal zur tatsächlichen Ticketausgabe (Ausgabepreis) und setzt Gewährung zusätzlich zum ohnehin geschuldeten Arbeitslohn voraus"
    ],
    "exclusions": [
      "Gilt ausschließlich im bundesweiten ÖPNV/SPNV (2. Klasse); kein Fernverkehr (ICE, IC, EC, FlixTrain), keine unentgeltliche Erwachsenen-/Fahrradmitnahme und keine Steuerberechnung der Entfernungspauschale (§ 9 EStG)"
    ],
    "assumptions": [
      "Alle Geldbeträge werden exakt in Euro-Cent (BigInt, HALF_UP) und Pendeltage in Zehnteltagen (0,0 bis 31,0 Tage/Monat) berechnet"
    ]
  },
  "ruleSets": [
    {
      "id": "de-dticket-2025-2027",
      "from": "2025-01-01",
      "toExclusive": "2028-01-01",
      "paramsRef": "de2026"
    }
  ],
  "format": {
    "currency": "EUR",
    "moneyDigits": 2,
    "decimal": ",",
    "group": ".",
    "date": "YYYY-MM-DD",
    "rounding": "HALF_UP"
  },
  "inputs": [
    {
      "id": "tariffMode",
      "type": "enum",
      "options": [
        "2026",
        "2027",
        "2025",
        "custom"
      ],
      "default": "2026",
      "privacy": "public",
      "required": true
    },
    {
      "id": "customTicketPriceEur",
      "type": "money",
      "min": "100",
      "max": "30000",
      "default": "69,00",
      "allowGrouping": false,
      "privacy": "private",
      "required": true
    },
    {
      "id": "jobticketProgram",
      "type": "boolean",
      "default": true,
      "privacy": "public",
      "required": true
    },
    {
      "id": "employerSubsidyEur",
      "type": "money",
      "min": "0",
      "max": "30000",
      "default": "0,00",
      "allowGrouping": false,
      "privacy": "private",
      "required": true
    },
    {
      "id": "commuteDaysPerMonth",
      "type": "decimal",
      "scale": 1,
      "min": "0",
      "max": "310",
      "default": "12,0",
      "allowGrouping": false,
      "privacy": "private",
      "required": true
    },
    {
      "id": "dailyCommuteCostEur",
      "type": "money",
      "min": "0",
      "max": "20000",
      "default": "6,80",
      "allowGrouping": false,
      "privacy": "private",
      "required": true
    },
    {
      "id": "monthlyRegionalLeisureEur",
      "type": "money",
      "min": "0",
      "max": "50000",
      "default": "14,00",
      "allowGrouping": false,
      "privacy": "private",
      "required": true
    },
    {
      "id": "altLocalPassEur",
      "type": "money",
      "min": "0",
      "max": "50000",
      "default": "86,00",
      "allowGrouping": false,
      "privacy": "private",
      "required": true
    }
  ],
  "presets": [
    {
      "id": "hybrid-3days-default",
      "kind": "synthetic",
      "values": {
        "tariffMode": "2026",
        "customTicketPriceEur": "69,00",
        "jobticketProgram": true,
        "employerSubsidyEur": "0,00",
        "commuteDaysPerMonth": "12,0",
        "dailyCommuteCostEur": "6,80",
        "monthlyRegionalLeisureEur": "14,00",
        "altLocalPassEur": "86,00"
      }
    },
    {
      "id": "jobticket-25pct-cliff",
      "kind": "synthetic",
      "values": {
        "tariffMode": "2026",
        "customTicketPriceEur": "69,00",
        "jobticketProgram": true,
        "employerSubsidyEur": "15,75",
        "commuteDaysPerMonth": "12,0",
        "dailyCommuteCostEur": "6,80",
        "monthlyRegionalLeisureEur": "14,00",
        "altLocalPassEur": "86,00"
      }
    },
    {
      "id": "hybrid-2days-week",
      "kind": "synthetic",
      "values": {
        "tariffMode": "2026",
        "customTicketPriceEur": "69,00",
        "jobticketProgram": true,
        "employerSubsidyEur": "0,00",
        "commuteDaysPerMonth": "8,5",
        "dailyCommuteCostEur": "6,80",
        "monthlyRegionalLeisureEur": "14,00",
        "altLocalPassEur": "86,00"
      }
    },
    {
      "id": "onsite-5days-week",
      "kind": "synthetic",
      "values": {
        "tariffMode": "2026",
        "customTicketPriceEur": "69,00",
        "jobticketProgram": true,
        "employerSubsidyEur": "0,00",
        "commuteDaysPerMonth": "21,0",
        "dailyCommuteCostEur": "6,80",
        "monthlyRegionalLeisureEur": "14,00",
        "altLocalPassEur": "86,00"
      }
    }
  ],
  "params": {
    "de2026": {
      "price2027Cents": "6680",
      "price2026Cents": "6300",
      "price2025Cents": "5800",
      "minCustomTicketCents": "100",
      "maxTicketCents": "30000",
      "maxSubsidyCents": "30000",
      "maxCommuteDaysTenths": "310",
      "maxDailyCostCents": "20000",
      "maxLeisureCents": "50000",
      "maxAltPassCents": "50000",
      "jobticketIssuePct": "95"
    }
  },
  "nodes": [
    {
      "id": "isTariff2026",
      "op": "logic.eq",
      "args": [
        "$in.tariffMode",
        {
          "literal": "2026"
        }
      ]
    },
    {
      "id": "isTariff2025",
      "op": "logic.eq",
      "args": [
        "$in.tariffMode",
        {
          "literal": "2025"
        }
      ]
    },
    {
      "id": "isTariff2027",
      "op": "logic.eq",
      "args": [
        "$in.tariffMode",
        {
          "literal": "2027"
        }
      ]
    },
    {
      "id": "checkedCustomPriceCents",
      "op": "round.clamp",
      "args": [
        "$in.customTicketPriceEur"
      ],
      "hardMin": "$p.minCustomTicketCents",
      "hardMax": "$p.maxTicketCents",
      "errorField": "customTicketPriceEur"
    },
    {
      "id": "checkedSubsidyCents",
      "op": "round.clamp",
      "args": [
        "$in.employerSubsidyEur"
      ],
      "hardMin": {
        "int": "0"
      },
      "hardMax": "$p.maxSubsidyCents",
      "errorField": "employerSubsidyEur"
    },
    {
      "id": "checkedCommuteDaysTenths",
      "op": "round.clamp",
      "args": [
        "$in.commuteDaysPerMonth"
      ],
      "hardMin": {
        "int": "0"
      },
      "hardMax": "$p.maxCommuteDaysTenths",
      "errorField": "commuteDaysPerMonth"
    },
    {
      "id": "checkedDailyCostCents",
      "op": "round.clamp",
      "args": [
        "$in.dailyCommuteCostEur"
      ],
      "hardMin": {
        "int": "0"
      },
      "hardMax": "$p.maxDailyCostCents",
      "errorField": "dailyCommuteCostEur"
    },
    {
      "id": "checkedLeisureCents",
      "op": "round.clamp",
      "args": [
        "$in.monthlyRegionalLeisureEur"
      ],
      "hardMin": {
        "int": "0"
      },
      "hardMax": "$p.maxLeisureCents",
      "errorField": "monthlyRegionalLeisureEur"
    },
    {
      "id": "checkedAltPassCents",
      "op": "round.clamp",
      "args": [
        "$in.altLocalPassEur"
      ],
      "hardMin": {
        "int": "0"
      },
      "hardMax": "$p.maxAltPassCents",
      "errorField": "altLocalPassEur"
    },
    {
      "id": "after2025TicketCents",
      "op": "logic.if",
      "args": [
        "$n.isTariff2027",
        "$p.price2027Cents",
        "$n.checkedCustomPriceCents"
      ]
    },
    {
      "id": "non2026TicketCents",
      "op": "logic.if",
      "args": [
        "$n.isTariff2025",
        "$p.price2025Cents",
        "$n.after2025TicketCents"
      ]
    },
    {
      "id": "regularTicketCents",
      "op": "logic.if",
      "args": [
        "$n.isTariff2026",
        "$p.price2026Cents",
        "$n.non2026TicketCents"
      ]
    },
    {
      "id": "minJobticketSubsidyCents",
      "op": "math.divRound",
      "args": [
        "$n.regularTicketCents",
        {
          "int": "4"
        }
      ],
      "rounding": "CEIL"
    },
    {
      "id": "subsidyTimes4",
      "op": "math.mul",
      "args": [
        "$n.checkedSubsidyCents",
        {
          "int": "4"
        }
      ]
    },
    {
      "id": "meets25PctThreshold",
      "op": "logic.gte",
      "args": [
        "$n.subsidyTimes4",
        "$n.regularTicketCents"
      ]
    },
    {
      "id": "jobticketDiscountUnlocked",
      "op": "logic.and",
      "args": [
        "$in.jobticketProgram",
        "$n.meets25PctThreshold"
      ]
    },
    {
      "id": "discountedIssueCents",
      "op": "math.mulDivRound",
      "args": [
        "$n.regularTicketCents",
        "$p.jobticketIssuePct",
        {
          "int": "100"
        }
      ],
      "rounding": "HALF_UP"
    },
    {
      "id": "issuePriceCents",
      "op": "logic.if",
      "args": [
        "$n.jobticketDiscountUnlocked",
        "$n.discountedIssueCents",
        "$n.regularTicketCents"
      ]
    },
    {
      "id": "vdvDiscountCents",
      "op": "math.sub",
      "args": [
        "$n.regularTicketCents",
        "$n.issuePriceCents"
      ]
    },
    {
      "id": "rawSubsidyGapCents",
      "op": "math.sub",
      "args": [
        "$n.minJobticketSubsidyCents",
        "$n.checkedSubsidyCents"
      ]
    },
    {
      "id": "subsidyGapTo25PctCents",
      "op": "math.max",
      "args": [
        {
          "int": "0"
        },
        "$n.rawSubsidyGapCents"
      ]
    },
    {
      "id": "appliedSubsidyCents",
      "op": "math.min",
      "args": [
        "$n.checkedSubsidyCents",
        "$n.issuePriceCents"
      ]
    },
    {
      "id": "excessSubsidyCents",
      "op": "math.sub",
      "args": [
        "$n.checkedSubsidyCents",
        "$n.appliedSubsidyCents"
      ]
    },
    {
      "id": "rawEmployeeNetCents",
      "op": "math.sub",
      "args": [
        "$n.issuePriceCents",
        "$n.checkedSubsidyCents"
      ]
    },
    {
      "id": "employeeNetMonthlyCents",
      "op": "math.max",
      "args": [
        {
          "int": "0"
        },
        "$n.rawEmployeeNetCents"
      ]
    },
    {
      "id": "employeeNetAnnualCents",
      "op": "math.mul",
      "args": [
        "$n.employeeNetMonthlyCents",
        {
          "int": "12"
        }
      ]
    },
    {
      "id": "paygCommuteCents",
      "op": "math.mulDivRound",
      "args": [
        "$n.checkedCommuteDaysTenths",
        "$n.checkedDailyCostCents",
        {
          "int": "10"
        }
      ],
      "rounding": "HALF_UP"
    },
    {
      "id": "paygTotalMonthlyCents",
      "op": "math.add",
      "args": [
        "$n.paygCommuteCents",
        "$n.checkedLeisureCents"
      ]
    },
    {
      "id": "hasAltLocalPass",
      "op": "logic.gt",
      "args": [
        "$n.checkedAltPassCents",
        {
          "int": "0"
        }
      ]
    },
    {
      "id": "altStrictlyLessThanPayg",
      "op": "logic.lt",
      "args": [
        "$n.checkedAltPassCents",
        "$n.paygTotalMonthlyCents"
      ]
    },
    {
      "id": "altPassIsCheaperThanPayg",
      "op": "logic.and",
      "args": [
        "$n.hasAltLocalPass",
        "$n.altStrictlyLessThanPayg"
      ]
    },
    {
      "id": "minOfPaygAndAltCents",
      "op": "math.min",
      "args": [
        "$n.paygTotalMonthlyCents",
        "$n.checkedAltPassCents"
      ]
    },
    {
      "id": "bestAlternativeCents",
      "op": "logic.if",
      "args": [
        "$n.hasAltLocalPass",
        "$n.minOfPaygAndAltCents",
        "$n.paygTotalMonthlyCents"
      ]
    },
    {
      "id": "monthlySavingsCents",
      "op": "math.sub",
      "args": [
        "$n.bestAlternativeCents",
        "$n.employeeNetMonthlyCents"
      ]
    },
    {
      "id": "annualSavingsCents",
      "op": "math.mul",
      "args": [
        "$n.monthlySavingsCents",
        {
          "int": "12"
        }
      ]
    },
    {
      "id": "savingsVsPaygMonthlyCents",
      "op": "math.sub",
      "args": [
        "$n.paygTotalMonthlyCents",
        "$n.employeeNetMonthlyCents"
      ]
    },
    {
      "id": "isWorthwhile",
      "op": "logic.gte",
      "args": [
        "$n.monthlySavingsCents",
        {
          "int": "0"
        }
      ]
    },
    {
      "id": "rawNetToCoverCents",
      "op": "math.sub",
      "args": [
        "$n.employeeNetMonthlyCents",
        "$n.checkedLeisureCents"
      ]
    },
    {
      "id": "netToCoverByCommuteCents",
      "op": "math.max",
      "args": [
        {
          "int": "0"
        },
        "$n.rawNetToCoverCents"
      ]
    },
    {
      "id": "alreadyCoveredWithoutCommute",
      "op": "logic.eq",
      "args": [
        "$n.netToCoverByCommuteCents",
        {
          "int": "0"
        }
      ]
    },
    {
      "id": "hasPositiveDailyCost",
      "op": "logic.gt",
      "args": [
        "$n.checkedDailyCostCents",
        {
          "int": "0"
        }
      ]
    },
    {
      "id": "paygBreakEvenPossible",
      "op": "logic.or",
      "args": [
        "$n.alreadyCoveredWithoutCommute",
        "$n.hasPositiveDailyCost"
      ]
    },
    {
      "id": "altStrictlyLessThanNet",
      "op": "logic.lt",
      "args": [
        "$n.checkedAltPassCents",
        "$n.employeeNetMonthlyCents"
      ]
    },
    {
      "id": "altPassBlocksBreakEven",
      "op": "logic.and",
      "args": [
        "$n.hasAltLocalPass",
        "$n.altStrictlyLessThanNet"
      ]
    },
    {
      "id": "notBlockedByAltPass",
      "op": "logic.not",
      "args": [
        "$n.altPassBlocksBreakEven"
      ]
    },
    {
      "id": "breakEvenPossible",
      "op": "logic.and",
      "args": [
        "$n.paygBreakEvenPossible",
        "$n.notBlockedByAltPass"
      ]
    },
    {
      "id": "safeDailyCostDen",
      "op": "logic.if",
      "args": [
        "$n.hasPositiveDailyCost",
        "$n.checkedDailyCostCents",
        {
          "int": "1"
        }
      ]
    },
    {
      "id": "rawBreakEvenWholeDays",
      "op": "math.divRound",
      "args": [
        "$n.netToCoverByCommuteCents",
        "$n.safeDailyCostDen"
      ],
      "rounding": "CEIL"
    },
    {
      "id": "rawBreakEvenDaysTenths",
      "op": "math.mulDivRound",
      "args": [
        "$n.netToCoverByCommuteCents",
        {
          "int": "10"
        },
        "$n.safeDailyCostDen"
      ],
      "rounding": "CEIL"
    },
    {
      "id": "posBreakEvenWholeDays",
      "op": "logic.if",
      "args": [
        "$n.alreadyCoveredWithoutCommute",
        {
          "int": "0"
        },
        "$n.rawBreakEvenWholeDays"
      ]
    },
    {
      "id": "paygBreakEvenWholeDays",
      "op": "logic.if",
      "args": [
        "$n.paygBreakEvenPossible",
        "$n.posBreakEvenWholeDays",
        {
          "int": "-1"
        }
      ]
    },
    {
      "id": "breakEvenWholeDays",
      "op": "logic.if",
      "args": [
        "$n.breakEvenPossible",
        "$n.posBreakEvenWholeDays",
        {
          "int": "-1"
        }
      ]
    },
    {
      "id": "posBreakEvenDaysTenths",
      "op": "logic.if",
      "args": [
        "$n.alreadyCoveredWithoutCommute",
        {
          "int": "0"
        },
        "$n.rawBreakEvenDaysTenths"
      ]
    },
    {
      "id": "paygBreakEvenDaysTenths",
      "op": "logic.if",
      "args": [
        "$n.paygBreakEvenPossible",
        "$n.posBreakEvenDaysTenths",
        {
          "int": "-1"
        }
      ]
    },
    {
      "id": "breakEvenDaysTenths",
      "op": "logic.if",
      "args": [
        "$n.breakEvenPossible",
        "$n.posBreakEvenDaysTenths",
        {
          "int": "-1"
        }
      ]
    },
    {
      "id": "within31WholeDays",
      "op": "logic.lte",
      "args": [
        "$n.posBreakEvenWholeDays",
        {
          "int": "31"
        }
      ]
    },
    {
      "id": "paygBreakEvenWithinMonth",
      "op": "logic.and",
      "args": [
        "$n.paygBreakEvenPossible",
        "$n.within31WholeDays"
      ]
    },
    {
      "id": "breakEvenWithinMonth",
      "op": "logic.and",
      "args": [
        "$n.breakEvenPossible",
        "$n.within31WholeDays"
      ]
    }
  ],
  "outputs": [
    {
      "id": "regularTicketCents",
      "ref": "$n.regularTicketCents",
      "type": "money"
    },
    {
      "id": "minJobticketSubsidyCents",
      "ref": "$n.minJobticketSubsidyCents",
      "type": "money"
    },
    {
      "id": "jobticketDiscountUnlocked",
      "ref": "$n.jobticketDiscountUnlocked",
      "type": "boolean"
    },
    {
      "id": "vdvDiscountCents",
      "ref": "$n.vdvDiscountCents",
      "type": "money"
    },
    {
      "id": "issuePriceCents",
      "ref": "$n.issuePriceCents",
      "type": "money"
    },
    {
      "id": "employerSubsidyCents",
      "ref": "$n.checkedSubsidyCents",
      "type": "money"
    },
    {
      "id": "appliedSubsidyCents",
      "ref": "$n.appliedSubsidyCents",
      "type": "money"
    },
    {
      "id": "excessSubsidyCents",
      "ref": "$n.excessSubsidyCents",
      "type": "money"
    },
    {
      "id": "subsidyGapTo25PctCents",
      "ref": "$n.subsidyGapTo25PctCents",
      "type": "money"
    },
    {
      "id": "employeeNetMonthlyCents",
      "ref": "$n.employeeNetMonthlyCents",
      "type": "money"
    },
    {
      "id": "employeeNetAnnualCents",
      "ref": "$n.employeeNetAnnualCents",
      "type": "money"
    },
    {
      "id": "paygCommuteCents",
      "ref": "$n.paygCommuteCents",
      "type": "money"
    },
    {
      "id": "paygTotalMonthlyCents",
      "ref": "$n.paygTotalMonthlyCents",
      "type": "money"
    },
    {
      "id": "hasAltLocalPass",
      "ref": "$n.hasAltLocalPass",
      "type": "boolean"
    },
    {
      "id": "altPassIsCheaperThanPayg",
      "ref": "$n.altPassIsCheaperThanPayg",
      "type": "boolean"
    },
    {
      "id": "bestAlternativeCents",
      "ref": "$n.bestAlternativeCents",
      "type": "money"
    },
    {
      "id": "monthlySavingsCents",
      "ref": "$n.monthlySavingsCents",
      "type": "money"
    },
    {
      "id": "annualSavingsCents",
      "ref": "$n.annualSavingsCents",
      "type": "money"
    },
    {
      "id": "savingsVsPaygMonthlyCents",
      "ref": "$n.savingsVsPaygMonthlyCents",
      "type": "money"
    },
    {
      "id": "isWorthwhile",
      "ref": "$n.isWorthwhile",
      "type": "boolean"
    },
    {
      "id": "netToCoverByCommuteCents",
      "ref": "$n.netToCoverByCommuteCents",
      "type": "money"
    },
    {
      "id": "altPassBlocksBreakEven",
      "ref": "$n.altPassBlocksBreakEven",
      "type": "boolean"
    },
    {
      "id": "paygBreakEvenPossible",
      "ref": "$n.paygBreakEvenPossible",
      "type": "boolean"
    },
    {
      "id": "paygBreakEvenWithinMonth",
      "ref": "$n.paygBreakEvenWithinMonth",
      "type": "boolean"
    },
    {
      "id": "paygBreakEvenWholeDays",
      "ref": "$n.paygBreakEvenWholeDays",
      "type": "integer"
    },
    {
      "id": "paygBreakEvenDaysTenths",
      "ref": "$n.paygBreakEvenDaysTenths",
      "type": "decimal",
      "scale": 1
    },
    {
      "id": "breakEvenPossible",
      "ref": "$n.breakEvenPossible",
      "type": "boolean"
    },
    {
      "id": "breakEvenWithinMonth",
      "ref": "$n.breakEvenWithinMonth",
      "type": "boolean"
    },
    {
      "id": "breakEvenWholeDays",
      "ref": "$n.breakEvenWholeDays",
      "type": "integer"
    },
    {
      "id": "breakEvenDaysTenths",
      "ref": "$n.breakEvenDaysTenths",
      "type": "decimal",
      "scale": 1
    }
  ],
  "layout": {
    "blocks": [
      {
        "type": "header"
      },
      {
        "type": "quickInputs"
      },
      {
        "type": "kpi",
        "refs": [
          "employeeNetMonthlyCents",
          "monthlySavingsCents",
          "annualSavingsCents",
          "breakEvenWholeDays"
        ]
      },
      {
        "type": "compare"
      },
      {
        "type": "breakdown"
      },
      {
        "type": "actions"
      },
      {
        "type": "sources"
      }
    ],
    "mobileTabs": [
      "result",
      "input",
      "detail"
    ]
  },
  "privacy": {
    "storage": "optIn",
    "share": "none",
    "shareFields": [],
    "allowSensitiveShare": false
  },
  "oracles": {
    "manifest": "tools/oracles/index.json",
    "required": [
      "DE-DT-01-2026-SELF-PAYER-HYBRID-12D",
      "DE-DT-02-2026-JOBTICKET-EXACT-25PCT-CLIFF",
      "DE-DT-03-2026-JOBTICKET-BELOW-CLIFF-1574",
      "DE-DT-04-2025-HISTORICAL-58EUR-25PCT-CLIFF",
      "DE-DT-05-FULL-EMPLOYER-COVERAGE-60EUR",
      "DE-DT-06-WFH-1DAY-WEEK-NOT-WORTH-IT",
      "DE-DT-07-ZERO-DAILY-FARE-DIV-GUARD",
      "DE-DT-08-CUSTOM-2027-69EUR-25PCT-JOBTICKET",
      "DE-DT-09-SHORT-HOP-OVER-31-DAYS-IMPOSSIBLE",
      "DE-DT-10-SUBSIDY-WITHOUT-VDV-PROGRAM",
      "DE-DT-11-2027-OFFICIAL-6680-25PCT-CLIFF",
      "DE-DT-12-2027-BELOW-CLIFF-1669",
      "DE-DT-13-UNBEATABLE-CHEAP-LOCAL-ABO-49EUR"
    ]
  },
  "acceptance": {
    "capabilities": [
      "amount",
      "boundary",
      "field"
    ],
    "print": true,
    "offline": true
  }
});
  if (typeof module !== 'undefined' && module.exports) {
    module.exports = descriptor;
  } else {
    root.CalculatorDescriptor = descriptor;
  }
})(typeof globalThis !== 'undefined' ? globalThis : (typeof self !== 'undefined' ? self : this));
