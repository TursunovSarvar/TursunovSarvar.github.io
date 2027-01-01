/**
 * ASTRA Scene B — PIPELINE X-RAY («Путь заявки и точка потери»)
 * Data-driven SVG Sankey & Gate X-Ray tied directly to Lab 01 pure model outputs.
 * Shows proportional Scenario A (current) vs Scenario B (target) ribbons + coral drop-off leaks.
 */
(function (root) {
  "use strict";

  function renderPipelineXRay(container, calcResult, labels, lang) {
    if (!container || !calcResult) return;
    const Fmt = root.ASTRA_FORMAT;
    const stages = labels.stages || ["Leads", "Contact", "Booked", "Attended", "Paid"];
    const L = Math.max(1, calcResult.input.L);
    const A = calcResult.scenarioA.counts;
    const B = calcResult.scenarioB.counts;
    const lossA = calcResult.scenarioA.losses;

    const W = 920;
    const H = 260;
    const xPositions = [78, 272, 466, 660, 842];
    const baseY = 104;
    const maxBarH = 92;

    const hA = A.map((v) => Math.max(6, (v / L) * maxBarH));
    const hB = B.map((v) => Math.max(6, (v / L) * maxBarH));

    // Build Sankey flow ribbons between consecutive gates
    let ribbonsB = "";
    let ribbonsA = "";
    let leakPaths = "";

    for (let i = 0; i < 4; i++) {
      const x1 = xPositions[i] + 22;
      const x2 = xPositions[i + 1] - 22;
      const mx = (x1 + x2) / 2;

      // Scenario B outer mint ribbon
      const y1TopB = baseY - hB[i] / 2;
      const y1BotB = baseY + hB[i] / 2;
      const y2TopB = baseY - hB[i + 1] / 2;
      const y2BotB = baseY + hB[i + 1] / 2;

      ribbonsB += `<path d="M ${x1} ${y1TopB} C ${mx} ${y1TopB}, ${mx} ${y2TopB}, ${x2} ${y2TopB} L ${x2} ${y2BotB} C ${mx} ${y2BotB}, ${mx} ${y1BotB}, ${x1} ${y1BotB} Z" fill="rgba(184,243,216,0.18)" stroke="rgba(184,243,216,0.55)" stroke-width="1"/>`;

      // Scenario A inner graphite-teal ribbon
      const y1TopA = baseY - hA[i] / 2;
      const y1BotA = baseY + hA[i] / 2;
      const y2TopA = baseY - hA[i + 1] / 2;
      const y2BotA = baseY + hA[i + 1] / 2;

      ribbonsA += `<path d="M ${x1} ${y1TopA} C ${mx} ${y1TopA}, ${mx} ${y2TopA}, ${x2} ${y2TopA} L ${x2} ${y2BotA} C ${mx} ${y2BotA}, ${mx} ${y1BotA}, ${x1} ${y1BotA} Z" fill="rgba(91,123,117,0.42)" stroke="rgba(148,180,173,0.65)" stroke-width="1"/>`;

      // Downward curved coral leak stream showing Scenario A drop-off at gate i+1
      const lost = lossA[i + 1] || 0;
      if (lost > 0.01) {
        const dropX = mx;
        const dropY = 205;
        const strokeW = Math.max(1.5, Math.min(7, (lost / L) * 18));
        leakPaths += `
          <path d="M ${x1 + 14} ${y1BotA} C ${x1 + 42} ${y1BotA + 28}, ${dropX - 18} ${dropY - 12}, ${dropX} ${dropY}" fill="none" stroke="#ff817c" stroke-opacity="0.7" stroke-width="${strokeW.toFixed(1)}" stroke-dasharray="4 3"/>
          <circle cx="${dropX}" cy="${dropY}" r="3.5" fill="#ff817c"/>
          <text x="${dropX}" y="${dropY + 18}" text-anchor="middle" fill="#ff9d99" font-size="11" font-family="JetBrains Mono, monospace">−${Fmt.formatNumber(lost, 1, lang)}</text>
        `;
      }
    }

    // Build 5 gate columns
    let gates = "";
    const topSensIdx =
      calcResult.topSensitivities && calcResult.topSensitivities.length
        ? calcResult.topSensitivities[0].stageIndex + 1
        : -1;

    for (let i = 0; i < 5; i++) {
      const x = xPositions[i];
      const isSens = i === topSensIdx;
      const stroke = isSens ? "#d4ff9c" : "#3b5656";
      gates += `
        <g>
          <rect x="${x - 22}" y="${baseY - maxBarH / 2 - 8}" width="44" height="${maxBarH + 16}" rx="6" fill="#10191d" stroke="${stroke}" stroke-width="${isSens ? 2 : 1.2}"/>
          <rect x="${x - 16}" y="${baseY - hB[i] / 2}" width="14" height="${hB[i]}" rx="2" fill="#b8f3d8"/>
          <rect x="${x + 2}" y="${baseY - hA[i] / 2}" width="14" height="${hA[i]}" rx="2" fill="#5e7f79"/>
          <text x="${x}" y="22" text-anchor="middle" fill="${isSens ? "#d4ff9c" : "#adc0bc"}" font-size="11" font-weight="700" font-family="Manrope, sans-serif">${stages[i]}</text>
          <text x="${x}" y="38" text-anchor="middle" fill="#f3f5ef" font-size="11" font-family="JetBrains Mono, monospace">B:${Fmt.formatNumber(B[i], 1, lang)} · A:${Fmt.formatNumber(A[i], 1, lang)}</text>
        </g>
      `;
    }

    const svg = `
      <svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Pipeline X-Ray" style="width:100%;min-width:580px;height:auto;">
        <rect width="${W}" height="${H}" rx="10" fill="#0d1518"/>
        <line x1="28" y1="${baseY}" x2="${W - 28}" y2="${baseY}" stroke="rgba(184,243,216,0.12)" stroke-dasharray="3 5"/>
        ${ribbonsB}
        ${ribbonsA}
        ${leakPaths}
        ${gates}
        <text x="28" y="${H - 12}" fill="#849a95" font-size="10.5" font-family="JetBrains Mono, monospace">■ A (${labels.legA})   ■ B (${labels.legB})   --- ${lang === "en" ? "Scenario A drop-off" : lang === "uz" ? "A ssenariy yo‘qotishi" : "Потери в сценарии A"}</text>
      </svg>
    `;

    container.innerHTML = svg;
  }

  root.ASTRA_PIPELINE_XRAY = { render: renderPipelineXRay };
})(typeof globalThis !== "undefined" ? globalThis : window);
