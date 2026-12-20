/* Passive Array SEO: the full page audit behind the Headings, Links, Images, Schema and Social tabs
   and the Page tab's meta list. Pure: takes the parsed page (and what readPage saw live), returns data.
   Runs in the side panel (window.PAX) and in Node tests (module.exports). */
(function (g) {
  "use strict";
  var node = typeof module === "object" && module.exports;
  var PA = node ? require("../seo-suite/kit.js") : g.PA;
  var PAX = g.PAX = g.PAX || {};
  var P = PA.P;

  function abs(href, base) { return href ? PA.abs(href, base) || href : null; }
  function nul(v) { return v === null || v === undefined || v === "" ? null : v; }
  function noHash(u) { return String(u).split("#")[0]; }
  function host(u) { try { return new URL(u).host.replace(/^www\./, ""); } catch (e) { return ""; } }
  function samePage(a, b) {
    try {
      var x = new URL(a), y = new URL(b);
      var path = function (u) { return u.pathname.replace(/\/+$/, "") || "/"; };
      return x.host.replace(/^www\./, "") === y.host.replace(/^www\./, "") && path(x) === path(y) && x.search === y.search;
    } catch (e) { return false; }
  }
  function name(v) { return v && typeof v === "object" ? nul(v.name) : nul(v); }
  function fileOf(src) {
    if (/^data:/i.test(src)) return "Inline image";
    try { var seg = new URL(src).pathname.split("/").filter(Boolean).pop(); return seg ? decodeURIComponent(seg) : src; } catch (e) { return src; }
  }
  function lv(n) { return "H" + n; }

  /* ------------------------------------------------------------ headings */
  function headings(doc) {
    var list = P.headings(doc).map(function (h) { return { level: h.level, text: h.text, bad: false }; });
    var counts = [0, 0, 0, 0, 0, 0], skips = [], empty = 0, problems = [];
    list.forEach(function (h, i) {
      counts[h.level - 1]++;
      var prev = i ? list[i - 1].level : null;
      if (prev !== null && h.level > prev + 1) { h.bad = true; skips.push([prev, h.level]); }
      if (!h.text) { h.bad = true; empty++; }
    });
    if (!counts[0]) problems.push("There is no H1.");
    if (counts[0] > 1) {
      problems.push("There are " + counts[0] + " H1s. A page should have one.");
      list.forEach(function (h) { if (h.level === 1) h.bad = true; });
    }
    if (skips.length === 1) {
      var missed = [];
      for (var n = skips[0][0] + 1; n < skips[0][1]; n++) missed.push(lv(n));
      problems.push("An " + lv(skips[0][1]) + " comes straight after an " + lv(skips[0][0]) + ", skipping " + missed.join(" and ") + ".");
    } else if (skips.length > 1) {
      problems.push(skips.length + " headings skip a level. The first: " + lv(skips[0][0]) + " to " + lv(skips[0][1]) + ".");
    }
    if (empty) problems.push(empty === 1 ? "1 heading is empty." : empty + " headings are empty.");
    return { list: list, counts: counts, problems: problems };
  }

  /* ------------------------------------------------------------ links */
  function links(doc, url) {
    var list = P.links(doc, url).map(function (l) {
      var image = l.text.indexOf("[image]") === 0;
      var alt = image ? l.text.slice(7).trim() : "";
      return { text: image ? (alt ? "Image: " + alt : "Image") : l.text, href: l.href, internal: l.internal, nofollow: l.nofollow, sponsored: l.sponsored, ugc: l.ugc, rel: l.rel, image: image };
    });
    var seen = {};
    list.forEach(function (l) { seen[noHash(l.href)] = 1; });
    var internal = list.filter(function (l) { return l.internal; }).length;
    return { list: list, total: list.length, unique: Object.keys(seen).length, internal: internal, external: list.length - internal,
      nofollow: list.filter(function (l) { return l.nofollow || l.sponsored || l.ugc; }).length };
  }

  /* ------------------------------------------------------------ images */
  function images(doc, url, live) {
    var els = P.all(doc, "img").filter(function (i) { return !i.closest("noscript"); }); // parsed with scripting off: noscript copies are not on the page
    var seen = live && Array.isArray(live.imgs) && live.imgs.length === els.length ? live.imgs : null;
    var list = els.map(function (i, n) {
      var raw = i.getAttribute("src") || i.getAttribute("data-src") || i.getAttribute("data-lazy-src") || "";
      var src = raw ? abs(raw, url) : "";
      var s = seen && seen[n] && (!seen[n].src || seen[n].src === src) ? seen[n] : null;
      return { src: src, file: src ? fileOf(src) : "No src", alt: i.hasAttribute("alt") ? i.getAttribute("alt") : null,
        width: i.getAttribute("width"), height: i.getAttribute("height"), hasSize: i.hasAttribute("width") && i.hasAttribute("height"),
        natural: s && s.nw > 0 && s.nh > 0 ? { w: s.nw, h: s.nh } : null, shown: s && s.w > 0 && s.h > 0 ? { w: s.w, h: s.h } : null };
    });
    return { list: list, total: list.length, noAlt: list.filter(function (x) { return x.alt === null; }).length, noSize: list.filter(function (x) { return !x.hasSize; }).length };
  }

  /* ------------------------------------------------------------ schema */
  function schema(ld) {
    return {
      blocks: ld.items.map(function (item) {
        return { type: P.types(item).join(", ") || "Thing", fields: Object.keys(item).filter(function (k) { return k.charAt(0) !== "@"; }).length, json: JSON.stringify(item, null, 2) };
      }),
      errors: ld.errors,
    };
  }

  /* ------------------------------------------------------------ social */
  var OG = [["og:title", true], ["og:description", true], ["og:image", true], ["og:url", false], ["og:type", false], ["og:site_name", false]];
  var TW = [["twitter:card", null], ["twitter:title", "og:title"], ["twitter:description", "og:description"], ["twitter:image", "og:image"], ["twitter:site", null]];
  function social(doc, url) {
    function val(k) { var v = nul(P.meta(doc, k)); return v && /(image|url)$/.test(k) ? abs(v, url) : v; }
    var og = OG.map(function (o) { var v = val(o[0]); return { key: o[0], value: v, state: v ? "ok" : o[1] ? "miss" : "none" }; });
    var twitter = TW.map(function (t) {
      var v = val(t[0]);
      if (v) return { key: t[0], value: v, state: "ok" };
      return t[1] && val(t[1]) ? { key: t[0], value: t[1], state: "fallback" } : { key: t[0], value: null, state: "none" };
    });
    return { og: og, twitter: twitter,
      preview: { site: host(url), title: val("og:title") || P.title(doc), description: val("og:description") || nul(P.meta(doc, "description")) || "", image: val("og:image") } };
  }

  /* ------------------------------------------------------------ meta */
  function meta(doc, url, ld, live) {
    var c = P.canonicals(doc, url)[0];
    var withPub = ld.items.filter(function (i) { return i.publisher; })[0];
    var withAuthor = ld.items.filter(function (i) { return i.author; })[0];
    var withDate = ld.items.filter(function (i) { return i.dateModified; })[0];
    return {
      canonical: c ? { href: c, self: samePage(c, url) } : null,
      robots: nul(P.meta(doc, "robots")),
      xRobots: live && "xRobots" in live ? live.xRobots : undefined,
      lang: P.lang(doc),
      viewport: nul(P.meta(doc, "viewport")),
      author: nul(P.meta(doc, "author")) || (withAuthor ? name([].concat(withAuthor.author)[0]) : null),
      publisher: withPub ? name(withPub.publisher) : nul(P.meta(doc, "og:site_name")),
      modified: nul(P.meta(doc, "article:modified_time")) || (withDate ? nul(withDate.dateModified) : null),
    };
  }

  /* audit(doc, url, live?) -> { meta, headings, links, images, schema, hreflang, social }.
     live is what readPage saw in the tab: { imgs, xRobots }. Without it, sizes and X-Robots-Tag stay unknown. */
  PAX.audit = function (doc, url, live) {
    var ld = P.jsonld(doc);
    return {
      meta: meta(doc, url, ld, live),
      headings: headings(doc),
      links: links(doc, url),
      images: images(doc, url, live),
      schema: schema(ld),
      hreflang: P.hreflang(doc, url).map(function (h) { return { lang: h.lang, href: h.href, self: samePage(h.href, url) }; }),
      social: social(doc, url),
    };
  };

  /* csv(rows): like PA.csv, but a cell that a spreadsheet would run as a formula (= + - @) is kept as text. */
  PAX.csv = function (rows) {
    return PA.csv(rows.map(function (r) { return r.map(function (c) { c = c == null ? "" : String(c); return /^[=+\-@\t\r]/.test(c) ? "'" + c : c; }); }));
  };

  /* exports(audit) -> the text behind the Copy and CSV buttons. */
  PAX.exports = function (a) {
    var uniq = [];
    a.links.list.forEach(function (l) { if (uniq.indexOf(l.href) < 0) uniq.push(l.href); });
    return {
      headingsCsv: PAX.csv([["Level", "Text"]].concat(a.headings.list.map(function (h) { return [lv(h.level), h.text]; }))),
      headingsText: a.headings.list.map(function (h) { return new Array(h.level).join("  ") + lv(h.level) + " " + h.text; }).join("\n"),
      linksCsv: PAX.csv([["Anchor text", "URL", "Type", "Rel"]].concat(a.links.list.map(function (l) { return [l.text, l.href, l.internal ? "Internal" : "External", l.rel]; }))),
      linksText: uniq.join("\n"),
      imagesCsv: PAX.csv([["File", "URL", "Alt text", "Width", "Height"]].concat(a.images.list.map(function (i) {
        return [i.file, i.src, i.alt, i.natural ? i.natural.w : i.width, i.natural ? i.natural.h : i.height];
      }))),
      schemaText: a.schema.blocks.map(function (b) { return b.json; }).join("\n\n"),
    };
  };

  /* readPage: injected into the tab with chrome.scripting.executeScript, so it must be self-contained.
     Returns the page HTML, what each image really is and is shown at, and the X-Robots-Tag header
     (one HEAD request to the same page; null when it is not sent, undefined when it could not be read). */
  PAX.readPage = function () {
    var imgs = Array.prototype.slice.call(document.querySelectorAll("img")).map(function (i) {
      var r = i.getBoundingClientRect();
      return { src: i.getAttribute("src") ? i.src : "", nw: i.naturalWidth || 0, nh: i.naturalHeight || 0, w: Math.round(r.width), h: Math.round(r.height) };
    });
    var html = document.documentElement.outerHTML;
    var done = function (x) { return { html: html, imgs: imgs, xRobots: x }; };
    if (typeof fetch !== "function" || !/^https?:/.test(location.href)) return done(undefined);
    var ctl = typeof AbortController === "function" ? new AbortController() : null;
    var timer = setTimeout(function () { if (ctl) ctl.abort(); }, 3000);
    return fetch(location.href, { method: "HEAD", credentials: "include", cache: "force-cache", signal: ctl ? ctl.signal : undefined })
      .then(function (r) { clearTimeout(timer); return done(r.headers.get("x-robots-tag")); }, function () { clearTimeout(timer); return done(undefined); });
  };

  if (node) module.exports = PAX;
})(typeof globalThis !== "undefined" ? globalThis : this);
