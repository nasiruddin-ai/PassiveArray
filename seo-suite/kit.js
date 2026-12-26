/* Passive Array SEO suite: shared kit.
   Loaded in the browser (window.PA) and in Node (build and tests, module.exports).
   Tool files call PA.add("category", [tool, ...]). Helpers here are pure: no DOM globals,
   no network. Page helpers under PA.P take a parsed Document. See seo-suite/README.md. */
(function (g) {
  "use strict";
  var PA = { tools: [] };

  PA.add = function (cat, list) {
    list.forEach(function (t) { t.cat = cat; PA.tools.push(t); });
  };

  /* ------------------------------------------------------------------ text */
  PA.esc = function (s) { return String(s == null ? "" : s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;"); };
  PA.lines = function (s) { return String(s || "").split(/\r?\n/).map(function (x) { return x.trim(); }).filter(Boolean); };
  PA.uniq = function (a) { var seen = {}, out = []; a.forEach(function (x) { var k = typeof x + ":" + x; if (!seen[k]) { seen[k] = 1; out.push(x); } }); return out; };
  PA.words = function (s) { return String(s || "").match(/[\p{L}\p{N}]+(?:['’\-][\p{L}\p{N}]+)*/gu) || []; };
  PA.sentences = function (s) {
    return String(s || "").replace(/\s+/g, " ").split(/(?<=[.!?…])\s+(?=[\p{Lu}\p{N}"“'(\[])/u).map(function (x) { return x.trim(); }).filter(function (x) { return /[\p{L}\p{N}]/u.test(x); });
  };
  PA.syllables = function (w) {
    w = String(w).toLowerCase().replace(/[^a-z]/g, "");
    if (!w) return 0;
    if (w.length <= 3) return 1;
    w = w.replace(/(?:[^laeiouy]es|ed|[^laeiouy]e)$/, "").replace(/^y/, "");
    var m = w.match(/[aeiouy]{1,2}/g);
    return m ? m.length : 1;
  };
  PA.STOP = {};
  "a about above after again against all am an and any are aren't as at be because been before being below between both but by can can't cannot could couldn't did didn't do does doesn't doing don't down during each few for from further had hadn't has hasn't have haven't having he he'd he'll he's her here here's hers herself him himself his how how's i i'd i'll i'm i've if in into is isn't it it's its itself let's me more most mustn't my myself no nor not of off on once only or other ought our ours ourselves out over own same shan't she she'd she'll she's should shouldn't so some such than that that's the their theirs them themselves then there there's these they they'd they'll they're they've this those through to too under until up very was wasn't we we'd we'll we're we've were weren't what what's when when's where where's which while who who's whom why why's will with won't would wouldn't you you'd you'll you're you've your yours yourself yourselves".split(" ").forEach(function (w) { PA.STOP[w] = 1; });
  PA.ngrams = function (words, n) { var out = []; for (var i = 0; i + n <= words.length; i++) out.push(words.slice(i, i + n).join(" ")); return out; };
  /* count(["a","b","a"]) -> [["a",2],["b",1]] sorted by count */
  PA.count = function (arr) {
    var m = new Map();
    arr.forEach(function (x) { m.set(x, (m.get(x) || 0) + 1); });
    return Array.from(m.entries()).sort(function (a, b) { return b[1] - a[1] || (a[0] < b[0] ? -1 : 1); });
  };
  PA.fmt = function (n, dp) {
    if (n == null || isNaN(n)) return "n/a";
    return Number(n).toLocaleString("en-US", { minimumFractionDigits: dp || 0, maximumFractionDigits: dp == null ? 0 : dp });
  };
  PA.pct = function (a, b, dp) { return b ? PA.fmt((a / b) * 100, dp == null ? 1 : dp) + "%" : "n/a"; };
  /* num("1,200.5%") -> 1200.5 ; num("", 3) -> 3 */
  PA.num = function (v, def) { var n = parseFloat(String(v == null ? "" : v).replace(/[,\s%$€£]/g, "")); return isNaN(n) ? (def == null ? 0 : def) : n; };
  PA.clamp = function (n, a, b) { return Math.max(a, Math.min(b, n)); };
  PA.bytes = function (n) { if (n == null || isNaN(n)) return "n/a"; if (n < 1024) return n + " B"; if (n < 1048576) return (n / 1024).toFixed(1) + " KB"; return (n / 1048576).toFixed(2) + " MB"; };
  PA.slugify = function (s) { return String(s || "").normalize("NFKD").replace(/[̀-ͯ]/g, "").toLowerCase().replace(/&/g, " and ").replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, ""); };
  PA.titleCase = function (s) {
    var small = /^(a|an|and|as|at|but|by|for|in|nor|of|on|or|the|to|vs|via)$/i;
    return String(s || "").toLowerCase().split(/(\s+)/).map(function (w, i, a) {
      if (/^\s+$/.test(w) || !w) return w;
      if (i !== 0 && i !== a.length - 1 && small.test(w)) return w;
      return w.charAt(0).toUpperCase() + w.slice(1);
    }).join("");
  };
  /* Approximate rendered width in px of text in Arial at the given size (Google's result font).
     Uses a canvas in the browser, a character width table elsewhere. */
  var canvasCtx = null;
  PA.pixelWidth = function (text, size) {
    text = String(text || ""); size = size || 20;
    if (canvasCtx === null) { try { canvasCtx = g.document && g.document.createElement ? g.document.createElement("canvas").getContext("2d") : false; } catch (e) { canvasCtx = false; } }
    if (canvasCtx && canvasCtx.measureText) { canvasCtx.font = size + "px Arial"; var w = canvasCtx.measureText(text).width; if (w > 0 || !text) return w; }
    var total = 0;
    for (var i = 0; i < text.length; i++) {
      var c = text.charAt(i);
      total += /[ilj.,;:'|!]/.test(c) ? 0.25 : /[ftrI\s()\[\]\-"]/.test(c) ? 0.31 : /[mwMW@%]/.test(c) ? 0.87 : /[A-Z]/.test(c) ? 0.68 : /[0-9]/.test(c) ? 0.556 : 0.53;
    }
    return total * size;
  };

  /* ------------------------------------------------------------------ CSV */
  /* csvParse(text) -> rows of string cells. Handles quotes, commas, tabs and semicolons. */
  PA.csvParse = function (text) {
    text = String(text || "").replace(/^﻿/, "");
    var first = text.split(/\r?\n/)[0] || "";
    var delim = (first.match(/\t/g) || []).length > (first.match(/,/g) || []).length ? "\t" : (first.match(/;/g) || []).length > (first.match(/,/g) || []).length ? ";" : ",";
    var rows = [], row = [], cell = "", q = false;
    for (var i = 0; i < text.length; i++) {
      var c = text[i];
      if (q) { if (c === '"') { if (text[i + 1] === '"') { cell += '"'; i++; } else q = false; } else cell += c; }
      else if (c === '"') q = true;
      else if (c === delim) { row.push(cell); cell = ""; }
      else if (c === "\n" || c === "\r") { if (c === "\r" && text[i + 1] === "\n") i++; row.push(cell); cell = ""; if (row.some(function (x) { return x !== ""; })) rows.push(row); row = []; }
      else cell += c;
    }
    row.push(cell);
    if (row.some(function (x) { return x !== ""; })) rows.push(row);
    return rows;
  };
  /* csvObjects(text) -> { head: ["Top queries", ...], rows: [{ "top queries": "...", clicks: "12" }] } with lower-cased keys */
  PA.csvObjects = function (text) {
    var rows = PA.csvParse(text);
    if (!rows.length) return { head: [], rows: [] };
    var head = rows[0].map(function (h) { return String(h).trim(); });
    return { head: head, rows: rows.slice(1).map(function (r) { var o = {}; head.forEach(function (h, i) { o[h.toLowerCase()] = r[i] == null ? "" : r[i]; }); return o; }) };
  };
  PA.csv = function (rows) {
    return rows.map(function (r) { return r.map(function (c) { c = c == null ? "" : String(typeof c === "object" ? (c.text != null ? c.text : c.href || "") : c); return /[",\n\r]/.test(c) ? '"' + c.replace(/"/g, '""') + '"' : c; }).join(","); }).join("\r\n");
  };
  /* Finds the first column whose header matches any of the given names (case-insensitive, substring). */
  PA.col = function (head, names) {
    var low = head.map(function (h) { return h.toLowerCase(); });
    for (var i = 0; i < names.length; i++) { var j = low.indexOf(names[i]); if (j > -1) return low[j]; }
    for (var k = 0; k < names.length; k++) for (var m = 0; m < low.length; m++) if (low[m].indexOf(names[k]) > -1) return low[m];
    return null;
  };

  /* ------------------------------------------------------------------ URLs */
  /* url("example.com/a") -> URL object, or null if it cannot be one */
  PA.url = function (s) {
    s = String(s || "").trim();
    if (!s) return null;
    var added = !/^[a-z][a-z0-9+.\-]*:\/\//i.test(s);
    if (added) s = "https://" + s;
    try {
      var u = new URL(s);
      /* "mailto:a@b.co" with https:// in front parses as user "mailto" at host b.co: refuse credentials we did not see typed. */
      if (added && (u.username || u.password)) return null;
      return /^https?:$/.test(u.protocol) && u.hostname.indexOf(".") > 0 ? u : null;
    } catch (e) { return null; }
  };
  PA.host = function (s) { var u = PA.url(s); return u ? u.hostname.replace(/^www\./, "").toLowerCase() : ""; };
  /* domain("https://www.a.example.co.uk/x") -> "a.example.co.uk" (hostname without www). */
  PA.domain = PA.host;
  PA.abs = function (href, base) { try { return new URL(href, base).toString(); } catch (e) { return null; } };
  /* Rough registrable domain: last two labels, or three for common second-level suffixes. */
  PA.rootDomain = function (s) {
    var h = PA.host(s) || String(s || "").toLowerCase().replace(/^www\./, "");
    var p = h.split(".");
    if (p.length <= 2) return h;
    var sld = /^(co|com|org|net|gov|ac|edu|or|ne|go)$/.test(p[p.length - 2]) && p[p.length - 1].length === 2;
    return p.slice(sld ? -3 : -2).join(".");
  };

  /* ------------------------------------------------------------------ page helpers (Document in, plain data out) */
  var P = PA.P = {};
  function txt(el) { return el ? String(el.textContent || "").replace(/\s+/g, " ").trim() : ""; }
  function all(doc, sel) { return Array.prototype.slice.call(doc.querySelectorAll(sel)); }
  P.txt = txt; P.all = all;
  P.title = function (doc) { var t = doc.querySelector("head title") || doc.querySelector("title"); return txt(t); };
  /* meta(doc, "description") or meta(doc, "og:title"): matches name= or property=, case-insensitive. null if absent. */
  P.meta = function (doc, key) {
    key = key.toLowerCase();
    var m = all(doc, "meta").filter(function (el) { return (el.getAttribute("name") || el.getAttribute("property") || el.getAttribute("http-equiv") || "").toLowerCase() === key; })[0];
    return m ? (m.getAttribute("content") || "").trim() : null;
  };
  P.canonicals = function (doc, base) { return all(doc, 'link[rel~="canonical" i]').map(function (l) { return PA.abs(l.getAttribute("href") || "", base) || l.getAttribute("href") || ""; }); };
  P.lang = function (doc) { return doc.documentElement ? (doc.documentElement.getAttribute("lang") || "").trim() : ""; };
  P.charset = function (doc) { var m = doc.querySelector("meta[charset]"); if (m) return m.getAttribute("charset"); var h = P.meta(doc, "content-type"); var x = h && h.match(/charset=([\w-]+)/i); return x ? x[1] : ""; };
  P.headings = function (doc) { return all(doc, "h1,h2,h3,h4,h5,h6").map(function (h) { return { level: +h.tagName.charAt(1), text: txt(h) }; }); };
  /* images(doc, base) -> [{ src, alt (null when the attribute is missing), width, height, loading, srcset }] */
  P.images = function (doc, base) {
    return all(doc, "img").map(function (i) {
      var src = i.getAttribute("src") || i.getAttribute("data-src") || i.getAttribute("data-lazy-src") || "";
      return { src: src ? (PA.abs(src, base) || src) : "", alt: i.hasAttribute("alt") ? i.getAttribute("alt") : null, width: i.getAttribute("width"), height: i.getAttribute("height"), loading: i.getAttribute("loading"), srcset: i.getAttribute("srcset") || "" };
    });
  };
  /* links(doc, base) -> [{ href (absolute), text, rel, internal, nofollow, sponsored, ugc, target }] for http(s) links */
  P.links = function (doc, base) {
    var b = PA.rootDomain(base), out = [];
    all(doc, "a[href]").forEach(function (a) {
      var raw = (a.getAttribute("href") || "").trim();
      if (!raw || raw.charAt(0) === "#" || /^(javascript|mailto|tel|sms|data):/i.test(raw)) return;
      var href = PA.abs(raw, base);
      if (!href || !/^https?:/i.test(href)) return;
      var rel = (a.getAttribute("rel") || "").toLowerCase();
      var img = a.querySelector("img");
      out.push({ href: href, text: txt(a) || (img ? "[image] " + (img.getAttribute("alt") || "") : ""), rel: rel, internal: PA.rootDomain(href) === b, nofollow: /\bnofollow\b/.test(rel), sponsored: /\bsponsored\b/.test(rel), ugc: /\bugc\b/.test(rel), target: a.getAttribute("target") || "" });
    });
    return out;
  };
  /* Visible text of the page: scripts, styles and templates removed. */
  P.text = function (doc) {
    var body = doc.body || doc.documentElement;
    if (!body) return "";
    var c = body.cloneNode(true);
    Array.prototype.slice.call(c.querySelectorAll("script,style,noscript,template,svg,iframe")).forEach(function (n) { n.parentNode && n.parentNode.removeChild(n); });
    return String(c.textContent || "").replace(/\s+/g, " ").trim();
  };
  /* Main content text: <main> or <article> when present, otherwise body minus nav, header, footer, aside. */
  P.mainText = function (doc) {
    var root = doc.querySelector("main") || doc.querySelector("article") || doc.body || doc.documentElement;
    if (!root) return "";
    var c = root.cloneNode(true);
    Array.prototype.slice.call(c.querySelectorAll("script,style,noscript,template,svg,iframe,nav,header,footer,aside,form")).forEach(function (n) { n.parentNode && n.parentNode.removeChild(n); });
    var t = String(c.textContent || "").replace(/\s+/g, " ").trim();
    return t.length > 80 ? t : P.text(doc);
  };
  /* jsonld(doc) -> { items: [every object with @type, @graph flattened], errors: ["message"], blocks: n } */
  P.jsonld = function (doc) {
    var items = [], errors = [], blocks = 0;
    all(doc, 'script[type="application/ld+json" i]').forEach(function (s) {
      blocks++;
      try {
        (function walk(o, top) {
          if (!o || typeof o !== "object") return;
          if (Array.isArray(o)) return o.forEach(function (x) { walk(x, top); });
          if (o["@graph"]) walk(o["@graph"], true);
          if (o["@type"] && top) items.push(o);
        })(JSON.parse(s.textContent.trim()), true);
      } catch (e) { errors.push(e.message); }
    });
    return { items: items, errors: errors, blocks: blocks };
  };
  P.types = function (item) { return [].concat(item && item["@type"] || []).map(String); };
  P.hreflang = function (doc, base) { return all(doc, 'link[rel~="alternate" i][hreflang]').map(function (l) { return { lang: (l.getAttribute("hreflang") || "").trim(), href: PA.abs(l.getAttribute("href") || "", base) || "" }; }); };
  P.scripts = function (doc, base) { return all(doc, "script[src]").map(function (s) { return { src: PA.abs(s.getAttribute("src"), base) || "", async: s.hasAttribute("async"), defer: s.hasAttribute("defer"), type: s.getAttribute("type") || "" }; }); };
  P.styles = function (doc, base) { return all(doc, 'link[rel~="stylesheet" i][href]').map(function (s) { return { href: PA.abs(s.getAttribute("href"), base) || "", media: s.getAttribute("media") || "" }; }); };
  /* robots(doc, headers) -> { meta: "noindex, follow", header: "...", noindex, nofollow, all: "combined lower-case" } */
  P.robots = function (doc, headers) {
    var metas = ["robots", "googlebot", "bingbot"].map(function (n) { return P.meta(doc, n); }).filter(Boolean).join(", ");
    var header = headers && headers["x-robots-tag"] || "";
    var both = (metas + ", " + header).toLowerCase();
    return { meta: metas, header: header, noindex: /\bnoindex\b|\bnone\b/.test(both), nofollow: /\bnofollow\b|\bnone\b/.test(both), all: both.replace(/^, |, $/g, "") };
  };

  /* ------------------------------------------------------------------ robots.txt */
  /* robotsAllowed(robotsText, "/path", "Googlebot") -> { allowed, rule, group } per RFC 9309: a group matches when a User-agent
     value (lower-cased, anything from "/" removed) equals the token; all matching groups are combined, else all "*" groups.
     Longest match wins, Allow wins ties. */
  PA.robotsAllowed = function (text, path, ua) {
    ua = String(ua || "*").toLowerCase().trim();
    var groups = [], cur = null, lastWasUa = false;
    String(text || "").split(/\r?\n/).forEach(function (line) {
      line = line.replace(/#.*$/, "").trim();
      var m = line.match(/^([a-z\-]+)\s*:\s*(.*)$/i);
      if (!m) return;
      var k = m[1].toLowerCase(), v = m[2].trim();
      if (k === "user-agent") { if (!lastWasUa) { cur = { agents: [], rules: [] }; groups.push(cur); } cur.agents.push(v.toLowerCase().replace(/\/.*$/, "").trim()); lastWasUa = true; }
      else if ((k === "allow" || k === "disallow") && cur) { cur.rules.push({ allow: k === "allow", path: v }); lastWasUa = false; }
      else lastWasUa = false;
    });
    var named = function (name) { return groups.filter(function (gp) { return gp.agents.indexOf(name) > -1; }); };
    var hits = ua !== "*" ? named(ua) : [];
    if (!hits.length) hits = named("*");
    if (!hits.length) return { allowed: true, rule: null, group: null };
    var rules = [].concat.apply([], hits.map(function (gp) { return gp.rules; }));
    var win = null, winLen = -1;
    rules.forEach(function (r) {
      if (!r.path) return;
      var re = new RegExp("^" + r.path.replace(/[.+?^${}()|[\]\\]/g, "\\$&").replace(/\*/g, ".*").replace(/\\\$$/, "$"));
      if (re.test(path) && (r.path.length > winLen || (r.path.length === winLen && r.allow))) { win = r; winLen = r.path.length; }
    });
    return { allowed: !win || win.allow, rule: win ? (win.allow ? "Allow: " : "Disallow: ") + win.path : null, group: hits[0].agents.join(", ") };
  };

  /* ------------------------------------------------------------------ XML sitemaps */
  /* sitemapUrls(xmlText) -> { urls: [{ loc, lastmod }], sitemaps: [loc], isIndex } (regex based, works on huge files) */
  PA.sitemapUrls = function (xml) {
    xml = String(xml || "");
    var dec = function (s) { return s.replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, "$1").replace(/&amp;/g, "&").replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&quot;/g, '"').replace(/&apos;/g, "'").trim(); };
    var isIndex = /<sitemapindex[\s>]/i.test(xml), out = { urls: [], sitemaps: [], isIndex: isIndex };
    var re = /<(url|sitemap)\b[^>]*>([\s\S]*?)<\/\1>/gi, m;
    while ((m = re.exec(xml))) {
      var loc = (m[2].match(/<loc\b[^>]*>([\s\S]*?)<\/loc>/i) || [])[1];
      if (!loc) continue;
      var lm = (m[2].match(/<lastmod\b[^>]*>([\s\S]*?)<\/lastmod>/i) || [])[1];
      if (m[1].toLowerCase() === "sitemap") out.sitemaps.push(dec(loc)); else out.urls.push({ loc: dec(loc), lastmod: lm ? dec(lm) : "" });
    }
    if (!out.urls.length && !out.sitemaps.length && !/<urlset|<sitemapindex/i.test(xml)) PA.lines(xml).forEach(function (l) { if (/^https?:\/\//i.test(l)) out.urls.push({ loc: l, lastmod: "" }); });
    return out;
  };

  /* ------------------------------------------------------------------ run-with-concurrency */
  /* pool(items, 4, function (item, i) { return promise; }) -> Promise<results in order>. Rejections become { error }. */
  PA.pool = function (items, n, fn) {
    var out = new Array(items.length), next = 0;
    function worker() {
      if (next >= items.length) return Promise.resolve();
      var i = next++;
      return Promise.resolve().then(function () { return fn(items[i], i); }).then(function (r) { out[i] = r; }, function (e) { out[i] = { error: e && e.message || String(e) }; }).then(worker);
    }
    var ws = [];
    for (var k = 0; k < Math.min(n, items.length); k++) ws.push(worker());
    return Promise.all(ws).then(function () { return out; });
  };

  /* ------------------------------------------------------------------ input guards (throw readable Errors) */
  /* needUrl("example.com") -> "https://example.com/" or throws "Enter a page URL..." */
  PA.needUrl = function (raw, what) {
    var u = PA.url(raw);
    if (!u) throw new Error(String(raw || "").trim() ? "That does not look like a web address. Try something like https://example.com/page/." : "Enter " + (what || "a page URL") + " first, for example https://example.com/.");
    return u.toString();
  };
  /* needDomain("https://www.example.com/x") -> "example.com" or throws */
  PA.needDomain = function (raw) {
    var h = PA.host(raw);
    if (!h) throw new Error(String(raw || "").trim() ? "That does not look like a domain. Try something like example.com." : "Enter a domain first, for example example.com.");
    return h;
  };
  /* urlList(textareaValue, 50) -> unique valid URLs, or throws when there are none or too many */
  PA.urlList = function (text, max) {
    var urls = PA.uniq(PA.lines(text).map(function (l) { var u = PA.url(l.split(/[\s,]+/)[0]); return u ? u.toString() : ""; }).filter(Boolean));
    if (!urls.length) throw new Error("Paste at least one URL, one per line.");
    if (max && urls.length > max) throw new Error("That is " + urls.length + " URLs. This tool checks up to " + max + " at a time, so split the list.");
    return urls;
  };
  /* getPage(ctx, rawUrl, opts) -> the ctx.page() result, guaranteed to have a parsed .doc. Throws if it is not HTML. */
  PA.getPage = function (ctx, raw, opts) {
    var url;
    try { url = PA.needUrl(raw); } catch (e) { return Promise.reject(e); }
    return ctx.page(url, opts).then(function (pg) {
      if (!pg.doc) throw new Error("That address returned " + (pg.type || "no content") + " with status " + pg.status + ", not an HTML page.");
      return pg;
    });
  };

  /* ------------------------------------------------------------------ ctx: what a tool's run(v, ctx) can call */
  /* env = { call(action, params, body) -> Promise<json from /api/seo/<action>>, parse(html) -> Document,
             progress(msg), ai(action, inputs) -> Promise<object|null>, lib(name) -> Promise } */
  PA.makeCtx = function (env) {
    function fail(d, fallback) { var e = new Error((d && d.error) || fallback); e.code = d && d.code || ""; e.chain = d && d.chain || []; return e; }
    var ctx = {
      /* Fetch one URL through the server. Resolves to { url (final), requested, status, chain: [{ url, status, ms, location }],
         ms, headers: { lower-case: value }, type, body, bytes, truncated, doc (Document or null) }. Rejects with a readable Error. */
      page: function (url, opts) {
        opts = opts || {};
        var p = { url: url };
        if (opts.ua) p.ua = opts.ua;
        if (opts.identity) p.identity = "1";
        if (opts.noBody) p.nobody = "1";
        if (opts.accept) p.accept = opts.accept;
        return env.call("page", p).then(function (d) {
          if (!d || !d.ok) throw fail(d, "Could not fetch that address.");
          d = Object.assign({}, d);
          var doc;
          Object.defineProperty(d, "doc", { enumerable: false, get: function () { if (doc === undefined) doc = d.body && (/html/i.test(d.type) || /<html[\s>]|<head[\s>]|<body[\s>]/i.test(d.body.slice(0, 5000))) ? env.parse(d.body) : null; return doc; } });
          return d;
        });
      },
      /* Status and redirect chain for many URLs. Resolves to [{ url, status, finalUrl, hops, chain, ms, type, robots, length, error }] in input order.
         length is the content-length header text; with opts.sizes the server counts the bytes sent when that header is missing. */
      statuses: function (urls, opts) {
        opts = opts || {};
        var groups = [];
        for (var i = 0; i < urls.length; i += 10) groups.push(urls.slice(i, i + 10));
        var done = 0;
        return PA.pool(groups, 2, function (gp) {
          return env.call("status", {}, opts.sizes ? { urls: gp, ua: opts.ua || "", sizes: true } : { urls: gp, ua: opts.ua || "" }).then(function (d) {
            done += gp.length;
            if (urls.length > 10) ctx.progress("Checked " + Math.min(done, urls.length) + " of " + urls.length + " URLs");
            if (!d || !d.ok) return gp.map(function (u) { return { url: u, error: (d && d.error) || "Check failed." }; });
            return d.results;
          });
        }).then(function (parts) {
          var out = [];
          parts.forEach(function (p, i) { if (Array.isArray(p)) out = out.concat(p); else out = out.concat(groups[i].map(function (u) { return { url: u, error: (p && p.error) || "Check failed." }; })); });
          return out;
        });
      },
      /* A free upstream API by name (see UP in lib/api-seo.js). Resolves to its object. A missing server key
         resolves to { ok: false, code: "no_key", error } so the tool can explain it; other failures reject. */
      up: function (svc, params, body) {
        var p = { svc: svc };
        Object.keys(params || {}).forEach(function (k) { if (params[k] != null && params[k] !== "") p[k] = params[k]; });
        return env.call("up", p, body).then(function (d) {
          if (d && d.ok) return d;
          if (d && (d.code === "no_key" || d.code === "premium")) return d;
          throw fail(d, "The data source did not answer.");
        });
      },
      /* DNS over HTTPS: dns("example.com", "MX", "google") -> { status, answers: [{ name, type, ttl, data }] } */
      dns: function (name, type, resolver) { return ctx.up("doh", { name: name, type: type || "A", resolver: resolver || "" }); },
      tls: function (host) { return env.call("tls", { host: host }).then(function (d) { if (!d || !d.ok) throw fail(d, "Could not read the certificate."); return d; }); },
      ip: function () { return env.call("ip", {}).then(function (d) { if (!d || !d.ok) throw fail(d, "Could not read your address."); return d; }); },
      /* Optional AI upgrade for generators. Resolves to the model's JSON result, or null when no key is set or it fails. */
      ai: function (action, inputs) { return env.ai ? env.ai(action, inputs).then(function (r) { return r || null; }, function () { return null; }) : Promise.resolve(null); },
      progress: function (msg) { if (env.progress) env.progress(msg); },
      lib: function (name) { return env.lib ? env.lib(name) : Promise.reject(new Error("Not available here.")); },
      parse: function (html) { return env.parse(html); },
    };
    return ctx;
  };

  /* blobOf(canvas, mime, quality) -> Promise<Blob>. Rejects when the browser cannot encode, or encodes a different type than asked. */
  PA.blobOf = function (canvas, mime, q) {
    return new Promise(function (res, rej) {
      canvas.toBlob(function (b) {
        if (!b) return rej(new Error("The browser could not encode that image."));
        if (b.type && b.type !== mime) return rej(new Error("This browser cannot create " + ({ "image/webp": "WebP", "image/jpeg": "JPG", "image/png": "PNG" }[mime] || mime) + " files. Chrome, Edge and Firefox can."));
        res(b);
      }, mime, q);
    });
  };

  if (typeof module === "object" && module.exports) module.exports = PA;
  g.PA = PA;
})(typeof globalThis !== "undefined" ? globalThis : this);
