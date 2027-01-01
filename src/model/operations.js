/**
 * ASTRA Model — Lab 03: Red Flag Audit / Operational Data Quality Diagnostics
 * Strict pure functions matching Section 12 of ASTRA Master Spec v2.0.
 */
(function (root) {
  "use strict";

  const METRIC_IDS = [
    "followup",
    "attendance",
    "debt",
    "completeness",
    "noshow",
  ];

  // Maps each metric to its node index in Scene C (Operating Atlas)
  const ATLAS_NODE_MAP = {
    followup: 0,      // 01 Intake
    noshow: 1,        // 02 Sales
    attendance: 3,    // 04 Attendance
    debt: 4,          // 05 Finance
    completeness: 4,  // 05 Finance / Data completeness
  };

  const DEMO = Object.freeze({
    n0: 35, d0: 400, t0: 5,
    n1: 24, d1: 200, t1: 3,
    n2: 18, d2: 300, t2: 5,
    n3: 12, d3: 300, t3: 2,
    n4: 22, d4: 120, t4: 10,
    migStudents: "unknown",
    migPayments: "unknown",
    migSchedule: "unknown",
    migOwners: "unknown",
  });

  const SCHEMA = {
    n0: { min: 0, max: 1000000, integer: true },
    d0: { min: 0, max: 1000000, integer: true },
    t0: { min: 0, max: 100, integer: false },
    n1: { min: 0, max: 1000000, integer: true },
    d1: { min: 0, max: 1000000, integer: true },
    t1: { min: 0, max: 100, integer: false },
    n2: { min: 0, max: 1000000, integer: true },
    d2: { min: 0, max: 1000000, integer: true },
    t2: { min: 0, max: 100, integer: false },
    n3: { min: 0, max: 1000000, integer: true },
    d3: { min: 0, max: 1000000, integer: true },
    t3: { min: 0, max: 100, integer: false },
    n4: { min: 0, max: 1000000, integer: true },
    d4: { min: 0, max: 1000000, integer: true },
    t4: { min: 0, max: 100, integer: false },
  };

  const SEVERITY_RANK = {
    critical: 3,
    exceeded: 2,
    ok: 1,
    unknown: 0,
  };

  function validatePairs(input) {
    const pairErrors = [];
    for (let i = 0; i < METRIC_IDS.length; i++) {
      const n = input["n" + i];
      const d = input["d" + i];
      if (n !== null && d !== null && Number.isFinite(n) && Number.isFinite(d) && n > d) {
        pairErrors.push({ index: i, id: METRIC_IDS[i] });
      }
    }
    return pairErrors;
  }

  function classifyMetric(n, d, threshold) {
    if (d === null || d === undefined || d <= 0 || n === null || n === undefined) {
      return { rate: null, ratio: null, excessPp: null, status: "unknown" };
    }
    const rate = (100 * n) / d;
    const t = threshold === null || threshold === undefined ? 0 : threshold;
    if (t === 0) {
      return {
        rate,
        ratio: null,
        excessPp: rate,
        status: rate === 0 ? "ok" : "exceeded",
      };
    }
    const ratio = rate / t;
    const excessPp = rate - t;
    let status = "ok";
    if (rate >= 2 * t) status = "critical";
    else if (rate > t) status = "exceeded";
    return { rate, ratio, excessPp, status };
  }

  function calculate(input) {
    const items = METRIC_IDS.map((id, i) => {
      const n = input["n" + i];
      const d = input["d" + i];
      const t = input["t" + i];
      const res = classifyMetric(n, d, t);
      return {
        index: i,
        id,
        atlasNode: ATLAS_NODE_MAP[id],
        n,
        d,
        threshold: t,
        rate: res.rate,
        ratio: res.ratio,
        excessPp: res.excessPp,
        status: res.status,
      };
    });

    // Deterministic sort: status severity -> excess pp -> affected record count -> index
    const sorted = items.slice().sort((a, b) => {
      const sev = SEVERITY_RANK[b.status] - SEVERITY_RANK[a.status];
      if (sev !== 0) return sev;
      const exA = a.excessPp === null ? -Infinity : a.excessPp;
      const exB = b.excessPp === null ? -Infinity : b.excessPp;
      if (Math.abs(exB - exA) > 1e-9) return exB - exA;
      const nA = a.n === null ? -1 : a.n;
      const nB = b.n === null ? -1 : b.n;
      if (nB !== nA) return nB - nA;
      return a.index - b.index;
    });

    const knownCount = items.filter((x) => x.status !== "unknown").length;
    const exceededCount = items.filter((x) => x.status === "exceeded" || x.status === "critical").length;
    const criticalCount = items.filter((x) => x.status === "critical").length;
    const coveragePct = (knownCount / items.length) * 100;

    // Qualitative migration checklist (kept strictly separate from quantitative metrics)
    const migrationKeys = ["migStudents", "migPayments", "migSchedule", "migOwners"];
    const migration = migrationKeys.map((key) => ({
      key,
      value: input[key] || "unknown", // 'yes' | 'no' | 'unknown'
    }));
    const migrationVerifiedCount = migration.filter((m) => m.value === "yes").length;

    // Build per-node status map for Scene C (Operating Atlas) — 7 nodes (0..6)
    const atlasStatuses = ["unknown", "unknown", "unknown", "unknown", "unknown", "unknown", "unknown"];
    items.forEach((item) => {
      const idx = item.atlasNode;
      if (SEVERITY_RANK[item.status] > SEVERITY_RANK[atlasStatuses[idx]]) {
        atlasStatuses[idx] = item.status;
      }
    });
    // Scheduling (node 2) & Adoption (node 6) reflect migration checklist state
    const schedState = input.migSchedule || "unknown";
    atlasStatuses[2] = schedState === "yes" ? "ok" : schedState === "no" ? "exceeded" : "unknown";
    const allMigYes = migration.every((m) => m.value === "yes");
    const anyMigNo = migration.some((m) => m.value === "no");
    atlasStatuses[6] = allMigYes ? "ok" : anyMigNo ? "exceeded" : "unknown";

    return {
      input: Object.assign({}, input),
      items,
      sorted,
      knownCount,
      totalCount: items.length,
      coveragePct,
      exceededCount,
      criticalCount,
      migration,
      migrationVerifiedCount,
      atlasStatuses,
    };
  }

  const api = {
    MODEL_VERSION: "ASTRA-OPERATIONS-1.0",
    METRIC_IDS,
    SEVERITY_RANK,
    DEMO,
    SCHEMA,
    validatePairs,
    classifyMetric,
    calculate,
  };

  root.ASTRA_OPERATIONS = api;
  if (typeof module !== "undefined" && module.exports) module.exports = api;
})(typeof globalThis !== "undefined" ? globalThis : window);
