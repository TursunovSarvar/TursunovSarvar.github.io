/**
 * ASTRA UI — Accessible SVG Charts & Bespoke Architectural Artifacts
 * Pure SVG builders: line charts, comparative stage bars, risk matrix, and editorial vector graphics.
 */
(function (root) {
  "use strict";

  function lineChart(options) {
    const Fmt = root.ASTRA_FORMAT;
    const series = options.series || [];
    const cap = options.cap;
    const isMoney = Boolean(options.isMoney);
    const lang = options.lang || "ru";
    const ariaLabel = options.ariaLabel || "Chart";
    const monthPrefix = lang === "en" ? "M" : lang === "uz" ? "O" : "М";

    const W = 680;
    const H = 250;
    const m = { l: 58, r: 18, t: 16, b: 30 };
    const len = series.length && series[0].values ? series[0].values.length : 1;

    const allVals = series.reduce((acc, s) => acc.concat(s.values), []);
    if (typeof cap === "number" && Number.isFinite(cap)) allVals.push(cap);
    const max = Math.max(1, Math.max.apply(null, allVals));
    const min = Math.min(0, Math.min.apply(null, allVals));
    const span = Math.max(1e-6, max - min);

    const sx = (i) => m.l + (i * (W - m.l - m.r)) / Math.max(1, len - 1);
    const sy = (v) => m.t + ((max - v) * (H - m.t - m.b)) / span;

    let grid = "";
    for (let j = 0; j <= 4; j++) {
      const v = min + (span * j) / 4;
      const y = sy(v);
      const tickLabel = isMoney ? Fmt.formatNumber(v / 1e6, 1, lang) : Fmt.formatNumber(v, 0, lang);
      grid += `<line x1="${m.l}" x2="${W - m.r}" y1="${y.toFixed(1)}" y2="${y.toFixed(1)}" stroke="rgba(184,243,216,0.14)" stroke-dasharray="3 4"/>`;
      grid += `<text x="${m.l - 8}" y="${(y + 4).toFixed(1)}" text-anchor="end" fill="#8fa8a2" font-size="10.5" font-family="JetBrains Mono, monospace">${tickLabel}</text>`;
    }

    let xTicks = "";
    for (let i = 0; i < len; i++) {
      if (len <= 6 || i % 2 === 0 || i === len - 1) {
        xTicks += `<text x="${sx(i).toFixed(1)}" y="${H - 8}" text-anchor="middle" fill="#8fa8a2" font-size="10.5" font-family="JetBrains Mono, monospace">${monthPrefix}${i + 1}</text>`;
      }
    }

    let capLine = "";
    if (typeof cap === "number" && Number.isFinite(cap) && cap > 0) {
      const cy = sy(cap);
      capLine = `<line x1="${m.l}" x2="${W - m.r}" y1="${cy.toFixed(1)}" y2="${cy.toFixed(1)}" stroke="#f3bf76" stroke-width="1.6" stroke-dasharray="7 4"/>`;
    }

    // Subtle area fill under primary series (middle or first)
    let paths = "";
    series.forEach((s) => {
      const pts = s.values.map((v, i) => sx(i).toFixed(1) + "," + sy(v).toFixed(1)).join(" ");
      if (s.fill) {
        const areaPts =
          pts +
          ` ${sx(len - 1).toFixed(1)},${sy(min).toFixed(1)} ${sx(0).toFixed(1)},${sy(min).toFixed(1)}`;
        paths += `<polygon points="${areaPts}" fill="${s.fill}"/>`;
      }
      paths += `<polyline points="${pts}" fill="none" stroke="${s.color}" stroke-width="${s.width || 2.4}" stroke-linejoin="round" stroke-linecap="round"/>`;
      s.values.forEach((v, i) => {
        const tip = isMoney ? Fmt.formatMillionsUzs(v, lang) : Fmt.formatNumber(v, 1, lang);
        paths += `<circle cx="${sx(i).toFixed(1)}" cy="${sy(v).toFixed(1)}" r="3.6" fill="${s.color}"><title>${monthPrefix}${i + 1}: ${tip}</title></circle>`;
      });
    });

    return `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="${ariaLabel}" style="width:100%;height:auto">${grid}${capLine}${xTicks}${paths}</svg>`;
  }

  /**
   * Bespoke Architectural SVG Artifacts (V02, V05, V06)
   */
  function renderValueArt(index) {
    if (index === 0) {
      // Frosted geometric funnel
      return `<svg class="value-art" viewBox="0 0 180 180" aria-hidden="true">
        <path d="M22 18 H158 L138 50 H42 Z" fill="rgba(184,243,216,0.22)" stroke="#b8f3d8" stroke-width="1.2"/>
        <path d="M42 58 H138 L120 88 H60 Z" fill="rgba(184,243,216,0.16)" stroke="#b8f3d8" stroke-width="1.2"/>
        <path d="M60 96 H120 L104 128 H76 Z" fill="rgba(184,243,216,0.14)" stroke="#d4ff9c" stroke-width="1.2"/>
        <path d="M76 136 H104 L95 164 H85 Z" fill="rgba(212,255,156,0.26)" stroke="#d4ff9c" stroke-width="1.2"/>
      </svg>`;
    }
    if (index === 1) {
      // Control radar / audit grid
      return `<svg class="value-art" viewBox="0 0 180 180" aria-hidden="true">
        <circle cx="92" cy="88" r="62" fill="none" stroke="#b8f3d8" stroke-opacity="0.5"/>
        <circle cx="92" cy="88" r="40" fill="none" stroke="#b8f3d8" stroke-opacity="0.45"/>
        <circle cx="92" cy="88" r="18" fill="none" stroke="#b8f3d8" stroke-opacity="0.4"/>
        <path d="M92 18 V158 M22 88 H162 M92 88 L136 46" stroke="#b8f3d8" stroke-opacity="0.6"/>
        <circle cx="136" cy="46" r="7" fill="#ff817c"/>
        <circle cx="64" cy="108" r="5" fill="#d4ff9c"/>
      </svg>`;
    }
    // Adoption interlocking gateway
    return `<svg class="value-art" viewBox="0 0 180 180" aria-hidden="true">
      <polygon points="36,68 96,36 154,66 94,98" fill="rgba(184,243,216,0.16)" stroke="#b8f3d8"/>
      <polygon points="36,104 96,72 154,102 94,134" fill="rgba(184,243,216,0.24)" stroke="#d4ff9c"/>
      <line x1="95" y1="36" x2="95" y2="150" stroke="#d4ff9c" stroke-dasharray="4 3"/>
    </svg>`;
  }

  function renderCaseArt(type, imgHref) {
    const photoLayer = imgHref
      ? `<img class="case-art-photo" src="${imgHref}" alt="" loading="lazy" aria-hidden="true"><div class="case-art-scrim" aria-hidden="true"></div>`
      : "";
    if (type === "pipeline") {
      return `${photoLayer}<svg class="case-art-hud" viewBox="0 0 640 280" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
        ${imgHref ? "" : `<defs><linearGradient id="cg1" x2="1" y2="1"><stop stop-color="#193335"/><stop offset="1" stop-color="#0b1416"/></linearGradient></defs><rect width="640" height="280" fill="url(#cg1)"/>`}
        <g stroke="#b8f3d8" stroke-opacity="0.22" fill="none">
          <path d="M0 218 L640 124 M0 254 L640 160 M100 0 L590 280"/>
        </g>
        <path d="M64 112 L214 146 L338 118 L452 142 L566 106" stroke="#b8f3d8" stroke-width="2.6" fill="none" stroke-linecap="round"/>
        <path d="M214 146 Q248 186 274 218" stroke="#ff817c" stroke-width="2.2" stroke-dasharray="5 4" fill="none"/>
        <circle cx="64" cy="112" r="4.5" fill="#b8f3d8"/>
        <circle cx="214" cy="146" r="4.5" fill="#b8f3d8"/>
        <circle cx="338" cy="118" r="4.5" fill="#b8f3d8"/>
        <circle cx="452" cy="142" r="4.5" fill="#b8f3d8"/>
        <circle cx="566" cy="106" r="6" fill="#d4ff9c"/>
        <circle cx="274" cy="218" r="5" fill="#ff817c"/>
        <rect x="20" y="236" width="276" height="26" rx="5" fill="rgba(11,16,18,0.78)" stroke="rgba(184,243,216,0.32)"/>
        <text x="32" y="253" fill="#b8f3d8" font-size="11" font-family="JetBrains Mono, monospace">ARTIFACT 01 · PIPELINE &amp; FOLLOW-UP</text>
      </svg>`;
    }
    if (type === "reconciliation") {
      return `${photoLayer}<svg class="case-art-hud" viewBox="0 0 520 220" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
        ${imgHref ? "" : `<rect width="520" height="220" fill="#101f22"/>`}
        <g stroke="#b8f3d8" fill="rgba(17,33,36,0.52)" stroke-width="1.3">
          <path d="M72 64 L236 34 L318 62 L154 92 Z"/>
        </g>
        <g stroke="#f3bf76" fill="rgba(34,28,18,0.58)" stroke-width="1.4">
          <path d="M188 104 L352 74 L434 102 L270 132 Z"/>
        </g>
        <line x1="188" y1="104" x2="318" y2="62" stroke="#f3bf76" stroke-width="2.4" stroke-dasharray="4 3"/>
        <circle cx="188" cy="104" r="4.5" fill="#f3bf76"/>
        <circle cx="318" cy="62" r="4.5" fill="#b8f3d8"/>
        <rect x="18" y="180" width="252" height="25" rx="5" fill="rgba(11,16,18,0.78)" stroke="rgba(184,243,216,0.32)"/>
        <text x="29" y="196" fill="#b8f3d8" font-size="10.5" font-family="JetBrains Mono, monospace">ARTIFACT 02 · DATA RECONCILIATION</text>
      </svg>`;
    }
    return `${photoLayer}<svg class="case-art-hud" viewBox="0 0 520 220" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
      ${imgHref ? "" : `<rect width="520" height="220" fill="#112124"/>`}
      <g transform="translate(274 20)">
        <rect width="224" height="114" rx="8" fill="rgba(11,16,18,0.76)" stroke="rgba(184,243,216,0.38)" stroke-width="1.2"/>
        <g fill="#b8f3d8">
          <circle cx="38" cy="34" r="8"/><circle cx="84" cy="34" r="8"/><circle cx="130" cy="34" r="8"/><circle cx="176" cy="34" r="8"/>
          <circle cx="38" cy="72" r="8"/><circle cx="84" cy="72" r="8"/><circle cx="176" cy="72" r="8"/>
        </g>
        <circle cx="130" cy="72" r="8" fill="none" stroke="#f3bf76" stroke-width="2.8" stroke-dasharray="3.5 2.5"/>
        <text x="112" y="100" text-anchor="middle" fill="#d3e3de" font-size="9.5" font-family="JetBrains Mono, monospace">● MARKED   ○ UNMARKED ≠ ABSENT</text>
      </g>
      <rect x="18" y="180" width="268" height="25" rx="5" fill="rgba(11,16,18,0.78)" stroke="rgba(184,243,216,0.32)"/>
      <text x="29" y="196" fill="#b8f3d8" font-size="10.5" font-family="JetBrains Mono, monospace">ARTIFACT 03 · ATTENDANCE LOG CONTROL</text>
    </svg>`;
  }

  root.ASTRA_CHARTS = {
    lineChart,
    renderValueArt,
    renderCaseArt,
  };
})(typeof globalThis !== "undefined" ? globalThis : window);
