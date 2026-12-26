/* SEO suite: technical SEO and crawling tools. Contract in seo-suite/README.md. */
(function (PA) {
  "use strict";
  var P = PA.P, fmt = PA.fmt;
  var TEST_URL = "https://passivearray.com/";
  var UA_OPTIONS = [["", "Default checker"], ["googlebot", "Googlebot desktop"], ["googlebot-mobile", "Googlebot smartphone"], ["bingbot", "Bingbot"], ["chrome", "Chrome desktop"], ["mobile", "Chrome mobile"]];
  var CODES = { 200: "OK", 201: "Created", 204: "No content", 206: "Partial content", 301: "Moved permanently", 302: "Found (temporary)", 303: "See other", 304: "Not modified", 307: "Temporary redirect", 308: "Permanent redirect", 400: "Bad request", 401: "Unauthorized", 403: "Forbidden", 404: "Not found", 405: "Method not allowed", 406: "Not acceptable", 410: "Gone", 418: "I'm a teapot", 429: "Too many requests", 451: "Unavailable for legal reasons", 500: "Internal server error", 501: "Not implemented", 502: "Bad gateway", 503: "Service unavailable", 504: "Gateway timeout" };

  function short(s, n) { s = String(s || ""); n = n || 80; return s.length > n ? s.slice(0, n - 3) + "..." : s; }
  function meaning(s) { return CODES[s] || (s >= 500 ? "Server error" : s >= 400 ? "Client error" : s >= 300 ? "Redirect" : s >= 200 ? "Success" : "Unknown"); }
  function badge(s) { return { badge: s >= 200 && s < 300 ? "ok" : s >= 300 && s < 400 ? "warn" : "bad", text: String(s) }; }
  function link(u, n) { return { href: u, text: short(String(u).replace(/^https?:\/\//, ""), n || 70) }; }
  function sameUrl(a, b) { try { var x = new URL(a), y = new URL(b); return x.protocol === y.protocol && x.host === y.host && x.pathname === y.pathname && x.search === y.search; } catch (e) { return false; } }
  function looseSame(a, b) { try { var x = new URL(a), y = new URL(b); return x.host.replace(/^www\./, "") === y.host.replace(/^www\./, "") && x.pathname.replace(/\/$/, "") === y.pathname.replace(/\/$/, "") && x.search === y.search; } catch (e) { return false; } }
  function origin(u) { return new URL(u).origin; }
  function plural(n, one, many) { return n + " " + (n === 1 ? one : many || one + "s"); }
  function firstStatus(r) { return r.chain && r.chain.length ? r.chain[0].status : r.status; }

  var COMMON_SITEMAPS = ["/sitemap.xml", "/sitemap_index.xml", "/sitemap-index.xml", "/wp-sitemap.xml", "/sitemap.xml.gz", "/sitemaps.xml", "/sitemap/sitemap.xml", "/sitemap/", "/sitemap.txt", "/news-sitemap.xml", "/post-sitemap.xml", "/page-sitemap.xml", "/product-sitemap.xml", "/sitemap1.xml"];
  /* Loads a sitemap (or the children of an index) -> { urls: [{ loc, lastmod, source }], files: [url], notes: [check rows] } */
  function loadSitemap(ctx, raw, maxChildren) {
    var start;
    try { start = PA.needUrl(raw, "a sitemap URL"); } catch (e) { return Promise.reject(e); }
    if (new URL(start).pathname === "/") start = start + "sitemap.xml";
    var out = { urls: [], files: [], notes: [] }, opt = { accept: "application/xml,text/xml,text/plain,*/*" };
    function take(pg, src) {
      var s = PA.sitemapUrls(pg.body);
      out.files.push(src);
      s.urls.forEach(function (u) { out.urls.push({ loc: u.loc, lastmod: u.lastmod, source: src }); });
      if (pg.truncated) out.notes.push(["warn", src + " is larger than 1.5 MB, so only the first part of it was read."]);
      return s;
    }
    return ctx.page(start, opt).then(function (pg) {
      if (pg.status !== 200) throw new Error("The sitemap at " + pg.url + " answered " + pg.status + ". Check the address, or use the sitemap finder.");
      if (/\.gz$/i.test(pg.url) || !pg.body) throw new Error("That sitemap is compressed or not text, so it cannot be read here. Enter the uncompressed .xml address.");
      var s = take(pg, pg.url);
      if (!s.isIndex && !s.urls.length) throw new Error("No sitemap entries were found at " + pg.url + ". It does not look like an XML sitemap.");
      if (!s.isIndex) return out;
      var kids = s.sitemaps.slice(0, maxChildren);
      if (s.sitemaps.length > kids.length) out.notes.push(["warn", "The index lists " + s.sitemaps.length + " sitemaps. The first " + kids.length + " were read."]);
      else out.notes.push(["info", "Sitemap index with " + plural(kids.length, "child sitemap") + "."]);
      var done = 0;
      return PA.pool(kids, 4, function (k) { return ctx.page(k, opt).then(function (p2) { ctx.progress("Read " + (++done) + " of " + kids.length + " sitemaps"); if (p2.status !== 200 || !p2.body) throw new Error("status " + p2.status); take(p2, k); return {}; }); }).then(function (rs) {
        rs.forEach(function (r, i) { if (r && r.error) out.notes.push(["fail", "Could not read " + kids[i] + " (" + r.error + ")."]); });
        return out;
      });
    });
  }
  /* Plain text view of a DOM subtree in source order. */
  function textRender(root, base, showHref) {
    var BLOCK = /^(P|DIV|SECTION|ARTICLE|HEADER|FOOTER|NAV|ASIDE|MAIN|UL|OL|LI|TABLE|TR|H[1-6]|BLOCKQUOTE|PRE|FORM|FIGURE|FIGCAPTION|DL|DT|DD|DETAILS|SUMMARY|ADDRESS|HR|BR|BUTTON|LABEL|OPTION)$/, SKIP = /^(SCRIPT|STYLE|TEMPLATE|SVG|IFRAME|NOSCRIPT|HEAD|CANVAS|VIDEO|AUDIO|OBJECT)$/;
    var buf = "";
    function walk(n) {
      if (n.nodeType === 3) { buf += String(n.nodeValue || "").replace(/\s+/g, " "); return; }
      if (n.nodeType !== 1) return;
      var tag = String(n.tagName || "").toUpperCase();
      if (SKIP.test(tag)) return;
      if (tag === "IMG") { buf += " [image: " + (n.getAttribute("alt") || "no alt text") + "] "; return; }
      var block = BLOCK.test(tag);
      if (block) buf += "\n";
      if (/^H[1-6]$/.test(tag)) buf += "\n" + new Array(+tag.charAt(1) + 1).join("#") + " ";
      if (tag === "LI") buf += "- ";
      for (var c = n.firstChild; c; c = c.nextSibling) walk(c);
      if (tag === "A" && showHref && n.getAttribute("href")) { var h = PA.abs(n.getAttribute("href"), base); if (h && /^https?:/.test(h)) buf += " <" + h + ">"; }
      if (tag === "A") buf += " ";
      if (tag === "TD" || tag === "TH") buf += " | ";
      if (block) buf += "\n";
    }
    if (root) walk(root);
    return buf.split("\n").map(function (l) { return l.replace(/\s+/g, " ").trim(); }).filter(function (l) { return l && l !== "-" && l !== "|" && l !== "#"; }).join("\n").replace(/\n(#+ )/g, "\n\n$1");
  }

  /* First n static assets a page loads: [{ url, kind }] */
  function assetsOf(doc, base, n) {
    var out = [], seen = {};
    var push = function (u, kind) { if (u && /^https?:/.test(u) && !seen[u]) { seen[u] = 1; out.push({ url: u, kind: kind }); } };
    P.styles(doc, base).forEach(function (s) { push(s.href, "CSS"); });
    P.scripts(doc, base).forEach(function (s) { push(s.src, "JavaScript"); });
    P.images(doc, base).forEach(function (i) { push(i.src, "Image"); });
    var per = { CSS: 0, JavaScript: 0, Image: 0 }, cap = Math.ceil(n / 3) + 1;
    return out.filter(function (a) { return ++per[a.kind] <= cap; }).slice(0, n);
  }
  function dur(sec) {
    sec = Number(sec);
    if (!(sec > 0)) return "0 seconds";
    if (sec >= 31536000) return (Math.round((sec / 31536000) * 10) / 10) + (sec < 31536000 * 1.05 ? " year" : " years");
    if (sec >= 86400) return plural(Math.round(sec / 86400), "day");
    if (sec >= 3600) return plural(Math.round(sec / 3600), "hour");
    if (sec >= 60) return plural(Math.round(sec / 60), "minute");
    return plural(sec, "second");
  }
  function cacheDirs(h) { var o = {}; String(h || "").split(",").forEach(function (p) { var m = p.trim().match(/^([\w-]+)(?:\s*=\s*"?([^"]*)"?)?$/); if (m) o[m[1].toLowerCase()] = m[2] == null ? true : m[2]; }); return o; }

  var LANGS = " aa ab ae af ak am an ar as av ay az ba be bg bh bi bm bn bo br bs ca ce ch co cr cs cu cv cy da de dv dz ee el en eo es et eu fa ff fi fj fo fr fy ga gd gl gn gu gv ha he hi ho hr ht hu hy hz ia id ie ig ii ik io is it iu ja jv ka kg ki kj kk kl km kn ko kr ks ku kv kw ky la lb lg li ln lo lt lu lv mg mh mi mk ml mn mr ms mt my na nb nd ne ng nl nn no nr nv ny oc oj om or os pa pi pl ps pt qu rm rn ro ru rw sa sc sd se sg si sk sl sm sn so sq sr ss st su sv sw ta te tg th ti tk tl tn to tr ts tt tw ty ug uk ur uz ve vi vo wa wo xh yi yo za zh zu ";
  var REGIONS = " ad ae af ag ai al am ao aq ar as at au aw ax az ba bb bd be bf bg bh bi bj bl bm bn bo bq br bs bt bv bw by bz ca cc cd cf cg ch ci ck cl cm cn co cr cu cv cw cx cy cz de dj dk dm do dz ec ee eg eh er es et fi fj fk fm fo fr ga gb gd ge gf gg gh gi gl gm gn gp gq gr gs gt gu gw gy hk hm hn hr ht hu id ie il im in io iq ir is it je jm jo jp ke kg kh ki km kn kp kr kw ky kz la lb lc li lk lr ls lt lu lv ly ma mc md me mf mg mh mk ml mm mn mo mp mq mr ms mt mu mv mw mx my mz na nc ne nf ng ni nl no np nr nu nz om pa pe pf pg ph pk pl pm pn pr ps pt pw py qa re ro rs ru rw sa sb sc sd se sg sh si sj sk sl sm sn so sr ss st sv sx sy sz tc td tf tg th tj tk tl tm tn to tr tt tv tw tz ua ug um us uy uz va vc ve vg vi vn vu wf ws ye yt za zm zw ";
  /* hreflangCode("en-GB") -> "" when valid, otherwise the problem */
  function hreflangCode(code) {
    var c = String(code || "").trim();
    if (!c) return "Empty value.";
    if (c.toLowerCase() === "x-default") return "";
    if (c.indexOf("_") > -1) return "Uses an underscore. Write " + c.replace(/_/g, "-") + " with a hyphen.";
    var p = c.toLowerCase().split("-"), lang = p[0];
    if (lang.length === 3) return "Three letter language codes are not accepted. Use the two letter ISO 639-1 code.";
    if (LANGS.indexOf(" " + lang + " ") < 0) return REGIONS.indexOf(" " + lang + " ") > -1 ? "\"" + lang + "\" is a country code, not a language. The language comes first, for example en-" + lang + "." : "\"" + lang + "\" is not an ISO 639-1 language code.";
    for (var i = 1; i < p.length; i++) {
      if (p[i].length === 4 && /^[a-z]+$/.test(p[i])) continue;
      if (p[i] === "uk") return "\"uk\" is not a country code. The code for the United Kingdom is GB.";
      if (/^\d{3}$/.test(p[i])) return "Numeric region codes such as " + p[i] + " are not supported by Google. Use a two letter country code or the language alone.";
      if (p[i].length !== 2 || REGIONS.indexOf(" " + p[i] + " ") < 0) return "\"" + p[i] + "\" is not an ISO 3166-1 country code.";
    }
    return p.length > 3 ? "Too many parts." : "";
  }
  var BOTS = [["Googlebot", /googlebot|google-inspectiontool|googleother|adsbot-google|mediapartners-google|storebot-google|google-extended/i, "Search"], ["Bingbot", /bingbot|bingpreview|msnbot/i, "Search"], ["GPTBot", /gptbot/i, "AI"], ["OAI-SearchBot", /oai-searchbot/i, "AI"], ["ChatGPT-User", /chatgpt-user/i, "AI"], ["ClaudeBot", /claudebot|claude-web|anthropic-ai/i, "AI"], ["Claude-User", /claude-user|claude-searchbot/i, "AI"], ["PerplexityBot", /perplexitybot/i, "AI"], ["Perplexity-User", /perplexity-user/i, "AI"], ["Applebot", /applebot/i, "Search"], ["YandexBot", /yandex/i, "Search"], ["Baiduspider", /baiduspider/i, "Search"], ["DuckDuckBot", /duckduckbot|duckassistbot/i, "Search"], ["Amazonbot", /amazonbot/i, "AI"], ["Bytespider", /bytespider/i, "AI"], ["Meta crawlers", /meta-externalagent|facebookexternalhit|facebookbot|meta-externalfetcher/i, "Other"], ["CCBot", /ccbot/i, "AI"], ["AhrefsBot", /ahrefs/i, "SEO tool"], ["SemrushBot", /semrush/i, "SEO tool"], ["MJ12bot", /mj12bot/i, "SEO tool"], ["DotBot", /dotbot/i, "SEO tool"], ["Other bots", /bot\b|bot\/|crawl|spider|slurp|fetch|monitor|python-requests|curl\/|wget|go-http-client|scrapy|headless|axios|okhttp|java\//i, "Other"]];
  var MONTHS = { jan: "01", feb: "02", mar: "03", apr: "04", may: "05", jun: "06", jul: "07", aug: "08", sep: "09", oct: "10", nov: "11", dec: "12" };
  /* One line of common or combined log format -> { ip, day, time, method, path, status, bytes, ua, bot, group } or null */
  function parseLogLine(line) {
    var m = line.match(/^(\S+) \S+ \S+ \[([^\]]+)\] "([A-Z]+) (\S+)[^"]*" (\d{3}) (\S+)(?: "((?:[^"\\]|\\.)*)" "((?:[^"\\]|\\.)*)")?/);
    if (!m) return null;
    var t = m[2].match(/^(\d{1,2})\/(\w{3})\/(\d{4}):(\d{2}:\d{2}:\d{2})/), ua = m[8] || "", bot = "", group = "";
    for (var i = 0; i < BOTS.length; i++) if (BOTS[i][1].test(ua)) { bot = BOTS[i][0]; group = BOTS[i][2]; break; }
    return { ip: m[1], day: t && MONTHS[t[2].toLowerCase()] ? t[3] + "-" + MONTHS[t[2].toLowerCase()] + "-" + ("0" + t[1]).slice(-2) : "", time: t ? t[4] : "", method: m[3], path: m[4], status: +m[5], bytes: m[6] === "-" ? 0 : +m[6] || 0, ua: ua, bot: bot, group: group };
  }
  function randomKey() {
    var s = "", c = typeof crypto !== "undefined" && crypto.getRandomValues ? crypto.getRandomValues(new Uint8Array(16)) : null;
    for (var i = 0; i < 16; i++) s += ("0" + (c ? c[i] : Math.floor(Math.random() * 256)).toString(16)).slice(-2);
    return s;
  }
  var LOG_SAMPLE = [
    '66.249.66.1 - - [07/Dec/2026:06:25:14 +0000] "GET / HTTP/1.1" 200 15230 "-" "Mozilla/5.0 (compatible; Googlebot/2.1; +http://www.google.com/bot.html)"',
    '66.249.66.1 - - [07/Dec/2026:06:25:19 +0000] "GET /pricing/ HTTP/1.1" 200 8120 "-" "Mozilla/5.0 (Linux; Android 6.0.1; Nexus 5X Build/MMB29P) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Mobile Safari/537.36 (compatible; Googlebot/2.1; +http://www.google.com/bot.html)"',
    '66.249.66.3 - - [07/Dec/2026:07:02:41 +0000] "GET /old-page HTTP/1.1" 301 0 "-" "Mozilla/5.0 (compatible; Googlebot/2.1; +http://www.google.com/bot.html)"',
    '66.249.66.3 - - [07/Dec/2026:07:02:42 +0000] "GET /blog/missing-post/ HTTP/1.1" 404 512 "-" "Mozilla/5.0 (compatible; Googlebot/2.1; +http://www.google.com/bot.html)"',
    '40.77.167.20 - - [07/Dec/2026:08:11:03 +0000] "GET /robots.txt HTTP/1.1" 200 310 "-" "Mozilla/5.0 (compatible; bingbot/2.0; +http://www.bing.com/bingbot.htm)"',
    '40.77.167.20 - - [07/Dec/2026:08:11:05 +0000] "GET /blog/ HTTP/1.1" 200 22110 "-" "Mozilla/5.0 (compatible; bingbot/2.0; +http://www.bing.com/bingbot.htm)"',
    '20.171.207.5 - - [07/Dec/2026:09:40:12 +0000] "GET /blog/seo-guide/ HTTP/1.1" 200 30455 "-" "Mozilla/5.0 AppleWebKit/537.36 (KHTML, like Gecko); compatible; GPTBot/1.2; +https://openai.com/gptbot"',
    '160.79.104.9 - - [07/Dec/2026:10:05:55 +0000] "GET /blog/seo-guide/ HTTP/1.1" 200 30455 "-" "Mozilla/5.0 AppleWebKit/537.36 (KHTML, like Gecko); compatible; ClaudeBot/1.0; +claudebot@anthropic.com"',
    '203.0.113.44 - - [07/Dec/2026:10:17:30 +0000] "GET /pricing/ HTTP/1.1" 200 8120 "https://www.google.com/" "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36"',
    '66.249.66.1 - - [08/Dec/2026:05:01:09 +0000] "GET / HTTP/1.1" 200 15230 "-" "Mozilla/5.0 (compatible; Googlebot/2.1; +http://www.google.com/bot.html)"',
    '66.249.66.1 - - [08/Dec/2026:05:01:15 +0000] "GET /blog/seo-guide/ HTTP/1.1" 200 30455 "-" "Mozilla/5.0 (compatible; Googlebot/2.1; +http://www.google.com/bot.html)"',
    '66.249.66.2 - - [08/Dec/2026:05:03:44 +0000] "GET /search?q=shoes&page=7 HTTP/1.1" 200 4100 "-" "Mozilla/5.0 (compatible; Googlebot/2.1; +http://www.google.com/bot.html)"',
    '66.249.66.2 - - [08/Dec/2026:05:03:49 +0000] "GET /api/data HTTP/1.1" 500 120 "-" "Mozilla/5.0 (compatible; Googlebot/2.1; +http://www.google.com/bot.html)"',
    '52.167.144.8 - - [08/Dec/2026:06:30:00 +0000] "GET /blog/seo-guide/ HTTP/1.1" 200 30455 "-" "Mozilla/5.0 AppleWebKit/537.36 (KHTML, like Gecko); compatible; PerplexityBot/1.0; +https://perplexity.ai/perplexitybot"',
    '54.36.148.1 - - [08/Dec/2026:07:12:21 +0000] "GET /pricing/ HTTP/1.1" 200 8120 "-" "Mozilla/5.0 (compatible; AhrefsBot/7.0; +http://ahrefs.com/robot/)"',
    '198.51.100.7 - - [08/Dec/2026:07:45:02 +0000] "GET /blog/ HTTP/1.1" 200 22110 "-" "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.1 Safari/605.1.15"',
  ].join("\n");

  /* Search Console uses RE2. re2Check(pattern) -> { issues: [check rows], js: RegExp or null, error } */
  function re2Check(src) {
    var issues = [], p = String(src || "");
    if (/\(\?=|\(\?!/.test(p)) issues.push(["fail", "Lookaheads, written (?= ) or (?! ), are not supported by RE2.", "To exclude something, use the \"Doesn't match regex\" filter option in Search Console with a plain pattern."]);
    if (/\(\?<=|\(\?<!/.test(p)) issues.push(["fail", "Lookbehinds, written (?<= ) or (?<! ), are not supported by RE2."]);
    if (/(^|[^\\])(\\\\)*\\[1-9]/.test(p) || /\\k</.test(p)) issues.push(["fail", "Backreferences such as \\1 are not supported by RE2."]);
    if (/\(\?>/.test(p)) issues.push(["fail", "Atomic groups, written (?> ), are not supported by RE2."]);
    if (/(^|[^\\])(\\\\)*[*+?}]\+/.test(p)) issues.push(["fail", "Possessive quantifiers such as *+ and ++ are not supported by RE2."]);
    if (p.length > 4096) issues.push(["fail", "The pattern is " + fmt(p.length) + " characters. Search Console accepts up to 4,096."]);
    var flags = "", body = p, m = body.match(/^\(\?([a-zA-Z]+)\)/);
    if (m) { if (/i/.test(m[1])) flags += "i"; if (/s/.test(m[1])) flags += "s"; body = body.slice(m[0].length); }
    body = body.replace(/\(\?P</g, "(?<").replace(/\\A/g, "^").replace(/\\z/g, "$");
    var portable = !/\[\[:\w+:\]\]|\\[QEpPC]/.test(body), js = null, error = "";
    if (!portable) issues.push(["info", "The pattern uses RE2 features (POSIX classes, \\Q..\\E or \\p{..}) that this tester cannot run. It may still work in Search Console."]);
    try { js = new RegExp(body, flags); } catch (e) { error = String(e.message || e).replace(/^Invalid regular expression: /, ""); }
    return { issues: issues, js: portable ? js : null, error: portable ? error : "", flags: flags };
  }
  function reEsc(s) { return String(s).replace(/[.*+?^${}()|[\]\\]/g, "\\$&"); }
  var SLUG_SKIP = { index: 1, html: 1, htm: 1, php: 1, aspx: 1, www: 1, the: 1, and: 1, a: 1, of: 1, to: 1, "for": 1, "in": 1 };
  /* pathInfo("https://x.com/Blog/My-Post.html") -> { path, slug: [tokens of the last segment], all: [tokens], depth } */
  function pathInfo(raw) {
    var p = String(raw || "").trim();
    try { p = new URL(p, "https://placeholder.invalid").pathname; } catch (e) { p = p.replace(/^[a-z]+:\/\/[^\/]+/i, "").replace(/[?#].*$/, ""); }
    try { p = decodeURIComponent(p); } catch (e2) { /* keep as is */ }
    p = p.toLowerCase().replace(/\.(html?|php|aspx?|jsp|cfm)$/, "").replace(/\/index$/, "/");
    var segs = p.split("/").filter(Boolean);
    var tok = function (s) { return s.split(/[^a-z0-9]+/).filter(function (t) { return t && !SLUG_SKIP[t]; }).map(function (t) { return t.length > 3 ? t.replace(/(ies)$/, "y").replace(/s$/, "") : t; }); };
    return { path: "/" + segs.join("/"), slug: tok(segs[segs.length - 1] || ""), all: tok(segs.join(" ")), depth: segs.length };
  }
  function jaccard(a, b) {
    if (!a.length || !b.length) return 0;
    var sa = {}, inter = 0, union = 0, seen = {};
    a.forEach(function (x) { sa[x] = 1; });
    b.forEach(function (x) { if (seen[x]) return; seen[x] = 1; if (sa[x]) inter++; else union++; });
    return inter / (Object.keys(sa).length + union);
  }
  /* matchUrl(oldInfo, newInfos) -> { i, score, type } */
  function matchUrl(o, list) {
    var best = { i: -1, score: 0, type: "No match" };
    for (var i = 0; i < list.length; i++) {
      var n = list[i], score, type;
      if (o.path === n.path) { score = 100; type = "Same path"; }
      else if (o.slug.length && o.slug.join(" ") === n.slug.join(" ")) { score = 92 - Math.min(10, Math.abs(o.depth - n.depth) * 2); type = "Same slug"; }
      else { score = Math.round((0.65 * jaccard(o.slug, n.slug) + 0.35 * jaccard(o.all, n.all)) * 88); type = "Similar words"; }
      if (score > best.score) best = { i: i, score: score, type: type };
      if (score === 100) break;
    }
    return best;
  }

  var TRACKING = /^(utm_[a-z_]+|fbclid|gclid|gclsrc|gbraid|wbraid|dclid|msclkid|yclid|twclid|ttclid|li_fat_id|igshid|mc_cid|mc_eid|_ga|_gl|_hsenc|_hsmi|__hssc|__hstc|__hsfp|hsctatracking|mkt_tok|oly_anon_id|oly_enc_id|s_cid|vero_id|vero_conv|ref_src|srsltid|si|spm|scid|cmpid|zanpid|epik|pk_[a-z_]+|mtm_[a-z_]+|piwik_[a-z_]+)$/i;
  /* urlsFromText("a.com\nfoo") -> { urls: [valid absolute URLs, unique], bad: [lines that are not URLs] } */
  function urlsFromText(text) {
    var urls = [], bad = [], seen = {};
    PA.lines(text).forEach(function (l) { var t = l.split(/[\s,]+/)[0], u = PA.url(t); if (!u) { bad.push(l); return; } var s = u.toString(); if (!seen[s]) { seen[s] = 1; urls.push(s); } });
    return { urls: urls, bad: bad };
  }

  function batchSize(v) { var n = parseInt(v, 10); return isNaN(n) ? 10 : Math.max(1, Math.min(50, n)); }

  PA.add("technical", [
    {
      slug: "http-status-code-checker", name: "HTTP Status Code Checker", kind: "F", button: "Check status codes",
      lead: "Check the HTTP status code of one URL or up to 50 at once, with each code's meaning, where redirects end, hop counts and response times.",
      fields: [
        { id: "urls", label: "URLs", hint: "one per line, up to 50", type: "textarea", rows: 6, placeholder: "https://example.com/\nhttps://example.com/old-page/" },
        { id: "ua", label: "Request as", type: "select", half: true, value: "", options: UA_OPTIONS },
      ],
      test: { urls: TEST_URL + "\nhttp://passivearray.com/\nhttps://passivearray.com/this-page-does-not-exist-xyz/" },
      run: function (v, ctx) {
        var urls = PA.urlList(v.urls, 50);
        return ctx.statuses(urls, { ua: v.ua }).then(function (rs) {
          var n = function (lo, hi) { return rs.filter(function (r) { var s = firstStatus(r); return !r.error && s >= lo && s < hi; }).length; };
          var failed = rs.filter(function (r) { return r.error; }).length;
          return [
            { stats: [["URLs", rs.length], ["2xx OK", n(200, 300)], ["3xx redirect", n(300, 400)], ["4xx client error", n(400, 500)], ["5xx server error", n(500, 600)], ["No answer", failed]] },
            { title: "Status by URL", csv: "status-codes.csv", table: { head: ["URL", "Status", "Meaning", "Ends at", "Final status", "Redirects", "Time"], rows: rs.map(function (r) {
              if (r.error) return [link(r.url), { badge: "bad", text: "Error" }, r.error, "", "", "", ""];
              var s = firstStatus(r);
              return [link(r.url), badge(s), meaning(s), r.hops ? link(r.finalUrl) : "", r.hops ? badge(r.status) : "", r.hops, fmt(r.ms) + " ms"];
            }) } },
            { note: "Status is the first answer the server gives. When a URL redirects, Ends at and Final status show where the chain finishes." },
          ];
        });
      },
      guideUpdated: "December 2026 against RFC 9110 (HTTP Semantics) and Google Search Central documentation on HTTP status codes and redirects",
      guideSources: [
        { name: "RFC 9110: HTTP Semantics", url: "https://www.rfc-editor.org/rfc/rfc9110" },
        { name: "Google: How HTTP status codes affect Google's crawlers", url: "https://developers.google.com/search/docs/crawling-indexing/http-network-errors" },
        { name: "Google Search Central: Redirects and Google Search", url: "https://developers.google.com/search/docs/crawling-indexing/301-redirects" },
      ],
      guide: {
        about: [
          "The HTTP Status Code Checker is a free Passive Array tool, with no sign-up, that shows the three digit code a web server sends back when an address is requested. Paste up to 50 URLs and the checker requests each one, then reports the first code the server answered with, what that code means and, when the URL redirects, the address where the redirects end and the code returned there.",
          "RFC 9110, the standard that defines HTTP, groups status codes by their first digit. 2xx means the request was received, understood and accepted. 3xx means the client has to take further action to complete it, which in practice means following a redirect. 4xx means the client seems to have made an error, such as asking for a page that is not there, and 5xx means the server failed on a request that looked valid. RFC 9110 also tells clients to treat a code they do not recognise as the x00 code of its class, and the Meaning column follows the same rule: an unlisted 4xx code reads Client error.",
          "The requests come from the Passive Array server, not from your browser, so the result shows what an outside visitor or crawler receives, without your cookies, login or cached copies. Redirects are followed one hop at a time, up to 8 of them. Each request gets up to 9 seconds to answer and each URL about 12 seconds in all, redirects included; a URL that runs out of time is reported with no status.",
        ],
        how: [
          "Paste the addresses into the URLs box, one per line. Duplicates are dropped, an address without http or https is checked as https, and anything after a space or comma on a line is ignored, so rows copied from a spreadsheet work.",
          "Leave Request as on Default checker, or pick Googlebot desktop, Googlebot smartphone, Bingbot, Chrome desktop or Chrome mobile to see whether the server answers that visitor differently.",
          "Press Check status codes. Lists longer than 10 URLs are checked in batches of 10, two batches at a time, and a counter shows the progress.",
          "Read the counts in the summary first, then scan the Status by URL table for every row that is not a 2xx.",
          "Download the CSV if you want a record of the run or need to hand the problem URLs to a developer.",
        ],
        sections: [
          {
            h: "How do you read the status table?",
            p: [
              "Each row of the Status by URL table covers one pasted URL, and the Status column is the first response the server gave for that exact address. If that response is a 3xx, Ends at shows where the redirects stop, Final status shows the code at that last address, and Redirects counts the hops in between. A row that reads 301 under Status and 404 under Final status is a redirect pointing at a page that no longer exists, which is worse than either code alone.",
              "The summary counts each URL by its first status, so a URL that redirects to a working page is counted under 3xx redirect, not 2xx OK. No answer counts URLs that produced no status at all: the domain did not resolve, the server stayed silent past the time limit, a redirect pointed to an invalid address, the redirects looped, there were more than 8 of them, or the address was a private or local one the checker refuses. For those rows the Meaning column gives the reason in words.",
              "Time covers the whole request for that URL, redirect hops included, measured from the Passive Array server. Use it to spot one URL that is far slower than its neighbours, not as a measure of page speed. The CSV download, status-codes.csv, holds the same columns as the table.",
            ],
          },
          {
            h: "What does each status code mean for SEO, and what should you do?",
            p: ["Each status code tells Google's crawlers something different: RFC 9110 defines what a code means, and Google Search Central documents how Google acts on it. These are the codes you are most likely to meet in the table:"],
            list: [
              "200 OK: the request succeeded. Google's documentation says a 2xx makes the content eligible for processing but does not guarantee indexing, and a 200 on a page that only shows an error message is reported in Search Console as a soft 404.",
              "301 and 308: the resource has a new permanent address. Google uses these as a strong signal that the redirect target should be processed, and its redirect documentation says a permanent redirect shows the new target in search results. Use them for moves you will not undo.",
              "302, 303 and 307: the resource is temporarily somewhere else. Google treats a 302 as a weak signal, and its redirect documentation says temporary redirects keep the source page in results. If the move is permanent, change the rule to 301 or 308.",
              "404 and 410: nothing is there. RFC 9110 says a 404 does not indicate whether the absence is temporary or permanent, while a 410 says it is likely permanent. Google's documentation treats all 4xx codes except 429 the same way: the content is ignored and an indexed URL is removed.",
              "401 and 403: access refused. If a page you want in search answers this way for Googlebot, look at login rules, firewall settings and bot protection. Google also asks site owners not to use these codes to slow its crawling.",
              "429 and 5xx: the server is overloaded or failing. Google treats 429 as a server error, and both make its crawlers temporarily slow down; URLs that keep returning a server error are eventually dropped from the index. Fix the server problem first; Google says it raises the crawl rate again gradually once the server answers 2xx.",
            ],
          },
          {
            h: "What does the HTTP Status Code Checker not show?",
            p: ["The HTTP Status Code Checker reads only the status line and headers of each response, so some problems need a different check:"],
            list: [
              "The hops in between: the table shows where each URL starts and ends, not each step. When a row shows two or more redirects or ends somewhere unexpected, run that one address through the Redirect Chain Checker, which lists every hop with its own code and time.",
              "What the page says: a page that answers 200 while displaying an error message looks healthy here, and Google may report it as a soft 404. To test how a site handles addresses that do not exist, use the Soft 404 Checker.",
              "Redirects inside the page: the checker does not read the page body or run scripts, so a meta refresh or a JavaScript redirect is not followed, and the row shows the 200 of the page that contains it.",
              "Noindex headers: the table does not show the X-Robots-Tag header. The Sitemap Status Checker flags URLs that send a noindex header.",
              "What Google itself received: the Googlebot options send Googlebot's user agent string from the Passive Array server, not from Google's IP addresses, so a firewall that checks the IP can still answer differently. The URL Inspection tool in Search Console shows Google's own result.",
              "Location and login rules: a site that redirects by country, cookie or session can treat this checker differently from a visitor, and only the user agent can be changed.",
              "Private addresses: localhost, private network and firewalled staging addresses are refused, so test those from inside your own network.",
            ],
          },
        ],
        faq: [
          ["What is the difference between a 301 and a 302?", "A 301 means a permanent move and a 302 a temporary one. Under RFC 9110 a 301 says the resource has a new permanent address and a 302 says it is temporarily elsewhere. Google uses a 301 as a strong signal to process the new address and a 302 as a weak one, and its redirect documentation says a temporary redirect keeps the source page in search results. Use 301 or 308 for moves you do not plan to undo."],
          ["Why does a URL return 403 here but open in my browser?", "A URL usually returns 403 to the HTTP Status Code Checker but opens in a browser because a firewall or bot protection service blocks requests that do not look like a normal browser. Run the URL again with Chrome desktop in the Request as menu. If the Googlebot options are blocked the same way, that is a real crawling problem to raise with your host."],
          ["Is 404 or 410 better for a deleted page?", "For search, 404 and 410 work the same: Google's documentation treats every 4xx except 429 alike and removes the URL from the index. RFC 9110 prefers 410 when the server knows the removal is likely permanent and 404 when it does not know, so choose 410 if you want the response itself to say the removal was deliberate."],
          ["Does the checker send a HEAD or a GET request?", "The HTTP Status Code Checker sends a GET, the same kind of request a browser makes, and stops reading as soon as the status and headers arrive. RFC 9110 says a server should answer HEAD the same way as GET minus the content, but some servers do not, so a GET gives a more faithful result."],
          ["Can I check more than 50 URLs?", "Not in one run: the HTTP Status Code Checker takes up to 50 URLs at a time. Split a longer list into blocks of 50 and download the CSV from each run. If the URLs come from a sitemap, the Sitemap Status Checker reads the sitemap for you, checks up to 100 URLs per run and has a start position for continuing a long sitemap."],
        ],
      },
    },
    {
      slug: "redirect-chain-checker", name: "Redirect Chain Checker", kind: "F", button: "Check redirects",
      lead: "Follow every redirect hop from a URL to its final page, with each hop's status code and time, and flag chains, loops, temporary redirects and meta refreshes.",
      fields: [
        { id: "url", label: "URL", type: "url", placeholder: "http://example.com/old-page" },
        { id: "ua", label: "Request as", type: "select", half: true, value: "", options: UA_OPTIONS },
      ],
      test: { url: "http://www.passivearray.com/" },
      run: function (v, ctx) {
        var url = PA.needUrl(/^[a-z]+:\/\//i.test(v.url.trim()) || !v.url.trim() ? v.url : "http://" + v.url.trim());
        function build(chain, pg, err) {
          var hops = chain.filter(function (c) { return c.location; }), last = chain[chain.length - 1], checks = [];
          var temp = hops.filter(function (c) { return c.status === 302 || c.status === 303 || c.status === 307; });
          if (err) checks.push(["fail", err]);
          checks.push(!hops.length ? ["pass", "No redirects. The address answers directly."] : hops.length === 1 ? ["pass", "One redirect, which is the most a link should need."] : ["warn", hops.length + " redirects in a row. Each hop adds a round trip and Google may stop following long chains.", "Point the first address straight at the final one: " + last.url]);
          if (temp.length) checks.push(["warn", plural(temp.length, "hop uses", "hops use") + " a temporary redirect (" + PA.uniq(temp.map(function (c) { return c.status; })).join(", ") + ").", "Use 301 or 308 if the move is permanent, so search engines switch to the new address."]);
          else if (hops.length) checks.push(["pass", "Every redirect is permanent (301 or 308)."]);
          var down = hops.filter(function (c) { return /^https:/.test(c.url) && /^http:/.test(c.location); });
          if (down.length) checks.push(["fail", "A hop goes from https back to http: " + down[0].url + " to " + down[0].location]);
          if (!err && last) checks.push(last.status === 200 ? ["pass", "The chain ends at a page that answers 200 OK."] : ["fail", "The chain ends at a " + last.status + " (" + meaning(last.status) + ") response."]);
          var refresh = pg && pg.doc ? P.meta(pg.doc, "refresh") : null;
          if (refresh) checks.push(["warn", "The final page has a meta refresh: " + refresh, "Meta refresh redirects are slower and less reliable than server redirects. Replace it with a 301."]);
          var total = chain.reduce(function (a, c) { return a + (c.ms || 0); }, 0);
          return [
            { stats: [["Redirects", hops.length], ["Final status", err ? "None" : last.status], ["Total time", fmt(total) + " ms"], ["Time spent redirecting", fmt(hops.reduce(function (a, c) { return a + (c.ms || 0); }, 0)) + " ms"]] },
            { verdict: err ? ["bad", "Broken", "The chain never reaches a page."] : last.status === 401 || last.status === 403 || last.status === 429 ? ["warn", "Blocked or restricted", "The chain ends at a " + last.status + " (" + meaning(last.status) + ") response. The server may refuse automated checks; open the address in a browser to confirm."] : last.status >= 400 ? ["bad", "Broken", "The chain ends at a " + last.status + " (" + meaning(last.status) + ") response."] : hops.length > 1 || temp.length || refresh ? ["warn", "Needs attention", "The address works, but the redirects can be cleaner."] : ["ok", "Clean", hops.length ? "A single permanent redirect." : "No redirects."] },
            { title: "Hops", csv: "redirect-chain.csv", table: { head: ["#", "URL", "Status", "Meaning", "Time"], rows: chain.map(function (c, i) { return [i + 1, link(c.url, 90), badge(c.status), meaning(c.status), fmt(c.ms) + " ms"]; }) } },
            { title: "Checks", checks: checks },
          ];
        }
        return ctx.page(url, { ua: v.ua }).then(function (pg) { return build(pg.chain, pg, ""); }, function (e) {
          if (e.chain && e.chain.length) return build(e.chain, null, e.message);
          throw e;
        });
      },
      guideUpdated: "December 2026 against Google Search Central documentation on redirects, HTTP status codes and crawl budget, and RFC 9110 (HTTP Semantics)",
      guideSources: [
        { name: "Google Search Central: Redirects and Google Search", url: "https://developers.google.com/search/docs/crawling-indexing/301-redirects" },
        { name: "Google: How HTTP status codes affect Google's crawlers", url: "https://developers.google.com/search/docs/crawling-indexing/http-network-errors" },
        { name: "RFC 9110: HTTP Semantics", url: "https://www.rfc-editor.org/rfc/rfc9110" },
      ],
      guide: {
        about: [
          "The Redirect Chain Checker is a free Passive Array tool, with no sign-up, that follows one URL through every redirect until it reaches a real page and lists each hop. The tool requests the address, reads the Location header in the reply, requests that address, and repeats, recording the status code and time of every hop. The check stops when a server answers without redirecting, when an address comes round a second time (a loop), or after 8 redirects.",
          "A redirect chain is two or more redirects in a row between the address a link points to and the page that finally loads. Chains usually grow by accident: a site moves to https, a year later drops the www, then renames a section, and each change adds a rule on top of the previous one, so old links pass through three or four hops before they arrive. Google Search Central says Google's crawlers follow up to 10 redirect hops by default, and Google's crawl budget guide says to avoid long redirect chains because they have a negative effect on crawling. Every hop is also one more request a visitor waits for and one more rule that can break.",
          "If you type the address without http or https, the check starts from plain http, so the upgrade to https is part of the result. The Request as menu repeats the check as Googlebot desktop, Googlebot smartphone, Bingbot, Chrome desktop or Chrome mobile, which matters when a server sends phones or bots to different places. Each request gets up to 9 seconds to answer, and the whole chain about 20 seconds.",
        ],
        how: [
          "Type the old or suspect address into the URL field. Leave off http and https to test from the plain http version.",
          "Choose who to request as. Default checker suits most cases; pick Googlebot smartphone or Chrome mobile if the site sends phones to a separate address.",
          "Press Check redirects.",
          "Read the verdict, then the Hops table from top to bottom, then the Checks list for the fix that applies to your chain.",
          "After changing your redirect rules, run the same address again until the verdict reads Clean and every check passes.",
        ],
        sections: [
          {
            h: "How do you read the hops, the verdict and the checks?",
            p: [
              "The Redirect Chain Checker reports a summary, a verdict, a Hops table and a Checks list, and the Hops table reads from top to bottom. Row 1 is the address you entered, every later row is the address the previous row pointed to, with the code it returned and how long that single request took, and the last row is where the chain ends. In the summary, Redirects counts the hops, Total time adds up every request, and Time spent redirecting adds up only the redirect responses: the delay a visitor sits through before the real page even starts to load. The Hops table downloads as a CSV file.",
              "The verdict has four possible states. Clean means no redirect at all, or a single permanent one. Needs attention means the chain reaches a page but the route could be shorter or more permanent: two or more hops, a temporary code, or a meta refresh on the landing page. Blocked or restricted means the chain ends on a 401, 403 or 429, which can mean the server only refuses automated checks, so open the address in a browser to confirm. Broken means no page was reached: the chain looped, went past 8 redirects, pointed to an invalid address, hit a server that stopped answering, or ended on any other 4xx or 5xx response. The Hops table then shows how far the chain got before failing.",
            ],
          },
          {
            h: "How do you fix redirect chains, loops and temporary hops?",
            p: ["Fix a redirect chain by pointing the first address straight at the final one. Each item in the Checks list matches one of these fixes:"],
            list: [
              "Two or more hops: edit the first rule so it sends visitors straight to the address in the last row. Keep the intermediate rules, since other links may still use those addresses, but point each of them at that final address too.",
              "A temporary code on a permanent move: Google's redirect documentation says permanent redirects (301, 308) show the new target in search results while temporary ones (302, 303, 307) keep showing the source page. Change the rule to 301 or 308.",
              "A hop from https down to http: something is sending visitors off the secure version, usually a hard coded http target in a rule or an old site address setting in the CMS. Correct the target so every hop stays on https.",
              "A loop: two rules undo each other, for example a trailing slash rule fighting a CMS setting, or a www rule at the CDN fighting the opposite rule on the origin server. The last rows show which addresses bounce; remove or correct one of the two rules.",
              "The chain ends on a 4xx or 5xx: the redirect leads to a page that is gone or failing. Point it at the closest working page.",
              "A meta refresh on the landing page: Google reads an instant meta refresh as a permanent redirect and a delayed one as temporary, and recommends a permanent server-side redirect whenever possible. Replace it with a 301 in your server or CDN settings.",
              "After any fix: run the address again, then update your internal links, canonical tags and sitemap to the final address so your own pages stop depending on the redirect.",
            ],
          },
          {
            h: "What does the Redirect Chain Checker not check?",
            p: ["The Redirect Chain Checker sees only what a server sends back to its own requests, one hop at a time, so these cases need another check:"],
            list: [
              "JavaScript redirects: the tool does not run scripts, so a redirect made by code on the page is not followed. Google's redirect documentation says to use JavaScript redirects only when server-side or meta refresh redirects are not possible, because rendering can fail.",
              "The target of a meta refresh: a meta refresh is reported on the final page only and is not followed, so check its target address as a second run.",
              "Redirects by country, cookie or login: requests come from the Passive Array server, not from your browser, so a site that redirects by visitor location, cookie or session can send this tool somewhere else. Only the user agent can be changed, with the Request as menu.",
              "Real Googlebot: the Googlebot options send Googlebot's user agent string, not a request from Google's own IP addresses, so a server that verifies Googlebot by IP may answer differently. The URL Inspection tool in Google Search Console shows what Google itself received.",
              "Private addresses: only public http and https addresses on standard ports are checked. Localhost, private network and firewalled staging addresses are refused at every hop.",
              "All versions of a homepage: this tool traces one address in depth. The WWW and HTTPS Redirect Checker tests the four versions of a homepage (http and https, with and without www) and confirms they meet at one address, which is the check to run after a domain or certificate change.",
            ],
          },
        ],
        faq: [
          ["How many redirects are too many?", "One redirect is the target for any link you control. Google's crawlers follow up to 10 hops by default and this tool stops at 8, but each extra hop adds a request and a point of failure, so collapse chains instead of working up to a limit. RFC 9110 also notes that an earlier HTTP specification recommended a maximum of five redirections and that some clients may still enforce a fixed limit."],
          ["Does a 302 hurt SEO?", "A 302 does not hurt SEO when the move really is temporary. Google's documentation says it keeps showing the source page for a temporary redirect and uses a permanent one as a signal to show the target. The trouble starts when a 302 is left in place for a move that is permanent, which can keep the old address in results."],
          ["What is a redirect loop?", "A redirect loop is two or more addresses that redirect to each other, so no page is ever reached. RFC 9110 asks clients to detect cyclical redirections, which is why browsers show a too many redirects error. The Redirect Chain Checker stops as soon as an address repeats and names it in the Checks list."],
          ["Why does the check start from http when I typed a bare domain?", "The check starts from http so that the step from http to https is part of the result, because many chains begin there. To start from the secure version, type the full address including https."],
          ["Why does my browser go straight to the final page?", "Your browser may skip the redirects because RFC 9110 allows 301 and 308 responses to be cached, so the browser reuses a stored redirect without asking the server again. The Redirect Chain Checker asks fresh every time. Servers can also redirect by user agent, country or cookie, and only the user agent can be changed here, with the Request as menu."],
        ],
      },
    },
    {
      slug: "http-header-checker", name: "HTTP Header Checker", kind: "F", button: "View headers",
      lead: "View the full HTTP response headers for any URL, with a plain explanation of what each one does.",
      fields: [
        { id: "url", label: "URL", type: "url", placeholder: "https://example.com/" },
        { id: "ua", label: "Request as", type: "select", half: true, value: "", options: UA_OPTIONS },
      ],
      test: { url: TEST_URL },
      run: function (v, ctx) {
        var url = PA.needUrl(v.url);
        var WHAT = {
          "content-type": "The file type and character set of the response.", "content-length": "Size of the response body in bytes, as sent.", "content-encoding": "The compression applied to the body (gzip, br or zstd).",
          "cache-control": "How long browsers and CDNs may reuse the response.", "expires": "Older way to set a cache expiry date. Cache-Control max-age overrides it.", "etag": "A version fingerprint used to revalidate a cached copy.", "last-modified": "When the file last changed. Used for revalidation and by crawlers.", "age": "Seconds the response has been held in a shared cache.", "vary": "Request headers that change the response, so caches keep separate copies.",
          "x-robots-tag": "Robots directives sent as a header, such as noindex.", "link": "Related resources, for example a canonical URL or preload hints.", "location": "The address a redirect points to.",
          "strict-transport-security": "Tells browsers to use https only for this host (HSTS).", "content-security-policy": "Limits where scripts, styles and other resources may load from.", "x-frame-options": "Controls whether the page may be shown inside a frame.", "x-content-type-options": "nosniff stops browsers guessing the file type.", "referrer-policy": "How much of the address is sent as the referrer on outgoing requests.", "permissions-policy": "Which browser features the page may use.",
          "server": "The web server software or platform.", "x-powered-by": "The framework or language behind the site.", "via": "Proxies the response passed through.", "set-cookie": "Cookies the server sets. Only the count is shown here.", "alt-svc": "Other protocols the server offers, such as HTTP/3.", "date": "When the server produced the response.", "accept-ranges": "Whether partial downloads are supported.", "content-language": "The language of the content.", "transfer-encoding": "How the body is framed in transit.", "connection": "Connection handling for this request.",
          "access-control-allow-origin": "Which other sites may read this response from scripts (CORS).", "cf-cache-status": "Cloudflare cache result: HIT, MISS, DYNAMIC and so on.", "cf-ray": "Cloudflare request id.", "x-vercel-cache": "Vercel cache result.", "x-vercel-id": "Vercel request id and region.", "x-cache": "CDN cache result.", "x-served-by": "The CDN node that answered.", "nel": "Network error logging policy.", "report-to": "Where browsers send reports.", "x-xss-protection": "Old XSS filter switch. Modern browsers ignore it.",
        };
        return ctx.page(url, { ua: v.ua, noBody: true }).then(function (pg) {
          var keys = Object.keys(pg.headers).sort();
          var raw = "HTTP " + pg.status + " " + meaning(pg.status) + "\n" + keys.map(function (k) { return k + ": " + pg.headers[k]; }).join("\n");
          return [
            { stats: [["Status", pg.status + " " + meaning(pg.status)], ["Headers", keys.length], ["Redirects", pg.chain.length - 1], ["Response time", fmt(pg.ms) + " ms"]] },
            pg.chain.length > 1 ? { note: "The address redirected " + plural(pg.chain.length - 1, "time") + ". These are the headers of the final response at " + pg.url } : null,
            { title: "Response headers", csv: "http-headers.csv", table: { head: ["Header", "Value", "What it does"], rows: keys.map(function (k) { return [k, pg.headers[k], WHAT[k] || ""]; }) } },
            { title: "Raw headers", code: raw, download: "headers.txt" },
          ];
        });
      },
      guideUpdated: "December 2026 against RFC 9110 HTTP Semantics (June 2022), RFC 9113 HTTP/2 (June 2022) and Google Search Central, robots meta tag and canonical URL pages (checked December 22, 2026)",
      guide: {
        about: [
          "The HTTP Header Checker is a free Passive Array tool, with no sign-up, that requests a URL and lists every HTTP response header of the final response, with a plain explanation of 38 common headers. HTTP headers are the name and value lines a server sends before the page itself. They decide how the response is cached, compressed and secured, and they can carry SEO signals that never appear in the page source, such as an X-Robots-Tag noindex or a canonical URL in the Link header.",
          "The result starts with four figures: the status code, the number of headers, the number of redirects and the response time. A table follows with each header's name, value and meaning, with a CSV download, then the raw headers as text, ready to download as headers.txt. When the address redirects, a note says how many times and names the final address whose headers are listed.",
          "Header names are shown in lower case. RFC 9110, the HTTP semantics standard (June 2022), says field names are case-insensitive, and RFC 9113 requires HTTP/2 to send them in lower case. Cookie values are never shown: the set-cookie row only counts the cookies. By default the request identifies itself as PassiveArraySEO/1.0, and the Request as menu repeats it as Googlebot desktop, Googlebot smartphone, Bingbot, Chrome desktop or Chrome mobile.",
        ],
        how: [
          "Enter the full URL, including https://.",
          "Choose Request as: keep Default checker, or pick a Googlebot, Bingbot or Chrome user agent to see whether the server answers it differently.",
          "Press View headers. Passive Array's server requests the URL, follows any redirects and stores nothing.",
          "Read the status and the Redirects figure first, then look for x-robots-tag, link, cache-control and content-encoding in the table.",
          "Download the CSV file or headers.txt to keep a record or to send the headers to a developer.",
        ],
        sections: [
          {
            h: "Which HTTP headers matter for SEO?",
            p: ["The HTTP headers that change how search engines treat a URL are X-Robots-Tag, Link and Location, together with the status code. Cache-Control, Content-Encoding and the security headers affect speed and safety rather than indexing. What to look for in the HTTP Header Checker table:"],
            list: ["x-robots-tag: robots rules sent as a header. Google Search Central says any rule that can be used in a robots meta tag can also be specified as an X-Robots-Tag, so noindex here keeps the page out of Google Search just like the meta tag.", "link: can carry a rel=canonical URL or hreflang alternates. Google Search Central accepts a rel=canonical Link header for non-HTML documents such as PDF files, where an HTML link element is not possible.", "location: the address a redirect points to. The HTTP Header Checker follows redirects and shows the final response, with the hop count in the Redirects figure.", "content-type: the file type and character set, such as text/html; charset=utf-8.", "cache-control, etag and last-modified: caching and revalidation, explained in detail by the Cache Header Checker.", "content-encoding: the compression method (gzip, br or zstd), tested in detail by the Gzip and Brotli Compression Checker.", "strict-transport-security, content-security-policy and the other security headers: checked one by one by the Security Headers Checker."],
          },
          {
            h: "Example: the Passive Array home page on December 22, 2026",
            p: ["Checked with the HTTP Header Checker on December 22, 2026, the Passive Array home page (https://passivearray.com/) answered 200 OK with 14 headers, 0 redirects and a response time of 197 ms. The headers included content-type: text/html; charset=utf-8, content-encoding: br (Brotli compression), cache-control: public, max-age=0, must-revalidate, a weak etag, last-modified: Mon, 21 Dec 2026 00:20:55 GMT, and strict-transport-security: max-age=63072000, which asks browsers to use only https for 2 years.", "The server header read Vercel and x-vercel-cache read HIT, so Vercel's CDN served a stored copy, and the age header put that copy at 121,963 seconds, about 34 hours. No x-robots-tag and no link header were sent, so nothing in the headers blocks indexing. One header, content-disposition: inline, had an empty explanation, because it is not among the 38 headers the tool explains."],
          },
          {
            h: "What are the limits of the HTTP Header Checker?",
            p: ["The HTTP Header Checker shows the headers of one response. It does not grade them. Its limits:"],
            list: ["Final response only. When the address redirects, only the last response's headers are listed. The Redirect Chain Checker shows each hop.", "One request from one server. Servers and CDNs can vary headers by location, cookies, device and cache state, so a browser may see a different set.", "38 headers explained. Other headers, including custom x- headers, are listed with an empty explanation.", "Cookies counted, not shown. Set-Cookie values stay hidden.", "User agent only. A Googlebot request comes from Passive Array's server, not from Google's IP addresses, so a server that verifies crawler IPs can answer the real Googlebot differently."],
          },
        ],
        faq: [
          ["Why do I see different headers than in my browser?", "Servers and CDNs vary the response by user agent, location, cookies and cache state. A browser also sends cookies and may reach a different CDN node, so headers such as age, set-cookie and the CDN cache status often differ between the HTTP Header Checker and the browser's developer tools."],
          ["Can an HTTP header stop a page being indexed?", "Yes. X-Robots-Tag: noindex works like a meta robots noindex tag, according to Google Search Central, and is easy to miss because it is not in the HTML. Google only reads it when it can crawl the URL, so a noindex on a page blocked in robots.txt is never seen."],
          ["Why are the header names in lower case?", "HTTP field names are case-insensitive under RFC 9110, and RFC 9113 requires HTTP/2 to send them in lower case. The HTTP Header Checker shows every name in lower case, so Cache-Control and cache-control are the same header."],
          ["How do I see the headers Googlebot receives?", "Choose Googlebot smartphone or Googlebot desktop in the Request as menu. The HTTP Header Checker then sends Googlebot's user agent string, though not from Google's IP addresses. The Googlebot Simulator compares a crawler's response with a browser's response side by side."],
          ["What is the difference between the HTTP Header Checker and the Security Headers Checker?", "The HTTP Header Checker lists every response header with a short meaning and passes no judgement. The Security Headers Checker looks only at HSTS, Content-Security-Policy, X-Frame-Options, X-Content-Type-Options nosniff, Referrer-Policy and Permissions-Policy, and checks each one."],
        ],
      },
    },
    {
      slug: "broken-link-checker", name: "Broken Link Checker", kind: "F", button: "Check links",
      lead: "Free broken link checker: test every link on one page and list the ones that return 404, another error or no answer. Up to 100 links per run, no sign-up.",
      fields: [
        { id: "url", label: "Page URL", type: "url", placeholder: "https://example.com/page/" },
        { id: "scope", label: "Links to check", hint: "first 100 unique links", type: "select", half: true, value: "all", options: [["all", "Internal and external"], ["internal", "Internal only"], ["external", "External only"]] },
      ],
      test: { url: TEST_URL, scope: "internal" },
      run: function (v, ctx) {
        return PA.getPage(ctx, v.url).then(function (pg) {
          var all = P.links(pg.doc, pg.url).filter(function (l) { return v.scope === "all" || (v.scope === "internal") === l.internal; });
          var by = {}, order = [];
          all.forEach(function (l) { var k = l.href.replace(/#.*$/, ""); if (!by[k]) { by[k] = { href: k, text: l.text, internal: l.internal, count: 0 }; order.push(k); } by[k].count++; });
          var list = order.slice(0, 100);
          if (!list.length) return [{ verdict: ["warn", "No links", "No links of that kind were found in the HTML of " + pg.url + ". Links added by JavaScript are not seen."] }];
          return ctx.statuses(list, { ua: "chrome" }).then(function (rs) {
            var kind = function (r) { return r.error ? "Broken" : r.status === 401 || r.status === 403 || r.status === 429 || r.status === 999 ? "Blocked" : r.status >= 400 ? "Broken" : r.hops ? "Redirect" : "OK"; };
            var n = function (k) { return rs.filter(function (r) { return kind(r) === k; }).length; };
            var rank = { Broken: 0, Blocked: 1, Redirect: 2, OK: 3 }, bd = { Broken: "bad", Blocked: "warn", Redirect: "warn", OK: "ok" };
            var rows = rs.map(function (r, i) { var l = by[list[i]], k = kind(r); return [{ badge: bd[k], text: k }, r.error ? short(r.error, 60) : r.status + " " + meaning(r.status), link(l.href), short(l.text || "(no text)", 60), l.internal ? "Internal" : "External", l.count, r.hops ? link(r.finalUrl, 50) : ""]; });
            rows.sort(function (a, b) { return rank[a[0].text] - rank[b[0].text]; });
            return [
              { stats: [["Links checked", rs.length], ["Broken", n("Broken")], ["Blocked or restricted", n("Blocked")], ["Redirecting", n("Redirect")], ["OK", n("OK")]] },
              { verdict: n("Broken") ? ["bad", "Broken links found", plural(n("Broken"), "link") + " on this page lead nowhere."] : ["ok", "No broken links", "Every link that could be tested answered."] },
              { title: "Links", csv: "broken-links.csv", table: { head: ["Result", "Status", "Link", "Anchor text", "Type", "Times on page", "Redirects to"], rows: rows } },
              { note: (order.length > 100 ? "The page has " + order.length + " unique links. The first 100 were checked. " : "") + "Blocked means the site refused an automated request (401, 403 or 429). Those links usually work in a browser, so check them by hand." },
            ];
          });
        });
      },
      guideUpdated: "December 2026 against Google Search Central documentation on crawlable links, HTTP status codes and redirects",
      guideSources: [
        { name: "Google Search Central: Link best practices", url: "https://developers.google.com/search/docs/crawling-indexing/links-crawlable" },
        { name: "Google: How HTTP status codes affect Google's crawlers", url: "https://developers.google.com/search/docs/crawling-indexing/http-network-errors" },
      ],
      guide: {
        about: [
          "The Passive Array Broken Link Checker is a free tool, with no sign-up, that finds the links on one web page that lead to an error instead of a working page. Enter a page address and the checker downloads that page, collects every link in its HTML, requests each linked address and reports what came back. Broken links are sorted to the top of the table, followed by links that were blocked, links that redirect, and links that work.",
          "The checker reads links written as anchor elements with an http or https href, which is the form Google's link documentation says its crawlers can generally crawl. Email, phone, SMS and javascript links, and links that only jump to a spot on the same page, are skipped. Nofollow and sponsored links are tested like any other link, because a visitor can still click them.",
          "Each unique address is requested once, even when the page links to it ten times, and the Times on page column tells you how many places you would need to edit. Two links that differ only in the part after a # count as one address. Up to 100 unique links are checked per run, in the order they appear in the HTML. The Links to check menu limits a run to internal links (your domain and its subdomains), external links, or both.",
          "For example, take a resources page with 140 links that point to 112 different addresses. The checker tests the first 100 addresses, and the note under the table says the page has 112 unique links and the first 100 were checked. If 3 of them answer 404, the verdict reads Broken links found, and those 3 rows sit at the top of the table with their anchor text, so you can find each one in your editor.",
        ],
        how: [
          "Enter the page to test in the Page URL field: an article, a resources page, your homepage or any page you can edit.",
          "Choose Links to check. Internal only covers links to your own domain and its subdomains, External only covers links to other sites, and Internal and external covers both.",
          "Press Check links and wait while each link is requested.",
          "Work down the table from the top: fix Broken rows first, then open Blocked rows in your browser, then update Redirect rows.",
          "Download the CSV if someone else will make the edits, and run the page again after publishing to confirm the list is clean.",
        ],
        sections: [
          {
            h: "How does the Broken Link Checker classify each link?",
            p: [
              "The Broken Link Checker gives every link one of four results: Broken, Blocked or restricted, Redirect or OK. Each link is requested with an ordinary GET request and a Chrome desktop user agent, because some sites turn away anything that does not look like a browser visit. The checker follows up to 8 redirects, waits up to 9 seconds for each answer and allows 12 seconds per link in total. The Status column shows the code of the last response, so a redirecting link that works reads 200 OK and one that ends badly reads its error code.",
            ],
            list: [
              "Broken: the linked address answered 404, 410, another 4xx or a 5xx server error, or gave no answer at all because the domain does not resolve, the server took too long, or its redirects looped or ran past 8 hops. A link that redirects and ends on an error also counts as broken.",
              "Blocked or restricted: the site answered 401, 403, 429 or 999. These come from login walls, bot protection and rate limits that refuse automated requests. The link often works for a person, so open it yourself before changing anything.",
              "Redirect: the link works but passes through at least one redirect first. The Redirects to column shows the address it ends on.",
              "OK: the link answered directly, with no redirect and no error.",
            ],
          },
          {
            h: "How do you fix broken links on a page?",
            p: [
              "Fix a broken link by pointing it at a working page that makes the same point, or by removing it. Find each link in your editor by the text in the Anchor text column. A link made from an image shows [image] followed by that image's alt text. Then pick the fix that matches:",
            ],
            list: [
              "The target moved: link to its new address. Search the other site for the page, or look it up in the Wayback Machine to see what it was and find its replacement.",
              "The target is gone for good: link to another source that makes the same point, or remove the link and adjust the sentence around it.",
              "The dead page is on your own site: if other sites still link to it, add a permanent 301 redirect from the old address to the closest live page, which Google's redirect documentation calls the best way to send both people and Google Search to the right page. If nothing outside links to it, update your internal links and let the old address keep returning 404 or 410.",
              "Redirect rows: replace the link with the address in Redirects to. That spares every visitor an extra request and protects you if the redirect is dropped in a future rebuild.",
              "The same failure on every page: when Times on page is high, or a dead link turns up on page after page, it usually lives in a menu, footer or template. Fix it once there.",
              "After removing an internal link: Google's link documentation says every page you care about should have a link from at least one other page on your site, so make sure the page that link was meant to reach is still linked from somewhere else.",
            ],
          },
          {
            h: "What does the Broken Link Checker not check?",
            p: [
              "The Broken Link Checker tests the anchor links in the HTML of one page, as the server sends it, at the moment you run it. These cases fall outside that, and the last one names the tools to use instead:",
            ],
            list: [
              "Links added by JavaScript: Google's link documentation says links a script inserts are crawlable when they use normal anchor markup, but they are not in the downloaded HTML, so this checker does not see them. Check them in your browser or with the URL Inspection tool in Google Search Console.",
              "Soft 404 pages: a page that says it was not found but answers 200 is reported as OK, because the checker reads status codes, not page text.",
              "Images, scripts, stylesheets and iframes: only links are tested, so a missing image file or a dead embed does not show up.",
              "Addresses the checker may not reach: links to private or local network addresses, to ports other than 80 and 443, or with a username and password in them are reported as Broken, even if they work on your own network.",
              "Brief outages: a server that is down for a minute gives a Broken row that may work an hour later, so run the page again before you remove a link that used to work.",
              "Lists of addresses and link inventories: the Link Extractor lists the links on a page without requesting them. If you already have addresses, for example from a crawl export or a spreadsheet, the HTTP Status Code Checker takes up to 50 URLs and needs no page to start from.",
            ],
          },
        ],
        faq: [
          ["Do broken links hurt SEO?", "Broken links do not count against the rest of your site, but each one wastes a link. Google's documentation says it does not index URLs that return a 4xx code and ignores any content they send, so a link to one leads crawlers and visitors to nothing. A 2011 Google Search Central post on 404 errors adds that pages which no longer exist do not affect how your other URLs perform in search. Fixing broken links keeps your internal links leading somewhere useful and saves visitors a dead end."],
          ["Why is a link marked Blocked when it works for me?", "The site refused an automated request with 401, 403, 429 or 999, which many large sites and social networks do. Open the link in your browser. If it loads, leave it as it is."],
          ["Can it check my whole site?", "It checks one page per run. Start with the pages that carry the most links, such as the homepage, hub pages and your most visited articles, and with templates whose menus and footers repeat on every page."],
          ["Should a deleted page return 404 or 410?", "Either works for Google. Google's documentation says all 4xx errors except 429 are treated the same, so 404 and 410 both tell it the page is gone. If the page moved rather than disappeared, use a 301 redirect to the new address instead, so people who follow old links still reach it."],
          ["Should I fix links that only redirect?", "For links you control, yes. Each redirect adds a request before the page loads, and redirects tend to be lost when a site is rebuilt. Change the link to the address shown in Redirects to."],
        ],
      },
    },
    {
      slug: "www-redirect-checker", name: "WWW and HTTPS Redirect Checker", kind: "F", button: "Check all four versions",
      lead: "Test the four versions of a domain (http, https, www and non-www) and confirm they all redirect to one secure address.",
      fields: [{ id: "domain", label: "Domain", type: "text", placeholder: "example.com" }],
      test: { domain: "passivearray.com" },
      run: function (v, ctx) {
        var bare = PA.needDomain(v.domain);
        var urls = ["http://" + bare + "/", "http://www." + bare + "/", "https://" + bare + "/", "https://www." + bare + "/"];
        return ctx.statuses(urls).then(function (rs) {
          var live = rs.filter(function (r) { return !r.error; }), finals = PA.uniq(live.map(function (r) { return r.finalUrl; })), checks = [];
          var target = finals[0] || "";
          checks.push(!live.length ? ["fail", "None of the four versions answered."] : finals.length === 1 ? ["pass", "All versions that answer end at one address: " + target] : ["fail", "The versions end at " + finals.length + " different addresses: " + finals.join(", "), "Pick one version and 301 redirect the other three to it."]);
          if (live.length) checks.push(finals.every(function (f) { return /^https:/.test(f); }) ? ["pass", "The final address uses https."] : ["fail", "At least one version ends on http, which browsers mark as not secure.", "Redirect http to https for every host name."]);
          var long = live.filter(function (r) { return r.hops > 1; });
          checks.push(long.length ? ["warn", plural(long.length, "version takes", "versions take") + " more than one redirect to arrive, for example " + long[0].url + " (" + long[0].hops + " hops).", "Redirect each version straight to the final address in a single hop."] : ["pass", "No version needs more than one redirect."]);
          var temp = live.filter(function (r) { return r.chain.some(function (c) { return c.status === 302 || c.status === 307 || c.status === 303; }); });
          if (temp.length) checks.push(["warn", plural(temp.length, "version uses", "versions use") + " a temporary redirect (302 or 307).", "Use 301 or 308 so search engines treat the move as permanent."]);
          var bad = live.filter(function (r) { return r.status !== 200; });
          if (bad.length) checks.push(["warn", bad[0].url + " ends with status " + bad[0].status + ", not 200."]);
          rs.filter(function (r) { return r.error; }).forEach(function (r) { checks.push(["warn", r.url + " did not answer: " + r.error, "If you do not use this host name, that is acceptable, but a redirect is friendlier to people who type it."]); });
          var ok = live.length === 4 && finals.length === 1 && /^https:/.test(target);
          return [
            { verdict: ok && !long.length && !temp.length ? ["ok", "Consolidated", "All four versions lead to " + target] : ok ? ["warn", "Works, with detours", "Everything ends at " + target + ", but some redirects can be tightened."] : ["bad", "Not consolidated", "The four versions do not all lead to one secure address."] },
            { title: "The four versions", csv: "www-https-redirects.csv", table: { head: ["Version", "First status", "Redirects", "Ends at", "Final status"], rows: rs.map(function (r) { return r.error ? [r.url, { badge: "bad", text: "Error" }, "", short(r.error, 70), ""] : [r.url, badge(firstStatus(r)), r.hops, link(r.finalUrl), badge(r.status)]; }) } },
            { title: "Checks", checks: checks },
          ];
        });
      },
      guideUpdated: "December 2026 against Google Search Central guidance on consolidating duplicate URLs and on redirects",
      guide: {
        about: [
          "The WWW and HTTPS Redirect Checker is a free Passive Array tool, with no sign-up, that requests the four versions of a domain's homepage, http://example.com/, http://www.example.com/, https://example.com/ and https://www.example.com/, and follows each one through its redirects to the page where it ends. Unless three of the four redirect to the fourth, the same homepage is reachable at several addresses. Google's guide to consolidating duplicate URLs says redirects are a strong signal that the redirect target should become canonical, and that Google prefers HTTPS pages over equivalent HTTP pages as canonical.",
          "The requests come from the Passive Array server, which as of December 2026 is a Vercel Function in Vercel's default region, iad1 in Washington, D.C., because the site sets no other region. Each version is requested with GET and Passive Array's own user agent, PassiveArraySEO/1.0. The checker follows redirects by hand so it can record every hop, gives each request up to 9 seconds and each version about 12 seconds in all, stops after 8 redirects or as soon as an address repeats, and refuses private network addresses at every hop. Page content is not read.",
          "Whatever you type is reduced to its host name, in lower case and without a leading www., so www.example.com and https://www.example.com/page both test the homepage of example.com. A subdomain is tested as it is: shop.example.com is checked with and without www in front, as shop.example.com and www.shop.example.com.",
        ],
        how: [
          "Enter the domain, such as example.com. A full address works too, because only the host name is used.",
          "Press Check all four versions, or Try an example to check passivearray.com.",
          "Read the verdict: Consolidated, Works, with detours, or Not consolidated.",
          "Read the table of the four versions: each row shows the first status code, the number of redirects, where the version ends and the final status. The table downloads as www-https-redirects.csv.",
          "Fix what the Checks list names in your server, CDN or hosting settings, then run the check again.",
        ],
        sections: [
          {
            h: "What do the WWW and HTTPS Redirect Checker's verdicts and checks mean?",
            p: [
              "The WWW and HTTPS Redirect Checker gives one of three verdicts. Consolidated means all four versions answered, all of them end at the same https address, none takes more than one redirect and none uses a temporary redirect. Works, with detours means all four end at the same https address, but at least one version takes two or more redirects or uses a 302, 303 or 307 on the way. Not consolidated means at least one version did not answer, the versions end at different addresses, or the final address is on http.",
              "The Checks list explains the verdict, one finding per line:",
            ],
            list: [
              "One address: passes when every version that answered ends at the same address, and fails with the list of destinations when they end at different ones.",
              "https: passes when every final address uses https, and fails when at least one version ends on http.",
              "Single hop: passes when no version needs more than one redirect, and warns with an example and its hop count when one does.",
              "Temporary redirects: warns when any version passes through a 302, 303 or 307, since 301 and 308 are the permanent codes.",
              "Final status: warns when a version ends with a status other than 200, naming the first such version.",
              "No answer: warns for each version that did not answer, with the error, for example a host name that does not resolve or a request that timed out.",
            ],
          },
          {
            h: "Should the main version be www or non-www?",
            p: [
              "Either www or non-www works for search, as long as one version is the destination and the other three redirect to it. Google's guide to consolidating duplicate URLs recommends picking one URL as canonical and redirecting the others to it, and names redirects and rel=canonical links as strong signals and sitemap inclusion as a weak one. Use the same version in canonical tags, the XML sitemap and internal links, so the signals agree.",
              "The main version should use https. Google prefers HTTPS pages over equivalent HTTP pages as canonical, with exceptions such as an invalid certificate, and the checker fails any setup whose final address is on http.",
            ],
          },
          {
            h: "How should the www and https redirects be set up?",
            p: [
              "Each of the three other versions should reach the main address with a single permanent redirect, using 301 or 308. Google's redirect documentation lists 301 and 308 as permanent redirects, which tell Google to show the target in search results, and 302, 303 and 307 as temporary redirects, after which the source URL generally stays in search results.",
              "The most common fault is a two step route, where the server first upgrades http to https and only then fixes www, so http://www.example.com/ goes to https://www.example.com/ and then to https://example.com/. Passive Array's own domain showed this on 23 December 2026: http://passivearray.com/ and https://www.passivearray.com/ each reached https://passivearray.com/ with one 308 redirect, but http://www.passivearray.com/ needed two 308 redirects, through https://www.passivearray.com/, so the verdict was Works, with detours. The fix is a rule that sends http://www straight to the final https address.",
            ],
          },
          {
            h: "Why does one version show an error or a different result?",
            p: [
              "A version shows an error when the Passive Array server could not complete the request. The usual causes are a www host name with no DNS record, an https certificate that does not cover the www or non-www name, a server that takes longer than 9 seconds to answer, or a firewall that refuses automated requests. Add the missing DNS record and include both names on the certificate, so that every version can at least answer with a redirect.",
              "A result can also differ from what you see in a browser. A browser that has seen a Strict-Transport-Security (HSTS) header from the site, or finds the domain on the HSTS preload list, switches http to https itself before sending any request, while the checker always makes the real http request. Browsers also cache 301 and 308 redirects, and a site can redirect by country, which the checker sees only from iad1.",
            ],
          },
          {
            h: "What does the WWW and HTTPS Redirect Checker not check?",
            p: ["The WWW and HTTPS Redirect Checker tests four homepage addresses and the status codes they return. Its limits:"],
            list: [
              "Inner pages: redirect rules usually apply to the whole site, but only the homepage is tested. Check an inner page with the Redirect Chain Checker, and the version of a page with and without a trailing slash with the Trailing Slash Checker.",
              "HSTS: the checker does not read the Strict-Transport-Security header. The Security Headers Checker does.",
              "JavaScript and meta refresh redirects: page content is not read, so a redirect made by a script or a meta refresh tag is not followed.",
              "One location and one user agent: every request comes from iad1 with the PassiveArraySEO/1.0 user agent, so redirects by country, device or bot can differ.",
              "Host names you do not use: a version that does not answer always gives the verdict Not consolidated, even when you never use that host name. A redirect is still friendlier to people who type it.",
            ],
          },
        ],
        faq: [
          ["Should I use www or non-www?", "Either is fine for search. Pick one, redirect the other three versions to it with a single 301 or 308 redirect each, and use the same version in your canonical tags, XML sitemap and internal links, as Google's guide to consolidating duplicate URLs recommends."],
          ["Why does one version show an error?", "Usually the www host name has no DNS record, or the https certificate does not cover that name. Add the record and include both names on the certificate so every version can answer with a redirect. A server that takes longer than 9 seconds to answer, or blocks automated requests, also shows an error."],
          ["Does the WWW and HTTPS Redirect Checker check inner pages?", "No, the WWW and HTTPS Redirect Checker tests only the four versions of the homepage. Redirect rules normally apply site wide, but you can follow an inner page with the Redirect Chain Checker and test its trailing slash versions with the Trailing Slash Checker."],
          ["Is a 308 redirect as good as a 301?", "Yes, for search. Google's redirect documentation lists both 301 and 308 as permanent redirects that tell Google to show the target URL in search results. Vercel, for example, answered with 308 for every www and https redirect on passivearray.com on 23 December 2026. The WWW and HTTPS Redirect Checker counts both as permanent."],
          ["Where does the WWW and HTTPS Redirect Checker run from?", "From the Passive Array server, a Vercel Function in Vercel's default region, iad1 in Washington, D.C., as of December 2026. A site that redirects visitors by country, or blocks US or data centre traffic, can answer differently for visitors elsewhere."],
        ],
      },
    },
    {
      slug: "indexability-checker", name: "Indexability Checker", kind: "F", button: "Check indexability",
      lead: "Test whether a URL can be indexed: status code, redirects, robots.txt, meta robots, X-Robots-Tag and canonical in one verdict.",
      fields: [
        { id: "url", label: "Page URL", type: "url", placeholder: "https://example.com/page/" },
        { id: "bot", label: "Crawler", type: "select", half: true, value: "Googlebot", options: ["Googlebot", "Bingbot", "GPTBot", "ClaudeBot", "PerplexityBot"] },
      ],
      test: { url: TEST_URL },
      run: function (v, ctx) {
        var url = PA.needUrl(v.url), bot = v.bot || "Googlebot";
        return ctx.page(url, { ua: bot.toLowerCase() }).then(function (pg) {
          var u = new URL(pg.url);
          return ctx.page(u.origin + "/robots.txt", { accept: "text/plain,*/*" }).then(function (r) { return r; }, function () { return null; }).then(function (rb) {
            var checks = [], block = [], warn = [];
            var add = function (st, text, fix) { checks.push([st, text, st === "pass" ? "" : fix || ""]); if (st === "fail") block.push(text); if (st === "warn") warn.push(text); };
            add(pg.status === 200 ? "pass" : "fail", "Status code: " + pg.status + " " + meaning(pg.status) + ".", "Only pages that answer 200 are indexed.");
            if (pg.chain.length > 1) add("warn", "The address redirects to " + pg.url + ". The destination is what gets indexed, not the address you entered.", "Link and submit the final address.");
            else add("pass", "No redirect.");
            var rbOk = rb && rb.status === 200 && !/<html[\s>]/i.test(rb.body.slice(0, 500));
            if (rbOk) {
              var ra = PA.robotsAllowed(rb.body, u.pathname + u.search, bot);
              add(ra.allowed ? "pass" : "fail", ra.allowed ? "robots.txt allows " + bot + " to crawl this path." : "robots.txt blocks " + bot + " with the rule \"" + ra.rule + "\" (group: " + ra.group + ").", "A blocked page cannot be crawled, so its content and its noindex or canonical tags are never read.");
            } else if (rb && rb.status >= 500) add("warn", "robots.txt answers " + rb.status + ". Google treats a robots.txt server error as a reason to stop crawling the site until it recovers. RFC 9309 goes further and treats a server error as a full block.", "Make /robots.txt return 200 or 404.");
            else add("pass", "No robots.txt file" + (rb ? " (status " + rb.status + ")" : "") + ", so nothing is blocked.");
            if (pg.doc) {
              var rob = P.robots(pg.doc, pg.headers);
              add(rob.noindex ? "fail" : "pass", rob.noindex ? "noindex is set" + (/noindex|none/i.test(rob.header) ? " in the X-Robots-Tag header" : " in a meta robots tag") + "." : "No noindex in the meta robots tag or the X-Robots-Tag header.", "Remove noindex if the page should appear in search.");
              var cans = P.canonicals(pg.doc, pg.url);
              if (!cans.length) add("info", "No canonical tag. Search engines will choose the canonical address themselves.");
              else if (PA.uniq(cans).length > 1) add("warn", "Several canonical tags with different addresses. Conflicting canonicals are ignored.", "Keep one.");
              else add(looseSame(cans[0], pg.url) ? "pass" : "warn", looseSame(cans[0], pg.url) ? "The canonical tag points to this page." : "The canonical tag points to another address: " + cans[0], "That asks search engines to index the other address in place of this one.");
            } else add("info", "The response is " + (pg.type || "not HTML") + ", so there are no meta tags to read." + (/noindex|none/i.test(pg.headers["x-robots-tag"] || "") ? "" : " No noindex header is set."));
            if (!pg.doc && /noindex|none/i.test(pg.headers["x-robots-tag"] || "")) add("fail", "noindex is set in the X-Robots-Tag header.");
            return [
              { verdict: block.length ? ["bad", "Not indexable", block[0]] : warn.length ? ["warn", "Indexable, with a caveat", warn[0]] : ["ok", "Indexable", "Nothing found that stops " + bot + " crawling and indexing this page."] },
              { stats: [["Status", pg.status], ["Blocking issues", block.length], ["Warnings", warn.length], ["Checked as", bot]] },
              { title: "Checks", checks: checks },
              { note: "Indexable means nothing technical blocks the page. Whether a search engine chooses to index it also depends on content quality and duplication, which this tool does not judge." },
            ];
          });
        });
      },
      guideUpdated: "December 2026 against Google Search Central's robots.txt, noindex, JavaScript SEO and recrawl pages (checked December 22, 2026)",
      guide: {
        about: [
          "The Indexability Checker is a free Passive Array tool, with no sign-up, that tests whether one URL can be indexed by a search engine and gives a single verdict with the reason. A page can be indexed when the server answers 200, robots.txt allows the crawler to fetch it and no noindex rule is set. Two more signals decide which address gets indexed: a redirect, and a canonical tag that points to another address.",
          "The Indexability Checker requests the page with the user agent of the crawler you choose (Googlebot, Bingbot, GPTBot, ClaudeBot or PerplexityBot) and follows redirects. It then reads the site's /robots.txt and applies the group of rules for that crawler, or the * group when the crawler has no group of its own. The longest matching rule wins and Allow wins a tie, which matches the order of precedence in Google Search Central's robots.txt documentation. Last, the tool reads the meta robots tag (the robots, googlebot and bingbot names), the X-Robots-Tag header and the canonical tag in the HTML the server sends.",
          "The result shows a verdict (Indexable, Indexable with a caveat, or Not indexable), four figures (status, blocking issues, warnings and the crawler checked as) and a Checks list with one line per condition and a suggested fix for each problem.",
        ],
        how: [
          "Enter the full address of the page, including https://.",
          "Choose the crawler. Keep Googlebot for Google Search, or pick Bingbot, GPTBot, ClaudeBot or PerplexityBot.",
          "Press Check indexability. Passive Array's server fetches the page and the site's robots.txt, and stores nothing.",
          "Read the verdict. Not indexable names the first blocking issue, and Indexable with a caveat names the first warning.",
          "Fix each failed or warned check in the list, then run the check again. Wait a minute first, because the browser may reuse a fetched page for up to 60 seconds.",
        ],
        sections: [
          {
            h: "How does the Indexability Checker decide the verdict?",
            p: ["The Indexability Checker grades each check as a pass, a blocking issue, a warning or information. Any blocking issue gives Not indexable. Otherwise any warning gives Indexable, with a caveat. Otherwise the verdict is Indexable. The rules in the tool's code:"],
            list: [
              "Status code: any status other than 200 is a blocking issue.",
              "Redirect: a warning, because the destination is what gets indexed, not the address you entered.",
              "robots.txt: a Disallow rule that matches the path for the chosen crawler is a blocking issue, shown with the rule and the group it came from. A robots.txt that answers with a 5xx server error is a warning. A missing file or a 4xx answer counts as no restrictions.",
              "noindex: noindex or none in a meta robots tag or in the X-Robots-Tag header is a blocking issue.",
              "Canonical: a canonical that points to another address is a warning, several canonical tags with different addresses are a warning, and a missing canonical is information. The comparison ignores www, a trailing slash and http versus https.",
            ],
          },
          {
            h: "Example: what does the Indexability Checker report for a page with and without a tracking parameter?",
            p: ["Checked with the Indexability Checker on December 22 and again on December 23, 2026, as Googlebot, the Passive Array home page (https://passivearray.com/) was Indexable: status 200, 0 blocking issues and 0 warnings. All five checks passed: 200 OK, no redirect, robots.txt allows Googlebot, no noindex, and the canonical tag points to the page itself.", "The same page with a tracking parameter, https://passivearray.com/?utm_source=newsletter, was Not indexable, with 1 blocking issue and 1 warning. The server still answered 200 with no redirect and no noindex. The blocking issue: robots.txt blocks Googlebot with the rule Disallow: /*?*utm_* in the * group. The warning: the canonical tag points to https://passivearray.com/. Both results are intended, because tracking URLs should stay out of the index and the clean address should get the credit."],
          },
          {
            h: "What are the limits of the Indexability Checker?",
            p: ["The Indexability Checker tests technical blocks for one URL with one request. Google Search Central's robots.txt page explains how Google handles robots.txt errors: every 4xx answer except 429 means no crawl restrictions, while a 5xx or 429 answer stops crawling for the first 12 hours, after which Google uses the last good copy for up to 30 days and then, if the site is otherwise available, behaves as if there is no robots.txt. Other limits:"],
            list: [
              "Not a prediction of indexing. A page that passes every check can still be left out when a search engine judges it duplicate or low value. The URL Inspection tool in Google Search Console shows Google's own status for a verified site.",
              "Raw HTML only. A noindex or canonical added by JavaScript is not seen. Google Search Central warns that when Google finds noindex in the original HTML it may skip rendering, so removing noindex with JavaScript may not work.",
              "User agent only. The page is requested from Passive Array's server with the crawler's user agent string, not from the crawler's IP addresses, and robots.txt is requested with Passive Array's own user agent. The Googlebot option sends the desktop Googlebot user agent.",
              "Tags on a blocked page. When robots.txt blocks the page, the tool still fetches it and reports its noindex and canonical checks, although the real crawler would never read them.",
              "Meta names for all crawlers. The noindex check reads the robots, googlebot and bingbot meta names whichever crawler you choose, so a googlebot noindex is also reported when Bingbot is selected.",
              "robots.txt status 429. The tool treats a 429 answer as no file, while Google treats 429 like a server error.",
            ],
          },
        ],
        faq: [
          ["Why is my page indexable here but not in Google?", "The Indexability Checker finds technical blocks only. Google can still leave out a page it considers duplicate, thin or not worth crawling, and Google Search Central's recrawl page says that requesting a crawl does not guarantee inclusion in search results. The URL Inspection tool in Google Search Console shows Google's own reason for a verified site."],
          ["Can a page blocked by robots.txt still be indexed?", "Yes. Google Search Central says the URL of a page blocked by robots.txt can still appear in search results, without a description, for example when other pages link to it. To keep a page out of Google, allow crawling and add noindex, or put the page behind a password."],
          ["Why does noindex not work on a page blocked by robots.txt?", "A crawler that is blocked by robots.txt never fetches the page, so it never reads the noindex rule. Google Search Central states that for noindex to be effective, the page must not be blocked by robots.txt. The Indexability Checker reports both problems when it finds them."],
          ["What if the canonical points elsewhere?", "The page can still be crawled, but a canonical tag that points to another address asks search engines to index that address in place of this one. That is correct for duplicates such as tracking URLs and a problem for a page you want to rank. Passive Array's Canonical Tag Checker shows the canonical in more detail."],
          ["Should I check GPTBot, ClaudeBot and PerplexityBot too?", "Yes, if visibility in AI search matters. robots.txt rules are matched per crawler, so a site can allow Googlebot and block GPTBot, ClaudeBot or PerplexityBot with a separate group. The Indexability Checker applies the group for the crawler you choose, and Passive Array's AI Crawler Access Checker tests robots.txt against 17 AI bots at once."],
        ],
      },
    },
    {
      slug: "sitemap-finder", name: "Sitemap Finder", kind: "F", button: "Find sitemaps",
      lead: "Find the XML sitemap of any website by reading its robots.txt and testing the common sitemap locations.",
      fields: [{ id: "domain", label: "Website", type: "text", placeholder: "example.com" }],
      test: { domain: "passivearray.com" },
      run: function (v, ctx) {
        var start = PA.needUrl(v.domain, "a website");
        return ctx.page(start, { noBody: true }).then(function (home) {
          var base = origin(home.url);
          return ctx.page(base + "/robots.txt", { accept: "text/plain,*/*" }).then(function (r) { return r; }, function () { return null; }).then(function (rb) {
            var declared = [];
            if (rb && rb.status === 200 && !/<html[\s>]/i.test(rb.body.slice(0, 500))) rb.body.split(/\r?\n/).forEach(function (l) { var m = l.match(/^\s*sitemap\s*:\s*(\S+)/i); if (m) { var a = PA.abs(m[1], base + "/"); if (a) declared.push(a); } });
            declared = PA.uniq(declared).slice(0, 20);
            var guesses = COMMON_SITEMAPS.map(function (p) { return base + p; }).filter(function (u) { return declared.indexOf(u) < 0; });
            var all = declared.concat(guesses);
            return ctx.statuses(all).then(function (rs) {
              rs.forEach(function (r, i) { r.declared = i < declared.length; });
              var seen = {};
              var found = rs.filter(function (r) { if (r.error || r.status !== 200 || !/xml|text\/plain|gzip|octet-stream/i.test(r.type) || seen[r.finalUrl]) return false; seen[r.finalUrl] = 1; return true; });
              return PA.pool(found.slice(0, 6), 3, function (r) {
                if (/\.gz$/i.test(r.finalUrl)) return { kind: "Compressed (.gz)", count: "" };
                return ctx.page(r.finalUrl, { accept: "application/xml,text/xml,text/plain,*/*" }).then(function (pg) { var s = PA.sitemapUrls(pg.body); return { none: !s.isIndex && !s.urls.length, kind: s.isIndex ? "Sitemap index" : /^\s*</.test(pg.body) ? "URL sitemap" : "Text sitemap", count: s.isIndex ? plural(s.sitemaps.length, "sitemap") : plural(s.urls.length, "URL") + (pg.truncated ? " or more" : "") }; });
              }).then(function (info) {
                var keep = found.map(function (r, i) { return { r: r, x: info[i] || { kind: "Not opened", count: "" } }; }).filter(function (o) { return !o.x.none; });
                var deadDeclared = rs.filter(function (r) { return r.declared && (r.error || r.status !== 200); });
                var checks = [
                  declared.length ? ["pass", "robots.txt declares " + plural(declared.length, "sitemap") + "."] : ["warn", rb && rb.status === 200 ? "robots.txt has no Sitemap line." : "No robots.txt file was found.", "Add a line such as Sitemap: " + base + "/sitemap.xml so every crawler can find it."],
                ];
                deadDeclared.forEach(function (r) { checks.push(["fail", "A sitemap declared in robots.txt does not load: " + r.url + " (" + (r.error || "status " + r.status) + ")."]); });
                if (keep.some(function (o) { return !o.r.declared; })) checks.push(["info", "At least one sitemap was found by testing common paths and is not declared in robots.txt."]);
                return [
                  { verdict: keep.length ? ["ok", plural(keep.length, "sitemap") + " found", "Listed below with what each one contains."] : ["warn", "No sitemap found", "Nothing in robots.txt and nothing at the " + COMMON_SITEMAPS.length + " usual paths. The site may have no sitemap, or keep it at a custom address."] },
                  { title: "Sitemaps", csv: "sitemaps.csv", empty: "No sitemap found.", table: { head: ["Sitemap", "Found via", "Type", "Contains"], rows: keep.map(function (o) { return [{ href: o.r.finalUrl, text: o.r.finalUrl }, o.r.declared ? "robots.txt" : "Common path", o.x.error ? "Could not be read" : o.x.kind, o.x.error ? "" : o.x.count]; }) } },
                  { title: "Checks", checks: checks },
                  { note: (found.length > 6 ? "The first 6 sitemaps were opened to count their entries; the rest are listed as Not opened. " : "") + "Paths tested on " + base + ": " + COMMON_SITEMAPS.join(", ") },
                ];
              });
            });
          });
        });
      },
      checkedOn: "2026-12-20",
      guideUpdated: "December 2026 against the Sitemaps protocol, RFC 9309 (Robots Exclusion Protocol) and Google Search Central's guide to building and submitting a sitemap",
      guideSources: [
        { name: "sitemaps.org: Sitemaps XML format", url: "https://www.sitemaps.org/protocol.html" },
        { name: "RFC 9309: Robots Exclusion Protocol", url: "https://www.rfc-editor.org/rfc/rfc9309.html" },
        { name: "Google Search Central: Build and submit a sitemap", url: "https://developers.google.com/search/docs/crawling-indexing/sitemaps/build-sitemap" },
      ],
      guide: {
        about: [
          "An XML sitemap lists the pages a site wants crawled. There is no fixed address for it, so finding one means looking where sites usually put it. This tool reads the Sitemap lines in robots.txt, which is the standard way to declare one, and then tests a list of common paths such as /sitemap.xml, /sitemap_index.xml and /wp-sitemap.xml.",
          "For each sitemap that loads it reports whether it is a sitemap index or a list of URLs, and how many entries it holds. It is useful for checking your own setup and for studying how a competitor's site is organised. A sitemap at an unusual address that is only submitted in Search Console cannot be found from outside.",
        ],
        how: [
          "Type a website: a domain such as example.com or any address on the site. The tool follows redirects from the home page to find the real origin first.",
          "Press Find sitemaps. It reads robots.txt, then checks 14 common sitemap paths in one go.",
          "Read the table: each sitemap that loads is listed with how it was found, whether it is a sitemap index or a list of URLs, and how many entries it holds.",
          "Check the list under Checks. A sitemap declared in robots.txt that does not load is marked as a failure, and one found only at a common path is flagged so you can declare it.",
        ],
        sections: [
          {
            h: "How does the tool find a sitemap?",
            p: [
              "First it reads robots.txt. The [Sitemaps protocol](https://www.sitemaps.org/protocol.html) says you can specify the location of the sitemap using a robots.txt file by adding a line with the full URL, such as Sitemap: https://www.example.com/sitemap.xml, and that the line is independent of any user agent group. The robots.txt standard, [RFC 9309](https://www.rfc-editor.org/rfc/rfc9309.html), leaves room for it: crawlers may interpret other records that are not part of the robots.txt protocol, and it names Sitemaps as the example.",
              "Then it tests 14 common paths, such as /sitemap.xml, /sitemap_index.xml and /wp-sitemap.xml, all at once. A path counts only if it answers 200 with an XML, plain text or compressed file type, so an HTML error page served with status 200 is not mistaken for a sitemap. Each sitemap found is opened to tell an index from a URL list and to count its entries; the first six are opened, and any beyond that are listed as Not opened.",
              "Two real results from December 2026:",
            ],
            table: {
              head: ["Site", "Found", "What robots.txt declares"],
              rows: [
                ["passivearray.com", "1 sitemap index holding 3 sitemaps", "The same index, at /sitemap.xml"],
                ["wordpress.org", "9 sitemaps: 5 indexes, 1 news sitemap with 1 URL, and 3 not opened", "All 9, one per section of the site"],
              ],
            },
            after: ["wordpress.org keeps a separate sitemap for each section, such as /plugins/, /themes/ and /news/, and lists every one in robots.txt, so nothing depends on guessing paths."],
          },
          {
            h: "Does every site need a sitemap, and where should it live?",
            p: [
              "A sitemap helps search engines find pages, but it is only a suggestion. Google's [guide to building and submitting a sitemap](https://developers.google.com/search/docs/crawling-indexing/sitemaps/build-sitemap) says submitting a sitemap is merely a hint: it doesn't guarantee that Google will download the sitemap or use it for crawling URLs on the site. Small sites whose pages are all reachable through internal links are usually crawled well without one; large sites, new sites with few links and sites with deep or orphaned pages gain the most.",
              "Location matters more than the file name. The Sitemaps protocol says the location of a sitemap file determines the set of URLs that can be included in it, so a sitemap at /catalog/sitemap.xml can only list URLs that start with /catalog/. Keeping it at the root avoids that limit, and declaring it in robots.txt means every crawler that reads robots.txt can find it, not only the search engines where you submitted it.",
            ],
          },
          {
            h: "What should you check inside a sitemap?",
            p: [
              "Size comes first. A single sitemap can hold no more than 50,000 URLs and must be no larger than 50MB uncompressed, per both the protocol and Google; a larger site splits its URLs across several sitemaps and lists them in a sitemap index, which is what both example sites above do.",
              "Then accuracy. List only canonical URLs that return 200 and that you want indexed, not redirects, error pages or pages marked noindex. Google says it ignores the priority and changefreq values, and uses the lastmod value only if it is consistently and verifiably accurate, so set lastmod to the date the page content really changed, or leave it out.",
              "Finally, keep robots.txt and the sitemap in step. A Sitemap line that points to a missing file wastes a crawler's request and hides the sitemap you meant to share; this tool reports that as a failure.",
            ],
          },
        ],
        faq: [
          ["Where should a sitemap be located?", "Anywhere on the site, though the root is the convention. What matters is that robots.txt declares it or it is submitted in Search Console and Bing Webmaster Tools."],
          ["What is a sitemap index?", "A sitemap that lists other sitemaps. Large sites use one because a single sitemap is limited to 50,000 URLs and 50 MB uncompressed."],
          ["Does every site need a sitemap?", "Small sites with good internal linking are crawled fine without one. A sitemap helps most on large sites, new sites with few links and sites with pages that are hard to reach."],
          ["Why does the tool find no sitemap when I know one exists?", "It is probably at an unusual address and only submitted in Search Console, which cannot be seen from outside. Add a Sitemap line to robots.txt with its full URL and run the tool again."],
          ["Can a sitemap list URLs on another domain?", "Only with proof that you control both. The Sitemaps protocol allows it when the other host's robots.txt declares the sitemap, which is how one sitemap host can serve several sites."],
        ],
      },
    },
    {
      slug: "sitemap-url-extractor", name: "Sitemap URL Extractor", kind: "F", button: "Extract URLs",
      lead: "Extract every URL from an XML sitemap or sitemap index, with lastmod dates. Reads up to 20 child sitemaps. Copy the list or download CSV. Free, no sign-up.",
      fields: [
        { id: "sitemap", label: "Sitemap URL", hint: "an index is followed for up to 20 child sitemaps", type: "url", placeholder: "https://example.com/sitemap.xml" },
        { id: "filter", label: "Only URLs containing", hint: "optional", type: "text", half: true, placeholder: "/blog/" },
      ],
      test: { sitemap: "https://passivearray.com/sitemap.xml" },
      run: function (v, ctx) {
        return loadSitemap(ctx, v.sitemap, 20).then(function (sm) {
          var f = v.filter.trim().toLowerCase(), seen = {}, dupes = 0;
          var urls = sm.urls.filter(function (u) { if (seen[u.loc]) { dupes++; return false; } seen[u.loc] = 1; return !f || u.loc.toLowerCase().indexOf(f) > -1; });
          var dirs = PA.count(urls.map(function (u) { try { var p = new URL(u.loc).pathname.split("/").filter(Boolean); return p.length > 1 ? "/" + p[0] + "/" : "/ (top level)"; } catch (e) { return "(invalid)"; } })).slice(0, 12);
          var dated = urls.filter(function (u) { return u.lastmod; }), newest = dated.map(function (u) { return u.lastmod; }).sort().pop() || "";
          return [
            { stats: [["URLs", fmt(urls.length)], ["Sitemaps read", sm.files.length], ["With lastmod", fmt(dated.length)], ["Newest lastmod", newest ? newest.slice(0, 10) : "None"], ["Duplicates removed", dupes]] },
            sm.notes.length ? { title: "Notes", checks: sm.notes } : null,
            { title: "URLs by section", bars: dirs.map(function (d) { return [d[0], d[1]]; }) },
            { title: "URLs" + (urls.length > 1000 ? " (first 1,000 shown, the plain list has all)" : ""), csv: "sitemap-urls.csv", empty: "No URLs matched.", table: { head: ["URL", "Last modified", "Sitemap"], rows: urls.slice(0, 1000).map(function (u) { return [{ href: u.loc, text: u.loc }, u.lastmod, u.source.replace(/^https?:\/\/[^\/]+/, "")]; }) } },
            { title: "Plain URL list", code: urls.map(function (u) { return u.loc; }).join("\n") || "(none)", download: "sitemap-urls.txt" },
          ];
        });
      },
      guideUpdated: "December 2026 against the sitemaps.org protocol and Google Search Central documentation on building, submitting and splitting large sitemaps",
      guideSources: [
        { name: "sitemaps.org protocol", url: "https://www.sitemaps.org/protocol.html" },
        { name: "Google Search Central: Build and submit a sitemap", url: "https://developers.google.com/search/docs/crawling-indexing/sitemaps/build-sitemap" },
      ],
      guide: {
        about: [
          "The Sitemap URL Extractor is a free Passive Array tool, with no sign-up, that downloads an XML sitemap and lists every page address inside it. For each URL it shows the lastmod date and the sitemap file the URL came from, in a table you can download as CSV, and it adds a plain list with one URL per line to copy or download as a text file. Passive Array's server fetches the sitemap when you press Extract URLs and stores nothing.",
          "A sitemap index is a sitemap whose entries are other sitemaps, used by sites with more pages than one file can hold. When the address you enter is a sitemap index, the Sitemap URL Extractor opens the first 20 child sitemaps it lists, four at a time, and merges their URLs into one list with repeated addresses removed. Plain text sitemaps, which the sitemaps.org protocol allows as one URL per line, are read as well.",
          "Site owners use the extracted list as a crawl list after a migration, to confirm every old address now redirects, or to compare the pages the CMS puts in its sitemap with the pages they expect to exist. SEOs run the Sitemap URL Extractor on competitor sites: filter by /blog/ to count published articles, sort the CSV by Last modified in a spreadsheet to see which pages changed recently, and use URLs by section to see where a site puts its effort.",
        ],
        how: [
          "Enter the sitemap address in the Sitemap URL field. If you enter only a domain, such as example.com, the tool tries /sitemap.xml on it. If the sitemap lives at another address, find it first with the Sitemap Finder.",
          "Optionally type part of an address into Only URLs containing, such as /blog/ or /products/, to keep only the matching URLs. Upper and lower case are treated alike.",
          "Press Extract URLs. A sitemap index takes longer than a single file, and a progress line counts the child sitemaps as they are read.",
          "Read the summary figures and any Notes, then the URLs by section chart to see how the pages divide across the site.",
          "Copy the plain list, download it as a text file, or download the table as CSV.",
        ],
        sections: [
          {
            h: "What does the Sitemap URL Extractor show?",
            p: ["The Sitemap URL Extractor shows five summary figures, a chart and two lists. Each one answers a different question about the sitemap:"],
            list: [
              "URLs: unique addresses left after repeated addresses are removed and your filter is applied.",
              "Sitemaps read: how many files were opened, counting the index itself. A child sitemap that failed to load is not counted, and the Notes name it.",
              "With lastmod and Newest lastmod: how many entries carry a last modified date, and the latest of those dates. A newest date months old on a site that publishes every week suggests the dates are not maintained.",
              "Duplicates removed: addresses listed more than once, often because they sit in two child sitemaps. Duplicates do not affect this list, but they show that the sitemap generator repeats pages.",
              "URLs by section: the 12 largest groups of addresses by first folder. /blog/post-name/ counts under /blog/, while the home page and a page one level deep, such as /about/, count as top level.",
              "URLs table: each address with its lastmod date and source sitemap. The table and its CSV download hold the first 1,000 URLs.",
              "Plain URL list: every address, one per line, with no 1,000-row limit. Use the plain list, or its text download, for large sitemaps.",
            ],
          },
          {
            h: "How do you check a sitemap's URLs against the sitemap rules?",
            p: ["The Sitemap URL Extractor shows what the file contains. With the list in front of you, check it against the sitemaps.org protocol and Google's sitemap documentation:"],
            list: [
              "Full addresses on the same site. Google asks for fully qualified, absolute URLs, such as https://www.example.com/mypage.html rather than /mypage.html, and the protocol says listed URLs must use the same protocol and host as the sitemap.",
              "Only pages you want in search results. Google's documentation says to include the URLs you want to see in its results and, when several URLs lead to the same content, to list only the one you prefer. Redirecting addresses, parameter variants and duplicates do not belong.",
              "Honest lastmod dates. The protocol says lastmod is the date the page was last modified, not the date the sitemap was generated, in W3C Datetime format such as 2026-12-15. Google says it uses lastmod when the value is consistently and verifiably accurate.",
              "Size. One sitemap file can hold up to 50,000 URLs and be up to 50 MB (52,428,800 bytes) uncompressed, under both the sitemaps.org protocol and Google's rules. A larger site splits its pages across several sitemaps and lists them in a sitemap index, which can list up to 50,000 sitemaps. Google accepts up to 500 sitemap index files per site in Search Console and does not support nested indexes, meaning an index that lists another index.",
              "No priority or changefreq to worry about. Google's documentation says it ignores both values, which is why the Sitemap URL Extractor does not show them.",
            ],
          },
          {
            h: "What are the limits of the Sitemap URL Extractor?",
            p: ["The Sitemap URL Extractor reads sitemaps as they are served and does not request the listed pages. To find out whether each page loads, paste the plain list into the HTTP Status Code Checker, or give the same sitemap address to the Sitemap Status Checker, which requests the URLs in batches and flags redirects, errors and noindex headers. The extractor itself works within these limits:"],
            list: [
              "1.5 MB per file. A larger file is read up to 1.5 MB, so a sitemap near the 50 MB limit shows only part of its URLs, and the Notes say the file was cut off.",
              "20 child sitemaps. Only the first 20 sitemaps in an index are opened, and the Notes give the total the index lists.",
              "No nested indexes. A child sitemap that is itself an index is read, but the sitemaps it lists are not opened. Google does not support nested indexes either.",
              "No .gz files. The sitemaps.org protocol allows gzip compression, but a compressed sitemap stops the run with an error. Check whether the CMS also publishes an uncompressed copy, often at the same address without .gz, and enter that.",
              "Status 200 only. Redirects are followed, but a sitemap address that ends in an error such as 404 or 403 stops the run, and a child sitemap that fails is listed in the Notes.",
              "Time and volume. Each file must load within about 9 seconds, and each connection can make 600 live fetches an hour, shared with the other live checks on Passive Array. A sitemap index with 20 child sitemaps uses 21.",
            ],
          },
        ],
        faq: [
          ["How do I find a website's sitemap?", "Look for a Sitemap: line in the site's robots.txt file, which the sitemaps.org protocol defines for pointing crawlers to a sitemap, then try common addresses such as /sitemap.xml and /sitemap_index.xml. If you enter only a domain, the Sitemap URL Extractor tries /sitemap.xml itself. The Sitemap Finder on Passive Array reads robots.txt and tests the common paths in one go, and the extractor then lists every URL in the sitemap you pick."],
          ["Does a URL in a sitemap mean Google has indexed it?", "No. Google Search Central calls submitting a sitemap merely a hint: it does not guarantee that Google downloads the sitemap or uses it to crawl the URLs in it. To see whether Google has indexed a page on your own site, use URL Inspection or the Page indexing report in Google Search Console."],
          ["What is lastmod used for?", "The lastmod tag records when a page last changed. Google's documentation says it uses lastmod when the value is consistently and verifiably accurate, so a sitemap that stamps every page with today's date gives Google nothing useful."],
          ["Why are there fewer URLs than I expected?", "The sitemap index may list more than 20 child sitemaps, a file may exceed the 1.5 MB read limit, a child sitemap may have failed to load, or the site may not list every page in its sitemap. The Notes above the table say when one of the first three applies."],
          ["Can I export sitemap URLs to Excel or Google Sheets?", "Yes. Download CSV saves the URL table, with lastmod and source sitemap, as a file that Excel and Google Sheets open. The table holds the first 1,000 URLs, so for a larger sitemap download the plain list as a text file, which has every URL."],
        ],
      },
    },
    {
      slug: "sitemap-status-checker", name: "Sitemap Status Checker", kind: "F", button: "Check sitemap URLs",
      lead: "Request the URLs in a sitemap and flag any that redirect, return an error or send a noindex header. Checks up to 100 URLs per run.",
      fields: [
        { id: "sitemap", label: "Sitemap URL", type: "url", placeholder: "https://example.com/sitemap.xml" },
        { id: "limit", label: "URLs to check", hint: "100 at most per run", type: "select", half: true, value: "50", options: ["25", "50", "100"] },
        { id: "offset", label: "Start at URL number", hint: "to continue a long sitemap", type: "number", half: true, value: "1", min: 1 },
      ],
      test: { sitemap: "https://passivearray.com/sitemap.xml", limit: "25" },
      run: function (v, ctx) {
        var limit = PA.clamp(PA.num(v.limit, 50), 1, 100), from = Math.max(1, Math.round(PA.num(v.offset, 1)));
        return loadSitemap(ctx, v.sitemap, 5).then(function (sm) {
          var all = PA.uniq(sm.urls.map(function (u) { return u.loc; })), list = all.slice(from - 1, from - 1 + limit).filter(function (u) { return PA.url(u); });
          if (!list.length) throw new Error(all.length ? "The sitemap has " + all.length + " URLs, so there is nothing at position " + from + "." : "No URLs were found in that sitemap.");
          return ctx.statuses(list, { ua: "googlebot" }).then(function (rs) {
            var kind = function (r) { return r.error ? "Error" : r.hops ? "Redirect" : r.status !== 200 ? "Error" : /noindex|none/i.test(r.robots || "") ? "Noindex" : "OK"; };
            var n = function (k) { return rs.filter(function (r) { return kind(r) === k; }).length; };
            var rank = { Error: 0, Redirect: 1, Noindex: 2, OK: 3 }, bd = { Error: "bad", Redirect: "warn", Noindex: "warn", OK: "ok" };
            var rows = rs.map(function (r) { var k = kind(r); return [{ badge: bd[k], text: k }, r.error ? short(r.error, 60) : firstStatus(r) + " " + meaning(firstStatus(r)), link(r.url, 80), r.hops ? link(r.finalUrl, 60) : "", r.error ? "" : fmt(r.ms) + " ms"]; }).sort(function (a, b) { return rank[a[0].text] - rank[b[0].text]; });
            var bad = n("Error") + n("Redirect") + n("Noindex");
            return [
              { stats: [["URLs in sitemap", fmt(all.length)], ["Checked", rs.length], ["200 OK", n("OK")], ["Redirects", n("Redirect")], ["Errors", n("Error")], ["Noindex header", n("Noindex")]] },
              { verdict: bad ? ["warn", plural(bad, "URL needs", "URLs need") + " attention", "A sitemap should list only final, indexable addresses that answer 200."] : ["ok", "Clean", "Every URL checked answers 200 without redirecting."] },
              { title: "Results", csv: "sitemap-status.csv", table: { head: ["Result", "Status", "URL", "Redirects to", "Time"], rows: rows } },
              { note: "Checked URLs " + from + " to " + (from + rs.length - 1) + " of " + fmt(all.length) + ". " + sm.notes.map(function (c) { return c[1]; }).join(" ") + " Noindex is read from the X-Robots-Tag header only. Page bodies are not downloaded." },
            ];
          });
        });
      },
      guideUpdated: "December 2026 against Google Search Central's Build and submit a sitemap, HTTP status codes and robots meta tag pages (checked December 23, 2026)",
      guide: {
        about: [
          "The Sitemap Status Checker is a free Passive Array tool, with no sign-up, that reads an XML sitemap, requests the URLs listed in it and gives each one of four results: OK, Redirect, Error or Noindex. A sitemap should list only the final, indexable address of each page. Google Search Central's Build and submit a sitemap page asks for the URLs you want to see in Google's search results and says Google generally shows canonical URLs there, so an entry that redirects, fails or carries noindex works against the sitemap's purpose.",
          "Each run checks 25, 50 or 100 URLs, starting at the URL number you choose, so a long sitemap can be worked through in batches. Passive Array's server requests each URL with the Googlebot desktop user agent string, follows up to 8 redirects and reads only the status code and the headers. The page body is discarded unread, so a noindex rule is detected only in the X-Robots-Tag HTTP header, not in a robots meta tag in the HTML.",
          "The result starts with six figures: URLs in sitemap, Checked, 200 OK, Redirects, Errors and Noindex header. A verdict follows, Clean or the number of URLs that need attention, then a Results table with each URL's result, first status code, redirect target and response time, with problems listed first. The table downloads as a CSV file.",
        ],
        how: [
          "Enter the full address of the sitemap, such as https://example.com/sitemap.xml. If you enter only a domain, the Sitemap Status Checker adds /sitemap.xml.",
          "Choose URLs to check: 25, 50 or 100. The default is 50.",
          "Leave Start at URL number at 1 for the first batch. For the next batch, enter the number after the last URL checked, for example 101 after a run of 100.",
          "Press Check sitemap URLs and read the verdict and the six figures.",
          "Work through the Results table from the top, where the Error, Redirect and Noindex rows are listed, and download the CSV file to share the list with whoever maintains the sitemap.",
        ],
        sections: [
          {
            h: "What do OK, Redirect, Error and Noindex mean in the Sitemap Status Checker?",
            p: ["The Sitemap Status Checker gives every checked URL one result, decided in this order by the tool's code:"],
            list: [
              "Error: the request failed, or the URL answered a status other than 200 without redirecting, such as 404, 410, 403 or 500. A failed request means no answer within 9 seconds, a redirect loop, more than 8 redirects or a domain that does not resolve. The Status column shows the code or the reason.",
              "Redirect: the URL answered with a redirect such as 301, 302 or 308, whatever the final address returned. The Status column shows the first status code and the Redirects to column shows the final address.",
              "Noindex: the URL answered 200 at its own address, but its X-Robots-Tag header contains noindex or none. Google's robots meta tag documentation says none is equivalent to noindex, nofollow. The word is matched anywhere in the header, so a rule for one crawler, such as googlebot: noindex, also counts.",
              "OK: the URL answered 200 at its own address, with no redirect and no noindex in the X-Robots-Tag header.",
            ],
          },
          {
            h: "Why should a sitemap list only URLs that answer 200?",
            p: [
              "A sitemap should list only URLs that answer 200 at their own address, because a sitemap tells Google which pages you want in search results. Google Search Central's Build and submit a sitemap page asks for fully qualified, absolute URLs of those pages. A redirecting entry names an address you do not want shown, an entry with noindex asks Google to index a page that tells Google not to, and an entry that returns 404 or 410 names a page Google will not index: Google's HTTP status codes page says Google does not index URLs that return a 4xx status code and removes indexed URLs that start to return one.",
              "A clean sitemap removes mixed signals, but it does not make Google index anything. The Build and submit a sitemap page calls submitting a sitemap merely a hint that does not guarantee Google downloads the sitemap or uses it to crawl the URLs in it.",
            ],
          },
          {
            h: "What does Google say about sitemap size, lastmod, priority and changefreq?",
            p: ["Google Search Central's Build and submit a sitemap page, checked on December 23, 2026, sets these rules. The Sitemap Status Checker tests status codes only, so use the Sitemap URL Extractor to see each URL's lastmod value."],
            list: [
              "Size: one sitemap is limited to 50 MB uncompressed or 50,000 URLs. A longer list must be split into several sitemaps.",
              "URLs: use fully qualified, absolute URLs, such as https://www.example.com/page/, not relative paths.",
              "lastmod: Google uses the lastmod value if it is consistently and verifiably accurate, and the value should reflect the last significant update to the page.",
              "priority and changefreq: Google ignores both values.",
              "Submission: a sitemap is a hint, not a guarantee that Google crawls or indexes the URLs in it.",
            ],
          },
          {
            h: "How many URLs does the Sitemap Status Checker check?",
            p: [
              "The Sitemap Status Checker checks up to 100 URLs per run: 25, 50 or 100, as set in URLs to check, starting at the number in Start at URL number. The URLs in sitemap figure counts every unique URL the tool read, and the note under the table names the range checked, for example URLs 1 to 25 of 469.",
              "Passive Array's server sends the URLs in groups of 10, two groups at a time, and allows each URL up to 12 seconds including redirects. Each connection can make 600 requests an hour to Passive Array's live checks, shared across the tools. A run of 100 URLs uses 10 of them, plus one for each sitemap file read, so a sitemap at Google's limit of 50,000 URLs would need 500 runs. For a large site, check the sections that matter most one child sitemap at a time.",
            ],
          },
          {
            h: "Example: the Passive Array sitemap on December 23, 2026",
            p: ["Checked with the Sitemap Status Checker on December 23, 2026, with the tool's sample settings (https://passivearray.com/sitemap.xml, 25 URLs, starting at URL 1), the Passive Array sitemap turned out to be a sitemap index with 3 child sitemaps holding 469 unique URLs. All 25 URLs checked answered 200 OK at their own address, with 0 redirects, 0 errors and 0 noindex headers, so the verdict was Clean: every URL checked answers 200 without redirecting."],
          },
          {
            h: "What are the limits of the Sitemap Status Checker?",
            p: ["The Sitemap Status Checker tests the status of sitemap URLs, not everything that decides whether a page is indexed. Its limits:"],
            list: [
              "Headers only. A noindex in a robots meta tag, a canonical tag that points elsewhere and thin content are not detected, because page bodies are not read. The Meta Robots Tag Checker and the Canonical Tag Checker read the HTML of one page.",
              "Five child sitemaps. For a sitemap index, only the first 5 child sitemaps are read, and the note says how many the index lists. Enter a later child sitemap directly to check it.",
              "URL numbers in an index can shift. Child sitemaps are read four at a time and their URLs are combined in the order the files finish loading, so the same URL number can point to a different URL on the next run. To work through a large site in batches, enter each child sitemap directly.",
              "1.5 MB per file. Each sitemap file is read up to 1.5 MB, far below Google's 50 MB limit. URLs past that point are not counted, and the note says so.",
              "XML and plain text only. A sitemap compressed with gzip (.gz) stops the run or is reported as unreadable, and RSS or Atom feeds are not read. A plain text sitemap with one URL per line is read.",
              "Not the real Googlebot. Requests come from Passive Array's server with Googlebot's user agent string, not from Google's IP addresses, and robots.txt is not read. A server that blocks unverified bots can answer Error where the real Googlebot gets 200.",
            ],
          },
        ],
        faq: [
          ["How do I fix a redirecting URL in a sitemap?", "Replace the entry with the final address shown in the Redirects to column, once that address answers 200. Sitemaps are usually written by the CMS or a plugin, so the lasting fix is often a setting, such as the site address (http or https, www or not) or the trailing slash form, that makes the generator write the old address."],
          ["Should 404 pages be removed from a sitemap?", "Yes. Google Search Central says Google does not index URLs that return a 4xx status code, so a 404 or 410 entry only asks Google to fetch a page it will not index. Remove the entry, restore the page, or replace the entry with the page's new address if the page moved."],
          ["Can the Sitemap Status Checker check a sitemap index?", "Yes. The Sitemap Status Checker opens the first 5 child sitemaps of an index, combines their URLs, removes duplicates and checks the batch you choose. For a section beyond the fifth child sitemap, or for URL numbers that stay the same between runs, enter that child sitemap's address directly."],
          ["Why does a URL show Error when it opens in my browser?", "Some servers and firewalls refuse a crawler user agent that does not come from Google's IP addresses, or answer too slowly. The Sitemap Status Checker waits up to 9 seconds per request and 12 seconds per URL including redirects. The Googlebot Simulator shows what a crawler user agent and a browser each receive from the same URL."],
          ["Does a clean sitemap mean my pages are indexed?", "No. Google Search Central calls a sitemap merely a hint, and indexing depends on the page itself, its canonical and other signals. To see what Google has indexed on a site you have verified, use the Page indexing report or URL Inspection in Google Search Console."],
        ],
      },
    },
    {
      slug: "googlebot-simulator", name: "Googlebot Simulator", kind: "F", button: "Fetch as crawler",
      lead: "Fetch a page with the user agent of Googlebot, Bingbot or an AI crawler and compare what it receives with what a normal browser gets.",
      fields: [
        { id: "url", label: "Page URL", type: "url", placeholder: "https://example.com/page/" },
        { id: "ua", label: "Crawler", type: "select", half: true, value: "googlebot-mobile", options: [["googlebot-mobile", "Googlebot smartphone"], ["googlebot", "Googlebot desktop"], ["bingbot", "Bingbot"], ["gptbot", "GPTBot (OpenAI)"], ["claudebot", "ClaudeBot (Anthropic)"], ["perplexitybot", "PerplexityBot"]] },
      ],
      test: { url: TEST_URL }, live: true,
      run: function (v, ctx) {
        var url = PA.needUrl(v.url), label = { "googlebot-mobile": "Googlebot smartphone", googlebot: "Googlebot desktop", bingbot: "Bingbot", gptbot: "GPTBot", claudebot: "ClaudeBot", perplexitybot: "PerplexityBot" }[v.ua] || "Crawler";
        function facts(pg) {
          var d = pg.doc, f = { status: pg.status, final: pg.url, hops: pg.chain.length - 1, type: pg.type || "(none)", bytes: pg.bytes, ms: pg.ms, xrobots: pg.headers["x-robots-tag"] || "(none)", vary: pg.headers.vary || "(none)", cache: pg.headers["cache-control"] || "(none)", server: pg.headers.server || "(none)", title: "(not HTML)", robots: "(not HTML)", canonical: "(not HTML)", h1: "(not HTML)", words: 0, links: 0, images: 0, noindex: /noindex|none/i.test(pg.headers["x-robots-tag"] || "") };
          if (d) { var r = P.robots(d, pg.headers); f.title = P.title(d) || "(missing)"; f.robots = r.meta || "(none)"; f.noindex = r.noindex; f.canonical = P.canonicals(d, pg.url)[0] || "(none)"; f.h1 = P.headings(d).filter(function (h) { return h.level === 1; }).map(function (h) { return h.text; }).join(" | ") || "(none)"; f.words = PA.words(P.text(d)).length; f.links = P.links(d, pg.url).length; f.images = P.images(d, pg.url).length; }
          return f;
        }
        var grab = function (ua) { return ctx.page(url, { ua: ua }).then(facts, function (e) { return { error: e.message }; }); };
        return Promise.all([grab(v.ua || "googlebot-mobile"), grab("chrome")]).then(function (two) {
          var a = two[0], b = two[1];
          if (a.error && b.error) throw new Error(a.error);
          if (a.error) return [{ verdict: ["bad", "Crawler blocked", label + " could not fetch the page (" + a.error + ") while a browser user agent got status " + b.status + "."] }];
          var rowsDef = [["Status code", "status"], ["Final URL", "final"], ["Redirects", "hops"], ["Content type", "type"], ["Title", "title"], ["H1", "h1"], ["Meta robots", "robots"], ["X-Robots-Tag", "xrobots"], ["Canonical", "canonical"], ["Words of visible text", "words"], ["Links", "links"], ["Images", "images"], ["HTML size", "bytes"], ["Cache-Control", "cache"], ["Vary", "vary"], ["Server", "server"]];
          var show = function (k, x) { return x.error ? "(failed)" : k === "bytes" ? PA.bytes(x[k]) : k === "words" || k === "links" || k === "images" ? fmt(x[k]) : String(x[k]); };
          var differs = function (k) { if (b.error) return false; if (k === "bytes") return Math.abs(a.bytes - b.bytes) > Math.max(2000, b.bytes * 0.1); if (k === "words") return Math.abs(a.words - b.words) > Math.max(20, b.words * 0.1); if (k === "links" || k === "images") return Math.abs(a[k] - b[k]) > 3; return a[k] !== b[k]; };
          var skip = { cache: 1, server: 1, vary: 1 }, diffs = rowsDef.filter(function (r) { return !skip[r[1]] && differs(r[1]); });
          var checks = [];
          checks.push(a.status === 200 ? ["pass", label + " receives 200 OK."] : ["fail", label + " receives status " + a.status + " (" + meaning(a.status) + ")."]);
          if (a.status === 403 || a.status === 429 || a.status === 503) checks.push(["warn", "That status often comes from a firewall or bot protection rule. Real crawler traffic may be treated the same way.", "Check your CDN or security plugin for rules that match this user agent."]);
          checks.push(a.noindex ? ["fail", "The response tells the crawler not to index the page (noindex)."] : ["pass", "No noindex for this crawler."]);
          if (b.error) checks.push(["info", "The comparison request with a browser user agent failed: " + b.error]);
          else if (!diffs.length) checks.push(["pass", "The crawler and a browser receive the same page: same status, title, robots rules and roughly the same content."]);
          else diffs.forEach(function (r) { checks.push([/^(status|robots|xrobots|canonical|words)$/.test(r[1]) ? "warn" : "info", r[0] + " differs. " + label + ": " + short(show(r[1], a), 90) + ". Browser: " + short(show(r[1], b), 90) + "."]); });
          if (!/user-agent/i.test(a.vary) && diffs.length) checks.push(["info", "The response changes with the user agent but the Vary header does not list User-Agent, so a shared cache could serve the wrong version."]);
          return [
            { stats: [["Status for " + label, a.status], ["Words received", fmt(a.words)], ["HTML size", PA.bytes(a.bytes)], ["Response time", fmt(a.ms) + " ms"], ["Differences from browser", b.error ? "Not compared" : diffs.length]] },
            { verdict: a.status !== 200 || a.noindex ? ["bad", "Problem", "The crawler does not get an indexable 200 page."] : diffs.length ? ["warn", "Different response", "The server answers this crawler differently from a browser. Review the differences below."] : ["ok", "Same as a browser", "No sign of blocking or user agent based differences."] },
            { title: "What each one received", csv: "crawler-vs-browser.csv", table: { head: ["Item", label, "Chrome browser", "Same?"], rows: rowsDef.map(function (r) { return [r[0], short(show(r[1], a), 140), short(show(r[1], b), 140), b.error ? "" : differs(r[1]) ? { badge: "warn", text: "Different" } : { badge: "ok", text: "Same" }]; }) } },
            { title: "Checks", checks: checks },
            { note: "This sends the crawler's user agent string from our server. It does not come from the crawler's own IP addresses and it does not run JavaScript, so sites that verify crawler IPs may answer differently, and rendered content is not shown." },
          ];
        });
      },
      guideUpdated: "December 2026 against Google Search Central, Googlebot, JavaScript SEO basics and spam policies pages (checked December 22, 2026)",
      guide: {
        about: [
          "The Googlebot Simulator is a free Passive Array tool, with no sign-up, that fetches a page twice, once with the user agent string of a search or AI crawler and once as a Chrome desktop browser, and compares the two responses side by side. A user agent string is the name a client sends in the User-Agent request header. Servers, CDNs and security plugins can use it to answer crawlers differently from people, sometimes on purpose and often by accident. The tool offers six crawlers: Googlebot smartphone (the default), Googlebot desktop, Bingbot, GPTBot from OpenAI, ClaudeBot from Anthropic and PerplexityBot.",
          "The result starts with five figures: the status code the crawler received, the words of visible text, the HTML size, the response time and the number of differences from the browser. A verdict follows (Same as a browser, Different response or Problem), then a table of 16 items for both requests: status code, final URL, redirects, content type, title, H1, meta robots, X-Robots-Tag, canonical, words, links, images, HTML size, Cache-Control, Vary and Server. The table downloads as a CSV file.",
          "Googlebot smartphone is the default because Google primarily indexes the mobile version of content for most sites, so most Googlebot requests come from the mobile crawler, according to Google Search Central's Googlebot page. Googlebot smartphone and Googlebot desktop obey the same robots.txt product token, so robots.txt cannot allow one and block the other.",
        ],
        how: [
          "Enter the full address of the page, including https://.",
          "Choose the crawler to imitate. Keep Googlebot smartphone for Google Search, or pick Bingbot, GPTBot, ClaudeBot or PerplexityBot to test other search and AI crawlers.",
          "Press Fetch as crawler. Passive Array's server requests the page with that user agent and again as Chrome, and stores nothing.",
          "Read the verdict and the Checks list. A status other than 200 or a noindex rule is the first thing to fix.",
          "Review the rows marked Different in the table, and download the CSV file to share the comparison with a developer.",
        ],
        sections: [
          {
            h: "How does the Googlebot Simulator decide that a crawler gets a different page?",
            p: ["The Googlebot Simulator gives the verdict Problem when the crawler gets a status other than 200, or a noindex or none rule in a robots, googlebot or bingbot meta tag or in the X-Robots-Tag header. Status 403, 429 or 503 adds a warning, because those codes often come from a firewall or bot protection rule that would treat real crawler traffic the same way. A difference in status, robots rules, canonical or word count is listed as a warning, and other differences as information. When the response changes with the user agent but the Vary header does not list User-Agent, the tool adds a note that a shared cache could serve the wrong version.", "A row counts as Different only when the gap is larger than normal page to page noise. The thresholds in the tool's code:"],
            list: ["Status code, final URL, redirects, content type, title, H1, meta robots, X-Robots-Tag and canonical: any difference counts.", "Words of visible text: a gap of more than 20 words or more than 10% of the browser's count, whichever is larger.", "HTML size: a gap of more than 2,000 bytes or more than 10% of the browser's HTML size, whichever is larger.", "Links and images: a gap of more than 3.", "Cache-Control, Vary and Server: shown for reference and never counted as differences."],
          },
          {
            h: "Example: the Passive Array home page on December 22, 2026",
            p: ["Checked with the Googlebot Simulator on December 22, 2026, with the default Googlebot smartphone user agent, the Passive Array home page (https://passivearray.com/) returned 200 OK to both the crawler and the Chrome browser, with 0 differences and the verdict Same as a browser. Both requests received the same title, the same H1, the same canonical (https://passivearray.com/), no meta robots tag, no X-Robots-Tag, 2,847 words of visible text, 202 links and 103.8 KB of HTML. The crawler request took 667 ms.", "All three checks passed: Googlebot smartphone receives 200 OK, there is no noindex for this crawler, and the crawler and the browser receive the same page. The Server row read Vercel for both requests, and the Cache-Control row read public, max-age=0, must-revalidate for both."],
          },
          {
            h: "What are the limits of the Googlebot Simulator?",
            p: ["The Googlebot Simulator shows how a server answers a crawler's user agent string. It is not the real Googlebot. Its limits:"],
            list: ["User agent only. Requests come from Passive Array's server, not from Google's IP addresses. Sites that verify crawlers by reverse DNS or by Google's published IP ranges, as Google Search Central recommends, can answer the real Googlebot differently.", "No JavaScript. The tool compares the raw HTML. Google renders pages in a separate phase after crawling, so content added by scripts is missing here. The URL Inspection tool in Google Search Console shows the rendered HTML for sites you have verified.", "One request each, from one location. A CDN or a geo redirect can answer other countries differently.", "Large pages. The tool reads the first 1,500 KB of HTML. Googlebot crawls the first 2 MB of a supported file type, according to Google Search Central.", "robots.txt is not read. The tool fetches the page even when robots.txt blocks the crawler you picked."],
          },
        ],
        faq: [
          ["Is the Googlebot Simulator the same as Google's URL Inspection tool?", "No. The URL Inspection tool in Google Search Console uses the real Googlebot and can show the rendered HTML, but it works only for sites you have verified. The Googlebot Simulator works on any public page and shows the raw response a server gives to a crawler's user agent string, next to the response a browser gets."],
          ["Why would a crawler get a different page from a browser?", "Common causes are bot protection rules, geo or device redirects, dynamic rendering set up for bots, and caches keyed by user agent. Small differences in HTML size are normal, which is why the Googlebot Simulator ignores gaps under 2,000 bytes or 10%. A different status code, robots rule or canonical is not normal and should be fixed."],
          ["Is serving crawlers different content cloaking?", "Google's spam policies define cloaking as presenting different content to users and search engines in order to manipulate rankings and mislead users, for example inserting keywords only when the user agent is a search engine. Content that matches what users see does not fit that definition. If the Googlebot Simulator shows a different title or text for Googlebot, find out why before Google does."],
          ["How do I check that a visitor really is Googlebot?", "The User-Agent header is often spoofed, so Google Search Central recommends a reverse DNS lookup on the request's IP address or a match against Google's published Googlebot IP ranges. The Googlebot Simulator only sends the user agent string. Passive Array's Googlebot IP Verifier checks an IP address taken from your server logs."],
          ["Can I test AI crawlers such as GPTBot and ClaudeBot?", "Yes. The Googlebot Simulator sends the user agent strings of GPTBot from OpenAI, ClaudeBot from Anthropic and PerplexityBot. A 403 or 429 for an AI crawler while the browser gets 200 usually means a firewall or bot management rule blocks requests with that user agent, which stops the crawler from reading the page even when robots.txt allows it."],
        ],
      },
    },
    {
      slug: "text-only-page-viewer", name: "Text-Only Page Viewer", kind: "F", button: "View as text",
      lead: "See a web page the way a crawler that does not run JavaScript reads it: plain text in source order, with headings, links and image alt text.",
      fields: [
        { id: "url", label: "Page URL", type: "url", placeholder: "https://example.com/page/" },
        { id: "links", label: "Show link addresses", type: "checkbox", value: false },
      ],
      test: { url: TEST_URL },
      run: function (v, ctx) {
        return PA.getPage(ctx, v.url).then(function (pg) {
          var d = pg.doc, text = textRender(d.body || d.documentElement, pg.url, v.links), words = PA.words(P.text(d)).length;
          var scripts = P.all(d, "script").length, imgs = P.images(d, pg.url), noAlt = imgs.filter(function (i) { return !i.alt; }).length;
          var shell = P.all(d, "#root,#app,#__next,#__nuxt,app-root").filter(function (n) { return P.txt(n).length < 50; }).length;
          return [
            { stats: [["Words", fmt(words)], ["Headings", P.headings(d).length], ["Links", P.links(d, pg.url).length], ["Images without alt", noAlt + " of " + imgs.length], ["Scripts", scripts]] },
            { verdict: words < 50 ? ["bad", "Almost empty", "Only " + words + " words are in the HTML." + (shell ? " The page looks like a JavaScript app shell, so its content appears only after scripts run." : " The content is probably loaded by JavaScript.")] : words < 250 ? ["warn", "Thin", fmt(words) + " words without JavaScript. Check that nothing important is missing below."] : ["ok", "Readable", fmt(words) + " words are available without running JavaScript."] },
            { title: "Title", text: P.title(d) || "(no title tag)" },
            { title: "Page text", code: text || "(no text)", download: "page-text.txt" },
            { note: "Headings are marked with #, list items with a dash and images as [image: alt text]. Hidden elements are included, because the HTML alone does not say what CSS hides." + (pg.truncated ? " The page is larger than 1.5 MB, so only the first part was read." : "") },
          ];
        });
      },
      guideUpdated: "December 2026 against Google Search Central's JavaScript SEO basics and Vercel's AI crawler study (checked December 23, 2026)",
      guide: {
        about: [
          "The Text-Only Page Viewer is a free Passive Array tool, with no sign-up, that fetches a live web page and shows its text as plain text, in the order it appears in the HTML, without running JavaScript or applying CSS. The view is close to what a crawler that does not run JavaScript reads. A Vercel study published on December 17, 2024 found that none of the major AI crawlers it tested rendered JavaScript, including OpenAI's GPTBot and Anthropic's ClaudeBot, so text that exists only after scripts run is missing for them.",
          "Passive Array's server downloads the page's HTML once, and the Text-Only Page Viewer walks the body from top to bottom. Headings are marked with # signs, one per heading level, list items with a dash, table cells with a vertical bar and images as [image: alt text], or [image: no alt text] when the alt attribute is missing or empty. Script, style, noscript, template, svg, iframe, canvas, video, audio and object elements are left out. With Show link addresses ticked, each link's full address follows its text in angle brackets.",
          "The result starts with five figures: Words, Headings, Links, Images without alt and Scripts. A verdict follows (Readable, Thin or Almost empty), then the page's title tag and the page text, which downloads as a plain text file.",
        ],
        how: [
          "Enter the full address of the page, including https://.",
          "Tick Show link addresses to see where each link points, for example to check the internal links in a menu.",
          "Press View as text.",
          "Read the verdict and the five figures, then read the page text from the top, in the order a crawler reads it.",
          "Download the text file to compare it with the page in a browser, or to share it with a developer.",
        ],
        sections: [
          {
            h: "What do the Text-Only Page Viewer's figures and verdict mean?",
            p: ["The Text-Only Page Viewer counts everything from the HTML it fetched, before any JavaScript runs:"],
            list: [
              "Words: the words in the page body, with script, style, noscript, template, svg and iframe elements removed. Navigation, footers and hidden text are included.",
              "Headings: the number of h1 to h6 elements.",
              "Links: the number of links with an http or https address. Links that start with #, mailto:, tel: or javascript: are not counted.",
              "Images without alt: images whose alt attribute is missing or empty, out of all img elements. An empty alt is correct for a purely decorative image, so check before changing it.",
              "Scripts: every script element, including inline scripts and JSON-LD structured data blocks.",
              "Verdict: Almost empty under 50 words, Thin from 50 to 249 words and Readable from 250 words. When an almost empty page has an element with the id root, app, __next or __nuxt, or an app-root element, holding fewer than 50 characters of text, the verdict says the page looks like a JavaScript app shell.",
            ],
          },
          {
            h: "Why does a text-only view matter for SEO and AI search?",
            p: [
              "A text-only view shows the content that every crawler can read, because the HTML is the one part of a page that all crawlers receive. Google Search Central's JavaScript SEO basics page says Google processes JavaScript pages in three phases, crawling, rendering and indexing, and that a page may stay in the rendering queue for a few seconds or longer. The same page calls server-side rendering or pre-rendering still a great idea, because not all bots can run JavaScript.",
              "AI crawlers are the clearest case. Vercel's study of December 17, 2024 found that none of the major AI crawlers it tested rendered JavaScript: OpenAI's GPTBot, OAI-SearchBot and ChatGPT-User, Anthropic's ClaudeBot, PerplexityBot, Meta-ExternalAgent, ByteDance's Bytespider and Common Crawl's CCBot. Gemini, which uses Googlebot's infrastructure, and Applebot were the exceptions. Text that the Text-Only Page Viewer does not show is unlikely to be read or quoted by the crawlers that do not render.",
            ],
          },
          {
            h: "What should I look for in the text-only view?",
            p: ["Read the Text-Only Page Viewer's output from the top and look for four things:"],
            list: [
              "Missing content. If the main article, product details or prices are not in the text, JavaScript adds them after the page loads. Server-side rendering or static generation puts them into the HTML.",
              "Order. If the main heading and content come after long navigation menus, the page still works, but the content a reader needs sits far down the source. No confirmed Google rule ranks a page by source order.",
              "Headings. The # marks show the heading outline at a glance, including menu or footer text that is marked up as headings.",
              "Links. With Show link addresses ticked, link text with no address after it is not a plain link with an http or https href. Google Search Central says Google can only discover links that are a elements with an href attribute.",
            ],
          },
          {
            h: "How is the Text-Only Page Viewer different from the HTML to Text Converter and the Web Page Word Counter?",
            p: [
              "The Text-Only Page Viewer, the HTML to Text Converter and the Web Page Word Counter all turn HTML into text, but they answer different questions. The Text-Only Page Viewer fetches a live page by its URL through Passive Array's server and shows the whole body text with structure marks, plus counts of words, headings, links, images and scripts. The HTML to Text Converter works on HTML you paste in, runs in your browser without fetching anything, and has options for link addresses and alt text, so it suits drafts and pages behind a login. The Web Page Word Counter also fetches a URL, but it reports numbers rather than the text: words in the main content and on the whole page, characters, sentences, reading time and the most used terms.",
              "To test whether particular sentences are in a page's raw HTML, use the Raw HTML Content Checker, which searches for up to 20 phrases at once.",
            ],
          },
          {
            h: "Example: the Passive Array home page on December 23, 2026",
            p: ["Checked with the Text-Only Page Viewer on December 23, 2026, with the tool's sample input, the Passive Array home page (https://passivearray.com/) gave the verdict Readable: 2,847 words are available without running JavaScript. The figures were 61 headings, 202 links, 0 images without alt out of 0 img elements and 12 scripts, and the title read 87 Free YouTube SEO & Creator Tools (No Sign-Up) | Passive Array. The page text began with a site announcement line and the navigation menu, whose group names, such as Check a channel, are h4 headings and appear with #### marks before the page's main content."],
          },
          {
            h: "What are the limits of the Text-Only Page Viewer?",
            p: ["The Text-Only Page Viewer shows the HTML a server sends, not the page a visitor sees. Its limits:"],
            list: [
              "Hidden text is shown. CSS is not applied, so closed menus, tabs, accordions and visually hidden text are printed in full, as crawlers receive them.",
              "No JavaScript. Text added by scripts after loading is missing. To see Google's rendered HTML for a site you have verified, use URL Inspection in Google Search Console.",
              "One user agent. The page is requested with Passive Array's own user agent string. A site that answers crawlers differently can send Googlebot other text, and the Googlebot Simulator compares a crawler with a browser.",
              "Word counts on minified HTML. Words are counted from the text content of the body, so words in neighbouring tags with no space between them, as in some minified menus, count as one word. The line-by-line text in the view is less affected.",
              "Noscript content is left out, although a crawler that does not run JavaScript may read it.",
              "HTML only, up to 1.5 MB. Other file types are refused, and only the first 1.5 MB of HTML is read. The note under the text says when a page was cut.",
            ],
          },
        ],
        faq: [
          ["Why is my page almost empty in the Text-Only Page Viewer?", "The page builds its content in the browser with JavaScript, so the HTML the server sends holds little text. Server-side rendering, static generation or pre-rendering puts the content into the HTML, where every crawler can read it. Google renders JavaScript in a later phase, but the major AI crawlers in Vercel's December 2024 study did not render it at all."],
          ["Why does hidden text appear in the Text-Only Page Viewer?", "The Text-Only Page Viewer reads the HTML and does not apply CSS, so menus, accordions and tabs that are hidden on screen are printed in full. Crawlers receive the same HTML. The tool cannot tell hidden text from visible text, so compare the view with the page in a browser."],
          ["Does the order of text in the HTML matter?", "No confirmed Google ranking rule depends on source order. A clear order, with the main heading and content early, still helps screen reader users and makes it easier for any system to pick out the main content. The Text-Only Page Viewer shows the source order at a glance."],
          ["Can I still see Google's text-only cached version of a page?", "No. Google removed the cache link, which led to cached copies including a text-only version, from its search results in February 2024, as Search Engine Land reported. The Text-Only Page Viewer shows a plain text view of the live page instead."],
          ["Can I view a page the way the Lynx text browser shows it?", "Lynx is a text-mode web browser that shows pages without images, CSS or JavaScript, much like the Text-Only Page Viewer. Lynx has to be installed and lets you follow links from page to page. The Text-Only Page Viewer runs in any browser, needs no installation, and adds word, heading, link, image and script counts with a verdict."],
        ],
      },
    },
    {
      slug: "raw-html-content-checker", name: "Raw HTML Content Checker", kind: "F", button: "Check content",
      lead: "Test whether key phrases are present in a page's raw HTML before JavaScript runs, or only appear after rendering.",
      fields: [
        { id: "url", label: "Page URL", type: "url", placeholder: "https://example.com/page/" },
        { id: "phrases", label: "Text to look for", hint: "one phrase or sentence per line, up to 20", type: "textarea", rows: 5, placeholder: "Your main heading\nA sentence from the article\nA product price" },
      ],
      test: { url: TEST_URL, phrases: "Passive Array\ncreator tools\nthis exact sentence is certainly not on the page xyz" },
      run: function (v, ctx) {
        var phrases = PA.uniq(PA.lines(v.phrases)).slice(0, 20);
        if (!phrases.length) throw new Error("Add at least one phrase to look for, one per line.");
        var norm = function (s) { return String(s || "").toLowerCase().replace(/[‘’]/g, "'").replace(/[“”]/g, '"').replace(/ /g, " ").replace(/\s+/g, " ").trim(); };
        return PA.getPage(ctx, v.url).then(function (pg) {
          var d = pg.doc, visible = norm(P.text(d)), head = norm(P.title(d) + " " + (P.meta(d, "description") || "")), raw = norm(pg.body), rawDecoded = norm(pg.body.replace(/&amp;/g, "&").replace(/&#39;|&apos;|&#x27;/g, "'").replace(/&quot;/g, '"').replace(/&nbsp;/g, " "));
          var res = phrases.map(function (p) {
            var q = norm(p), at = visible.indexOf(q);
            if (at > -1) return { p: p, k: "In the HTML text", b: "ok", where: at / Math.max(1, visible.length) < 0.05 ? "Visible text, near the top" : "Visible text, about " + Math.round((at / visible.length) * 100) + "% of the way down" };
            if (head.indexOf(q) > -1) return { p: p, k: "In the HTML text", b: "ok", where: "Title or meta description" };
            if (raw.indexOf(q) > -1 || rawDecoded.indexOf(q) > -1) return { p: p, k: "In the source only", b: "warn", where: "Inside a script, JSON data or an attribute" };
            return { p: p, k: "Not in the raw HTML", b: "bad", where: "Added by JavaScript, or not on this page" };
          });
          var n = function (b) { return res.filter(function (r) { return r.b === b; }).length; };
          return [
            { stats: [["Phrases", res.length], ["In the HTML text", n("ok")], ["In the source only", n("warn")], ["Not found", n("bad")], ["Words in raw HTML", fmt(PA.words(P.text(d)).length)]] },
            { verdict: n("bad") ? ["bad", "Missing before JavaScript", plural(n("bad"), "phrase is", "phrases are") + " not in the HTML the server sends."] : n("warn") ? ["warn", "Partly present", "Some text exists only inside scripts or attributes, not as readable page text."] : ["ok", "Present", "Every phrase is in the raw HTML as readable text."] },
            { title: "Results", csv: "raw-html-content.csv", table: { head: ["Phrase", "Result", "Where"], rows: res.map(function (r) { return [short(r.p, 120), { badge: r.b, text: r.k }, r.where]; }) } },
            { note: "Matching ignores case and extra spaces. A sentence broken up by links or formatting still matches, because tags are removed first. Copy the phrase exactly as it appears on the page." + (pg.truncated ? " Only the first 1.5 MB of this page was read." : "") },
          ];
        });
      },
      guideUpdated: "December 2026 against Google Search Central's JavaScript SEO basics and Vercel's AI crawler study (checked December 23, 2026)",
      guide: {
        about: [
          "The Raw HTML Content Checker is a free Passive Array tool, with no sign-up, that tests whether the phrases you name are in the HTML a server sends, before any JavaScript runs. Raw HTML is the first version of a page every crawler receives. Text that JavaScript adds later is seen only by crawlers that render the page, and Google Search Central notes that not all bots can run JavaScript.",
          "The Raw HTML Content Checker fetches the page once and compares each phrase with three parts of the response: the readable body text (with scripts, styles, noscript, template, svg and iframe elements removed), the title tag and meta description, and the full source code, including scripts, JSON data and attributes. Matching ignores letter case, extra spaces and the difference between curly and straight quotes.",
          "The result shows five figures (phrases, in the HTML text, in the source only, not found and the number of words in the raw HTML), a verdict and a Results table with one row per phrase: the phrase, its result and where it was found. The table downloads as a CSV file.",
        ],
        how: [
          "Enter the full address of the page.",
          "Paste up to 20 phrases, one per line: the main heading, a sentence from the middle of the main content, and any price, stock status, review or other text that is loaded from an API. Repeated lines are checked once.",
          "Press Check content. Passive Array's server fetches the page once and stores nothing.",
          "Read the verdict: Present, Partly present, or Missing before JavaScript.",
          "For each phrase marked In the source only or Not in the raw HTML, open the page's template or framework settings and make the server send that text, then check again.",
        ],
        sections: [
          {
            h: "What do the Raw HTML Content Checker's results mean?",
            p: ["The Raw HTML Content Checker's verdict follows the worst phrase. One phrase not in the raw HTML gives Missing before JavaScript. Phrases found only in the source give Partly present. Every phrase in the readable text gives Present.", "Each phrase gets one of three results, and the Where column says where it matched:"],
            list: [
              "In the HTML text: the phrase is readable page text that any crawler gets without JavaScript. The Where column says Visible text, near the top (within the first 5 percent of the body text), or about how far down the body text it starts, or Title or meta description.",
              "In the source only: the words exist in the HTML, but inside a script, a JSON data block or an attribute such as an image alt text. Frameworks such as Next.js and Nuxt ship page data this way for the browser's JavaScript to use.",
              "Not in the raw HTML: the phrase is not anywhere in the response. Either JavaScript adds it after the page loads, or it is not on the page at all, or it was typed differently from the page.",
            ],
          },
          {
            h: "Example: a product page that loads its price with JavaScript",
            p: [
              "A sample product page (https://shop.example.com/trail-runner-2/) sends a heading Trail Runner 2, the text Loading product details, a meta description that mentions free returns, and a script of JSON data that holds the price $129.00. The reviews are fetched later by JavaScript. Checked with four phrases, the Raw HTML Content Checker's code returned the verdict Missing before JavaScript.",
              "The figures read: 4 phrases, 2 in the HTML text, 1 in the source only, 1 not found and 5 words in the raw HTML. Trail Runner 2 was visible text near the top, free returns matched the title or meta description, $129.00 was in the source only, inside the JSON data, and the review sentence Customers rate this shoe 4.6 out of 5 was not in the raw HTML. A crawler that does not run JavaScript would see a heading and a loading message, but no price and no reviews.",
            ],
          },
          {
            h: "Why does content in the raw HTML matter for Google and AI crawlers?",
            p: [
              "Content in the raw HTML can be read by every crawler on the first fetch. Google Search Central describes three phases for JavaScript pages: crawling, rendering and indexing. A page waits in a render queue, which Google says may take a few seconds but can take longer, before a headless Chromium runs its JavaScript. Google still recommends server-side rendering or pre-rendering, because it makes a site faster for users and crawlers.",
              "AI crawlers are stricter. A Vercel study published in December 2024 found that none of the major AI crawlers it measured rendered JavaScript, including OpenAI's GPTBot, OAI-SearchBot and ChatGPT-User, Anthropic's ClaudeBot, Meta-ExternalAgent and ByteDance's Bytespider; Applebot was the exception. Text that appears only after JavaScript runs is therefore unlikely to be read or quoted by those systems.",
            ],
          },
          {
            h: "What are the limits of the Raw HTML Content Checker?",
            p: ["The Raw HTML Content Checker reads one response and runs no JavaScript, so it shows what is missing but not what a rendered page would contain. Other limits:"],
            list: [
              "Not found has two causes. The tool cannot tell text added by JavaScript from text that is not on the page, so check the live page in a browser before you treat a phrase as missing.",
              "CSS is not applied. Text hidden on screen, such as a closed accordion or a mobile menu, still counts as In the HTML text.",
              "Noscript and alt text count as source only. Text inside a noscript element or an image alt attribute is reported as In the source only, not as readable page text.",
              "One user agent. The page is fetched with Passive Array's own user agent. A site that serves different HTML to Googlebot or to AI crawlers can be checked with the Googlebot Simulator.",
              "Large pages. Only the first 1.5 MB of the HTML is read, and the result says so.",
            ],
          },
        ],
        faq: [
          ["Which phrases should I test with the Raw HTML Content Checker?", "Test the main heading, a sentence from the middle of the main content and anything loaded from an API, such as prices, stock status and reviews on product pages. Copy each phrase exactly as it appears on the live page, because a phrase typed differently is reported as not found."],
          ["Is text found in the source only a problem?", "Text found in the source only is a risk rather than an error. Google renders JavaScript pages and can index that text after rendering, but crawlers that do not run JavaScript, which includes the major AI crawlers in Vercel's December 2024 study, will not treat data inside a script as page content."],
          ["How do I get content into the raw HTML?", "Use server-side rendering, static site generation or pre-rendering in your framework, so the server sends complete HTML and JavaScript only adds interactivity. Google Search Central recommends server-side rendering or pre-rendering because it makes a site faster for users and crawlers."],
          ["Does Google index content added by JavaScript?", "Yes, usually. Googlebot renders pages in a headless Chromium after they wait in a render queue, so content added by JavaScript can be indexed, but later than content in the raw HTML. Crawlers that do not run JavaScript, including most AI crawlers, see only the raw HTML."],
          ["How is the Raw HTML Content Checker different from the Text-Only Page Viewer?", "The Raw HTML Content Checker tests specific phrases and says whether each one is readable text, hidden in the source or missing. The Text-Only Page Viewer prints the whole page as plain text, so you can read everything a crawler without JavaScript receives, in source order."],
        ],
      },
    },
    {
      slug: "soft-404-checker", name: "Soft 404 Checker", kind: "F", button: "Test error handling",
      lead: "Request a made-up address on a site and check that the server answers with a real 404, not a 200 page or a redirect to the homepage.",
      fields: [{ id: "url", label: "Website or section URL", hint: "a nonsense path is tested at the root and inside this folder", type: "url", placeholder: "https://example.com/blog/" }],
      test: { url: TEST_URL },
      run: function (v, ctx) {
        var start = PA.needUrl(v.url, "a website"), u = new URL(start);
        var token = "page-that-should-not-exist-" + Math.random().toString(36).slice(2, 10);
        var dir = u.pathname.replace(/[^\/]*$/, ""), tests = [u.origin + "/" + token, u.origin + "/" + token + "/"];
        if (dir !== "/") tests.push(u.origin + dir + token + "/");
        tests.push(u.origin + "/" + token + ".html");
        return PA.pool(tests, 4, function (t) { return ctx.page(t, { ua: "googlebot" }); }).then(function (rs) {
          var rows = [], worst = "ok", checks = [];
          var rank = { ok: 0, warn: 1, bad: 2 }, raise = function (k) { if (rank[k] > rank[worst]) worst = k; };
          rs.forEach(function (pg, i) {
            if (pg.error) { rows.push([tests[i], { badge: "warn", text: "No answer" }, short(pg.error, 80), ""]); raise("warn"); return; }
            var first = pg.chain[0].status, moved = pg.chain.length > 1, home = moved && new URL(pg.url).pathname === "/";
            var title = pg.doc ? P.title(pg.doc) : "", words = pg.doc ? PA.words(P.text(pg.doc)).length : 0, k, label, why;
            if (!moved && (pg.status === 404 || pg.status === 410)) { k = "ok"; label = "Real " + pg.status; why = "Correct. The server says the page does not exist."; }
            else if (moved && (pg.status === 404 || pg.status === 410)) { k = "ok"; label = pg.status + " after redirect"; why = "Ends at a real " + pg.status + " after " + plural(pg.chain.length - 1, "redirect") + " (usually a slash or host fix)."; }
            else if (pg.status === 200 && home) { k = "bad"; label = "Redirects to homepage"; why = "A missing page is sent to the homepage with " + first + ". Google treats this as a soft 404."; }
            else if (pg.status === 200 && moved) { k = "bad"; label = "Redirects to a 200 page"; why = "A missing page is redirected to " + pg.url + ", which answers 200."; }
            else if (pg.status === 200) { k = "bad"; label = "Soft 404"; why = "A page that does not exist answers 200 OK" + (title ? " with the title \"" + short(title, 60) + "\"" : "") + "."; }
            else if (pg.status >= 500) { k = "warn"; label = "Server error " + pg.status; why = "A missing page triggers a server error. It should be a 404."; }
            else { k = "warn"; label = "Status " + pg.status; why = "Neither a 404 nor a page. " + meaning(pg.status) + "."; }
            raise(k);
            rows.push([tests[i].replace(u.origin, ""), { badge: k, text: label }, why, words ? fmt(words) + " words" : ""]);
          });
          var bad = rows.filter(function (r) { return r[1].badge === "bad"; }).length;
          if (bad) checks.push(["fail", "Missing addresses are not answered with 404.", "Configure the server or CMS so unknown URLs return the 404 status code along with a helpful error page. Do not redirect them all to the homepage."]);
          else if (worst === "ok") checks.push(["pass", "Unknown addresses return a proper 404 or 410 status."]);
          var okPg = rs.filter(function (pg) { return !pg.error && (pg.status === 404 || pg.status === 410) && pg.doc; })[0];
          if (okPg) { var w = PA.words(P.text(okPg.doc)).length, links = P.links(okPg.doc, okPg.url).length; checks.push(w > 20 && links > 2 ? ["pass", "The 404 page has content and " + links + " links, so visitors can find their way on."] : ["info", "The 404 page is very bare (" + w + " words, " + plural(links, "link") + "). A link to the homepage and a search box help lost visitors."]); }
          return [
            { verdict: worst === "bad" ? ["bad", "Soft 404s", "This site answers missing pages as if they existed."] : worst === "warn" ? ["warn", "Unclear", "The server did not give a clean 404 for every test."] : ["ok", "Real 404s", "Missing pages are reported correctly."] },
            { title: "Test requests", csv: "soft-404-test.csv", table: { head: ["Made-up path", "Result", "What happened", "Page size"], rows: rows } },
            { title: "Checks", checks: checks },
            { note: "The test paths are random and exist on no site. This checks how the server handles unknown URLs. It does not find existing thin pages that Google labels as soft 404." },
          ];
        });
      },
      guideUpdated: "December 2026 against the Search Console Help Page indexing report and Google Search Central's Troubleshoot crawling errors, HTTP status codes and JavaScript SEO basics pages (checked December 23, 2026)",
      guide: {
        about: [
          "The Soft 404 Checker is a free Passive Array tool, with no sign-up, that tests how a website answers addresses that do not exist. Search Console Help defines a soft 404 as a page that returns a user-friendly not found message but not a 404 HTTP response code. The Soft 404 Checker makes up random addresses that exist on no site, requests them, and checks whether the server answers with a real 404 or 410 status code, or with a 200 page or a redirect that Google can treat as a soft 404.",
          "Each test address starts with page-that-should-not-exist- followed by 8 random letters and digits, so it changes on every run. Passive Array's server requests 3 addresses for a domain and 4 for a folder: the random path at the root, the same path with a trailing slash, the path with .html added, and, when the URL you enter includes a folder, the random path inside that folder. Requests use the Googlebot desktop user agent string and follow up to 8 redirects.",
          "The result is a verdict (Real 404s, Unclear or Soft 404s), a Test requests table with each made-up path, its result, what happened and the word count of the page returned, and a Checks list. The table downloads as a CSV file.",
        ],
        how: [
          "Enter the website's address, such as https://example.com/. To test a section that runs on separate software, such as a blog or a shop, enter the folder address with its closing slash, such as https://example.com/blog/.",
          "Press Test error handling. Passive Array's server requests the made-up addresses and stores nothing.",
          "Read the verdict, then the Result column for each made-up path.",
          "If any row says Soft 404, Redirects to homepage or Redirects to a 200 page, change the server or CMS setting so unknown addresses return status 404, then run the test again.",
          "Read the Checks list for a note on the error page itself: whether it has enough text and links to help a lost visitor.",
        ],
        sections: [
          {
            h: "What signals does the Soft 404 Checker use?",
            p: ["The Soft 404 Checker decides each result from the HTTP status code and the redirect chain alone. It does not judge the wording of the page: it does not look for not found phrases, and the word count in the Page size column is shown for reference without changing the result. Because every test address is random, a page that answers 200 for it is answering for a page that cannot exist. The rules in the tool's code:"],
            list: [
              "Real 404 or Real 410: the made-up address answers 404 or 410 directly. Correct.",
              "404 after redirect or 410 after redirect: the address redirects first, for example to add a trailing slash or change the host, and then answers 404 or 410. Correct.",
              "Redirects to homepage: the address redirects and ends at the site's root path with status 200. Wrong, because Google treats a redirect from a nonexistent URL to the home page as a soft 404.",
              "Redirects to a 200 page: the address redirects to another page that answers 200. Wrong.",
              "Soft 404: the address answers 200 OK without redirecting. Wrong. The tool shows the title of the page returned, when there is one.",
              "Server error or Status: the address answers a 5xx error, or another code such as 401 or 403. Unclear, because a missing page should answer 404.",
              "No answer: the request failed, for example with no answer within 9 seconds. Unclear.",
            ],
          },
          {
            h: "What do the verdicts Real 404s, Unclear and Soft 404s mean?",
            p: [
              "The Soft 404 Checker's verdict follows the worst row in the Test requests table. Real 404s means every made-up address ended at 404 or 410. Unclear means no row was wrong, but at least one gave a server error, another status code or no answer. Soft 404s means at least one made-up address answered 200, directly or after a redirect, and the Checks list then says that missing addresses are not answered with 404.",
              "When at least one test returned 404 or 410 with an HTML page, the Checks list also rates that error page. More than 20 words and more than 2 links passes. Anything less gets a note that a link to the homepage and a search box help lost visitors.",
            ],
          },
          {
            h: "Why are soft 404s a problem for Google Search?",
            p: [
              "Soft 404s are a problem because a 200 status code tells Google that an address holds a real page. Google's HTTP status codes page says Google does not index URLs that return a 4xx status code and removes indexed URLs that start to return one. A 200 page gives no such signal, so Google has to judge from the content whether the page is an error page, and when it decides that it is, Search Console shows a soft 404 in the Page indexing report.",
              "A real 404 is not a penalty. Google Search Central's Troubleshoot crawling errors page says that in most cases 404 errors are a normal part of how the web works and do not trigger a manual action or harm a site's overall indexing or ranking.",
            ],
          },
          {
            h: "How do I fix soft 404s found by the Soft 404 Checker?",
            p: ["Fix soft 404s in the server or CMS configuration, so that an address with no page returns status 404, or 410 for a page removed on purpose, while still showing a helpful error page. Google Search Central's Troubleshoot crawling errors page says custom 404 pages are created for users and that the server should return a 404 HTTP status code so those pages are not indexed. Common causes and fixes:"],
            list: [
              "A catch-all redirect to the homepage, often set by a redirect or SEO plugin: switch it off. Google treats redirects from nonexistent URLs to an unrelated page such as the home page as soft 404 errors. Redirect a removed page only to a page that replaces it.",
              "An error page reached by a redirect to an address that answers 200, such as /404-page/: serve the error page's content at the requested address with status 404 instead of redirecting.",
              "A single-page JavaScript app that serves the same 200 page for every address: Google's JavaScript SEO basics page suggests a JavaScript redirect to a URL for which the server answers 404, or a noindex robots meta tag added to the error view with JavaScript. A server that answers 404 for routes it does not know fixes the Soft 404 Checker's result as well.",
            ],
          },
          {
            h: "Example: the Passive Array site on December 23, 2026",
            p: ["Checked with the Soft 404 Checker on December 23, 2026, with the tool's sample input (https://passivearray.com/), the Passive Array site gave the verdict Real 404s. Three made-up paths were tested. The path without a trailing slash answered 404 after 1 redirect, which added the slash. The same path with a trailing slash and the path ending in .html each answered a real 404 directly. The 404 page returned 292 words and 92 links, so both checks passed: unknown addresses return a proper 404 or 410 status, and the 404 page has content and links so visitors can find their way on."],
          },
          {
            h: "What are the limits of the Soft 404 Checker?",
            p: ["The Soft 404 Checker tests how a server answers addresses that do not exist. It cannot see the soft 404s that Search Console reports on real pages. Its limits:"],
            list: [
              "Made-up addresses only. Google also labels existing pages as soft 404 when their content looks like an error page, for example an empty category page. To find those, use the Page indexing report in Google Search Console, or URL Inspection on a site you have verified.",
              "Status codes only. Wording is not analysed, so a 404 page with a short not found message and a 404 page with a full article get the same result.",
              "Up to 4 test addresses. Other parts of a site, such as a shop on its own software or a subdomain, can handle missing pages differently. Enter that section's folder or subdomain to test it.",
              "Not the real Googlebot. Requests come from Passive Array's server with Googlebot's user agent string, not from Google's IP addresses. A firewall that blocks unverified bots may answer 403, which the tool reports as Unclear.",
              "No JavaScript. The tool reads the server's response, so a JavaScript app that changes the page after loading is judged by the status code its server sends.",
            ],
          },
        ],
        faq: [
          ["What is a soft 404?", "A soft 404 is a page that tells visitors it does not exist but does not send a 404 HTTP status code, according to the Page indexing report page in Search Console Help. Google also treats a redirect from a nonexistent URL to an unrelated page, such as the home page, as a soft 404. The Soft 404 Checker tests whether a site produces soft 404s for addresses that do not exist."],
          ["Is redirecting all 404s to the homepage bad for SEO?", "Yes. Google Search Central's Troubleshoot crawling errors page says Google treats redirects from nonexistent URLs to an unrelated page, such as the home page, as soft 404 errors. Visitors who land on the homepage also cannot tell that the page they wanted is gone. Return 404, and redirect a removed page only when another page replaces it."],
          ["Can a custom error page still return 404?", "Yes, and it should. The design of an error page and its status code are separate, so a branded page with a search box and links can be sent with status 404. Google Search Central says custom 404 pages are created for users and should be served with a 404 HTTP status code so they are not indexed."],
          ["Should a removed page return 404 or 410?", "Either works for Google Search. Google's HTTP status codes page says all 4xx errors except 429 are treated the same way: the URL is not indexed, and an indexed URL is removed. A 410 Gone status states that the removal is deliberate. The Soft 404 Checker accepts both as correct."],
          ["Why does Search Console report a soft 404 on a page that exists?", "Google's systems judged from the content that the page looks like an error page, even though it answers 200. Thin or empty pages, such as an empty search result or a product page with no content, are common causes. Add real content, return 404 or 410 if the page is gone, or redirect it to a true replacement. The Soft 404 Checker does not test existing pages."],
        ],
      },
    },
    {
      slug: "mixed-content-checker", name: "Mixed Content Checker", kind: "F", button: "Scan for mixed content",
      lead: "Find images, scripts, stylesheets, frames and forms that load over insecure http on an https page.",
      fields: [{ id: "url", label: "Page URL", type: "url", placeholder: "https://example.com/page/" }],
      test: { url: TEST_URL },
      run: function (v, ctx) {
        return PA.getPage(ctx, v.url).then(function (pg) {
          var d = pg.doc, items = [], isHttp = function (s) { return /^\s*http:\/\//i.test(s || ""); };
          var add = function (sel, attr, kind, active) { P.all(d, sel).forEach(function (el) { var val = el.getAttribute(attr) || ""; if (isHttp(val)) items.push({ url: val.trim(), kind: kind, active: active }); }); };
          add("script[src]", "src", "Script", true); add('link[rel~="stylesheet" i][href]', "href", "Stylesheet", true); add("iframe[src]", "src", "Frame", true); add("object[data]", "data", "Object", true); add("embed[src]", "src", "Embed", true); add("form[action]", "action", "Form action", true);
          add("img[src]", "src", "Image", false); add("video[src]", "src", "Video", false); add("audio[src]", "src", "Audio", false); add("source[src]", "src", "Media source", false); add("video[poster]", "poster", "Video poster", false); add('link[rel~="icon" i][href]', "href", "Icon", false); add('link[rel~="preload" i][href]', "href", "Preload", true);
          P.all(d, "img[srcset],source[srcset]").forEach(function (el) { (el.getAttribute("srcset") || "").split(",").forEach(function (p) { var s = p.trim().split(/\s+/)[0]; if (isHttp(s)) items.push({ url: s, kind: "Image (srcset)", active: false }); }); });
          P.all(d, "style").map(function (s) { return s.textContent || ""; }).concat(P.all(d, "[style]").map(function (el) { return el.getAttribute("style") || ""; })).forEach(function (css) { (css.match(/url\(\s*['"]?http:\/\/[^'")\s]+/gi) || []).forEach(function (m) { items.push({ url: m.replace(/^url\(\s*['"]?/i, ""), kind: "CSS url()", active: false }); }); (css.match(/@import\s+['"]http:\/\/[^'"]+/gi) || []).forEach(function (m) { items.push({ url: m.replace(/^@import\s+['"]/i, ""), kind: "CSS import", active: true }); }); });
          var seen = {};
          items = items.filter(function (i) { var k = i.kind + i.url; if (seen[k]) return false; seen[k] = 1; return true; });
          var active = items.filter(function (i) { return i.active; }).length, passive = items.length - active;
          var httpLinks = P.links(d, pg.url).filter(function (l) { return l.internal && /^http:/.test(l.href); }).length;
          var csp = (pg.headers["content-security-policy"] || "") + " " + (P.meta(d, "content-security-policy") || ""), upgrade = /upgrade-insecure-requests/i.test(csp), secure = /^https:/.test(pg.url);
          var checks = [];
          if (!secure) checks.push(["fail", "The page itself is served over http, so the whole page is insecure. Mixed content only applies to https pages.", "Install a certificate and redirect http to https."]);
          checks.push(active ? ["fail", plural(active, "active resource") + " (scripts, stylesheets, frames or forms) use http. Browsers block these on https pages, so features may be broken.", "Change the addresses to https, or host the files yourself."] : ["pass", "No scripts, stylesheets, frames or forms are loaded over http."]);
          checks.push(passive ? ["warn", plural(passive, "passive resource") + " (images or media) use http. Browsers try to upgrade them to https and block them when that fails.", "Update the addresses to https."] : ["pass", "No images or media are loaded over http."]);
          if (httpLinks) checks.push(["info", plural(httpLinks, "internal link points", "internal links point") + " to http addresses. That is not mixed content, but each click goes through a redirect.", "Update internal links to https."]);
          if (upgrade) checks.push(["info", "The page sends upgrade-insecure-requests, so browsers rewrite http resource addresses to https before loading them. Resources with no https version will still fail."]);
          return [
            { stats: [["Insecure resources", items.length], ["Active (blocked)", active], ["Passive (upgraded or blocked)", passive], ["Internal http links", httpLinks]] },
            { verdict: !secure ? ["bad", "Not https", "This page is not served securely at all."] : active ? ["bad", "Mixed content", "Insecure scripts, styles or frames are on this page."] : passive ? ["warn", "Passive mixed content", "Some images or media still use http."] : ["ok", "No mixed content", "Every resource in the HTML uses https."] },
            { title: "Insecure resources", csv: "mixed-content.csv", empty: "No http resources found in the HTML.", table: { head: ["Type", "Risk", "Address"], rows: items.sort(function (a, b) { return b.active - a.active; }).map(function (i) { return [i.kind, { badge: i.active ? "bad" : "warn", text: i.active ? "Active" : "Passive" }, short(i.url, 120)]; }) } },
            { title: "Checks", checks: checks },
            { note: "The scan covers the HTML and inline styles of this page. Resources requested from inside external CSS or JavaScript files are not followed." },
          ];
        });
      },
      guideUpdated: "December 2026 against MDN Web Docs' Mixed content page and Google Search Central (checked December 22, 2026)",
      guide: {
        about: [
          "The Mixed Content Checker is a free Passive Array tool, with no sign-up, that finds images, scripts, stylesheets, frames, forms and media that an https page loads over insecure http. MDN Web Docs defines mixed content as a securely loaded web page that fetches resources over HTTP or another insecure protocol. Browsers upgrade some of those requests to https and block others, so mixed content can break layout and features and weakens the security of the page.",
          "The Mixed Content Checker fetches the page, reads its HTML and inline CSS, and lists every resource address that starts with http://, labelled Active or Passive. Active: scripts, stylesheets, frames, objects, embeds, form actions, preload links and CSS @import rules. Passive: images (src and srcset), video, audio, media sources, video posters, icons and url() values in inline styles. The tool also counts internal links that point to http addresses, and notes when the page sends the Content-Security-Policy directive upgrade-insecure-requests.",
          "The result shows four figures (insecure resources, active, passive and internal http links), a verdict, a table of every insecure address with its type and risk, which downloads as a CSV file, and a Checks list with a fix for each problem.",
        ],
        how: [
          "Enter the full https address of the page.",
          "Press Scan for mixed content. Passive Array's server fetches the page and stores nothing.",
          "Read the verdict: No mixed content, Passive mixed content, Mixed content, or Not https.",
          "Fix the Active rows first, because browsers block them. Change each address to https, or host the file yourself if the other site has no https version.",
          "Fix the Passive rows and the internal http links, then scan the page again.",
        ],
        sections: [
          {
            h: "How does the Mixed Content Checker grade a page?",
            p: ["The Mixed Content Checker gives one of four verdicts, using these rules from the tool's code:"],
            list: [
              "Not https: the page itself is served over http. Mixed content applies only to https pages, so the fix is a certificate and a redirect from http to https.",
              "Mixed content: at least one active resource uses http. Browsers block blockable mixed content such as scripts, stylesheets and iframes, according to MDN, so features or styling may be missing.",
              "Passive mixed content: no active resources, but at least one image or media file uses http. Browsers try to upgrade images, audio and video to https, and the request fails when no https version exists.",
              "No mixed content: every resource address in the HTML uses https.",
            ],
          },
          {
            h: "Example: a sample https page with six http resources",
            p: ["Given a sample https page (https://shop.example.com/old-page/) whose HTML loads a stylesheet and a script from http://cdn.example.net, plus a favicon, an image, a 2x logo in srcset and an inline CSS background image over http, and one internal link to http://shop.example.com/contact/, the Mixed Content Checker's code returned the verdict Mixed content. The four figures read: 6 insecure resources, 2 active, 4 passive and 1 internal http link.", "The table listed the active rows first (Script and Stylesheet), then the passive rows (Image, Icon, Image (srcset) and CSS url()). The Checks list failed the 2 active resources, warned about the 4 passive resources and noted the internal http link as information. Run on the live Passive Array home page on December 22, 2026, the same checker returned No mixed content, with 0 insecure resources."],
          },
          {
            h: "What are the limits of the Mixed Content Checker?",
            p: ["The Mixed Content Checker reads the HTML the server sends, one page per scan. Internal http links are listed as information, not as mixed content, and when the page sends upgrade-insecure-requests the tool notes that browsers rewrite http resource addresses to https before loading them, though resources with no https version still fail. Other limits:"],
            list: [
              "No JavaScript and no external CSS. Resources added by scripts, or requested from inside external stylesheets and script files, are not found. The browser console on the live page lists those.",
              "Active and Passive follow the older split. Under the current rules MDN describes, images set through srcset or picture and link elements such as icons are blockable rather than upgradable, so treat the Image (srcset) and Icon rows as blocked.",
              "IP address hosts. MDN notes that an http image on an IP address, rather than a domain name, is blocked instead of upgraded.",
              "One page per scan. Scan each template that differs (home, article, product, checkout) rather than one page only.",
            ],
          },
        ],
        faq: [
          ["Does mixed content affect SEO?", "Indirectly. Blocked scripts and stylesheets can break a page for visitors, and an https page that loads insecure files is less secure. HTTPS itself is a ranking signal: Google announced it on August 7, 2014 as a very lightweight signal. The Mixed Content Checker finds the http resources that undo part of an https migration."],
          ["How do I fix mixed content?", "Change each http address to https. If the other host has no https version, host the file yourself or replace it. After an https migration, a database search and replace of http://your-domain with https://your-domain fixes most cases. Scan the page again with the Mixed Content Checker to confirm."],
          ["What does upgrade-insecure-requests do?", "upgrade-insecure-requests is a Content-Security-Policy directive that tells browsers to request every http resource on the page over https, including blockable mixed content, according to MDN. It is a safety net: a resource with no https version still fails, so fix the source addresses too."],
          ["What is the difference between active and passive mixed content?", "Active mixed content, such as scripts, stylesheets and iframes, can change the page or read its data, so browsers block it on https pages. Passive mixed content, such as images, audio and video, is upgraded to https by current browsers. MDN now calls the two groups blockable and upgradable content, and the Mixed Content Checker labels them Active and Passive."],
          ["Are http links on an https page mixed content?", "No. MDN says that navigation from a secure page to an insecure page is not mixed content, because it opens a new context. The Mixed Content Checker still counts internal http links as information, because each click costs a redirect when the site redirects http to https."],
        ],
      },
    },
    {
      slug: "security-headers-checker", name: "Security Headers Checker", kind: "F", button: "Check security headers",
      lead: "Check a page's HTTP security headers (HSTS, CSP, X-Frame-Options, nosniff, Referrer-Policy, Permissions-Policy) and get an A to F grade with a fix for each gap.",
      fields: [{ id: "url", label: "URL", type: "url", placeholder: "https://example.com/" }],
      test: { url: TEST_URL },
      run: function (v, ctx) {
        var url = PA.needUrl(v.url);
        return ctx.page(url, { noBody: true, ua: "chrome" }).then(function (pg) {
          var h = pg.headers, rows = [], pts = 0, max = 0, secure = /^https:/.test(pg.url);
          var add = function (name, weight, state, text, fix) { max += weight; pts += state === "pass" ? weight : state === "warn" ? weight / 2 : 0; rows.push({ name: name, state: state, text: text, fix: state === "pass" ? "" : fix, value: h[name.toLowerCase()] || "" }); };
          var hsts = h["strict-transport-security"] || "", age = +((hsts.match(/max-age\s*=\s*"?(\d+)/i) || [])[1] || 0);
          add("Strict-Transport-Security", 3, !secure || !hsts ? "fail" : age < 15552000 ? "warn" : "pass", !secure ? "The site is not on https, so HSTS cannot apply." : !hsts ? "Missing. Browsers are not told to use https only." : "Set for " + dur(age) + (/includesubdomains/i.test(hsts) ? ", including subdomains" : "") + (/preload/i.test(hsts) ? ", with preload" : "") + ".", !hsts ? "Add Strict-Transport-Security: max-age=31536000; includeSubDomains" : "Raise max-age to at least six months. One year (31536000) is the usual value.");
          var csp = h["content-security-policy"] || "", cspRo = h["content-security-policy-report-only"] || "";
          add("Content-Security-Policy", 3, !csp ? (cspRo ? "warn" : "fail") : /unsafe-inline|unsafe-eval/.test(csp) && !/nonce-|sha256-|strict-dynamic/.test(csp) ? "warn" : "pass", !csp ? (cspRo ? "Only a report-only policy is set. It logs violations but blocks nothing." : "Missing. Nothing limits which scripts can run on the page.") : /unsafe-inline|unsafe-eval/.test(csp) && !/nonce-|sha256-|strict-dynamic/.test(csp) ? "Present, but it allows unsafe-inline or unsafe-eval, which weakens protection against injected scripts." : "Present.", "Add a policy that lists the sources your site really uses. Start in report-only mode to find what it would block.");
          var xfo = h["x-frame-options"] || "", fa = /frame-ancestors/i.test(csp);
          add("X-Frame-Options", 2, xfo || fa ? "pass" : "fail", fa ? "Framing is controlled by frame-ancestors in the CSP" + (xfo ? " and by X-Frame-Options." : ".") : xfo ? "Set to " + xfo + "." : "Missing. Other sites can show this page inside a frame, which enables clickjacking.", "Add X-Frame-Options: SAMEORIGIN, or frame-ancestors 'self' in the CSP.");
          var xcto = h["x-content-type-options"] || "";
          add("X-Content-Type-Options", 2, /nosniff/i.test(xcto) ? "pass" : "fail", /nosniff/i.test(xcto) ? "Set to nosniff." : "Missing. Browsers may guess file types.", "Add X-Content-Type-Options: nosniff");
          var rp = h["referrer-policy"] || "";
          add("Referrer-Policy", 1, !rp ? "warn" : /unsafe-url|no-referrer-when-downgrade/i.test(rp) ? "warn" : "pass", !rp ? "Missing. Browsers fall back to their default, strict-origin-when-cross-origin in current versions." : /unsafe-url|no-referrer-when-downgrade/i.test(rp) ? "Set to " + rp + ", which sends full addresses to other sites." : "Set to " + rp + ".", "Add Referrer-Policy: strict-origin-when-cross-origin");
          var pp = h["permissions-policy"] || "";
          add("Permissions-Policy", 1, pp ? "pass" : "warn", pp ? "Present." : "Missing. Embedded content can request the camera, microphone and location.", "Add a Permissions-Policy that turns off the features you do not use, for example camera=(), microphone=(), geolocation=()");
          var extra = [];
          if (h["x-powered-by"]) extra.push(["info", "X-Powered-By reveals the technology: " + h["x-powered-by"] + ".", "Removing it gives attackers a little less to go on."]);
          if (/\d+\.\d+/.test(h.server || "")) extra.push(["info", "The Server header reveals a version number: " + h.server + "."]);
          if (h["cross-origin-opener-policy"]) extra.push(["pass", "Cross-Origin-Opener-Policy is set to " + h["cross-origin-opener-policy"] + "."]);
          if (h["x-xss-protection"] && !/^0/.test(h["x-xss-protection"])) extra.push(["info", "X-XSS-Protection is set. Modern browsers ignore this header and it is safe to remove or set to 0."]);
          if (pg.chain.length > 1) extra.push(["info", "The address redirected. Headers were read from " + pg.url]);
          var score = Math.round((pts / max) * 100), grade = score >= 90 ? "A" : score >= 75 ? "B" : score >= 55 ? "C" : score >= 35 ? "D" : "F";
          var bd = { pass: "ok", warn: "warn", fail: "bad" }, lab = { pass: "Good", warn: "Weak", fail: "Missing" };
          return [
            { stats: [["Grade", grade], ["Score", score + " / 100"], ["Headers in place", rows.filter(function (r) { return r.state === "pass"; }).length + " of " + rows.length], ["Missing", rows.filter(function (r) { return r.state === "fail"; }).length]] },
            { verdict: score >= 75 ? ["ok", "Grade " + grade, "The main security headers are in place."] : score >= 55 ? ["warn", "Grade " + grade, "Some protection is set. Add the missing headers below."] : ["bad", "Grade " + grade, "Most security headers are missing."] },
            { title: "Security headers", csv: "security-headers.csv", table: { head: ["Header", "Result", "Value"], rows: rows.map(function (r) { return [r.name, { badge: bd[r.state], text: lab[r.state] }, short(r.value || "(not sent)", 140)]; }) } },
            { title: "Findings and fixes", checks: rows.map(function (r) { return [r.state, r.name + ": " + r.text, r.fix]; }).concat(extra) },
            { note: "The grade is our own weighting: HSTS and CSP count most. Security headers are not a search ranking factor. They protect visitors and the site's reputation." },
          ];
        });
      },
      guideUpdated: "December 2026 against MDN Web Docs' HTTP header reference, the OWASP HTTP Headers Cheat Sheet and hstspreload.org (checked December 23, 2026)",
      guide: {
        about: [
          "The Security Headers Checker is a free Passive Array tool, with no sign-up, that requests a URL, reads the HTTP response headers of the final page after any redirects, and grades six security headers from A to F. Security headers are instructions a web server sends with a page to switch on protections built into browsers: forcing https, limiting which scripts can run, blocking framing by other sites, stopping file type guessing, and limiting what is shared with other sites.",
          "The six graded headers are Strict-Transport-Security (HSTS), Content-Security-Policy (CSP), X-Frame-Options, X-Content-Type-Options, Referrer-Policy and Permissions-Policy. The Security Headers Checker also reports four other headers when a page sends them, without counting them in the grade: X-Powered-By and a Server header with a version number, which reveal the software behind the site; Cross-Origin-Opener-Policy; and X-XSS-Protection, which MDN marks as deprecated.",
          "The request is sent from Passive Array's server with a Chrome desktop user agent, and only the headers are read, not the page content. The result shows the grade, a score out of 100, how many of the six headers are in place and how many are missing, a table with the value of each header, and a finding with a fix for every gap. The table downloads as security-headers.csv.",
        ],
        how: [
          "Enter the URL of a page, such as https://example.com/. An address typed without https:// is checked over https.",
          "Press Check security headers.",
          "Read the grade and score, then the Security headers table: Good, Weak or Missing for each header, with the value the server sent.",
          "Work through Findings and fixes. Each finding gives the header line to add, such as X-Content-Type-Options: nosniff.",
          "Add the headers in the web server, CDN or hosting configuration, then run the check again to confirm the new grade.",
        ],
        sections: [
          {
            h: "How does the Security Headers Checker grade a page?",
            p: [
              "The Security Headers Checker gives each header a weight and rates it Good (full weight), Weak (half weight) or Missing (no points). HSTS and Content-Security-Policy weigh 3 points each, X-Frame-Options and X-Content-Type-Options 2 points each, and Referrer-Policy and Permissions-Policy 1 point each, 12 points in all. The score is the share of the 12 points earned, out of 100, and the grade bands are A from 90, B from 75, C from 55, D from 35 and F below 35. The weighting is Passive Array's own, not an industry standard.",
              "Example: a page on https with a one year HSTS policy, X-Frame-Options, nosniff and a Referrer-Policy, but no Content-Security-Policy and no Permissions-Policy, earns 3 + 2 + 2 + 1 + 0.5 = 8.5 of 12 points, a score of 71 and grade C. Adding a report-only CSP, rated Weak for 1.5 points, lifts the page to 10 points, a score of 83 and grade B.",
              "Each header is rated by these rules:",
            ],
            list: [
              "Strict-Transport-Security: Good when max-age is at least 15,552,000 seconds (180 days); Weak when it is shorter; Missing when the header is absent or the final page is not on https, because browsers ignore HSTS sent over http, according to MDN. The finding names includeSubDomains and preload when they are set.",
              "Content-Security-Policy: Good when a policy is sent; Weak when only Content-Security-Policy-Report-Only is sent, which reports violations but blocks nothing, or when the policy allows unsafe-inline or unsafe-eval without a nonce, a sha256 hash or strict-dynamic; Missing otherwise.",
              "X-Frame-Options: Good when the header is sent or when the CSP contains frame-ancestors; Missing otherwise.",
              "X-Content-Type-Options: Good when the value contains nosniff; Missing otherwise.",
              "Referrer-Policy: Good for any policy except unsafe-url and no-referrer-when-downgrade, which are Weak because they send full addresses to other sites. A missing Referrer-Policy is rated Weak, not Missing, because browsers then use strict-origin-when-cross-origin, the default MDN describes.",
              "Permissions-Policy: Good when the header is sent; Weak when it is absent.",
            ],
          },
          {
            h: "Which security headers do MDN and OWASP recommend?",
            p: [
              "The OWASP HTTP Headers Cheat Sheet, checked on December 23, 2026, recommends the values below, and MDN Web Docs documents the same headers. The Security Headers Checker's suggested fixes follow the same direction, with two differences: it suggests X-Frame-Options: SAMEORIGIN, which still lets the site frame its own pages, where OWASP suggests DENY; and it suggests an HSTS max-age of one year, where OWASP suggests two.",
            ],
            list: [
              "Strict-Transport-Security: max-age=63072000; includeSubDomains; preload (two years). MDN's basic example is max-age=31536000; includeSubDomains (one year), and hstspreload.org requires at least 31536000 seconds, includeSubDomains and preload for the HSTS preload list.",
              "Content-Security-Policy: no single value. OWASP calls CSP complex to configure and maintain and points to its separate CSP cheat sheet.",
              "X-Frame-Options: DENY, or the CSP frame-ancestors directive where possible. OWASP says frame-ancestors makes X-Frame-Options obsolete in browsers that support it, and MDN says modern browsers ignore an X-Frame-Options header that uses the old ALLOW-FROM value.",
              "X-Content-Type-Options: nosniff.",
              "Referrer-Policy: strict-origin-when-cross-origin, set explicitly rather than left to the browser default.",
              "Permissions-Policy: turn off the features the site does not need, for example geolocation=(), camera=(), microphone=().",
              "Cross-Origin-Opener-Policy: same-origin.",
              "X-XSS-Protection: do not set it, or turn it off with X-XSS-Protection: 0. MDN marks the header as deprecated and warns that it can create cross-site scripting vulnerabilities in otherwise safe sites.",
              "Server and X-Powered-By: remove them, or use values that do not reveal software versions.",
            ],
          },
          {
            h: "Do security headers affect SEO?",
            p: [
              "Security headers are not a Google ranking signal that Google documents. Google's page experience documentation says that beyond Core Web Vitals, other page experience aspects, which include serving pages securely over HTTPS, don't directly help a site rank higher in search results. The Security Headers Checker's own result note says the same: security headers protect visitors and the site's reputation.",
              "Security headers matter for search indirectly. A site that is hacked, for example through an injected script, can serve spam to visitors and lose their trust, and Google Search Console reports hacked content in its Security issues report. A Content-Security-Policy and the other headers make some of those attacks harder; they do not replace software updates.",
            ],
          },
          {
            h: "What can the Security Headers Checker not see?",
            p: ["The Security Headers Checker reads the headers of one response. Its limits:"],
            list: [
              "One URL. Headers can differ between pages, file types and subdomains. Check the home page, a main template page and a file such as a PDF separately.",
              "Headers only. A Content-Security-Policy set in an HTML meta tag is not read, so a page with only a meta CSP shows CSP as Missing. MDN says frame-ancestors does not work in a meta tag, and X-Frame-Options in a meta tag has no effect.",
              "Presence, not strength. Apart from the unsafe-inline and unsafe-eval check, the checker does not test whether a CSP is effective. It accepts any X-Frame-Options value, including the obsolete ALLOW-FROM, and any frame-ancestors value. A policy that uses sha384 or sha512 hashes with unsafe-inline is rated Weak, because only sha256 hashes are recognised.",
              "Six graded headers. Cross-Origin-Embedder-Policy, Cross-Origin-Resource-Policy, Clear-Site-Data and cookie attributes are not graded. To see every header a server sends, use the HTTP Header Checker.",
              "One request from a server. A CDN or firewall can answer Passive Array's server differently from a visitor's browser.",
            ],
          },
        ],
        faq: [
          ["Which security header should I add first?", "X-Content-Type-Options: nosniff, Referrer-Policy and X-Frame-Options are low risk on almost any site, and HSTS is safe once every page and subdomain works over https. Add Content-Security-Policy last: send it first as Content-Security-Policy-Report-Only to see what the policy would block, then switch to enforcing it."],
          ["Is HSTS risky?", "HSTS tells browsers to use only https for the host for max-age seconds, so pages or subdomains that still work only over http become unreachable for visitors who have seen the header. MDN notes that includeSubDomains blocks access to subdomains that can only be served over http. Start with a short max-age, raise it to one year once everything works, and add preload only after reading the requirements on hstspreload.org."],
          ["Should I still use X-XSS-Protection?", "No. MDN marks X-XSS-Protection as deprecated and non-standard, and the OWASP HTTP Headers Cheat Sheet says not to set it or to turn it off with X-XSS-Protection: 0. The Security Headers Checker reports a value other than 0 as information and leaves the header out of the grade. A Content-Security-Policy that blocks inline JavaScript is the replacement."],
          ["Do I need X-Frame-Options if I use frame-ancestors?", "Only for older browsers. OWASP says the CSP frame-ancestors directive makes X-Frame-Options obsolete in browsers that support it, and MDN notes that X-Frame-Options is also supported in older browsers. The Security Headers Checker rates framing protection Good when either is present, and sending both with the same rule does no harm."],
          ["Where do I add security headers?", "Security headers are added where responses are produced: the web server configuration (for example Header set in Apache or add_header in nginx), a CDN rule, or the hosting platform's headers settings. The page's HTML cannot set most of them; MDN says X-Frame-Options in a meta tag has no effect and frame-ancestors is not supported there."],
        ],
      },
    },
    {
      slug: "gzip-compression-checker", name: "Gzip and Brotli Compression Checker", kind: "F", button: "Check compression",
      lead: "Confirm that a page is served with gzip, Brotli or zstd compression, see how much smaller it travels, and test its CSS and JavaScript files too.",
      fields: [
        { id: "url", label: "URL", hint: "a page, or a CSS or JavaScript file", type: "url", placeholder: "https://example.com/" },
        { id: "assets", label: "Also test the page's first 8 CSS and JavaScript files", type: "checkbox", value: true },
      ],
      test: { url: TEST_URL },
      run: function (v, ctx) {
        var url = PA.needUrl(v.url), NAMES = { br: "Brotli", gzip: "Gzip", "x-gzip": "Gzip", deflate: "Deflate", zstd: "Zstandard" };
        return Promise.all([ctx.page(url), ctx.page(url, { identity: true, noBody: true }).then(function (r) { return r; }, function () { return null; })]).then(function (two) {
          var pg = two[0], id = two[1], enc = (pg.headers["content-encoding"] || "").toLowerCase().trim(), cl = parseInt(pg.headers["content-length"], 10);
          var idLen = id ? parseInt(id.headers["content-length"], 10) : NaN, idEnc = id ? (id.headers["content-encoding"] || "").toLowerCase() : "";
          var full = !pg.truncated && pg.bytes ? pg.bytes : idLen > 0 && !idEnc ? idLen : 0, sent = enc && cl > 0 ? cl : 0;
          var saving = full && sent && sent < full ? Math.round((1 - sent / full) * 100) : null, textual = /text\/|javascript|json|xml|svg/.test(pg.type || "");
          var checks = [];
          checks.push(enc ? ["pass", "The response is compressed with " + (NAMES[enc] || enc) + " (content-encoding: " + enc + ")."] : textual ? ["fail", "The response is not compressed. No content-encoding header was sent although the request accepted Brotli and gzip.", "Turn on Brotli or gzip for text files in your server or CDN settings."] : ["info", "Not compressed, which is normal for " + (pg.type || "this file type") + ". Images, video and fonts are already compressed."]);
          if (enc === "gzip" || enc === "x-gzip" || enc === "deflate") checks.push(["info", "Brotli usually makes text files a little smaller than gzip, and all current browsers support it.", "If your server or CDN offers Brotli, enable it."]);
          if (enc && saving == null) checks.push(["info", "The compressed size is unknown because the server streams the response without a content-length header. That is common and harmless."]);
          if (enc && !/accept-encoding/i.test(pg.headers.vary || "")) checks.push(["info", "The Vary header does not include Accept-Encoding. Large CDNs handle this internally, but behind other proxies a cache could hand a compressed copy to a client that cannot read it.", "If you run your own cache or proxy, add Vary: Accept-Encoding."]);
          if (id && idEnc) checks.push(["info", "The server sent a compressed response even when asked for none (content-encoding: " + idEnc + ")."]);
          if (full && full < 1000 && !enc) checks.push(["info", "The file is under 1 KB. Compressing very small files saves almost nothing."]);
          var list = v.assets && pg.doc ? assetsOf(pg.doc, pg.url, 30).filter(function (a) { return a.kind !== "Image"; }).slice(0, 8) : [];
          return PA.pool(list, 4, function (a) { return ctx.page(a.url, { noBody: true }); }).then(function (as) {
            var rows = as.map(function (r, i) { var a = list[i]; if (r.error) return [a.kind, link(a.url, 70), { badge: "warn", text: "No answer" }, ""]; var e = (r.headers["content-encoding"] || "").toLowerCase(), n = parseInt(r.headers["content-length"], 10); return [a.kind, link(a.url, 70), e ? { badge: "ok", text: NAMES[e] || e } : { badge: "bad", text: "Not compressed" }, n > 0 ? PA.bytes(n) : "Not stated"]; });
            var plain = rows.filter(function (r) { return r[2].text === "Not compressed"; }).length;
            if (list.length) checks.push(plain ? ["warn", plain + " of " + list.length + " CSS and JavaScript files tested are not compressed.", "Enable compression for text/css and application/javascript."] : ["pass", "All " + list.length + " CSS and JavaScript files tested are compressed."]);
            return [
              { stats: [["Compression", enc ? NAMES[enc] || enc : "None"], ["Uncompressed size", full ? PA.bytes(full) : "Unknown"], ["Transferred size", sent ? PA.bytes(sent) : enc ? "Not stated" : full ? PA.bytes(full) : "Unknown"], ["Saving", saving == null ? (enc ? "Unknown" : "0%") : saving + "%"]] },
              { verdict: enc ? ["ok", (NAMES[enc] || enc) + " is on", saving != null ? "The file travels " + saving + "% smaller than its full size." : "The response is compressed. The server did not state the compressed size."] : textual ? ["bad", "Not compressed", "This text file is sent at full size."] : ["warn", "Not compressed", "No compression, which is expected for this file type."] },
              saving != null ? { title: "Size", bars: [["Uncompressed", full, PA.bytes(full)], ["Transferred", sent, PA.bytes(sent)]] } : null,
              { title: "Checks", checks: checks },
              list.length ? { title: "CSS and JavaScript files", csv: "compression.csv", table: { head: ["Type", "File", "Compression", "Transferred size"], rows: rows } } : null,
              { note: "Our server asks for Brotli, gzip or deflate, as a browser does. Sizes come from the content-length header, so they are unknown when the server does not send one." },
            ];
          });
        });
      },
      guideUpdated: "December 2026 against MDN, Content-Encoding reference, Apache HTTP Server mod_brotli documentation and Can I use, Brotli (checked December 22, 2026)",
      guide: {
        about: [
          "The Gzip and Brotli Compression Checker is a free Passive Array tool, with no sign-up, that requests a URL the way a browser does and reports whether the response is compressed with gzip, Brotli, Zstandard or deflate, and how much smaller it travels. HTTP compression shrinks text files such as HTML, CSS, JavaScript, JSON and SVG before they are sent. The server names the method in the Content-Encoding response header, and the browser decodes the file. MDN's Content-Encoding reference lists gzip, deflate, br (Brotli, RFC 7932) and zstd (Zstandard, RFC 8878) among the standard values.",
          "The result starts with four figures: the compression method, the uncompressed size, the transferred size and the saving. A verdict follows, with a size chart when both sizes are known, then a list of checks and, when you test a page, a table of up to 8 of its CSS and JavaScript files with the compression and transferred size of each, with a CSV download.",
          "The Gzip and Brotli Compression Checker sends two requests: one that accepts Brotli, gzip or deflate, as a browser does, and one that asks for no compression. The saving is 1 minus the transferred size divided by the uncompressed size, rounded to a whole percent. The transferred size comes from the Content-Length header, so the saving shows as Unknown when the server streams the compressed file without one, which is common on CDNs.",
        ],
        how: [
          "Enter the URL of a page, or of a single CSS or JavaScript file, including https://.",
          "Leave Also test the page's first 8 CSS and JavaScript files ticked to test the files the page loads, or untick it to test only the URL you entered.",
          "Press Check compression. Passive Array's server fetches the URL and stores nothing.",
          "Read the verdict and the Checks list. A text file sent without compression is the result to fix. Gzip instead of Brotli is a smaller improvement.",
          "Download the CSV of CSS and JavaScript files to give a developer the list of files that are not compressed.",
        ],
        sections: [
          {
            h: "What do the Gzip and Brotli Compression Checker results mean?",
            p: ["A compressed response passes, and an uncompressed text response fails. The Gzip and Brotli Compression Checker treats a file as text when its content type contains text/, javascript, json, xml or svg. The rules in the tool's code:"],
            list: ["Any Content-Encoding value: pass, with the method named (Brotli, Gzip, Zstandard or Deflate).", "No Content-Encoding on a text file: fail, with the fix to turn on Brotli or gzip for text files in the server or CDN settings.", "No Content-Encoding on an image, video or font: information only, because those formats are already compressed. MDN notes that compressing already compressed media such as JPEG or ZIP files can increase the file size.", "Gzip or deflate: a note that Brotli usually makes text files a little smaller.", "Compressed but no Content-Length header: the saving is Unknown, which the tool calls common and harmless.", "Vary header without Accept-Encoding: a note for sites behind their own cache or proxy, which should send Vary: Accept-Encoding.", "Uncompressed file under 1 KB: a note that compressing very small files saves almost nothing.", "CSS and JavaScript files: a warning that counts the files sent without compression, or a pass when all of them are compressed."],
          },
          {
            h: "Example: the Apache HTTP Server home page on December 22, 2026",
            p: ["Checked with the Gzip and Brotli Compression Checker on December 22, 2026, the Apache HTTP Server project home page (https://httpd.apache.org/) was sent with gzip. The uncompressed HTML was 8,683 bytes (8.5 KB) and the Content-Length of the gzip response was 2,756 bytes (2.7 KB), so the saving was 1 minus 2,756 divided by 8,683, which rounds to 68%. The checks added the note that Brotli usually makes text files a little smaller than gzip.", "The page loads 2 CSS and JavaScript files. The stylesheet apsite.css came back gzip compressed at 5.5 KB, and a script from another host, www.apachecon.com, came back without compression at 2.3 KB, so the checks warned that 1 of 2 files tested is not compressed. The same check on the Passive Array home page (https://passivearray.com/) found Brotli on the 103.8 KB HTML page and on all 4 of its CSS and JavaScript files, but no Content-Length header, so the transferred size read Not stated and the saving Unknown."],
          },
          {
            h: "What are the limits of the Gzip and Brotli Compression Checker?",
            p: ["The Gzip and Brotli Compression Checker reads the headers of one request per file. It does not measure the speed gain. Its limits:"],
            list: ["The saving needs a Content-Length header. Many servers and CDNs stream compressed files without one, and then the saving cannot be measured from outside.", "Up to 8 CSS and JavaScript files. Images, fonts, files beyond the first 8 and files that scripts load later are not tested.", "Files on other hosts count. A third party script without compression is listed like your own files, although only its host can fix it.", "One request from one server. A CDN can compress differently for other locations or clients.", "Large pages. The uncompressed size comes from the first 1,500 KB of the body, or else from the Content-Length of the uncompressed response when the server sends one."],
          },
        ],
        faq: [
          ["Is Brotli better than gzip?", "For text files, Brotli usually produces smaller output than gzip. Browser support is no obstacle: Can I use put Brotli support at 97.35% of global browser usage in December 2026, including current Chrome, Edge, Firefox, Safari and Opera. Gzip is still a good result. A text file with no compression at all is the result to fix."],
          ["Should images be compressed with gzip?", "No. JPEG, PNG, WebP, AVIF, video and WOFF2 fonts are already compressed, and MDN's Content-Encoding reference says compressing already compressed media is usually not appropriate because it can increase the file size. SVG images are text, so they should be compressed."],
          ["How do I enable compression?", "Most CDNs and hosts have a switch for it. On Apache HTTP Server, mod_deflate provides gzip and mod_brotli provides Brotli in version 2.4.26 and later. On Nginx, the gzip directives turn on gzip. Passive Array's Htaccess Generator writes the Apache rules for both."],
          ["Why does the checker show the saving as Unknown?", "The saving is Unknown when the server sends a compressed file without a Content-Length header, which happens when the response is streamed in chunks (Transfer-Encoding: chunked). The file is still compressed. Only its transferred size is not stated. On December 22, 2026, the home pages of passivearray.com, example.com and w3.org were all sent this way with Brotli."],
          ["Why does the checker also ask for no compression?", "The second request, with Accept-Encoding: identity, gives the uncompressed size from its Content-Length header when the first body is too large to read in full. It also shows whether the server ignores the request and compresses anyway, which the Gzip and Brotli Compression Checker reports as a note."],
        ],
      },
    },
    {
      slug: "http2-checker", name: "HTTP/2 and HTTP/3 Checker", kind: "F", button: "Check protocols",
      lead: "Test whether a website supports HTTP/2 and advertises HTTP/3, and see the TLS version it negotiates.",
      fields: [{ id: "domain", label: "Website", type: "text", placeholder: "example.com" }],
      test: { domain: "passivearray.com" },
      run: function (v, ctx) {
        var start = PA.needUrl(v.domain, "a website");
        return ctx.page(start, { noBody: true, ua: "chrome" }).then(function (pg) {
          var host = new URL(pg.url).hostname, secure = /^https:/.test(pg.url), alt = pg.headers["alt-svc"] || "";
          return (secure ? ctx.tls(host).then(function (t) { return t; }, function (e) { return { error: e.message }; }) : Promise.resolve({ error: "The site does not use https." })).then(function (t) {
            var h2 = !t.error && t.alpn === "h2", h3 = /\bh3(-\d+)?\s*=/.test(alt), h3v = PA.uniq(alt.match(/\bh3(-\d+)?(?=\s*=)/g) || []), checks = [];
            checks.push(!secure ? ["fail", "The site is served over plain http. Browsers only use HTTP/2 and HTTP/3 over https.", "Install a certificate and redirect to https."] : t.error ? ["warn", "The TLS connection could not be inspected: " + t.error] : h2 ? ["pass", "HTTP/2 is supported. The server chose h2 during the TLS handshake (ALPN)."] : ["fail", "HTTP/2 is not offered. The server negotiated " + (t.alpn || "no protocol, which means HTTP/1.1") + ".", "Enable HTTP/2 in the web server or put the site behind a CDN that supports it."]);
            checks.push(h3 ? ["pass", "HTTP/3 is advertised in the alt-svc header (" + h3v.join(", ") + ")."] : ["info", "HTTP/3 is not advertised. No h3 entry in an alt-svc header on this response.", "HTTP/3 is optional. Most CDNs can switch it on with one setting."]);
            if (!t.error) checks.push(/1\.3/.test(t.protocol) ? ["pass", "TLS 1.3 is negotiated, the current version."] : /1\.2/.test(t.protocol) ? ["info", "TLS 1.2 is negotiated. It is still secure. TLS 1.3 saves a round trip on new connections."] : ["fail", "An outdated TLS version is in use: " + t.protocol + ".", "Disable TLS 1.0 and 1.1 and enable 1.2 and 1.3."]);
            if (pg.chain.length > 1) checks.push(["info", "The address redirected to " + pg.url + ", and that host was tested."]);
            return [
              { stats: [["HTTP/2", !secure || t.error ? "Unknown" : h2 ? "Yes" : "No"], ["HTTP/3", h3 ? "Advertised" : "Not advertised"], ["TLS version", t.error ? "Unknown" : t.protocol || "Unknown"], ["Host tested", host]] },
              { verdict: h2 && h3 ? ["ok", "HTTP/2 and HTTP/3", "The site offers both modern protocols."] : h2 ? ["ok", "HTTP/2", "The site supports HTTP/2. HTTP/3 is not advertised."] : ["bad", "HTTP/1.1 only", "No HTTP/2 support was found."] },
              { title: "Checks", checks: checks },
              alt ? { title: "alt-svc header", code: alt } : null,
              { note: "HTTP/2 support is read from the TLS handshake with the site's host. HTTP/3 is detected from the alt-svc header only. No QUIC connection is made, and a CDN may not send the header on every response." },
            ];
          });
        });
      },
      guideUpdated: "December 2026 against RFC 9113, RFC 9114, RFC 8996 and Google's crawler overview (checked December 23, 2026)",
      guide: {
        about: [
          "The HTTP/2 and HTTP/3 Checker is a free Passive Array tool, with no sign-up, that tests which versions of HTTP a website's server offers. HTTP/2 (RFC 9113, June 2022) lets a browser fetch many files over one connection at the same time and compresses request and response headers. HTTP/3 (RFC 9114, June 2022) carries the same HTTP semantics over QUIC, a transport that runs over UDP and copes better with slow or lossy networks. A server that offers only HTTP/1.1 handles one request at a time on each connection.",
          "The HTTP/2 and HTTP/3 Checker answers three questions about the host that serves the page. HTTP/2: the tool opens a TLS connection to port 443, offers h2 and http/1.1 through ALPN (Application-Layer Protocol Negotiation), and reports Yes when the server picks h2. HTTP/3: the tool reads the alt-svc response header and reports Advertised when it contains an h3 entry, which is how RFC 9114 says a server announces an HTTP/3 endpoint. TLS version: the tool reports the version negotiated in the same handshake, such as TLSv1.3.",
          "The result shows four figures (HTTP/2, HTTP/3, TLS version and the host tested), a verdict, a Checks list and, when the server sends one, the full alt-svc header. The tool first loads the address with a Chrome user agent and follows redirects, so a domain that redirects to its www version is tested on the www host.",
        ],
        how: [
          "Enter the website, for example example.com, or any full page address on it.",
          "Press Check protocols. Passive Array's server loads the address, follows any redirects and opens a TLS connection to the final host. Nothing is stored.",
          "Read the verdict: HTTP/2 and HTTP/3, HTTP/2, or HTTP/1.1 only.",
          "Read the Checks list for the TLS version and the h3 entries found in the alt-svc header.",
          "After you change a server or CDN setting, wait five minutes and run the check again to confirm the change is live. The browser may reuse a TLS result for up to 5 minutes.",
        ],
        sections: [
          {
            h: "How does the HTTP/2 and HTTP/3 Checker grade a site?",
            p: ["The HTTP/2 and HTTP/3 Checker gives one of three verdicts and grades each check with fixed rules from the tool's code:"],
            list: [
              "HTTP/2 and HTTP/3: the server picked h2 in the TLS handshake and the alt-svc header lists an h3 entry.",
              "HTTP/2: the server picked h2 and no h3 entry was found. HTTP/3 not advertised is shown as information, not as a failure, because HTTP/3 is optional.",
              "HTTP/1.1 only: no h2 was negotiated. The HTTP/2 check fails when the server picks http/1.1 or no protocol, and the tool suggests enabling HTTP/2 in the web server or using a CDN that supports it.",
              "Plain http: a site served without https fails, because HTTP/2 is negotiated during the TLS handshake (RFC 9113, section 3.2) and the cleartext upgrade to HTTP/2 is deprecated.",
              "TLS version: TLS 1.3 passes, TLS 1.2 is shown as information (still secure, and the tool notes that TLS 1.3 saves a round trip on new connections), and TLS 1.0 or 1.1 fails. RFC 8996 (March 2021) formally deprecated TLS 1.0 and 1.1.",
              "TLS connection not inspected: when the handshake fails or times out after 8 seconds, the HTTP/2 figure reads Unknown and the check is a warning. The verdict still reads HTTP/1.1 only in that case, so read the Checks list before acting on it.",
            ],
          },
          {
            h: "Example: what does the HTTP/2 and HTTP/3 Checker report for passivearray.com?",
            p: ["Checked with the HTTP/2 and HTTP/3 Checker on December 22 and again on December 23, 2026, passivearray.com (the tool's own test site, hosted on Vercel) got the verdict HTTP/2. The four figures read: HTTP/2 Yes, HTTP/3 Not advertised, TLS version TLSv1.3, host tested passivearray.com.", "The Checks list had three lines. HTTP/2 passed because the server chose h2 during the TLS handshake (ALPN). HTTP/3 was shown as information because no alt-svc header with an h3 entry came back on that response. TLS 1.3 passed as the current version. No alt-svc header block appeared, because the response carried no alt-svc header."],
          },
          {
            h: "What are the limits of the HTTP/2 and HTTP/3 Checker?",
            p: ["The HTTP/2 and HTTP/3 Checker tests one host from one location, and it reads HTTP/3 support from a header rather than from a real HTTP/3 connection. Its limits:"],
            list: [
              "No QUIC connection. HTTP/3 is detected only from the alt-svc header. A CDN can support HTTP/3 and still leave the header off a given response, so Not advertised does not prove that HTTP/3 is off.",
              "One host only. Third party hosts for scripts, fonts, images and analytics are not tested, and each of them negotiates its own protocol.",
              "Port 443 only. The TLS check connects to the standard https port of the final host.",
              "One location. A CDN can answer differently in other regions.",
              "Not a speed test. The tool reports which protocols are available, not how fast pages load. Passive Array's PageSpeed Checker measures load performance.",
            ],
          },
        ],
        faq: [
          ["Does HTTP/2 help SEO?", "Not directly. Google's crawler overview says crawling over HTTP/2 can save computing resources, such as CPU and RAM, for the site and for Googlebot, but brings no Google product specific benefit, for example no ranking boost in Google Search. The practical benefit of HTTP/2 is faster loading for visitors on pages with many files."],
          ["Does Googlebot crawl over HTTP/2?", "Sometimes. Google's crawlers and fetchers support HTTP/1.1 and HTTP/2, use HTTP/1.1 by default, and pick the version they expect to perform best, which can change between crawling sessions, according to Google's crawler overview (checked December 23, 2026). A site that does not want to be crawled over HTTP/2 can answer Google's HTTP/2 requests with status 421. The same page does not list HTTP/3 as a crawling protocol."],
          ["Do I need HTTP/3?", "HTTP/3 is optional. A browser learns about an HTTP/3 endpoint from the alt-svc header (RFC 9114, section 3.1.1) and can still use HTTP/2 or HTTP/1.1, so enabling HTTP/3 on a CDN does not lock out older clients. The gain is largest on slow or lossy networks, such as mobile connections."],
          ["Why does the tool say HTTP/3 is not advertised when my CDN supports it?", "The HTTP/3 setting may be off for the site in the CDN dashboard, or the CDN did not send alt-svc on that particular response. The HTTP/2 and HTTP/3 Checker reads only the response headers and does not open a QUIC connection. Check the CDN setting, then run the test again."],
          ["What does the alt-svc header mean?", "alt-svc (Alternative Services) is a response header in which a server lists other ways to reach the same site. An entry such as h3=\":443\" tells the browser that HTTP/3 is available on UDP port 443 of the same host. The HTTP/2 and HTTP/3 Checker shows the full header when the server sends one and lists the h3 versions it found, for example h3 or h3-29."],
        ],
      },
    },
    {
      slug: "cache-header-checker", name: "Cache Header Checker", kind: "F", button: "Check cache headers",
      lead: "Read the Cache-Control, ETag, Expires and CDN cache headers of a URL in plain English, plus the cache lifetime of the page's CSS, scripts and images.",
      fields: [
        { id: "url", label: "URL", hint: "a page or a single file", type: "url", placeholder: "https://example.com/" },
        { id: "assets", label: "Also check the page's first 9 static files", type: "checkbox", value: true },
      ],
      test: { url: TEST_URL },
      run: function (v, ctx) {
        var url = PA.needUrl(v.url);
        var EXPLAIN = { "public": "Any cache, including CDNs, may store the response.", "private": "Only the visitor's browser may store it, not shared caches.", "no-cache": "A stored copy must be checked with the server before each use.", "no-store": "Nothing may be stored. Every visit downloads it again.", "must-revalidate": "Once stale, the copy must be checked with the server before use.", "proxy-revalidate": "Like must-revalidate, for shared caches only.", "immutable": "The file never changes, so browsers skip revalidation even on reload.", "no-transform": "Proxies must not alter the content.", "stale-while-revalidate": "A stale copy may be served while a fresh one is fetched in the background.", "stale-if-error": "A stale copy may be served if the server fails." };
        function life(h) { var d = cacheDirs(h["cache-control"]); if (d["no-store"]) return { sec: 0, text: "Not stored" }; if (d["no-cache"]) return { sec: 0, text: "Revalidated every time" }; if (d["max-age"] != null && d["max-age"] !== true) return { sec: +d["max-age"], text: dur(+d["max-age"]) }; if (h.expires) { var t = Date.parse(h.expires), base = Date.parse(h.date || "") || Date.now(); if (!isNaN(t)) return { sec: Math.max(0, Math.round((t - base) / 1000)), text: dur(Math.max(0, Math.round((t - base) / 1000))) + " (from Expires)" }; } return { sec: -1, text: "Not set" }; }
        return ctx.page(url).then(function (pg) {
          var h = pg.headers, cc = h["cache-control"] || "", d = cacheDirs(cc), l = life(h), isHtml = /html/.test(pg.type || ""), rows = [], checks = [];
          Object.keys(d).forEach(function (k) { rows.push([k + (d[k] === true ? "" : "=" + d[k]), k === "max-age" ? (+d[k] > 0 ? "Browsers may reuse the response for " + dur(+d[k]) + " without asking the server." : "The copy is stale at once, so browsers check with the server before reusing it.") : k === "s-maxage" ? "Shared caches (CDNs) may reuse it for " + dur(+d[k]) + ". Overrides max-age for them." : (EXPLAIN[k] || "Extension directive.") + (/^stale-/.test(k) && d[k] !== true ? " Window: " + dur(+d[k]) + "." : "")]); });
          checks.push(!cc && !h.expires ? ["warn", "No Cache-Control or Expires header. Browsers will guess how long to keep the file, usually from Last-Modified.", "Send an explicit Cache-Control header."] : ["pass", "Caching rule: " + (cc || "Expires " + h.expires) + "."]);
          if (isHtml) checks.push(l.sec > 86400 && !d["s-maxage"] ? ["warn", "This HTML page may be reused by browsers for " + l.text + ". Visitors will not see updates until then.", "Keep HTML short lived, for example max-age=0, must-revalidate, and cache it at the CDN with s-maxage if needed."] : ["pass", "HTML lifetime in browsers: " + l.text + ". Short lifetimes are right for pages, so edits show up quickly."]);
          else checks.push(l.sec >= 2592000 ? ["pass", "This file may be cached for " + l.text + ", which suits static files."] : l.sec < 0 ? ["warn", "No lifetime is set for this file."] : ["warn", "This file is cached for only " + l.text.toLowerCase() + ".", "Static files with a version or hash in the name can use max-age=31536000, immutable."]);
          checks.push(h.etag || h["last-modified"] ? ["pass", "Revalidation is possible: " + [h.etag ? "ETag " + short(h.etag, 40) : "", h["last-modified"] ? "Last-Modified " + h["last-modified"] : ""].filter(Boolean).join(", ") + ". An unchanged file can be answered with a tiny 304."] : ["warn", "No ETag and no Last-Modified header, so a stale copy must be downloaded again in full.", "Enable ETag or Last-Modified on the server."]);
          if (d["max-age"] != null && h.expires) checks.push(["info", "Both max-age and Expires are sent. max-age wins in every current browser."]);
          if (d["no-store"] && isHtml) checks.push(["info", "no-store also stops the browser's back and forward cache from being used in some browsers, which makes Back slower."]);
          var cdn = h["cf-cache-status"] ? "Cloudflare: " + h["cf-cache-status"] : h["x-vercel-cache"] ? "Vercel: " + h["x-vercel-cache"] : h["x-cache"] ? short(h["x-cache"], 40) : h["x-nf-request-id"] ? "Netlify" : "";
          if (cdn) checks.push(["info", "CDN cache status on this request: " + cdn + (h.age ? ". The copy is " + dur(+h.age) + " old (Age header)." : ".")]);
          if (h.vary) checks.push(["info", "Vary: " + h.vary + ". Caches keep a separate copy for each value of these request headers."]);
          var list = v.assets && pg.doc ? assetsOf(pg.doc, pg.url, 9) : [];
          return PA.pool(list, 4, function (a) { return ctx.page(a.url, { noBody: true }); }).then(function (as) {
            var arows = as.map(function (r, i) { var a = list[i]; if (r.error) return [a.kind, link(a.url, 60), { badge: "warn", text: "No answer" }, ""]; var x = life(r.headers); return [a.kind, link(a.url, 60), { badge: x.sec >= 2592000 ? "ok" : x.sec >= 86400 ? "warn" : "bad", text: x.text }, r.headers["cache-control"] || "(none)"]; });
            var shortLived = arows.filter(function (r) { return r[2].badge === "bad"; }).length;
            if (list.length) checks.push(shortLived ? ["warn", shortLived + " of " + list.length + " static files tested are cached for under a day or not at all.", "Give versioned CSS, JavaScript and images a long max-age."] : ["pass", "The " + list.length + " static files tested are all cached for a day or longer."]);
            return [
              { stats: [["Browser cache lifetime", l.text], ["CDN lifetime (s-maxage)", d["s-maxage"] != null ? dur(+d["s-maxage"]) : "Same as browser"], ["ETag", h.etag ? "Yes" : "No"], ["Last-Modified", h["last-modified"] ? "Yes" : "No"], ["Type", isHtml ? "HTML page" : short(pg.type || "Unknown", 30)]] },
              { title: "Cache-Control directives", empty: "No Cache-Control header was sent.", table: { head: ["Directive", "Meaning"], rows: rows } },
              { title: "Checks", checks: checks },
              list.length ? { title: "Static files on the page", csv: "cache-headers.csv", table: { head: ["Type", "File", "Cache lifetime", "Cache-Control"], rows: arows } } : null,
              { note: "Lifetimes are what the headers allow, read on one request from our server. Thirty days or more is treated as long, which matches the threshold many audit tools use. It is a convention, not a rule." },
            ];
          });
        });
      },
      guideUpdated: "December 2026 against RFC 9111 HTTP Caching (June 2022) and Google Search Central, Crawling December: HTTP caching (December 9, 2024)",
      guide: {
        about: [
          "The Cache Header Checker is a free Passive Array tool, with no sign-up, that requests a URL and explains its HTTP cache headers in plain English: Cache-Control, ETag, Last-Modified, Expires, Age, Vary and the CDN cache status. Cache headers tell browsers and content delivery networks (CDNs) how long they may reuse a copy of a file without asking the server again. When you enter a page, the tool also checks the cache lifetime of up to 9 of the static files the page loads: CSS, JavaScript and images, at most 4 of each type.",
          "The result starts with five figures: the browser cache lifetime, the CDN lifetime (s-maxage), whether an ETag is sent, whether a Last-Modified header is sent, and the content type. A table then explains each Cache-Control directive, a list of checks marks what passes and what needs a change, and a table of the static files shows each file's lifetime and Cache-Control header, with a CSV download.",
          "The Cache Header Checker works out the browser cache lifetime in a fixed order: no-store means the file is not stored, no-cache means it is revalidated every time, max-age gives the lifetime in seconds, and when none of these is set, the Expires date minus the response's Date header gives the lifetime. RFC 9111, the HTTP caching standard (June 2022), says a cache must ignore Expires when max-age is present.",
        ],
        how: [
          "Enter the URL of a page or of a single file, such as a stylesheet or an image, including https://.",
          "Leave Also check the page's first 9 static files ticked to test the CSS, JavaScript and images the page loads, or untick it to check only the URL you entered.",
          "Press Check cache headers. Passive Array's server fetches the URL once and stores nothing.",
          "Read the Checks list first. Each warning comes with a fix, such as the Cache-Control value to send.",
          "Download the static files table as a CSV file to pass the list of short-lived files to a developer.",
        ],
        sections: [
          {
            h: "How long should HTML pages and static files be cached?",
            p: ["HTML pages should have a short browser cache lifetime, so edits appear quickly, and static files whose URLs change when their content changes should have a long one. MDN's Cache-Control reference gives max-age=31536000, immutable (one year) as the header for such cache-busted files. A file whose URL never changes needs a shorter lifetime, or visitors keep the old version after an update.", "The Cache Header Checker treats 30 days or more as a long lifetime. That threshold is a convention many audit tools use, not a rule in the HTTP standard. The thresholds in the tool's code:"],
            list: ["HTML page: a browser lifetime over 1 day (86,400 seconds) with no s-maxage gets a warning, because visitors will not see updates until their copy expires. The suggested fix is max-age=0, must-revalidate, with s-maxage if the page should be cached at the CDN.", "Single static file: 30 days (2,592,000 seconds) or more passes. A shorter lifetime, or none, gets a warning.", "Static files on a page: in the table, 30 days or more gets an ok badge, 1 to 30 days a warn badge and under 1 day a bad badge. The summary check warns when any file is cached for under a day or not at all.", "No Cache-Control and no Expires: a warning, because browsers then choose a lifetime themselves, usually from Last-Modified. RFC 9111 names 10% of the time since Last-Modified as a typical setting for that guess."],
          },
          {
            h: "Example: the Passive Array home page on December 22, 2026",
            p: ["Checked with the Cache Header Checker on December 22, 2026, the Passive Array home page (https://passivearray.com/) sent Cache-Control: public, max-age=0, must-revalidate. The tool reported a browser cache lifetime of 0 seconds, no s-maxage, an ETag and a Last-Modified header. All three main checks passed: a caching rule is set, the HTML lifetime is short, and revalidation is possible, so an unchanged page can be answered with a small 304 Not Modified response.", "The page's 4 static files, 2 CSS and 2 JavaScript files with a version string in the URL such as shared.css?v=1f0694f8b1, each sent public, max-age=31536000, immutable, a lifetime of 1 year. The CDN line read Vercel: HIT with an Age of 1 day, meaning Vercel's CDN served a stored copy. The result shows the usual pattern: HTML that browsers check on every visit, and versioned files that browsers reuse until the version string changes."],
          },
          {
            h: "What are the limits of the Cache Header Checker?",
            p: ["The Cache Header Checker reads what the headers allow on one request; it does not measure whether browsers or CDNs actually reuse the copy. Its limits:"],
            list: ["One request from one server. A CDN can answer other locations, logged-in visitors or other devices with different headers.", "Up to 9 static files. Fonts, files loaded later by scripts, and files beyond the first 4 of each type are not tested.", "Thirty days is a convention. The long-lifetime threshold is not part of the HTTP standard.", "Headers only. The tool does not change your server settings; the fixes go in your server, CDN or hosting configuration."],
          },
        ],
        faq: [
          ["What is the difference between no-cache and no-store?", "no-cache allows a cache to store a copy but requires it to check with the server before every use. no-store forbids storing the response at all, so every visit downloads it again. The Cache Header Checker shows no-cache as Revalidated every time and no-store as Not stored."],
          ["What Cache-Control header should static files have?", "If the file's URL contains a version or hash that changes with its content, max-age=31536000, immutable is the standard choice, as MDN's Cache-Control reference shows. If the URL never changes, use a shorter lifetime so updates reach visitors."],
          ["Which wins when both max-age and Expires are sent?", "max-age wins. RFC 9111 says a cache must ignore the Expires header when the response has a Cache-Control max-age directive. The Cache Header Checker adds a note when a response sends both."],
          ["Do cache headers affect SEO?", "Cache headers mainly affect page speed for returning visitors and server load. For crawling, Google's crawlers support conditional requests with ETag and with Last-Modified, according to Google Search Central (December 9, 2024), which strongly recommends ETag. An unchanged page can then be answered with a 304 response, which saves crawling resources on both sides."],
          ["What does the CDN cache status mean?", "The CDN cache status is a header the CDN adds to say whether it served a stored copy. The Cache Header Checker reads cf-cache-status from Cloudflare, x-vercel-cache from Vercel and x-cache from other CDNs, and also recognises Netlify. HIT means the CDN served a stored copy and MISS means it fetched the file from the origin server. The Age header shows how old the stored copy is."],
        ],
      },
    },
    {
      slug: "trailing-slash-checker", name: "Trailing Slash Checker", kind: "F", button: "Check both versions",
      lead: "Test a URL with and without its trailing slash to see whether one redirects to the other or both load as duplicate pages.",
      fields: [{ id: "url", label: "Page URL", hint: "an inner page, not the homepage", type: "url", placeholder: "https://example.com/about/" }],
      test: { url: "https://passivearray.com/pricing/" },
      run: function (v, ctx) {
        var u = new URL(PA.needUrl(v.url));
        if (u.pathname === "/") throw new Error("Enter an inner page such as https://" + u.host + "/about/. The homepage is the same address with or without the slash.");
        if (/\.[a-z0-9]{2,5}$/i.test(u.pathname)) throw new Error("That address ends in a file name (" + u.pathname.split("/").pop() + "). Trailing slashes only matter for addresses without a file extension.");
        var bare = u.pathname.replace(/\/+$/, ""), withS = u.origin + bare + "/" + u.search, without = u.origin + bare + u.search;
        var grab = function (x) { return ctx.page(x).then(function (pg) { return { first: pg.chain[0].status, status: pg.status, final: pg.url, hops: pg.chain.length - 1, canonical: pg.doc ? P.canonicals(pg.doc, pg.url)[0] || "" : "" }; }, function (e) { return { error: e.message }; }); };
        return Promise.all([grab(withS), grab(without)]).then(function (two) {
          var a = two[0], b = two[1], checks = [], verdict;
          if (a.error && b.error) throw new Error(a.error);
          var aOk = !a.error && a.status === 200 && !a.hops, bOk = !b.error && b.status === 200 && !b.hops;
          var aTo = !a.error && a.hops && sameUrl(a.final, without) && a.status === 200, bTo = !b.error && b.hops && sameUrl(b.final, withS) && b.status === 200;
          if (aOk && bTo || bOk && aTo) {
            var keep = aOk ? "with" : "without", red = aOk ? b : a;
            verdict = ["ok", "One version", "The site uses the version " + keep + " a trailing slash and redirects the other one to it."];
            checks.push(["pass", "The version " + (aOk ? "without" : "with") + " a slash redirects to the version " + keep + " one."]);
            checks.push(red.first === 301 || red.first === 308 ? ["pass", "The redirect is permanent (" + red.first + ")."] : ["warn", "The redirect is temporary (" + red.first + ").", "Use 301 or 308 so search engines settle on one address."]);
            if (red.hops > 1) checks.push(["warn", "The redirect takes " + red.hops + " hops."]);
          } else if (aOk && bOk) {
            var same = a.canonical && b.canonical && sameUrl(a.canonical, b.canonical);
            verdict = same ? ["warn", "Both load", "Both versions answer 200, but they share one canonical, so search engines are told which to index."] : ["bad", "Duplicate pages", "Both versions answer 200 with no shared canonical. They are two addresses for one page."];
            checks.push(["warn", "Both versions return 200 without redirecting.", "Pick one form and 301 redirect the other to it."]);
            checks.push(same ? ["pass", "Both versions declare the same canonical: " + a.canonical] : ["fail", "The canonicals do not agree. With slash: " + (a.canonical || "none") + ". Without slash: " + (b.canonical || "none") + ".", "Point both canonicals at the version you want indexed."]);
          } else if (aOk || bOk) {
            var other = aOk ? b : a;
            verdict = ["warn", "One works, one fails", "Only the version " + (aOk ? "with" : "without") + " a slash loads. The other " + (other.error ? "does not answer" : "ends with status " + other.status) + "."];
            checks.push(["warn", "The other version is not redirected.", "A link or a typed address in the other form reaches an error. Add a 301 redirect to the working version."]);
          } else {
            verdict = ["bad", "Neither loads cleanly", "Neither version answers 200 at its own address."];
            checks.push(["fail", "With slash: " + (a.error || "status " + a.status + (a.hops ? ", ends at " + a.final : "")) + ". Without slash: " + (b.error || "status " + b.status + (b.hops ? ", ends at " + b.final : "")) + "."]);
          }
          var row = function (label, addr, r) { return r.error ? [label, link(addr, 80), { badge: "bad", text: "Error" }, short(r.error, 60), "", ""] : [label, link(addr, 80), badge(r.first), r.hops ? link(r.final, 60) : "", r.hops ? badge(r.status) : "", r.canonical ? short(r.canonical.replace(/^https?:\/\//, ""), 60) : "(none)"]; };
          return [
            { verdict: verdict },
            { title: "Both versions", csv: "trailing-slash.csv", table: { head: ["Version", "Address", "Status", "Redirects to", "Final status", "Canonical"], rows: [row("With slash", withS, a), row("Without slash", without, b)] } },
            { title: "Checks", checks: checks },
          ];
        });
      },
      guideUpdated: "December 2026 against the Google Search Central Blog post To slash or not to slash (April 21, 2010; checked December 23, 2026)",
      guide: {
        about: [
          "The Trailing Slash Checker is a free Passive Array tool, with no sign-up, that requests a page's URL with and without its trailing slash, such as https://example.com/about/ and https://example.com/about, and reports whether one version redirects to the other or both load as separate pages. Google treats the two forms as separate URLs: the Google Search Central Blog post To slash or not to slash (April 21, 2010) says Google treats each URL separately and equally, whether it looks like a file or a directory.",
          "Passive Array's server sends both requests at once with Passive Array's own user agent string, follows up to 8 redirects for each, and reads the canonical tag on the page each one ends at. A query string in the URL is kept on both versions. The homepage is refused, because the 2010 post says the root URL with and without the slash is the same address, and so are addresses that end in a file extension such as .html or .pdf.",
          "The result is a verdict, a Both versions table with each version's first status code, redirect target, final status and canonical, and a Checks list. The table downloads as a CSV file.",
        ],
        how: [
          "Enter the full address of an inner page, not the homepage, such as https://example.com/about/. Either form works, because the Trailing Slash Checker tests both.",
          "Use the protocol and host the site really uses, such as https with or without www. Otherwise both versions redirect to another host first, and the verdict is Neither loads cleanly.",
          "Press Check both versions.",
          "Read the verdict and the Checks list, then the Both versions table for the exact status codes and canonicals.",
          "Fix the setting the checks point to, then test a page from each section of the site, because blogs, shops and landing pages often run on different software.",
        ],
        sections: [
          {
            h: "Which redirect checks does the Trailing Slash Checker make?",
            p: ["The Trailing Slash Checker sorts the two responses into one of five verdicts. The checks in the tool's code:"],
            list: [
              "One version (good): one version answers 200 at its own address, and the other redirects to exactly that address (same protocol, host, path and query string), where it answers 200. The Checks list then reports the redirect direction, passes the redirect as permanent when its first status code is 301 or 308, warns when it is temporary, such as 302 or 307, and warns when the redirect takes more than 1 hop.",
              "Both load (warning): both versions answer 200 without redirecting, and both pages declare the same canonical URL, so search engines are told which one to index.",
              "Duplicate pages (bad): both versions answer 200 without redirecting, and the canonical tags are missing or name different addresses. The Checks list shows each version's canonical.",
              "One works, one fails (warning): only one version answers 200 at its own address, and the other ends at an error, does not answer, or redirects somewhere other than the working version.",
              "Neither loads cleanly (bad): neither version answers 200 at its own address, for example when both redirect to another host or both return 404.",
            ],
          },
          {
            h: "What does Google recommend for trailing slashes?",
            p: ["Google has no preference between URLs with and without a trailing slash, according to the Google Search Central Blog post To slash or not to slash, written by Maile Ohye and published on April 21, 2010. The post calls a trailing slash more conventional for directories, but says site owners can choose either form. What matters is the setup:"],
            list: [
              "Best: one version redirects to the other. The post calls this great because it reduces duplicate content, and says search results usually show the version that returns 200, whether the redirect is a 301 or a 302. The Trailing Slash Checker still warns about a temporary redirect, because a 301 or 308 states that the move is permanent.",
              "Acceptable: both versions answer 200 with the same content. The post calls that not totally optimal but perfectly legitimate, and says Google's indexing usually handles the duplicate. Changing it reduces duplicate content and improves crawl efficiency.",
              "To fix duplicates: choose the preferred version, use it in internal links and sitemaps, and add a 301 redirect from the duplicate to it. Where a redirect is not possible, the post names the rel=canonical link tag as a strong option.",
              "Root URL: the homepage address with and without the slash is one URL, so it needs no redirect.",
            ],
          },
          {
            h: "Is it better to have a trailing slash or not?",
            p: ["Neither form is better for SEO. Google's 2010 post says Google treats both forms equally and that site owners can choose either. Consistency is what counts: the same form in redirects, internal links, canonical tags and the sitemap. Switching forms on an established site turns every existing URL into a redirect, so keeping the current form and redirecting the other one to it is the smaller change."],
          },
          {
            h: "How do I make one version redirect to the other?",
            p: ["Make one version redirect to the other with the platform's trailing slash setting or a server rewrite rule that answers with a 301 or 308 status code. Where to look:"],
            list: [
              "Frameworks and hosts: many static site generators, JavaScript frameworks and hosting platforms have a trailing slash option that adds or removes the slash and redirects the other form.",
              "Apache and nginx: a rewrite rule can add or remove the slash with a 301 for addresses that are not files.",
              "Afterwards: update internal links and the sitemap to the chosen form, so visitors and crawlers do not pass through the redirect, and run the Trailing Slash Checker again.",
            ],
          },
          {
            h: "Example: the Passive Array pricing page on December 23, 2026",
            p: ["Checked with the Trailing Slash Checker on December 23, 2026, with the tool's sample input (https://passivearray.com/pricing/), the Passive Array site gave the verdict One version: the site uses the version with a trailing slash and redirects the other one to it. https://passivearray.com/pricing/ answered 200 with the canonical https://passivearray.com/pricing/, and https://passivearray.com/pricing answered 308, a permanent redirect, to the version with the slash. Both checks passed: the version without a slash redirects to the version with one, and the redirect is permanent (308)."],
          },
          {
            h: "What are the limits of the Trailing Slash Checker?",
            p: ["The Trailing Slash Checker tests the two forms of one page. Its limits:"],
            list: [
              "One page per run. Different sections of a site can behave differently, so test a page from each section.",
              "Protocol and host stay as entered. The WWW and HTTPS Redirect Checker tests the http, https, www and non-www forms of a domain.",
              "Canonical tags in the HTML only. A canonical sent in an HTTP Link header is not read.",
              "Internal links and the sitemap are not checked. A site can redirect correctly and still link to the redirecting form. The Sitemap Status Checker flags sitemap entries that redirect.",
              "Not a crawler user agent. Requests use Passive Array's own user agent string, so a server that answers crawlers differently is not tested.",
              "File addresses are refused. A path that ends in a dot and 2 to 5 letters or digits, such as page.html or report.pdf, is treated as a file and not tested.",
            ],
          },
        ],
        faq: [
          ["Does Google treat URLs with and without a trailing slash as different?", "Yes. The Google Search Central Blog post To slash or not to slash (April 21, 2010) says Google treats each URL separately and equally, so https://example.com/about and https://example.com/about/ are two URLs. The homepage is the exception: the root URL with and without the slash is one address."],
          ["Is a duplicate trailing slash page bad for SEO?", "It is not a penalty. Google's 2010 post calls two versions with the same content not totally optimal but perfectly legitimate, and says Google's indexing usually handles it. A 301 redirect or a shared canonical still reduces duplicate content and improves crawl efficiency, which is why the Trailing Slash Checker flags it."],
          ["Should file URLs have a trailing slash?", "No. Addresses that end in a file name, such as page.html or image.png, are normally written without a slash. The Trailing Slash Checker refuses addresses that end in a file extension, because the question of two forms applies to addresses without one."],
          ["Is a 302 redirect between the two forms a problem?", "Not a serious one. Google's 2010 post says search results usually show the version that returns 200, whether the redirect is a 301 or a 302. A 301 or 308 still states that the move is permanent, so the Trailing Slash Checker warns about temporary redirects such as 302 and 307."],
          ["How do I check a whole site for trailing slash problems?", "Test one page from each section with the Trailing Slash Checker, then check the sitemap with the Sitemap Status Checker, which flags entries that redirect. For a list of internal URLs, the HTTP Status Code Checker shows up to 50 at once and where each redirect ends."],
        ],
      },
    },
    {
      slug: "hreflang-checker", name: "Hreflang Checker", kind: "F", button: "Check hreflang",
      lead: "Validate the hreflang tags on a live page: language and region codes, self reference, x-default, and return tags on up to 20 alternate pages.",
      fields: [
        { id: "url", label: "Page URL", type: "url", placeholder: "https://example.com/en/" },
        { id: "follow", label: "Fetch the alternate pages and check return tags", hint: "first 20 alternates", type: "checkbox", value: true },
      ],
      test: { url: TEST_URL },
      run: function (v, ctx) {
        return PA.getPage(ctx, v.url).then(function (pg) {
          var tags = P.hreflang(pg.doc, pg.url).map(function (t) { return { lang: t.lang, href: t.href, src: "HTML" }; });
          String(pg.headers.link || "").split(/,(?=\s*<)/).forEach(function (part) { var m = part.match(/<([^>]+)>/), l = part.match(/hreflang\s*=\s*"?([\w-]+)/i); if (m && l && /rel\s*=\s*"?[^";]*alternate/i.test(part)) tags.push({ lang: l[1], href: PA.abs(m[1], pg.url) || m[1], src: "Link header" }); });
          if (!tags.length) return [
            { verdict: ["warn", "No hreflang", "No hreflang annotations in the HTML or the Link header of " + pg.url + "."] },
            { text: ["That is fine for a site with one language and one audience. If this page has translations or regional versions, each version needs a link rel=\"alternate\" hreflang tag for every version, itself included.", "Hreflang can also be declared in an XML sitemap, which this tool does not read."] },
          ];
          var checks = [], badCodes = tags.filter(function (t) { return hreflangCode(t.lang); });
          checks.push(badCodes.length ? ["fail", plural(badCodes.length, "tag has", "tags have") + " an invalid code: " + PA.uniq(badCodes.map(function (t) { return t.lang; })).join(", ") + ".", "Use an ISO 639-1 language code, optionally followed by an ISO 3166-1 country code, for example en or en-GB."] : ["pass", "All " + tags.length + " language and region codes are valid."]);
          var self = tags.filter(function (t) { return looseSame(t.href, pg.url); });
          checks.push(self.length ? ["pass", "The page lists itself (" + self.map(function (t) { return t.lang; }).join(", ") + ")."] : ["fail", "The page does not list itself among the alternates.", "Add a hreflang tag whose href is this page's own address."]);
          checks.push(tags.some(function (t) { return t.lang.toLowerCase() === "x-default"; }) ? ["pass", "An x-default version is declared for visitors who match no listed language."] : ["info", "No x-default tag. It is optional, and useful when you have a language picker or a global fallback page."]);
          var byLang = PA.count(tags.map(function (t) { return t.lang.toLowerCase(); })).filter(function (c) { return c[1] > 1; });
          var conflict = byLang.filter(function (c) { return PA.uniq(tags.filter(function (t) { return t.lang.toLowerCase() === c[0]; }).map(function (t) { return t.href; })).length > 1; });
          if (conflict.length) checks.push(["fail", "The same code points to different addresses: " + conflict.map(function (c) { return c[0]; }).join(", ") + ".", "Each language and region code may appear once."]);
          var rel = tags.filter(function (t) { return !/^https?:\/\//i.test(t.href); });
          if (rel.length) checks.push(["fail", plural(rel.length, "tag has", "tags have") + " no usable address."]);
          var can = P.canonicals(pg.doc, pg.url)[0] || "";
          if (can && !looseSame(can, pg.url)) checks.push(["fail", "The page's canonical points to another address (" + can + "). Hreflang is ignored on pages that are not canonical."]);
          if (P.robots(pg.doc, pg.headers).noindex) checks.push(["fail", "The page is set to noindex, so its hreflang tags have no effect."]);
          var others = PA.uniq(tags.filter(function (t) { return !looseSame(t.href, pg.url) && /^https?:\/\//i.test(t.href); }).map(function (t) { return t.href; })), list = v.follow ? others.slice(0, 20) : [], done = 0;
          return PA.pool(list, 4, function (href) {
            return ctx.page(href).then(function (p2) {
              ctx.progress("Checked " + (++done) + " of " + list.length + " alternates");
              var back = p2.doc ? P.hreflang(p2.doc, p2.url).filter(function (t) { return looseSame(t.href, pg.url); }) : [], c2 = p2.doc ? P.canonicals(p2.doc, p2.url)[0] || "" : "";
              return { status: p2.status, hops: p2.chain.length - 1, back: back.length > 0, canonOk: !c2 || looseSame(c2, p2.url), noindex: p2.doc ? P.robots(p2.doc, p2.headers).noindex : false };
            });
          }).then(function (rs) {
            var res = {};
            list.forEach(function (h, i) { res[h] = rs[i]; });
            var state = function (t) {
              var bad = hreflangCode(t.lang);
              if (bad) return ["bad", bad];
              if (looseSame(t.href, pg.url)) return ["ok", "This page"];
              var r = res[t.href];
              if (!r) return ["warn", v.follow ? "Not fetched (over the 20 page cap)" : "Not fetched"];
              if (r.error) return ["bad", "Could not load: " + short(r.error, 50)];
              if (r.status === 401 || r.status === 403 || r.status === 429) return ["warn", "Refused our request (" + r.status + "). Check by hand"];
              if (r.status !== 200) return ["bad", "Answers " + r.status];
              if (r.hops) return ["warn", "Redirects. Link the final address"];
              if (!r.back) return ["bad", "No return tag pointing back here"];
              if (r.noindex) return ["bad", "Alternate is noindex"];
              if (!r.canonOk) return ["warn", "Alternate canonicalises elsewhere"];
              return ["ok", "Return tag found"];
            };
            var rows = tags.map(function (t) { var s = state(t); return [t.lang, link(t.href, 80), { badge: s[0], text: s[1] }, t.src]; });
            var missing = rows.filter(function (r) { return /No return tag/.test(r[2].text); }).length, broken = rows.filter(function (r) { return /Answers|Could not load/.test(r[2].text); }).length;
            if (list.length) {
              checks.push(missing ? ["fail", plural(missing, "alternate does", "alternates do") + " not link back to this page. Hreflang only counts when both pages reference each other.", "Add the full set of hreflang tags to every version."] : ["pass", "Every alternate that was fetched links back to this page."]);
              if (broken) checks.push(["fail", plural(broken, "alternate does", "alternates do") + " not load with a 200."]);
            }
            var fails = checks.filter(function (c) { return c[0] === "fail"; }).length;
            return [
              { stats: [["Hreflang tags", tags.length], ["Languages", PA.uniq(tags.map(function (t) { return t.lang.toLowerCase().split("-")[0]; }).filter(function (l) { return l !== "x"; })).length], ["Invalid codes", badCodes.length], ["Missing return tags", list.length ? missing : "Not checked"], ["Alternates fetched", list.length + " of " + others.length]] },
              { verdict: fails ? ["bad", plural(fails, "error"), "Hreflang errors make search engines ignore the affected pairs."] : ["ok", "Valid", "No errors found in the hreflang set" + (list.length < others.length ? ", for the alternates that were checked." : ".")] },
              { title: "Hreflang tags", csv: "hreflang.csv", table: { head: ["Code", "Address", "Result", "Source"], rows: rows } },
              { title: "Checks", checks: checks },
              { note: "Reads hreflang from the HTML head and the Link header. Annotations placed only in an XML sitemap are not seen. Addresses are compared ignoring www and a trailing slash." },
            ];
          });
        });
      },
      guideUpdated: "December 2026 against Google Search Central, Tell Google about localized versions of your page (checked December 22, 2026)",
      guide: {
        about: [
          "The Hreflang Checker is a free Passive Array tool, with no sign-up, that reads the hreflang annotations on a live page, validates every language and region code, and fetches up to 20 alternate pages to confirm that each one links back. Hreflang annotations tell search engines which language or regional version of a page to show to which searcher. Google Search Central lists three ways to declare them: link rel=alternate hreflang tags in the HTML head, a Link HTTP header, or an XML sitemap. Each language version must list itself as well as all other language versions.",
          "The result starts with five figures: the number of hreflang tags, the number of languages, invalid codes, missing return tags and alternates fetched. A verdict follows, then a table of every tag with its code, address, result and source (HTML or Link header), with a CSV download, and a list of checks.",
          "The Hreflang Checker accepts the formats Google supports: an ISO 639-1 language code, optionally followed by an ISO 3166-1 Alpha 2 region code, such as en or en-GB, plus the reserved value x-default. The tool also accepts a four letter script subtag in the middle, such as zh-Hant-TW. A missing return tag is the most common fault: page A names page B, but page B does not name page A, so search engines ignore the pair.",
        ],
        how: [
          "Enter the full address of one language version of the page, including https://.",
          "Leave Fetch the alternate pages and check return tags ticked to visit up to 20 alternates, or untick it to validate only the tags on this page.",
          "Press Check hreflang. Passive Array's server fetches the page and its alternates and stores nothing.",
          "Read the Checks list for errors, then the Result column of the table. Return tag found is the result you want for every alternate.",
          "Fix the errors on every language version, not only this one, because hreflang only counts when both pages reference each other.",
        ],
        sections: [
          {
            h: "Which hreflang codes does the Hreflang Checker reject?",
            p: ["The Hreflang Checker rejects any code that does not use ISO 639-1 for the language and ISO 3166-1 Alpha 2 for the region, the only formats Google Search Central says it supports. Results from the tool's code for common values:"],
            list: ["en, en-GB, fr-CA, zh-Hant-TW and x-default: valid.", "en-UK: rejected, because uk is not a country code. The code for the United Kingdom is GB, so the value is en-GB.", "en_US: rejected for the underscore. Write en-US with a hyphen.", "us: rejected, because us is a country code, not a language. The language comes first, as in en-US.", "eng: rejected, because three letter language codes are not accepted. Use the two letter ISO 639-1 code, en.", "es-419: rejected, because numeric region codes such as 419 (Latin America) are not supported by Google. Use a two letter country code, such as es-MX, or the language alone."],
          },
          {
            h: "What other hreflang errors does the Hreflang Checker find?",
            p: ["Beyond the codes, the Hreflang Checker tests the whole set on the page and on each alternate it fetches. Any error gives a verdict with the number of errors and the note that hreflang errors make search engines ignore the affected pairs. The checks in the tool's code:"],
            list: ["Self reference: the page must list its own address. A missing self reference is an error.", "Duplicate codes: the same code pointing to two different addresses is an error.", "x-default: optional. The tool notes when it is missing. Google uses x-default when no other language or region matches the user's browser setting.", "Canonical and noindex: a page whose canonical points to another address, or that is set to noindex, is flagged, because its hreflang tags have no effect.", "Return tags: each fetched alternate must link back to the page. A missing return tag is an error, as is an alternate that does not load with status 200 or is set to noindex.", "Redirects and other canonicals: an alternate that redirects, or that canonicalises to another address, gets a warning to link the final address.", "Refusals: an alternate that answers 401, 403 or 429 gets a warning to check it by hand, because a firewall may block the tool and not search engines."],
          },
          {
            h: "What are the limits of the Hreflang Checker?",
            p: ["The Hreflang Checker validates what one page declares and what up to 20 alternates answer. It does not crawl the whole site. Its limits:"],
            list: ["No sitemap reading. Annotations placed only in an XML sitemap are not seen, so a site that uses the sitemap method gets the result No hreflang.", "Up to 20 alternates per run. Alternates beyond the cap show Not fetched (over the 20 page cap).", "Raw HTML only. Tags added by JavaScript are not read.", "Loose address matching. Addresses are compared ignoring www and a trailing slash, so a mismatch in only those parts is not reported.", "Language is not detected. The tool does not check that a page marked fr is written in French. Google Search Central says Google does not use hreflang or the HTML lang attribute to detect the language of a page."],
          },
        ],
        faq: [
          ["What is a hreflang return tag?", "A return tag is the hreflang tag on the alternate page that points back to the first page. If the English page lists the French page as an alternate, the French page must list the English page too. Google Search Central puts it as: if page X links to page Y, page Y must link back to page X. Without that two way confirmation the pair is ignored."],
          ["Is en-UK a valid hreflang code?", "No. The ISO 3166-1 code for the United Kingdom is GB, so the correct value is en-GB. Google Search Central says UK, EU or UN in hreflang annotations have no effect in Google Search. A value of uk on its own is the ISO 639-1 code for Ukrainian, not a code for the United Kingdom."],
          ["Do I need x-default?", "x-default is optional. Google uses the x-default page when no other language or region matches the user's browser setting, so it suits a global homepage or a language selector. The Hreflang Checker reports a missing x-default as information, not as an error."],
          ["What does No hreflang mean?", "No hreflang means the page has no hreflang annotations in its HTML head or its Link header. That is correct for a site with one language and one audience: the Passive Array home page, checked on December 22, 2026, returns No hreflang because the site is in English only. A site with translations needs the tags on every version, or in its XML sitemap, which the tool does not read."],
          ["Can hreflang be set in an HTTP header?", "Yes. Google Search Central accepts hreflang in a Link HTTP header, which suits files with no HTML head, such as PDFs. The Hreflang Checker reads both the HTML head and the Link header, and the Source column of the table shows where each tag was found."],
        ],
      },
    },
    {
      slug: "ads-txt-checker", name: "Ads.txt Checker", kind: "F", button: "Check ads.txt",
      lead: "Fetch a site's ads.txt file and validate every line: format, DIRECT or RESELLER relationships, duplicates and variables.",
      fields: [
        { id: "domain", label: "Website", type: "text", placeholder: "example.com" },
        { id: "file", label: "File", type: "select", half: true, value: "ads.txt", options: [["ads.txt", "ads.txt (websites)"], ["app-ads.txt", "app-ads.txt (mobile apps)"]] },
        { id: "paste", label: "Or paste the file content to validate it before publishing", hint: "optional", type: "textarea", rows: 4, placeholder: "google.com, pub-0000000000000000, DIRECT, f08c47fec0942fa0" },
      ],
      test: [{ domain: "passivearray.com" }, { paste: "# ads.txt sample\nOWNERDOMAIN=example.com\ngoogle.com, pub-1234567890123456, DIRECT, f08c47fec0942fa0\nappnexus.com, 1234, RESELLER\nrubiconproject.com, 9999, PARTNER\nnot a valid line\ngoogle.com, pub-1234567890123456, DIRECT, f08c47fec0942fa0" }],
      run: function (v, ctx) {
        var pasted = (v.paste || "").trim(), name = v.file === "app-ads.txt" ? "app-ads.txt" : "ads.txt";
        var domain = pasted && !v.domain.trim() ? "" : PA.needDomain(v.domain), url = "https://" + domain + "/" + name;
        return (pasted ? Promise.resolve({ status: 200, body: pasted, type: "text/plain", chain: [1], url: url, pasted: true }) : ctx.page(url, { accept: "text/plain,*/*", ua: "chrome" })).then(function (pg) {
          var looksHtml = /<html[\s>]|<!doctype html/i.test(pg.body.slice(0, 1000));
          if (pg.status === 401 || pg.status === 403 || pg.status === 429) return [
            { verdict: ["warn", "Could not read the file", url + " answered " + pg.status + " to our request. The site is refusing automated requests, so this does not show whether the file exists."] },
            { text: "Open the address in your browser, copy the content and paste it into the box above to validate it." },
          ];
          if (pg.status !== 200 || looksHtml || !pg.body.trim()) return [
            { verdict: ["warn", "No " + name, pg.status !== 200 ? url + " answers " + pg.status + " (" + meaning(pg.status) + ")." : looksHtml ? url + " returns an HTML page, not a text file." : "The file at " + url + " is empty."] },
            { text: "A site that sells no programmatic advertising does not need this file. If the site does run ads, buyers that enforce ads.txt may skip its inventory until the file is published at the root of the domain as plain text." },
          ];
          var lines = pg.body.replace(/^﻿/, "").split(/\r?\n/), recs = [], vars = [], errors = [], seen = {}, dupes = 0;
          var VARS = { contact: 1, subdomain: 1, inventorypartnerdomain: 1, ownerdomain: 1, managerdomain: 1 };
          lines.forEach(function (raw, i) {
            var line = raw.replace(/#.*$/, "").trim();
            if (!line) return;
            var vm = line.match(/^([a-z]+)\s*=\s*(.*)$/i);
            if (vm && line.indexOf(",") < 0) { if (VARS[vm[1].toLowerCase()]) vars.push([vm[1].toLowerCase(), vm[2].trim()]); else errors.push([i + 1, short(raw.trim(), 90), "Unknown variable \"" + vm[1] + "\"."]); return; }
            var f = line.split(",").map(function (x) { return x.trim(); });
            if (f.length < 3) { errors.push([i + 1, short(raw.trim(), 90), "A record needs at least three comma separated fields: ad system domain, account ID, relationship."]); return; }
            var why = "";
            if (!/^[a-z0-9.-]+\.[a-z]{2,}$/i.test(f[0])) why = "The first field must be the ad system's domain, for example google.com.";
            else if (!f[1]) why = "The account ID is empty.";
            else if (!/^(direct|reseller)$/i.test(f[2])) why = "The relationship must be DIRECT or RESELLER, not \"" + short(f[2], 20) + "\".";
            else if (f.length > 4 && f.slice(4).join("").trim()) why = "Too many fields. A record has three or four.";
            if (why) { errors.push([i + 1, short(raw.trim(), 90), why]); return; }
            var key = (f[0] + "|" + f[1] + "|" + f[2]).toLowerCase();
            if (seen[key]) { dupes++; return; }
            seen[key] = 1;
            recs.push({ sys: f[0].toLowerCase(), id: f[1], rel: f[2].toUpperCase(), cert: f[3] || "" });
          });
          var direct = recs.filter(function (r) { return r.rel === "DIRECT"; }).length, systems = PA.count(recs.map(function (r) { return r.sys; }));
          var type = pg.type || "", checks = [];
          if (pg.pasted) checks.push(["info", "Validating pasted content. Nothing was fetched, so the location and content type are not checked."]);
          else checks.push(/text\/plain/.test(type) ? ["pass", "Served as text/plain."] : ["warn", "Content type is " + (type || "not set") + ". The specification asks for text/plain.", "Configure the server to send Content-Type: text/plain for " + name + "."]);
          if (!pg.pasted) checks.push(pg.chain.length > 1 ? (PA.rootDomain(pg.url) === PA.rootDomain(url) ? ["info", "The request was redirected to " + pg.url + ", which is on the same root domain and allowed."] : ["warn", "The file redirects to another domain: " + pg.url + ". Crawlers accept only a single redirect off the root domain."]) : ["pass", "Loads directly from the root of the domain."]);
          checks.push(errors.length ? ["fail", plural(errors.length, "line") + " could not be read as a valid record or variable.", "Fix the lines listed below. Invalid lines are ignored by buyers."] : ["pass", "Every line is a valid record, variable or comment."]);
          if (dupes) checks.push(["info", plural(dupes, "duplicate record") + " found. Duplicates do no harm but make the file harder to maintain."]);
          checks.push(recs.length ? ["pass", plural(recs.length, "seller record") + ": " + direct + " DIRECT and " + (recs.length - direct) + " RESELLER."] : ["warn", "The file has no seller records. An empty ads.txt states that no one is authorised to sell this inventory."]);
          if (!vars.some(function (x) { return x[0] === "ownerdomain"; }) && recs.length) checks.push(["info", "No OWNERDOMAIN variable. Version 1.1 of the specification recommends declaring the business domain that owns the site."]);
          if (pg.truncated) checks.push(["warn", "The file is larger than 1.5 MB, so only the first part was validated."]);
          return [
            { stats: [["Seller records", fmt(recs.length)], ["DIRECT", fmt(direct)], ["RESELLER", fmt(recs.length - direct)], ["Ad systems", systems.length], ["Invalid lines", errors.length]] },
            { verdict: errors.length ? ["warn", "Valid with errors", plural(errors.length, "line needs", "lines need") + " fixing."] : ["ok", "Valid", pg.pasted ? "Every line parses." : name + " is published and every line parses."] },
            { title: "Checks", checks: checks },
            errors.length ? { title: "Invalid lines", csv: "ads-txt-errors.csv", table: { head: ["Line", "Content", "Problem"], rows: errors.slice(0, 200) } } : null,
            { title: "Ad systems", bars: systems.slice(0, 15).map(function (s) { return [s[0], s[1], plural(s[1], "record")]; }) },
            vars.length ? { title: "Variables", table: { head: ["Variable", "Value"], rows: vars } } : null,
            { title: "Seller records" + (recs.length > 500 ? " (first 500)" : ""), csv: "ads-txt-records.csv", empty: "No records.", table: { head: ["Ad system", "Account ID", "Relationship", "Certification ID"], rows: recs.slice(0, 500).map(function (r) { return [r.sys, r.id, { badge: r.rel === "DIRECT" ? "ok" : "warn", text: r.rel }, r.cert]; }) } },
          ];
        });
      },
      guideUpdated: "December 2026 against the IAB Tech Lab ads.txt specification version 1.1 (July 2022)",
      guide: {
        about: [
          "The Ads.txt Checker is a free Passive Array tool, with no sign-up, that fetches a site's ads.txt or app-ads.txt file and validates every line against the IAB Tech Lab ads.txt specification. Ads.txt (Authorized Digital Sellers) is a plain text file at the root of a domain that lists the ad systems and account IDs allowed to sell that site's advertising space. Programmatic ad buyers read the file to avoid paying for counterfeit inventory, so a missing or broken ads.txt file can reduce demand for a site's ads.",
          "An ads.txt record has three or four comma separated fields, in the order set by version 1.1 of the specification (July 2022): the ad system's domain, such as google.com, the publisher's account ID with that ad system, the relationship (DIRECT or RESELLER) and an optional certification authority ID. A line can hold a variable instead of a record: CONTACT, SUBDOMAIN, INVENTORYPARTNERDOMAIN, OWNERDOMAIN or MANAGERDOMAIN. Text after a # is a comment.",
          "The Ads.txt Checker reports five figures: seller records, DIRECT records, RESELLER records, distinct ad systems and invalid lines. Under the figures it lists the checks, every invalid line with its line number and the reason, the records per ad system, the variables and a table of up to 500 seller records. The invalid lines and the seller records can be downloaded as CSV files.",
        ],
        how: [
          "Enter the website's domain, such as example.com, without a path. The Ads.txt Checker requests https://example.com/ads.txt.",
          "Choose the File: ads.txt for websites, or app-ads.txt, the companion file for apps sold through mobile and connected TV app stores.",
          "To check a file before you publish it, paste its content into the box instead. Pasted content is validated as it is, and nothing is fetched.",
          "Press Check ads.txt and read the verdict: Valid, Valid with errors, No ads.txt, or Could not read the file.",
          "Fix the lines in the Invalid lines table, publish the corrected file and run the check again.",
        ],
        sections: [
          {
            h: "What does the Ads.txt Checker test, and what do the results mean?",
            p: ["The Ads.txt Checker runs the same checks on every line of the file. A line is invalid when it is not a known variable, has fewer than three fields, has a first field that is not a domain, has an empty account ID, uses a relationship other than DIRECT or RESELLER (in any letter case), or has more than four fields. Buyers ignore invalid lines, so each one is a seller that may not be recognised.", "When the Ads.txt Checker fetches the file itself, it adds checks on the file as a whole:"],
            list: ["Content type: version 1.1 of the specification asks for text/plain and treats other content types as an error.", "Redirects: a redirect within the same root domain is reported as allowed. A redirect to another domain gets a warning, because version 1.1 allows only a single redirect off the original root domain.", "Duplicates: a record repeated with the same ad system, account ID and relationship is counted once and reported. Duplicates do no harm but make the file harder to maintain.", "OWNERDOMAIN: a file with seller records but no OWNERDOMAIN variable gets a note, because version 1.1 recommends declaring the business domain that owns the site.", "Missing file: a 404, an HTML page or an empty body is reported as No ads.txt. A 401, 403 or 429 means the server refused the automated request, so the tool cannot tell whether the file exists; open the file in a browser and paste the content in.", "Size: a file over 1.5 MB is validated only up to that point, and the result says so."],
          },
          {
            h: "Example: what does the Ads.txt Checker report for a file with errors?",
            p: ["The Ads.txt Checker's built-in test file has seven lines: a comment, OWNERDOMAIN=example.com, a google.com DIRECT record with a certification ID, an appnexus.com RESELLER record, a rubiconproject.com record with the relationship PARTNER, the text \"not a valid line\", and the google.com record again. Pasted into the tool, the file gives this result:"],
            list: ["Seller records: 2, of which 1 is DIRECT and 1 is RESELLER, from 2 ad systems, google.com and appnexus.com.", "Invalid lines: 2. Line 5 fails because the relationship must be DIRECT or RESELLER, not PARTNER. Line 6 fails because a record needs at least three comma separated fields.", "Duplicates: 1. The second google.com record is counted once.", "Variables: ownerdomain, set to example.com.", "Verdict: Valid with errors, 2 lines need fixing."],
          },
          {
            h: "What can the Ads.txt Checker not confirm?",
            p: ["The Ads.txt Checker validates the format of an ads.txt file, not whether the sellers in it are genuine. Its limits:"],
            list: ["Account IDs are not verified. Whether an account ID such as pub-1234567890123456 really belongs to the site owner is checked against each ad system's sellers.json file, which this tool does not read.", "One file per check. A SUBDOMAIN or INVENTORYPARTNERDOMAIN variable is listed, but the file it points to is not fetched.", "No seller records. A file with only comments or variables is reported as having no seller records. Version 1.1 of the specification says consuming systems should ignore an empty file after March 1, 2020, and asks sites with no authorised sellers to publish a placeholder record instead: placeholder.example.com, placeholder, DIRECT, placeholder. The checker counts that placeholder as one DIRECT record.", "One fetch. Some servers block automated requests or answer differently by location. If the fetch is refused, paste the content in."],
          },
        ],
        faq: [
          ["Where does the ads.txt file go?", "The ads.txt file goes at the root of the domain, at /ads.txt, for example https://example.com/ads.txt, served as plain text (Content-Type: text/plain). Version 1.1 of the IAB Tech Lab specification lets subdomains have their own file where needed, and a root file can point to a subdomain's file with the SUBDOMAIN variable."],
          ["What is the difference between DIRECT and RESELLER in ads.txt?", "DIRECT means the publisher, the owner of the site, directly controls the account named in the record. RESELLER means the publisher has authorised another company to control that account and resell the advertising space. The Ads.txt Checker counts both and shows each record's relationship in the seller records table."],
          ["What is the certification authority ID in ads.txt?", "The certification authority ID is the optional fourth field of an ads.txt record. It identifies the ad system within a certification authority such as the Trustworthy Accountability Group (TAG). Version 1.1 of the specification says the identifiers object in sellers.json supersedes it and that the field may be deprecated, so the Ads.txt Checker shows it but does not require it."],
          ["What is app-ads.txt?", "App-ads.txt is the companion to ads.txt for apps sold through mobile and connected TV app stores, and it uses the same record format. To check one, choose app-ads.txt in the Ads.txt Checker's File menu and enter the domain of the app developer's website."],
          ["Does ads.txt affect SEO?", "No. Ads.txt is an advertising standard from IAB Tech Lab, read by ad buyers rather than by search engines' ranking systems. A missing or broken file affects ad revenue only, because buyers that check ads.txt may skip inventory they cannot match to an authorised seller."],
        ],
      },
    },
    {
      slug: "googlebot-ip-verifier", name: "Googlebot IP Verifier", kind: "A", button: "Verify IP",
      lead: "Check whether an IP address from your logs really belongs to Googlebot, using Google's published crawler ranges and a reverse DNS lookup.",
      fields: [{ id: "ip", label: "IP address", hint: "IPv4 or IPv6", type: "text", placeholder: "66.249.66.1" }],
      test: [{ ip: "66.249.66.1" }, { ip: "203.0.113.50" }],
      run: function (v, ctx) {
        var ip = v.ip.trim();
        if (!ip) throw new Error("Enter an IP address from your server logs, for example 66.249.66.1.");
        if (!/^[0-9a-f:.]+$/i.test(ip) || !/[.:]/.test(ip)) throw new Error("That does not look like an IP address. Enter an IPv4 address such as 66.249.66.1 or an IPv6 address.");
        return ctx.up("googlebot", { ip: ip }).then(function (d) {
          var ptr = (d.ptr || [])[0] || "", googlePtr = /\.(googlebot\.com|google\.com|googleusercontent\.com)$/i.test(ptr), checks = [];
          checks.push(d.match ? ["pass", "The address is inside " + d.match.prefix + ", a range Google publishes under \"" + d.match.list + "\"."] : ["fail", "The address is not in any of Google's published crawler ranges."]);
          checks.push(!ptr ? ["warn", "No reverse DNS (PTR) record for this address."] : googlePtr ? ["pass", "Reverse DNS points to a Google host name: " + ptr] : ["fail", "Reverse DNS points to " + ptr + ", which is not a Google crawler host name."]);
          if (googlePtr) checks.push(d.forwardConfirmed ? ["pass", "Forward lookup of " + ptr + " returns the same IP, which confirms the PTR record is genuine."] : ["warn", "The forward lookup of " + ptr + " did not return this IP."]);
          var real = !!d.match, kind = d.match ? d.match.list : "";
          return [
            { verdict: real ? ["ok", "Genuine Google crawler", "This address is in Google's range list: " + kind + "."] : googlePtr && d.forwardConfirmed ? ["warn", "Google address, not a listed crawler", "DNS confirms the host belongs to Google, but the IP is not in the published crawler ranges."] : ["bad", "Not Googlebot", "Requests from this address that claim to be Googlebot are using a fake user agent."] },
            { stats: [["IP address", d.ip], ["In Google's ranges", real ? "Yes" : "No"], ["Reverse DNS", ptr || "None"], ["Forward confirmed", d.forwardConfirmed ? "Yes" : "No"]] },
            { title: "Checks", checks: checks },
            { title: "Lists checked", table: { head: ["Google list", "Ranges", "Last updated"], rows: (d.lists || []).map(function (l) { return [l.label, fmt(l.count), l.updated ? String(l.updated).slice(0, 10) : "Unknown"]; }) } },
            real && /user-triggered/i.test(kind) ? { note: "User-triggered fetchers act on a person's request, for example a site verification or a feed fetch. They are Google, but they are not the crawler that feeds Search and they ignore robots.txt." } : null,
          ];
        });
      },
      guideUpdated: "December 2026 against Google's Verify requests from Google crawlers and fetchers page and Google's IP range files dated December 21, 2026",
      guide: {
        about: [
          "The Googlebot IP Verifier is a free Passive Array tool, with no sign-up, that checks whether an IP address from your server logs really belongs to Google's crawlers. Anyone can put Googlebot in a request's user agent, so the user agent alone proves nothing. The tool checks the IP against the IP range files Google publishes and runs the reverse and forward DNS lookups that Google describes on its Verify requests from Google crawlers and fetchers page.",
          "The Googlebot IP Verifier checks four of Google's range files: common crawlers such as Googlebot, special-case crawlers such as AdsBot, user-triggered fetchers that resolve to gae.googleusercontent.com host names, and user-triggered fetchers controlled by Google, which resolve to google.com host names. It then looks up the reverse DNS (PTR) host name of the IP, checks that the name ends in googlebot.com, google.com or googleusercontent.com, and confirms with a forward lookup that the name points back to the same IP.",
          "The result shows a verdict, four figures (the IP address, whether it is in Google's ranges, the reverse DNS name and whether the forward lookup confirmed it), the checks, and a table of the range files checked with the number of ranges in each and the date each file was last updated.",
        ],
        how: [
          "Copy the IP address of a request that claims to be Googlebot from your server access log, CDN log or firewall log.",
          "Paste it into the IP address field. IPv4 addresses such as 66.249.66.1 and IPv6 addresses are both accepted.",
          "Press Verify IP and read the verdict: Genuine Google crawler, Google address, not a listed crawler, or Not Googlebot.",
          "Read the reverse DNS figure. A genuine Googlebot address usually shows a host name such as crawl-66-249-66-1.googlebot.com.",
        ],
        sections: [
          {
            h: "What do the Googlebot IP Verifier's verdicts mean?",
            p: ["The Googlebot IP Verifier bases its verdict on Google's published range files first and uses DNS as supporting evidence. A reverse DNS name that points to a host outside Google is marked as a failed check, and a missing PTR record as a warning. The three verdicts:"],
            list: ["Genuine Google crawler: the IP is inside a range in one of the four files, and the verdict names the file. When the file is a user-triggered fetcher list, a note explains that these fetchers act on a person's request; Google states that they ignore robots.txt rules.", "Google address, not a listed crawler: the IP is in no range file, but its reverse DNS name ends in a Google domain and the forward lookup confirms it. The host belongs to Google but is not one of the listed crawlers.", "Not Googlebot: the IP is in no range file and DNS does not confirm a Google host. Requests from this address that claim to be Googlebot use a fake user agent."],
          },
          {
            h: "Example: checking 66.249.66.1 and 203.0.113.50",
            p: ["On December 22, 2026, the Googlebot IP Verifier reported 66.249.66.1 as a Genuine Google crawler. The address is inside 66.249.66.0/27, a range in Google's common crawlers file; its reverse DNS name is crawl-66-249-66-1.googlebot.com, and the forward lookup of that name returned the same IP. The four range files checked held 317, 272, 1,096 and 504 ranges, all dated December 21, 2026.", "The same day, the Googlebot IP Verifier reported 203.0.113.50 as Not Googlebot: the address is in none of Google's ranges and has no PTR record. 203.0.113.0/24 is TEST-NET-3, a block that RFC 5737 reserves for documentation, so no real crawler uses it. A request from such an address with a Googlebot user agent is fake."],
          },
          {
            h: "What are the limits of the Googlebot IP Verifier?",
            p: ["The Googlebot IP Verifier checks one address at a time, against Google's lists only. Its limits:"],
            list: ["One IP per check. For large numbers of log lines, Google recommends matching IPs automatically against its published range files.", "Google only. Lists from Bing, OpenAI and other crawler operators are not checked.", "Four of Google's files. Google also lists user-triggered-agents.json and a general list of Google IP addresses, goog.json, which covers other Google services such as Dialogflow webhooks. The tool does not check either.", "The lists change. Google updates its range files often, so read the dates in the Lists checked table and verify addresses close to the time they appear in your logs."],
          },
        ],
        faq: [
          ["How does Google say to verify Googlebot?", "Google describes two methods on its Verify requests from Google crawlers and fetchers page. For one-off lookups, run a reverse DNS lookup on the IP, check that the host name is in googlebot.com, google.com or googleusercontent.com, then run a forward DNS lookup on that name and check that it returns the same IP. For large scale lookups, match the IP automatically against Google's published IP range files. The Googlebot IP Verifier does both."],
          ["Why is fake Googlebot traffic common?", "Many sites exempt Googlebot from rate limits, firewalls and paywalls, so scrapers copy its user agent to get the same treatment. A user agent is text the client chooses to send, so only the IP address shows who really made the request."],
          ["Can I block an IP that fails the Googlebot IP Verifier?", "An IP that is in none of Google's range files and has no confirmed Google reverse DNS name is not Google, whatever its user agent says, so blocking it does not stop Googlebot from crawling your site. The verdict covers only the address you entered, so check each address, or each range, before you block it."],
          ["What host names do Google's crawlers use?", "According to Google, common crawlers such as Googlebot resolve to crawl-***-***-***-***.googlebot.com or geo-crawl-***-***-***-***.geo.googlebot.com, special-case crawlers resolve to rate-limited-proxy-***-***-***-***.google.com, and user-triggered fetchers resolve to ***-***-***-***.gae.googleusercontent.com or google-proxy-***-***-***-***.google.com."],
          ["Does the Googlebot IP Verifier check Bingbot or AI crawlers?", "No, the Googlebot IP Verifier checks Google's lists only. Microsoft publishes Bingbot's IP ranges as a JSON file at bing.com/toolbox/bingbot.json, and Bing's own verification method is the same reverse and forward DNS check, with host names ending in search.msn.com. To see which AI crawlers a site's robots.txt lets in, use the AI Crawler Access Checker on Passive Array."],
        ],
      },
    },
    {
      slug: "indexnow-submitter", name: "IndexNow Submitter", kind: "A", button: "Generate key or submit",
      lead: "Generate an IndexNow key and submit new or changed URLs to Bing, Yandex and the other search engines that support the protocol.",
      fields: [
        { id: "host", label: "Your website", type: "text", half: true, placeholder: "example.com" },
        { id: "key", label: "IndexNow key", hint: "leave empty to generate one", type: "text", half: true, placeholder: "32 character key" },
        { id: "urls", label: "URLs to submit", hint: "one per line, up to 100, all on your website", type: "textarea", rows: 5, placeholder: "https://example.com/new-page/\nhttps://example.com/updated-page/" },
      ],
      test: [{ host: "passivearray.com", key: "", urls: TEST_URL }, { host: "passivearray.com", key: "0123456789abcdef0123456789abcdef", urls: TEST_URL + "\nhttps://passivearray.com/pricing/\nhttps://example.com/other-site/" }],
      run: function (v, ctx) {
        var host = PA.needDomain(v.host), key = v.key.trim();
        if (!key) {
          key = randomKey();
          return [
            { verdict: ["ok", "Key generated", "Upload the key file to your site, then paste the key into the field above and submit your URLs."] },
            { title: "Your IndexNow key", code: key },
            { title: "Step 1: create this file", text: "Create a plain text file named " + key + ".txt containing only the key, and upload it to the root of your site so it opens at https://" + host + "/" + key + ".txt" },
            { title: "File content", code: key, download: key + ".txt", mime: "text/plain" },
            { title: "Step 2: submit", text: "Once the file is live, enter the key in the IndexNow key field, add your URLs and press the button again. Keep the key: you reuse it for every later submission." },
            { note: "The key was generated in your browser and is not stored by us. If you already have a key from Bing Webmaster Tools or a plugin, use that one instead." },
          ];
        }
        if (!/^[a-zA-Z0-9-]{8,128}$/.test(key)) throw new Error("An IndexNow key is 8 to 128 characters: letters, digits and dashes only.");
        var all = PA.urlList(v.urls, 100), root = host.replace(/^www\./, "");
        var urls = all.filter(function (u) { return new URL(u).hostname.replace(/^www\./, "").toLowerCase() === root; }), skipped = all.length - urls.length;
        if (!urls.length) throw new Error("None of those URLs are on " + host + ". IndexNow only accepts URLs from the site that hosts the key file.");
        return ctx.up("indexnow", {}, { host: host, key: key, urls: urls }).then(function (d) {
          var note = skipped ? { note: plural(skipped, "URL was", "URLs were") + " left out because " + (skipped === 1 ? "it is" : "they are") + " not on " + host + "." } : null;
          if (!d.submitted && d.reason) return [
            { verdict: ["bad", "Not submitted", d.reason] },
            { title: "What to do", checks: [["fail", "Key file check: " + d.keyLocation + (d.keyStatus ? " answered " + d.keyStatus + "." : " could not be reached."), "Create a text file named " + key + ".txt that contains only the key, upload it to the root of " + host + " and try again."], ["info", "We only submit when the key file is live, because that file is what proves you control the site."]] },
            { title: "File content", code: key, download: key + ".txt", mime: "text/plain" },
            note,
          ];
          var meaningOf = { 200: "URLs received.", 202: "URLs received. The key will be validated shortly.", 400: "The request was not in a valid format.", 403: "The key was not accepted. Check that the key file matches.", 422: "The URLs do not belong to the host, or the key does not match the protocol's rules.", 429: "Too many requests. Wait before submitting again." };
          return [
            { verdict: d.submitted ? ["ok", "Submitted", plural(d.count, "URL") + " sent to IndexNow. Participating search engines share submissions with each other."] : ["bad", "Rejected", "IndexNow answered " + d.status + ". " + (meaningOf[d.status] || "")] },
            { stats: [["URLs sent", d.count], ["IndexNow response", d.status], ["Key file", "Found"]] },
            { title: "Submitted URLs", code: urls.join("\n") },
            note,
            { note: "A successful submission means the search engines were notified. It does not guarantee crawling or indexing. Google does not use IndexNow." },
          ];
        });
      },
      guideUpdated: "December 2026 against the IndexNow documentation, FAQ and search engine list on indexnow.org and Google Search Central (checked December 23, 2026)",
      guide: {
        about: [
          "The IndexNow Submitter is a free Passive Array tool, with no sign-up, that creates an IndexNow key and sends new, changed or deleted URLs to the shared IndexNow endpoint at api.indexnow.org. IndexNow is an open protocol for telling search engines that content has changed, so they do not have to wait to discover the change by crawling. The indexnow.org FAQ says a submission is shared with all participating search engines and lists Amazon, Microsoft Bing, Naver, Seznam.cz, Yandex and Yep (checked December 23, 2026). Google is not on that list.",
          "Ownership is proved with a key file. An IndexNow key is 8 to 128 characters made of letters, digits and dashes, and the key file is a UTF-8 text file named after the key, containing only the key, at the root of the site, for example https://example.com/your-key.txt. When the key field is empty, the IndexNow Submitter generates a 32 character key in your browser from 16 random bytes and offers the matching file as a download.",
          "When you submit, Passive Array's server first fetches the key file at https://your-site/your-key.txt. The submission goes ahead only when that file answers 200 and its content matches the key. The tool then posts the host, the key, the key location and the URL list to api.indexnow.org and shows the answer.",
        ],
        how: [
          "Enter your website and leave the IndexNow key field empty, then press Generate key or submit to get a key and its file.",
          "Upload the key file to the root of your site and open it in a browser to confirm it shows the key.",
          "Paste the key into the IndexNow key field and add up to 100 URLs, one per line, all on the same website.",
          "Press Generate key or submit again and read the verdict: Submitted, Not submitted (the key file check failed) or Rejected (IndexNow refused the request).",
          "Keep the key and the key file in place, and reuse them for every later submission.",
        ],
        sections: [
          {
            h: "What do the IndexNow Submitter results mean?",
            p: ["Before anything is sent, the IndexNow Submitter removes duplicate URLs, rejects a key that breaks the 8 to 128 character rule, refuses lists longer than 100 URLs, and leaves out any URL on another website, with a note that says how many were left out. Not submitted means the key file check failed, and the tool shows the address it checked and the status code that came back.", "After a submission, the tool shows a verdict and the status code that IndexNow returned, and counts 200 and 202 as Submitted. The meanings below come from the IndexNow documentation and match the tool's messages:"],
            list: [
              "200: URLs received.",
              "202: URLs received, and IndexNow will validate the key shortly.",
              "400: the request was not in a valid format.",
              "403: the key was not accepted, for example because the key file is missing or does not match.",
              "422: the URLs do not belong to the host, or the key does not match the protocol's rules.",
              "429: too many requests. Wait before submitting again.",
            ],
          },
          {
            h: "Example: what happens when the key file is missing?",
            p: ["Run on December 22 and again on December 23, 2026 with the tool's second test input (the website passivearray.com, the key 0123456789abcdef0123456789abcdef and three URLs: https://passivearray.com/, https://passivearray.com/pricing/ and https://example.com/other-site/), the IndexNow Submitter returned Not submitted. The key file check at https://passivearray.com/0123456789abcdef0123456789abcdef.txt answered 404, so nothing was sent to IndexNow, and a note said 1 URL was left out because it is not on passivearray.com.", "With the key field empty, the same tool returned Key generated, with a new 32 character key, the file name made from that key, the address the file must open at, and the file content as a download. The key is different on every run."],
          },
          {
            h: "What are the limits of the IndexNow Submitter?",
            p: ["The IndexNow Submitter notifies search engines. It does not control what they do next. Its limits:"],
            list: [
              "No guarantee of crawling or indexing. The indexnow.org FAQ says that submitting a URL does not guarantee immediate indexing, and each search engine decides whether to crawl it.",
              "No Google. Google is not a participating search engine. For Google, Google Search Central lists two ways to ask for a recrawl: the URL Inspection tool for single URLs and a sitemap for many URLs.",
              "100 URLs per run. The IndexNow protocol accepts up to 10,000 URLs in one POST request, but the tool caps each run at 100. Use a CMS plugin or a script for large batches.",
              "40 submissions an hour. Passive Array's server accepts up to 40 IndexNow requests an hour from one connection, and answers Too many requests after that.",
              "Root key file only. The tool checks the key file at the root of the host over https. The keyLocation option for a key file elsewhere on the host is not offered.",
              "www and other subdomains. The tool treats www and non-www addresses as the same website, but the indexnow.org FAQ says each subdomain needs its own key file and key, so submit www URLs with the www host.",
            ],
          },
        ],
        faq: [
          ["Does IndexNow work for Google?", "No. Google is not among the participating search engines listed on indexnow.org (checked December 23, 2026). For Google, keep the XML sitemap current and use the URL Inspection tool in Google Search Console for important pages, as Google Search Central recommends."],
          ["Does submitting a URL guarantee indexing?", "No. The indexnow.org FAQ says that submitting a URL does not guarantee immediate indexing. A Submitted result in the IndexNow Submitter means the participating search engines were told that the URL changed. Each search engine still decides whether and when to crawl and index it."],
          ["How often can I submit?", "Submit when content really changes. The indexnow.org FAQ says to submit only when content has changed, not to resubmit unchanged URLs, and to wait at least 5 minutes between updates of the same URL. Too many requests return status 429, after which the FAQ asks you to check the Retry-After header and wait at least 10 minutes, and it notes that repeated submissions of unchanged URLs can return 422."],
          ["Which search engines receive an IndexNow submission?", "The indexnow.org FAQ lists Amazon, Microsoft Bing, Naver, Seznam.cz, Yandex and Yep as participating search engines, and the site's search engine list also includes the Internet Archive (checked December 23, 2026). A submission to the shared endpoint at api.indexnow.org is passed to all of them, so one submission is enough."],
          ["Can I submit deleted pages?", "Yes. The IndexNow documentation recommends submitting URLs as soon as content is added, updated or deleted. A deleted page should answer with an error status such as 404 or 410, so the search engine finds the page gone when it fetches the URL."],
        ],
      },
      privacy: "Your key is generated in your browser. The key and URLs are sent to the IndexNow endpoint only when you submit, and we do not store them.",
    },
    {
      slug: "log-file-analyzer", name: "Server Log File Analyzer", kind: "C", button: "Analyse log",
      lead: "Upload an access log and see which crawlers visit your site: hits by bot, status codes, most crawled URLs and activity per day.",
      fields: [
        { id: "file", label: "Access log file", hint: "Apache or Nginx combined format, first 300,000 lines are read", type: "file", accept: ".log,.txt,.access,text/plain" },
        { id: "paste", label: "Or paste log lines", type: "textarea", rows: 6, placeholder: '66.249.66.1 - - [07/Dec/2026:06:25:14 +0000] "GET / HTTP/1.1" 200 15230 "-" "Mozilla/5.0 (compatible; Googlebot/2.1; +http://www.google.com/bot.html)"' },
        { id: "focus", label: "Top URLs for", type: "select", half: true, value: "bots", options: [["bots", "All crawlers"], ["Googlebot", "Googlebot"], ["Bingbot", "Bingbot"], ["ai", "AI crawlers"], ["all", "All requests"]] },
      ],
      test: { paste: LOG_SAMPLE }, live: true,
      run: function (v) {
        var text = (v.file && v.file.text ? v.file.text + "\n" : "") + (v.paste || "");
        if (!text.trim()) throw new Error("Choose an access log file or paste some log lines first.");
        var lines = text.split(/\r?\n/), capped = lines.length > 300000, hits = [], bad = 0;
        if (capped) lines = lines.slice(0, 300000);
        lines.forEach(function (l) { if (!l.trim()) return; var h = parseLogLine(l); if (h) hits.push(h); else bad++; });
        if (!hits.length) throw new Error("No lines matched the common or combined log format. A line should look like: IP - - [date] \"GET /path HTTP/1.1\" 200 1234 \"referrer\" \"user agent\".");
        var noUa = hits.every(function (h) { return !h.ua; });
        var bots = hits.filter(function (h) { return h.bot; }), by = {};
        bots.forEach(function (h) { var b = by[h.bot] = by[h.bot] || { name: h.bot, group: h.group, hits: 0, urls: {}, s2: 0, s3: 0, s4: 0, s5: 0, last: "", bytes: 0 }; b.hits++; b.urls[h.path] = 1; b["s" + Math.floor(h.status / 100)] = (b["s" + Math.floor(h.status / 100)] || 0) + 1; b.bytes += h.bytes; var stamp = h.day + " " + h.time; if (stamp > b.last) b.last = stamp; });
        var list = Object.keys(by).map(function (k) { return by[k]; }).sort(function (a, b) { return b.hits - a.hits; });
        var pick = v.focus === "all" ? hits : v.focus === "bots" ? bots : v.focus === "ai" ? bots.filter(function (h) { return h.group === "AI"; }) : bots.filter(function (h) { return h.bot === v.focus; });
        var label = { all: "all requests", bots: "all crawlers", ai: "AI crawlers" }[v.focus] || v.focus;
        var urlMap = {};
        pick.forEach(function (h) { var u = urlMap[h.path] = urlMap[h.path] || { hits: 0, status: {}, bots: {} }; u.hits++; u.status[h.status] = (u.status[h.status] || 0) + 1; if (h.bot) u.bots[h.bot] = (u.bots[h.bot] || 0) + 1; });
        var top = Object.keys(urlMap).map(function (p) { return [p, urlMap[p]]; }).sort(function (a, b) { return b[1].hits - a[1].hits; });
        var topKey = function (o) { return Object.keys(o).sort(function (a, b) { return o[b] - o[a]; })[0] || ""; };
        var statusCount = PA.count(pick.map(function (h) { return h.status; })), days = PA.count(pick.map(function (h) { return h.day || "(no date)"; })).sort(function (a, b) { return a[0] < b[0] ? -1 : 1; });
        var errs = pick.filter(function (h) { return h.status >= 400; }), errMap = PA.count(errs.map(function (h) { return h.status + " " + h.path; })).slice(0, 25);
        var params = pick.filter(function (h) { return h.path.indexOf("?") > -1; }).length, g = by.Googlebot, checks = [];
        if (noUa) checks.push(["warn", "These lines have no user agent field (common log format), so crawlers cannot be identified.", "Switch the server to the combined log format, which adds the referrer and user agent."]);
        if (pick.length) {
          checks.push(errs.length / pick.length > 0.1 ? ["warn", PA.pct(errs.length, pick.length) + " of requests from " + label + " hit a 4xx or 5xx response.", "Fix or redirect the URLs in the error table so crawl activity is not wasted."] : ["pass", "Errors make up " + PA.pct(errs.length, pick.length) + " of requests from " + label + "."]);
          var s5 = pick.filter(function (h) { return h.status >= 500; }).length, s3 = pick.filter(function (h) { return h.status >= 300 && h.status < 400 && h.status !== 304; }).length;
          if (s5) checks.push(["fail", plural(s5, "request") + " got a 5xx server error. Repeated server errors make crawlers slow down.", "Check server capacity and application errors at those times."]);
          if (s3 / pick.length > 0.15) checks.push(["warn", PA.pct(s3, pick.length) + " of requests were answered with a redirect.", "Update internal links and the sitemap to point at final addresses."]);
          if (params / pick.length > 0.2) checks.push(["warn", PA.pct(params, pick.length) + " of crawled URLs contain query parameters.", "Check whether filters, sorting or tracking parameters are creating crawlable duplicates."]);
        }
        if (!noUa) checks.push(g ? ["info", "Googlebot made " + plural(g.hits, "request") + " to " + plural(Object.keys(g.urls).length, "unique URL") + ". Last seen " + g.last.trim() + "."] : ["info", "No Googlebot requests in this log."]);
        return [
          { stats: [["Requests parsed", fmt(hits.length)], ["From crawlers", fmt(bots.length), PA.pct(bots.length, hits.length)], ["Googlebot", fmt(g ? g.hits : 0)], ["AI crawlers", fmt(bots.filter(function (h) { return h.group === "AI"; }).length)], ["Unique URLs crawled", fmt(Object.keys(bots.reduce(function (a, h) { a[h.path] = 1; return a; }, {})).length)], ["Days covered", days.filter(function (d) { return d[0] !== "(no date)"; }).length]] },
          { title: "Hits by crawler", csv: "crawler-hits.csv", empty: "No known crawlers found in these lines.", table: { head: ["Crawler", "Type", "Hits", "Share of bot hits", "Unique URLs", "2xx", "3xx", "4xx", "5xx", "Data served", "Last seen"], rows: list.map(function (b) { return [b.name, b.group, b.hits, PA.pct(b.hits, bots.length), Object.keys(b.urls).length, b.s2, b.s3, b.s4, b.s5, PA.bytes(b.bytes), b.last.trim()]; }) } },
          { title: "Findings", checks: checks },
          { title: "Status codes for " + label, bars: statusCount.map(function (s) { return [s[0] + " " + meaning(+s[0]), s[1], fmt(s[1]) + " (" + PA.pct(s[1], pick.length) + ")"]; }) },
          { title: "Hits per day for " + label, bars: days.slice(-31).map(function (d) { return [d[0], d[1]]; }) },
          { title: "Most requested URLs by " + label, csv: "top-crawled-urls.csv", empty: "No requests matched.", table: { head: ["URL", "Hits", "Share", "Main status", "Main crawler"], rows: top.slice(0, 100).map(function (t) { return [short(t[0], 100), t[1].hits, PA.pct(t[1].hits, pick.length), topKey(t[1].status), topKey(t[1].bots) || "(not a bot)"]; }) } },
          errMap.length ? { title: "Errors served to " + label, csv: "crawl-errors.csv", table: { head: ["Status", "URL", "Hits"], rows: errMap.map(function (e) { var i = e[0].indexOf(" "); return [{ badge: "bad", text: e[0].slice(0, i) }, short(e[0].slice(i + 1), 100), e[1]]; }) } } : null,
          { note: (bad ? fmt(bad) + " lines did not match the log format and were skipped. " : "") + (capped ? "The log is longer than 300,000 lines, so only the first 300,000 were read. " : "") + "Crawlers are identified by user agent, which can be faked. Confirm suspicious Googlebot addresses with the Googlebot IP verifier." },
        ];
      },
      guideUpdated: "December 2026 against the Apache HTTP Server and nginx log documentation and Google Search Central's Googlebot verification and Crawl Stats pages (checked December 22, 2026)",
      guide: {
        about: [
          "The Server Log File Analyzer is a free Passive Array tool, with no sign-up, that reads a web server access log and reports what crawlers did on the site: hits by crawler, status codes, the most requested URLs, errors and requests per day. An access log records every request the server answered, with the client IP address, the time, the request line, the status code and the response size, and in the combined format also the referrer and the user agent. The file is read in your browser and never uploaded.",
          "The Server Log File Analyzer reads the common and combined log formats defined in the Apache HTTP Server documentation. nginx writes the combined format by default when no other format is set. Crawlers can be named only from the combined format, because the common format has no user agent field. The tool reads up to 300,000 lines in total: the uploaded file first, then any pasted lines.",
          "Each request is matched to a crawler by its user agent. The tool names 21 crawlers plus a catch-all: search crawlers (Googlebot, Bingbot, Applebot, YandexBot, Baiduspider and DuckDuckBot), AI crawlers (GPTBot, OAI-SearchBot, ChatGPT-User, ClaudeBot, Claude-User, PerplexityBot, Perplexity-User, Amazonbot, Bytespider and CCBot), SEO tool bots (AhrefsBot, SemrushBot, MJ12bot and DotBot), Meta crawlers, and Other bots for any user agent that looks automated.",
        ],
        how: [
          "Download the access log from your host's control panel or server, or copy some lines from it.",
          "Choose the file, or paste log lines into the box. Both can be used together.",
          "Pick which requests the URL tables cover in Top URLs for: all crawlers (the default), Googlebot, Bingbot, AI crawlers or all requests.",
          "Press Analyse log and read the six figures, the Hits by crawler table and the Findings.",
          "Download the crawler hits, top URLs and errors tables as CSV files, then fix the URLs that return errors or redirects.",
        ],
        sections: [
          {
            h: "How does the Server Log File Analyzer flag crawl problems?",
            p: ["The Server Log File Analyzer applies fixed thresholds from its code to the requests selected in Top URLs for. The tables show up to 100 most requested URLs, up to 25 error rows (status plus URL) and hits per day for the last 31 days in the log. The Findings rules:"],
            list: [
              "Errors: a warning when more than 10% of requests got a 4xx or 5xx response. Below that, the error share is shown as a pass.",
              "Server errors: any 5xx response is a failure, because repeated server errors make crawlers slow down.",
              "Redirects: a warning when more than 15% of requests were answered with a 3xx redirect, not counting 304 Not Modified.",
              "Query parameters: a warning when more than 20% of requested URLs contain a query string, a sign that filters, sorting or tracking parameters create crawlable duplicates.",
              "No user agent: a warning when the lines are in the common format, so crawlers cannot be named.",
              "Googlebot summary: the number of Googlebot requests, the unique URLs it requested and when it was last seen.",
            ],
          },
          {
            h: "Example: what does the Server Log File Analyzer report for its 16 sample log lines?",
            p: ["Run on December 22 and again on December 23, 2026 with its built-in sample of 16 log lines from December 7 and 8, 2026, the Server Log File Analyzer parsed 16 requests: 14 from crawlers (87.5%), 8 from Googlebot and 3 from AI crawlers, with 9 unique URLs crawled over 2 days. The Hits by crawler table listed Googlebot with 8 hits (57.1% of bot hits, 7 unique URLs, 72.0 KB served), Bingbot with 2 (14.3%), and GPTBot, ClaudeBot, PerplexityBot and AhrefsBot with 1 each (7.1%).", "For all crawlers, 11 requests got 200 OK (78.6%), and 1 each got 301, 404 and 500 (7.1% each). The Findings warned that 14.3% of crawler requests hit a 4xx or 5xx response, above the 10% threshold, failed the 500 error on /api/data, and reported that Googlebot made 8 requests to 7 unique URLs, last seen 2026-12-08 05:03:49. Redirects (7.1%) and URLs with query parameters (7.1%) stayed under their thresholds. The most requested URL was /blog/seo-guide/ with 4 hits (28.6%), one each from GPTBot, ClaudeBot, Googlebot and PerplexityBot."],
          },
          {
            h: "What are the limits of the Server Log File Analyzer?",
            p: ["The Server Log File Analyzer trusts what the log says. Its limits:"],
            list: [
              "User agents can be faked. A request that claims to be Googlebot may come from a scraper. Google Search Central's verification method is a reverse DNS lookup that must return googlebot.com, google.com or googleusercontent.com, confirmed by a forward DNS lookup, or a match against Google's published IP ranges. Passive Array's Googlebot IP Verifier checks one IP address.",
              "Two formats only. JSON logs and CDN log formats are not parsed. Lines that do not match the common or combined format are counted and skipped.",
              "300,000 lines. Longer logs are cut at the first 300,000 lines, so split a large file by day.",
              "One server's view. A CDN or cache in front of the server can answer requests that never reach the origin log.",
              "Ties. When several crawlers requested a URL equally often, the Main crawler column shows the first one seen.",
              "Grouped crawler names. The Googlebot row also counts GoogleOther, Google-InspectionTool, AdsBot-Google, Mediapartners-Google and Storebot-Google requests, and Claude-SearchBot requests are counted under Claude-User.",
            ],
          },
        ],
        faq: [
          ["Where do I find my access log?", "Apache HTTP Server writes the access log to the file set by its CustomLog directive, and nginx writes to logs/access.log in the combined format by default. Many hosts offer the file in the control panel under Logs or Raw Access, and some managed platforms and CDNs offer log exports or log streaming instead."],
          ["Which log formats does the Server Log File Analyzer support?", "The common and combined log formats used by Apache HTTP Server and nginx. A combined line holds the IP address, two identity fields (usually dashes), the time in square brackets, the request line in quotes, the status code, the response size, and the referrer and user agent in quotes. Crawler names need the combined format, because the common format has no user agent."],
          ["Is a hit from Googlebot always really Google?", "No. Any client can send the Googlebot user agent string. Google Search Central recommends a reverse DNS lookup on the IP address followed by a forward lookup, or a match against Google's published crawler IP ranges. Passive Array's Googlebot IP Verifier runs that check for an IP address taken from the log."],
          ["How is a log file different from the Crawl Stats report in Google Search Console?", "The Crawl Stats report shows Google's own crawling of a site, such as total crawl requests, responses, file types and Googlebot type, and its example URLs are not comprehensive, according to Google's help page. A server log lists every request from every client, including Bingbot and AI crawlers such as GPTBot and ClaudeBot, which Search Console does not cover."],
          ["Is my log file uploaded?", "No. The Server Log File Analyzer reads the file in your browser, and nothing is sent to Passive Array's server. Access logs contain visitor IP addresses, so keep the original file private."],
        ],
      },
      privacy: "Your log file is read in your browser. Nothing is uploaded to our server.",
    },
    {
      slug: "redirect-map-builder", name: "Redirect Map Builder", kind: "C", button: "Build redirect map",
      lead: "Match old URLs to new URLs by path and slug similarity for a site migration, with a confidence score for every pair and a CSV export.",
      fields: [
        { id: "old", label: "Old URLs", hint: "one per line, up to 1,000", type: "textarea", rows: 7, half: true, placeholder: "https://old-site.com/services/web-design.html\nhttps://old-site.com/blog/2021/seo-tips" },
        { id: "neu", label: "New URLs", hint: "one per line, up to 1,000", type: "textarea", rows: 7, half: true, placeholder: "https://new-site.com/web-design/\nhttps://new-site.com/blog/seo-tips/" },
        { id: "min", label: "Accept matches scoring at least", type: "select", half: true, value: "50", options: [["30", "30 (loose)"], ["50", "50 (balanced)"], ["70", "70 (strict)"], ["90", "90 (same slug only)"]] },
        { id: "fallback", label: "Fallback for unmatched URLs", hint: "optional, for example a category page", type: "text", half: true, placeholder: "https://new-site.com/blog/" },
      ],
      test: { old: "https://old.example.com/services/web-design.html\nhttps://old.example.com/blog/2021/05/seo-tips-for-beginners\nhttps://old.example.com/about-us.php\nhttps://old.example.com/products/blue-widgets/\nhttps://old.example.com/contact\nhttps://old.example.com/blog/2019/company-picnic", neu: "https://www.example.com/web-design/\nhttps://www.example.com/blog/seo-tips-beginners/\nhttps://www.example.com/about/\nhttps://www.example.com/shop/blue-widget/\nhttps://www.example.com/contact/\nhttps://www.example.com/blog/" },
      live: true,
      run: function (v) {
        var first = function (t) { return PA.uniq(PA.lines(t).map(function (l) { return l.split(/[\s,;]+/)[0]; }).filter(Boolean)); };
        var olds = first(v.old), news = first(v.neu), min = PA.num(v.min, 50), fb = v.fallback.trim();
        if (!olds.length || !news.length) throw new Error("Paste the old URLs in the first box and the new URLs in the second, one per line.");
        if (olds.length > 1000 || news.length > 1000) throw new Error("That is " + fmt(Math.max(olds.length, news.length)) + " URLs in one list. This tool matches up to 1,000 old and 1,000 new URLs per run, so split the lists by section.");
        var ni = news.map(pathInfo), rows = [], used = {};
        olds.forEach(function (o) {
          var m = matchUrl(pathInfo(o), ni), ok = m.i > -1 && m.score >= min, target = ok ? news[m.i] : fb;
          if (ok) used[m.i] = (used[m.i] || 0) + 1;
          rows.push({ old: o, target: target, score: m.i > -1 ? m.score : 0, type: ok ? m.type : fb ? "Fallback" : "No match", best: m.i > -1 ? news[m.i] : "", level: !ok ? "none" : m.score >= 85 ? "high" : m.score >= 60 ? "medium" : "low" });
        });
        rows.sort(function (a, b) { return a.score - b.score; });
        var n = function (l) { return rows.filter(function (r) { return r.level === l; }).length; };
        var bd = { high: "ok", medium: "warn", low: "warn", none: "bad" }, lab = { high: "High", medium: "Medium", low: "Low", none: "Review" };
        var pathOf = function (x) { try { var u = new URL(x, "https://placeholder.invalid"); return u.pathname; } catch (e) { return x; } };
        var mapped = rows.filter(function (r) { return r.target; }), many = Object.keys(used).filter(function (k) { return used[k] > 1; }).length;
        var ht = mapped.map(function (r) { return "Redirect 301 " + pathOf(r.old).replace(/ /g, "%20") + " " + r.target; }).join("\n");
        return [
          { stats: [["Old URLs", olds.length], ["High confidence", n("high")], ["Medium", n("medium")], ["Low", n("low")], ["Need manual review", n("none")]] },
          { verdict: n("none") ? ["warn", plural(n("none"), "URL needs", "URLs need") + " a manual match", fb ? "They are mapped to your fallback for now. Check whether a closer page exists." : "No new URL was similar enough. Choose a target by hand or set a fallback."] : ["ok", "Every URL mapped", "Review the medium and low confidence rows before you deploy."] },
          { title: "Redirect map", csv: "redirect-map.csv", table: { head: ["Old URL", "New URL", "Score", "Confidence", "Match type", "Closest candidate"], rows: rows.map(function (r) { return [r.old, r.target || "", r.score, { badge: bd[r.level], text: lab[r.level] }, r.type, r.level === "none" && r.best ? r.best : ""]; }) } },
          many ? { note: plural(many, "new URL is", "new URLs are") + " the target of more than one old URL. That is normal when pages are merged." } : null,
          { title: "Apache rules for the mapped URLs", code: ht || "# no mapped URLs", download: "redirects.htaccess.txt" },
          { note: "Scores come from the words in each path: 100 is an identical path, about 90 an identical final slug, lower scores share only some words. The tool cannot read page content, so two pages with different slugs about the same topic will not be matched. The Apache rules match on path only, not on query strings." },
        ];
      },
      guideUpdated: "December 2026 against Google Search Central's site move guide and the Apache HTTP Server 2.4 mod_alias documentation (checked December 23, 2026)",
      guide: {
        about: [
          "The Redirect Map Builder is a free Passive Array tool, with no sign-up, that matches a list of old URLs to a list of new URLs for a site migration and proposes one 301 redirect target for every old URL. Each pair gets a score from 0 to 100 and a confidence label, so the rows that need a human check stand out. Matching runs in your browser on the URL text alone; the tool does not fetch pages or compare their content.",
          "A redirect map is the list of old addresses and the new address each one should redirect to. Google Search Central's guide to site moves with URL changes asks for that mapping before the move, recommends permanent server-side redirects such as 301 or 308, and says to keep them for as long as possible, generally at least 1 year.",
          "The result shows five figures (old URLs, high confidence, medium, low and need manual review), a verdict, the redirect map table with the old URL, new URL, score, confidence, match type and the closest candidate for unmatched rows, and Apache Redirect 301 lines for every mapped URL. The table downloads as a CSV file and the Apache lines as a text file.",
        ],
        how: [
          "Paste the old URLs in the first box and the new URLs in the second, one per line, up to 1,000 in each. Only the first value on each line is read, so a column copied from a spreadsheet or crawl export works, and repeated URLs are counted once.",
          "Choose the lowest score to accept: 30 (loose), 50 (balanced, the default), 70 (strict) or 90 (same slug only).",
          "Optionally enter a fallback URL, such as a category page, for old URLs with no match that scores high enough.",
          "Press Build redirect map. The weakest matches are listed first, so start at the top of the table.",
          "Check every Review, Low and Medium row, fix the targets in the CSV, then give the map to your developer or use the Apache lines.",
        ],
        sections: [
          {
            h: "How does the Redirect Map Builder score a match?",
            p: ["The Redirect Map Builder compares paths only. It ignores the domain, query string and fragment, lowercases and decodes the path, drops file extensions such as .html, .php and .aspx, a final /index and the trailing slash, and splits the path into words. Very short filler words (the, and, a, of, to, for, in) are skipped, and longer words lose a plural s, so widgets matches widget. Each old URL is then scored against every new URL, and the best score wins:"],
            list: [
              "Same path: 100. The old and new paths are identical after that clean-up, as in /contact and /contact/.",
              "Same slug: 82 to 92. The final path segments contain the same words. The score starts at 92 and loses 2 points for each level of folder depth that differs, up to 10 points.",
              "Similar words: 0 to 88. The paths share only some words. The score weights the final segment at 65 percent and the whole path at 35 percent.",
              "Confidence: High from 85, Medium from 60, Low below 60. A pair under the score you chose is labelled Review and gets the fallback URL, or no target if you set none.",
            ],
          },
          {
            h: "Example: six old URLs matched to a new site",
            p: [
              "The Redirect Map Builder's built-in sample has six old URLs on old.example.com and six new URLs on www.example.com. At the balanced setting of 50, with no fallback, the tool mapped 4 URLs with high confidence and left 2 for manual review.",
              "The matches were /contact to /contact/ (100, same path), /products/blue-widgets/ to /shop/blue-widget/ (92, same slug), /services/web-design.html to /web-design/ (90, same slug, one level shallower) and /blog/2021/05/seo-tips-for-beginners to /blog/seo-tips-beginners/ (88, same slug, two levels shallower). The old /about-us.php scored 44 against /about/ because the word us is not in the new path, and /blog/2019/company-picnic scored 8 against /blog/. Both were labelled Review. At the loose setting of 30, /about-us.php was mapped to /about/ as Low; with the fallback set to the blog page, both Review rows pointed there instead.",
            ],
          },
          {
            h: "How do I use a redirect map in a site migration?",
            p: [
              "Use the redirect map as a checked list, not as final rules. Google Search Central's site move guide gives these rules for the redirects themselves, and the Redirect Map Builder's output fits them once each row has been reviewed:",
            ],
            list: [
              "Redirect each old URL straight to its final new URL. Google advises redirecting to the final destination directly, and if a chain cannot be avoided, keeping it low, ideally no more than 3 and fewer than 5 redirects.",
              "Use permanent server-side redirects, 301 or 308. Client-side redirects are a last resort.",
              "Do not send many old URLs to one unrelated page such as the new home page. Google says that can confuse users and might be treated as a soft 404.",
              "Let old URLs with no equivalent return 404 or 410 instead of redirecting them.",
              "Keep the redirects for at least 1 year, and longer if visitors still use the old links.",
            ],
          },
          {
            h: "What are the limits of the Redirect Map Builder?",
            p: ["The Redirect Map Builder reads words in URLs, so two pages about the same topic with unrelated slugs are not matched, and a pair with matching words can still be a poor match. Other limits:"],
            list: [
              "One target per old URL. When two new URLs score the same, the first one in the new list wins. Several old URLs can share a target, which the result notes and which is normal when pages are merged.",
              "Apache Redirect lines match path prefixes. The Apache HTTP Server 2.4 documentation says a Redirect line also catches every address below its path, in complete path segments, and appends the rest of the path to the target; the first matching line wins. An old URL such as /blog in the list would also redirect /blog/any-post, so put specific paths first or use RedirectMatch with exact patterns.",
              "Paths are matched as written. Apache matches the path case-sensitively and segment by segment, so /Blog does not catch /blog, and an old URL with a trailing slash does not catch the same address without one. A query string is not used for matching, and Apache passes it on to the new URL.",
              "Apache only. Nginx, IIS, Cloudflare and most CMS redirect managers need the CSV rather than the Apache lines.",
              "1,000 URLs per list. Split larger sites by section and run each one separately.",
            ],
          },
        ],
        faq: [
          ["Where do I get the list of old URLs?", "Google Search Central suggests four places: the XML sitemaps, server logs for URLs visited recently, the Links report in Search Console for pages with internal and external links, and analytics for the pages with the most traffic. The Sitemap URL Extractor turns the old sitemap into a list you can paste into the Redirect Map Builder."],
          ["Should unmatched pages redirect to the homepage?", "No. Google's site move guide says redirecting many old URLs to one irrelevant page, such as the home page, can confuse users and might be treated as a soft 404. Redirect to the closest category or parent page, or let the old URL return 404 or 410 if nothing comparable exists."],
          ["Which score threshold should I choose in the Redirect Map Builder?", "Start with 50 (balanced), the default. Use 70 or 90 when the new site kept most slugs and you want only near-certain matches, and 30 when slugs changed a lot and you plan to review every row. Any threshold leaves the final check to you, because the scores come from words in the URL, not from the page content."],
          ["How long should I keep redirects after a migration?", "Keep redirects for as long as possible, and generally at least 1 year, according to Google Search Central's site move guide. Google adds that from users' point of view, redirects can be kept indefinitely, because old links and bookmarks keep working."],
          ["How do I check the redirects after launch?", "Paste the old URLs into the HTTP Status Code Checker, up to 50 at a time, and open any doubtful address in the Redirect Chain Checker to see every hop. Each old URL should answer 301 or 308 and land on a new URL that returns 200 in one hop. Fix any old URL that ends on a 404, loops or passes through more than one redirect."],
        ],
      },
      privacy: "The URL lists are matched in your browser. Nothing is sent to our server.",
    },
    {
      slug: "htaccess-generator", name: "Htaccess Generator", kind: "C",
      lead: "Generate .htaccess rules for Apache: force HTTPS, choose www or non-www, set trailing slashes, enable compression, browser caching and security headers.",
      fields: [
        { id: "https", label: "Redirect http to https", type: "checkbox", value: true },
        { id: "www", label: "Host name", type: "select", half: true, value: "nonwww", options: [["", "Leave as is"], ["nonwww", "Redirect www to non-www"], ["www", "Redirect non-www to www"]] },
        { id: "slash", label: "Trailing slash", type: "select", half: true, value: "", options: [["", "Leave as is"], ["add", "Add a trailing slash"], ["remove", "Remove the trailing slash"]] },
        { id: "gzip", label: "Compress text files (gzip, and Brotli when available)", type: "checkbox", value: true },
        { id: "cache", label: "Browser caching for static files", type: "checkbox", value: true },
        { id: "security", label: "Basic security headers", type: "checkbox", value: true },
        { id: "listing", label: "Turn off directory listings", type: "checkbox", value: true },
        { id: "notfound", label: "Custom 404 page path", hint: "optional", type: "text", half: true, value: "", placeholder: "/404.html" },
      ],
      run: function (v) {
        var out = [], notes = [], rw = [];
        if (v.https && v.www) {
          rw.push("# Send every http and " + (v.www === "www" ? "non-www" : "www") + " request to https://" + (v.www === "www" ? "www." : "") + "your-domain in one redirect", "RewriteCond %{HTTPS} off [OR]", v.www === "www" ? "RewriteCond %{HTTP_HOST} !^www\\. [NC]" : "RewriteCond %{HTTP_HOST} ^www\\. [NC]", "RewriteCond %{HTTP_HOST} ^(?:www\\.)?(.+)$ [NC]", "RewriteRule ^ https://" + (v.www === "www" ? "www." : "") + "%1%{REQUEST_URI} [R=301,L]", "");
          notes.push(["pass", "http and the " + (v.www === "www" ? "non-www" : "www") + " host are redirected to the https " + (v.www === "www" ? "www" : "non-www") + " address in a single 301."]);
        } else if (v.https) {
          rw.push("# Force https", "RewriteCond %{HTTPS} off", "RewriteRule ^ https://%{HTTP_HOST}%{REQUEST_URI} [R=301,L]", "");
          notes.push(["pass", "http requests are redirected to https with a 301."]);
        } else if (v.www) {
          rw.push(v.www === "www" ? "# Redirect non-www to www" : "# Redirect www to non-www", v.www === "www" ? "RewriteCond %{HTTP_HOST} !^www\\. [NC]" : "RewriteCond %{HTTP_HOST} ^www\\.(.+)$ [NC]", v.www === "www" ? "RewriteRule ^ %{REQUEST_SCHEME}://www.%{HTTP_HOST}%{REQUEST_URI} [R=301,L]" : "RewriteRule ^ %{REQUEST_SCHEME}://%1%{REQUEST_URI} [R=301,L]", "");
          notes.push(["pass", v.www === "www" ? "The bare domain is redirected to www." : "www is redirected to the bare domain."]);
        }
        if (v.slash === "add") { rw.push("# Add a trailing slash to addresses that are not files", "RewriteCond %{REQUEST_FILENAME} !-f", "RewriteCond %{REQUEST_URI} !/$", "RewriteCond %{REQUEST_URI} !\\.[a-zA-Z0-9]{2,5}$", "RewriteRule ^(.*)$ /$1/ [R=301,L]", ""); notes.push(["pass", "Addresses without a file extension get a trailing slash."]); }
        if (v.slash === "remove") { rw.push("# Remove the trailing slash, except for real folders", "RewriteCond %{REQUEST_FILENAME} !-d", "RewriteRule ^(.+)/$ /$1 [R=301,L]", ""); notes.push(["pass", "Trailing slashes are removed, except on real directories."]); }
        if (rw.length) out = out.concat(["<IfModule mod_rewrite.c>", "RewriteEngine On", ""], rw, ["</IfModule>", ""]);
        if (v.listing) { out.push("# Do not list folder contents", "Options -Indexes", ""); notes.push(["pass", "Directory listings are switched off."]); }
        var nf = v.notfound.trim();
        if (nf) { if (nf.charAt(0) !== "/") nf = "/" + nf; out.push("# Custom error page (served with the 404 status)", "ErrorDocument 404 " + nf, ""); notes.push(["pass", "Missing pages show " + nf + " and keep the 404 status. Use a local path here: a full URL would turn the 404 into a redirect."]); }
        if (v.gzip) {
          out.push("# Compression", "<IfModule mod_brotli.c>", "  AddOutputFilterByType BROTLI_COMPRESS text/html text/plain text/css text/xml text/javascript application/javascript application/json application/xml application/rss+xml image/svg+xml", "</IfModule>", "<IfModule mod_deflate.c>", "  AddOutputFilterByType DEFLATE text/html text/plain text/css text/xml text/javascript application/javascript application/json application/xml application/rss+xml image/svg+xml font/ttf font/otf", "</IfModule>", "");
          notes.push(["pass", "Text files are compressed with Brotli where the module is installed and gzip otherwise."]);
        }
        if (v.cache) {
          out.push("# Browser caching", "<IfModule mod_expires.c>", "  ExpiresActive On", "  ExpiresDefault \"access plus 1 hour\"", "  ExpiresByType text/html \"access plus 0 seconds\"", "  ExpiresByType text/css \"access plus 1 year\"", "  ExpiresByType text/javascript \"access plus 1 year\"", "  ExpiresByType application/javascript \"access plus 1 year\"", "  ExpiresByType image/jpeg \"access plus 1 year\"", "  ExpiresByType image/png \"access plus 1 year\"", "  ExpiresByType image/webp \"access plus 1 year\"", "  ExpiresByType image/avif \"access plus 1 year\"", "  ExpiresByType image/svg+xml \"access plus 1 year\"", "  ExpiresByType image/x-icon \"access plus 1 year\"", "  ExpiresByType font/woff2 \"access plus 1 year\"", "  ExpiresByType font/woff \"access plus 1 year\"", "</IfModule>", "");
          notes.push(["warn", "CSS, JavaScript, images and fonts are cached for one year, HTML is not cached.", "Only safe if file names change when the files change, for example style.3f2a.css or style.css?v=2. Otherwise lower the one year values."]);
        }
        if (v.security) {
          out.push("# Security headers", "<IfModule mod_headers.c>", "  Header always set X-Content-Type-Options \"nosniff\"", "  Header always set X-Frame-Options \"SAMEORIGIN\"", "  Header always set Referrer-Policy \"strict-origin-when-cross-origin\"", "  Header always set Permissions-Policy \"camera=(), microphone=(), geolocation=()\"");
          if (v.https) out.push("  Header always set Strict-Transport-Security \"max-age=31536000\" env=HTTPS");
          out.push("</IfModule>", "");
          notes.push(["pass", "nosniff, frame protection, a referrer policy and a permissions policy are set" + (v.https ? ", plus HSTS for one year." : ".")]);
          if (v.https) notes.push(["info", "HSTS tells browsers to refuse http for a year. Remove that line if any part of the site still needs http."]);
          notes.push(["info", "The Permissions-Policy line turns off camera, microphone and location. Edit it if your site uses them."]);
        }
        if (!out.length) return { note: "Tick at least one option to generate rules." };
        var code = "# Generated by passivearray.com/htaccess-generator/\n# Back up your current .htaccess before replacing it.\n\n" + out.join("\n").replace(/\n{3,}/g, "\n\n").trim() + "\n";
        return [
          { title: ".htaccess", code: code, download: "htaccess.txt" },
          { title: "What these rules do", checks: notes },
          { note: "Save the file as .htaccess in the site's root folder. It works on Apache and LiteSpeed, not on Nginx. If the site sits behind a proxy or CDN that connects to your server over http (for example Cloudflare Flexible SSL), the https rule causes a redirect loop: handle https at the proxy in that case. Place these rules above any WordPress block." },
        ];
      },
      guideUpdated: "December 2026 against Apache HTTP Server 2.4 documentation: .htaccess files tutorial, mod_expires and mod_brotli (checked December 22, 2026)",
      guide: {
        about: [
          "The Htaccess Generator is a free Passive Array tool, with no sign-up, that writes .htaccess rules for the Apache HTTP Server from the options you tick: force HTTPS, choose www or non-www, add or remove trailing slashes, compress text files, cache static files, send basic security headers, turn off directory listings and set a custom 404 page. An .htaccess file is a distributed configuration file. The Apache documentation describes it as a file placed in a document directory whose directives apply to that directory and all its subdirectories.",
          "The result is the commented .htaccess code, ready to copy or to download as htaccess.txt, followed by a list titled What these rules do that explains each block and warns where a rule needs care. The rules are generated in your browser, and nothing is sent to Passive Array's server.",
          "Each block is wrapped in an IfModule check, so a missing Apache module skips that block instead of causing a server error. When both Redirect http to https and a host name preference are chosen, the Htaccess Generator combines them into one 301 redirect, so no request takes two hops. A syntax error in .htaccess can take the whole site down, so keep a backup and test on a staging copy first.",
        ],
        how: [
          "Tick Redirect http to https if the site has a working SSL certificate.",
          "Choose a Host name preference (www or non-www) and a Trailing slash rule, or leave either as is.",
          "Keep compression, browser caching, security headers and the directory listing switch ticked, or untick any block your host already handles.",
          "Enter a Custom 404 page path such as /404.html if the site has one. Use a local path, not a full URL.",
          "Back up the current .htaccess, paste the new rules above any WordPress block, then test the home page, an http address and a www address.",
        ],
        sections: [
          {
            h: "What does each block in the generated .htaccess file do?",
            p: ["Each option in the Htaccess Generator adds one commented block. The blocks and their settings in the tool's code:"],
            list: ["HTTPS and host name: mod_rewrite rules that send http requests, and requests to the host name you do not want, to the preferred https address with a 301 redirect.", "Trailing slash: Add puts a slash on addresses that are not files and have no file extension. Remove strips it, except on real directories. Both use 301 redirects.", "Directory listings: Options -Indexes stops Apache from listing the files in a folder that has no index page.", "Custom 404: ErrorDocument 404 with a local path, which keeps the 404 status. A full URL would turn the error into a redirect.", "Compression: mod_brotli (Apache 2.4.26 and later) compresses HTML, plain text, CSS, JavaScript, JSON, XML, RSS and SVG with Brotli where the module is installed, and mod_deflate uses gzip otherwise, for the same types plus TTF and OTF fonts.", "Browser caching: mod_expires sets CSS, JavaScript, JPEG, PNG, WebP, AVIF, SVG and ICO images and WOFF and WOFF2 fonts to 1 year, HTML to 0 seconds and every other type to 1 hour. mod_expires writes both the Expires header and the Cache-Control max-age directive.", "Security headers: X-Content-Type-Options nosniff, X-Frame-Options SAMEORIGIN, Referrer-Policy strict-origin-when-cross-origin, a Permissions-Policy that turns off camera, microphone and geolocation, and, when https is ticked, Strict-Transport-Security with max-age=31536000 (1 year)."],
          },
          {
            h: "Example: the .htaccess file from the default settings",
            p: ["With the default settings (https on, www redirected to non-www, trailing slash left as is, compression, caching, security headers and the listing switch on, no 404 page), the Htaccess Generator writes 5 blocks: the redirect, Options -Indexes, compression, browser caching and security headers. The What these rules do list shows 4 passes, 1 warning and 2 notes. The warning says the 1 year cache is safe only if file names change when the files change, for example style.3f2a.css or style.css?v=2. The notes say that HSTS makes browsers refuse http for a year, and that the Permissions-Policy line turns off camera, microphone and location.", "The redirect block handles http and www in one hop. The first two conditions match a request that uses http or the www host, joined by OR. The third condition captures the host name without www as %1, and the rule redirects to https://%1 plus the original path. A request for http://www.example.com/page/ therefore goes straight to https://example.com/page/. The four lines:"],
            list: ["RewriteCond %{HTTPS} off [OR]", "RewriteCond %{HTTP_HOST} ^www\\. [NC]", "RewriteCond %{HTTP_HOST} ^(?:www\\.)?(.+)$ [NC]", "RewriteRule ^ https://%1%{REQUEST_URI} [R=301,L]"],
          },
          {
            h: "What are the limits of the Htaccess Generator?",
            p: ["The Htaccess Generator writes a starting file. It does not test the file on your server. Its limits:"],
            list: ["Apache only. Nginx does not read .htaccess files. The tool's note says the file also works on LiteSpeed.", "AllowOverride must allow it. The Apache documentation says the default AllowOverride value is None, which means .htaccess files are ignored unless the server enables them for that directory.", "Proxies and CDNs. Behind a proxy that connects to the server over http, such as Cloudflare Flexible SSL, the https rule causes a redirect loop. Handle https at the proxy instead.", "The 1 year cache assumes versioned file names. Without a version or hash in the file name, visitors can keep old CSS and JavaScript for up to a year.", "Speed. The Apache documentation recommends putting configuration in the main server configuration file when you have access to it, because .htaccess files are read on every request."],
          },
        ],
        faq: [
          ["Where does the .htaccess file go?", "The .htaccess file goes in the root folder of the site, usually public_html or www. The file name starts with a dot and has no extension, so rename the downloaded htaccess.txt to .htaccess. The rules apply to that folder and every folder below it."],
          ["Does .htaccess work on Nginx?", "No. Nginx does not read .htaccess files. The same behaviour is set in the Nginx server block with return 301, gzip, expires and add_header directives."],
          ["My site shows a 500 error after adding the rules. Why?", "A 500 Internal Server Error after an .htaccess change usually means the host does not allow one of the directives, or a line was pasted inside an existing block. Restore the backup, then add one block at a time to find the line that fails. Apache reads .htaccess on every request, so each change shows on the next page load."],
          ["Is it safe to turn on HSTS?", "HSTS (Strict-Transport-Security) tells browsers to use only https for the host for the max-age period, which the Htaccess Generator sets to 31,536,000 seconds, 1 year. Turn it on only when every part of the site works on https, because browsers that have seen the header refuse http for the rest of that period, as the tool's note warns."],
          ["Why does the generator combine the https and www redirects?", "Two separate rules would send http://www.example.com/ first to https://www.example.com/ and then to https://example.com/, a chain of two redirects. The Htaccess Generator writes one rule that goes straight to the final address in a single 301, which saves a request for visitors and crawlers."],
        ],
      },
      privacy: "The rules are generated in your browser. Nothing is sent to our server.",
    },
    {
      slug: "robots-meta-tag-generator", name: "Robots Meta Tag Generator", kind: "C",
      lead: "Build a meta robots tag and the matching X-Robots-Tag header: noindex, nofollow, snippet length, image preview size and more.",
      fields: [
        { id: "bot", label: "Applies to", type: "select", half: true, value: "robots", options: [["robots", "All crawlers (robots)"], ["googlebot", "Googlebot only"], ["bingbot", "Bingbot only"], ["googlebot-news", "Googlebot-News only"]] },
        { id: "index", label: "Indexing", type: "select", half: true, value: "noindex", options: [["index", "Allow indexing"], ["noindex", "noindex: keep out of search results"]] },
        { id: "follow", label: "Links", type: "select", half: true, value: "follow", options: [["follow", "Follow links"], ["nofollow", "nofollow: do not follow links"]] },
        { id: "image", label: "Image preview size", type: "select", half: true, value: "", options: [["", "Not set"], ["large", "max-image-preview:large"], ["standard", "max-image-preview:standard"], ["none", "max-image-preview:none"]] },
        { id: "snippet", label: "Max snippet length", hint: "characters, -1 for no limit, empty for not set", type: "number", half: true, value: "" },
        { id: "video", label: "Max video preview", hint: "seconds, -1 for no limit, empty for not set", type: "number", half: true, value: "" },
        { id: "nosnippet", label: "nosnippet: show no text snippet", type: "checkbox", value: false },
        { id: "noarchive", label: "noarchive: no cached copy", type: "checkbox", value: false },
        { id: "noimageindex", label: "noimageindex: do not index images on the page", type: "checkbox", value: false },
        { id: "notranslate", label: "notranslate: do not offer a translation", type: "checkbox", value: false },
        { id: "after", label: "Stop showing after", hint: "optional date, YYYY-MM-DD", type: "text", half: true, value: "", placeholder: "2027-12-31" },
      ],
      run: function (v) {
        var d = [], checks = [];
        if (v.index === "noindex") d.push("noindex");
        if (v.follow === "nofollow") d.push("nofollow");
        if (v.nosnippet) d.push("nosnippet");
        if (v.noarchive) d.push("noarchive");
        if (v.noimageindex) d.push("noimageindex");
        if (v.notranslate) d.push("notranslate");
        var sn = String(v.snippet).trim(), vid = String(v.video).trim(), after = v.after.trim();
        if (sn !== "" && /^-?\d+$/.test(sn)) d.push("max-snippet:" + sn);
        if (v.image) d.push("max-image-preview:" + v.image);
        if (vid !== "" && /^-?\d+$/.test(vid)) d.push("max-video-preview:" + vid);
        if (after) { if (/^\d{4}-\d{2}-\d{2}$/.test(after) && !isNaN(Date.parse(after))) d.push("unavailable_after: " + after); else checks.push(["fail", "The date \"" + after + "\" is not in YYYY-MM-DD form, so unavailable_after was left out."]); }
        var isDefault = !d.length, content = isDefault ? "index, follow" : d.join(", "), bot = v.bot || "robots";
        var meta = '<meta name="' + bot + '" content="' + content + '">', header = "X-Robots-Tag: " + (bot === "robots" ? "" : bot + ": ") + content;
        checks.push(v.index === "noindex" ? ["warn", "noindex: the page will be dropped from search results once it is recrawled.", "Do not also block the page in robots.txt, or crawlers will never see this tag."] : ["pass", "The page may be indexed."]);
        checks.push(v.follow === "nofollow" ? ["warn", "nofollow: crawlers are asked not to follow any link on the page, internal links included."] : ["pass", "Links on the page may be followed."]);
        if (v.nosnippet && (sn !== "" || vid !== "")) checks.push(["warn", "nosnippet already removes the text snippet and video preview, so max-snippet and max-video-preview have no effect next to it."]);
        if (v.nosnippet) checks.push(["info", "nosnippet also stops Google using the page's text in AI Overviews and featured snippets."]);
        if (sn === "0") checks.push(["info", "max-snippet:0 has the same effect as nosnippet."]);
        if (v.image === "large") checks.push(["pass", "max-image-preview:large allows large image previews, which Google Discover uses."]);
        if (v.noarchive) checks.push(["info", "noarchive is still honoured by Bing. Google has retired its cached page links, so it changes little there."]);
        if (isDefault) checks.push(["info", "Nothing restrictive is selected. index, follow is the default, so the tag is optional and can be left out."]);
        if (bot !== "robots") checks.push(["info", "This tag is read only by " + bot + ". Other crawlers ignore it and use any general robots tag."]);
        return [
          { title: "Meta tag, for the head of the page", code: meta },
          { title: "HTTP header, for PDFs, images and other files without HTML", code: header },
          { title: "What it tells crawlers", checks: checks },
          { title: "Apache (.htaccess), example for all PDF files", code: '<IfModule mod_headers.c>\n  <FilesMatch "\\.pdf$">\n    Header set X-Robots-Tag "' + (bot === "robots" ? "" : bot + ": ") + content + '"\n  </FilesMatch>\n</IfModule>' },
          { title: "Nginx, example for all PDF files", code: 'location ~* \\.pdf$ {\n  add_header X-Robots-Tag "' + (bot === "robots" ? "" : bot + ": ") + content + '";\n}' },
        ];
      },
      guideUpdated: "December 2026 against Google Search Central's robots meta tag specification (checked December 23, 2026)",
      guide: {
        about: [
          "The Robots Meta Tag Generator is a free Passive Array tool, with no sign-up, that builds a robots meta tag and the matching X-Robots-Tag HTTP header from the options you choose. A robots meta tag tells search engines what to do with a page after they fetch it: whether to show it in search results, whether to follow its links, how long a text snippet may be and how large an image or video preview may be. The tag goes in the head of an HTML page; the X-Robots-Tag header carries the same rules for PDFs, images and other files that have no HTML head.",
          "The Robots Meta Tag Generator writes the rules in a fixed order (noindex, nofollow, nosnippet, noarchive, noimageindex, notranslate, max-snippet, max-image-preview, max-video-preview, unavailable_after) and addresses them to all crawlers with the name robots, or to Googlebot, Bingbot or Googlebot-News only. When nothing restrictive is chosen, it writes index, follow and notes that the tag is optional, because Google Search Central describes no restrictions as the default.",
          "The result shows the meta tag, the HTTP header line, a list of what the rules tell crawlers with warnings for risky or redundant choices, and ready-made examples that send the header for all PDF files from Apache (.htaccess) and from Nginx. Everything runs in your browser.",
        ],
        how: [
          "Choose who the rules apply to: all crawlers, Googlebot only, Bingbot only or Googlebot-News only.",
          "Set Indexing and Links. The form starts at noindex and follow, the common setting for a page that should stay out of search results; switch Indexing to Allow indexing for a normal page.",
          "Optionally set the image preview size, the maximum snippet length in characters and the maximum video preview in seconds (-1 means no limit), tick nosnippet, noarchive, noimageindex or notranslate, and enter a Stop showing after date in YYYY-MM-DD form.",
          "Copy the meta tag into the head of the page, or the X-Robots-Tag line into the server configuration for files without HTML.",
          "Read the What it tells crawlers list, fix any warning, and check the live page afterwards with the Indexability Checker.",
        ],
        sections: [
          {
            h: "What does each robots meta directive do?",
            p: ["The Robots Meta Tag Generator offers ten rules. The definitions below follow Google Search Central's robots meta tag specification; Google says that when rules conflict, the more restrictive rule applies."],
            list: [
              "noindex: do not show the page in search results. The page drops out after the next crawl.",
              "nofollow: do not follow the links on the page, internal links included.",
              "nosnippet: show no text snippet or video preview. Google says nosnippet also prevents the content from being used as a direct input for AI Overviews and AI Mode.",
              "noarchive: Google says it no longer uses this rule, since cached page links were retired. Bing still honours it.",
              "noimageindex: do not index the images on the page.",
              "notranslate: do not offer a translation of the page in search results.",
              "max-snippet: the longest text snippet, in characters. 0 means no snippet, the same as nosnippet; -1 lets Google choose.",
              "max-image-preview: none, standard or large. Large allows a preview up to the width of the screen, which Google Discover uses for large images.",
              "max-video-preview: the longest video preview, in seconds. 0 allows at most a still image; -1 means no limit.",
              "unavailable_after: a date after which the page should no longer appear in search results.",
            ],
          },
          {
            h: "Example: two common robots meta tags",
            p: [
              "With the form's starting values (all crawlers, noindex, follow links), the Robots Meta Tag Generator writes a meta tag with name robots and content noindex, and the header line X-Robots-Tag: noindex. The list warns that the page will be dropped from search results once it is recrawled, and that the page must not also be blocked in robots.txt. This setting suits thank-you pages, internal search results and staging copies.",
              "For a news article that should show full previews in Google only, choose Googlebot only, Allow indexing, max-image-preview large, a maximum snippet of 160 characters and a maximum video preview of -1. The tool then writes a meta tag with name googlebot and content max-snippet:160, max-image-preview:large, max-video-preview:-1, and the header line X-Robots-Tag: googlebot: max-snippet:160, max-image-preview:large, max-video-preview:-1. The list notes that other crawlers ignore a googlebot tag and follow any general robots tag instead.",
            ],
          },
          {
            h: "Should I use the meta robots tag or the X-Robots-Tag header?",
            p: [
              "Use the meta robots tag for HTML pages and the X-Robots-Tag header for everything else. Both accept the same rules, according to Google Search Central. The header is the only option for PDFs, images and video files, and it can apply one rule to many files at once from the server configuration, as the Robots Meta Tag Generator's Apache and Nginx examples do for every PDF file.",
              "A header rule addressed to one crawler puts the crawler's name before the rules, as in X-Robots-Tag: googlebot: nofollow. Google treats the meta tag's name and content, and the header's name, user agent and values, as case-insensitive.",
            ],
          },
          {
            h: "What are the limits of the Robots Meta Tag Generator?",
            p: ["The Robots Meta Tag Generator writes the rules; it does not check whether a page already has a robots tag or whether crawlers can reach it. Other limits:"],
            list: [
              "Crawlers must be able to fetch the page. Google says that if robots.txt blocks crawling, any indexing or serving rules on the page are not found and are ignored, so a blocked page with noindex can stay in the index.",
              "Some rules are not offered: none (the same as noindex, nofollow), indexifembedded, which lets Google index a noindex page when it is embedded in another page, and the data-nosnippet attribute for parts of a page.",
              "Four crawler names only. Google reads only the names robots, googlebot and googlebot-news in a meta tag and ignores other values. To address another crawler, edit the name by hand.",
              "One date format. The Stop showing after field accepts YYYY-MM-DD only; a date in another form is left out with a warning, although Google also accepts formats such as RFC 822 and RFC 850.",
              "Rules are requests. Search engines that follow the standard honour them; they do not hide a page from people or from crawlers that ignore them.",
            ],
          },
        ],
        faq: [
          ["Where do I put the meta robots tag?", "The meta robots tag goes inside the head section of the page's HTML. Most content management systems and SEO plugins have a per-page setting that writes it for you, and the X-Robots-Tag header goes in the server configuration instead."],
          ["What is the difference between noindex and nofollow?", "noindex keeps the page itself out of search results, and nofollow asks crawlers not to follow the links on it. The two rules are independent: noindex with links followed is a common pairing for internal search results and thank-you pages, and it is the Robots Meta Tag Generator's starting setting."],
          ["Does nosnippet keep a page out of AI Overviews?", "nosnippet stops Google from showing a text snippet and, according to Google Search Central, also prevents the page's content from being used as a direct input for AI Overviews and AI Mode. The page can still rank as a plain link. max-snippet:0 has the same effect."],
          ["Can I use noindex and a robots.txt block together?", "No. Google says that when robots.txt blocks a page, the crawler never sees the page's robots rules, so noindex is ignored and the URL can stay in search results. Remove the robots.txt block until the page has dropped out, then decide whether to block it."],
          ["Does noarchive still do anything?", "Not in Google Search, which says it no longer uses the noarchive rule. Bing still honours noarchive, and Bing's September 2023 announcement says the rule also keeps a page's content out of Bing's chat answers, now Copilot, while the page stays in search results."],
        ],
      },
      privacy: "The tag is generated in your browser. Nothing is sent to our server.",
    },
    {
      slug: "search-console-regex-tester", name: "Regex Tester for Search Console", kind: "C",
      lead: "Test a regular expression against sample queries or URLs and check that it uses only the RE2 syntax Google Search Console accepts.",
      fields: [
        { id: "pattern", label: "Regular expression", type: "text", value: "^(who|what|when|where|why|how|can|does|is|are)\\b", placeholder: "^(how|what|why)\\b" },
        { id: "mode", label: "Filter type", type: "select", half: true, value: "match", options: [["match", "Matches regex"], ["not", "Doesn't match regex"]] },
        { id: "samples", label: "Test strings", hint: "queries or URLs, one per line", type: "textarea", rows: 8, value: "how to fix a redirect chain\nwhat is crawl budget\nredirect checker\nbest seo tools 2026\nis hreflang a ranking factor\nxml sitemap generator free\nwhy is my page not indexed" },
      ],
      run: function (v) {
        var p = v.pattern;
        if (!p) return { note: "Type a regular expression to test it." };
        var r = re2Check(p), samples = PA.lines(v.samples), checks = r.issues.slice();
        if (r.error) checks.unshift(["fail", "The pattern is not valid: " + r.error]);
        var blocking = checks.filter(function (c) { return c[0] === "fail"; }).length;
        if (!blocking) checks.unshift(["pass", "The pattern uses syntax that RE2, and so Search Console, accepts."]);
        if (/[A-Z]/.test(p.replace(/\\[A-Za-z]/g, "").replace(/\(\?[a-zA-Z]+\)/, "")) && !/i/.test(r.flags)) checks.push(["info", "The pattern contains capital letters. Search Console queries are stored in lower case, and regex matching is case sensitive unless the pattern starts with (?i)."]);
        if (!/^\^|\$$/.test(p.replace(/^\(\?[a-zA-Z]+\)/, ""))) checks.push(["info", "Without ^ or $ the pattern matches anywhere inside the text, which is how Search Console applies it."]);
        var rows = [], hits = 0;
        if (r.js) samples.forEach(function (s) { var m = r.js.exec(s), kept = v.mode === "not" ? !m : !!m; if (kept) hits++; rows.push([s, m ? { badge: "ok", text: "Match" } : { badge: "warn", text: "No match" }, m ? (m[0] === "" ? "(empty match)" : m[0]) : "", kept ? { badge: "ok", text: "Shown" } : { badge: "bad", text: "Filtered out" }]); });
        return [
          { stats: [["Test strings", samples.length], ["Kept by the filter", r.js ? hits : "Not run"], ["Filtered out", r.js ? samples.length - hits : "Not run"], ["Pattern length", p.length + " of 4,096"]] },
          { verdict: r.error ? ["bad", "Invalid pattern", r.error] : blocking ? ["bad", "Not RE2 compatible", "Search Console will reject this pattern. See the reasons below."] : ["ok", "Works in Search Console", "The syntax is supported by RE2."] },
          { title: "Syntax checks", checks: checks },
          r.js ? { title: "Results with the \"" + (v.mode === "not" ? "Doesn't match regex" : "Matches regex") + "\" filter", csv: "regex-test.csv", empty: "Add test strings, one per line.", table: { head: ["Test string", "Regex", "Matched text", "In the report"], rows: rows } } : null,
          { note: "Matching runs in your browser's regex engine after RE2-only syntax is checked. The two engines agree on the syntax RE2 supports, with rare differences in Unicode handling." },
        ];
      },
      guideUpdated: "December 2026 against Google's Search Console Help page Performance report (Search results): Advanced filtering and comparison, and the RE2 syntax reference (checked December 23, 2026)",
      guide: {
        about: [
          "The Regex Tester for Search Console is a free Passive Array tool, with no sign-up, that checks whether a regular expression uses only the RE2 syntax that Google Search Console accepts, then runs the pattern against sample queries or page URLs. Google's Search Console Help says the Custom (regex) filter in the Performance report uses RE2. RE2 leaves out several features that the regex engines in JavaScript, PCRE and Python support, so a pattern that works in another tool can be rejected by Search Console.",
          "The Regex Tester for Search Console fails a pattern that uses any of five constructs the RE2 syntax reference marks as not supported: lookaheads, written (?= ) or (?! ); lookbehinds, written (?<= ) or (?<! ); backreferences such as \\1; atomic groups, written (?> ); and possessive quantifiers such as *+. A pattern longer than 4,096 characters, the limit Google has given for Search Console regex filters, also fails.",
          "After the syntax checks, the tester runs the pattern on each test string with the browser's JavaScript regex engine. For every line it shows whether the pattern matches, the matched text, and whether the row would be shown or filtered out under the filter type you chose. Patterns and test strings stay in the browser and are not sent to a server.",
        ],
        how: [
          "Type or paste the pattern into Regular expression.",
          "Choose the Filter type you plan to use in Search Console: Matches regex keeps the rows that match, and Doesn't match regex keeps the rows that do not.",
          "Paste test strings into Test strings, one per line: real queries copied from the Performance report, or full page URLs for a Page filter.",
          "Read the verdict (Works in Search Console, Not RE2 compatible or Invalid pattern) and the syntax checks under it.",
          "Check the results table. When a row is shown or filtered out by mistake, edit the pattern and test again before you paste it into Search Console.",
        ],
        sections: [
          {
            h: "What do the Regex Tester's results mean?",
            p: ["The Regex Tester for Search Console shows four figures, a verdict, the syntax checks and a results table:"],
            list: [
              "Test strings: the number of non-empty lines in the test box. Spaces at the start and end of each line are removed.",
              "Kept by the filter and Filtered out: how many test strings would stay in the report or drop out under the chosen filter type. Both read Not run when the pattern cannot be run.",
              "Pattern length: the characters used, out of 4,096.",
              "Works in Search Console: no unsupported construct was found and the pattern compiles.",
              "Not RE2 compatible: the pattern uses a lookahead, lookbehind, backreference, atomic group or possessive quantifier, or is over 4,096 characters. The results table still runs in the browser, but Search Console will reject the pattern.",
              "Invalid pattern: the browser's regex engine could not compile the pattern, for example because a bracket is not closed. The error message is shown.",
              "Info notes: the pattern contains capital letters and does not start with (?i), or the pattern has no ^ or $ and so matches anywhere in the text, which is how Search Console applies it by default.",
              "Results table: Match or No match, the matched text (the first match in the line), and Shown or Filtered out for the report. The table downloads as regex-test.csv.",
            ],
          },
          {
            h: "Example: what does the tester show for the starting pattern?",
            p: [
              "The Regex Tester for Search Console opens with the pattern ^(who|what|when|where|why|how|can|does|is|are)\\b, the Matches regex filter type and seven test queries. The pattern is 48 characters long and passes the syntax checks, so the verdict is Works in Search Console.",
              "Four queries are kept: how to fix a redirect chain, what is crawl budget, is hreflang a ranking factor and why is my page not indexed. Three are filtered out because they do not start with a question word: redirect checker, best seo tools 2026 and xml sitemap generator free. Switching the filter type to Doesn't match regex swaps the two groups, which is how to see every query that is not a question.",
            ],
          },
          {
            h: "Where can the tester's result differ from Search Console?",
            p: ["The Regex Tester for Search Console checks RE2 syntax with its own rules and then matches with JavaScript's regex engine, not with RE2 itself. The two give the same result for most filter patterns, but they differ in these cases, checked against Google's help page and the RE2 syntax reference on December 23, 2026:"],
            list: [
              "Case. Google's Search Console Help says default regex matching is not case-sensitive. The tester matches case sensitively unless the pattern starts with (?i), so a pattern with capital letters can show No match in the tester for a query or URL that Search Console would keep. Start the pattern with (?i) in the tester to see what Search Console shows.",
              "The (?-i) prefix. Google documents (?-i) at the start of a pattern for case-sensitive matching, but the tester reports such a pattern as an Invalid pattern. Test the pattern without the prefix, because the tester already matches case sensitively.",
              "Flags inside a pattern. RE2 accepts flags such as (?i) part way through a pattern. The tester reads only (?i) and (?s) at the very start, and reports flags elsewhere as an Invalid pattern. Other leading flags, such as U for ungreedy matching, are not applied, so the matched text can differ.",
              "Counted repetition above 1,000. RE2 rejects a count such as x{1001}, and the tester runs it.",
              "Unsupported escapes. RE2 rejects \\Z and other escapes it does not know. The browser reads \\Z as a plain letter Z, so the tester passes the pattern.",
              "Whitespace. RE2's \\s matches only the space, tab, newline, carriage return and form feed, while JavaScript's \\s also matches Unicode spaces such as the non-breaking space.",
              "POSIX classes such as [[:alpha:]], \\Q...\\E and \\p{...}. RE2 supports them, but the tester cannot run them, so it shows an info note and no results table.",
            ],
          },
          {
            h: "How do I exclude queries with a regex in Search Console?",
            p: [
              "To exclude queries in Google Search Console, write a plain pattern for the queries to remove and choose Doesn't match regex instead of Matches regex. A negative lookahead such as ^(?!brand) does the same job in other regex engines, but RE2 does not support lookaheads and Search Console rejects the pattern.",
              "For example, brand|brnad with the Doesn't match regex filter type removes brand shoes and keeps nike. The Regex Tester for Search Console shows the same result: brand shoes reads Match and Filtered out, and nike reads No match and Shown. The Search Console Regex Generator writes brand patterns with every spelling you list.",
            ],
          },
          {
            h: "What can the Regex Tester for Search Console not do?",
            p: ["The Regex Tester for Search Console tests a pattern on the lines you paste; it does not connect to Search Console. Its limits:"],
            list: [
              "No Search Console data. The tester does not read your queries or pages. Copy real rows from the Performance report, or use the Search Console Export Analyzer on an exported file.",
              "Syntax rules, not a full RE2 parser. The checks catch the five constructs RE2 most often rejects and the length limit. The cases in the section above can still pass the tester and fail in Search Console, or the other way round.",
              "First match only. The Matched text column shows the first match in each line, which is all a filter needs to decide whether a row is shown.",
              "One pattern at a time. To compare two patterns, run them one after the other on the same test strings.",
            ],
          },
        ],
        faq: [
          ["Why does Search Console reject my regex?", "Search Console rejects a regex that uses syntax RE2 does not support: most often a lookahead such as (?!brand), a lookbehind or a backreference such as \\1. Paste the pattern into the Regex Tester for Search Console to see which construct causes the problem. To exclude terms, use a plain pattern such as brand|brnad with the Doesn't match regex option."],
          ["Is Search Console regex case sensitive?", "No, not by default. Google's Search Console Help says default regex matching is not case-sensitive and that (?-i) at the start of the expression makes it case-sensitive, so (?-i)AAA matches https://example.com/AAA but not https://example.com/aaa. The Regex Tester for Search Console matches case sensitively unless the pattern starts with (?i), so add (?i) when you test a pattern with capital letters."],
          ["Does Search Console match the whole query or part of it?", "Part of it. Google's help page says default matching is a partial match: the pattern can match anywhere in the query or URL unless it starts with ^ or ends with $. The pattern seo matches free seo tools, and ^seo$ matches only the query seo."],
          ["How do I match several words in one Search Console filter?", "Separate the words with a vertical bar, as in crawl|index|sitemap. Put them in brackets when you add anchors or other parts, as in ^(how|what|why)\\b, because without brackets ^how|what|why anchors only the first word and matches what and why anywhere."],
          ["Can I test page URLs as well as queries?", "Yes. Paste full page URLs, one per line, as they appear in the Page dimension, such as https://example.com/blog/post/. A ^ anchors at the start of the full URL including https://, so ^/blog/ never matches; use ^https?://[^/]+/blog/ instead, and escape dots in domain names with a backslash."],
        ],
      },
      privacy: "Patterns and test strings are processed in your browser. Nothing is sent to our server.",
    },
    {
      slug: "search-console-regex-generator", name: "Search Console Regex Generator", kind: "C",
      lead: "Generate ready-to-paste RE2 regex filters for Google Search Console: question queries, brand and non-brand terms, long-tail queries and URL sections.",
      fields: [
        { id: "type", label: "What to filter", type: "select", half: true, value: "questions", options: [["questions", "Question queries"], ["brand", "Brand queries (and non-brand)"], ["long", "Long queries (word count)"], ["short", "Short queries (word count)"], ["contains", "Queries containing any of my words"], ["starts", "Queries starting with my words"], ["ends", "Queries ending with my words"], ["commercial", "Commercial intent (best, vs, review)"], ["transactional", "Transactional intent (buy, price)"], ["local", "Local intent (near me)"], ["paths", "Pages in URL folders"]] },
        { id: "words", label: "Words to match", hint: "queries need at least this many words (long), or at most (short)", type: "number", half: true, value: "5", min: 1, max: 30 },
        { id: "terms", label: "Your terms", hint: "brand names and misspellings, words, or folder names. One per line or comma separated", type: "textarea", rows: 4, value: "passive array\npassivearray\npasive array" },
      ],
      run: function (v) {
        var terms = PA.uniq(v.terms.split(/[\n,]+/).map(function (t) { return t.trim().toLowerCase(); }).filter(Boolean)), n = Math.round(PA.clamp(PA.num(v.words, 5), 1, 30));
        var alt = terms.map(reEsc).join("|"), need = function () { if (!terms.length) throw new Error("Add at least one term in the box, one per line."); };
        var pattern, use, what, examples, inverse = "";
        switch (v.type) {
          case "brand": need(); pattern = terms.map(function (t) { return reEsc(t).replace(/ /g, "\\s?"); }).join("|"); use = "Query, Custom (regex), Matches regex"; what = "Queries that contain any of your brand names. Spaces are optional, so \"brand name\" and \"brandname\" both match."; examples = [terms[0], terms[0] + " login", "best " + terms[0].replace(/ /g, "") + " alternative", "something unrelated"]; inverse = "For non-brand queries, paste the same pattern and choose Doesn't match regex."; break;
          case "long": pattern = "^(\\S+\\s+){" + Math.max(0, n - 1) + ",}\\S+$"; use = "Query, Custom (regex), Matches regex"; what = "Queries with " + n + " or more words."; examples = ["seo", "seo tools", "how to do keyword research for a new blog", "free tool to check redirect chains in bulk online"]; break;
          case "short": pattern = n <= 1 ? "^\\S+$" : "^\\S+(\\s+\\S+){0," + (n - 1) + "}$"; use = "Query, Custom (regex), Matches regex"; what = "Queries with " + n + " words or fewer."; examples = ["seo", "seo tools", "free seo tools online", "how to do keyword research for a new blog"]; break;
          case "contains": need(); pattern = alt; use = "Query, Custom (regex), Matches regex"; what = "Queries that contain any of your words, anywhere."; examples = [terms[0] + " guide", "best " + terms[0], "something unrelated"]; break;
          case "starts": need(); pattern = "^(" + alt + ")\\b"; use = "Query, Custom (regex), Matches regex"; what = "Queries that begin with one of your words."; examples = [terms[0] + " guide", "best " + terms[0], "something unrelated"]; break;
          case "ends": need(); pattern = "\\b(" + alt + ")$"; use = "Query, Custom (regex), Matches regex"; what = "Queries that end with one of your words."; examples = ["best " + terms[0], terms[0] + " guide", "something unrelated"]; break;
          case "commercial": pattern = "\\b(best|top|vs|versus|review|reviews|compare|comparison|alternative|alternatives|cheapest|affordable)\\b"; use = "Query, Custom (regex), Matches regex"; what = "Queries from people comparing options before they choose."; examples = ["best running shoes", "ahrefs vs semrush", "notion alternatives", "how to tie shoes"]; break;
          case "transactional": pattern = "\\b(buy|price|pricing|cost|cheap|deal|deals|discount|coupon|order|purchase|for sale|free trial|download)\\b"; use = "Query, Custom (regex), Matches regex"; what = "Queries from people ready to buy or sign up."; examples = ["buy standing desk", "seo tool pricing", "standing desk height", "figma free trial"]; break;
          case "local": pattern = "\\b(near me|nearby|near|closest|open now|in my area)\\b"; use = "Query, Custom (regex), Matches regex"; what = "Queries with local intent wording."; examples = ["plumber near me", "coffee shop open now", "how to fix a tap"]; break;
          case "paths": need(); pattern = "^https?://[^/]+/(" + terms.map(function (t) { return reEsc(t.replace(/^\/+|\/+$/g, "")); }).join("|") + ")(/|$)"; use = "Page, Custom (regex), Matches regex"; what = "Pages whose address starts with one of your folders."; examples = ["https://example.com/" + terms[0].replace(/^\/+|\/+$/g, "") + "/a-post/", "https://example.com/other/page/"]; break;
          default: pattern = "^(who|what|when|where|why|how|which|whose|can|could|do|does|did|is|are|was|were|will|should|would)\\b"; use = "Query, Custom (regex), Matches regex"; what = "Queries that start with a question word."; examples = ["how to check redirects", "what is a soft 404", "is https a ranking factor", "redirect checker"];
        }
        var r = re2Check(pattern);
        return [
          { title: "Regex to paste into Search Console", code: pattern },
          { title: "How to use it", text: [what + " In the Performance report, click the plus button to add a filter, choose " + use + ", and paste the pattern." + (inverse ? " " + inverse : ""), "Pattern length: " + pattern.length + " of the 4,096 characters Search Console allows."] },
          r.js ? { title: "Check against example text", table: { head: ["Example", "Result"], rows: examples.map(function (e) { return [e, r.js.test(e) ? { badge: "ok", text: "Match" } : { badge: "warn", text: "No match" }]; }) } } : null,
          { title: "More ready patterns", csv: "search-console-regex.csv", table: { head: ["Use", "Regex", "Filter on"], rows: [
            ["Question queries", "^(who|what|when|where|why|how|can|does|is|are)\\b", "Query"],
            ["Queries of 5 words or more", "^(\\S+\\s+){4,}\\S+$", "Query"],
            ["Single word queries", "^\\S+$", "Query"],
            ["Queries containing a year", "\\b20\\d\\d\\b", "Query"],
            ["Comparison queries", "\\b(vs|versus|or|compare|alternative)\\b", "Query"],
            ["Queries with digits", "\\d", "Query"],
            ["Blog section pages", "^https?://[^/]+/blog/", "Page"],
            ["Pages with query parameters", "\\?", "Page"],
            ["Pages two folders deep or more", "^https?://[^/]+/[^/]+/[^/]+/", "Page"],
            ["Addresses ending in .pdf", "\\.pdf$", "Page"],
          ] } },
          { note: "All patterns use RE2 syntax only. Search Console queries are lower case and matching is case sensitive, so the patterns are written in lower case. Word lists are starting points in English: edit them to fit your market." },
        ];
      },
      guideUpdated: "December 2026 against Google's Search Console Help page Performance report (Search results): Advanced filtering and comparison, and the RE2 syntax reference (checked December 23, 2026)",
      guide: {
        about: [
          "The Search Console Regex Generator is a free Passive Array tool, with no sign-up, that writes regular expressions for the Custom (regex) filter in the Google Search Console Performance report. A regular expression (regex) is a text pattern that matches many queries or page addresses at once, so one filter can show every question query, every non-brand query or every page in one section of a site. Google's Search Console Help says the filter uses RE2 syntax. RE2 is a regex engine from Google that leaves out lookaheads, lookbehinds and backreferences, so patterns copied from other regex tools are often rejected.",
          "The Search Console Regex Generator offers 11 segments: question queries, brand queries (and non-brand), long queries, short queries, queries containing, starting with or ending with your words, commercial intent, transactional intent, local intent, and pages in URL folders. For the segments that use your own terms, the generator lowercases each term, removes duplicates and escapes regex special characters, so node.js becomes node\\.js and c++ becomes c\\+\\+. Brand names get optional spaces: passive array becomes passive\\s?array, which also matches passivearray.",
          "Each result shows the pattern to paste, the filter settings to choose, the pattern's length against the 4,096 character limit for Search Console regex filters, a check of the pattern against example queries, and a table of 10 more ready patterns that can be downloaded as a CSV file. The pattern is built in the browser, and nothing is sent to a server.",
        ],
        how: [
          "Choose What to filter, for example Question queries or Brand queries (and non-brand).",
          "For the brand, containing, starting with, ending with and URL folder segments, enter your terms in Your terms, one per line or separated by commas. Add common misspellings of a brand name as separate terms.",
          "For Long queries or Short queries, set Words to match, from 1 to 30. Long keeps queries with at least that many words, and short keeps queries with at most that many.",
          "Copy the pattern under Regex to paste into Search Console, and check the example table to confirm that it matches what you expect.",
          "In the Search Console Performance report, add a Query filter (or a Page filter for URL folders), choose Custom (regex), keep Matches regex or choose Doesn't match regex, and paste the pattern.",
        ],
        sections: [
          {
            h: "Which patterns does the Search Console Regex Generator create?",
            p: ["The Search Console Regex Generator builds each pattern from a fixed rule. With the starting settings (5 words, and the terms passive array, passivearray and pasive array), the 11 segments give these patterns:"],
            list: [
              "Question queries: ^(who|what|when|where|why|how|which|whose|can|could|do|does|did|is|are|was|were|will|should|would)\\b, which keeps queries whose first word is one of 20 question words.",
              "Brand queries: passive\\s?array|passivearray|pasive\\s?array, which keeps queries that contain any spelling of the brand. The same pattern with Doesn't match regex shows non-brand queries.",
              "Long queries: ^(\\S+\\s+){4,}\\S+$, which keeps queries of 5 words or more.",
              "Short queries: ^\\S+(\\s+\\S+){0,4}$, which keeps queries of 5 words or fewer. With Words to match set to 1, the pattern is ^\\S+$, single word queries only.",
              "Queries containing your words: passive array|passivearray|pasive array, matched anywhere in the query.",
              "Queries starting with your words: ^(passive array|passivearray|pasive array)\\b. Queries ending with your words use \\b(...)$ in the same way.",
              "Commercial intent: 12 words such as best, top, vs, review, compare, alternative and cheapest, each wrapped in \\b word boundaries.",
              "Transactional intent: 14 words and phrases such as buy, price, pricing, cost, discount, coupon, for sale, free trial and download.",
              "Local intent: near me, nearby, near, closest, open now and in my area.",
              "Pages in URL folders: with the terms blog and tools, ^https?://[^/]+/(blog|tools)(/|$), which keeps page addresses whose first folder is /blog/ or /tools/. Slashes typed around a folder name are removed.",
            ],
          },
          {
            h: "How do I see non-brand queries in Search Console?",
            p: [
              "To see non-brand queries in Google Search Console, generate the brand pattern with every spelling of the brand name and apply it with the Doesn't match regex option. RE2 does not support negative lookaheads, so a pattern such as ^(?!brand) is rejected. Google added the negative match option to the Performance report filter on June 2, 2021, after many requests for it.",
              "The non-brand view is only as complete as the brand list. Look through the remaining queries for spellings the pattern missed, such as a brand name joined to a product name, add them as terms and generate the pattern again. The Search Console Regex Generator makes spaces inside brand names optional, so one term covers the spaced and joined forms.",
            ],
          },
          {
            h: "Is the Search Console regex filter case sensitive?",
            p: [
              "No. Google's Search Console Help page on advanced filtering, checked on December 23, 2026, says that default regex matching is not case-sensitive, and that (?-i) at the start of a pattern makes matching case-sensitive. The same page says the default matching is a partial match: a pattern can match anywhere in the query or address unless it uses ^ for the start or $ for the end.",
              "The Search Console Regex Generator writes every pattern in lower case, so its patterns work with either setting. The note under the generator's result still describes Search Console matching as case sensitive; the Google help page is the current reference.",
            ],
          },
          {
            h: "What are the limits of the Search Console Regex Generator?",
            p: ["The Search Console Regex Generator writes starting patterns, not a finished segmentation of your data. Its limits:"],
            list: [
              "English word lists. The question, commercial, transactional and local patterns use fixed English words. Edit the pattern for other languages and for your market.",
              "Intent is guessed from wording. The commercial pattern also matches queries such as top of the page, and the comparison pattern in the More ready patterns table includes the word or, so it keeps queries such as black or white.",
              "Word boundaries are ASCII only. RE2's \\b counts only ASCII letters, digits and the underscore as word characters, so a term that starts or ends with an accented letter, such as café, may not match with the starting with or ending with segments.",
              "Containing matches inside longer words. The term art in the containing segment also matches start and party. Use the starting with segment, or add \\b before and after the term in the finished pattern by hand; a backslash typed in Your terms is escaped as a literal backslash.",
              "Words are counted by spaces, so the long and short segments count a hyphenated term such as e-commerce as one word.",
              "The example check runs in the browser's JavaScript regex engine, which gives the same result as RE2 for these patterns. To test a pattern you have edited, use the Regex Tester for Search Console.",
            ],
          },
        ],
        faq: [
          ["Where is the regex filter in Search Console?", "The regex filter is in the Performance report of Google Search Console. Add a filter for Query or Page, choose Custom (regex), then keep Matches regex or choose Doesn't match regex and paste the pattern. Google's help page says that for several values you separate them with a vertical bar, as in crawl|index."],
          ["How do I find question queries in Search Console?", "Use the Question queries segment of the Search Console Regex Generator. It writes a pattern that keeps queries whose first word is one of 20 question words, such as how, what, why, can and does. A query that puts the question word later, such as seo tools how to use, is not kept; remove the ^ at the start to match question words anywhere, which also catches more queries that are not questions."],
          ["Can I combine two regex filters?", "A query filter and a page filter can be used together, and Search Console then shows only the rows that meet both. To match several alternatives on the same dimension, join them with a vertical bar in one pattern, as Google's help page does with New York|San Francisco."],
          ["Why does Search Console reject my regex?", "Search Console rejects a pattern that uses syntax RE2 does not support, most often a lookahead such as (?!brand), a lookbehind or a backreference such as \\1. The patterns from the Search Console Regex Generator use none of these. To check a pattern you wrote or edited, paste it into the Regex Tester for Search Console."],
          ["How long can a Search Console regex be?", "A Search Console regex filter can be up to 4,096 characters, a limit Google Search Advocate Daniel Waisberg has given. The Search Console Regex Generator shows each pattern's length against that limit. A brand list with hundreds of spellings is the most likely way to reach it."],
        ],
      },
      privacy: "Patterns are generated in your browser. Nothing is sent to our server.",
    },
    {
      slug: "crawl-budget-calculator", name: "Crawl Budget Calculator", kind: "C",
      lead: "Estimate how long search engines take to recrawl your whole site from your page count and daily crawl rate, and how much of the crawl is wasted.",
      fields: [
        { id: "pages", label: "Indexable pages on the site", type: "number", half: true, value: "50000", min: 1 },
        { id: "rate", label: "Crawl requests per day", hint: "average from Search Console, Settings, Crawl stats", type: "number", half: true, value: "4000", min: 1 },
        { id: "useful", label: "Share of requests that reach indexable pages", hint: "percent. The rest goes to files, redirects, errors and duplicates", type: "number", half: true, value: "60", min: 1, max: 100 },
        { id: "fresh", label: "Pages added or updated per day", type: "number", half: true, value: "200", min: 0 },
      ],
      run: function (v) {
        var pages = PA.num(v.pages), rate = PA.num(v.rate), useful = PA.clamp(PA.num(v.useful, 100), 1, 100) / 100, fresh = Math.max(0, PA.num(v.fresh));
        if (!(pages > 0) || !(rate > 0)) return { note: "Enter your page count and daily crawl requests to see the estimate." };
        var eff = rate * useful, days = pages / eff, ideal = pages / rate, wasted = rate - eff, spare = eff - fresh, backlogDays = spare > 0 ? pages / spare : Infinity;
        var show = function (d) { return !isFinite(d) ? "Never" : d < 1 ? "Under a day" : d < 60 ? fmt(d, 1) + " days" : d < 730 ? fmt(d / 30.4, 1) + " months" : fmt(d / 365, 1) + " years"; };
        var big = pages >= 1000000 || (pages >= 10000 && fresh >= pages * 0.05), checks = [];
        checks.push(big ? ["warn", "At this size or rate of change, crawl budget is worth managing. Google's own guidance names sites with over a million pages, or over ten thousand pages that change daily."] : ["pass", "A site of this size is unlikely to be limited by crawl budget. Google aims its crawl budget guidance at very large sites and sites whose content changes very quickly."]);
        checks.push(useful < 0.5 ? ["warn", "Only " + Math.round(useful * 100) + "% of requests reach indexable pages. About " + fmt(wasted) + " requests a day go elsewhere.", "Find what absorbs the rest in your logs: parameter URLs, redirects, 404s, faceted navigation or heavy script files."] : ["pass", Math.round(useful * 100) + "% of crawl requests reach indexable pages."]);
        checks.push(fresh > eff ? ["fail", "You publish or update " + fmt(fresh) + " pages a day but only about " + fmt(eff) + " useful requests arrive, so new content waits in a growing queue.", "Cut crawl waste, speed up server responses and keep the sitemap's lastmod dates accurate."] : fresh > eff * 0.5 ? ["warn", "New and updated pages take up " + PA.pct(fresh, eff, 0) + " of the useful crawl, leaving little for revisiting older pages."] : ["pass", "New and updated pages use " + PA.pct(fresh, eff, 0) + " of the useful crawl."]);
        checks.push(days > 90 ? ["warn", "A full pass takes about " + show(days) + ", so changes to older pages may take that long to be seen."] : ["info", "A full pass takes about " + show(days) + " if requests were spread evenly."]);
        return [
          { stats: [["Time to recrawl every page", show(days)], ["Useful requests per day", fmt(eff)], ["Wasted requests per day", fmt(wasted)], ["With no waste", show(ideal)], ["Share of site crawled per day", PA.pct(Math.min(eff, pages), pages)]] },
          { verdict: fresh > eff ? ["bad", "Falling behind", "Content changes faster than it is crawled."] : days > 90 && big ? ["warn", "Slow recrawl", "A full recrawl takes " + show(days) + "."] : ["ok", "Comfortable", "The crawl rate covers the site in " + show(days) + "."] },
          { title: "Daily crawl requests", bars: [["Reach indexable pages", Math.round(eff), fmt(eff)], ["Go elsewhere (waste)", Math.round(wasted), fmt(wasted)], ["Needed for new and updated pages", Math.round(fresh), fmt(fresh)]] },
          { title: "What the numbers suggest", checks: checks },
          { title: "After new content is served", text: spare > 0 ? "Once new and updated pages are fetched, about " + fmt(spare) + " useful requests a day remain for revisiting existing pages. At that rate the rest of the site is revisited roughly every " + show(backlogDays) + "." : "No requests remain for revisiting existing pages after new and updated content is fetched." },
          { note: "This is a simple average. Real crawlers do not visit pages evenly: popular and frequently updated pages are fetched far more often than deep, static ones. Treat the result as an order of magnitude, not a schedule." },
        ];
      },
      guideUpdated: "December 2026 against Google Search Central's Large site owner's guide to managing your crawl budget and the Search Console Help page on the Crawl Stats report (both checked December 22, 2026)",
      guide: {
        about: [
          "The Crawl Budget Calculator is a free Passive Array tool, with no sign-up, that estimates how long a search engine takes to recrawl every indexable page of a site, from four numbers: indexable pages, crawl requests per day, the share of requests that reach indexable pages, and pages added or updated per day. Crawl budget is what Google defines as the set of URLs that Google can and wants to crawl on a site, set by two things: the crawl capacity limit and crawl demand.",
          "The Crawl Budget Calculator uses simple averages. Useful requests per day are crawl requests per day x the useful share, and wasted requests are the rest. Time to recrawl every page is indexable pages / useful requests per day, and With no waste is indexable pages / all crawl requests per day. After new and updated pages are fetched, the useful requests left over (useful requests minus pages changed per day) set how often the rest of the site is revisited.",
          "Results under 1 day show as Under a day, results up to 60 days in days, up to 730 days in months of 30.4 days, and longer results in years. The calculation runs in your browser and sends nothing to a server.",
        ],
        how: [
          "Open Google Search Console, click Settings, then Crawl stats, and note the average crawl requests per day. Server logs give the same figure for any crawler.",
          "Enter the number of indexable pages: pages that return 200, are not noindexed and are the canonical version. The Page indexing report in Search Console or your XML sitemap gives a starting figure.",
          "Estimate the share of requests that reach indexable pages. The Crawl stats report splits requests by response and by file type, so take redirects, errors, scripts, images and duplicate URLs out of the total.",
          "Enter the pages added or updated per day, then read the verdict and the four checks under the figures.",
        ],
        sections: [
          {
            h: "Example: a 50,000 page site with 4,000 crawl requests a day",
            p: ["The Crawl Budget Calculator's default example is a site with 50,000 indexable pages, 4,000 crawl requests per day, 60% of requests reaching indexable pages and 200 pages added or updated per day. The defaults are example inputs, not typical figures. The calculator's result:"],
            list: ["Useful requests per day: 4,000 x 60% = 2,400. Wasted requests per day: 1,600.", "Time to recrawl every page: 50,000 / 2,400 = 20.8 days. With no waste: 50,000 / 4,000 = 12.5 days.", "Share of site crawled per day: 2,400 / 50,000 = 4.8%.", "New and updated pages use 200 / 2,400 = 8% of the useful crawl, which leaves about 2,200 useful requests a day for existing pages, so the rest of the site is revisited roughly every 22.7 days.", "Verdict: Comfortable. The crawl rate covers the site in 20.8 days."],
          },
          {
            h: "How does the Crawl Budget Calculator decide whether crawl budget is a problem?",
            p: ["The Crawl Budget Calculator gives one of three verdicts and four checks, with thresholds fixed in its code. Google's crawl budget guide (checked December 22, 2026) is written for sites with over 1 million unique pages whose content changes about once a week, sites with over 10,000 unique pages whose content changes daily, and sites with many URLs that Search Console reports as Discovered, currently not indexed. The calculator's size check approximates the first two groups. The thresholds:"],
            list: ["Size: 1,000,000 pages or more, or 10,000 pages or more with at least 5% of pages changing per day, gets a warning that crawl budget is worth managing. Smaller sites pass.", "Waste: under 50% of requests reaching indexable pages gets a warning; 50% or more passes.", "Freshness: more pages changed per day than useful requests per day fails, because new content waits in a growing queue. New and updated pages taking over half of the useful crawl gets a warning.", "Full pass: a full recrawl that takes more than 90 days gets a warning, because changes to older pages may take that long to be seen.", "Verdict: Falling behind when content changes faster than useful requests arrive, Slow recrawl when a full pass takes over 90 days on a site that triggers the size warning, and Comfortable otherwise."],
          },
          {
            h: "What wastes crawl budget, and how do you get more of it?",
            p: ["Crawl budget is wasted on URLs that are not worth indexing. Google's crawl budget guide names duplicate content, unimportant URLs such as infinite scroll pages and sorted versions of the same page, noindexed pages (which Google still requests), removed pages that do not return 404 or 410, soft 404 pages, long redirect chains, outdated sitemaps and slow pages.", "No setting raises your crawl rate directly. According to the same guide, Google raises the crawl capacity limit when a site responds quickly and without server errors, and crawl demand depends on the site's size, how often it is updated, page quality and relevance. Removing waste makes the existing budget go further: in the default example, it cuts a full pass from 20.8 days to 12.5 days with no extra crawling."],
          },
          {
            h: "What are the limits of the Crawl Budget Calculator?",
            p: ["The Crawl Budget Calculator gives an order of magnitude, not a crawl schedule. Its limits:"],
            list: ["Uneven crawling. Real crawlers fetch popular and frequently updated pages far more often than deep, static ones, so some pages wait much longer than the average.", "Mixed requests. The Crawl stats report counts every request, successful or not, including images, CSS and JavaScript and repeat requests for the same URL, which is why the useful share matters.", "One crawler at a time. Search Console reports Google's crawling only. Bingbot and AI crawlers have their own rates, which show in your server logs; the Server Log File Analyzer on Passive Array counts hits by bot and status code from an uploaded access log.", "Small sites. The Crawl Stats report's help page says a site with fewer than a thousand pages should not need that report."],
          },
        ],
        faq: [
          ["Do small sites need to worry about crawl budget?", "Generally no. Google's crawl budget guide is written for sites with over 1 million pages, or over 10,000 pages whose content changes daily, and the Crawl Stats report's help page says a site with fewer than a thousand pages should not need that report. If new pages are indexed within days, crawling is not the constraint."],
          ["Where do I find my crawl requests per day?", "In Google Search Console, open Settings, then Crawl stats. The Total crawl requests chart counts every request Google made to the site in the period, successful or not. Divide the total by the number of days in the period to get the daily average to enter in the Crawl Budget Calculator."],
          ["What wastes crawl budget?", "Duplicate URLs, parameter and sorted versions of the same page, noindexed pages, removed pages that do not return 404 or 410, soft 404 pages, long redirect chains, outdated sitemaps and slow server responses, according to Google's crawl budget guide."],
          ["How can I increase my crawl rate?", "You cannot set Google's crawl rate directly. Google raises the crawl capacity limit for a site that responds quickly and reliably, and you can add server resources if the server is the bottleneck. Removing crawl waste makes the existing budget cover more of your indexable pages."],
          ["Does noindex save crawl budget?", "No. Google's crawl budget guide says Google still requests noindexed pages before dropping them, so noindex does not stop the crawl. To keep crawlers off unimportant URLs, such as sorted or filtered versions of a page, block them in robots.txt instead."],
        ],
      },
      privacy: "The calculation runs in your browser. Nothing is sent to our server.",
    },
    {
      slug: "url-parser", name: "URL Parser", kind: "C",
      lead: "Split any URL into its parts: protocol, subdomain, domain, port, path, file name, query parameters and fragment.",
      fields: [{ id: "url", label: "URL", type: "text", value: "https://shop.example.co.uk:8443/Products/Blue%20Widgets/index.html?utm_source=newsletter&color=blue&size=10&color=navy#reviews", placeholder: "Paste a URL" }],
      run: function (v) {
        var raw = v.url.trim();
        if (!raw) return { note: "Paste a URL to split it into its parts." };
        var u = PA.url(raw);
        if (!u) return { verdict: ["bad", "Not a URL", "That text cannot be read as an http or https address. Check for spaces or a missing domain."] };
        var dec = function (s) { try { return decodeURIComponent(s.replace(/\+/g, " ")); } catch (e) { return s; } };
        var host = u.hostname, root = PA.rootDomain(host), sub = host.length > root.length ? host.slice(0, host.length - root.length - 1) : "", labels = root.split("."), tld = labels.slice(1).join(".");
        var segs = u.pathname.split("/").filter(Boolean), last = segs[segs.length - 1] || "", file = /\.[a-z0-9]{1,6}$/i.test(last) ? last : "", ext = file ? file.split(".").pop().toLowerCase() : "";
        var params = [];
        u.search.replace(/^\?/, "").split("&").filter(Boolean).forEach(function (p) { var i = p.indexOf("="), k = i < 0 ? p : p.slice(0, i), val = i < 0 ? "" : p.slice(i + 1); params.push({ k: dec(k), v: dec(val), track: TRACKING.test(dec(k)) }); });
        var rows = [["Protocol", u.protocol.replace(":", "")], ["Host", host], ["Subdomain", sub || "(none)"], ["Registrable domain", root], ["Top-level domain", tld || "(none)"], ["Port", u.port || (u.protocol === "https:" ? "443 (default)" : "80 (default)")], ["Origin", u.origin], ["Path", u.pathname], ["Path, decoded", dec(u.pathname)], ["Folders", segs.length - (file ? 1 : 0)], ["File name", file || "(none)"], ["Extension", ext || "(none)"], ["Query string", u.search || "(none)"], ["Fragment", u.hash || "(none)"]];
        if (u.username) rows.push(["User name", u.username]);
        var clean = u.origin + u.pathname, kept = params.filter(function (p) { return !p.track; }), dupKeys = PA.count(params.map(function (p) { return p.k; })).filter(function (c) { return c[1] > 1; });
        var checks = [];
        checks.push(u.protocol === "https:" ? ["pass", "Uses https."] : ["warn", "Uses http, which browsers mark as not secure."]);
        checks.push(/[A-Z]/.test(u.pathname) ? ["warn", "The path contains capital letters. Paths are case sensitive on most servers, so /Page and /page can be two different URLs.", "Use lower case paths and redirect other casings."] : ["pass", "The path is lower case."]);
        if (/_/.test(u.pathname)) checks.push(["info", "The path uses underscores. Google recommends hyphens to separate words in URLs."]);
        if (/%20|\+| /.test(u.pathname)) checks.push(["warn", "The path contains encoded spaces.", "Replace spaces with hyphens in page addresses."]);
        if (params.some(function (p) { return p.track; })) checks.push(["info", plural(params.filter(function (p) { return p.track; }).length, "tracking parameter") + " found. They do not change the page, so the canonical tag should point to the address without them."]);
        if (dupKeys.length) checks.push(["info", "The parameter " + dupKeys.map(function (c) { return c[0]; }).join(", ") + " appears more than once. Servers differ on which value they use."]);
        if (u.hash) checks.push(["info", "The fragment (" + u.hash + ") is not sent to the server and is ignored by search engines when indexing."]);
        if (u.port) checks.push(["info", "A non-standard port (" + u.port + ") is part of the address."]);
        checks.push(raw.length > 2000 ? ["warn", "The URL is " + fmt(raw.length) + " characters. Some browsers and servers have trouble past about 2,000."] : raw.length > 115 ? ["info", "The URL is " + raw.length + " characters. Shorter addresses are easier to read and share."] : ["pass", "Length: " + raw.length + " characters."]);
        if (/xn--/.test(host)) checks.push(["info", "The host is an internationalised domain shown in its encoded (punycode) form."]);
        return [
          { stats: [["Domain", root], ["Path depth", segs.length], ["Parameters", params.length], ["Length", raw.length + " chars"]] },
          { title: "Parts", csv: "url-parts.csv", table: { head: ["Part", "Value"], rows: rows } },
          params.length ? { title: "Query parameters", csv: "url-parameters.csv", table: { head: ["Name", "Value", "Type"], rows: params.map(function (p) { return [p.k, p.v, p.track ? { badge: "warn", text: "Tracking" } : { badge: "ok", text: "Content" }]; }) } } : null,
          { title: "Without tracking parameters and fragment", code: clean + (kept.length ? "?" + kept.map(function (p) { return encodeURIComponent(p.k) + (p.v !== "" ? "=" + encodeURIComponent(p.v) : ""); }).join("&") : "") },
          { title: "Checks", checks: checks },
        ];
      },
      guideUpdated: "December 2026 against the WHATWG URL Standard, RFC 3986 (URI Generic Syntax) and Google Search Central's URL structure guide",
      guide: {
        about: [
          "The URL Parser is a free Passive Array tool, with no sign-up, that splits one URL into its parts: protocol, host, subdomain, registrable domain, port, path, file name, query parameters and fragment. It reads the address with the URL API built into your browser, which implements the WHATWG URL Standard, the same parsing rules browsers use for links, so the parts match what a browser would request. Nothing is sent to a server.",
          "Before the parts are shown, the URL API normalises the address. It lower-cases the host, writes internationalised domain names in punycode (xn--), removes a default port such as :443 on https, resolves dot segments such as /a/../b, and percent-encodes spaces in the path. An address typed without a scheme gets https:// in front. The URL Parser accepts only http and https addresses whose host name contains a dot, and anything else gets the verdict Not a URL.",
          "The query string is split by the URL Parser itself rather than by the URL API. Each parameter is separated at the & signs and split into name and value at the first = sign, and both are decoded with decodeURIComponent, with + read as a space as in form data. A value with a broken percent sequence is shown as typed. Each parameter is labelled Tracking or Content, using the same list of campaign tags and click identifiers as the URL List Cleaner.",
        ],
        how: [
          "Paste one URL into the box, with or without https://. The box starts with a sample address, and the result updates as you type.",
          "Read the four figures at the top: Domain, Path depth, Parameters and Length.",
          "Check the Parts table and, if the address has a query string, the Query parameters table. Both download as CSV files, url-parts.csv and url-parameters.csv.",
          "Copy the version of the address without tracking parameters and fragment if you need a clean link or a canonical URL.",
          "Work through the Checks list for anything that can cause duplicate URLs or broken links.",
        ],
        sections: [
          {
            h: "What does each part of a URL mean in the URL Parser?",
            p: ["The URL Parser's Parts table lists every part of the address in the order it appears:"],
            list: [
              "Protocol: the scheme, http or https.",
              "Host: the full host name, lower-cased and in punycode if it is internationalised.",
              "Subdomain: everything in the host before the registrable domain, such as shop or www, or (none).",
              "Registrable domain: the part a person or company registers, such as example.co.uk.",
              "Top-level domain: the registrable domain without its first label, such as com or co.uk.",
              "Port: the port written in the address, or 443 (default) for https and 80 (default) for http.",
              "Origin: the scheme, host and any port together, such as https://shop.example.co.uk:8443.",
              "Path and Path, decoded: the path as it is sent to the server, then the same path with percent sequences decoded.",
              "Folders: the number of path segments, not counting a file name.",
              "File name and Extension: the last path segment when it ends in a dot and 1 to 6 letters or digits, such as index.html, and its extension.",
              "Query string and Fragment: everything from the ? and everything from the #, or (none).",
              "User name: shown only when the address contains one. A password is never shown.",
            ],
          },
          {
            h: "What do the URL Parser's checks flag?",
            p: ["The URL Parser's Checks list flags the parts of an address that tend to create duplicate URLs, broken links or untidy search results:"],
            list: [
              "Protocol: https passes, and http gets a warning because browsers mark it as not secure.",
              "Capital letters in the path: a warning, because Google's URL structure guide says Google Search's URL handling is case sensitive, so /APPLE and /apple are distinct URLs.",
              "Underscores in the path: a note, because Google recommends hyphens instead of underscores to separate words in URLs.",
              "Encoded spaces: a warning when the path contains %20 or a plus sign. In a path, RFC 3986 treats + as a literal plus, not a space, so treat this warning as a prompt to check rather than proof of a space. Path, decoded also shows a + in the path as a space.",
              "Tracking parameters: a note with the count, since they do not change the page.",
              "Repeated parameters: a note naming any parameter that appears more than once, because servers differ on which value they use.",
              "Fragment: a note, because the fragment is not sent to the server and Google's URL structure guide says Google Search generally does not support URL fragments.",
              "Port: a note when the address names a port other than the default.",
              "Length: a pass up to 115 characters, a note above 115 and a warning above 2,000. The thresholds are the tool's own. RFC 9110 recommends that software supports URIs of at least 8,000 octets, while the sitemaps.org protocol requires sitemap URLs to be under 2,048 characters.",
              "Punycode: a note when the host is an internationalised domain shown in its xn-- form.",
            ],
          },
          {
            h: "What is the URL without tracking parameters and fragment?",
            p: [
              "The URL without tracking parameters and fragment is the URL Parser's suggestion for a clean link: the origin and path, followed by every parameter labelled Content in its original order, with the fragment, the tracking parameters and any user name removed. Kept names and values are encoded again with encodeURIComponent, so a space is written as %20 even if the original used +.",
              "Google's guide to consolidating duplicate URLs says a rel=canonical link is a strong signal that the named URL should become canonical, so a page reached through tracking links should name the clean address in its canonical tag. Check that the clean address loads before you use it, because some sites need a parameter the list treats as tracking.",
            ],
          },
          {
            h: "Example: how does the URL Parser split its sample address?",
            p: [
              "The URL Parser's sample address is https://shop.example.co.uk:8443/Products/Blue%20Widgets/index.html?utm_source=newsletter&color=blue&size=10&color=navy#reviews, which is 126 characters long. The URL Parser reports the host shop.example.co.uk, the subdomain shop, the registrable domain example.co.uk, the top-level domain co.uk, port 8443, the path /Products/Blue%20Widgets/index.html (decoded: /Products/Blue Widgets/index.html), 2 folders, the file name index.html and the fragment #reviews.",
              "The Query parameters table lists 4 parameters: utm_source=newsletter, labelled Tracking, and color=blue, size=10 and color=navy, labelled Content. The clean version is https://shop.example.co.uk:8443/Products/Blue%20Widgets/index.html?color=blue&size=10&color=navy. The Checks list passes https and warns about the capital letters and the encoded space in the path, then notes the tracking parameter, the repeated color parameter, the fragment, the non-standard port and the length of 126 characters.",
            ],
          },
          {
            h: "What can the URL Parser not do?",
            p: ["The URL Parser reads one address as text and never requests it. Its limits:"],
            list: [
              "One URL per run: to tidy and de-duplicate a list, use the URL List Cleaner.",
              "No live check: it does not show whether the address loads or redirects. The HTTP Status Code Checker and the Redirect Chain Checker do that.",
              "A rough registrable domain: the WHATWG URL Standard works out the registrable domain with the Public Suffix List, but the URL Parser uses a short rule, the last two labels or the last three when the second to last label is co, com, org, net, gov, ac, edu, or, ne or go and the last label has two letters. A host under a suffix such as github.io is split as github.io, and an IP address is split like a domain name.",
              "Only http and https: other schemes, and hosts without a dot such as localhost or an IPv6 address in brackets, get the verdict Not a URL.",
              "Ampersands only: parameters separated by semicolons are shown as one parameter.",
            ],
          },
        ],
        faq: [
          ["What is the difference between a query string and a fragment?", "The query string, after the question mark, is sent to the server and can change the page. The fragment, after the hash, stays in the browser and usually scrolls to a section of the page. Google's URL structure guide says Google Search generally does not support URL fragments, so content should never depend on one."],
          ["Are URLs case sensitive?", "Partly. RFC 3986 says the scheme and host are case-insensitive and the other parts of a URL are case-sensitive unless a scheme defines otherwise. Google Search treats /About and /about as two URLs, so one can load a page while the other returns a 404. The URL Parser warns about capital letters in the path for that reason."],
          ["Do tracking parameters hurt SEO?", "Tracking parameters create extra addresses for the same page, which search engines then have to consolidate. Google's guide to duplicate URLs names rel=canonical as a strong signal for the preferred address, so give every page a canonical tag that points to its clean URL. The URL Parser shows that clean version just above the Checks list."],
          ["Does the URL Parser follow the WHATWG URL Standard or RFC 3986?", "The URL Parser uses the browser's URL API, so it follows the WHATWG URL Standard. That standard sets out to align RFC 3986 and RFC 3987 with what browsers actually do and to make them obsolete. The two differ mainly on unusual input, such as backslashes, stray spaces and non-ASCII host names, which the WHATWG URL Standard handles the way browsers do."],
          ["What is a registrable domain?", "A registrable domain is the public suffix of a host plus the one label before it, for example example.co.uk for shop.example.co.uk, where co.uk is the public suffix. The WHATWG URL Standard works it out with the Public Suffix List. The URL Parser uses a shorter rule that handles common suffixes such as co.uk and com.au."],
        ],
      },
      privacy: "The URL is parsed in your browser. Nothing is sent to our server.",
    },
    {
      slug: "url-encoder-decoder", name: "URL Encoder and Decoder", kind: "C",
      lead: "Percent-encode text for safe use in a URL, or decode an encoded URL back to readable text. Works on many lines at once.",
      fields: [
        { id: "mode", label: "Action", type: "select", half: true, value: "decode", options: [["decode", "Decode"], ["component", "Encode a value (all reserved characters)"], ["uri", "Encode a full URL (keep : / ? & =)"]] },
        { id: "plus", label: "Treat + as a space when decoding", type: "checkbox", value: false },
        { id: "text", label: "Text or URLs", hint: "each line is converted separately", type: "textarea", rows: 6, value: "https://example.com/search?q=caf%C3%A9%20near%20me&lang=en%2Cfr\nhttps://example.com/blog/%E6%97%A5%E6%9C%AC%E8%AA%9E/" },
      ],
      run: function (v) {
        if (!v.text.trim()) return { note: "Paste text or a URL to convert it." };
        var lines = v.text.split(/\r?\n/), failed = 0, changed = 0;
        var out = lines.map(function (l) {
          if (!l) return l;
          var r;
          try { r = v.mode === "decode" ? decodeURIComponent(v.plus ? l.replace(/\+/g, " ") : l) : v.mode === "uri" ? encodeURI(l) : encodeURIComponent(l); }
          catch (e) { failed++; r = v.mode === "decode" ? l.replace(/(?:%[0-9a-f]{2})+/gi, function (m) { try { return decodeURIComponent(m); } catch (e2) { return m; } }) : l; }
          if (r !== l) changed++;
          return r;
        });
        var result = out.join("\n"), seq = (v.mode === "decode" ? v.text : result).match(/%[0-9a-f]{2}/gi) || [];
        var double = v.mode === "decode" && /%25[0-9a-f]{2}/i.test(v.text), still = v.mode === "decode" && /%[0-9a-f]{2}/i.test(result);
        var checks = [];
        if (failed) checks.push(["warn", plural(failed, "line") + (v.mode === "decode" ? " contained a broken percent sequence. The valid parts were decoded and the rest left as it was." : " could not be encoded because of an unpaired character.")]);
        if (double || still) checks.push(["info", "The result still contains percent sequences, so the input was encoded twice. Decode the result again to get the original text.", "Double encoding, such as %2520 for a space, is a common cause of broken links."]);
        if (v.mode === "uri") checks.push(["info", "Full URL mode leaves the characters that give a URL its structure (: / ? # & =) untouched. To encode a value that goes inside a parameter, use Encode a value."]);
        if (v.mode === "component") checks.push(["info", "Every reserved character is encoded, including / ? & and =. Use this for a single parameter value or path segment, not for a whole URL."]);
        if (!changed && !failed) checks.push(["info", v.mode === "decode" ? "Nothing to decode: the text has no percent-encoded characters." : "Nothing needed encoding."]);
        return [
          { title: v.mode === "decode" ? "Decoded" : "Encoded", code: result, download: "urls.txt" },
          { stats: [["Lines", lines.filter(Boolean).length], ["Lines changed", changed], ["Characters in", fmt(v.text.length)], ["Characters out", fmt(result.length)], ["Percent sequences", seq.length]] },
          checks.length ? { title: "Notes", checks: checks } : null,
        ];
      },
      guideUpdated: "December 2026 against RFC 3986 (URI Generic Syntax), the WHATWG URL Standard and MDN's reference for encodeURIComponent, encodeURI and decodeURIComponent",
      guide: {
        about: [
          "The URL Encoder and Decoder is a free Passive Array tool, with no sign-up, that converts text to and from percent-encoding, the escaping scheme defined in RFC 3986 (URI Generic Syntax). Percent-encoding writes each byte of a character's UTF-8 form as a percent sign followed by two hexadecimal digits, so a space becomes %20 and é becomes %C3%A9. The tool converts every line of the box separately, with the JavaScript functions built into your browser, so nothing is sent to a server.",
          "The Action menu chooses the JavaScript function. Decode uses decodeURIComponent, which decodes every percent sequence, including encoded slashes, question marks and ampersands (%2F, %3F and %26). Encode a value (all reserved characters) uses encodeURIComponent, which escapes everything except the letters A to Z and a to z, the digits 0 to 9 and the marks - _ . ! ~ * ' ( ). Encode a full URL (keep : / ? & =) uses encodeURI, which also leaves ; / ? : @ & = + $ , and # as they are, so the address keeps its structure. Both encoders write the hexadecimal digits in upper case, which RFC 3986 says URI producers should use.",
          "Plus signs are left alone unless you tick Treat + as a space when decoding. Tick it for text from a submitted form or a query string in application/x-www-form-urlencoded format, where the WHATWG URL Standard writes a space as +. The encoders never write + for a space: they always write %20, which is valid anywhere in a URL.",
        ],
        how: [
          "Choose the Action: Decode, Encode a value (all reserved characters) or Encode a full URL (keep : / ? & =).",
          "If you are decoding form data or a query string where + stands for a space, tick Treat + as a space when decoding.",
          "Paste the text or URLs into the box, one item per line. The box starts with two sample URLs, and the result updates as you type.",
          "Copy the Decoded or Encoded result, or download it as urls.txt, then read the figures and the Notes under it.",
        ],
        sections: [
          {
            h: "What do the URL Encoder and Decoder's results and notes mean?",
            p: [
              "The URL Encoder and Decoder shows the converted text first, then five figures. Lines counts the lines that are not blank, Lines changed counts the lines the conversion altered, Characters in and Characters out compare the length before and after, and Percent sequences counts the %XX sequences in the input when decoding, or in the output when encoding. Blank lines stay in place, so the result lines up with the input row by row.",
              "The Notes list explains anything unusual:",
            ],
            list: [
              "Broken percent sequence (Decode): decodeURIComponent stops with a URIError when a % is not followed by two hexadecimal digits, or when the bytes do not form valid UTF-8, such as %E9 written by an old Latin-1 page. The tool then decodes each run of valid sequences on its own and leaves the rest as typed. A run that touches the broken byte stays encoded too, so caf%C3%A9%E9 comes back unchanged.",
              "Unpaired character (Encode): a lone half of a UTF-16 surrogate pair, usually from a damaged emoji, makes encodeURIComponent and encodeURI throw a URIError, so that line is left unchanged.",
              "Still contains percent sequences: shown when the input holds %25 followed by two hexadecimal digits, or when the decoded result still has %XX sequences. The usual cause is double encoding, so decode the result again. The same note follows a broken sequence that was left as typed, so read the warning above it first.",
              "Full URL mode and Encode a value: each mode adds a reminder of which characters it leaves untouched or escapes.",
              "Nothing to decode or Nothing needed encoding: the text had no percent sequences, or only characters that need no escaping.",
            ],
          },
          {
            h: "Should you encode a value or a full URL?",
            p: [
              "Encode a value when the text goes inside one part of a URL, such as a query parameter value or a single path segment, and encode a full URL only when the address already has its structure and just needs unsafe characters escaped. Encoding the value a b&c=d/é gives a%20b%26c%3Dd%2F%C3%A9, so the ampersand, equals sign and slash can no longer be mistaken for separators. Encoding https://example.com/a b?q=café as a full URL gives https://example.com/a%20b?q=caf%C3%A9, with the colon, slashes and question mark kept.",
              "Full URL mode still escapes the percent sign itself. Run it on an address that is already encoded and every %20 turns into %2520, which is double encoding. RFC 3986 says implementations must not percent-encode or decode the same string more than once, so encode raw text only, and decode before you encode again.",
            ],
          },
          {
            h: "How does the URL Encoder and Decoder handle + and %20 for spaces?",
            p: [
              "The URL Encoder and Decoder writes a space as %20 and reads + as a plain plus sign unless you tick Treat + as a space when decoding. The two conventions come from different rules. In RFC 3986, + is a reserved character with no fixed meaning, and in a path such as /c++/ it is a literal plus. In application/x-www-form-urlencoded data, the format HTML forms use for query strings, the WHATWG URL Standard writes a space as + and percent-encodes every character except ASCII letters and digits and the four marks * - . and _.",
              "The encoders follow encodeURIComponent and encodeURI, not the form format, so they never write + and they leave ! ' ( ) and ~ unescaped. To build form-encoded text, MDN suggests encoding with encodeURIComponent and then replacing each %20 with +.",
            ],
          },
          {
            h: "Does the URL Encoder and Decoder follow RFC 3986 exactly?",
            p: [
              "Nearly. encodeURIComponent leaves the characters ! ' ( ) and * unescaped, while RFC 3986 lists them among its reserved sub-delimiters, and MDN's reference notes the same gap. Browsers and servers accept these five characters in URLs, so the difference matters only when a system expects strict RFC 3986 output, for example when a request signature is computed over the encoded text. The tilde (~) is unreserved in RFC 3986, so leaving it unescaped is correct.",
              "In the other direction, RFC 3986 treats upper and lower case hexadecimal digits in a percent sequence as equivalent, so %c3%a9 and %C3%A9 both decode to é.",
            ],
          },
          {
            h: "What can the URL Encoder and Decoder not do?",
            p: ["The URL Encoder and Decoder converts text one level at a time, with UTF-8 as the only character set. Its limits:"],
            list: [
              "Other character sets: bytes from Latin-1 or Windows-1252 pages, such as %E9 for é, are not valid UTF-8 and are left encoded.",
              "Domain names: encodeURI percent-encodes non-ASCII letters in a host name, but browsers write internationalised domain names in punycode instead, for example xn--caf-dma.com for café.com. The URL Parser shows the punycode form of a host.",
              "Form encoding: the encoders always write %20 for a space, never +.",
              "Line breaks inside a value: each line is converted on its own, so a value that spans several lines is split.",
              "HTML entities: an ampersand written as &amp; in a sitemap or an HTML attribute is entity escaping, which the sitemaps.org protocol requires for five characters. It is not percent-encoding, and this tool does not convert entities.",
              "Checking links: the tool only rewrites text. To see whether an encoded address loads, use the HTTP Status Code Checker.",
            ],
          },
        ],
        faq: [
          ["What is the difference between %20 and + for a space?", "%20 means a space anywhere in a URL. A + means a space only in form-encoded data, such as a query string submitted by an HTML form, and in a path it is a literal plus sign. The URL Encoder and Decoder always encodes a space as %20 and decodes + as a space only when you tick Treat + as a space when decoding."],
          ["Why do I see %25 in my URL?", "%25 is an encoded percent sign. It appears when an address that is already encoded is encoded a second time, so %20 becomes %2520. Decode the address twice to recover the original, and fix the code or plugin that encodes it twice, since RFC 3986 says a string must not be encoded more than once."],
          ["Should URLs with non-English characters be encoded?", "Yes, in the path and the query. Google's URL structure guide says characters in the non-ASCII range should be percent encoded, and browsers encode them automatically when they send a request. Use the encoded form in sitemaps, redirects and anywhere a system expects plain ASCII. Domain names are the exception: they use punycode, such as xn--caf-dma.com, not percent-encoding."],
          ["What is the difference between encodeURI and encodeURIComponent?", "encodeURIComponent escapes every reserved character, including / ? & = and #, so it suits a single value placed inside a URL. encodeURI leaves ; / ? : @ & = + $ , and # untouched, so it suits a whole address. Neither escapes A to Z, a to z, 0 to 9 or - _ . ! ~ * ' ( ). In the URL Encoder and Decoder they are the Encode a value and Encode a full URL actions."],
          ["Why does decoding fail with a malformed URI sequence error?", "decodeURIComponent throws that URIError when a % is not followed by two hexadecimal digits, or when the decoded bytes are not valid UTF-8. Common causes are a literal percent sign such as 100%, an address cut off in the middle of a sequence, and text encoded in Latin-1. The URL Encoder and Decoder catches the error, decodes the valid runs and leaves the rest as typed."],
        ],
      },
      privacy: "Text is converted in your browser. Nothing is sent to our server.",
    },
    {
      slug: "url-list-cleaner", name: "URL List Cleaner", kind: "C",
      lead: "Clean a list of URLs in one pass: strip tracking parameters and fragments, switch to https, set www and trailing slashes, remove duplicates and sort.",
      fields: [
        { id: "urls", label: "URLs", hint: "one per line", type: "textarea", rows: 8, value: "https://Example.com/Blog/Post-One/?utm_source=x&utm_medium=email\nhttp://example.com/blog/post-one\nhttps://example.com/blog/post-two/#comments\nhttps://www.example.com/shop/?color=blue&fbclid=abc123\nhttps://example.com/blog/post-two/\nexample.com/about\nnot a url" },
        { id: "params", label: "Query parameters", type: "select", half: true, value: "tracking", options: [["keep", "Keep all"], ["tracking", "Remove tracking parameters"], ["all", "Remove all parameters"]] },
        { id: "slash", label: "Trailing slash", type: "select", half: true, value: "keep", options: [["keep", "Leave as is"], ["add", "Add"], ["remove", "Remove"]] },
        { id: "www", label: "www", type: "select", half: true, value: "keep", options: [["keep", "Leave as is"], ["remove", "Remove www"], ["add", "Add www"]] },
        { id: "sort", label: "Order", type: "select", half: true, value: "keep", options: [["keep", "Original order"], ["az", "A to Z"], ["host", "By domain, then path"]] },
        { id: "https", label: "Change http to https", type: "checkbox", value: true },
        { id: "hash", label: "Remove fragments (#section)", type: "checkbox", value: true },
        { id: "lower", label: "Lower-case the path", type: "checkbox", value: false },
        { id: "dedupe", label: "Remove duplicates", type: "checkbox", value: true },
      ],
      run: function (v) {
        var lines = PA.lines(v.urls);
        if (!lines.length) return { note: "Paste a list of URLs, one per line." };
        var out = [], invalid = [], seen = {}, dupes = 0, changed = 0, stripped = 0;
        lines.forEach(function (l) {
          var t = l.split(/[\s,]+/)[0].replace(/^["'<]+|["'>]+$/g, ""), u = PA.url(t);
          if (!u) { invalid.push(l); return; }
          var before = /^[a-z][a-z0-9+.\-]*:\/\//i.test(t) ? t : "https://" + t;
          if (v.https) u.protocol = "https:";
          if (v.www === "remove") u.hostname = u.hostname.replace(/^www\./, "");
          if (v.www === "add" && !/^www\./.test(u.hostname) && u.hostname.split(".").length === PA.rootDomain(u.hostname).split(".").length) u.hostname = "www." + u.hostname;
          if (v.hash) u.hash = "";
          if (v.params === "all") { if (u.search) stripped++; u.search = ""; }
          else if (v.params === "tracking" && u.search) { var keep = u.search.slice(1).split("&").filter(function (p) { var k = p.split("=")[0]; try { k = decodeURIComponent(k); } catch (e) { /* keep raw */ } return p && !TRACKING.test(k); }); if (keep.length !== u.search.slice(1).split("&").filter(Boolean).length) stripped++; u.search = keep.length ? "?" + keep.join("&") : ""; }
          var path = u.pathname;
          if (v.lower) path = path.toLowerCase();
          var isFile = /\.[a-z0-9]{1,6}$/i.test(path);
          if (v.slash === "add" && !isFile && !/\/$/.test(path)) path += "/";
          if (v.slash === "remove" && path.length > 1) path = path.replace(/\/+$/, "");
          u.pathname = path;
          var s = u.toString();
          if (s !== before) changed++;
          if (v.dedupe) { if (seen[s]) { dupes++; return; } seen[s] = 1; }
          out.push(s);
        });
        if (v.sort === "az") out.sort();
        if (v.sort === "host") out.sort(function (a, b) { var x = new URL(a), y = new URL(b), hx = x.hostname.replace(/^www\./, ""), hy = y.hostname.replace(/^www\./, ""); return hx < hy ? -1 : hx > hy ? 1 : x.pathname < y.pathname ? -1 : x.pathname > y.pathname ? 1 : 0; });
        var hosts = PA.count(out.map(function (s) { return new URL(s).hostname; }));
        return [
          { stats: [["Lines in", lines.length], ["Clean URLs out", out.length], ["Duplicates removed", dupes], ["URLs changed", changed], ["Parameters stripped from", stripped], ["Not URLs", invalid.length]] },
          { title: "Clean list", code: out.join("\n") || "(no valid URLs)", download: "clean-urls.txt" },
          hosts.length > 1 ? { title: "URLs by host", bars: hosts.slice(0, 12).map(function (h) { return [h[0], h[1]]; }) } : null,
          invalid.length ? { title: "Lines skipped because they are not URLs", code: invalid.slice(0, 200).join("\n") } : null,
          { note: "The scheme and host are always lower-cased, since they are not case sensitive. Paths are only lower-cased if you tick the option, because /Page and /page can be different pages. Duplicates are found after the other changes are applied." },
        ];
      },
      guideUpdated: "December 2026 against RFC 3986 (URI Generic Syntax), the WHATWG URL Standard and Google Search Central guidance on URL structure and duplicate URLs",
      guide: {
        about: [
          "The URL List Cleaner is a free Passive Array tool, with no sign-up, that tidies a list of URLs line by line and then removes the duplicates that remain. Lists exported from crawlers, analytics, backlink tools and spreadsheets are full of near duplicates: the same page with and without utm tags, with a #fragment, in http and https, or with the domain in capitals. The tool runs in your browser, so nothing is uploaded and long lists are handled quickly.",
          "Each line is read in the same way. Blank lines are skipped and spaces at either end are trimmed. Only the text before the first space or comma is used, so a spreadsheet row gives its first column, and quotation marks or angle brackets around the address are removed. A line with no scheme gets https:// in front. The line counts as a URL when the browser's URL API, which implements the WHATWG URL Standard, accepts it, the scheme is http or https and the host name contains a dot. Every other line is listed under Lines skipped because they are not URLs, up to 200 of them.",
          "The URL API also normalises every address before your options apply, in the ways RFC 3986 describes for http URLs. It lower-cases the scheme and the host, writes internationalised domain names in punycode (xn--), drops a default port such as :443 on https, resolves dot segments so /x/../y becomes /y, gives a bare domain the path /, and percent-encodes spaces in the path. It never changes the case of the path or the query.",
        ],
        how: [
          "Paste the URLs into the box, one per line. The box starts with a seven line sample, and the result updates as you change anything.",
          "Choose what to do with Query parameters (Keep all, Remove tracking parameters or Remove all parameters), Trailing slash (Leave as is, Add or Remove), www (Leave as is, Remove www or Add www) and Order (Original order, A to Z, or By domain, then path).",
          "Tick or untick the four switches: Change http to https, Remove fragments and Remove duplicates start ticked, and Lower-case the path starts unticked.",
          "Read the figures, then copy the Clean list or download it as clean-urls.txt, and check the lines that were skipped.",
        ],
        sections: [
          {
            h: "What normalisation steps does the URL List Cleaner apply?",
            p: ["The URL List Cleaner applies its steps in a fixed order, and duplicates are found only after every other change. With the default settings it switches to https, removes fragments and tracking parameters, and removes duplicates. The steps:"],
            list: [
              "Parse: the URL API lower-cases the scheme and host and applies the other fixed normalisation described under How the URL List Cleaner works.",
              "Scheme: Change http to https rewrites every http address as https.",
              "www: Remove www deletes a leading www. from any host. Add www puts www. in front only when the host is a bare registrable domain, such as example.com or example.co.uk, and never in front of another subdomain such as blog.example.com.",
              "Fragment: Remove fragments deletes everything from the # onwards.",
              "Parameters: Remove tracking parameters drops only the parameters whose decoded name is on the tracking list, ignoring letter case, and keeps the rest in their original order and encoding. Remove all parameters deletes the whole query string.",
              "Path case: the path is lower-cased only when Lower-case the path is ticked. The query is never lower-cased.",
              "Trailing slash: Add puts a / at the end of the path unless the last segment looks like a file name, meaning it ends in a dot and 1 to 6 letters or digits, as in /page.html. Remove deletes trailing slashes but keeps the single / of a homepage.",
              "Duplicates: Remove duplicates keeps the first copy of each finished address and drops any later copy with exactly the same text.",
              "Order: A to Z sorts by plain character codes, so capital letters come before small ones. By domain, then path sorts by host name with any www. ignored, then by path.",
            ],
          },
          {
            h: "Which parameters does the URL List Cleaner treat as tracking?",
            p: [
              "The URL List Cleaner treats a parameter as tracking when its name is on a fixed list of campaign tags and click identifiers. Google's URL structure guide calls referral parameters of this kind parameters that do not change the content and recommends trimming them. The list, as of December 2026, is: any name starting with utm_, pk_, mtm_ or piwik_, plus gclid, gclsrc, gbraid, wbraid, dclid, fbclid, msclkid, ttclid, twclid, li_fat_id, yclid, igshid, srsltid, mc_cid, mc_eid, _ga, _gl, _hsenc, _hsmi, __hssc, __hstc, __hsfp, hsctatracking, mkt_tok, oly_anon_id, oly_enc_id, s_cid, vero_id, vero_conv, ref_src, si, spm, scid, cmpid, zanpid and epik.",
              "Parameters that can change what a page shows, such as page, color, size or q, are kept. A few names on the list, such as si, spm, scid and cmpid, are short enough that a site could use them for content, so choose Keep all if you are unsure what a parameter does on your own site.",
            ],
          },
          {
            h: "How does the URL List Cleaner decide that two URLs are duplicates?",
            p: [
              "The URL List Cleaner treats two URLs as duplicates only when the finished addresses are exactly the same text, letter for letter. Because the URL API has already lower-cased the scheme and host, Example.com and example.com match. The path and the query keep their case, so /Blog/ and /blog/ stay as two URLs. That follows RFC 3986, which says the scheme and host are case-insensitive and the other parts are case-sensitive, and Google, whose URL structure guide says Google Search treats /APPLE and /apple as distinct URLs.",
              "Some addresses that point to the same page are not merged: the same parameters in a different order (?a=1&b=2 and ?b=2&a=1), percent sequences in different letter case (%c3%a9 and %C3%A9, which RFC 3986 calls equivalent), and versions with and without a trailing slash, www or https when those options are left as they are. Choose the www, Trailing slash and https options that match your site before you rely on the duplicate count.",
            ],
          },
          {
            h: "Example: what does the URL List Cleaner do with its sample list?",
            p: [
              "The URL List Cleaner's sample list has seven lines, and with the default settings the result is 7 lines in, 5 clean URLs out, 1 duplicate removed, 4 URLs changed, parameters stripped from 2 URLs and 1 line that is not a URL. The two utm tags are removed from the first line and its host is lower-cased, giving https://example.com/Blog/Post-One/. The http line becomes https://example.com/blog/post-one. The #comments fragment is removed, which makes https://example.com/blog/post-two/ appear twice, so the second copy is dropped. fbclid is removed from the shop address and color=blue is kept. example.com/about gets https:// in front, and the line not a url is skipped.",
              "The first two clean URLs differ only in path case and a trailing slash, so they stay separate. Tick Lower-case the path and set Trailing slash to Remove, and they merge into one, but only do that if the site serves both versions as the same page.",
            ],
          },
          {
            h: "What can the URL List Cleaner not do?",
            p: ["The URL List Cleaner rewrites text and never contacts the sites in the list. Its limits:"],
            list: [
              "No checks of the live pages: it does not test whether an address loads, follow redirects or read canonical tags. The HTTP Status Code Checker tests up to 50 URLs at a time.",
              "No sorting of parameters and no percent-encoding normalisation, so URLs that differ only in parameter order or in the letter case of %XX sequences count as different.",
              "One address per line: only the text before the first space or comma is read, so a second URL on the same line is ignored.",
              "Only web addresses: schemes other than http and https, and hosts without a dot such as localhost, are skipped.",
              "A rough registrable domain for Add www: the tool treats the last two labels as the domain, or the last three when the second to last label is co, com, org, net, gov, ac, edu, or, ne or go and the last label has two letters. Hosts under other multi-part suffixes may not get www.",
              "File detection for Add: a last segment that ends in a dot and 1 to 6 letters or digits is treated as a file, so an address such as /v1.2 does not get a trailing slash.",
            ],
          },
        ],
        faq: [
          ["Which parameters count as tracking?", "Campaign tags and click identifiers: every utm_ parameter, click IDs such as gclid, fbclid, msclkid, ttclid and li_fat_id, email and analytics tags from platforms such as Mailchimp (mc_cid, mc_eid), HubSpot (_hsenc, __hstc) and Matomo (pk_ and mtm_), and a few others. Parameters that can change page content, like page or color, are kept."],
          ["Is it safe to lower-case the path?", "Only when you know the site serves every letter case of a path as the same page. RFC 3986 treats the path as case-sensitive and Google Search treats /APPLE and /apple as distinct URLs, so the URL List Cleaner leaves Lower-case the path unticked by default."],
          ["Does the URL List Cleaner check whether the URLs work?", "No. The URL List Cleaner only tidies the text and never requests the addresses. Paste the clean list into the HTTP Status Code Checker, which tests up to 50 URLs at a time and shows where each redirect ends."],
          ["Does it treat www and non-www as the same URL?", "Only when you ask it to. With www set to Leave as is, https://www.example.com/ and https://example.com/ count as different URLs. Choose Remove www or Add www to match the version your site uses, and they become duplicates."],
          ["How many URLs can the URL List Cleaner handle?", "The URL List Cleaner sets no fixed limit, because the list is processed in your browser. Very long lists depend on your device's memory. The list of skipped lines shows the first 200."],
        ],
      },
      privacy: "The list is cleaned in your browser. Nothing is sent to our server.",
    },
    {
      slug: "bulk-url-opener", name: "Bulk URL Opener", kind: "C",
      lead: "Open a list of URLs in new browser tabs with one click, in batches you control.",
      mount: function (root, ctx, ui) {
        var doc = root.ownerDocument, win = doc.defaultView, next = 0, last = "";
        var el = function (tag, props, kids) { var n = doc.createElement(tag); Object.keys(props || {}).forEach(function (k) { if (k === "text") n.textContent = props[k]; else n.setAttribute(k, props[k]); }); (kids || []).forEach(function (c) { n.appendChild(c); }); return n; };
        var area = el("textarea", { id: "buo-urls", rows: "8", placeholder: "https://example.com/\nhttps://example.com/about/" });
        var size = el("input", { id: "buo-size", type: "number", min: "1", max: "50", value: "10" });
        var openBtn = el("button", { type: "button", "class": "btn", text: "Open URLs" }), resetBtn = el("button", { type: "button", "class": "btn ghost", text: "Start over" });
        var status = el("p", { "class": "note", text: "Paste your URLs, then press Open URLs. Your browser will ask to allow pop-ups the first time." });
        root.appendChild(el("div", { "class": "sg-fields" }, [
          el("div", {}, [el("label", { "for": "buo-urls", text: "URLs (one per line)" }), area]),
          el("div", {}, [el("label", { "for": "buo-size", text: "Tabs per click (up to 50)" }), size]),
        ]));
        root.appendChild(el("div", { "class": "seo-row" }, [openBtn, resetBtn]));
        root.appendChild(status);
        function refresh() {
          var list = urlsFromText(area.value);
          if (area.value !== last) { next = 0; last = area.value; }
          var left = list.urls.length - next, n = Math.min(left, batchSize(size.value));
          openBtn.textContent = !list.urls.length ? "Open URLs" : left <= 0 ? "All opened" : next ? "Open next " + n : "Open " + n + (left > n ? " of " + list.urls.length : "") + (n === 1 ? " URL" : " URLs");
          openBtn.disabled = !list.urls.length || left <= 0;
          return list;
        }
        area.addEventListener("input", refresh);
        size.addEventListener("input", refresh);
        resetBtn.addEventListener("click", function () { next = 0; refresh(); ui.msg(""); status.textContent = "Ready to start from the first URL."; });
        openBtn.addEventListener("click", function () {
          var list = refresh(), batch = list.urls.slice(next, next + batchSize(size.value)), blocked = 0, firstBlocked = -1;
          batch.forEach(function (u, i) { var w = win.open(u, "_blank"); if (w) { try { w.opener = null; } catch (e) { /* cross-origin */ } } else { blocked++; if (firstBlocked < 0) firstBlocked = i; } });
          /* Resume from the first tab the pop-up blocker stopped, so allowing pop-ups and pressing again opens the rest. */
          next += firstBlocked < 0 ? batch.length : firstBlocked;
          refresh();
          status.textContent = "Opened " + next + " of " + list.urls.length + " URLs." + (list.bad.length ? " " + list.bad.length + " line(s) are not URLs and were skipped." : "");
          ui.msg(blocked ? "Your browser blocked " + blocked + " of " + batch.length + " tabs. Allow pop-ups for this site in the address bar, then press the button again to open the rest." : "", blocked ? "bad" : "");
        });
        refresh();
      },
      selftest: function () {
        var r = urlsFromText("example.com/a\nhttps://example.com/a\nnot a url\nhttps://example.org/b extra\n\nhttps://example.org/b");
        if (r.urls.length !== 2 || r.urls[0] !== "https://example.com/a" || r.urls[1] !== "https://example.org/b") return "urlsFromText returned " + JSON.stringify(r.urls);
        if (r.bad.length !== 1) return "expected one bad line, got " + r.bad.length;
        if (batchSize("0") !== 1 || batchSize("999") !== 50 || batchSize("") !== 10 || batchSize("7") !== 7) return "batchSize limits are wrong";
        return true;
      },
      guide: {
        about: [
          "Checking a batch of pages by hand means opening each one, and pasting addresses one at a time is tedious. This tool takes a list of URLs and opens them in new tabs, a batch per click. Addresses without http or https get https added, duplicates are opened once, and lines that are not URLs are skipped.",
          "Browsers only allow a page to open several tabs when you have permitted pop-ups for it. The first time, usually just one tab opens and an icon in the address bar offers to allow pop-ups for this site. Allow it and press the button again; the tool carries on from the first tab that was blocked. Batches are capped at 50 tabs per click, since each tab uses memory.",
        ],
        how: [
          "Paste the URLs, one per line. Anything after the first space or comma on a line is ignored, so a list with notes after each address works.",
          "Set Tabs per click. Ten is the default and 50 the maximum.",
          "Press Open. The first time, your browser will probably open one tab and block the rest; allow pop-ups for this site, then press the button again.",
          "Keep pressing Open next until the button says All opened, or press Start over to begin again from the first URL.",
        ],
        sections: [
          {
            h: "How does the opener read your list?",
            p: [
              "It takes the first word of each line and turns it into a full web address, adding https:// when the scheme is missing. Addresses are compared after that clean up, so example.com/pricing/ and https://example.com/pricing/ count as one and open once. Lines that are not web addresses are skipped and counted: plain words, email and phone links, and local names without a dot such as localhost.",
              "For this 12 line list the opener found 8 addresses to open:",
            ],
            table: {
              head: ["Line", "What happens"],
              rows: [
                ["example.com/pricing/", "Opened as https://example.com/pricing/"],
                ["https://example.com/pricing/", "Skipped as a duplicate of the line above"],
                ["https://example.com/blog/ (check title)", "Opened; the note after the space is ignored"],
                ["blog.example.com/post-1", "Opened as https://blog.example.com/post-1"],
                ["not a url", "Skipped and counted as not a URL"],
                ["mailto:hello@example.com", "Skipped and counted as not a URL"],
                ["An empty line", "Ignored"],
                ["https://example.com/contact/ and four example.org pages", "Opened"],
              ],
            },
            after: ["With Tabs per click set to 3, the button reads Open 3 of 8 URLs, then Open next 3, then Open next 2, then All opened, and the status line notes that 2 lines were skipped."],
          },
          {
            h: "Why does the browser block most of the tabs?",
            p: [
              "Browsers limit how many windows one click can open. MDN's [window.open reference](https://developer.mozilla.org/en-US/docs/Web/API/Window/open) says modern browsers have strict popup blocker policies: popup windows must be opened in direct response to user input, and a separate user gesture event is required for each call. One press of the button is one gesture, so until you allow pop-ups the browser usually lets the first tab through and blocks the rest.",
              "Chrome's help page on [blocking and allowing pop-ups](https://support.google.com/chrome/answer/95472) says Chrome blocks pop-ups by default, and that when one is blocked the address bar is marked Pop-up blocked. Click that mark and choose to always allow pop-ups from this site, or add the site under Privacy and security, Site settings, Pop-ups and redirects.",
              "The tool can tell when this happens, because MDN notes that the call returns null if the browser fails to open the new browsing context, for example because a popup blocker stopped it. It counts the blocked tabs, says so, and keeps its place at the first blocked address, so once pop-ups are allowed the next press opens exactly the tabs that were missed.",
            ],
          },
          {
            h: "Is it safe to open many tabs at once?",
            p: [
              "Each new tab is cut off from this page as soon as it opens: the tool clears the tab's link back to the page that opened it, the same protection MDN describes for the noopener feature, under which the new window will not have access to the originating window. A page you open cannot redirect or script the tab you opened it from.",
              "Memory is the practical limit. Every tab loads a full page with its scripts and images, so a batch of 50 heavy pages can slow a laptop. Ten to twenty per click is comfortable for most people, and the list stays in place between clicks.",
              "Only open lists you trust. The tool opens addresses exactly as given, so a list from an unknown source can open pages you would not choose to visit. The list itself never leaves your browser.",
            ],
          },
        ],
        faq: [
          ["Why did only one tab open?", "Your browser's pop-up blocker stopped the others. Click the blocked pop-up icon in the address bar, choose to always allow pop-ups from this site, then press the button again: the tool continues from the first tab that was blocked."],
          ["How many URLs can I open at once?", "Up to 50 per click. Ten to twenty is comfortable on most computers. For longer lists, keep pressing the button to open the next batch."],
          ["Are my URLs sent anywhere?", "No. The list stays in your browser, and each address is opened directly by your browser, the same as clicking a link."],
          ["Can I paste URLs from a spreadsheet?", "Yes. Copy a column and paste it, and each cell becomes a line. Text after a space, tab or comma on the same line is ignored, so a second column of notes does no harm."],
          ["Why were some lines skipped?", "They are not web addresses the tool can open: plain words, email and phone links, or local names without a dot such as localhost. The status line says how many were skipped."],
        ],
      },
      checkedOn: "2026-12-20",
      guideUpdated: "December 2026 against MDN's window.open reference, Google Chrome Help on pop-ups and this tool's own code",
      guideSources: [
        { name: "MDN Web Docs: Window.open()", url: "https://developer.mozilla.org/en-US/docs/Web/API/Window/open" },
        { name: "Google Chrome Help: Block or allow pop-ups in Chrome", url: "https://support.google.com/chrome/answer/95472" },
      ],
      privacy: "Your URLs stay in your browser. Nothing is sent to our server.",
    },
  ]);
})(typeof module === "object" && module.exports ? require("../kit.js") : window.PA);
