# Deutschlandticket-Rechner (`de-deutschlandticket`)

Offline, `(A)`-class German (`DE`, `[de, en]`) **Deutschlandticket & Jobticket Break-Even Calculator** built on `calculator-kit` exact `BigInt` Euro-cent arithmetic.

## Highlights

- **2025–2027+ Statutory Tariff Switcher**: Supports the official **2026 tariff (`63,00 €/month`)**, historical **2025 tariff (`58,00 €/month`)**, and a **2027+ custom price (`1,00 € .. 300,00 €`)** for future Verkehrsministerkonferenz / Bundesrat adjustments.
- **Exact VDV 25% Jobticket Discount Cliff (§ 3 Nr. 15 EStG)**: Models the statutory 25% employer subsidy threshold (`≥ 15,75 €` in 2026; `≥ 14,50 €` in 2025) that unlocks the extra **5% transit-authority discount** (`59,85 €` issue price → `44,10 €` employee net cost vs. `47,26 €` at `15,74 €`), with a 1-tap threshold button and near-cliff warnings.
- **Hybrid Homeoffice & 3-Way Alternative Break-Even**: Compares your net Deutschlandticket cost against round-trip single/day tickets + monthly regional leisure trips AND an optional local Verbund pass, computing both exact whole and 1-decimal break-even office days per month.
- **Default-Deny Privacy & 100% Offline Portability**: Zero server requests, default-deny Share link privacy, installable PWA + downloadable `offline.html`, UTF-8 BOM CSV export, and clean single-column A4 `@media print` report.

## Verification

```powershell
node tools/prepare-preview.mjs
node --test tools/verify.mjs
node ../webapp-kit/tools/test-profile.mjs . --require-confirmed
node ../webapp-kit/tools/verify-calc-app.mjs de-deutschlandticket --smoke
```

## License

MIT License · © 2026 TaiOne
