/* Passive Array SEO: number and label formatting shared by the panel and the Google overlay.
   A missing value is always an en dash, never 0. */
(function (g) {
  "use strict";
  var node = typeof module === "object" && module.exports;
  var PAX = g.PAX = g.PAX || {};
  var DASH = "–";

  function num(v) { return v === null || v === undefined || v === "" || isNaN(v) ? null : Number(v); }
  function trim(n) { return String(Math.round(n * 10) / 10); }

  PAX.fmt = {
    DASH: DASH,
    full: function (v) { var n = num(v); return n === null ? DASH : n.toLocaleString("en-US"); },
    compact: function (v) {
      var n = num(v);
      if (n === null) return DASH;
      if (n >= 999950) return trim(n / 1e6) + "M";
      if (n >= 1000) return trim(n / 1e3) + "K";
      return String(n);
    },
    rank: function (v) { var n = num(v); return n === null ? DASH : "#" + n.toLocaleString("en-US"); },
    /* age("2015-06-01T00:00:00Z", Date.now()) -> "11 yrs" */
    age: function (iso, now) {
      var t = Date.parse(iso || "");
      if (isNaN(t) || t > now) return DASH;
      var a = new Date(t), b = new Date(now);
      var months = (b.getUTCFullYear() - a.getUTCFullYear()) * 12 + (b.getUTCMonth() - a.getUTCMonth()) - (b.getUTCDate() < a.getUTCDate() ? 1 : 0);
      var years = Math.floor(months / 12);
      if (years >= 1) return years + (years === 1 ? " yr" : " yrs");
      return months >= 1 ? months + " mo" : "New";
    },
    /* Colour band for a PA Authority chip. */
    tier: function (v) { var n = num(v); return n === null ? "none" : n >= 50 ? "high" : n >= 30 ? "mid" : "low"; },
    seconds: function (ms) { var n = num(ms); return n === null ? DASH : trim(n / 1000) + "s"; },
    ms: function (v) { var n = num(v); return n === null ? DASH : Math.round(n) + "ms"; },
    cls: function (v) { var n = num(v); return n === null ? DASH : String(Math.round(n * 100) / 100); },
  };

  if (node) module.exports = PAX;
})(typeof globalThis !== "undefined" ? globalThis : this);
