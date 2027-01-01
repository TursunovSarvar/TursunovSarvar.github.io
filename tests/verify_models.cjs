/**
 * ASTRA Pure Analytical Models — Automated Verification Suite (Node / CJS)
 * Run: node tests/verify_models.cjs
 */
const assert = require("node:assert/strict");
const path = require("node:path");
const fs = require("node:fs");

const Format = require("../src/model/format.js");
const Validation = require("../src/model/validation.js");
const Pipeline = require("../src/model/pipeline.js");
const Forecast = require("../src/model/forecast.js");
const Operations = require("../src/model/operations.js");

function near(actual, expected, msg) {
  const tol = Math.max(1e-8, Math.abs(expected) * 1e-12);
  assert.ok(
    Math.abs(actual - expected) <= tol,
    `${msg || "near"}: expected ${expected}, got ${actual}`
  );
}

// 1. Lab 01 — Revenue Leak control & boundary tests
{
  const res = Pipeline.calculate(Pipeline.DEMO);
  near(res.scenarioA.counts[1], 300, "A contact");
  near(res.scenarioA.counts[2], 135, "A booked");
  near(res.scenarioA.counts[3], 87.75, "A attended");
  near(res.paidA, 43.875, "A paid");
  near(res.paidB, 77.1375, "B paid");
  near(res.deltaPaid, 33.2625, "Delta paid");
  near(res.deltaRevenue, 23283750, "Delta revenue");
  near(res.contribution, 12470250, "Contribution");
  near(res.breakEvenPaid, 1500000 / 420000, "Break-even paid");

  // L = 0 -> no division by zero
  const zeroL = Pipeline.calculate({ ...Pipeline.DEMO, L: 0 });
  assert.equal(zeroL.paidA, 0);
  assert.equal(zeroL.crTotalA, null);

  // 100% conversion -> sensitivity delta = 0
  const full = Pipeline.calculate({ ...Pipeline.DEMO, L: 100, a1: 100, a2: 100, a3: 100, a4: 100 });
  assert.equal(full.paidA, 100);
  assert.equal(full.sensitivities[0].deltaRevenue, 0);

  // 0% mid-funnel conversion -> 0 paid
  const blocked = Pipeline.calculate({ ...Pipeline.DEMO, L: 100, a1: 100, a2: 0, a3: 100, a4: 100 });
  assert.equal(blocked.paidA, 0);

  // B < A -> negative delta
  const worseB = Pipeline.calculate({ ...Pipeline.DEMO, b1: 50, b2: 30, b3: 50, b4: 30 });
  assert.ok(worseB.deltaPaid < 0 && worseB.deltaRevenue < 0 && worseB.contribution < 0);

  // Zero denominator break-even -> null, never Infinity
  const zeroMargin = Pipeline.calculate({ ...Pipeline.DEMO, margin: 0 });
  assert.equal(zeroMargin.breakEvenPaid, null);

  // Validation rejects negative and non-integer L
  const badVal = Validation.validateSchema({ ...Pipeline.DEMO, L: -5, a1: 120 }, Pipeline.SCHEMA);
  assert.equal(badVal.valid, false);
  assert.equal(badVal.fieldErrors.L, "min");
  assert.equal(badVal.fieldErrors.a1, "max");
  const floatL = Validation.validateSchema({ ...Pipeline.DEMO, L: 10.5 }, Pipeline.SCHEMA);
  assert.equal(floatL.fieldErrors.L, "integer");
}

// 2. Lab 02 — Growth Forecast control & boundary tests
{
  const res = Forecast.calculate(Forecast.DEMO);
  const m1 = res.base[0];
  near(m1.retained, 276, "M1 retained");
  near(m1.enrolled, 45, "M1 enrolled");
  near(m1.active, 321, "M1 active");
  near(m1.billing, 224700000, "M1 billing");
  near(m1.cashIn, 213465000, "M1 cashIn");
  near(m1.costs, 162780000, "M1 costs");
  near(m1.netCash, 50685000, "M1 netCash");
  near(res.base[1].active, 340.32, "M2 active");
  near(res.base[2].active, 358.0944, "M3 active");
  near(res.base[3].active, 360, "M4 active capped");
  near(res.base[3].unserved, 14.446848, "M4 unserved");
  assert.equal(res.capHitMonth, 4);
  assert.equal(res.breakEvenActive, 217);
  assert.ok(res.base.every((m) => m.active <= Forecast.DEMO.cap + 1e-9));

  // cap = 0, A0 = 0
  const zeroCap = Forecast.calculate({ ...Forecast.DEMO, A0: 0, cap: 0 });
  assert.equal(zeroCap.base[0].active, 0);
  assert.equal(zeroCap.base[0].unserved, 45);

  // A0 > cap -> do NOT delete existing students; block new enrollment
  const overCap = Forecast.calculate({ ...Forecast.DEMO, A0: 300, cap: 100, q: 0 });
  assert.equal(overCap.overCapacityAtStart, true);
  assert.equal(overCap.base[0].active, 300);
  assert.equal(overCap.base[0].enrolled, 0);

  // q = 100% -> retained = 0, active = N
  const fullChurn = Forecast.calculate({ ...Forecast.DEMO, q: 100 });
  assert.equal(fullChurn.base[0].retained, 0);
  assert.equal(fullChurn.base[0].active, 45);

  // P*r <= V -> breakEvenActive = null
  const negUnit = Forecast.calculate({ ...Forecast.DEMO, P: 150000, r: 90, V: 180000 });
  assert.equal(negUnit.breakEvenActive, null);
}

// 3. Lab 03 — Red Flag Audit control & boundary tests
{
  const res = Operations.calculate(Operations.DEMO);
  near(res.items[0].rate, 8.75, "followup rate");
  near(res.items[1].rate, 12, "attendance rate");
  near(res.items[2].rate, 6, "debt rate");
  near(res.items[3].rate, 4, "completeness rate");
  near(res.items[4].rate, (22 / 120) * 100, "noshow rate");

  assert.equal(res.items[0].status, "exceeded");
  assert.equal(res.items[1].status, "critical");
  assert.equal(res.items[2].status, "exceeded");
  assert.equal(res.items[3].status, "critical");
  assert.equal(res.items[4].status, "exceeded");

  // Deterministic sort: critical (attendance +9pp, completeness +2pp) then exceeded (noshow, followup, debt)
  assert.deepEqual(
    res.sorted.map((x) => x.id),
    ["attendance", "completeness", "noshow", "followup", "debt"]
  );

  // d = 0 -> unknown, NOT 0%
  const zeroDen = Operations.calculate({ ...Operations.DEMO, n0: 0, d0: 0 });
  assert.equal(zeroDen.items[0].status, "unknown");
  assert.equal(zeroDen.items[0].rate, null);
  assert.equal(zeroDen.knownCount, 4);

  // t = 0 -> rate=0 is ok, rate>0 is exceeded (never divide by 0)
  const zeroT0 = Operations.calculate({ ...Operations.DEMO, n0: 0, d0: 100, t0: 0 });
  assert.equal(zeroT0.items[0].status, "ok");
  const zeroTPos = Operations.calculate({ ...Operations.DEMO, n0: 1, d0: 100, t0: 0 });
  assert.equal(zeroTPos.items[0].status, "exceeded");

  // n > d rejected by validatePairs
  const badPair = Operations.validatePairs({ ...Operations.DEMO, n2: 400, d2: 300 });
  assert.equal(badPair.length, 1);
  assert.equal(badPair[0].id, "debt");

  // CSV formula injection protection
  assert.equal(Format.csvCell("=CMD|' /C calc'!A0"), `"'=CMD|' /C calc'!A0"`);
  assert.equal(Format.csvCell("+1+1"), `"'+1+1"`);
  assert.equal(Format.csvCell(12345), `"12345"`);
}

// 4. Exclusion audit across astra-v2 build
{
  const excludedPattern = /brooklyn\s*academy/i;
  const rootDir = path.resolve(__dirname, "..");
  function scan(dir) {
    for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
      const full = path.join(dir, entry.name);
      if (entry.isDirectory()) {
        if (entry.name === "assets") continue;
        scan(full);
      } else if (/\.(html|js|cjs|css|md|xml|txt|json|svg)$/i.test(entry.name)) {
        if (entry.name === "verify_models.cjs" || entry.name === "run_tests.html") continue;
        const content = fs.readFileSync(full, "utf8");
        assert.ok(!excludedPattern.test(content), `Excluded project reference found in ${full}`);
      }
    }
  }
  scan(rootDir);
}

console.log("PASS: Lab 01 Pipeline, Lab 02 Forecast, Lab 03 Operations, CSV security, and exclusion audit.");
