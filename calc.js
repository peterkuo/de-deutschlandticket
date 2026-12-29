'use strict';

// Single-source-of-truth adapter delegating all German Deutschlandticket (2025 58 €, 2026 63 €, 2027+ custom),
// VDV 25% Jobticket statutory discount cliff (5% off issue price), § 3 Nr. 15 EStG tax-free subsidy,
// and hybrid commuter break-even calculations to calculator-kit + descriptor.
const DeDticketCalc = (() => {
const isNodeCjs = typeof module !== 'undefined' && typeof require === 'function';
const CK = isNodeCjs
  ? require('./calc-kit.js')
  : (typeof CalculatorKit !== 'undefined' ? CalculatorKit : null);
const DESCRIPTOR = isNodeCjs
  ? require('./calc-descriptor.js')
  : (typeof CalculatorDescriptor !== 'undefined' ? CalculatorDescriptor : null);

if (!CK || !DESCRIPTOR) {
  throw new Error('CalculatorKit runtime and CalculatorDescriptor must be loaded before calc.js');
}

const kitEngine = CK.createCalculatorEngine(DESCRIPTOR);
const DE_PARAMS = DESCRIPTOR.params.de2026;
const ACTIVE_RULESET = DESCRIPTOR.ruleSets[0];

// Annual statutory checkpoint, not a hard lockout (R130/R196).
const LAW_META = Object.freeze({
  region: 'DE',
  taxYear: Number(DESCRIPTOR.LAW_META.taxYear),
  effectiveFrom: DESCRIPTOR.LAW_META.effectiveFrom,
  reviewDue: DESCRIPTOR.LAW_META.reviewDue,
  authority: DESCRIPTOR.LAW_META.authority,
  officialUrl: DESCRIPTOR.LAW_META.officialUrl
});

function isLawReviewDue(now = new Date()) {
  const day = now.getFullYear() * 10000 + (now.getMonth() + 1) * 100 + now.getDate();
  return day >= Number(LAW_META.reviewDue.replaceAll('-', ''));
}

const TARIFF_MODES = Object.freeze(['2026', '2027', '2025', 'custom']);
const PRICE_2027_CENTS = Number(DE_PARAMS.price2027Cents);
const PRICE_2026_CENTS = Number(DE_PARAMS.price2026Cents);
const PRICE_2025_CENTS = Number(DE_PARAMS.price2025Cents);
const MIN_CUSTOM_TICKET_CENTS = Number(DE_PARAMS.minCustomTicketCents);
const MAX_TICKET_CENTS = Number(DE_PARAMS.maxTicketCents);
const MAX_SUBSIDY_CENTS = Number(DE_PARAMS.maxSubsidyCents);
const MAX_COMMUTE_DAYS_TENTHS = Number(DE_PARAMS.maxCommuteDaysTenths);
const MAX_DAILY_COST_CENTS = Number(DE_PARAMS.maxDailyCostCents);
const MAX_LEISURE_CENTS = Number(DE_PARAMS.maxLeisureCents);
const MAX_ALT_PASS_CENTS = Number(DE_PARAMS.maxAltPassCents);

const DEFAULT_STATE = Object.freeze({
  tariffMode: '2026',
  customTicketPriceCents: 6900,
  jobticketProgram: true,
  employerSubsidyCents: 0,
  commuteDaysPerMonth: 12,
  dailyCommuteCostCents: 680,
  monthlyRegionalLeisureCents: 1400,
  altLocalPassCents: 8600
});

const PRESET_SCENARIOS = Object.freeze({
  hybrid3d: Object.freeze({
    tariffMode: '2026',
    customTicketPriceCents: 6900,
    jobticketProgram: true,
    employerSubsidyCents: 0,
    commuteDaysPerMonth: 12,
    dailyCommuteCostCents: 680,
    monthlyRegionalLeisureCents: 1400,
    altLocalPassCents: 8600
  }),
  hybrid2d: Object.freeze({
    tariffMode: '2026',
    customTicketPriceCents: 6900,
    jobticketProgram: true,
    employerSubsidyCents: 0,
    commuteDaysPerMonth: 8.5,
    dailyCommuteCostCents: 680,
    monthlyRegionalLeisureCents: 1400,
    altLocalPassCents: 8600
  }),
  onsite5d: Object.freeze({
    tariffMode: '2026',
    customTicketPriceCents: 6900,
    jobticketProgram: true,
    employerSubsidyCents: 0,
    commuteDaysPerMonth: 21,
    dailyCommuteCostCents: 680,
    monthlyRegionalLeisureCents: 1400,
    altLocalPassCents: 8600
  }),
  jobticket25: Object.freeze({
    tariffMode: '2026',
    customTicketPriceCents: 6900,
    jobticketProgram: true,
    employerSubsidyCents: 1575,
    commuteDaysPerMonth: 12,
    dailyCommuteCostCents: 680,
    monthlyRegionalLeisureCents: 1400,
    altLocalPassCents: 8600
  })
});

// Sign-after-rounding Euro formatter: -0.004 prints "0,00 €" (never "−0,00 €"), -0.50 prints "−0,50 €".
function fmtEuro(n, lang = 'de') {
  const num = Number(n) || 0;
  const roundedMag = Math.round(Math.abs(num) * 100);
  const neg = num < 0 && roundedMag > 0 ? '−' : '';
  const absEur = roundedMag / 100;
  const formatted = new Intl.NumberFormat(lang === 'de' ? 'de-DE' : 'en-IE', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2
  }).format(absEur);
  return lang === 'de' ? `${neg}${formatted}\u00A0€` : `${neg}€${formatted}`;
}

function fmtSignedEuro(n, lang = 'de') {
  const num = Number(n) || 0;
  const roundedMag = Math.round(Math.abs(num) * 100);
  const sign = roundedMag === 0 ? '' : (num > 0 ? '+' : '−');
  const absEur = roundedMag / 100;
  const formatted = new Intl.NumberFormat(lang === 'de' ? 'de-DE' : 'en-IE', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2
  }).format(absEur);
  return lang === 'de' ? `${sign}${formatted}\u00A0€` : `${sign}€${formatted}`;
}

function fmtEuroCents(cents, lang = 'de') {
  return fmtEuro(Number(cents) / 100, lang);
}

function fmtSignedEuroCents(cents, lang = 'de') {
  return fmtSignedEuro(Number(cents) / 100, lang);
}

function formatCentsForInput(cents, lang = 'de') {
  const sep = lang === 'de' ? ',' : '.';
  return CK.formatMinorToDecimalString(BigInt(Math.round(Number(cents) || 0)), 2, sep);
}

function formatTenthsForInput(daysVal, lang = 'de') {
  const tenths = Math.round((Number(daysVal) || 0) * 10);
  if (tenths % 10 === 0) return String(tenths / 10);
  const sep = lang === 'de' ? ',' : '.';
  return `${Math.floor(Math.abs(tenths) / 10)}${sep}${Math.abs(tenths) % 10}`;
}

// Strict dual-separator Euro parser: accepts German comma ("15,75") or dot ("15.75"),
// while strictly rejecting mixed separators ("1.234,56"), thousands grouping ("1.000", "1,000"),
// >2 decimals ("15,755"), spaces ("1 000"), and negatives.
function parseEuroCentsStrict(raw, { minCents = 0, maxCents = MAX_LEISURE_CENTS } = {}) {
  if (typeof raw !== 'string') {
    return { ok: false, status: 'invalid', reason: 'not-string', value: null };
  }
  const trimmed = raw.trim();
  if (!trimmed) {
    return { ok: false, status: 'missing', reason: 'empty', value: null };
  }
  if (trimmed.includes(',') && trimmed.includes('.')) {
    return { ok: false, status: 'invalid', reason: 'mixed-separators', value: null };
  }
  const decimal = trimmed.includes('.') ? '.' : ',';
  const parsed = CK.parseStrictInputNumber(trimmed, {
    digits: 2,
    decimal,
    allowGrouping: false,
    allowSpaceGrouping: false,
    signed: false,
    min: BigInt(minCents),
    max: BigInt(maxCents)
  });
  if (parsed.status !== 'ok') {
    return { ok: false, status: parsed.status, reason: parsed.reason || parsed.status, value: null };
  }
  return {
    ok: true,
    status: 'ok',
    reason: null,
    value: CK.toSafeIntegerOrThrow(parsed.value)
  };
}

// Strict dual-separator tenths-of-days parser (0.0 .. 31.0 days/month):
// accepts "12", "8,5", "8.5"; rejects "8,55", "1.000", "-1", "31,1".
function parseDaysTenthsStrict(raw, { minTenths = 0, maxTenths = MAX_COMMUTE_DAYS_TENTHS } = {}) {
  if (typeof raw !== 'string') {
    return { ok: false, status: 'invalid', reason: 'not-string', value: null };
  }
  const trimmed = raw.trim();
  if (!trimmed) {
    return { ok: false, status: 'missing', reason: 'empty', value: null };
  }
  if (trimmed.includes(',') && trimmed.includes('.')) {
    return { ok: false, status: 'invalid', reason: 'mixed-separators', value: null };
  }
  const decimal = trimmed.includes('.') ? '.' : ',';
  const parsed = CK.parseStrictInputNumber(trimmed, {
    digits: 1,
    decimal,
    allowGrouping: false,
    allowSpaceGrouping: false,
    signed: false,
    min: BigInt(minTenths),
    max: BigInt(maxTenths)
  });
  if (parsed.status !== 'ok') {
    return { ok: false, status: parsed.status, reason: parsed.reason || parsed.status, value: null };
  }
  const tenths = CK.toSafeIntegerOrThrow(parsed.value);
  return {
    ok: true,
    status: 'ok',
    reason: null,
    tenths,
    value: tenths / 10
  };
}

function clampInt(val, min, max, fallback) {
  if (typeof val !== 'number' || !Number.isFinite(val)) return fallback;
  return Math.min(max, Math.max(min, Math.round(val)));
}

function clampTenths(val, minTenths, maxTenths, fallback) {
  if (typeof val !== 'number' || !Number.isFinite(val)) return fallback;
  const t = Math.min(maxTenths, Math.max(minTenths, Math.round(val * 10)));
  return t / 10;
}

function normalizeStateRuntime(raw) {
  const obj = raw && typeof raw === 'object' ? raw : {};
  const tariffMode = TARIFF_MODES.includes(obj.tariffMode) ? obj.tariffMode : DEFAULT_STATE.tariffMode;
  const customTicketPriceCents = clampInt(
    obj.customTicketPriceCents,
    MIN_CUSTOM_TICKET_CENTS,
    MAX_TICKET_CENTS,
    DEFAULT_STATE.customTicketPriceCents
  );
  const jobticketProgram = typeof obj.jobticketProgram === 'boolean'
    ? obj.jobticketProgram
    : DEFAULT_STATE.jobticketProgram;
  const employerSubsidyCents = clampInt(
    obj.employerSubsidyCents,
    0,
    MAX_SUBSIDY_CENTS,
    DEFAULT_STATE.employerSubsidyCents
  );
  const commuteDaysPerMonth = clampTenths(
    obj.commuteDaysPerMonth,
    0,
    MAX_COMMUTE_DAYS_TENTHS,
    DEFAULT_STATE.commuteDaysPerMonth
  );
  const dailyCommuteCostCents = clampInt(
    obj.dailyCommuteCostCents,
    0,
    MAX_DAILY_COST_CENTS,
    DEFAULT_STATE.dailyCommuteCostCents
  );
  const monthlyRegionalLeisureCents = clampInt(
    obj.monthlyRegionalLeisureCents,
    0,
    MAX_LEISURE_CENTS,
    DEFAULT_STATE.monthlyRegionalLeisureCents
  );
  const altLocalPassCents = clampInt(
    obj.altLocalPassCents,
    0,
    MAX_ALT_PASS_CENTS,
    DEFAULT_STATE.altLocalPassCents
  );
  return {
    tariffMode,
    customTicketPriceCents,
    jobticketProgram,
    employerSubsidyCents,
    commuteDaysPerMonth,
    dailyCommuteCostCents,
    monthlyRegionalLeisureCents,
    altLocalPassCents
  };
}

function detectMatchingPreset(st) {
  if (!st || typeof st !== 'object') return null;
  const sTenths = Math.round(Number(st.commuteDaysPerMonth) * 10);
  for (const [key, p] of Object.entries(PRESET_SCENARIOS)) {
    if (
      st.tariffMode === p.tariffMode &&
      st.jobticketProgram === p.jobticketProgram &&
      st.employerSubsidyCents === p.employerSubsidyCents &&
      sTenths === Math.round(p.commuteDaysPerMonth * 10) &&
      st.dailyCommuteCostCents === p.dailyCommuteCostCents &&
      st.monthlyRegionalLeisureCents === p.monthlyRegionalLeisureCents &&
      st.altLocalPassCents === p.altLocalPassCents &&
      (st.tariffMode !== 'custom' || st.customTicketPriceCents === p.customTicketPriceCents)
    ) {
      return key;
    }
  }
  return null;
}

function encodeScenarioHash(cleanState) {
  const s = normalizeStateRuntime(cleanState);
  const p = new URLSearchParams({
    tm: s.tariffMode,
    jt: s.jobticketProgram ? '1' : '0',
    sub: String(s.employerSubsidyCents),
    cd: String(Math.round(s.commuteDaysPerMonth * 10)),
    dc: String(s.dailyCommuteCostCents),
    lz: String(s.monthlyRegionalLeisureCents),
    ap: String(s.altLocalPassCents)
  });
  if (s.tariffMode === 'custom') {
    p.set('cp', String(s.customTicketPriceCents));
  }
  return '#' + p.toString();
}

function parseScenarioHash(hashStr) {
  if (typeof hashStr !== 'string' || hashStr.length < 2) return null;
  try {
    const raw = hashStr.startsWith('#') ? hashStr.slice(1) : hashStr;
    const p = new URLSearchParams(raw);
    if (!p.has('tm') && !p.has('sub') && !p.has('cd')) return null;

    const tm = p.get('tm') ?? DEFAULT_STATE.tariffMode;
    if (!TARIFF_MODES.includes(tm)) return null;

    const parseBoundedIntParam = (key, min, max, fallback) => {
      if (!p.has(key)) return fallback;
      const v = p.get(key);
      if (!/^\d+$/.test(v)) return null;
      const n = Number(v);
      if (!Number.isSafeInteger(n) || n < min || n > max) return null;
      return n;
    };

    const cp = parseBoundedIntParam('cp', MIN_CUSTOM_TICKET_CENTS, MAX_TICKET_CENTS, DEFAULT_STATE.customTicketPriceCents);
    const sub = parseBoundedIntParam('sub', 0, MAX_SUBSIDY_CENTS, DEFAULT_STATE.employerSubsidyCents);
    const cdTenths = parseBoundedIntParam('cd', 0, MAX_COMMUTE_DAYS_TENTHS, Math.round(DEFAULT_STATE.commuteDaysPerMonth * 10));
    const dc = parseBoundedIntParam('dc', 0, MAX_DAILY_COST_CENTS, DEFAULT_STATE.dailyCommuteCostCents);
    const lz = parseBoundedIntParam('lz', 0, MAX_LEISURE_CENTS, DEFAULT_STATE.monthlyRegionalLeisureCents);
    const ap = parseBoundedIntParam('ap', 0, MAX_ALT_PASS_CENTS, DEFAULT_STATE.altLocalPassCents);

    if ([cp, sub, cdTenths, dc, lz, ap].some(x => x === null)) return null;

    const jtRaw = p.get('jt');
    if (jtRaw !== null && jtRaw !== '0' && jtRaw !== '1') return null;

    return normalizeStateRuntime({
      tariffMode: tm,
      customTicketPriceCents: cp,
      jobticketProgram: jtRaw === null ? DEFAULT_STATE.jobticketProgram : jtRaw === '1',
      employerSubsidyCents: sub,
      commuteDaysPerMonth: cdTenths / 10,
      dailyCommuteCostCents: dc,
      monthlyRegionalLeisureCents: lz,
      altLocalPassCents: ap
    });
  } catch {
    return null;
  }
}

const RUNTIME_FIELD_SPECS = Object.freeze([
  {
    stateKey: 'customTicketPriceCents',
    descKey: 'customTicketPriceEur',
    domId: 'customTicketPriceInput',
    kind: 'cents',
    min: MIN_CUSTOM_TICKET_CENTS,
    max: MAX_TICKET_CENTS,
    onlyWhenCustom: true
  },
  {
    stateKey: 'employerSubsidyCents',
    descKey: 'employerSubsidyEur',
    domId: 'employerSubsidyInput',
    kind: 'cents',
    min: 0,
    max: MAX_SUBSIDY_CENTS
  },
  {
    stateKey: 'commuteDaysPerMonth',
    descKey: 'commuteDaysPerMonth',
    domId: 'commuteDaysInput',
    kind: 'tenths',
    min: 0,
    max: MAX_COMMUTE_DAYS_TENTHS
  },
  {
    stateKey: 'dailyCommuteCostCents',
    descKey: 'dailyCommuteCostEur',
    domId: 'dailyCommuteCostInput',
    kind: 'cents',
    min: 0,
    max: MAX_DAILY_COST_CENTS
  },
  {
    stateKey: 'monthlyRegionalLeisureCents',
    descKey: 'monthlyRegionalLeisureEur',
    domId: 'monthlyLeisureInput',
    kind: 'cents',
    min: 0,
    max: MAX_LEISURE_CENTS
  },
  {
    stateKey: 'altLocalPassCents',
    descKey: 'altLocalPassEur',
    domId: 'altLocalPassInput',
    kind: 'cents',
    min: 0,
    max: MAX_ALT_PASS_CENTS
  }
]);

function projectSnapshotToResult(cleanState, snapshot, dateCtx) {
  const out = snapshot.outputs;
  const intOut = k => CK.toSafeIntegerOrThrow(out[k]);
  const breakEvenPossible = Boolean(out.breakEvenPossible);
  const breakEvenWithinMonth = Boolean(out.breakEvenWithinMonth);
  const paygBreakEvenPossible = Boolean(out.paygBreakEvenPossible);
  const paygBreakEvenWithinMonth = Boolean(out.paygBreakEvenWithinMonth);
  const altPassBlocksBreakEven = Boolean(out.altPassBlocksBreakEven);
  const rawWhole = intOut('breakEvenWholeDays');
  const rawTenths = intOut('breakEvenDaysTenths');
  const rawPaygWhole = intOut('paygBreakEvenWholeDays');
  const rawPaygTenths = intOut('paygBreakEvenDaysTenths');

  return {
    ok: true,
    status: 'ok',
    actionsAllowed: true,
    state: cleanState,
    snapshot,
    dateCtx,
    regularTicketCents: intOut('regularTicketCents'),
    minJobticketSubsidyCents: intOut('minJobticketSubsidyCents'),
    jobticketDiscountUnlocked: Boolean(out.jobticketDiscountUnlocked),
    vdvDiscountCents: intOut('vdvDiscountCents'),
    issuePriceCents: intOut('issuePriceCents'),
    employerSubsidyCents: intOut('employerSubsidyCents'),
    appliedSubsidyCents: intOut('appliedSubsidyCents'),
    excessSubsidyCents: intOut('excessSubsidyCents'),
    subsidyGapTo25PctCents: intOut('subsidyGapTo25PctCents'),
    employeeNetMonthlyCents: intOut('employeeNetMonthlyCents'),
    employeeNetAnnualCents: intOut('employeeNetAnnualCents'),
    paygCommuteCents: intOut('paygCommuteCents'),
    paygTotalMonthlyCents: intOut('paygTotalMonthlyCents'),
    hasAltLocalPass: Boolean(out.hasAltLocalPass),
    altPassIsCheaperThanPayg: Boolean(out.altPassIsCheaperThanPayg),
    bestAlternativeCents: intOut('bestAlternativeCents'),
    monthlySavingsCents: intOut('monthlySavingsCents'),
    annualSavingsCents: intOut('annualSavingsCents'),
    savingsVsPaygMonthlyCents: intOut('savingsVsPaygMonthlyCents'),
    isWorthwhile: Boolean(out.isWorthwhile),
    netToCoverByCommuteCents: intOut('netToCoverByCommuteCents'),
    altPassBlocksBreakEven,
    paygBreakEvenPossible,
    paygBreakEvenWithinMonth,
    paygBreakEvenWholeDays: paygBreakEvenPossible ? rawPaygWhole : null,
    paygBreakEvenDaysTenths: paygBreakEvenPossible ? rawPaygTenths : null,
    paygBreakEvenDays: paygBreakEvenPossible ? rawPaygTenths / 10 : null,
    breakEvenPossible,
    breakEvenWithinMonth,
    breakEvenWholeDays: breakEvenPossible ? rawWhole : null,
    breakEvenDaysTenths: breakEvenPossible ? rawTenths : null,
    breakEvenDays: breakEvenPossible ? rawTenths / 10 : null
  };
}

function evaluateRuntimeWithDrafts(state = DEFAULT_STATE, drafts = {}, options = {}) {
  const now = options.now instanceof Date ? options.now : new Date();
  const dateCtx = CK.resolveUiEvaluationDate(DESCRIPTOR, options.evaluationDate, now);
  if (dateCtx.status === 'notApplicable') {
    return {
      ok: false,
      status: 'notApplicable',
      errorDomId: null,
      errorKind: 'date',
      reason: dateCtx.reason,
      actionsAllowed: false,
      snapshot: null,
      dateCtx
    };
  }

  const tariffMode = TARIFF_MODES.includes(state.tariffMode) ? state.tariffMode : DEFAULT_STATE.tariffMode;
  const jobticketProgram = typeof state.jobticketProgram === 'boolean' ? state.jobticketProgram : DEFAULT_STATE.jobticketProgram;
  const cleanRuntime = { ...normalizeStateRuntime(state), tariffMode, jobticketProgram };

  for (const fSpec of RUNTIME_FIELD_SPECS) {
    if (fSpec.onlyWhenCustom && tariffMode !== 'custom') continue;
    if (Object.hasOwn(drafts, fSpec.stateKey)) {
      const rawDraft = drafts[fSpec.stateKey] === '__BAD_INPUT__' ? '' : String(drafts[fSpec.stateKey]);
      const parsed = fSpec.kind === 'tenths'
        ? parseDaysTenthsStrict(rawDraft, { minTenths: fSpec.min, maxTenths: fSpec.max })
        : parseEuroCentsStrict(rawDraft, { minCents: fSpec.min, maxCents: fSpec.max });
      if (!parsed.ok) {
        return {
          ok: false,
          status: parsed.status,
          errorDomId: fSpec.domId,
          errorKind: fSpec.kind,
          reason: parsed.reason,
          actionsAllowed: false,
          snapshot: null,
          dateCtx
        };
      }
      cleanRuntime[fSpec.stateKey] = parsed.value;
    }
  }

  const engineInputs = {
    tariffMode: cleanRuntime.tariffMode,
    customTicketPriceEur: CK.formatMinorToDecimalString(BigInt(cleanRuntime.customTicketPriceCents), 2, ','),
    jobticketProgram: cleanRuntime.jobticketProgram,
    employerSubsidyEur: CK.formatMinorToDecimalString(BigInt(cleanRuntime.employerSubsidyCents), 2, ','),
    commuteDaysPerMonth: CK.formatMinorToDecimalString(BigInt(Math.round(cleanRuntime.commuteDaysPerMonth * 10)), 1, ','),
    dailyCommuteCostEur: CK.formatMinorToDecimalString(BigInt(cleanRuntime.dailyCommuteCostCents), 2, ','),
    monthlyRegionalLeisureEur: CK.formatMinorToDecimalString(BigInt(cleanRuntime.monthlyRegionalLeisureCents), 2, ','),
    altLocalPassEur: CK.formatMinorToDecimalString(BigInt(cleanRuntime.altLocalPassCents), 2, ',')
  };

  const evalRes = kitEngine.evaluate(engineInputs, {
    evaluationDate: dateCtx.evaluationDate,
    now
  });
  if (!evalRes.actionsAllowed || !evalRes.snapshot) {
    return {
      ok: false,
      status: evalRes.status,
      errorDomId: null,
      errorKind: 'engine',
      reason: evalRes.reason,
      actionsAllowed: false,
      snapshot: null,
      dateCtx
    };
  }
  return projectSnapshotToResult(cleanRuntime, evalRes.snapshot, dateCtx);
}

// Strict evaluation accepting either string Euro/tenths inputs (like Oracles) or runtime cent/tenths fields.
function computeDeutschlandticket(input = {}, options = {}) {
  const src = input && typeof input === 'object' ? input : {};
  const tariffMode = src.tariffMode !== undefined ? src.tariffMode : DEFAULT_STATE.tariffMode;
  if (!TARIFF_MODES.includes(tariffMode)) {
    return { ok: false, status: 'invalid', errorField: 'tariffMode', actionsAllowed: false, snapshot: null };
  }
  if (src.jobticketProgram !== undefined && typeof src.jobticketProgram !== 'boolean') {
    return { ok: false, status: 'invalid', errorField: 'jobticketProgram', actionsAllowed: false, snapshot: null };
  }
  const jobticketProgram = src.jobticketProgram ?? DEFAULT_STATE.jobticketProgram;

  const runtimePatch = { ...DEFAULT_STATE, tariffMode, jobticketProgram };

  for (const fSpec of RUNTIME_FIELD_SPECS) {
    const hasStrKey = Object.hasOwn(src, fSpec.descKey) && fSpec.descKey !== fSpec.stateKey;
    const rawVal = hasStrKey ? src[fSpec.descKey] : src[fSpec.stateKey];
    if (rawVal === undefined) continue;

    if (typeof rawVal === 'string') {
      const parsed = fSpec.kind === 'tenths'
        ? parseDaysTenthsStrict(rawVal, { minTenths: fSpec.min, maxTenths: fSpec.max })
        : parseEuroCentsStrict(rawVal, { minCents: fSpec.min, maxCents: fSpec.max });
      if (!parsed.ok) {
        if (fSpec.onlyWhenCustom && tariffMode !== 'custom') continue;
        return {
          ok: false,
          status: parsed.status,
          errorField: fSpec.descKey,
          reason: parsed.reason,
          actionsAllowed: false,
          snapshot: null
        };
      }
      runtimePatch[fSpec.stateKey] = parsed.value;
    } else if (typeof rawVal === 'number') {
      if (fSpec.kind === 'tenths') {
        const scaled = Math.round(rawVal * 10);
        if (!Number.isFinite(rawVal) || Math.abs(rawVal - scaled / 10) > 1e-9 || scaled < fSpec.min || scaled > fSpec.max) {
          return { ok: false, status: 'outOfRange', errorField: fSpec.stateKey, actionsAllowed: false, snapshot: null };
        }
        runtimePatch[fSpec.stateKey] = scaled / 10;
      } else {
        if (!Number.isSafeInteger(rawVal) || rawVal < fSpec.min || rawVal > fSpec.max) {
          if (fSpec.onlyWhenCustom && tariffMode !== 'custom') continue;
          return { ok: false, status: 'outOfRange', errorField: fSpec.stateKey, actionsAllowed: false, snapshot: null };
        }
        runtimePatch[fSpec.stateKey] = rawVal;
      }
    } else {
      return { ok: false, status: 'invalid', errorField: fSpec.stateKey, actionsAllowed: false, snapshot: null };
    }
  }

  const hasExplicitDateOrClock = src.evaluationDate !== undefined || options.evaluationDate !== undefined || options.now !== undefined;
  return evaluateRuntimeWithDrafts(runtimePatch, {}, {
    evaluationDate: src.evaluationDate ?? options.evaluationDate ?? (hasExplicitDateOrClock ? undefined : ACTIVE_RULESET.from),
    now: options.now
  });
}

return Object.freeze({
  LAW_META,
  isLawReviewDue,
  TARIFF_MODES,
  PRICE_2027_CENTS,
  PRICE_2026_CENTS,
  PRICE_2025_CENTS,
  MIN_CUSTOM_TICKET_CENTS,
  MAX_TICKET_CENTS,
  MAX_SUBSIDY_CENTS,
  MAX_COMMUTE_DAYS_TENTHS,
  MAX_DAILY_COST_CENTS,
  MAX_LEISURE_CENTS,
  MAX_ALT_PASS_CENTS,
  DEFAULT_STATE,
  PRESET_SCENARIOS,
  fmtEuro,
  fmtSignedEuro,
  fmtEuroCents,
  fmtSignedEuroCents,
  formatCentsForInput,
  formatTenthsForInput,
  parseEuroCentsStrict,
  parseDaysTenthsStrict,
  normalizeStateRuntime,
  detectMatchingPreset,
  encodeScenarioHash,
  parseScenarioHash,
  evaluateRuntimeWithDrafts,
  computeDeutschlandticket
});
})();

if (typeof module !== 'undefined') {
  module.exports = DeDticketCalc;
}
