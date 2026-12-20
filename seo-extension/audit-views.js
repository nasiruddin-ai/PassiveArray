/* Passive Array SEO: the full page audit's screens (design/ui-v4-full-audit.html).
   Pure: PAX.audit() data in, HTML out. Everything from the page goes through esc().
   Loads after views.js and adds to PAX.views. */
(function (g) {
  "use strict";
  var node = typeof module === "object" && module.exports;
  var PA = node ? require("../seo-suite/kit.js") : g.PA;
  if (node) require("./views.js");
  var PAX = g.PAX = g.PAX || {};
  var V = PAX.views, esc = PA.esc, icon = V.icon;

  var LIST_LIMIT = { links: 50, images: 30 };
  var MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

  function plural(n, one, many) { return n + " " + (n === 1 ? one : many); }
  function bare(h) { return String(h || "").replace(/^www\./, ""); }
  /* show(url, pageUrl): a path for this site's own addresses, host and path for others. Never the scheme. */
  function show(u, pageUrl) {
    try {
      var x = new URL(u), here = new URL(pageUrl);
      var rest = x.pathname + x.search + x.hash;
      return bare(x.host) === bare(here.host) ? rest : bare(x.host) + (rest === "/" ? "" : rest);
    } catch (e) { return String(u || ""); }
  }
  function day(iso) {
    var d = new Date(iso);
    return isNaN(d) ? String(iso) : d.getUTCDate() + " " + MONTHS[d.getUTCMonth()] + " " + d.getUTCFullYear();
  }
  function sec(inner, extra) { return '<section class="sec"' + (extra || "") + ">" + inner + "</section>"; }
  function head(title, meta) { return '<div class="sh"><h3>' + esc(title) + "</h3>" + (meta || "") + "</div>"; }
  function note(text) { return '<p class="note">' + esc(text) + "</p>"; }
  function btn(attr, ic, label) { return '<button type="button" class="btn sm" ' + attr + ">" + icon(ic) + esc(label) + "</button>"; }
  function ext(href, label) { return '<a class="btn sm" data-ext href="' + esc(href) + '" target="_blank" rel="noopener noreferrer">' + icon("out") + esc(label) + "</a>"; }
  function acts(list) { return '<div class="acts">' + list.join("") + "</div>"; }
  function tiles(list) {
    return '<div class="tiles">' + list.map(function (t) { return '<div class="tile' + (t[2] ? " neg" : "") + '"><small>' + esc(t[0]) + "</small><b>" + esc(t[1]) + "</b></div>"; }).join("") + "</div>";
  }
  function filters(name, current, list) {
    return '<div class="filt" role="group">' + list.map(function (f) {
      return '<button type="button" data-' + name + '="' + f[0] + '"' + (f[0] === current ? ' class="on" aria-pressed="true"' : ' aria-pressed="false"') + ">" + esc(f[1]) + (f[2] === undefined ? "" : " <span>" + esc(f[2]) + "</span>") + "</button>";
    }).join("") + "</div>";
  }
  function more(left) { return left > 0 ? '<button type="button" class="more" data-more>Show ' + left + " more</button>" : ""; }
  function issues(list) { return list.map(function (p) { return '<p class="issue">' + icon("alert") + esc(p) + "</p>"; }).join(""); }
  /* kv(key, valueHtml, { miss, dim, mono, tag: [text, kind], check }) */
  function kv(k, v, o) {
    o = o || {};
    var x = o.tag ? '<span class="tag ' + o.tag[1] + '">' + esc(o.tag[0]) + "</span>" : o.miss ? icon("alert") : o.check ? icon("check") : "";
    return '<div class="kv' + (o.miss ? " miss" : "") + '"><span class="k' + (o.mono ? " mono" : "") + '">' + esc(k) + '</span><span class="v' + (o.dim ? " dim" : "") + '">' + v + '</span><span class="x' + (o.miss ? " neg" : o.check ? " okc" : "") + '">' + x + "</span></div>";
  }
  var BLOCKS = /(^|[\s,])(noindex|none)([\s,]|$)/i;

  /* ------------------------------------------------------------ Page tab */
  V.onThisPage = function (a) {
    var h = a.headings, l = a.links, i = a.images;
    function tile(go, label, n, sub, bad) {
      return '<button type="button" class="tile" data-go="' + go + '"><small>' + label + "</small><b>" + esc(n) + "</b><em" + (bad ? ' class="neg"' : "") + ">" + esc(sub) + "</em></button>";
    }
    return sec(head("On this page", '<span class="meta">Open a tab for the list</span>') + '<div class="tiles">' +
      tile("headings", "Headings", h.list.length, h.problems.length ? plural(h.problems.length, "problem", "problems") : h.counts[0] + " H1 · " + h.counts[1] + " H2", h.problems.length) +
      tile("links", "Links", l.total, l.internal + " in · " + l.external + " out", false) +
      tile("images", "Images", i.total, i.noAlt ? i.noAlt + " missing alt" : i.total ? "All have alt" : "None", i.noAlt) + "</div>");
  };

  V.metaCard = function (m, url) {
    var rows = [];
    rows.push(m.canonical ? kv("Canonical", esc(show(m.canonical.href, url)), { tag: m.canonical.self ? ["This page", "pos"] : ["Other page", "warn"] }) : kv("Canonical", "Not set", { dim: true }));
    rows.push(m.robots ? kv("Meta robots", esc(m.robots), { miss: BLOCKS.test(m.robots) }) : kv("Meta robots", "Not set", { dim: true }));
    rows.push(m.xRobots === undefined ? kv("X-Robots-Tag", "Couldn't check", { dim: true }) : m.xRobots === null ? kv("X-Robots-Tag", "Not sent", { dim: true })
      : kv("X-Robots-Tag", esc(m.xRobots), { miss: BLOCKS.test(m.xRobots) }));
    rows.push(m.lang ? kv("Language", esc(m.lang)) : kv("Language", "Not set", { dim: true }));
    rows.push(m.viewport ? kv("Viewport", esc(m.viewport), { check: true }) : kv("Viewport", "Missing", { miss: true }));
    if (m.author) rows.push(kv("Author", esc(m.author)));
    if (m.publisher) rows.push(kv("Publisher", esc(m.publisher)));
    if (m.modified) rows.push(kv("Updated", esc(day(m.modified))));
    return sec(head("Meta and indexing", '<button type="button" class="meta linkish" data-copy="meta">Copy all</button>') + '<div class="kvs">' + rows.join("") + "</div>");
  };

  /* ------------------------------------------------------------ Headings tab */
  V.headingsTab = function (h) {
    if (!h.list.length) return sec(head("Headings") + note("No headings on this page."));
    var sum = '<div class="lv-sum">' + h.counts.map(function (n, i) { return "<div" + (n ? "" : ' class="zero"') + "><small>H" + (i + 1) + "</small><b>" + n + "</b></div>"; }).join("") + "</div>";
    var tree = h.list.map(function (x) {
      return '<div class="h l' + x.level + (x.bad ? " bad" : "") + '"><span class="lv">H' + x.level + "</span>" + (x.text ? '<span class="t">' + esc(x.text) + "</span>" : '<span class="t dim">Empty heading</span>') + "</div>";
    }).join("");
    return sec(sum + issues(h.problems) + acts([btn("data-hl=\"headings\"", "eye", "Show on page"), btn("data-copy=\"headings\"", "copy", "Copy"), btn("data-csv=\"headings\"", "download", "CSV")])) +
      sec('<div class="htree">' + tree + "</div>");
  };

  /* ------------------------------------------------------------ Links tab */
  V.linksTab = function (l, filter, all, url) {
    if (!l.total) return sec(head("Links") + note("No links on this page."));
    filter = filter === "internal" || filter === "external" ? filter : "all";
    var list = l.list.filter(function (x) { return filter === "all" || (filter === "internal") === x.internal; });
    var shown = all ? list : list.slice(0, LIST_LIMIT.links);
    var base = url || (l.list[0] && l.list[0].href) || "";
    var rows = shown.map(function (x) {
      var tags = (x.sponsored ? '<span class="tag warn">sponsored</span>' : "") + (x.ugc ? '<span class="tag warn">ugc</span>' : "") + (x.nofollow ? '<span class="tag warn">nofollow</span>' : "") +
        (x.image ? '<span class="tag">image</span>' : "") + (x.internal ? "" : icon("out"));
      return '<a class="lrow" href="' + esc(x.href) + '" target="_blank" rel="noopener noreferrer"><span class="a' + (x.text ? (x.image ? " img" : "") : " dim") + '">' + esc(x.text || "No anchor text") + '</span><span class="u">' +
        esc(show(x.href, url || base)) + '</span><span class="tg">' + tags + "</span></a>";
    }).join("");
    return sec(tiles([["Total", l.total], ["Unique URLs", l.unique], ["Nofollow", l.nofollow]]) +
      filters("filter", filter, [["all", "All", l.total], ["internal", "Internal", l.internal], ["external", "External", l.external]]) +
      acts([btn("data-hl=\"nofollow\"", "eye", "Show nofollow"), btn("data-copy=\"links\"", "copy", "Copy"), btn("data-csv=\"links\"", "download", "CSV")])) +
      sec(list.length ? '<div class="list">' + rows + "</div>" + more(list.length - shown.length) : note("No " + filter + " links."));
  };

  /* ------------------------------------------------------------ Images tab */
  V.imagesTab = function (i, filter, all) {
    if (!i.total) return sec(head("Images") + note("No images on this page."));
    filter = filter === "noalt" || filter === "nosize" ? filter : "all";
    var list = i.list.filter(function (x) { return filter === "all" || (filter === "noalt" ? x.alt === null : !x.hasSize); });
    var shown = all ? list : list.slice(0, LIST_LIMIT.images);
    var rows = shown.map(function (x) {
      var alt = x.alt === null ? '<div class="alt miss">No alt attribute</div>' : x.alt === "" ? '<div class="alt dec">Empty alt, treated as decoration</div>' : '<div class="alt">' + esc(x.alt) + "</div>";
      var size = x.natural ? x.natural.w + " × " + x.natural.h + (x.shown ? " · shown " + x.shown.w + " × " + x.shown.h : "") : "";
      var dm = size || !x.hasSize ? '<div class="dm">' + esc(size) + (x.hasSize ? "" : '<span class="tag warn">No width or height</span>') + "</div>" : "";
      var thumb = x.src ? '<img class="thumb" src="' + esc(x.src) + '" alt="" loading="lazy" referrerpolicy="no-referrer">' : '<span class="thumb"></span>';
      return '<div class="irow' + (x.alt === null ? " bad" : "") + '">' + thumb + '<div class="im"><div class="fn" title="' + esc(x.src) + '">' + esc(x.file) + "</div>" + alt + dm + "</div></div>";
    }).join("");
    return sec(tiles([["Images", i.total], ["Missing alt", i.noAlt, i.noAlt > 0], ["No size set", i.noSize]]) +
      filters("filter", filter, [["all", "All", i.total], ["noalt", "Missing alt", i.noAlt], ["nosize", "No size", i.noSize]]) +
      acts([btn("data-hl=\"images\"", "eye", "Show missing alt"), btn("data-csv=\"images\"", "download", "CSV")])) +
      sec(list.length ? '<div class="list">' + rows + "</div>" + more(list.length - shown.length) : note(filter === "noalt" ? "Every image has an alt attribute." : "Every image has a width and height."));
  };

  /* ------------------------------------------------------------ Schema tab */
  V.schemaTab = function (s, hreflang, url) {
    var n = s.blocks.length, bad = s.errors.length;
    var tests = [ext("https://search.google.com/test/rich-results?url=" + encodeURIComponent(url), "Rich Results"), ext("https://validator.schema.org/#url=" + encodeURIComponent(url), "Validator")];
    var blocks = s.blocks.map(function (b, i) {
      return '<details class="sb"' + (i ? "" : " open") + '><summary class="sbh">' + icon("chev") + "<b>" + esc(b.type) + '</b><span class="meta">' + plural(b.fields, "field", "fields") + '</span></summary><pre class="json">' + esc(b.json) + "</pre></details>";
    }).join("");
    var top = head("Structured data", n ? '<span class="meta">' + plural(n, "type", "types") + " · JSON-LD</span>" : "") +
      (bad ? issues([bad === 1 ? "1 JSON-LD block isn't valid JSON." : bad + " JSON-LD blocks aren't valid JSON."]) : "") +
      (n ? '<div class="sbs">' + blocks + "</div>" + acts(tests.concat(btn("data-copy=\"schema\"", "copy", "Copy"))) : note("No structured data on this page.") + acts(tests));
    var langs = hreflang.length ? '<div class="kvs">' + hreflang.map(function (h) { return kv(h.lang, esc(show(h.href, url)), { mono: true, tag: h.self ? ["This page", "pos"] : null }); }).join("") + "</div>"
      : note("No hreflang tags on this page.");
    return sec(top) + sec(head("Hreflang", hreflang.length ? '<span class="meta">' + plural(hreflang.length, "version", "versions") + "</span>" : "") + langs);
  };

  /* ------------------------------------------------------------ Social tab */
  V.socialTab = function (s, mode) {
    var x = mode === "x", p = s.preview;
    var img = p.image ? '<img class="im" src="' + esc(p.image) + '" alt="" referrerpolicy="no-referrer">' : '<div class="im noimg">No image set</div>';
    var card = '<div class="share' + (x ? " x" : "") + '">' + img + '<div class="bd"><small>' + esc(p.site) + "</small><b>" + esc(p.title || "No title") + "</b>" +
      (!x && p.description ? "<p>" + esc(p.description) + "</p>" : "") + "</div></div>";
    function rows(list) {
      return '<div class="kvs">' + list.map(function (r) {
        if (r.state === "miss") return kv(r.key, "Missing", { mono: true, miss: true });
        if (r.state === "none") return kv(r.key, "Not set", { mono: true, dim: true });
        if (r.state === "fallback") return kv(r.key, "Not set, uses " + esc(r.value), { mono: true, dim: true });
        return kv(r.key, esc(/(image|url)$/.test(r.key) ? show(r.value, "https://" + p.site + "/") : r.value), { mono: true });
      }).join("") + "</div>";
    }
    var set = s.og.filter(function (r) { return r.state === "ok"; }).length;
    return sec(head("Share preview", '<span class="meta">Built from the tags below</span>') + filters("preview", x ? "x" : "fb", [["fb", "Facebook, LinkedIn"], ["x", "X"]]) + card) +
      sec(head("Open Graph", '<span class="meta">' + set + " of " + s.og.length + " set</span>") + rows(s.og)) +
      sec(head("X card", '<span class="meta">Falls back to Open Graph</span>') + rows(s.twitter));
  };

  /* ------------------------------------------------------------ Tools tab */
  V.quickLinks = function (url) {
    var u;
    try { u = new URL(url); } catch (e) { return ""; }
    var e = encodeURIComponent(url);
    var list = [
      ["file", "robots.txt", u.origin + "/robots.txt", bare(u.host) + "/robots.txt"],
      ["sitemap", "Sitemap", u.origin + "/sitemap.xml", bare(u.host) + "/sitemap.xml"],
      ["gauge", "PageSpeed Insights", "https://pagespeed.web.dev/analysis?url=" + e, "pagespeed.web.dev"],
      ["braces", "Rich Results Test", "https://search.google.com/test/rich-results?url=" + e, "search.google.com"],
      ["search", "Pages Google has indexed", "https://www.google.com/search?q=" + encodeURIComponent("site:" + bare(u.host)), "site:" + bare(u.host)],
      ["clock", "Wayback Machine", "https://web.archive.org/web/*/" + e, "web.archive.org"],
    ];
    return sec(head("Quick links for this site") + '<div class="qlist">' + list.map(function (q) {
      return '<a href="' + esc(q[2]) + '" target="_blank" rel="noopener noreferrer"><span class="ri">' + icon(q[0]) + "</span><span>" + esc(q[1]) + "<small>" + esc(q[3]) + '</small></span><span class="go">' + icon("out") + "</span></a>";
    }).join("") + "</div>");
  };

  V.later = function () {
    return sec('<p class="strong">Keyword and backlink data</p><p class="note">Search volume, cost per click and backlink lists are not part of the extension today. They are being built.</p>');
  };

  if (node) module.exports = PAX;
})(typeof globalThis !== "undefined" ? globalThis : this);
