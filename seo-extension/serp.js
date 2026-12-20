/* Passive Array SEO: Google results page. Finds the organic results and builds the markup the
   overlay injects. Pure: a Document in, a list or an HTML string out.
   Google renames its CSS classes often, so results are found by structure: a link that wraps an
   <h3> headline inside the results column. */
(function (g) {
  "use strict";
  var node = typeof module === "object" && module.exports;
  var PA = node ? require("../seo-suite/kit.js") : g.PA;
  if (node) { require("./format.js"); require("./client.js"); }
  var PAX = g.PAX = g.PAX || {};
  var esc = PA.esc, fmt = PAX.fmt;

  var SITE = "https://passivearray.com";
  var IDEAS_TOOL = "google-autocomplete-keyword-tool";
  var MARK = "data-pax";
  /* Blocks that also hold link + headline pairs but are not organic results. */
  var SKIP = ["#tads", "#tadsb", "#bottomads", "[data-text-ad]", ".related-question-pair", "[data-initq]", "g-accordion-expander",
    "g-scrolling-carousel", "g-inner-card", "#botstuff", "#rhs"].join(",");
  var CARD = "[data-hveid], [data-snc], .g, .MjjYud";
  var OUT = '<svg class="pax-out" viewBox="0 0 24 24" width="12" height="12" aria-hidden="true"><path d="M7 17 17 7M7 7h10v10" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  var MARK_SVG = '<svg class="pax-mark" viewBox="0 0 120 120" width="13" height="13" aria-hidden="true"><rect width="120" height="120" rx="26" fill="#1F2A44"/><rect x="22" y="70" width="18" height="28" rx="5" fill="#2A9D8F"/><rect x="51" y="50" width="18" height="48" rx="5" fill="#2A9D8F"/><rect x="80" y="30" width="18" height="68" rx="5" fill="#5B6ABF"/><circle cx="89" cy="22" r="10" fill="#8FD3C7"/></svg>';

  function clean(s) { return String(s || "").replace(/\s+/g, " ").trim(); }

  var serp = PAX.serp = {
    IDEAS_TOOL: IDEAS_TOOL,

    /* find(doc) -> [{ el, url, domain }] for organic results not yet marked. el is the result card. */
    find: function (doc) {
      var root = doc.querySelector("#rso") || doc.querySelector("#search");
      if (!root) return [];
      var out = [], seen = {};
      Array.prototype.slice.call(root.querySelectorAll("a h3")).forEach(function (h3) {
        var a = h3.closest("a");
        if (!a || a.closest(SKIP) || !clean(h3.textContent)) return;
        var url = a.getAttribute("href") || "";
        if (url.indexOf("/url?") === 0) { var p = new URLSearchParams(url.slice(5)); url = p.get("q") || p.get("url") || ""; }
        if (!/^https?:\/\//i.test(url)) return;
        var u;
        try { u = new URL(url); } catch (e) { return; }
        if (/(^|\.)google\.[a-z.]+$/i.test(u.hostname)) return;
        var domain = PAX.lookupDomain(url);
        if (!domain || seen[url]) return;
        // The result card: climb until the block holds more than just the link.
        var card = a.parentElement;
        for (var i = 0; i < 8 && card && card !== root; i++) {
          if (card.matches(CARD) && clean(card.textContent).length > clean(a.textContent).length + 20) break;
          card = card.parentElement;
        }
        if (!card || card === root) card = a.parentElement;
        if (!card || card.hasAttribute(MARK) || card.closest("[" + MARK + "]")) return;
        if (out.some(function (r) { return r.el === card; })) return;
        seen[url] = true;
        out.push({ el: card, url: url, domain: domain });
      });
      return out;
    },

    mark: function (result) { result.el.setAttribute(MARK, "1"); },
    unmark: function (result) { result.el.removeAttribute(MARK); },

    query: function (search) { return clean(new URLSearchParams(search || "").get("q")); },

    /* line(entry) -> the line under one result. entry is one value of client.domains():
       null means the lookup failed, so nothing is shown. */
    line: function (d) {
      if (!d) return "";
      var has = d.authority !== null && d.authority !== undefined;
      var parts = [has ? esc(fmt.compact(d.refDomains)) + " ref. domains" : "Not in the web graph yet"];
      if (d.tranco !== null && d.tranco !== undefined) parts.push("Tranco " + esc(fmt.rank(d.tranco)));
      return '<div class="pax-line">' + MARK_SVG + '<span class="pax-sc pax-' + fmt.tier(has ? d.authority : null) + '" title="PA Authority, from the Common Crawl web graph">PA ' + (has ? esc(d.authority) : fmt.DASH) + "</span> " +
        parts.map(function (p) { return "<span>" + p + "</span>"; }).join(' <span class="pax-d">·</span> ') + "</div>";
    },

    /* bar({ query }) -> the keyword bar above the results. The query is only shown, never sent anywhere.
       Volume and CPC are left out until there is real data for them. */
    bar: function (o) {
      return '<div class="pax-bar" ' + MARK + '="bar">' + MARK_SVG.replace('width="13" height="13"', 'width="18" height="18"') +
        '<b class="pax-q">' + esc(o.query) + "</b>" +
        '<div class="pax-end">' + '<a class="pax-ideas" href="' + SITE + "/" + IDEAS_TOOL + '/" target="_blank" rel="noopener">Related ideas' + OUT + "</a>" +
        '<button type="button" data-pax-hide>Hide</button></div></div>';
    },
  };

  if (node) module.exports = PAX;
})(typeof globalThis !== "undefined" ? globalThis : this);
