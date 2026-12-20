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
      lead: "Check the HTTP status code of one URL or a list of up to 50, with redirect targets, hop counts and response times.",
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
          "An HTTP status code checker tells you the three digit code a server sends back when an address is requested. Paste up to 50 URLs and this tool requests each one, then shows the first code the server answered with, what that code means and, when the URL redirects, the address it finally lands on and the code returned there.",
          "RFC 9110, the standard that defines HTTP, groups the codes by their first digit. 2xx means the request was received, understood and accepted. 3xx means further action is needed to complete it, which in practice is following a redirect. 4xx means the request cannot be fulfilled as sent, and 5xx means the server failed on a request that looked valid.",
          "The requests come from our server, not from your browser, so you see what an outside visitor or crawler receives, without your cookies, login or cached copies. Redirects are followed one hop at a time, up to 8 of them, and a server that has not replied within 9 seconds is reported as giving no answer.",
        ],
        how: [
          "Paste the addresses into the URLs box, one per line. Duplicates are dropped, an address without http or https is checked as https, and anything after a space or comma on a line is ignored, so rows copied from a spreadsheet work.",
          "Leave Request as on Default checker, or pick Googlebot smartphone, Bingbot, Chrome desktop or another option to see whether the server answers that visitor differently.",
          "Press Check status codes. Lists longer than 10 URLs are checked in batches and a counter shows the progress.",
          "Read the counts in the summary first, then scan the Status by URL table for every row that is not a 2xx.",
          "Download the CSV if you want a record of the run or need to hand the problem URLs to a developer.",
        ],
        sections: [
          {
            h: "How to read the status table",
            p: [
              "Status is the first response for the exact address you pasted. If that response is a 3xx, Ends at shows where the redirects stop, Final status shows the code at that last address, and Redirects counts the hops in between. A row that reads 301 under Status and 404 under Final status is a redirect pointing at a page that no longer exists, which is worse than either code alone.",
              "The summary counts each URL by its first status, so a URL that redirects to a working page is counted under 3xx redirect, not 2xx OK. No answer counts URLs that produced no status at all: the domain did not resolve, the server stayed silent past the time limit, the redirects looped, or there were more than 8 of them. The Meaning column of those rows gives the reason in words.",
              "Time covers the whole request, redirect hops included, measured from our server. It is useful for spotting one URL that is far slower than its neighbours, not as a measure of your page speed.",
            ],
          },
          {
            h: "What each code means for search, and what to do",
            p: ["RFC 9110 defines what a code means. Google Search Central documents how Google's crawlers act on it. These are the codes you are most likely to meet in the table:"],
            list: [
              "200 OK: the request succeeded. Google's documentation says a 2xx makes the content eligible for processing but does not guarantee indexing, and a 200 on a page that only shows an error message is reported in Search Console as a soft 404.",
              "301 and 308: the resource has a new permanent address. Google uses these as a strong signal that the redirect target should be processed. Use them for moves you will not undo.",
              "302, 303 and 307: the resource is temporarily somewhere else. Google treats a 302 as a weak signal, and its redirect documentation says temporary redirects keep the source page in results. If the move is permanent, change the rule to 301 or 308.",
              "404 and 410: nothing is there. RFC 9110 says a 404 does not indicate whether the absence is temporary or permanent, while a 410 says it is likely permanent. Google's documentation treats all 4xx codes except 429 the same way: the content is ignored and an indexed URL is removed.",
              "401 and 403: access refused. If a page you want in search answers this way for Googlebot, look at login rules, firewall settings and bot protection. Google also asks site owners not to use these codes to slow its crawling.",
              "429 and 5xx: the server is overloaded or failing. Google treats 429 as a server error, and both make its crawlers temporarily slow down. Fix the server problem first; Google says it raises the crawl rate again gradually once the server answers 2xx.",
            ],
          },
          {
            h: "Status code checker or redirect chain checker?",
            p: [
              "This tool is made for lists. It shows the start and the end of each URL's journey for up to 50 addresses at once, but not the hops in between. When a row shows two or more redirects, or ends somewhere you did not expect, open that single address in the Redirect Chain Checker, which lists every hop with its own code and time and flags temporary hops, drops from https to http and meta refreshes.",
              "A status code also cannot tell you what a page says. A page that answers 200 while displaying an error message looks healthy here. To test how a site handles addresses that do not exist, use the Soft 404 Checker.",
            ],
          },
        ],
        faq: [
          ["What is the difference between a 301 and a 302?", "Under RFC 9110 a 301 means the resource has a new permanent address and a 302 means it is temporarily elsewhere. Google uses a 301 as a strong signal to process the new address and a 302 as a weak one, so after a 302 the old address can stay in results. Use 301 or 308 for moves you do not plan to undo."],
          ["Why does a URL return 403 here but open in my browser?", "Some firewalls and bot protection services block requests that do not look like a normal browser. Try the Chrome desktop option in the Request as menu. If the Googlebot options are blocked the same way, that is a real crawling problem to raise with your host."],
          ["Is 404 or 410 better for a deleted page?", "RFC 9110 prefers 410 when the server knows the removal is likely permanent, and 404 when it does not know. Google's documentation treats every 4xx except 429 the same way, so for search either one takes the page out. Choose 410 if you want the response itself to say the removal was deliberate."],
          ["Does the checker send a HEAD or a GET request?", "It sends a GET, the same kind of request a browser makes, and stops reading as soon as the status and headers arrive. Some servers answer HEAD requests differently from GET, so a GET gives a more faithful result."],
          ["Can I check more than 50 URLs?", "Not in one run. Split the list into blocks of 50 and download the CSV from each run. If the URLs come from a sitemap, the Sitemap Status Checker reads the sitemap for you and works through it in batches of up to 100."],
        ],
      },
    },
    {
      slug: "redirect-chain-checker", name: "Redirect Chain Checker", kind: "F", button: "Check redirects",
      lead: "Follow every redirect hop from a URL to its final destination and flag chains, loops, temporary redirects and meta refreshes.",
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
      guideUpdated: "December 2026 against Google Search Central documentation on redirects and HTTP status codes, and RFC 9110 (HTTP Semantics)",
      guideSources: [
        { name: "Google Search Central: Redirects and Google Search", url: "https://developers.google.com/search/docs/crawling-indexing/301-redirects" },
        { name: "Google: How HTTP status codes affect Google's crawlers", url: "https://developers.google.com/search/docs/crawling-indexing/http-network-errors" },
        { name: "RFC 9110: HTTP Semantics", url: "https://www.rfc-editor.org/rfc/rfc9110" },
      ],
      guide: {
        about: [
          "A redirect chain checker follows an address through every redirect until it reaches a real page, and shows you each step. Enter one URL and this tool requests it, reads the Location header in the reply, requests that address, and repeats, recording the status code and timing of every hop. It stops when a server replies without redirecting, when an address comes round a second time (a loop), or after 8 redirects.",
          "Chains usually grow by accident. A site moves to https, a year later drops the www, then renames a section, and each change adds a rule on top of the previous one. Old links then pass through three or four hops before they arrive. Google's documentation says its crawlers follow up to 10 redirect hops by default, but every hop is one more request a visitor has to wait for and one more rule that can break.",
          "If you type the address without http or https, the check starts from plain http, so the upgrade to https is part of the result. The Request as menu repeats the check as Googlebot, Bingbot or a Chrome browser, which matters when a server sends phones or bots to different places.",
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
            h: "Reading the hops, the verdict and the checks",
            p: [
              "Row 1 of the Hops table is the address you entered. Every row after it is the address the previous row pointed to, with the code it returned and how long that single request took. The last row is where the chain ends. In the summary, Redirects counts the hops and Time spent redirecting adds up only the redirect responses: the delay a visitor sits through before the real page even starts to load.",
              "The verdict has three states. Clean means no redirect at all, or a single permanent one. Needs attention means the chain reaches an address but the route could be shorter or more permanent: two or more hops, a temporary code, or a meta refresh on the landing page. Broken means no page was ever reached because the chain looped, went past 8 redirects, pointed to an invalid address, or hit a server that stopped answering, and it also covers a chain that ends on a 4xx or 5xx response, except a 401, 403 or 429, which shows as a warning called Blocked or restricted because the server may only be refusing automated checks. The Hops table then shows how far it got before failing.",
            ],
          },
          {
            h: "Fixing chains, loops and temporary hops",
            p: ["Each item in the Checks list matches one of these fixes:"],
            list: [
              "Two or more hops: edit the first rule so it sends visitors straight to the address in the last row. Keep the intermediate rules, since other links may still use those addresses, but point each of them at that final address too.",
              "A temporary code on a permanent move: Google's redirect documentation says permanent redirects (301, 308) show the new target in search results while temporary ones (302, 303, 307) keep showing the source page. Change the rule to 301 or 308.",
              "A hop from https down to http: something is sending visitors off the secure version, usually a hard coded http target in a rule or an old site address setting in the CMS. Correct the target so every hop stays on https.",
              "A loop: two rules undo each other, for example a trailing slash rule fighting a CMS setting, or a www rule at the CDN fighting the opposite rule on the origin server. The last rows show which addresses bounce; remove or correct one of the two rules.",
              "The chain ends on a 4xx or 5xx: the redirect leads to a page that is gone or failing. Point it at the closest working page.",
              "A meta refresh on the landing page: Google reads an instant meta refresh as a permanent redirect and a delayed one as temporary, and recommends a permanent server-side redirect whenever possible. Replace it with a 301 in your server or CDN settings.",
            ],
          },
          {
            h: "Redirect chain checker vs WWW and HTTPS redirect checker",
            p: [
              "This tool traces one address in depth. The WWW and HTTPS Redirect Checker tests the four versions of a homepage (http and https, with and without www) and confirms they all meet at one address. Run that one after a domain or certificate change, and this one for a specific old URL, a campaign link, or any row that showed several redirects in the HTTP Status Code Checker.",
              "Neither tool runs JavaScript, so a redirect made by a script on the page is not followed. Google's documentation advises using JavaScript redirects only when server-side or meta refresh redirects are not possible, because rendering can fail and the redirect may then never be seen. Once the chain is clean, also update your internal links, canonical tags and sitemap to the final address so your own pages stop depending on the redirect.",
            ],
          },
        ],
        faq: [
          ["How many redirects are too many?", "One is the target for any link you control. Google's crawlers follow up to 10 hops by default and this tool stops at 8, but each extra hop adds a request and a point of failure, so collapse chains instead of working up to a limit."],
          ["Does a 302 hurt SEO?", "Not when the move really is temporary. Google's documentation says it keeps showing the source page for a temporary redirect and uses a permanent one as a signal to show the target. The trouble starts when a 302 is left in place for a move that is permanent, which can keep the old address in results."],
          ["What is a redirect loop?", "Two or more addresses that redirect to each other, so no page is ever reached. Browsers show a too many redirects error. This tool stops as soon as an address repeats and names it in the Checks list."],
          ["Why does the check start from http when I typed a bare domain?", "So that the step from http to https is part of the result, because many chains begin there. To start from the secure version, type the full address including https."],
          ["Why does my browser go straight to the final page?", "RFC 9110 allows 301 and 308 responses to be cached, so your browser may reuse a stored redirect without asking the server again. This tool asks fresh every time. Servers can also redirect by user agent, country or cookie. Only the user agent can be changed here, with the Request as menu."],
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
      guide: {
        about: [
          "HTTP headers are the instructions a server sends before the page itself. They decide how the response is cached, compressed and secured, and they can carry SEO signals that never appear in the page source, such as an X-Robots-Tag noindex or a canonical in the Link header. This tool requests a URL and lists every header of the final response with a short explanation.",
          "Header names are shown in lower case, which is how HTTP/2 sends them. Cookies are counted but their values are not shown. You can repeat the request as Googlebot or a browser to see whether the server answers differently.",
        ],
        faq: [
          ["Which headers matter for SEO?", "The status code, X-Robots-Tag, Link (canonical and hreflang), Cache-Control, Content-Type and the redirect Location. Compression and caching headers matter for speed."],
          ["Why do I see different headers than in my browser?", "Servers and CDNs vary the response by user agent, location, cookies and cache state. Your browser also sends cookies and may be served from a different CDN node."],
          ["Can a header stop a page being indexed?", "Yes. X-Robots-Tag: noindex works the same as a meta robots noindex tag and is easy to miss because it is not in the HTML."],
        ],
      },
    },
    {
      slug: "broken-link-checker", name: "Broken Link Checker", kind: "F", button: "Check links",
      lead: "Test every link on a page and list the ones that return 404, another error or no answer at all. Checks up to 100 links per run.",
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
      guideUpdated: "December 2026 against Google Search Central documentation on crawlable links and HTTP status codes",
      guideSources: [
        { name: "Google Search Central: Link best practices", url: "https://developers.google.com/search/docs/crawling-indexing/links-crawlable" },
        { name: "Google: How HTTP status codes affect Google's crawlers", url: "https://developers.google.com/search/docs/crawling-indexing/http-network-errors" },
      ],
      guide: {
        about: [
          "A broken link checker finds the links on a page that lead to an error instead of a working page. Enter a page address and this tool downloads that page, collects every link in its HTML, requests each linked address and reports what came back. Broken links are sorted to the top of the table, followed by links that were blocked, links that redirect, and links that work.",
          "It reads links written as anchor elements with an http or https href, which is also the form Google's link documentation says its crawlers can reliably follow. Email, phone and javascript links, and links that only jump to a spot on the same page, are skipped. Links that a script adds after the page loads are not in the downloaded HTML, so they are not tested.",
          "Each unique address is requested once, even when the page links to it ten times, and the Times on page column tells you how many places you would need to edit. Up to 100 unique links are checked per run, in the order they appear in the HTML.",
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
            h: "How each link is classified",
            p: [
              "Every row gets one of four results. The Status column beside it shows the code of the last response, so a redirecting link that works reads 200 OK and one that ends badly reads its error code. Links are requested with a Chrome desktop user agent to look like an ordinary browser visit, because some sites turn away anything that does not.",
            ],
            list: [
              "Broken: the linked address answered 404, 410, another 4xx or a 5xx server error, or gave no answer at all because the domain does not resolve, the server timed out or its redirects looped. A link that redirects and ends on an error also counts as broken.",
              "Blocked or restricted: the site answered 401, 403, 429 or 999. These come from login walls, bot protection and rate limits that refuse automated requests. The link often works for a person, so open it yourself before changing anything.",
              "Redirect: the link works but passes through at least one redirect first. The Redirects to column shows the address it ends on.",
              "OK: the link answered directly, with no redirect and no error.",
            ],
          },
          {
            h: "How to fix what it finds",
            p: [
              "Find each link in your editor by the text in the Anchor text column. A link made from an image shows [image] followed by that image's alt text. Then pick the fix that matches:",
            ],
            list: [
              "The target moved: link to its new address. Search the other site for the page, or look it up in the Wayback Machine to see what it was and find its replacement.",
              "The target is gone for good: link to another source that makes the same point, or remove the link and adjust the sentence around it.",
              "The dead page is on your own site: if other sites still link to it, add a 301 redirect from the old address to the closest live page. If nothing outside links to it, update your internal links and let the old address keep returning 404 or 410.",
              "Redirect rows: replace the link with the address in Redirects to. That spares every visitor an extra request and protects you if the redirect is dropped in a future rebuild.",
              "The same failure on every page: when Times on page is high, or a dead link turns up on page after page, it usually lives in a menu, footer or template. Fix it once there.",
              "After removing an internal link: Google's link documentation says every page you care about should have a link from at least one other page on your site, so make sure the page that link was meant to reach is still linked from somewhere else.",
            ],
          },
          {
            h: "Broken link checker vs link extractor and status code checker",
            p: [
              "The Link Extractor lists the links on a page without requesting them, which is useful as an inventory of where a page points. This tool goes a step further and tests every one of them. If you already have a list of addresses, for example from a crawl export or a spreadsheet, paste it into the HTTP Status Code Checker instead: it takes up to 50 URLs and does not need a page to start from.",
            ],
          },
        ],
        faq: [
          ["Do broken links hurt SEO?", "Google's documentation says it ignores the content of URLs that return a 4xx code, so a link to one leads crawlers and visitors to nothing that can be indexed. Fixing them keeps your internal links leading somewhere useful and saves visitors a dead end."],
          ["Why is a link marked Blocked when it works for me?", "The site refused an automated request with 401, 403, 429 or 999, which many large sites and social networks do. Open the link in your browser. If it loads, leave it as it is."],
          ["Can it check my whole site?", "It checks one page per run. Start with the pages that carry the most links, such as the homepage, hub pages and your most visited articles, and with templates whose menus and footers repeat on every page."],
          ["Why were not all the links on my page checked?", "Only the first 100 unique addresses are tested per run, and the note under the table says when the page has more. Links added by JavaScript, links inside iframes, and email or phone links are outside the check."],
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
      guide: {
        about: [
          "Every site can be reached at four addresses: http and https, each with and without www. To a search engine those are four separate sites unless three of them redirect to the fourth. This tool requests all four versions of a domain and shows where each one ends, how many hops it takes and which status codes are used.",
          "The healthy result is one https address as the destination, reached from each of the other three with a single permanent redirect. A common fault is a two step path, for example http to https and then non-www to www, which works but costs an extra round trip.",
        ],
        faq: [
          ["Should I use www or non-www?", "Either is fine for SEO. Pick one, redirect the other to it and use the same version in your canonical tags, sitemap and internal links."],
          ["Why does one version show an error?", "Usually the www host name has no DNS record, or the certificate does not cover it. Add the record and include both names on the certificate so every version can redirect."],
          ["Does this check inner pages?", "It tests the homepage. Redirect rules normally apply site wide, but you can confirm an inner page with the redirect chain checker."],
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
      guide: {
        about: [
          "A page can only appear in search results if a crawler is allowed to fetch it, the server answers 200, nothing tells the crawler not to index it, and the canonical does not hand the credit to another address. This tool tests those conditions in order for one URL and gives a single verdict with the reason.",
          "It requests the page with the user agent of the crawler you choose, reads the site's robots.txt and applies the rules for that crawler, then checks the meta robots tag, the X-Robots-Tag header and the canonical tag. It reads the HTML the server sends, so a noindex added later by JavaScript is not seen.",
        ],
        faq: [
          ["Why is my page indexable here but not in Google?", "This checks technical blocks only. Google also leaves out pages it considers duplicate, thin or not worth the crawl. The URL Inspection tool in Search Console shows Google's own reason."],
          ["Can a page blocked by robots.txt still be indexed?", "Yes. If other pages link to it, Google can index the bare address without its content. To keep a page out of results, allow crawling and use noindex."],
          ["What if the canonical points elsewhere?", "The page can be crawled, but you are asking search engines to index the other address. That is correct for duplicates and a problem for a page you want to rank."],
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
      lead: "Turn an XML sitemap or sitemap index into a clean list of URLs with last modified dates, ready to copy or download as CSV.",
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
      guideUpdated: "December 2026 against the sitemaps.org protocol and Google Search Central documentation on building and submitting a sitemap",
      guideSources: [
        { name: "sitemaps.org protocol", url: "https://www.sitemaps.org/protocol.html" },
        { name: "Google Search Central: Build and submit a sitemap", url: "https://developers.google.com/search/docs/crawling-indexing/sitemaps/build-sitemap" },
      ],
      guide: {
        about: [
          "A sitemap URL extractor reads an XML sitemap and hands you the page addresses inside it as a plain list. Enter the sitemap address and this tool downloads the file, pulls out every loc entry together with its lastmod date, and shows them in a table you can download as CSV, next to a one URL per line list you can copy straight into another tool.",
          "If the address is a sitemap index, a file whose entries are other sitemaps, the tool opens the child sitemaps it lists, up to 20 of them, and merges their URLs into a single list. Each URL keeps a note of the file it came from. Plain text sitemaps, which the sitemaps.org protocol allows as one URL per line, are read as well.",
          "There are three limits. Each file is read up to 1.5 MB, only the first 20 children of an index are opened, and gzip compressed .gz files cannot be read, so enter the uncompressed address. When a file is cut off at 1.5 MB or an index lists more than 20 children, a Notes block above the results says so. A .gz address stops the run with an error message instead.",
        ],
        how: [
          "Enter the sitemap address in the Sitemap URL field. If you enter only a domain, the tool tries /sitemap.xml on it; if the sitemap lives at another address, locate it first with the Sitemap Finder.",
          "Optionally type part of an address into Only URLs containing, such as /blog/ or /products/, to keep just the matching URLs. Upper and lower case are treated alike.",
          "Press Extract URLs.",
          "Check the summary figures and any Notes, then look at URLs by section to see how the pages divide across the site.",
          "Copy the plain list, or download it as a text file or the table as CSV, for whatever you are doing next.",
        ],
        sections: [
          {
            h: "What the summary figures tell you",
            p: ["The figures above the list and the URLs by section chart each answer a different question about the file:"],
            list: [
              "URLs: unique addresses left after duplicates are taken out and your filter is applied.",
              "Sitemaps read: how many files were opened, counting the index itself. For a complete index it is one more than the number of child sitemaps the Notes say the index lists.",
              "With lastmod and Newest lastmod: how many entries carry a last modified date, and the latest of those dates. A newest date months old on a site you update every week suggests the dates are not being maintained.",
              "Duplicates removed: addresses listed more than once, often because they sit in two child sitemaps. They do no harm to this list, but they show that the sitemap generator repeats pages.",
              "URLs by section: addresses grouped by their first folder, so /blog/post-name/ counts under /blog/ while a page one level deep, such as /about/, is grouped as top level. It shows at a glance how many products, articles or category pages a site lists.",
            ],
          },
          {
            h: "Checking the list against the sitemap rules",
            p: ["The extractor shows what the file contains. While the list is in front of you, it is worth checking it against the sitemaps.org protocol and Google's sitemap documentation:"],
            list: [
              "Full addresses only. Google asks for fully qualified, absolute URLs, and the protocol says listed URLs must use the same protocol and host as the sitemap itself.",
              "Only pages you want found. Google's documentation says to include the URLs you want to see in its results, which means the preferred version of each page, not redirecting addresses, parameter variants or duplicates.",
              "Honest dates. The protocol says lastmod is the date the page was last modified, not the date the sitemap was generated, in W3C Datetime format such as 2026-12-15. Google says it uses the value when it is consistently and verifiably accurate.",
              "Size. A single sitemap is limited to 50,000 URLs or 50 MB uncompressed, so larger sites split their pages across several files and list them in an index.",
              "No priority or changefreq to worry about. Google's documentation says it ignores both values, which is why the extractor does not show them.",
            ],
          },
          {
            h: "Common uses for the extracted list",
            p: [
              "Site owners use the list as a crawl list after a migration, to confirm every old address now redirects, or to compare the pages the CMS publishes in its sitemap with the pages they expect to exist. A page you expected but cannot find is worth a look: either the CMS leaves it out on purpose, for example because it is set to noindex, or a setting is excluding it by mistake.",
              "SEOs run it on competitors: filter by /blog/ to count published articles, sort the CSV by Last modified in a spreadsheet to see which pages changed recently, and use URLs by section to see where a site puts its effort. Google calls a submitted sitemap merely a hint, so an address in someone's sitemap is not proof that it is indexed.",
              "The extractor does not request the listed pages. To find out whether each one actually loads, paste the plain list into the HTTP Status Code Checker, or give the same sitemap address to the Sitemap Status Checker, which requests the URLs in batches and flags redirects, errors and noindex headers.",
            ],
          },
        ],
        faq: [
          ["Can I enter a domain in place of a sitemap URL?", "Yes. If the address has no path, the tool tries /sitemap.xml on that site. Use the Sitemap Finder first if the sitemap lives somewhere else."],
          ["What is lastmod used for?", "It records when the page last changed. Google's documentation says it uses lastmod when the value is consistently and verifiably accurate, so a sitemap that stamps every page with today's date gives it nothing useful."],
          ["Why are there fewer URLs than I expected?", "The sitemap may be split across more than 20 child files, a file may exceed the 1.5 MB read limit, or the site may simply not list every page. The notes above the table say which applies."],
          ["Why can it not read my .gz sitemap?", "The sitemaps.org protocol allows gzip compression, but this tool reads uncompressed text only. Check whether your CMS also publishes an uncompressed version, often at the same address without .gz, and enter that."],
          ["How is this different from the Sitemap Finder?", "The Sitemap Finder searches for a site's sitemaps by reading robots.txt and testing common paths, and reports what each one holds. This tool starts from a sitemap address you already have and lists every URL inside it."],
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
      guide: {
        about: [
          "A sitemap is a list of the pages you want indexed, so every address in it should load with a 200 and be the final version of that page. This tool reads a sitemap, requests the URLs in it and sorts the problems to the top: addresses that redirect, addresses that return 404 or a server error, and pages that send a noindex header.",
          "It checks up to 100 URLs per run, starting where you tell it, so a long sitemap can be worked through in batches. Requests are sent with the Googlebot user agent. Only headers are read, which keeps the check quick and light on the site, so a noindex placed in a meta tag is not detected here.",
        ],
        faq: [
          ["Why should a sitemap have no redirects or errors?", "Search engines treat the sitemap as a statement of your preferred URLs. Entries that redirect or fail are wasted fetches, and Search Console reports them as sitemap issues."],
          ["How do I fix a redirecting sitemap URL?", "Replace it with the address it redirects to. In most systems that means fixing the setting that generates the sitemap, for example a trailing slash or www mismatch."],
          ["Can it check a sitemap index?", "Yes. It opens up to five child sitemaps and checks URLs from the combined list. For a specific section, enter that child sitemap directly."],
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
      guide: {
        about: [
          "Servers, CDNs and security plugins can answer crawlers differently from people, sometimes on purpose and often by accident. This tool requests a page twice, once with the user agent string of the crawler you pick and once as a Chrome browser, then lines up the two responses: status, redirects, title, robots rules, canonical, word count, links and key headers.",
          "It is the quick way to find a firewall rule that blocks Googlebot, a page that serves bots a cut down template, or an AI crawler that is refused. It is not a full rendering test: requests come from our server, not from Google's network, and JavaScript is not executed. For Google's own rendered view, use URL Inspection in Search Console.",
        ],
        faq: [
          ["Is this the same as Google's URL Inspection tool?", "No. URL Inspection uses the real Googlebot and renders JavaScript, but only works for sites you have verified. This tool works on any public page and shows the raw response to a crawler user agent."],
          ["Why would a crawler get a different page?", "Common causes are bot protection, geo or device redirects, dynamic rendering set up for bots, and caches keyed by user agent. Small differences in size are normal. Different status codes or robots rules are not."],
          ["Is serving bots different content cloaking?", "Showing crawlers substantially different content from users to manipulate rankings is against Google's spam policies. Serving the same content in a pre-rendered form is allowed."],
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
      guide: {
        about: [
          "Strip away the styling, images and scripts and a page is a stream of text in the order it appears in the HTML. That stream is what simple crawlers and the first pass of search engines work from. This tool fetches a page and prints that view, marking headings, list items, links and image alt text.",
          "Read it top to bottom. If the main content comes after hundreds of lines of navigation, or is missing because JavaScript adds it later, you will see it at once. Google does render JavaScript, but rendering can be delayed and not every crawler does it, so content in the raw HTML is the safest.",
        ],
        faq: [
          ["Why is my page almost empty in this view?", "The site builds its content in the browser with JavaScript. Server side rendering or static generation puts the content into the HTML so every crawler can read it."],
          ["Does the order of text in the HTML matter?", "There is no confirmed ranking rule about order. A clear order, with the main heading and content early, helps assistive technology and makes it easier for machines to pick out the main content."],
          ["Why does hidden text appear?", "The tool reads HTML only and does not apply CSS, so menus, accordions and tabs that are hidden on screen are printed in full. Crawlers receive them the same way."],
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
      guide: {
        about: [
          "Content that is in the HTML a server sends can be read by every crawler straight away. Content that JavaScript adds afterwards depends on the crawler rendering the page, which Google does with a possible delay and some other bots do not do. This tool fetches the raw HTML of a page and reports, for each phrase you give it, whether it is there.",
          "Each phrase gets one of three results. In the HTML text means it is readable page text. In the source only means the words exist inside a script, a JSON blob or an attribute, which is typical of frameworks that ship data for later rendering. Not in the raw HTML means it only appears after JavaScript runs, or is not on the page at all.",
        ],
        faq: [
          ["Which phrases should I test?", "The main heading, a sentence from the middle of the main content, prices or stock status on product pages, and anything loaded from an API such as reviews."],
          ["Is text found in the source only a problem?", "It can be. Google can usually render it into the page, but crawlers that do not run JavaScript will not treat data inside a script as page content."],
          ["How do I get content into the raw HTML?", "Use server side rendering, static site generation or pre-rendering in your framework, so the server sends complete HTML and JavaScript only adds interactivity."],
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
      guide: {
        about: [
          "A soft 404 is a page that tells visitors it does not exist while telling crawlers everything is fine, because the server sends status 200 or redirects to the homepage. This tool invents a few addresses that cannot exist on the site, requests them, and checks whether the server answers with a real 404 or 410.",
          "When missing pages return 200, search engines keep crawling and may index endless empty addresses, and Search Console fills with soft 404 reports. The fix is in the server or CMS configuration: unknown URLs should return the 404 status code and still show a friendly error page.",
        ],
        faq: [
          ["Is redirecting all 404s to the homepage bad?", "Yes for SEO. Google has said it treats such redirects as soft 404s, and visitors are confused about why they landed on the homepage. Redirect only when there is a close replacement page."],
          ["Can a custom error page still return 404?", "Yes, and it should. The design of the page and the status code are separate. Serve your branded error page with the 404 status."],
          ["Why does Search Console report soft 404 on a real page?", "Google also applies the label to live pages that look empty or like error pages, such as out of stock products or thin search results. This tool does not test for that case."],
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
      guide: {
        about: [
          "Mixed content is an https page that pulls in some of its files over plain http. Browsers treat that as a hole in the page's security. Scripts, stylesheets and frames loaded over http are blocked outright, which can break layout and features. Images, audio and video are upgraded to https automatically by current browsers and blocked if no https version exists.",
          "This tool fetches a page and lists every http address used for a resource in its HTML and inline CSS, grouped by how browsers treat it. It reads the HTML the server sends, so resources added by JavaScript or requested from inside external stylesheets are not included. The browser console on the live page shows those.",
        ],
        faq: [
          ["Does mixed content affect SEO?", "Indirectly. Blocked scripts and styles can break the page for visitors and for Google's renderer, and a not secure warning costs trust. HTTPS itself is a lightweight ranking signal."],
          ["How do I fix mixed content?", "Change each http address to https. If the other host has no https version, host the file yourself or replace it. A search and replace in the database fixes most cases after an https migration."],
          ["What does upgrade-insecure-requests do?", "It is a Content-Security-Policy directive that tells browsers to request every http resource over https. It is a useful safety net, but fix the source addresses too."],
        ],
      },
    },
    {
      slug: "security-headers-checker", name: "Security Headers Checker", kind: "F", button: "Check security headers",
      lead: "Check a site's HTTP security headers: HSTS, Content-Security-Policy, X-Frame-Options, nosniff, Referrer-Policy and Permissions-Policy.",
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
      guide: {
        about: [
          "Security headers are instructions a server sends with every page that switch on protections built into browsers. HSTS forces https, a Content-Security-Policy limits which scripts may run, X-Frame-Options stops other sites framing your pages, nosniff stops file type guessing, and Referrer-Policy and Permissions-Policy limit what is shared and which device features can be used.",
          "This tool requests a URL, reads the headers of the final response and grades six of them, with the exact header to add for each gap. The headers are usually set in the web server, CDN or hosting configuration, not in the page. A strict Content-Security-Policy needs testing, because it can block scripts your site relies on.",
        ],
        faq: [
          ["Do security headers improve rankings?", "No, not directly. HTTPS is a minor signal, but these headers are about safety. A hacked site with injected spam does lose rankings, and these headers make some attacks harder."],
          ["Which header should I add first?", "X-Content-Type-Options, X-Frame-Options, Referrer-Policy and HSTS are safe to add on almost any https site. Leave Content-Security-Policy for last and roll it out in report-only mode first."],
          ["Is HSTS risky?", "It tells browsers to refuse http for the period you set, so only enable it once every page and subdomain works over https. Start with a short max-age and increase it."],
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
      guide: {
        about: [
          "Text files such as HTML, CSS and JavaScript shrink a great deal when the server compresses them before sending. Gzip is supported everywhere, Brotli usually does a little better, and Zstandard is a newer option. This tool requests a URL the way a browser does, reads the content-encoding header to see which method was used, and compares the transferred size with the full size.",
          "It also requests the same URL asking for no compression, and can test the first eight CSS and JavaScript files the page loads. Sizes are taken from the content-length header. Many servers stream compressed responses without that header, in which case the saving cannot be measured from outside and the tool says so.",
        ],
        faq: [
          ["Is Brotli better than gzip?", "For text files Brotli typically produces smaller output at similar speed, and every current browser accepts it. Gzip is still a good result. No compression is the thing to fix."],
          ["Should images be compressed with gzip?", "No. JPEG, PNG, WebP, AVIF, video and WOFF2 fonts are already compressed, and running gzip on them wastes server time. SVG is text and should be compressed."],
          ["How do I enable compression?", "Most CDNs and hosts have a switch for it. On Apache use mod_deflate or mod_brotli, on Nginx the gzip and brotli directives. Our htaccess generator writes the Apache rules."],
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
      guide: {
        about: [
          "HTTP/2 lets a browser fetch many files over one connection at the same time, and HTTP/3 does the same over QUIC, which copes better with slow or lossy networks. This tool opens a TLS connection to the site and reads which protocol the server picks, which shows whether HTTP/2 is on. It then looks for an h3 entry in the alt-svc response header, which is how servers announce HTTP/3.",
          "Most hosts and every major CDN support HTTP/2 today, so a site still on HTTP/1.1 is usually one setting away from an easy speed gain. HTTP/3 is a smaller improvement. The check covers the host that serves the page, not third party hosts for scripts, fonts or images.",
        ],
        faq: [
          ["Does HTTP/2 help SEO?", "It is not a ranking factor by itself. It makes pages with many files load faster, which helps Core Web Vitals. Googlebot can also crawl over HTTP/2, which uses fewer connections to your server."],
          ["Do I need HTTP/3?", "It is worth turning on if your host or CDN offers it, since browsers fall back to HTTP/2 automatically. It matters most for visitors on mobile networks."],
          ["Why does the tool say HTTP/3 is not advertised when my CDN supports it?", "The feature may be switched off for your site, or the CDN did not send alt-svc on this response. Check the CDN dashboard, then test again."],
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
      guide: {
        about: [
          "Cache headers tell browsers and CDNs how long they may reuse a file without asking the server again. Cache-Control sets the rules, ETag and Last-Modified let a browser check cheaply whether its copy is still current, and Expires is the older way to set a date. This tool requests a URL and translates each directive into plain English.",
          "The usual pattern is a short lifetime for HTML, so edits appear quickly, and a long one for CSS, JavaScript, images and fonts whose file names change when their content does. If you enter a page, the tool also checks the cache lifetime of its first nine static files, which is where most repeat visit speed is won or lost.",
        ],
        faq: [
          ["What is the difference between no-cache and no-store?", "no-cache allows a copy to be stored but requires a check with the server before every use. no-store forbids storing it at all. The names are misleading, so they are often mixed up."],
          ["What Cache-Control should static files have?", "If the file name contains a version or hash, max-age=31536000, immutable is the standard choice. If the name never changes, use a shorter lifetime so updates get through."],
          ["Do cache headers affect SEO?", "They affect speed for returning visitors and server load. Googlebot uses ETag and Last-Modified to send conditional requests, so supporting them can save crawl effort on unchanged pages."],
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
      guide: {
        about: [
          "To a search engine, /about and /about/ are two different addresses. If both load the same page, the site has a duplicate of every page, and links may be split between the two forms. This tool requests both versions of the URL you enter and reports what each one does: loads, redirects to the other, or fails.",
          "The clean setup is one form that answers 200 and a permanent redirect from the other. If both answer 200, a canonical tag that names the same address on both is an acceptable fallback, and the tool checks for that. The homepage is exempt, because browsers treat the bare domain and the domain with a slash as one address.",
        ],
        faq: [
          ["Is it better to have a trailing slash or not?", "Neither is better for SEO. Consistency is what counts: one form everywhere, in redirects, internal links, canonicals and the sitemap."],
          ["Does this matter for file URLs?", "No. Addresses that end in a file name such as page.html or image.png should not have a trailing slash, and servers treat them differently."],
          ["How do I enforce one version?", "Most frameworks and hosts have a trailing slash setting. On Apache or Nginx a rewrite rule can add or remove the slash with a 301."],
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
      guide: {
        about: [
          "Hreflang tags tell search engines which language or regional version of a page to show to which searcher. They are easy to get wrong, because every version must list every other version and the codes must follow two ISO standards. This tool reads the hreflang set on a page, validates each code and then visits the alternate pages to confirm they link back.",
          "A missing return tag is the most common fault: page A names page B, but B does not name A, so the pair is ignored. The tool also flags alternates that redirect, fail, are set to noindex or declare a different canonical. It fetches up to 20 alternates per run and reads the raw HTML, not tags added by JavaScript.",
        ],
        faq: [
          ["What is a return tag?", "If the English page lists the French page as an alternate, the French page must list the English page too. Without that two way confirmation the annotation is ignored for that pair."],
          ["Is en-UK a valid hreflang code?", "No. The country code for the United Kingdom is GB, so the correct value is en-GB. Other frequent mistakes are underscores, as in en_US, and a country used alone, as in hreflang=\"us\"."],
          ["Do I need x-default?", "It is optional. Use it to name the page for searchers whose language you do not cover, typically a global homepage or a language selector."],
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
      guide: {
        about: [
          "Ads.txt is a plain text file at the root of a site that lists the companies allowed to sell its advertising space. Ad buyers read it to avoid counterfeit inventory, so a missing or broken file can reduce demand for a site's ads. This tool fetches the file and checks every line against the IAB Tech Lab format.",
          "Each record has an ad system domain, your account ID with that system, the relationship (DIRECT or RESELLER) and an optional certification ID. The tool counts records by ad system, lists the variables, and shows any line that does not parse with the reason. It validates format only. It cannot confirm that an account ID is really yours, which is checked against each ad system's sellers.json.",
        ],
        faq: [
          ["Where does ads.txt go?", "At the root of the domain, for example https://example.com/ads.txt, served as plain text. Subdomains need their own file unless the root file names them with a subdomain variable."],
          ["What is the difference between DIRECT and RESELLER?", "DIRECT means the site owner controls the account named in the record. RESELLER means another company is authorised to sell the inventory through its own account."],
          ["Does ads.txt affect SEO?", "No. It is an advertising standard and has no effect on rankings. It matters for ad revenue only."],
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
      guide: {
        about: [
          "Anyone can send requests with Googlebot in the user agent, and scrapers often do to slip past firewalls. Google publishes the IP ranges its crawlers use, and its crawler addresses resolve to host names under googlebot.com or google.com. This tool checks an IP against the published range files and runs the reverse and forward DNS lookups Google recommends.",
          "Use it when your logs show heavy Googlebot traffic and you want to know whether it is real before blocking or rate limiting it. An address that passes is safe to allow. An address that fails both tests is not Google, whatever its user agent says, and can be blocked without affecting your search presence.",
        ],
        faq: [
          ["How does Google say to verify Googlebot?", "Two ways: match the IP against the JSON range lists Google publishes, or do a reverse DNS lookup, check the host name ends in googlebot.com, google.com or googleusercontent.com, then confirm with a forward lookup. This tool does both."],
          ["Why is fake Googlebot traffic common?", "Many sites exempt Googlebot from rate limits and paywalls, so scrapers copy its user agent. Verification by IP is the only reliable way to tell them apart."],
          ["Does it verify Bingbot or other crawlers?", "No, only Google's lists are checked. Bing, OpenAI and others publish their own ranges, and the same reverse DNS method works for Bingbot with host names under search.msn.com."],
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
      guide: {
        about: [
          "IndexNow is a protocol for telling search engines the moment a page is added, changed or removed, so they do not have to discover it by crawling. Bing, Yandex, Naver, Seznam and Yep take part, and a submission to one is shared with the others. Google does not take part. This tool creates the key the protocol needs and sends your URLs to the shared IndexNow endpoint.",
          "Ownership is proved with a key file: a text file named after your key, containing the key, at the root of your site. Leave the key field empty to generate one. After you upload the file, enter the key with your URLs and submit. The tool checks that the file is live before sending anything, and tells you exactly what is missing if it is not.",
        ],
        how: ["Enter your website and leave the key empty, then press the button to get a key and its file.", "Upload the file to the root of your site.", "Paste the key, add up to 100 URLs and press the button again."],
        faq: [
          ["Does IndexNow work for Google?", "No. Google has tested the protocol but does not use it. For Google, keep your sitemap current and use URL Inspection in Search Console for important pages."],
          ["Does submitting guarantee indexing?", "No. It guarantees the search engines know the URL changed. They still decide whether and when to crawl and index it."],
          ["How often can I submit?", "Submit when content really changes. Resubmitting unchanged pages has no benefit, and the endpoint answers 429 if you send too many requests."],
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
      guide: {
        about: [
          "Server logs are the only complete record of what crawlers do on a site. Search Console samples and summarises, while the access log lists every request with its time, URL, status code and user agent. This tool reads an Apache or Nginx log in the common or combined format and reports crawler activity: hits per bot, status codes, the URLs fetched most, and requests per day.",
          "It recognises Googlebot, Bingbot, the main AI crawlers such as GPTBot, ClaudeBot and PerplexityBot, SEO tool bots and generic bots. Use it to see whether crawlers spend their visits on pages that matter, how many requests end in errors or redirects, and which AI bots read your content. The file is processed in your browser and never uploaded.",
        ],
        faq: [
          ["Where do I find my access log?", "On most hosts it is in the control panel under Logs or Raw Access. On your own server, look in /var/log/apache2/access.log or /var/log/nginx/access.log. Some managed platforms and CDNs offer log exports instead."],
          ["Which log formats are supported?", "The Apache and Nginx common and combined formats, which are the defaults. Crawler names need the combined format, because the common format has no user agent. JSON logs and CDN specific formats are not parsed."],
          ["Is a hit from Googlebot always really Google?", "No. The user agent can be copied by any scraper. To be certain, check the IP address against Google's published ranges with the Googlebot IP verifier."],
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
      guide: {
        about: [
          "When a site moves to new URLs, every old address needs a 301 redirect to its closest new equivalent, and building that list by hand is slow. This tool compares the words in each old path with the words in each new path and proposes the best match for every old URL, with a score that shows how sure it is.",
          "Identical paths score 100 and identical final slugs score about 90. Weaker matches share only some words and are marked medium or low, so you know which rows to check. Anything under your chosen threshold is left for manual review or sent to a fallback page. Matching runs in your browser, on the URLs alone: it does not fetch pages or compare their content.",
        ],
        faq: [
          ["Where do I get the list of old URLs?", "Combine the old XML sitemap, a crawl of the old site, and the pages with traffic or backlinks from Search Console and your analytics. Our sitemap URL extractor gives you the first list."],
          ["Should unmatched pages redirect to the homepage?", "No. Google treats irrelevant redirects to the homepage as soft 404s. Redirect to the closest category or parent page, or let the old URL return 404 or 410 if nothing comparable exists."],
          ["How do I use the result?", "Download the CSV for review and for your developer, or use the Apache Redirect lines directly in .htaccess. After launch, run the old URLs through a status checker to confirm each one lands on a 200 page in one hop."],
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
      guide: {
        about: [
          "An .htaccess file holds per-folder settings for the Apache web server. A few lines in it handle the technical SEO basics: one preferred address for the site, compressed responses, long lived caching for static files and standard security headers. This tool writes those lines from the options you tick, with comments, ready to paste.",
          "When you choose both https and a host name preference, the rules combine them into one redirect so no request takes two hops. Every block is wrapped in a module check, so a missing Apache module is skipped instead of causing a server error. Test on a staging copy first, and keep a backup: a syntax error in .htaccess takes the whole site down until it is fixed.",
        ],
        faq: [
          ["Where does the .htaccess file go?", "In the root folder of the site, usually public_html or www. The file name starts with a dot and has no extension. Rules apply to that folder and everything below it."],
          ["Does .htaccess work on Nginx?", "No. Nginx ignores it. The same behaviour is set in the Nginx server block with return 301, gzip, expires and add_header directives."],
          ["My site shows a 500 error after adding the rules. Why?", "Usually the host does not allow a directive, or it was pasted inside an existing block. Restore your backup, then add one section at a time to find the line that fails."],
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
      guide: {
        about: [
          "The robots meta tag tells search engines what to do with a page after they fetch it: whether to index it, follow its links, show a snippet, and how large a preview to use. This tool builds the tag from the options you choose and gives you the same instruction as an X-Robots-Tag HTTP header, which is the form you need for PDFs, images and other files that have no HTML head.",
          "The default for every page is index, follow, so a tag is only needed to restrict something. When several directives conflict, search engines apply the most restrictive one. A robots tag only works if the crawler can fetch the page, so never combine noindex with a robots.txt block for the same URL.",
        ],
        faq: [
          ["Where do I put the meta robots tag?", "Inside the head section of the page's HTML. Most CMSs and SEO plugins have a setting per page that writes it for you."],
          ["What is the difference between noindex and nofollow?", "noindex keeps the page itself out of search results. nofollow asks crawlers not to follow the links on it. They are independent, and noindex, follow is a common pairing for pages such as internal search results."],
          ["When should I use X-Robots-Tag?", "For anything that is not an HTML page, and when you want to apply a rule to many files at once from the server configuration. It accepts the same directives as the meta tag."],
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
      guide: {
        about: [
          "The Performance report in Google Search Console can filter queries and pages with a regular expression. It uses RE2, a regex engine that leaves out a few features found elsewhere: lookaheads, lookbehinds and backreferences. A pattern copied from another tool can therefore be rejected. This tester checks your pattern for those features and runs it against sample queries or URLs.",
          "Paste a few real queries from your report, pick the filter type you plan to use, and the table shows which lines would stay in the report. Search Console matches the pattern anywhere in the text unless you anchor it with ^ for the start or $ for the end, and patterns can be up to 4,096 characters long.",
        ],
        faq: [
          ["Why does Search Console reject my regex?", "Most often because it contains a lookahead such as (?!brand). RE2 does not support them. Use the Doesn't match regex option with a simple pattern like brand|brnad instead."],
          ["Is Search Console regex case sensitive?", "Yes by default. Queries are reported in lower case, so write patterns in lower case. For page URLs with capitals, start the pattern with (?i) to ignore case."],
          ["How do I match several words?", "Separate them with a pipe: word1|word2|word3. Wrap them in brackets when combining with anchors, as in ^(how|what|why)."],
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
      guide: {
        about: [
          "Regex filters turn the Search Console Performance report into a segmentation tool: questions only, brand against non-brand, long-tail queries, or one section of the site. Writing the patterns is the hard part, since Search Console uses RE2 syntax and rejects some common constructs. This generator writes working patterns for the most useful segments.",
          "Choose a segment, add your own terms where needed, and paste the result into a Custom (regex) filter. Special characters in your terms are escaped for you. For the opposite segment, such as non-brand queries, use the same pattern with the Doesn't match regex option, because RE2 has no negative lookahead.",
        ],
        faq: [
          ["How do I filter out branded queries?", "Generate the brand pattern with every spelling of your name, then apply it with Doesn't match regex. What remains is your non-brand traffic."],
          ["Where is the regex filter in Search Console?", "Open Performance, click the plus button above the chart, choose Query or Page, then switch the dropdown from Queries containing to Custom (regex)."],
          ["Can I combine two patterns?", "You can add one query filter and one page filter at the same time. To combine conditions on the same dimension, join the alternatives with a pipe in one pattern."],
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
      guide: {
        about: [
          "Crawl budget is the number of URLs a search engine is willing and able to fetch from a site in a given time. This calculator divides your page count by the crawl requests you receive each day to estimate how long one full pass of the site takes, and shows how that changes when part of the crawl is spent on things other than your indexable pages.",
          "Take the daily request figure from the Crawl stats report in Search Console, or from your server logs. The share that reaches indexable pages is an estimate you can refine from the same report, which splits requests by file type and response code. The result is an average: in practice crawlers revisit important pages often and leave weak ones for months.",
        ],
        faq: [
          ["Do small sites need to worry about crawl budget?", "Generally no. Google states that crawl budget is mainly a concern for very large sites, or large sites whose content changes rapidly. If new pages are indexed within days, crawling is not your constraint."],
          ["What wastes crawl budget?", "Faceted navigation and parameter URLs, duplicate pages, redirect chains, soft 404s, expired pages still linked internally, and slow server responses that make the crawler back off."],
          ["How can I increase my crawl rate?", "You cannot set it directly. Faster and more reliable server responses raise the capacity side, and more demand comes from content that is popular and changes. Removing waste makes the existing budget go further."],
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
      guide: {
        about: [
          "A URL packs several pieces of information into one line: the protocol, the host with any subdomain, an optional port, the path to the page, query parameters and a fragment. This tool separates them, decodes percent-encoded characters, lists each query parameter with its value and marks the ones that are only there for tracking.",
          "It also flags the things that tend to cause duplicate content or broken links: capital letters in the path, encoded spaces, repeated parameters and tracking tags. The registrable domain is worked out with a short list of common two-part suffixes such as co.uk, so unusual suffixes may be split differently.",
        ],
        faq: [
          ["What is the difference between a query string and a fragment?", "The query string, after the question mark, is sent to the server and can change the page. The fragment, after the hash, stays in the browser and usually just scrolls to a section. Search engines ignore fragments for indexing."],
          ["Are URLs case sensitive?", "The protocol and host are not. The path and query usually are, depending on the server, so /About and /about can load different pages or one can be a 404."],
          ["Do tracking parameters hurt SEO?", "They create extra addresses for the same page. A canonical tag pointing to the clean URL tells search engines to combine them, which is why every page should have one."],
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
      guide: {
        about: [
          "URLs can only carry a limited set of characters. Anything else, such as spaces, accented letters, non-Latin scripts and symbols with a special meaning, is written as a percent sign followed by two hexadecimal digits for each byte of its UTF-8 form. A space becomes %20 and é becomes %C3%A9. This tool converts in both directions, one line at a time.",
          "There are two encoding modes because they answer different needs. Encoding a value escapes everything reserved, which is right for text placed inside a query parameter. Encoding a full URL keeps the slashes, question mark and ampersands that hold the address together and only escapes characters that are never allowed.",
        ],
        faq: [
          ["What is the difference between %20 and + for a space?", "%20 is valid everywhere in a URL. The plus sign means a space only inside a query string submitted from a form. In a path, a plus is a literal plus. Tick the option if your text comes from form data."],
          ["Why do I see %25 in my URL?", "%25 is an encoded percent sign. It appears when an already encoded URL is encoded again, turning %20 into %2520. Decode twice to recover the original, and fix the code that encodes twice."],
          ["Should URLs with non-English characters be encoded?", "Browsers and servers encode them automatically, and search engines understand both forms. Use the encoded form in sitemaps, redirects and anywhere a tool expects plain ASCII."],
        ],
      },
      privacy: "Text is converted in your browser. Nothing is sent to our server.",
    },
    {
      slug: "url-list-cleaner", name: "URL List Cleaner", kind: "C",
      lead: "Clean a list of URLs in one pass: remove duplicates, strip tracking parameters and fragments, normalise case and trailing slashes, and sort.",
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
      guide: {
        about: [
          "URL lists exported from crawlers, analytics, backlink tools and spreadsheets are full of near duplicates: the same page with and without tracking tags, with a fragment, in http and https, with different capitalisation of the domain. This tool normalises every line by the rules you choose and removes the duplicates that remain.",
          "It recognises the common tracking parameters, including utm tags, gclid, fbclid and msclkid, and can strip only those or every parameter. Lines that are not web addresses are set aside and listed separately. Everything runs in your browser, so large lists are handled quickly and nothing is uploaded.",
        ],
        faq: [
          ["Which parameters count as tracking?", "The utm family, click identifiers from Google, Meta, Microsoft, TikTok, LinkedIn and X, and tags from common email and analytics platforms such as HubSpot, Mailchimp and Matomo. Parameters that can change page content, like page or color, are kept."],
          ["Is it safe to lower-case the path?", "Only if you know the site treats paths as case insensitive. On most servers a different case is a different URL, so the option is off by default."],
          ["Does it check whether the URLs work?", "No. It only tidies the text. Paste the clean list into the HTTP status code checker to test the addresses."],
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
