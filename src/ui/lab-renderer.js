/**
 * ASTRA UI — Interactive Director Lab Engine (Lab 01 Pipeline, Lab 02 Forecast, Lab 03 Operations)
 * - Strictly driven by pure model modules (ASTRA_PIPELINE, ASTRA_FORECAST, ASTRA_OPERATIONS)
 * - Preserves inputs across language switches
 * - Explicit DEMO vs YOUR SCENARIO badge, opt-in local save, CSV export (BOM + formula guard), Print, Contact handoff
 */
(function (root) {
  "use strict";

  const LOCAL_STORAGE_PREFIX = "astra_lab_saved_";

  function clone(x) {
    return JSON.parse(JSON.stringify(x));
  }

  function mountLab(rootEl, options) {
    if (!rootEl) return null;
    const opts = options || {};
    const Shell = root.ASTRA_SHELL;
    const Fmt = root.ASTRA_FORMAT;
    const Val = root.ASTRA_VALIDATION;
    const Pipe = root.ASTRA_PIPELINE;
    const Fore = root.ASTRA_FORECAST;
    const Ops = root.ASTRA_OPERATIONS;
    const Charts = root.ASTRA_CHARTS;

    const showTabs = opts.showTabs !== false;
    let activeLab = opts.initialLab || "pipeline";

    // Initialize state from demo (or explicitly saved device inputs if present)
    const labStates = {
      pipeline: clone(Pipe.DEMO),
      forecast: clone(Fore.DEMO),
      operations: clone(Ops.DEMO),
    };
    const labModes = { pipeline: "demo", forecast: "demo", operations: "demo" };

    ["pipeline", "forecast", "operations"].forEach((key) => {
      try {
        const raw = localStorage.getItem(LOCAL_STORAGE_PREFIX + key);
        if (raw) {
          const parsed = JSON.parse(raw);
          if (parsed && typeof parsed === "object") {
            labStates[key] = Object.assign(labStates[key], parsed);
            labModes[key] = "custom";
          }
        }
      } catch (_) {}
    });

    let lastCsvRows = [];
    let lastSummary = "";
    let lastValid = true;
    let statusMessage = "";

    function getValidation() {
      const s = labStates[activeLab];
      if (activeLab === "pipeline") return Val.validateSchema(s, Pipe.SCHEMA);
      if (activeLab === "forecast") return Val.validateSchema(s, Fore.SCHEMA);
      const base = Val.validateSchema(s, Ops.SCHEMA);
      const pairs = Ops.validatePairs(s);
      pairs.forEach((p) => {
        base.valid = false;
        base.fieldErrors["n" + p.index] = "pairGt";
      });
      return base;
    }

    function fieldHtml(key, label, value, rules, errCode, errLabels) {
      const errText = errCode ? errLabels[errCode] || errCode : "";
      const minAttr = typeof rules.min === "number" ? ` min="${rules.min}"` : "";
      const maxAttr = typeof rules.max === "number" ? ` max="${rules.max}"` : "";
      const stepAttr = rules.integer ? ' step="1"' : ' step="0.1"';
      const valAttr = value === null || value === undefined ? "" : String(value);
      return `
        <label class="field">
          <span class="field-label">${Shell.esc(label)}</span>
          <input
            type="number"
            inputmode="decimal"
            data-key="${key}"
            data-error="${errCode ? "true" : "false"}"
            value="${Shell.esc(valAttr)}"${minAttr}${maxAttr}${stepAttr}
            aria-invalid="${errCode ? "true" : "false"}"
          >
          <span class="field-err" role="alert">${Shell.esc(errText)}</span>
        </label>
      `;
    }

    function renderInputsMarkup(L, valRes) {
      const s = labStates[activeLab];
      const errs = valRes.fieldErrors;
      const eTxt = L.lab.err;

      if (activeLab === "pipeline") {
        const p = L.lab.p;
        const sc = Pipe.SCHEMA;
        return `
          <div class="form-section-title">${Shell.esc(p.grpVol)}</div>
          <div class="fields-grid">
            ${fieldHtml("L", p.L, s.L, sc.L, errs.L, eTxt)}
            ${fieldHtml("P", p.P, s.P, sc.P, errs.P, eTxt)}
          </div>
          <div class="form-section-title">${Shell.esc(p.grpA)}</div>
          <div class="fields-grid">
            ${fieldHtml("a1", p.c1, s.a1, sc.a1, errs.a1, eTxt)}
            ${fieldHtml("a2", p.c2, s.a2, sc.a2, errs.a2, eTxt)}
            ${fieldHtml("a3", p.c3, s.a3, sc.a3, errs.a3, eTxt)}
            ${fieldHtml("a4", p.c4, s.a4, sc.a4, errs.a4, eTxt)}
          </div>
          <div class="form-section-title">${Shell.esc(p.grpB)}</div>
          <div class="fields-grid">
            ${fieldHtml("b1", p.c1, s.b1, sc.b1, errs.b1, eTxt)}
            ${fieldHtml("b2", p.c2, s.b2, sc.b2, errs.b2, eTxt)}
            ${fieldHtml("b3", p.c3, s.b3, sc.b3, errs.b3, eTxt)}
            ${fieldHtml("b4", p.c4, s.b4, sc.b4, errs.b4, eTxt)}
          </div>
          <div style="margin-top:10px">
            <button type="button" class="btn btn-ghost btn-sm" data-action="copy-a-b">${Shell.esc(L.lab.btnCopyAtoB)}</button>
          </div>
          <div class="form-section-title">${Shell.esc(p.grpExtra)}</div>
          <div class="fields-grid">
            ${fieldHtml("margin", p.margin, s.margin, sc.margin, errs.margin, eTxt)}
            ${fieldHtml("C", p.C, s.C, sc.C, errs.C, eTxt)}
          </div>
        `;
      }

      if (activeLab === "forecast") {
        const f = L.lab.f;
        const sc = Fore.SCHEMA;
        return `
          <div class="form-section-title">${Shell.esc(f.grpBase)}</div>
          <div class="fields-grid">
            ${fieldHtml("A0", f.A0, s.A0, sc.A0, errs.A0, eTxt)}
            ${fieldHtml("cap", f.cap, s.cap, sc.cap, errs.cap, eTxt)}
            ${fieldHtml("N", f.N, s.N, sc.N, errs.N, eTxt)}
            ${fieldHtml("q", f.q, s.q, sc.q, errs.q, eTxt)}
          </div>
          <div class="form-section-title">${Shell.esc(f.grpEcon)}</div>
          <div class="fields-grid">
            ${fieldHtml("P", f.P, s.P, sc.P, errs.P, eTxt)}
            ${fieldHtml("r", f.r, s.r, sc.r, errs.r, eTxt)}
            ${fieldHtml("F", f.F, s.F, sc.F, errs.F, eTxt)}
            ${fieldHtml("V", f.V, s.V, sc.V, errs.V, eTxt)}
            <label class="field">
              <span class="field-label">${Shell.esc(f.H)}</span>
              <select data-select-num="H">
                <option value="6"${s.H === 6 ? " selected" : ""}>6</option>
                <option value="12"${s.H === 12 ? " selected" : ""}>12</option>
              </select>
              <span class="field-err"></span>
            </label>
            ${fieldHtml("openingCash", f.openingCash, s.openingCash, sc.openingCash, errs.openingCash, eTxt)}
          </div>
          <div class="form-section-title">${Shell.esc(f.grpScen)}</div>
          <div class="fields-grid">
            ${fieldHtml("cN", f.cN, s.cN, sc.cN, errs.cN, eTxt)}
            ${fieldHtml("cq", f.cq, s.cq, sc.cq, errs.cq, eTxt)}
            ${fieldHtml("gN", f.gN, s.gN, sc.gN, errs.gN, eTxt)}
            ${fieldHtml("gq", f.gq, s.gq, sc.gq, errs.gq, eTxt)}
          </div>
        `;
      }

      // Lab 03 Operations
      const o = L.lab.o;
      const sc = Ops.SCHEMA;
      const rows = o.metrics
        .map(
          (m, i) => `
          <div class="audit-input-group">
            <h4>${i + 1}. ${Shell.esc(m.name)}</h4>
            <div class="fields-grid fields-grid-3">
              ${fieldHtml("n" + i, o.colN, s["n" + i], sc["n" + i], errs["n" + i], eTxt)}
              ${fieldHtml("d" + i, o.colD, s["d" + i], sc["d" + i], errs["d" + i], eTxt)}
              ${fieldHtml("t" + i, o.colT, s["t" + i], sc["t" + i], errs["t" + i], eTxt)}
            </div>
          </div>
        `
        )
        .join("");

      const migKeys = ["migStudents", "migPayments", "migSchedule", "migOwners"];
      const migSelects = migKeys
        .map(
          (k) => `
          <label class="field">
            <span class="field-label">${Shell.esc(o.migLabels[k])}</span>
            <select data-select-str="${k}">
              <option value="unknown"${s[k] === "unknown" ? " selected" : ""}>${Shell.esc(o.migOpts.unknown)}</option>
              <option value="yes"${s[k] === "yes" ? " selected" : ""}>${Shell.esc(o.migOpts.yes)}</option>
              <option value="no"${s[k] === "no" ? " selected" : ""}>${Shell.esc(o.migOpts.no)}</option>
            </select>
          </label>
        `
        )
        .join("");

      return `
        <p class="lab-note" style="margin-top:0;margin-bottom:12px">${Shell.esc(o.introHelp)}</p>
        ${rows}
        <div class="form-section-title">${Shell.esc(o.migTitle)}</div>
        <div class="mig-grid">${migSelects}</div>
      `;
    }

    function metricCard(label, value, sub, cls) {
      return `
        <div class="metric-card">
          <span class="m-label">${Shell.esc(label)}</span>
          <strong class="m-val tabular ${cls || ""}">${Shell.esc(value)}</strong>
          <span class="m-sub">${Shell.esc(sub || "")}</span>
        </div>
      `;
    }

    function tableHtml(headers, rows) {
      return `
        <div class="table-wrap">
          <table class="data-table">
            <thead><tr>${headers.map((h, i) => `<th scope="col" class="${i ? "num" : ""}">${Shell.esc(h)}</th>`).join("")}</tr></thead>
            <tbody>${rows
              .map(
                (r) =>
                  `<tr>${r.map((cell, i) => `<td class="${i ? "num" : ""}">${Shell.esc(cell)}</td>`).join("")}</tr>`
              )
              .join("")}</tbody>
          </table>
        </div>
      `;
    }

    function formulaBox(title, list, version) {
      return `
        <details class="formula-details">
          <summary>${Shell.esc(title)} · <span class="mono">${Shell.esc(version)}</span></summary>
          <ul>${list.map((li) => `<li>${Shell.esc(li)}</li>`).join("")}</ul>
        </details>
      `;
    }

    function renderResultsMarkup(L, valRes) {
      const lang = Shell.state.lang;
      if (!valRes.valid) {
        lastValid = false;
        lastCsvRows = [];
        lastSummary = "";
        return `<div class="form-alert" role="alert">${Shell.esc(L.lab.invalidBanner)}</div>`;
      }

      lastValid = true;
      const s = labStates[activeLab];

      if (activeLab === "pipeline") {
        const p = L.lab.p;
        const res = Pipe.calculate(s);

        // Live sync Scene B Pipeline X-Ray if callback provided
        if (typeof opts.onPipelineUpdate === "function") {
          opts.onPipelineUpdate(res, p, lang);
        }

        const barsHtml = p.stages
          .map((st, i) => {
            const pctA = s.L > 0 ? Math.min(100, (res.scenarioA.counts[i] / s.L) * 100) : 0;
            const pctB = s.L > 0 ? Math.min(100, (res.scenarioB.counts[i] / s.L) * 100) : 0;
            return `
              <div class="bar-row">
                <span>${Shell.esc(st)}</span>
                <div class="bar-rails">
                  <div class="rail"><div class="rail-fill" style="width:${pctA.toFixed(1)}%"></div><span class="rail-val">${Fmt.formatNumber(res.scenarioA.counts[i], 1, lang)}</span></div>
                  <div class="rail"><div class="rail-fill is-b" style="width:${pctB.toFixed(1)}%"></div><span class="rail-val">${Fmt.formatNumber(res.scenarioB.counts[i], 1, lang)}</span></div>
                </div>
              </div>
            `;
          })
          .join("");

        let sensText = p.sensNone;
        if (res.topSensitivities.length) {
          const names = res.topSensitivities.map((ts) => p.stages[ts.stageIndex + 1]).join(" / ");
          sensText = `${names} — ${p.sensExplain} ${Fmt.formatSignedMillionsUzs(res.topSensitivities[0].deltaRevenue, lang)}.`;
        }

        const tRows = p.stages.map((st, i) => [
          st,
          Fmt.formatNumber(res.scenarioA.counts[i], 2, lang),
          Fmt.formatNumber(res.scenarioB.counts[i], 2, lang),
          i ? Fmt.formatNumber(res.scenarioA.losses[i], 2, lang) : "—",
          i ? Fmt.formatNumber(res.scenarioB.losses[i], 2, lang) : "—",
        ]);

        lastCsvRows = [
          p.tableHead,
          ...p.stages.map((st, i) => [
            st,
            res.scenarioA.counts[i],
            res.scenarioB.counts[i],
            i ? res.scenarioA.losses[i] : "",
            i ? res.scenarioB.losses[i] : "",
          ]),
        ];

        lastSummary = `Lab 01 (Revenue Leak): L=${s.L}; A=${Fmt.formatNumber(res.paidA, 2, lang)}; B=${Fmt.formatNumber(res.paidB, 2, lang)}; Δ=${Fmt.formatUzs(res.deltaRevenue, lang)}; contribution=${Fmt.formatUzs(res.contribution, lang)}.`;
        Shell.setLastLabSummary("Lab 01 · Revenue Leak", lastSummary);

        return `
          <div class="metric-grid">
            ${metricCard(p.mPaidA, Fmt.formatNumber(res.paidA, 1, lang), p.mSubExp)}
            ${metricCard(p.mPaidB, Fmt.formatNumber(res.paidB, 1, lang), p.mSubExp, res.deltaPaid >= 0 ? "good" : "bad")}
            ${metricCard(p.mDeltaRev, Fmt.formatSignedMillionsUzs(res.deltaRevenue, lang), p.mSubMonth, res.deltaRevenue >= 0 ? "good" : "bad")}
            ${metricCard(p.mContr, Fmt.formatSignedMillionsUzs(res.contribution, lang), p.mSubAfterCost, res.contribution >= 0 ? "good" : "bad")}
            ${metricCard(p.mCrA, Fmt.formatPercent(res.crTotalA, 2, lang), "B: " + Fmt.formatPercent(res.crTotalB, 2, lang))}
            ${metricCard(p.mBreakEven, res.breakEvenPaid === null ? "—" : Fmt.formatNumber(res.breakEvenPaid, 1, lang), p.mSubBe)}
          </div>
          <div id="labInlineXray" class="xray-stage" style="padding:14px;margin-bottom:16px"></div>
          <h3 class="result-subhead">${Shell.esc(p.chartTitle)}</h3>
          <div class="chart-box">
            <div class="chart-legend">
              <span><i style="background:#5b7b75"></i>${Shell.esc(p.legA)}</span>
              <span><i style="background:var(--mint)"></i>${Shell.esc(p.legB)}</span>
            </div>
            ${barsHtml}
          </div>
          <div class="callout"><strong>${Shell.esc(p.sensLabel)}</strong> ${Shell.esc(sensText)}</div>
          <h3 class="result-subhead">${Shell.esc(p.tableTitle)}</h3>
          ${tableHtml(p.tableHead, tRows)}
          ${formulaBox(p.howTitle, p.howList, Pipe.MODEL_VERSION)}
        `;
      }

      if (activeLab === "forecast") {
        const f = L.lab.f;
        const res = Fore.calculate(s);

        const activeSvg = Charts.lineChart({
          lang,
          cap: s.cap,
          ariaLabel: f.chartActive,
          series: [
            { color: "#6e8e89", values: res.cautious.map((m) => m.active), width: 2 },
            { color: "#b8f3d8", values: res.base.map((m) => m.active), width: 2.8, fill: "rgba(184,243,216,0.08)" },
            { color: "#9db0f5", values: res.optimistic.map((m) => m.active), width: 2 },
          ],
        });

        const cashSvg = Charts.lineChart({
          lang,
          isMoney: true,
          ariaLabel: f.chartCash,
          series: [
            { color: "#b8f3d8", values: res.base.map((m) => m.cashIn), width: 2.6 },
            { color: "#f3bf76", values: res.base.map((m) => m.costs), width: 2.2 },
            { color: "#9db0f5", values: res.base.map((m) => m.netCash), width: 2.4 },
          ],
        });

        let decisionHtml = "";
        if (res.netPerStudent <= 0) {
          decisionHtml = `<div class="callout callout-warn"><strong>${Shell.esc(f.decisionLabel)}</strong> ${Shell.esc(f.decNegUnit)}</div>`;
        } else if (res.overCapacityAtStart) {
          decisionHtml = `<div class="callout callout-warn"><strong>${Shell.esc(f.decisionLabel)}</strong> ${Shell.esc(f.decOverStart)}</div>`;
        } else if (res.capHitMonth) {
          const txt = f.decHitCap
            .replace("{m}", String(res.capHitMonth))
            .replace("{u}", Fmt.formatNumber(res.totalUnservedBase, 1, lang));
          decisionHtml = `<div class="callout callout-warn"><strong>${Shell.esc(f.decisionLabel)}</strong> ${Shell.esc(txt)}</div>`;
        } else {
          const txt = f.decRoom
            .replace("{nDelta}", "+" + Fmt.formatNumber(res.levers.plus5NewActiveDelta, 1, lang))
            .replace("{qDelta}", "+" + Fmt.formatNumber(res.levers.minus1ppChurnActiveDelta, 1, lang));
          decisionHtml = `<div class="callout"><strong>${Shell.esc(f.decisionLabel)}</strong> ${Shell.esc(txt)}</div>`;
        }

        const tRows = res.base.map((m) => [
          String(m.t),
          Fmt.formatNumber(m.active, 1, lang),
          Fmt.formatNumber(m.retained, 1, lang),
          Fmt.formatNumber(m.enrolled, 1, lang),
          Fmt.formatNumber(m.unserved, 1, lang),
          Fmt.formatNumber(m.billing / 1e6, 2, lang),
          Fmt.formatNumber(m.cashIn / 1e6, 2, lang),
          Fmt.formatNumber(m.costs / 1e6, 2, lang),
          Fmt.formatNumber(m.netCash / 1e6, 2, lang),
        ]);

        lastCsvRows = [
          f.tableHead,
          ...res.base.map((m) => [
            m.t, m.active, m.retained, m.enrolled, m.unserved, m.billing, m.cashIn, m.costs, m.netCash,
          ]),
        ];

        lastSummary = `Lab 02 (Growth Forecast, ${s.H}m): active=${Fmt.formatNumber(res.lastBase.active, 1, lang)}; cashIn=${Fmt.formatUzs(res.lastBase.cashIn, lang)}; net=${Fmt.formatUzs(res.lastBase.netCash, lang)}; breakEven=${res.breakEvenActive ?? "N/A"}.`;
        Shell.setLastLabSummary("Lab 02 · Growth Forecast", lastSummary);

        return `
          <div class="metric-grid">
            ${metricCard(f.mActiveEnd, Fmt.formatNumber(res.lastBase.active, 1, lang), res.overCapacityAtStart ? f.mSubOver : f.mSubActive, "good")}
            ${metricCard(f.mCashEnd, Fmt.formatMillionsUzs(res.lastBase.cashIn, lang), "UZS")}
            ${metricCard(f.mNetEnd, Fmt.formatSignedMillionsUzs(res.lastBase.netCash, lang), "UZS", res.lastBase.netCash >= 0 ? "good" : "bad")}
            ${metricCard(f.mCapHit, res.capHitMonth ? f.monthPrefix + res.capHitMonth : f.capNever, "cap: " + s.cap, res.capHitMonth ? "warn" : "")}
            ${metricCard(f.mBreakEven, res.breakEvenActive === null ? "—" : Fmt.formatNumber(res.breakEvenActive, 0, lang), f.mSubActive, res.breakEvenActive === null ? "bad" : "")}
            ${metricCard(f.mUnserved, Fmt.formatNumber(res.totalUnservedBase, 1, lang), s.H + "m", res.totalUnservedBase > 0 ? "warn" : "")}
          </div>
          <h3 class="result-subhead">${Shell.esc(f.chartActive)}</h3>
          <div class="chart-box">
            <div class="chart-legend">
              <span><i style="background:#6e8e89"></i>${Shell.esc(f.legLow)}</span>
              <span><i style="background:#b8f3d8"></i>${Shell.esc(f.legBase)}</span>
              <span><i style="background:#9db0f5"></i>${Shell.esc(f.legHigh)}</span>
              <span><i style="background:#f3bf76"></i>${Shell.esc(f.legCap)}</span>
            </div>
            ${activeSvg}
          </div>
          <h3 class="result-subhead">${Shell.esc(f.chartCash)}</h3>
          <div class="chart-box">
            <div class="chart-legend">
              <span><i style="background:#b8f3d8"></i>${Shell.esc(f.legCash)}</span>
              <span><i style="background:#f3bf76"></i>${Shell.esc(f.legCost)}</span>
              <span><i style="background:#9db0f5"></i>${Shell.esc(f.legNet)}</span>
            </div>
            ${cashSvg}
          </div>
          ${decisionHtml}
          <h3 class="result-subhead">${Shell.esc(f.tableTitle)}</h3>
          ${tableHtml(f.tableHead, tRows)}
          ${formulaBox(f.howTitle, f.howList, Fore.MODEL_VERSION)}
        `;
      }

      // Lab 03 Operations
      const o = L.lab.o;
      const res = Ops.calculate(s);

      if (typeof opts.onOperationsUpdate === "function") {
        opts.onOperationsUpdate(res, labModes.operations);
      }

      const tagClass = {
        critical: "tag-danger",
        exceeded: "tag-warn",
        ok: "tag-accent",
        unknown: "",
      };

      const matrixBars = res.items
        .map((item) => {
          const meta = o.metrics[item.index];
          const fillCol =
            item.status === "critical"
              ? "#ff817c"
              : item.status === "exceeded"
              ? "#f3bf76"
              : item.status === "ok"
              ? "#b8f3d8"
              : "#607070";
          const pct = item.rate === null ? 0 : Math.min(100, item.rate);
          const lbl = item.rate === null ? o.status.unknown : Fmt.formatPercent(item.rate, 2, lang);
          return `
            <div class="bar-row">
              <span>${Shell.esc(meta.name.split(" ")[0])}</span>
              <div class="rail">
                <div class="rail-fill" style="width:${pct.toFixed(1)}%;background:${fillCol}"></div>
                <span class="rail-val">${Shell.esc(lbl)} / ${Fmt.formatNumber(item.threshold, 1, lang)}%</span>
              </div>
            </div>
          `;
        })
        .join("");

      const actionCards = res.sorted
        .map((item) => {
          const meta = o.metrics[item.index];
          const rateTxt = item.rate === null ? "—" : Fmt.formatPercent(item.rate, 2, lang);
          return `
            <article class="audit-card">
              <div class="audit-card-head">
                <h4>${Shell.esc(meta.name)}</h4>
                <span class="tag ${tagClass[item.status]}">${Shell.esc(o.status[item.status])}</span>
              </div>
              <p class="audit-meta">${Fmt.formatNumber(item.n, 0, lang)} / ${Fmt.formatNumber(item.d, 0, lang)} · ${rateTxt} · ≤ ${Fmt.formatNumber(item.threshold, 1, lang)}% · ${Shell.esc(meta.role)}</p>
              <p style="font-size:13.5px">${Shell.esc(item.status === "unknown" ? o.covWarn : meta.action)}</p>
              <p class="mono" style="margin-top:8px">${Shell.esc(meta.verify)}</p>
            </article>
          `;
        })
        .join("");

      const planHtml = o.planDays
        .map(
          (d) => `
          <div class="plan-day">
            <span class="mono">${Shell.esc(d[0])}</span>
            <h4>${Shell.esc(d[1])}</h4>
            <p>${Shell.esc(d[2])}</p>
          </div>
        `
        )
        .join("");

      lastCsvRows = [
        ["metric", "numerator", "denominator", "threshold_pct", "rate_pct", "status", "role", "action"],
        ...res.sorted.map((item) => {
          const meta = o.metrics[item.index];
          return [
            meta.name,
            item.n,
            item.d,
            item.threshold,
            item.rate === null ? "" : Number(item.rate.toFixed(2)),
            o.status[item.status],
            meta.role,
            meta.action,
          ];
        }),
      ];

      lastSummary = `Lab 03 (Red Flag Audit): exceeded=${res.exceededCount}/${res.totalCount}; critical=${res.criticalCount}; coverage=${Fmt.formatPercent(res.coveragePct, 0, lang)}; top=${o.metrics[res.sorted[0].index].name}.`;
      Shell.setLastLabSummary("Lab 03 · Red Flag Audit", lastSummary);

      return `
        <div class="metric-grid">
          ${metricCard(o.mExceeded, res.exceededCount + " / " + res.totalCount, "", res.exceededCount ? "bad" : "good")}
          ${metricCard(o.mCoverage, Fmt.formatPercent(res.coveragePct, 0, lang), res.knownCount + " / " + res.totalCount)}
          ${metricCard(o.mCritical, String(res.criticalCount), o.mMig + ": " + res.migrationVerifiedCount + "/4", res.criticalCount ? "bad" : "good")}
        </div>
        ${res.knownCount < res.totalCount ? `<div class="callout callout-warn"><strong>!</strong> ${Shell.esc(o.covWarn)}</div>` : ""}
        <h3 class="result-subhead">${Shell.esc(o.matrixTitle)}</h3>
        <div class="chart-box">${matrixBars}</div>
        <h3 class="result-subhead">${Shell.esc(o.priorityTitle)}</h3>
        ${actionCards}
        <h3 class="result-subhead">${Shell.esc(o.planTitle)}</h3>
        <div class="audit-plan-grid">${planHtml}</div>
        ${formulaBox(o.howTitle, o.howList, Ops.MODEL_VERSION)}
      `;
    }

    function renderFull() {
      const L = Shell.getLocale();
      const valRes = getValidation();
      const resultHeading =
        activeLab === "pipeline"
          ? L.lab.p.resultHead
          : activeLab === "forecast"
          ? L.lab.f.resultHead
          : L.lab.o.resultHead;

      const tabsHtml = showTabs
        ? `
          <div class="lab-tabs" role="tablist" aria-label="Director Lab">
            <button type="button" class="lab-tab" role="tab" data-lab="pipeline" aria-selected="${activeLab === "pipeline"}">${Shell.esc(L.lab.tabs.pipeline)}</button>
            <button type="button" class="lab-tab" role="tab" data-lab="forecast" aria-selected="${activeLab === "forecast"}">${Shell.esc(L.lab.tabs.forecast)}</button>
            <button type="button" class="lab-tab" role="tab" data-lab="operations" aria-selected="${activeLab === "operations"}">${Shell.esc(L.lab.tabs.operations)}</button>
          </div>
        `
        : "";

      const dedicatedLink = showTabs
        ? `<a class="text-link" href="${Shell.esc(Shell.url("labs/" + activeLab + "/"))}">${Shell.esc(L.lab.openFull)}</a>`
        : "";

      rootEl.innerHTML = `
        ${tabsHtml}
        <div class="lab-shell">
          <aside class="lab-params">
            <div class="lab-bar">
              <span class="eyebrow">${Shell.esc(L.lab.inputsHeader)}</span>
              <span class="tag ${labModes[activeLab] === "demo" ? "tag-accent" : "tag-warn"}" data-role="mode-badge">${Shell.esc(
        labModes[activeLab] === "demo" ? L.lab.modeDemo : L.lab.modeCustom
      )}</span>
            </div>
            <div data-role="inputs-mount">${renderInputsMarkup(L, valRes)}</div>
            <div class="lab-actions">
              <button type="button" class="btn btn-ghost btn-sm" data-action="reset-demo">${Shell.esc(L.lab.btnDemo)}</button>
              <button type="button" class="btn btn-ghost btn-sm" data-action="clear-custom">${Shell.esc(L.lab.btnCustom)}</button>
              <button type="button" class="btn btn-ghost btn-sm" data-action="save-local">${Shell.esc(L.lab.btnSaveLocal)}</button>
              <button type="button" class="btn btn-ghost btn-sm" data-action="clear-local">${Shell.esc(L.lab.btnClearLocal)}</button>
            </div>
            <p class="lab-note">${Shell.esc(L.lab.privacyNote)}</p>
          </aside>

          <section class="lab-results" aria-live="polite">
            <div class="lab-bar">
              <span class="eyebrow">${Shell.esc(resultHeading)}</span>
              ${dedicatedLink}
            </div>
            <div data-role="results-mount">${renderResultsMarkup(L, valRes)}</div>
            <div class="lab-actions">
              <button type="button" class="btn btn-ghost btn-sm" data-action="csv"${lastValid ? "" : " disabled"}>${Shell.esc(L.lab.btnCsv)}</button>
              <button type="button" class="btn btn-ghost btn-sm" data-action="copy"${lastValid ? "" : " disabled"}>${Shell.esc(L.lab.btnCopy)}</button>
              <button type="button" class="btn btn-ghost btn-sm" data-action="print"${lastValid ? "" : " disabled"}>${Shell.esc(L.lab.btnPrint)}</button>
              <a class="btn btn-primary btn-sm" href="${Shell.esc(Shell.url("contact/"))}">${Shell.esc(L.lab.btnDiscuss)}</a>
            </div>
            <p class="lab-note" data-role="status" role="status">${Shell.esc(statusMessage)}</p>
          </section>
        </div>
      `;

      renderInlineXRayIfNeeded(L);
      bindEvents();
    }

    function renderInlineXRayIfNeeded(L) {
      if (activeLab === "pipeline" && lastValid && root.ASTRA_PIPELINE_XRAY) {
        const mount = rootEl.querySelector("#labInlineXray");
        if (mount) {
          const res = Pipe.calculate(labStates.pipeline);
          root.ASTRA_PIPELINE_XRAY.render(mount, res, L.lab.p, Shell.state.lang);
        }
      }
    }

    function updateResultsOnly() {
      const L = Shell.getLocale();
      const valRes = getValidation();
      const resultsMount = rootEl.querySelector('[data-role="results-mount"]');
      if (resultsMount) {
        resultsMount.innerHTML = renderResultsMarkup(L, valRes);
      }

      // Update per-field error highlights without destroying active input focus
      rootEl.querySelectorAll("input[data-key]").forEach((inp) => {
        const k = inp.dataset.key;
        const errCode = valRes.fieldErrors[k];
        inp.setAttribute("data-error", errCode ? "true" : "false");
        inp.setAttribute("aria-invalid", errCode ? "true" : "false");
        const errEl = inp.parentElement.querySelector(".field-err");
        if (errEl) errEl.textContent = errCode ? L.lab.err[errCode] || errCode : "";
      });

      const badge = rootEl.querySelector('[data-role="mode-badge"]');
      if (badge) {
        badge.textContent = labModes[activeLab] === "demo" ? L.lab.modeDemo : L.lab.modeCustom;
        badge.className = "tag " + (labModes[activeLab] === "demo" ? "tag-accent" : "tag-warn");
      }

      ["csv", "copy", "print"].forEach((act) => {
        const btn = rootEl.querySelector(`[data-action="${act}"]`);
        if (btn) btn.disabled = !lastValid;
      });

      renderInlineXRayIfNeeded(L);
    }

    function bindEvents() {
      // Tab switching + keyboard arrow support
      const tabs = Array.from(rootEl.querySelectorAll(".lab-tab"));
      tabs.forEach((tab, idx) => {
        tab.addEventListener("click", () => {
          activeLab = tab.dataset.lab;
          statusMessage = "";
          renderFull();
        });
        tab.addEventListener("keydown", (e) => {
          let next = -1;
          if (e.key === "ArrowRight") next = (idx + 1) % tabs.length;
          else if (e.key === "ArrowLeft") next = (idx - 1 + tabs.length) % tabs.length;
          else if (e.key === "Home") next = 0;
          else if (e.key === "End") next = tabs.length - 1;
          if (next >= 0) {
            e.preventDefault();
            activeLab = tabs[next].dataset.lab;
            statusMessage = "";
            renderFull();
            rootEl.querySelector(`.lab-tab[data-lab="${activeLab}"]`)?.focus();
          }
        });
      });

      // Live numeric inputs
      rootEl.querySelectorAll("input[data-key]").forEach((inp) => {
        inp.addEventListener("input", () => {
          const k = inp.dataset.key;
          labStates[activeLab][k] = inp.value === "" ? null : Number(inp.value);
          labModes[activeLab] = "custom";
          statusMessage = "";
          updateResultsOnly();
        });
      });

      rootEl.querySelectorAll("select[data-select-num]").forEach((sel) => {
        sel.addEventListener("change", () => {
          labStates[activeLab][sel.dataset.selectNum] = Number(sel.value);
          labModes[activeLab] = "custom";
          updateResultsOnly();
        });
      });

      rootEl.querySelectorAll("select[data-select-str]").forEach((sel) => {
        sel.addEventListener("change", () => {
          labStates[activeLab][sel.dataset.selectStr] = sel.value;
          labModes[activeLab] = "custom";
          updateResultsOnly();
        });
      });

      const setStatus = (msg) => {
        statusMessage = msg;
        const st = rootEl.querySelector('[data-role="status"]');
        if (st) st.textContent = msg;
      };

      rootEl.querySelector('[data-action="copy-a-b"]')?.addEventListener("click", () => {
        for (let i = 1; i <= 4; i++) {
          labStates.pipeline["b" + i] = labStates.pipeline["a" + i];
        }
        labModes.pipeline = "custom";
        renderFull();
      });

      rootEl.querySelector('[data-action="reset-demo"]')?.addEventListener("click", () => {
        const src = activeLab === "pipeline" ? Pipe.DEMO : activeLab === "forecast" ? Fore.DEMO : Ops.DEMO;
        labStates[activeLab] = clone(src);
        labModes[activeLab] = "demo";
        statusMessage = "";
        renderFull();
      });

      rootEl.querySelector('[data-action="clear-custom"]')?.addEventListener("click", () => {
        Object.keys(labStates[activeLab]).forEach((k) => {
          if (k === "H") labStates[activeLab][k] = 6;
          else if (k.startsWith("mig")) labStates[activeLab][k] = "unknown";
          else labStates[activeLab][k] = null;
        });
        labModes[activeLab] = "custom";
        statusMessage = "";
        renderFull();
        rootEl.querySelector("input[data-key]")?.focus();
      });

      rootEl.querySelector('[data-action="save-local"]')?.addEventListener("click", () => {
        try {
          localStorage.setItem(LOCAL_STORAGE_PREFIX + activeLab, JSON.stringify(labStates[activeLab]));
          setStatus(Shell.getLocale().lab.statusSaved);
        } catch (_) {}
      });

      rootEl.querySelector('[data-action="clear-local"]')?.addEventListener("click", () => {
        try {
          localStorage.removeItem(LOCAL_STORAGE_PREFIX + activeLab);
          setStatus(Shell.getLocale().lab.statusCleared);
        } catch (_) {}
      });

      rootEl.querySelector('[data-action="csv"]')?.addEventListener("click", () => {
        if (!lastValid || !lastCsvRows.length) return;
        const csv = Fmt.buildCsv(lastCsvRows, ";");
        const blob = new Blob([csv], { type: "text/csv;charset=utf-8" });
        const urlObj = URL.createObjectURL(blob);
        const a = document.createElement("a");
        a.href = urlObj;
        a.download = `astra-${activeLab}-${Shell.state.lang}.csv`;
        a.click();
        setTimeout(() => URL.revokeObjectURL(urlObj), 1000);
        setStatus(Shell.getLocale().lab.statusCsv);
      });

      rootEl.querySelector('[data-action="copy"]')?.addEventListener("click", async () => {
        if (!lastValid || !lastSummary) return;
        try {
          await navigator.clipboard.writeText(lastSummary);
          setStatus(Shell.getLocale().lab.statusCopied);
        } catch (_) {
          setStatus(lastSummary);
        }
      });

      rootEl.querySelector('[data-action="print"]')?.addEventListener("click", () => {
        if (lastValid) window.print();
      });
    }

    renderFull();
    Shell.onLangChange(() => renderFull());

    return {
      selectLab(name) {
        if (labStates[name]) {
          activeLab = name;
          renderFull();
        }
      },
      getOperationsResult() {
        return Ops.calculate(labStates.operations);
      },
    };
  }

  root.ASTRA_LAB = { mount: mountLab };
})(typeof globalThis !== "undefined" ? globalThis : window);
