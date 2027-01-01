/**
 * ASTRA Model — Lab 02: Growth Forecast / Capacity, Retention & Cashflow
 * Strict pure functions matching Section 11 of ASTRA Master Spec v2.0.
 */
(function (root) {
  "use strict";

  const DEMO = Object.freeze({
    A0: 300,
    N: 45,
    q: 8,
    cap: 360,
    P: 700000,
    r: 95,
    F: 105000000,
    V: 180000,
    H: 6,
    openingCash: null,
    cN: 35,
    cq: 10,
    gN: 55,
    gq: 6,
  });

  const SCHEMA = {
    A0: { min: 0, max: 100000, integer: true },
    N: { min: 0, max: 100000, integer: true },
    q: { min: 0, max: 100, integer: false },
    cap: { min: 0, max: 100000, integer: true },
    P: { min: 0, max: 1e12, integer: false },
    r: { min: 0, max: 100, integer: false },
    F: { min: 0, max: 1e12, integer: false },
    V: { min: 0, max: 1e12, integer: false },
    H: { min: 1, max: 12, integer: true },
    openingCash: { min: -1e13, max: 1e13, integer: false, optional: true },
    cN: { min: 0, max: 100000, integer: true },
    cq: { min: 0, max: 100, integer: false },
    gN: { min: 0, max: 100000, integer: true },
    gq: { min: 0, max: 100, integer: false },
  };

  function runScenario(input, monthlyNew, churnPct) {
    let prev = input.A0;
    let cumulativeCashIn = 0;
    let cumulativeBilling = 0;
    let cumulativeNet = 0;
    const hasOpeningCash = input.openingCash !== null && input.openingCash !== undefined && Number.isFinite(input.openingCash);
    const months = [];

    for (let t = 1; t <= input.H; t++) {
      const retained = prev * (1 - churnPct / 100);
      // If A0 > cap, do NOT drop existing students; simply block new enrollment until space opens
      const freeSeats = Math.max(0, input.cap - retained);
      const enrolled = Math.min(monthlyNew, freeSeats);
      const unserved = Math.max(0, monthlyNew - enrolled);
      const active = retained + enrolled;

      const billing = active * input.P;
      const cashIn = billing * (input.r / 100);
      const costs = input.F + active * input.V;
      const netCash = cashIn - costs;

      cumulativeBilling += billing;
      cumulativeCashIn += cashIn;
      cumulativeNet += netCash;

      const balance = hasOpeningCash ? input.openingCash + cumulativeNet : null;
      const capacityUtil = input.cap > 0 ? (active / input.cap) * 100 : null;
      const overCapacity = input.cap > 0 && active > input.cap;
      const nearCapacity = input.cap > 0 && active >= input.cap * 0.9;

      months.push({
        t,
        retained,
        freeSeats,
        enrolled,
        unserved,
        active,
        billing,
        cashIn,
        costs,
        netCash,
        cumulativeBilling,
        cumulativeCashIn,
        cumulativeNet,
        balance,
        capacityUtil,
        overCapacity,
        nearCapacity,
      });

      prev = active;
    }

    return months;
  }

  function calculate(input) {
    const cautious = runScenario(input, input.cN, input.cq);
    const base = runScenario(input, input.N, input.q);
    const optimistic = runScenario(input, input.gN, input.gq);

    const lastBase = base[base.length - 1];
    const capHitMonth = input.cap > 0 ? base.find((m) => m.active >= input.cap - 1e-9) : null;
    const totalUnservedBase = base.reduce((acc, m) => acc + m.unserved, 0);

    const netPerStudent = input.P * (input.r / 100) - input.V;
    const breakEvenActive = netPerStudent > 0 ? Math.ceil(input.F / netPerStudent) : null;

    // Two primary levers sensitivity on base month H: +5 new/mo vs -1pp churn
    const plusNewEnd = runScenario(input, input.N + 5, input.q)[input.H - 1].active - lastBase.active;
    const minusChurnEnd =
      runScenario(input, input.N, Math.max(0, input.q - 1))[input.H - 1].active - lastBase.active;

    return {
      input: Object.assign({}, input),
      cautious,
      base,
      optimistic,
      lastBase,
      capHitMonth: capHitMonth ? capHitMonth.t : null,
      overCapacityAtStart: input.cap > 0 && input.A0 > input.cap,
      totalUnservedBase,
      netPerStudent,
      breakEvenActive,
      levers: {
        plus5NewActiveDelta: plusNewEnd,
        minus1ppChurnActiveDelta: minusChurnEnd,
      },
    };
  }

  const api = {
    MODEL_VERSION: "ASTRA-FORECAST-1.0",
    DEMO,
    SCHEMA,
    runScenario,
    calculate,
  };

  root.ASTRA_FORECAST = api;
  if (typeof module !== "undefined" && module.exports) module.exports = api;
})(typeof globalThis !== "undefined" ? globalThis : window);
