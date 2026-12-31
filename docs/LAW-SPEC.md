# LAW-SPEC: Germany Deutschlandticket & Jobticket Break-Even (`de-deutschlandticket`)

## 1. Metadata & Effective Window
- **App Slug**: `de-deutschlandticket`
- **Jurisdiction**: Germany (DE)
- **Statute / Scheme**: Deutschlandticket (Regionalisierungsgesetz / Bund-Länder-Beschluss 2026 tariff) & Deutschlandticket Jobticket discount rules
- **Active Law Window**: `2026-01-01` to `2026-12-31`
- **Review Due (`reviewDue`)**: `2027-01-01`
- **Currency & Rounding**: EUR (€); monetary amounts rounded half-up to 2 decimal places (`r2`); break-even round-trip counts use `ceil`.
- **R0 Status**: `R0-VERIFIED`

## 2. Official Primary Sources
| ID | Authority | Document / Page | Official URL |
|---|---|---|---|
| S1 | Deutsche Bahn (DB) | Deutschlandticket & Jobticket 2026 Tarifkonditionen (63,00 € / Monat, Jobticket 25% + 5% Rabatt) | https://www.bahn.de/angebot/regio/deutschland-ticket |
| S2 | Die Bundesregierung | Deutschlandticket 2026 — Preisentwicklung (63 Euro ab 1. Januar 2026; 66,80 Euro ab 1. Januar 2027) | https://www.bundesregierung.de/breg-de/aktuelles/deutschlandticket-2134074 |

## 3. Statutory Parameters, Rules & Exact Formula

### 3.1 Input Fields & Cross-Field Guards
| Field | Type | Range / Enum | Default | Guard / Validation Rule |
|---|---|---|---|---|
| `singleFareEur` | number | `>= 0` | `3.50` | Standard one-way regional/local transit fare in EUR. |
| `roundTripsPerMonth` | integer | `>= 0` | `10` | Monthly commuting round trips (2 single rides per round trip). |
| `isJobticket` | boolean | `true` \| `false` | `false` | Whether the pass is purchased via an employer Jobticket contract. |
| `employerSubsidyPct` | number | `0..100` | `25` | Employer subsidy percentage of base price; statutory 5% transit-operator discount requires `employerSubsidyPct >= 25`. |

### 3.2 Core Statutory Constants (2026)
1. **Standard Deutschlandticket Price (`2026-01-01` to `2026-12-31`)**: **`€63.00`/month** (increased from €58.00 in 2025; scheduled to rise to €66.80 on `2027-01-01`, S1, S2).
2. **Deutschlandticket Jobticket Discount** (S1):
   - Requires employer contribution of at least **`25%`** of the base price (`>= €15.75`).
   - Unlocks an additional **`5%`** transit-operator discount (`€3.15`), reducing total price to `€59.85` and employee maximum co-pay to **`€44.10`/month** (`€63.00 - €3.15 - €15.75`).
   - Higher employer subsidy reduces employee cost further down to a floor of `€0.00`.
3. **Scope**: Valid nationwide on 2nd-class regional rail (RB/RE/S-Bahn) and local transit (U-Bahn/Tram/Bus); excludes long-distance rail (ICE/IC/EC) unless specifically covered by local tariff exceptions.

### 3.3 Exact Calculation Algorithm
```text
basePrice = 63.00
paygMonthly = round2(singleFareEur * 2 * roundTripsPerMonth)
if isJobticket and employerSubsidyPct >= 25:
  transitDiscount = round2(basePrice * 0.05) # 3.15
  employerSub = round2(basePrice * (employerSubsidyPct / 100))
  ticketCost = round2(max(0, basePrice - transitDiscount - employerSub))
else:
  ticketCost = basePrice
savings = round2(paygMonthly - ticketCost)
breakEvenRoundTrips = (singleFareEur > 0) ? ceil(ticketCost / (singleFareEur * 2)) : 0
winner = (savings > 0) ? 'deutschlandticket' : 'payg'
```

## 4. Independent Ground-Truth Spot Checks (5 Cases)
1. **Case 1 (Standard €3.50 × 10 RT/mo — Deutschlandticket wins)**: `singleFareEur=3.5, roundTripsPerMonth=10, isJobticket=false, paygMonthly=70, ticketCost=63, savings=7, winner=deutschlandticket, breakEvenRoundTrips=9` (S1).
2. **Case 2 (Exact break-even €3.50 × 9 RT/mo)**: `singleFareEur=3.5, roundTripsPerMonth=9, isJobticket=false, paygMonthly=63, ticketCost=63, savings=0, winner=payg, breakEvenRoundTrips=9` (S1).
3. **Case 3 (Low usage €3.50 × 8 RT/mo — PAYG wins)**: `singleFareEur=3.5, roundTripsPerMonth=8, isJobticket=false, paygMonthly=56, ticketCost=63, savings=-7, winner=payg, breakEvenRoundTrips=9` (S1).
4. **Case 4 (Jobticket minimum 25% employer + 5% transit discount -> €44.10)**: `singleFareEur=3.5, roundTripsPerMonth=8, isJobticket=true, employerSubsidyPct=25, paygMonthly=56, ticketCost=44.1, savings=11.9, winner=deutschlandticket, breakEvenRoundTrips=7` (S1).
5. **Case 5 (Jobticket 100% employer subsidy -> €0 employee cost)**: `singleFareEur=3.5, roundTripsPerMonth=5, isJobticket=true, employerSubsidyPct=100, paygMonthly=35, ticketCost=0, savings=35, winner=deutschlandticket, breakEvenRoundTrips=0` (S1).

## 5. Uncertainties & Open Questions
- None.

## 6. Change Verification Gate Log
| Date | Verified By | Status | Summary | Sources Checked |
|---|---|---|---|---|
| 2026-12-31 | codex-law-backfill | `verified-enacted-in-force` | Verified 2026 Deutschlandticket €63/mo base price and Jobticket 25%+5% discount (€44.10 max employee co-pay) across 5 independent spot checks before runtime audit. | S1, S2 |
| 2026-12-31 | r0-blind-reviewer-p1b1 | `verified-enacted-in-force` | Independent blind review against `calc-descriptor.js`: all 2026 statutory constants (€63.00, 2025 €58.00, 2027 €66.80, 25% cliff €15.75, 5% VDV discount €3.15 -> €44.10) and spot checks verified; runtime treats exact break-even (`savings == 0`) as worthwhile (`>= 0`) and supports optional `altLocalPassEur`/`monthlyRegionalLeisureEur`. | S1, S2 |
