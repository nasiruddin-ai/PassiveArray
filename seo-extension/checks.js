/* Passive Array SEO: page checks. Pure: takes a parsed Document, returns rows for the panel.
   Runs in the side panel (window.PAX) and in Node tests (module.exports). */
(function (g) {
  "use strict";
  var node = typeof module === "object" && module.exports;
  var PA = node ? require("../seo-suite/kit.js") : g.PA;
  var PAX = g.PAX = g.PAX || {};

  /* scale: where the panel's ruler for this length ends. */
  var TITLE = { min: 30, max: 60, scale: 90 };
  var DESCRIPTION = { min: 70, max: 160, scale: 200 };

  function all(doc, sel) { return Array.prototype.slice.call(doc.querySelectorAll(sel)); }
  function text(s) { return String(s == null ? "" : s).replace(/\s+/g, " ").trim(); }
  function meta(doc, name) {
    var el = all(doc, "meta[name]").filter(function (m) { return m.getAttribute("name").toLowerCase() === name; })[0];
    return el ? text(el.getAttribute("content")) : "";
  }
  function lengthRow(id, label, value, range, tool) {
    if (!value) return { id: id, label: label, value: "Missing", verdict: "fix", tool: tool };
    var n = Array.from(value).length;
    return { id: id, label: label, value: n + " characters", verdict: n < range.min || n > range.max ? "fix" : "good", tool: tool,
      measure: { n: n, min: range.min, max: range.max, scale: range.scale } };
  }
  function samePage(a, b) {
    try {
      var x = new URL(a), y = new URL(b);
      var path = function (u) { return u.pathname.replace(/\/+$/, "") || "/"; };
      return x.host.replace(/^www\./, "") === y.host.replace(/^www\./, "") && path(x) === path(y) && x.search === y.search;
    } catch (e) { return false; }
  }
  function schemaTypes(doc) {
    var out = [];
    function walk(x) {
      if (!x || typeof x !== "object") return;
      if (Array.isArray(x)) { x.forEach(walk); return; }
      [].concat(x["@type"] || []).forEach(function (t) { if (typeof t === "string" && out.indexOf(t) < 0) out.push(t); });
      if (x["@graph"]) walk(x["@graph"]);
    }
    all(doc, 'script[type="application/ld+json"]').forEach(function (s) {
      try { walk(JSON.parse(s.textContent)); } catch (e) { /* invalid JSON-LD is the schema validator's job to report */ }
    });
    return out;
  }
  /* Images the page shows. The panel parses with scripting off, so <noscript> fallbacks (tracking pixels,
     lazy-load copies) become real elements there. They are not on the page, so they are skipped. */
  function images(doc) { return all(doc, "img").filter(function (i) { return !i.closest("noscript"); }); }
  function imagesWithoutAlt(doc) { return images(doc).filter(function (i) { return !i.hasAttribute("alt"); }); }

  /* pageChecks(doc, url) -> { rows: [{ id, label, value, verdict: "good" | "fix" | "", tool, measure? }], toFix }
     measure ({ n, min, max, scale }) is on the title and description rows when they exist. */
  PAX.pageChecks = function (doc, url) {
    var rows = [];
    var titleEl = doc.querySelector("title");
    rows.push(lengthRow("title", "Title", titleEl ? text(titleEl.textContent) : "", TITLE, "on-page-seo-checker"));
    rows.push(lengthRow("description", "Description", meta(doc, "description"), DESCRIPTION, "on-page-seo-checker"));

    var h1 = all(doc, "h1").length;
    rows.push({ id: "h1", label: "H1", value: h1 === 0 ? "Missing" : h1 === 1 ? "1 heading" : h1 + " headings", verdict: h1 === 1 ? "good" : "fix", tool: "heading-extractor" });

    var robots = (meta(doc, "robots") + "," + meta(doc, "googlebot")).toLowerCase();
    var noindex = /(^|[\s,])(noindex|none)([\s,]|$)/.test(robots);
    var canonEl = all(doc, "link[rel]").filter(function (l) { return /(^|\s)canonical(\s|$)/i.test(l.getAttribute("rel")); })[0];
    var canon = canonEl ? PA.abs(canonEl.getAttribute("href") || "", url) : null;
    var canonText = !canon ? "no canonical" : samePage(canon, url) ? "canonical is this page" : "canonical points elsewhere";
    rows.push({ id: "indexable", label: "Indexable", value: noindex ? "No · noindex" : "Yes · " + canonText, verdict: noindex ? "fix" : "good", tool: "indexability-checker" });

    var imgs = images(doc).length, noAlt = imagesWithoutAlt(doc).length;
    rows.push({ id: "images", label: "Images", value: !imgs ? "No images" : noAlt ? noAlt + " of " + imgs + " without alt text" : "All " + imgs + " have alt text", verdict: noAlt ? "fix" : "good", tool: "image-alt-text-checker" });

    var types = schemaTypes(doc);
    rows.push({ id: "schema", label: "Schema", value: types.length ? types.join(", ") : "None found", verdict: types.length ? "good" : "", tool: "schema-validator" });

    rows.push({ id: "words", label: "Words", value: PA.fmt(PA.words(PA.P.text(doc)).length), verdict: "", tool: "page-word-counter" });

    return { rows: rows, toFix: rows.filter(function (r) { return r.verdict === "fix"; }).length };
  };

  /* failing(doc, id) -> the elements a "Fix" click should point at. Empty for checks with nothing to point at. */
  PAX.failing = function (doc, id) {
    if (id === "images") return imagesWithoutAlt(doc);
    if (id === "h1") { var h = all(doc, "h1"); return h.length > 1 ? h : []; }
    return [];
  };

  if (node) module.exports = PAX;
})(typeof globalThis !== "undefined" ? globalThis : this);
