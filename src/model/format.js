/**
 * ASTRA Model — Number, Currency & Safe CSV Formatting
 * Pure browser/Node dual-compatible module (no side effects).
 */
(function (root) {
  "use strict";

  const LOCALE_MAP = {
    ru: "ru-RU",
    uz: "uz-Latn-UZ",
    en: "en-US",
  };

  function getIntlLocale(lang) {
    return LOCALE_MAP[lang] || "ru-RU";
  }

  function formatNumber(value, decimals, lang) {
    if (value === null || value === undefined || !Number.isFinite(value)) return "—";
    const d = typeof decimals === "number" ? decimals : 1;
    try {
      return new Intl.NumberFormat(getIntlLocale(lang), {
        maximumFractionDigits: d,
        minimumFractionDigits: 0,
      }).format(value);
    } catch (_) {
      return value.toFixed(d);
    }
  }

  function formatPercent(value, decimals, lang) {
    if (value === null || value === undefined || !Number.isFinite(value)) return "—";
    return formatNumber(value, typeof decimals === "number" ? decimals : 1, lang) + "%";
  }

  function formatUzs(value, lang) {
    if (value === null || value === undefined || !Number.isFinite(value)) return "—";
    return formatNumber(Math.round(value), 0, lang) + " UZS";
  }

  function formatMillionsUzs(value, lang) {
    if (value === null || value === undefined || !Number.isFinite(value)) return "—";
    const unit = lang === "en" ? "M UZS" : lang === "uz" ? "mln UZS" : "млн UZS";
    const sign = value > 0 ? "" : "";
    return sign + formatNumber(value / 1e6, 2, lang) + " " + unit;
  }

  function formatSignedMillionsUzs(value, lang) {
    if (value === null || value === undefined || !Number.isFinite(value)) return "—";
    const prefix = value > 0 ? "+" : "";
    return prefix + formatMillionsUzs(value, lang);
  }

  /**
   * Neutralizes CSV spreadsheet formula injection (=, +, -, @, tab, CR)
   * and escapes double quotes properly.
   */
  function csvCell(value) {
    if (value === null || value === undefined) return '""';
    let str = String(value);
    if (typeof value === "string" && /^[=+\-@\t\r]/.test(str)) {
      str = "'" + str;
    }
    return '"' + str.replace(/"/g, '""') + '"';
  }

  function buildCsv(rows, delimiter) {
    const sep = delimiter || ";";
    const body = rows.map((row) => row.map(csvCell).join(sep)).join("\r\n");
    return "\ufeff" + body;
  }

  const api = {
    getIntlLocale,
    formatNumber,
    formatPercent,
    formatUzs,
    formatMillionsUzs,
    formatSignedMillionsUzs,
    csvCell,
    buildCsv,
  };

  root.ASTRA_FORMAT = api;
  if (typeof module !== "undefined" && module.exports) module.exports = api;
})(typeof globalThis !== "undefined" ? globalThis : window);
