'use strict';

(() => {
const isNodeCjs = typeof module !== 'undefined' && typeof require === 'function';
const dtCalcMod = isNodeCjs
  ? require('./calc.js')
  : (typeof DeDticketCalc !== 'undefined' ? DeDticketCalc : null);

if (!dtCalcMod) {
  throw new Error('DeDticketCalc (calc.js) must be loaded before app.js');
}

const {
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
  evaluateRuntimeWithDrafts
} = dtCalcMod;

if (typeof document !== 'undefined') {
  const el = id => document.getElementById(id);

  const stateSchema = CalculatorKit.createStrictStateSchema({
    tariffMode: { type: 'enum', options: [...TARIFF_MODES], default: DEFAULT_STATE.tariffMode },
    customTicketPriceCents: {
      type: 'int',
      min: MIN_CUSTOM_TICKET_CENTS,
      max: MAX_TICKET_CENTS,
      default: DEFAULT_STATE.customTicketPriceCents,
      v2String: true
    },
    jobticketProgram: { type: 'boolean', default: DEFAULT_STATE.jobticketProgram },
    employerSubsidyCents: {
      type: 'int',
      min: 0,
      max: MAX_SUBSIDY_CENTS,
      default: DEFAULT_STATE.employerSubsidyCents,
      v2String: true
    },
    commuteDaysPerMonth: {
      type: 'tenths',
      min: 0,
      max: 31,
      default: DEFAULT_STATE.commuteDaysPerMonth
    },
    dailyCommuteCostCents: {
      type: 'int',
      min: 0,
      max: MAX_DAILY_COST_CENTS,
      default: DEFAULT_STATE.dailyCommuteCostCents,
      v2String: true
    },
    monthlyRegionalLeisureCents: {
      type: 'int',
      min: 0,
      max: MAX_LEISURE_CENTS,
      default: DEFAULT_STATE.monthlyRegionalLeisureCents,
      v2String: true
    },
    altLocalPassCents: {
      type: 'int',
      min: 0,
      max: MAX_ALT_PASS_CENTS,
      default: DEFAULT_STATE.altLocalPassCents,
      v2String: true
    }
  }, {
    normalizeState: normalizeStateRuntime
  });

  const PRESET_BTN_MAP = [
    ['hybrid3d', 'presetHybrid3Btn'],
    ['hybrid2d', 'presetHybrid2Btn'],
    ['onsite5d', 'presetOnsite5Btn'],
    ['jobticket25', 'presetJobticket25Btn']
  ];

  const fmtTenthsDisplay = (tenthsInt, lang) => {
    const sep = lang === 'de' ? ',' : '.';
    const abs = Math.abs(Math.round(tenthsInt));
    return `${Math.floor(abs / 10)}${sep}${abs % 10}`;
  };

  let currentMin25SubsidyCents = 1575;

  function activeRegularCentsPreview(state) {
    if (state.tariffMode === '2026') return PRICE_2026_CENTS;
    if (state.tariffMode === '2027') return PRICE_2027_CENTS;
    if (state.tariffMode === '2025') return PRICE_2025_CENTS;
    return state.customTicketPriceCents;
  }

  function formatBreakEvenSummary(res, lang, t) {
    if (res.altPassBlocksBreakEven) {
      return t.kpiBreakEvenBlockedByPassFmt.replaceAll('{pass}', fmtEuroCents(res.state.altLocalPassCents, lang));
    }
    if (res.netToCoverByCommuteCents === 0) return t.kpiBreakEvenZero;
    if (!res.breakEvenPossible) return t.kpiBreakEvenImpossible;
    if (!res.breakEvenWithinMonth) {
      return t.kpiBreakEvenOver31Fmt.replaceAll('{whole}', String(res.breakEvenWholeDays));
    }
    return t.kpiBreakEvenDaysFmt
      .replaceAll('{whole}', String(res.breakEvenWholeDays))
      .replaceAll('{tenths}', fmtTenthsDisplay(res.breakEvenDaysTenths, lang));
  }

  function formatBreakEvenClause(res, lang, t) {
    if (res.altPassBlocksBreakEven) {
      const paygHint = res.paygBreakEvenPossible && res.paygBreakEvenWithinMonth
        ? t.bePaygSubHintFmt.replaceAll('{whole}', String(res.paygBreakEvenWholeDays))
        : '';
      return t.beClauseBlockedByPassFmt
        .replaceAll('{pass}', fmtEuroCents(res.state.altLocalPassCents, lang))
        .replaceAll('{paygHint}', paygHint);
    }
    if (res.netToCoverByCommuteCents === 0) return t.beClauseZero;
    if (!res.breakEvenPossible) return t.beClauseImpossible;
    if (!res.breakEvenWithinMonth) {
      return t.beClauseOver31Fmt.replaceAll('{whole}', String(res.breakEvenWholeDays));
    }
    return t.beClauseNormalFmt
      .replaceAll('{whole}', String(res.breakEvenWholeDays))
      .replaceAll('{tenths}', fmtTenthsDisplay(res.breakEvenDaysTenths, lang));
  }

  const workbench = CalculatorKit.mountCalculatorWorkbench({
    appId: 'de-deutschlandticket',
    release: typeof RELEASE === 'string' ? RELEASE : '',
    messages,
    matchLanguage,
    detectLanguage,
    stateSchema,
    normalizeState: normalizeStateRuntime,
    parseHashState: () => parseScenarioHash(location.hash),
    isLawReviewDue,
    inputs: [
      {
        id: 'customTicketPriceInput',
        field: 'customTicketPriceCents',
        parse: raw => parseEuroCentsStrict(raw, { minCents: MIN_CUSTOM_TICKET_CENTS, maxCents: MAX_TICKET_CENTS }),
        formatDisplay: (val, { lang }) => formatCentsForInput(val, lang),
        formatFocus: (val, { lang }) => formatCentsForInput(val, lang),
        stepDownId: 'customPriceDown',
        stepUpId: 'customPriceUp',
        stepDelta: 100,
        stepMin: MIN_CUSTOM_TICKET_CENTS,
        stepMax: MAX_TICKET_CENTS
      },
      {
        id: 'employerSubsidyInput',
        field: 'employerSubsidyCents',
        parse: raw => parseEuroCentsStrict(raw, { minCents: 0, maxCents: MAX_SUBSIDY_CENTS }),
        formatDisplay: (val, { lang }) => formatCentsForInput(val, lang),
        formatFocus: (val, { lang }) => formatCentsForInput(val, lang),
        stepDownId: 'subsidyDown',
        stepUpId: 'subsidyUp',
        stepDelta: 500,
        stepMin: 0,
        stepMax: MAX_SUBSIDY_CENTS
      },
      {
        id: 'commuteDaysInput',
        field: 'commuteDaysPerMonth',
        parse: raw => parseDaysTenthsStrict(raw, { minTenths: 0, maxTenths: MAX_COMMUTE_DAYS_TENTHS }),
        formatDisplay: (val, { lang }) => formatTenthsForInput(val, lang),
        formatFocus: (val, { lang }) => formatTenthsForInput(val, lang),
        stepDownId: 'commuteDaysDown',
        stepUpId: 'commuteDaysUp',
        stepDelta: 1,
        stepMin: 0,
        stepMax: 31,
        stepPrecision: 1
      },
      {
        id: 'dailyCommuteCostInput',
        field: 'dailyCommuteCostCents',
        parse: raw => parseEuroCentsStrict(raw, { minCents: 0, maxCents: MAX_DAILY_COST_CENTS }),
        formatDisplay: (val, { lang }) => formatCentsForInput(val, lang),
        formatFocus: (val, { lang }) => formatCentsForInput(val, lang),
        stepDownId: 'dailyCostDown',
        stepUpId: 'dailyCostUp',
        stepDelta: 50,
        stepMin: 0,
        stepMax: MAX_DAILY_COST_CENTS
      },
      {
        id: 'monthlyLeisureInput',
        field: 'monthlyRegionalLeisureCents',
        parse: raw => parseEuroCentsStrict(raw, { minCents: 0, maxCents: MAX_LEISURE_CENTS }),
        formatDisplay: (val, { lang }) => formatCentsForInput(val, lang),
        formatFocus: (val, { lang }) => formatCentsForInput(val, lang),
        stepDownId: 'leisureDown',
        stepUpId: 'leisureUp',
        stepDelta: 500,
        stepMin: 0,
        stepMax: MAX_LEISURE_CENTS
      },
      {
        id: 'altLocalPassInput',
        field: 'altLocalPassCents',
        parse: raw => parseEuroCentsStrict(raw, { minCents: 0, maxCents: MAX_ALT_PASS_CENTS }),
        formatDisplay: (val, { lang }) => formatCentsForInput(val, lang),
        formatFocus: (val, { lang }) => formatCentsForInput(val, lang),
        stepDownId: 'altPassDown',
        stepUpId: 'altPassUp',
        stepDelta: 500,
        stepMin: 0,
        stepMax: MAX_ALT_PASS_CENTS
      }
    ],
    segmented: [
      {
        selector: '[data-tariff-mode]',
        datasetKey: 'tariffMode',
        field: 'tariffMode',
        clearDraftsOnSelect: nextMode => (nextMode === 'custom' ? [] : ['customTicketPriceCents'])
      }
    ],
    toggles: [
      {
        id: 'jobticketProgramBtn',
        field: 'jobticketProgram'
      }
    ],
    renderView({ state, drafts, hasDraftError, lang, t }) {
      const customBox = el('customTicketPriceBox');
      if (customBox) {
        customBox.hidden = state.tariffMode !== 'custom';
      }

      const activeDraftKeys = Object.keys(drafts).filter(
        k => !(k === 'customTicketPriceCents' && state.tariffMode !== 'custom')
      );
      const matchedPreset = activeDraftKeys.length > 0 ? null : detectMatchingPreset(state);
      for (const [key, btnId] of PRESET_BTN_MAP) {
        const btn = el(btnId);
        if (btn) btn.setAttribute('aria-pressed', String(matchedPreset === key));
      }

      // Update 1-tap 25% statutory threshold button preview label even during edits
      const regPreviewCents = activeRegularCentsPreview(state);
      const minSubPreview = Math.ceil(regPreviewCents / 4);
      const issueAt25Preview = Math.round((regPreviewCents * 95) / 100);
      const netAt25Preview = Math.max(0, issueAt25Preview - minSubPreview);
      currentMin25SubsidyCents = minSubPreview;
      const apply25Btn = el('apply25PctBtn');
      const apply25Span = el('apply25PctLabel');
      if (apply25Span) {
        apply25Span.textContent = t.apply25PctFmt
          .replaceAll('{minSub}', fmtEuroCents(minSubPreview, lang))
          .replaceAll('{net}', fmtEuroCents(netAt25Preview, lang));
      }

      const previousInvalid = document.querySelector('input[aria-invalid]');
      if (previousInvalid) {
        previousInvalid.removeAttribute('aria-invalid');
        previousInvalid.removeAttribute('aria-describedby');
      }
      const existingErr = el('fieldError');

      const res = evaluateRuntimeWithDrafts(state, drafts);
      const pill = el('statusPill');
      const banner = el('insightBanner');
      const heroOut = el('monthlySavingsOut');

      if (!res.ok || (hasDraftError && activeDraftKeys.length > 0)) {
        const badInput = res.errorDomId ? el(res.errorDomId) : null;
        const minAttr = badInput?.dataset.min || '0';
        const maxAttr = badInput?.dataset.max || '';
        const errMsg = res.status === 'notApplicable'
          ? t.dateNotApplicableHint
          : (res.errorKind === 'tenths'
              ? t.invalidDaysFmt.replaceAll('{min}', minAttr).replaceAll('{max}', maxAttr)
              : t.invalidEuroFmt.replaceAll('{min}', minAttr).replaceAll('{max}', maxAttr));

        if (badInput) {
          const errorNode = existingErr || document.createElement('small');
          errorNode.id = 'fieldError';
          errorNode.className = 'field-error';
          errorNode.setAttribute('role', 'alert');
          errorNode.textContent = errMsg;
          badInput.closest('.field').append(errorNode);
          badInput.setAttribute('aria-invalid', 'true');
          badInput.setAttribute('aria-describedby', errorNode.id);
        } else if (existingErr) {
          existingErr.remove();
        }

        if (apply25Btn) apply25Btn.disabled = true;
        heroOut.classList.remove('is-negative');
        for (const id of [
          'monthlySavingsOut', 'annualSavingsInlineOut',
          'barDticketVal', 'barPaygVal', 'barAltVal',
          'employeeNetOut', 'employeeAnnualSub',
          'breakEvenOut', 'issuePriceOut', 'bestAltOut'
        ]) {
          const node = el(id);
          if (node) node.textContent = '—';
        }
        el('barDticketFill').style.width = '0%';
        el('barPaygFill').style.width = '0%';
        el('barAltFill').style.width = '0%';
        pill.dataset.status = 'warn';
        pill.textContent = t.statusPaused;
        banner.dataset.tone = 'warn';
        banner.textContent = errMsg;
        return { actionsAllowed: false, snapshot: null };
      }

      if (existingErr) existingErr.remove();
      if (apply25Btn) apply25Btn.disabled = false;

      const traceNode = el('traceRuleVal');
      if (traceNode && res.snapshot) {
        traceNode.textContent = `${res.snapshot.ruleSetId} · ${res.snapshot.evaluationDate}`;
      }

      const perMo = t.perMonthSuffix;
      const perYr = t.perYearSuffix;
      const isLoss = res.monthlySavingsCents < 0;

      heroOut.textContent = `${fmtSignedEuroCents(res.monthlySavingsCents, lang)}${perMo}`;
      heroOut.classList.toggle('is-negative', isLoss);
      el('annualSavingsInlineOut').textContent = `${fmtSignedEuroCents(res.annualSavingsCents, lang)}${perYr}`;

      // Status pill
      if (res.monthlySavingsCents === 0) {
        pill.dataset.status = 'ok';
        pill.textContent = t.statusBreakEvenExact;
      } else if (isLoss) {
        pill.dataset.status = 'negative';
        pill.textContent = t.statusCheaperAltFmt.replaceAll('{loss}', fmtEuroCents(Math.abs(res.monthlySavingsCents), lang));
      } else if (res.jobticketDiscountUnlocked) {
        pill.dataset.status = 'ok';
        pill.textContent = t.statusJobticketFmt.replaceAll('{savings}', fmtSignedEuroCents(res.monthlySavingsCents, lang));
      } else {
        pill.dataset.status = 'ok';
        pill.textContent = t.statusWorthwhileFmt.replaceAll('{savings}', fmtSignedEuroCents(res.monthlySavingsCents, lang));
      }

      // 3-way visual cost bars
      const maxCost = Math.max(
        res.employeeNetMonthlyCents,
        res.paygTotalMonthlyCents,
        res.hasAltLocalPass ? res.state.altLocalPassCents : 0,
        100
      );
      const dtWidth = res.employeeNetMonthlyCents > 0
        ? Math.min(100, Math.max(4, (res.employeeNetMonthlyCents / maxCost) * 100))
        : 0;
      const paygWidth = res.paygTotalMonthlyCents > 0
        ? Math.min(100, Math.max(4, (res.paygTotalMonthlyCents / maxCost) * 100))
        : 0;
      const altWidth = res.hasAltLocalPass
        ? Math.min(100, Math.max(4, (res.state.altLocalPassCents / maxCost) * 100))
        : 0;

      const dtFill = el('barDticketFill');
      dtFill.style.width = `${dtWidth.toFixed(1)}%`;
      dtFill.classList.toggle('is-negative', isLoss);
      el('barPaygFill').style.width = `${paygWidth.toFixed(1)}%`;
      el('barAltFill').style.width = `${altWidth.toFixed(1)}%`;

      const dtVal = el('barDticketVal');
      dtVal.textContent = fmtEuroCents(res.employeeNetMonthlyCents, lang);
      dtVal.classList.toggle('negative-text', isLoss);
      dtVal.classList.toggle('accent-text', !isLoss);
      el('barPaygVal').textContent = fmtEuroCents(res.paygTotalMonthlyCents, lang);
      el('barAltVal').textContent = res.hasAltLocalPass
        ? fmtEuroCents(res.state.altLocalPassCents, lang)
        : t.barAltDisabled;

      // 4 KPI cells
      el('employeeNetOut').textContent = `${fmtEuroCents(res.employeeNetMonthlyCents, lang)}${perMo}`;
      el('employeeAnnualSub').textContent = t.kpiNetSubFmt.replaceAll('{annual}', fmtEuroCents(res.employeeNetAnnualCents, lang));
      el('breakEvenOut').textContent = formatBreakEvenSummary(res, lang, t);
      el('issuePriceOut').textContent = res.jobticketDiscountUnlocked
        ? t.kpiIssueUnlockedFmt
            .replaceAll('{issue}', fmtEuroCents(res.issuePriceCents, lang))
            .replaceAll('{disc}', fmtEuroCents(res.vdvDiscountCents, lang))
        : t.kpiIssueRegularFmt.replaceAll('{issue}', fmtEuroCents(res.issuePriceCents, lang));
      el('bestAltOut').textContent = res.altPassIsCheaperThanPayg
        ? t.kpiBestAltPassFmt.replaceAll('{amount}', fmtEuroCents(res.bestAlternativeCents, lang))
        : t.kpiBestAltPaygFmt.replaceAll('{amount}', fmtEuroCents(res.bestAlternativeCents, lang));

      // Statutory cliff, § 3 Nr. 15 EStG cap & break-even insight banner
      const beClause = formatBreakEvenClause(res, lang, t);
      const potentialVdvDiscCents = res.regularTicketCents - Math.round((res.regularTicketCents * 95) / 100);
      const subsidyClause = res.excessSubsidyCents > 0
        ? t.subsidyCapExcessFmt
            .replaceAll('{applied}', fmtEuroCents(res.appliedSubsidyCents, lang))
            .replaceAll('{excess}', fmtEuroCents(res.excessSubsidyCents, lang))
        : t.subsidyCapQualifiedFmt
            .replaceAll('{applied}', fmtEuroCents(res.appliedSubsidyCents, lang));

      if (res.state.jobticketProgram && res.employerSubsidyCents > 0 && !res.jobticketDiscountUnlocked) {
        banner.dataset.tone = 'warn';
        banner.textContent = t.insightCliffNearFmt
          .replaceAll('{gap}', fmtEuroCents(res.subsidyGapTo25PctCents, lang))
          .replaceAll('{minSub}', fmtEuroCents(res.minJobticketSubsidyCents, lang))
          .replaceAll('{disc}', fmtEuroCents(potentialVdvDiscCents, lang))
          .replaceAll('{beText}', beClause);
      } else if (res.jobticketDiscountUnlocked) {
        banner.dataset.tone = isLoss || res.excessSubsidyCents > 0 ? 'warn' : 'ok';
        banner.textContent = t.insightJobticketActiveFmt
          .replaceAll('{disc}', fmtEuroCents(res.vdvDiscountCents, lang))
          .replaceAll('{subClause}', subsidyClause)
          .replaceAll('{beText}', beClause);
      } else if (!res.state.jobticketProgram && res.employerSubsidyCents > 0) {
        banner.dataset.tone = res.employerSubsidyCents >= res.minJobticketSubsidyCents || res.excessSubsidyCents > 0 ? 'warn' : 'ok';
        banner.textContent = t.insightNoProgramFmt
          .replaceAll('{subClause}', subsidyClause)
          .replaceAll('{disc}', fmtEuroCents(potentialVdvDiscCents, lang))
          .replaceAll('{beText}', beClause);
      } else {
        banner.dataset.tone = isLoss ? 'negative' : 'ok';
        banner.textContent = t.insightStandardFmt
          .replaceAll('{net}', fmtEuroCents(res.employeeNetMonthlyCents, lang))
          .replaceAll('{alt}', fmtEuroCents(res.bestAlternativeCents, lang))
          .replaceAll('{payg}', fmtEuroCents(res.paygTotalMonthlyCents, lang))
          .replaceAll('{beText}', beClause);
      }

      return res;
    },
    buildSharePayload({ evalResult: res, state, lang, t, includePrivateScenario, isShareAction }) {
      const isHttp = typeof location !== 'undefined' && /^https?:$/.test(location.protocol);
      const baseUrl = isHttp ? location.origin + location.pathname : '';

      // Default-deny Share privacy: zero personal fares, subsidy, or savings figures unless explicitly opted in!
      if (isShareAction && !includePrivateScenario) {
        const pubText = t.sharePublicText;
        const copyText = baseUrl ? `${pubText}\n${baseUrl}` : pubText;
        return {
          title: document.title,
          text: pubText,
          url: baseUrl,
          copyText,
          copiedMessage: t.shareCopied
        };
      }

      const tariffLabel = state.tariffMode === '2026'
        ? '2026'
        : (state.tariffMode === '2027'
            ? '2027'
            : (state.tariffMode === '2025' ? '2025' : `Custom (${fmtEuroCents(res.regularTicketCents, lang)})`));

      const summary = t.summaryTemplate
        .replaceAll('{tariff}', tariffLabel)
        .replaceAll('{regular}', fmtEuroCents(res.regularTicketCents, lang))
        .replaceAll('{issue}', fmtEuroCents(res.issuePriceCents, lang))
        .replaceAll('{subsidy}', fmtEuroCents(res.employerSubsidyCents, lang))
        .replaceAll('{net}', fmtEuroCents(res.employeeNetMonthlyCents, lang))
        .replaceAll('{netAnnual}', fmtEuroCents(res.employeeNetAnnualCents, lang))
        .replaceAll('{days}', formatTenthsForInput(state.commuteDaysPerMonth, lang))
        .replaceAll('{daily}', fmtEuroCents(state.dailyCommuteCostCents, lang))
        .replaceAll('{leisure}', fmtEuroCents(state.monthlyRegionalLeisureCents, lang))
        .replaceAll('{payg}', fmtEuroCents(res.paygTotalMonthlyCents, lang))
        .replaceAll('{bestAlt}', fmtEuroCents(res.bestAlternativeCents, lang))
        .replaceAll('{savings}', fmtSignedEuroCents(res.monthlySavingsCents, lang))
        .replaceAll('{annualSavings}', fmtSignedEuroCents(res.annualSavingsCents, lang))
        .replaceAll('{breakEven}', formatBreakEvenSummary(res, lang, t));

      const shareUrl = isHttp && includePrivateScenario ? baseUrl + encodeScenarioHash(state) : '';
      const bodyWithDisclaimer = `${summary}\n${t.disclaimerShort}`;
      const copyText = shareUrl ? `${bodyWithDisclaimer}\n${shareUrl}` : bodyWithDisclaimer;

      return {
        title: document.title,
        text: bodyWithDisclaimer,
        url: shareUrl,
        copyText,
        copiedMessage: shareUrl ? t.copiedSuccess : t.copied
      };
    },
    buildCsvRows({ evalResult: res, state, t }) {
      const rows = [
        [{ kind: 'text', value: t.csvColItem }, { kind: 'text', value: t.csvColValue }, { kind: 'text', value: t.csvColUnit }],
        [{ kind: 'text', value: t.tariffModeLabel }, { kind: 'text', value: state.tariffMode }, { kind: 'text', value: 'mode' }],
        [{ kind: 'text', value: 'Regulärer Ticketpreis' }, { kind: 'validated-number', minor: BigInt(res.regularTicketCents), digits: 2 }, { kind: 'text', value: 'EUR/month' }],
        [{ kind: 'text', value: 'VDV-Jobticket-Rabatt (5 %)' }, { kind: 'validated-number', minor: BigInt(res.vdvDiscountCents), digits: 2 }, { kind: 'text', value: 'EUR/month' }],
        [{ kind: 'text', value: t.kpiIssuePriceLabel }, { kind: 'validated-number', minor: BigInt(res.issuePriceCents), digits: 2 }, { kind: 'text', value: 'EUR/month' }],
        [{ kind: 'text', value: t.employerSubsidyLabel }, { kind: 'validated-number', minor: BigInt(res.employerSubsidyCents), digits: 2 }, { kind: 'text', value: 'EUR/month' }],
        [{ kind: 'text', value: t.csvAppliedSubsidy }, { kind: 'validated-number', minor: BigInt(res.appliedSubsidyCents), digits: 2 }, { kind: 'text', value: 'EUR/month' }],
        [{ kind: 'text', value: t.csvExcessSubsidy }, { kind: 'validated-number', minor: BigInt(res.excessSubsidyCents), digits: 2 }, { kind: 'text', value: 'EUR/month' }],
        [{ kind: 'text', value: t.kpiNetCostLabel }, { kind: 'validated-number', minor: BigInt(res.employeeNetMonthlyCents), digits: 2 }, { kind: 'text', value: 'EUR/month' }],
        [{ kind: 'text', value: 'Eigenanteil (Jahr)' }, { kind: 'validated-number', minor: BigInt(res.employeeNetAnnualCents), digits: 2 }, { kind: 'text', value: 'EUR/year' }],
        [{ kind: 'text', value: t.commuteDaysLabel }, { kind: 'validated-number', minor: BigInt(Math.round(state.commuteDaysPerMonth * 10)), digits: 1 }, { kind: 'text', value: 'days/month' }],
        [{ kind: 'text', value: t.dailyCostLabel }, { kind: 'validated-number', minor: BigInt(state.dailyCommuteCostCents), digits: 2 }, { kind: 'text', value: 'EUR/day' }],
        [{ kind: 'text', value: t.leisureCostLabel }, { kind: 'validated-number', minor: BigInt(state.monthlyRegionalLeisureCents), digits: 2 }, { kind: 'text', value: 'EUR/month' }],
        [{ kind: 'text', value: 'Einzeltickets + Freizeit gesamt' }, { kind: 'validated-number', minor: BigInt(res.paygTotalMonthlyCents), digits: 2 }, { kind: 'text', value: 'EUR/month' }],
        [{ kind: 'text', value: t.altPassLabel }, { kind: 'validated-number', minor: BigInt(state.altLocalPassCents), digits: 2 }, { kind: 'text', value: 'EUR/month' }],
        [{ kind: 'text', value: t.kpiBestAltLabel }, { kind: 'validated-number', minor: BigInt(res.bestAlternativeCents), digits: 2 }, { kind: 'text', value: 'EUR/month' }],
        [{ kind: 'text', value: t.heroLabel }, { kind: 'validated-number', minor: BigInt(res.monthlySavingsCents), digits: 2 }, { kind: 'text', value: 'EUR/month' }],
        [{ kind: 'text', value: 'Jährliche Ersparnis' }, { kind: 'validated-number', minor: BigInt(res.annualSavingsCents), digits: 2 }, { kind: 'text', value: 'EUR/year' }]
      ];
      if (res.breakEvenPossible) {
        rows.push([
          { kind: 'text', value: t.kpiBreakEvenLabel },
          { kind: 'validated-number', minor: BigInt(res.breakEvenDaysTenths), digits: 1 },
          { kind: 'text', value: 'days/month' }
        ]);
      } else {
        rows.push([
          { kind: 'text', value: t.kpiBreakEvenLabel },
          { kind: 'text', value: res.altPassBlocksBreakEven ? t.csvBreakEvenBlocked : 'N/A' },
          { kind: 'text', value: 'days/month' }
        ]);
      }
      if (res.paygBreakEvenPossible) {
        rows.push([
          { kind: 'text', value: t.csvBreakEvenVsPayg },
          { kind: 'validated-number', minor: BigInt(res.paygBreakEvenDaysTenths), digits: 1 },
          { kind: 'text', value: 'days/month' }
        ]);
      }
      return rows;
    }
  });

  // Wire multi-field commuter & Jobticket preset buttons via applyExternalState
  for (const [key, btnId] of PRESET_BTN_MAP) {
    const btn = el(btnId);
    if (!btn) continue;
    btn.onclick = () => {
      const preset = PRESET_SCENARIOS[key];
      if (!preset) return;
      workbench.applyExternalState(
        { ...preset },
        { persist: true, pushToHistory: true, historyLabel: `preset-${key}` }
      );
    };
  }

  // Wire 1-tap exact 25% VDV Jobticket threshold helper button via partial applyMutation (never clears unrelated field drafts!)
  const apply25Btn = el('apply25PctBtn');
  if (apply25Btn) {
    apply25Btn.onclick = () => {
      if (Object.keys(workbench.getDrafts()).some(k => k !== 'employerSubsidyCents')) return;
      workbench.applyMutation({
        patch: {
          jobticketProgram: true,
          employerSubsidyCents: currentMin25SubsidyCents
        },
        clearDraftFields: ['employerSubsidyCents'],
        historyLabel: 'apply-vdv-25pct'
      });
    };
  }

  globalThis.webAppCanReload = () => Object.keys(workbench.getDrafts()).length === 0;
}

if (typeof module !== 'undefined') {
  module.exports = dtCalcMod;
}
})();
