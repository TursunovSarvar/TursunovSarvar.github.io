/**
 * ASTRA Model — Strict Input Validation (Pure Functions)
 * Never silently coerces invalid values; returns structured error keys.
 */
(function (root) {
  "use strict";

  function checkField(value, rules) {
    if (value === null || value === undefined || value === "") {
      return rules.optional ? null : "required";
    }
    const num = typeof value === "number" ? value : Number(value);
    if (!Number.isFinite(num)) return "number";
    if (rules.integer && !Number.isInteger(num)) return "integer";
    if (typeof rules.min === "number" && num < rules.min) return "min";
    if (typeof rules.max === "number" && num > rules.max) return "max";
    return null;
  }

  function validateSchema(state, schema) {
    const fieldErrors = {};
    let valid = true;

    Object.keys(schema).forEach((key) => {
      const err = checkField(state[key], schema[key]);
      if (err) {
        fieldErrors[key] = err;
        valid = false;
      }
    });

    return { valid, fieldErrors };
  }

  const api = { checkField, validateSchema };
  root.ASTRA_VALIDATION = api;
  if (typeof module !== "undefined" && module.exports) module.exports = api;
})(typeof globalThis !== "undefined" ? globalThis : window);
