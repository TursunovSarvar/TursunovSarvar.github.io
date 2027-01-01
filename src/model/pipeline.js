/**
 * ASTRA Model — Lab 01: Revenue Leak / Funnel & Scenario Economics
 * Strict pure functions matching Section 10 of ASTRA Master Spec v2.0.
 */
(function (root) {
  "use strict";

  const DEMO = Object.freeze({
    L: 400,
    P: 700000,
    a1: 75,
    a2: 45,
    a3: 65,
    a4: 50,
    b1: 85,
    b2: 55,
    b3: 75,
    b4: 55,
    margin: 60,
    C: 1500000,
  });

  const SCHEMA = {
    L: { min: 0, max: 100000, integer: true },
    P: { min: 0, max: 1e12, integer: false },
    a1: { min: 0, max: 100, integer: false },
    a2: { min: 0, max: 100, integer: false },
    a3: { min: 0, max: 100, integer: false },
    a4: { min: 0, max: 100, integer: false },
    b1: { min: 0, max: 100, integer: false },
    b2: { min: 0, max: 100, integer: false },
    b3: { min: 0, max: 100, integer: false },
    b4: { min: 0, max: 100, integer: false },
    margin: { min: 0, max: 100, integer: false },
    C: { min: 0, max: 1e12, integer: false },
  };

  function computeStages(L, conversions) {
    const counts = [L];
    const losses = [null];
    for (let i = 0; i < conversions.length; i++) {
      const prev = counts[i];
      const next = (prev * conversions[i]) / 100;
      counts.push(next);
      losses.push(prev - next);
    }
    return { counts, losses };
  }

  function calculate(input) {
    const aConv = [input.a1, input.a2, input.a3, input.a4];
    const bConv = [input.b1, input.b2, input.b3, input.b4];

    const scenarioA = computeStages(input.L, aConv);
    const scenarioB = computeStages(input.L, bConv);

    const paidA = scenarioA.counts[4];
    const paidB = scenarioB.counts[4];
    const crTotalA = input.L > 0 ? (paidA / input.L) * 100 : null;
    const crTotalB = input.L > 0 ? (paidB / input.L) * 100 : null;

    const revenueA = paidA * input.P;
    const revenueB = paidB * input.P;
    const deltaPaid = paidB - paidA;
    const deltaRevenue = deltaPaid * input.P;
    const contribution = (deltaRevenue * input.margin) / 100 - input.C;

    // Sensitivity: +1 percentage point on each stage of A (clamped at 100%)
    const sensitivities = aConv.map((val, idx) => {
      if (val >= 100) {
        return { stageIndex: idx, from: val, to: 100, deltaPaid: 0, deltaRevenue: 0 };
      }
      const bumped = aConv.slice();
      bumped[idx] = Math.min(100, val + 1);
      const bumpedPaid = computeStages(input.L, bumped).counts[4];
      const dPaid = bumpedPaid - paidA;
      return {
        stageIndex: idx,
        from: val,
        to: bumped[idx],
        deltaPaid: dPaid,
        deltaRevenue: dPaid * input.P,
      };
    });

    const maxSensDelta = sensitivities.reduce((m, s) => Math.max(m, s.deltaRevenue), 0);
    const topSensitivities = sensitivities.filter(
      (s) => s.deltaRevenue > 0 && Math.abs(s.deltaRevenue - maxSensDelta) < 1e-6
    );

    const unitMargin = input.P * (input.margin / 100);
    const breakEvenPaid = unitMargin > 0 ? input.C / unitMargin : null;

    return {
      input: Object.assign({}, input),
      scenarioA,
      scenarioB,
      paidA,
      paidB,
      crTotalA,
      crTotalB,
      revenueA,
      revenueB,
      deltaPaid,
      deltaRevenue,
      contribution,
      sensitivities,
      topSensitivities,
      breakEvenPaid,
    };
  }

  const api = {
    MODEL_VERSION: "ASTRA-PIPELINE-1.0",
    DEMO,
    SCHEMA,
    computeStages,
    calculate,
  };

  root.ASTRA_PIPELINE = api;
  if (typeof module !== "undefined" && module.exports) module.exports = api;
})(typeof globalThis !== "undefined" ? globalThis : window);
