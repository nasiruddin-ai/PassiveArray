/* Passive Array SEO: the panel's screens as HTML strings. Pure: data in, markup out.
   Everything that came from a web page or the network goes through esc().
   Look (design/ui-redesign-v3.html): cards on a tinted ground, quiet neutrals, red only on what
   needs fixing, teal for what passes and for links. Lengths and speed are drawn against their
   target on a thin ruler, the panel's one recurring detail. Light and dark come from panel.css. */
(function (g) {
  "use strict";
  var node = typeof module === "object" && module.exports;
  var PA = node ? require("../seo-suite/kit.js") : g.PA;
  if (node) require("./format.js");
  var PAX = g.PAX = g.PAX || {};
  var esc = PA.esc, fmt = PAX.fmt;

  var SITE = "https://passivearray.com";
  var CHIPS = [["schema-validator", "Schema validator", "braces"], ["broken-link-checker", "Broken links", "link"], ["heading-extractor", "Heading map", "heading"], ["redirect-chain-checker", "Redirects", "redirect"]];
  /* One icon per page check, by the check's id from checks.js. */
  var ROW_ICON = { title: "title", description: "desc", h1: "head", indexable: "eye", images: "img", schema: "braces", words: "hash" };
  var THEME = { auto: ["Auto", "Light", "contrast"], light: ["Light", "Dark", "sun"], dark: ["Dark", "Auto", "moon"] };
  var RATING = { good: "Good", ni: "Needs work", poor: "Poor" };
  var TABS = [["page", "Page", "overview"], ["headings", "Headings", "head"], ["links", "Links", "link"], ["images", "Images", "img"], ["schema", "Schema", "braces"], ["social", "Social", "share"], ["tools", "Tools", "tools"]];
  /* Google's Core Web Vitals thresholds: [good up to, poor from]. The ruler runs to 1.25 × the poor threshold. */
  var CWV = { LCP: [2500, 4000], INP: [200, 500], CLS: [0.1, 0.25] };

  /* Line icons (lucide paths), 16px, stroke 1.5, coloured by their text. */
  var PATHS = {
    check: '<path d="M20 6 9 17l-5-5"/>',
    out: '<path d="M7 17 17 7M7 7h10v10"/>',
    search: '<circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/>',
    globe: '<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3a14 14 0 0 1 0 18M12 3a14 14 0 0 0 0 18"/>',
    monitor: '<rect x="3" y="4" width="18" height="12" rx="2"/><path d="M8 20h8M12 16v4"/>',
    title: '<path d="M4 7V4h16v3M9 20h6M12 4v16"/>',
    desc: '<path d="M3 6h18M3 12h18M3 18h12"/>',
    head: '<path d="M6 4v16M18 4v16M6 12h12"/>',
    eye: '<path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>',
    img: '<rect x="3" y="3" width="18" height="18" rx="2"/><circle cx="9" cy="9" r="2"/><path d="m21 15-5-5L5 21"/>',
    braces: '<path d="M8 3H7a2 2 0 0 0-2 2v5a2 2 0 0 1-2 2 2 2 0 0 1 2 2v5a2 2 0 0 0 2 2h1M16 21h1a2 2 0 0 0 2-2v-5a2 2 0 0 1 2-2 2 2 0 0 1-2-2V5a2 2 0 0 0-2-2h-1"/>',
    hash: '<path d="M4 9h16M4 15h16M10 3 8 21M16 3l-2 18"/>',
    link: '<path d="M10 13a5 5 0 0 0 7.5.5l3-3a5 5 0 0 0-7-7l-1.7 1.7"/><path d="M14 11a5 5 0 0 0-7.5-.5l-3 3a5 5 0 0 0 7 7l1.7-1.7"/>',
    heading: '<path d="M4 12h8M4 18V6M12 18V6M17 10l3-2v10"/>',
    redirect: '<path d="M15 10l5 5-5 5"/><path d="M4 4v7a4 4 0 0 0 4 4h12"/>',
    sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/>',
    moon: '<path d="M20 14.5A8 8 0 0 1 9.5 4a8 8 0 1 0 10.5 10.5z"/>',
    overview: '<rect x="3" y="3" width="7" height="9" rx="1"/><rect x="14" y="3" width="7" height="5" rx="1"/><rect x="14" y="12" width="7" height="9" rx="1"/><rect x="3" y="16" width="7" height="5" rx="1"/>',
    share: '<circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/><path d="m8.6 13.5 6.8 4M15.4 6.5l-6.8 4"/>',
    tools: '<path d="M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.77-3.77a6 6 0 0 1-7.94 7.94l-6.91 6.91a2.12 2.12 0 0 1-3-3l6.91-6.91a6 6 0 0 1 7.94-7.94l-3.76 3.76z"/>',
    copy: '<rect x="8" y="8" width="13" height="13" rx="2"/><path d="M4 16V5a1 1 0 0 1 1-1h11"/>',
    download: '<path d="M12 3v12M7 10l5 5 5-5M5 21h14"/>',
    alert: '<circle cx="12" cy="12" r="9"/><path d="M12 8v4M12 16h.01"/>',
    chev: '<path d="m9 6 6 6-6 6"/>',
    file: '<path d="M14 3H6a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V9z"/><path d="M14 3v6h6"/>',
    sitemap: '<rect x="9" y="3" width="6" height="5" rx="1"/><rect x="3" y="16" width="6" height="5" rx="1"/><rect x="15" y="16" width="6" height="5" rx="1"/><path d="M12 8v4M6 16v-2h12v2"/>',
    gauge: '<path d="m12 14 4-4"/><path d="M3.34 19a10 10 0 1 1 17.32 0"/>',
    clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
    contrast: '<circle cx="12" cy="12" r="9"/><path d="M12 3v18a9 9 0 0 0 0-18z" fill="currentColor"/>',
  };
  function icon(name) { return '<svg class="ic" viewBox="0 0 24 24" aria-hidden="true">' + PATHS[name] + "</svg>"; }

  function toolUrl(slug) { return SITE + "/" + encodeURIComponent(slug) + "/"; }
  function sk(width) { return '<div class="sk" style="width:' + width + '%"></div>'; }
  /* pct(0.711) -> "71.1%", clamped to the ruler. */
  function pct(x) { var n = Math.max(0, Math.min(1, Number(x) || 0)); return Math.round(n * 1000) / 10 + "%"; }
  function num(x) { var n = Number(x); return isFinite(n) ? n : 0; }

  /* The site line: favicon (from Chrome's favicon cache) or a plain icon, and the domain. */
  function header(domain, favicon, fallback, right) {
    var mark = favicon ? '<img src="' + esc(favicon) + '" alt="" width="20" height="20">' : icon(fallback || "globe");
    return '<div class="site"><div class="fav">' + mark + '</div><div class="dn"><b>' + esc(domain) + "</b></div>" + (right || "") + "</div>";
  }
  function search(attrs) {
    return '<label class="search">' + icon("search") + "<input " + attrs + "></label>";
  }
  var DOMAIN_FORM = '<form data-domain-form>' + search('name="domain" type="text" placeholder="example.com" aria-label="Domain" autocomplete="off"') + "</form>";

  /* One segment per check, in row order, so the page's state reads before any row does. */
  function meter(rows) {
    var n = { p: 0, f: 0, i: 0 };
    var segs = rows.map(function (r) { var k = r.verdict === "fix" ? "f" : r.verdict === "good" ? "p" : "i"; n[k]++; return '<i class="' + (k === "i" ? "" : k) + '"></i>'; }).join("");
    var parts = [[n.p, "pass", "lp"], [n.f, "to fix", "lf"], [n.i, "for info", ""]].filter(function (x) { return x[0]; });
    var words = parts.map(function (x) { return x[0] + " " + x[1]; });
    return '<div class="meter" role="img" aria-label="' + words.join(", ") + '">' + segs + "</div>" +
      '<div class="mlegend" aria-hidden="true">' + parts.map(function (x, i) { return '<span class="' + x[2] + '">' + words[i] + "</span>"; }).join("") + "</div>";
  }
  function checksHead(c) {
    var count = c.toFix ? '<span class="meta neg" data-tofix>' + c.toFix + " to fix</span>" : '<span class="meta" data-tofix>All good</span>';
    return '<div class="sh"><h3>Page checks</h3>' + count + "</div>";
  }
  /* One check row. withRuler draws the target-range ruler for rows that carry a measure. */
  function checkRow(r, withRuler) {
    var fix = r.verdict === "fix", m = withRuler ? r.measure : null;
    var end = fix ? '<button type="button" class="fix" data-fix="' + esc(r.id) + '" data-tool="' + esc(r.tool) + '" aria-label="Fix ' + esc(r.label) + '">Fix' + icon("out") + "</button>"
      : r.verdict === "good" ? '<span class="ok" role="img" aria-label="Good" title="Good">' + icon("check") + "</span>" : '<span class="end"></span>';
    var ruler = "";
    if (m) {
      var scale = num(m.scale) || 1, min = num(m.min), max = num(m.max);
      ruler = '<div class="rng" data-range aria-hidden="true"><div class="tr"></div><div class="bd" style="left:' + pct(min / scale) + ";width:" + pct((max - min) / scale) + '"></div>' +
        '<div class="tk' + (fix ? " neg" : "") + '" style="left:' + pct(num(m.n) / scale) + '"></div></div>' +
        '<div class="rng-l mono" aria-hidden="true"><span>0</span><span>target ' + min + "–" + max + "</span><span>" + scale + "</span></div>";
    }
    var ri = ROW_ICON[r.id] ? icon(ROW_ICON[r.id]) : "";
    return '<div class="row' + (m ? " tall" : "") + (fix ? " fixrow" : "") + '"><span class="ri">' + ri + '</span><span class="l">' + esc(r.label) + '</span><div class="vw"><span class="v" title="' + esc(r.value) + '">' + esc(r.value) + "</span>" + ruler + "</div>" + end + "</div>";
  }
  var NO_SPEED = { none: "No real-user data for this site yet.", error: "Speed data isn't available right now." };
  function speedCells(s) { return [["LCP", s.lcp, fmt.seconds], ["INP", s.inp, fmt.ms], ["CLS", s.cls, fmt.cls]].filter(function (c) { return c[1]; }); }

  var views = PAX.views = {
    toolUrl: toolUrl,
    icon: icon,
    sk: sk,

    /* tabs(active): seven tabs, each an icon over its name, all visible in the narrow panel. */
    tabs: function (active) {
      return '<div class="itabs" role="tablist" aria-label="Panel sections">' + TABS.map(function (t) {
        var on = t[0] === active;
        return '<button type="button" role="tab" data-tab="' + t[0] + '" aria-selected="' + on + '"' + (on ? ' class="on"' : "") + ">" + icon(t[2]) + t[1] + "</button>";
      }).join("") + "</div>";
    },

    /* themeButton("auto" | "light" | "dark"): shows the current mode; a click moves to the next one. */
    themeButton: function (mode) {
      var t = THEME[mode] || THEME.auto;
      return '<button type="button" class="tbtn" data-theme-toggle title="Theme: ' + t[0] + '" aria-label="Theme: ' + t[0] + ". Click for " + t[1] + '">' + icon(t[2]) + "</button>";
    },

    /* The popup has no Chrome title bar, so it names itself. */
    brand: function (mode) {
      return '<div class="brand"><img src="icons/mark.svg" alt="" width="20" height="20"><b>Passive Array SEO</b>' + views.themeButton(mode) + "</div>";
    },

    /* site({ domain, site, now, favicon? }). site is the client's site() answer ({ registered }), or null while it loads. */
    site: function (o) {
      var age = o.site ? "<b" + (o.site.registered ? "" : ' class="none"') + ">" + esc(fmt.age(o.site.registered, o.now)) + "</b>" : '<div class="sk" style="width:48px"></div>';
      return '<section class="sec"' + (o.site ? "" : ' aria-busy="true"') + ">" + header(o.domain, o.favicon, null, '<div class="age"><small>Domain age</small>' + age + "</div>") + "</section>";
    },

    /* checks({ rows, toFix }) from PAX.pageChecks. */
    checks: function (c) {
      return '<section class="sec">' + checksHead(c) + meter(c.rows) + '<div class="rows">' + c.rows.map(function (r) { return checkRow(r, true); }).join("") + "</div></section>";
    },

    /* speed(answer of client.speed()): { status: "ok" | "none" | "error", … }. null when the service worker did not answer. */
    speed: function (s) {
      var head = '<section class="sec"><div class="sh"><h3>Real-user speed</h3><span class="meta">Chrome users, last 28 days</span></div>';
      if (!s || s.status !== "ok") return head + '<p class="note">' + (s && s.status === "none" ? NO_SPEED.none : NO_SPEED.error) + "</p></section>";
      return head + '<div class="cwv">' + speedCells(s).map(function (c) {
        var th = CWV[c[0]], end = th[1] * 1.25;
        var band = function (a, b) { return Math.round((b - a) / end * 100); }; // whole numbers: CLS fractions would not fill the row
        var seg = '<div class="seg" aria-hidden="true"><i style="flex:' + band(0, th[0]) + '"></i><i style="flex:' + band(th[0], th[1]) + '"></i><i style="flex:' + band(th[1], end) + '"></i>' +
          '<span class="tk" style="left:' + pct(num(c[1].value) / end) + '"></span></div>';
        return "<div><small>" + c[0] + "</small><b>" + esc(c[2](c[1].value)) + '</b><em class="' + esc(c[1].rating) + '">' + (RATING[c[1].rating] || "") + "</em>" + seg + "</div>";
      }).join("") + "</div></section>";
    },

    speedLoading: function () {
      return '<section class="sec" aria-busy="true"><div class="sh"><h3>Real-user speed</h3></div>' + sk(100) + "</section>";
    },

    toolBox: function (count) {
      return search('type="search" data-tool-search placeholder="Search ' + esc(count) + ' tools" aria-label="Search tools"') +
        '<div class="chips">' + CHIPS.map(function (c) { return '<a class="chip" href="' + esc(toolUrl(c[0])) + '" target="_blank" rel="noopener">' + icon(c[2]) + esc(c[1]) + "</a>"; }).join("") + "</div>";
    },

    /* toolList(catalogue, query, limit) -> matching tools as links, with a count when searching. limit 0 or missing means all. */
    toolList: function (catalogue, query, limit) {
      var all = catalogue || [];
      var q = String(query || "").trim().toLowerCase();
      var hits = all.filter(function (t) { return !q || (t.name + " " + t.slug + " " + t.cat).toLowerCase().indexOf(q) >= 0; });
      if (!hits.length) return '<p class="note">No tool matches “' + esc(query) + "”.</p>";
      var count = q ? '<p class="count" data-count>' + hits.length + " of " + all.length + " tools</p>" : "";
      if (limit) hits = hits.slice(0, limit);
      return count + '<div class="tlist">' + hits.map(function (t) {
        return '<a href="' + esc(toolUrl(t.slug)) + '" target="_blank" rel="noopener"><span>' + esc(t.name) + '</span><small class="mono">' + esc(t.cat) + "</small></a>";
      }).join("") + "</div>";
    },

    unreadable: function () {
      return '<section class="sec"><p class="strong">Chrome doesn\'t let extensions read this page.</p>' +
        "<p>Open any website to check it, or type a domain below to see its age.</p>" + DOMAIN_FORM +
        '<p class="note bad" data-domain-msg></p></section>';
    },

    /* Shown until the user lets the extension read the pages they open. */
    needAccess: function () {
      return '<section class="sec"><p class="strong">Allow Passive Array SEO to read the pages you open</p>' +
        "<p>The panel needs this to check the page in front of you. Page content stays in your browser. Only the site's domain is sent to passivearray.com to look up its age.</p>" +
        '<button type="button" class="btn primary" data-allow>Allow on all sites</button>' +
        '<p class="note">Or look up one domain without it:</p>' + DOMAIN_FORM +
        '<p class="note bad" data-domain-msg></p></section>';
    },

    localSite: function (host) {
      return '<section class="sec">' + header(host, null, "monitor") + '<p class="note">Local and private addresses have no public data. Page checks still work.</p></section>';
    },

    /* Shown when the tab's HTML could not be read (the site blocked it, or the tab is still loading). */
    noPage: function () {
      return '<section class="sec"><div class="sh"><h3>Page checks</h3></div><p class="note">This page could not be read. Reload the tab and open the panel again.</p></section>';
    },

    /* ------------------------------------------------------------ the popup under the icon */

    popupSite: function (o) { return views.site(o); },

    /* popupChecks({ rows, toFix }): the count and the meter, then only the rows that need fixing. */
    popupChecks: function (c) {
      var fixes = c.rows.filter(function (r) { return r.verdict === "fix"; });
      return '<section class="sec">' + checksHead(c) + meter(c.rows) + (fixes.length ? '<div class="rows">' + fixes.map(function (r) { return checkRow(r, false); }).join("") + "</div>"
        : '<p class="note">All ' + c.rows.length + " checks pass.</p>") + "</section>";
    },

    /* popupSpeed(answer of client.speed()): one line, each value coloured by its rating. */
    popupSpeed: function (s) {
      var head = '<section class="sec"><div class="sh"><h3>Real-user speed</h3><span class="meta">28 days</span></div>';
      if (!s || s.status !== "ok") return head + '<p class="note">' + (s && s.status === "none" ? NO_SPEED.none : NO_SPEED.error) + "</p></section>";
      return head + '<p class="sline">' + speedCells(s).map(function (c) {
        return "<span><small>" + c[0] + '</small> <b class="' + esc(c[1].rating) + '">' + esc(c[2](c[1].value)) + "</b></span>";
      }).join("") + "</p></section>";
    },

    openPanel: function () {
      return '<button type="button" class="btn primary wide" data-open-panel>Open full panel</button>';
    },

    footer: function (mode) {
      return '<footer class="pf"><span class="left">' + views.themeButton(mode) + 'Free · no account needed</span><a href="' + SITE + '/seo-tools/" target="_blank" rel="noopener">All SEO tools' + icon("out") + "</a></footer>";
    },
  };

  if (node) module.exports = PAX;
})(typeof globalThis !== "undefined" ? globalThis : this);
