/* SEO suite: page speed and performance tools. Contract in seo-suite/README.md. */
(function (PA) {
  "use strict";
  var P = PA.P, fmt = PA.fmt, esc = PA.esc, TEST_URL = "https://passivearray.com/";
  var URLF = { id: "url", label: "Page URL", type: "url", placeholder: "https://example.com/" };
  var STRAT = { id: "strategy", label: "Device", type: "select", half: true, value: "mobile", options: [["mobile", "Mobile"], ["desktop", "Desktop"]] };
  var num = function (s, d) { var n = parseFloat(String(s === undefined || s === null ? "" : s).replace(/,/g, "")); return isNaN(n) ? d : n; };
  var kb = function (n) { return n === null || n === undefined || isNaN(n) ? "Unknown" : PA.bytes(Math.round(n)); };
  var needUrl = function (raw) { var u = PA.url(raw); if (!u) throw new Error(String(raw || "").trim() ? "That does not look like a web address." : "Enter a page address first, for example example.com."); return u; };

  /* ---------- PageSpeed Insights and Chrome UX Report ---------- */
  function psi(ctx, url, strategy) {
    ctx.progress("Running Lighthouse. This takes 10 to 40 seconds.");
    var busy = function (msg) { if (!/quota|rate|429|too many/i.test(String(msg))) throw new Error(msg || "PageSpeed Insights did not answer. Try again in a minute."); return { busy: [{ verdict: ["warn", "Daily limit reached", "Google PageSpeed Insights has stopped accepting tests from this site for today. Try again tomorrow."] }, { note: "You can run the same test directly at pagespeed.web.dev in the meantime." }] }; };
    return ctx.up("psi", { url: url, strategy: strategy || "mobile" }).then(function (d) { if (!d || d.ok === false) return busy((d && d.error) || ""); return d; }, function (e) { return busy(e && e.message); });
  }
  var grade = function (s) { return s === null || s === undefined ? "warn" : s >= 90 ? "ok" : s >= 50 ? "warn" : "bad"; };
  var LAB = [["largest-contentful-paint", "Largest Contentful Paint"], ["total-blocking-time", "Total Blocking Time"], ["cumulative-layout-shift", "Cumulative Layout Shift"], ["first-contentful-paint", "First Contentful Paint"], ["speed-index", "Speed Index"], ["server-response-time", "Server response time"]];
  // metric, label, good up to, poor above, unit, PSI field key, CrUX key
  var CWV = [["LCP", "Largest Contentful Paint", 2500, 4000, "ms", "LARGEST_CONTENTFUL_PAINT_MS", "largest_contentful_paint"], ["INP", "Interaction to Next Paint", 200, 500, "ms", "INTERACTION_TO_NEXT_PAINT", "interaction_to_next_paint"], ["CLS", "Cumulative Layout Shift", 0.1, 0.25, "", "CUMULATIVE_LAYOUT_SHIFT_SCORE", "cumulative_layout_shift"], ["FCP", "First Contentful Paint", 1800, 3000, "ms", "FIRST_CONTENTFUL_PAINT_MS", "first_contentful_paint"], ["TTFB", "Time to First Byte", 800, 1800, "ms", "EXPERIMENTAL_TIME_TO_FIRST_BYTE", "experimental_time_to_first_byte"]];
  var show = function (m, val) { return m[4] === "ms" ? (val >= 1000 ? (val / 1000).toFixed(2) + " s" : Math.round(val) + " ms") : (+val).toFixed(2); };
  var rate = function (m, val) { return val <= m[2] ? { badge: "ok", text: "Good" } : val <= m[3] ? { badge: "warn", text: "Needs improvement" } : { badge: "bad", text: "Poor" }; };
  var target = function (m) { return m[4] === "ms" ? (m[2] >= 1000 ? m[2] / 1000 + " s" : m[2] + " ms") + " or less" : m[2] + " or less"; };
  /* fieldRows(values{LCP: n}) -> table rows + pass flag for the three Core Web Vitals */
  function fieldRows(vals) {
    var rows = [], core = { n: 0, good: 0 };
    CWV.forEach(function (m, i) { var x = vals[m[0]]; if (x === undefined || x === null || isNaN(x)) return; var r = rate(m, x); if (i < 3) { core.n++; if (r.text === "Good") core.good++; } rows.push([m[1] + " (" + m[0] + ")", show(m, x), r, target(m), i < 3 ? "Core Web Vital" : "Supporting"]); });
    return { rows: rows, core: core };
  }
  var fromPsiField = function (f) { var o = {}; if (!f) return o; CWV.forEach(function (m) { var x = f[m[5]]; if (x && x.p75 !== undefined && x.p75 !== null) o[m[0]] = m[0] === "CLS" ? x.p75 / 100 : x.p75; }); return o; };
  var fromCrux = function (rec) { var o = {}; var ms = (rec && rec.metrics) || {}; CWV.forEach(function (m) { var x = ms[m[6]]; if (x && x.percentiles && x.percentiles.p75 !== undefined) o[m[0]] = parseFloat(x.percentiles.p75); }); return o; };
  function cwvBlocks(vals, scopeLabel, source) {
    var f = fieldRows(vals);
    if (!f.rows.length) return null;
    return [
      { stats: CWV.slice(0, 3).filter(function (m) { return vals[m[0]] !== undefined; }).map(function (m) { return [m[0], show(m, vals[m[0]]), rate(m, vals[m[0]]).text]; }) },
      { verdict: f.core.n < 3 ? ["warn", "Partial data", "Not all three Core Web Vitals have enough real-user data. " + f.core.good + " of " + f.core.n + " available are good."] : f.core.good === 3 ? ["ok", "Passes", "All three Core Web Vitals are good for real visitors (" + scopeLabel + ")."] : ["bad", "Fails", (3 - f.core.good) + " of 3 Core Web Vitals miss the good threshold (" + scopeLabel + ")."] },
      { title: "Real-user data, 75th percentile, " + scopeLabel, csv: "core-web-vitals.csv", table: { head: ["Metric", "Value", "Rating", "Good is", "Role"], rows: f.rows } },
      { note: source + " The figures are the 75th percentile over the previous 28 days: three in four visits did at least this well." },
    ];
  }

  /* ---------- pure text minifiers ---------- */
  function minCss(css) {
    var keep = [], s = String(css).replace(/("(?:[^"\\\n]|\\.)*"|'(?:[^'\\\n]|\\.)*')/g, function (m) { keep.push(m); return "\u0001" + (keep.length - 1) + "\u0001"; });
    s = s.replace(/\/\*[\s\S]*?\*\//g, function (m) { return /^\/\*!/.test(m) ? m : ""; })
      .replace(/\s+/g, " ").replace(/\s*([{};,>~])\s*/g, "$1").replace(/\s*:\s*/g, function (m, off, str) { return ":"; })
      .replace(/;}/g, "}").replace(/(^|[\s:,(])0(?:px|em|rem|pt|vh|vw)(?=[;\s,)}])/g, "$10").replace(/(^|[\s:,(])0\.(\d+)/g, "$1.$2").trim();
    // selectors need the space before a pseudo-class back: "a :hover" is rare, but " :" inside selectors was collapsed with declarations; restore descendant combinator before ":" is not recoverable, so only collapse inside blocks
    return s.replace(/\u0001(\d+)\u0001/g, function (m, i) { return keep[+i]; });
  }
  // CSS: collapse ":" spacing only inside declaration blocks, so "a :hover" style selectors survive
  function minCssSafe(css) {
    var keep = [], s = String(css).replace(/("(?:[^"\\\n]|\\.)*"|'(?:[^'\\\n]|\\.)*')/g, function (m) { keep.push(m); return "\u0001" + (keep.length - 1) + "\u0001"; });
    s = s.replace(/\/\*[\s\S]*?\*\//g, function (m) { return /^\/\*!/.test(m) ? m : ""; }).replace(/\s+/g, " ");
    var out = "", depthDecl = false, buf = "";
    var flushSel = function (t) { return t.replace(/\s*([,>~+])\s*/g, "$1").replace(/\s*\{\s*/g, "{").trim(); };
    var flushDecl = function (t) { return t.replace(/\s*:\s*/g, ":").replace(/\s*;\s*/g, ";").replace(/\s*,\s*/g, ",").replace(/(^|[\s:,(])0(?:px|em|rem|pt)(?=[;\s,)]|$)/g, "$10").replace(/(^|[\s:,(-])0\.(\d)/g, "$1.$2").replace(/;+$/, "").trim(); };
    for (var i = 0; i < s.length; i++) {
      var ch = s.charAt(i);
      if (ch === "{") { var sel = flushSel(buf); buf = ""; out += sel + "{"; depthDecl = !/^@(media|supports|container|layer|keyframes|-webkit-keyframes|document|scope|starting-style)\b/i.test(sel) && !/^(from|to|\d+%)/i.test("") ; if (/^@(media|supports|container|layer|document|scope)\b/i.test(sel) || /^@(-webkit-)?keyframes\b/i.test(sel)) depthDecl = false; }
      else if (ch === "}") { out += (depthDecl ? flushDecl(buf) : flushSel(buf)) + "}"; buf = ""; depthDecl = false; }
      else buf += ch;
    }
    out += buf.trim();
    return out.replace(/\s*;\s*}/g, "}").replace(/\u0001(\d+)\u0001/g, function (m, k) { return keep[+k]; }).trim();
  }
  void minCss;
  function minHtml(html, o) {
    o = o || {};
    var keep = [], stash = function (m) { keep.push(m); return "\u0001" + (keep.length - 1) + "\u0001"; };
    var s = String(html).replace(/<(pre|textarea)\b[\s\S]*?<\/\1\s*>/gi, stash);
    s = s.replace(/<script\b([^>]*)>([\s\S]*?)<\/script\s*>/gi, function (m, a, body) { return stash("<script" + a.replace(/\s+/g, " ").replace(/\s+$/, "") + ">" + (o.inline && !/type\s*=\s*["']?(?!text\/javascript|module|application\/javascript)[^"'\s>]+/i.test(a) ? minJsLight(body) : /application\/(ld\+)?json/i.test(a) && o.inline ? minJson(body) : body.trim()) + "</script>"); });
    s = s.replace(/<style\b([^>]*)>([\s\S]*?)<\/style\s*>/gi, function (m, a, body) { return stash("<style" + a + ">" + (o.inline ? minCssSafe(body) : body.trim()) + "</style>"); });
    if (o.comments !== false) s = s.replace(/<!--(?!\[if|<!|>)[\s\S]*?-->/g, "");
    s = s.replace(/\s+/g, " ").replace(/>\s+</g, function (m) { return o.aggressive ? "><" : "> <"; });
    // whitespace next to block-level tags is never rendered, so it is always safe to drop
    s = s.replace(/\s*(<\/?(?:html|head|body|title|meta|link|base|script|style|div|section|article|main|header|footer|nav|aside|h[1-6]|p|ul|ol|li|dl|dt|dd|table|thead|tbody|tfoot|tr|td|th|form|fieldset|figure|figcaption|blockquote|hr|br|option|select|noscript|template|picture|source|svg)\b[^>]*>)\s*/gi, "$1");
    return s.replace(/\u0001(\d+)\u0001/g, function (m, i) { return keep[+i]; }).trim();
  }
  function minJson(t) { try { return JSON.stringify(JSON.parse(t)); } catch (e) { return String(t).trim(); } }
  /* Conservative JS minifier used when terser is unavailable: strips comments and indentation, keeps line breaks. */
  function minJsLight(js) {
    var s = String(js), out = "", i = 0, n = s.length, last = "";
    var regexOk = function () { return last === "" || /[=(,:;!&|?{}\[\n+\-*%<>~^]/.test(last) || /(?:^|[^\w$])(?:return|typeof|case|in|of|delete|void|throw|new)$/.test(out.slice(-12)); };
    while (i < n) {
      var c = s.charAt(i), d = s.charAt(i + 1);
      if (c === "/" && d === "/") { while (i < n && s.charAt(i) !== "\n") i++; continue; }
      if (c === "/" && d === "*") { var e = s.indexOf("*/", i + 2), cm = s.slice(i, e < 0 ? n : e + 2); if (/^\/\*[!@]/.test(cm)) out += cm; i = e < 0 ? n : e + 2; continue; }
      if (c === '"' || c === "'" || c === "`") { var j = i + 1; while (j < n) { var x = s.charAt(j); if (x === "\\") { j += 2; continue; } if (x === c) break; if (c !== "`" && x === "\n") break; j++; } out += s.slice(i, j + 1); i = j + 1; last = c; continue; }
      if (c === "/" && regexOk()) { var k = i + 1, cls = false, ok = false; while (k < n) { var y = s.charAt(k); if (y === "\\") { k += 2; continue; } if (y === "\n") break; if (y === "[") cls = true; else if (y === "]") cls = false; else if (y === "/" && !cls) { ok = true; break; } k++; } if (ok) { k++; while (k < n && /[a-z]/i.test(s.charAt(k))) k++; out += s.slice(i, k); i = k; last = "/"; continue; } }
      out += c; if (!/\s/.test(c)) last = c; else if (c === "\n") last = "\n"; i++;
    }
    return out.split("\n").map(function (l) { return l.replace(/^\s+|\s+$/g, ""); }).filter(Boolean).join("\n");
  }
  function minSvg(svg, dp, o) {
    o = o || {};
    var s = String(svg).replace(/<\?xml[\s\S]*?\?>/g, "").replace(/<!DOCTYPE[\s\S]*?>/gi, "").replace(/<!--[\s\S]*?-->/g, "");
    if (o.meta !== false) s = s.replace(/<(metadata|title|desc|sodipodi:namedview)\b[\s\S]*?<\/\1\s*>/gi, o.keepTitle ? function (m, t) { return /^title$/i.test(t) ? m : ""; } : "").replace(/<(sodipodi:[\w-]+|inkscape:[\w-]+)\b[^>]*\/>/gi, "");
    s = s.replace(/\s+(?:inkscape|sodipodi|sketch|xmlns:(?:inkscape|sodipodi|dc|cc|rdf|sketch|svg))(?::[\w-]+)?\s*=\s*("[^"]*"|'[^']*')/gi, "")
      .replace(/\s+(?:xml:space|data-name|enable-background|version)\s*=\s*("[^"]*"|'[^']*')/gi, "")
      .replace(/\s+(?:id)\s*=\s*"(?:Layer_\d+|svg\d+|path\d+|g\d+|rect\d+|circle\d+)"/gi, "");
    var r = function (x) { var f = parseFloat(x); if (isNaN(f)) return x; var t = String(+f.toFixed(dp)); return t.replace(/^(-?)0\./, "$1."); };
    s = s.replace(/\b(d|points|transform|viewBox|x|y|x1|x2|y1|y2|cx|cy|r|rx|ry|width|height|stroke-width|opacity|fill-opacity|stroke-opacity|offset)="([^"]*)"/g, function (m, a, val) { if (!/\d\.\d/.test(val)) return m; var t = val.replace(/-?\d*\.\d+(?:e[-+]?\d+)?/gi, r); if (a === "d" || a === "points") t = t.replace(/\s*,\s*/g, ",").replace(/\s+/g, " ").replace(/ ?([a-zA-Z]) ?/g, "$1").replace(/ -/g, "-").replace(/,-/g, "-"); return a + '="' + t.trim() + '"'; });
    s = s.replace(/<g>\s*<\/g>/g, "").replace(/\s+[\w:-]+=""/g, "").replace(/>\s+</g, "><").replace(/\s{2,}/g, " ").replace(/\s+(\/?>)/g, "$1");
    return s.trim();
  }
  /* ico([{ size, bytes: Uint8Array of a PNG }]) -> Uint8Array of an .ico file */
  function ico(list) {
    var head = 6 + 16 * list.length, total = head + list.reduce(function (a, p) { return a + p.bytes.length; }, 0), out = new Uint8Array(total), dv = new DataView(out.buffer), off = head;
    dv.setUint16(0, 0, true); dv.setUint16(2, 1, true); dv.setUint16(4, list.length, true);
    list.forEach(function (p, i) { var b = 6 + i * 16; out[b] = p.size >= 256 ? 0 : p.size; out[b + 1] = p.size >= 256 ? 0 : p.size; out[b + 2] = 0; out[b + 3] = 0; dv.setUint16(b + 4, 1, true); dv.setUint16(b + 6, 32, true); dv.setUint32(b + 8, p.bytes.length, true); dv.setUint32(b + 12, off, true); out.set(p.bytes, off); off += p.bytes.length; });
    return out;
  }

  /* ---------- browser-only image helpers ---------- */
  var hasCanvas = function () { return typeof document !== "undefined" && typeof Image !== "undefined" && !!document.createElement; };
  function loadImg(src) { return new Promise(function (res, rej) { var i = new Image(); i.onload = function () { res(i); }; i.onerror = function () { rej(new Error("That file is not an image the browser can open.")); }; i.src = src; }); }
  function render(img, w, h, o) {
    o = o || {};
    var c = document.createElement("canvas"); c.width = Math.max(1, Math.round(w)); c.height = Math.max(1, Math.round(h));
    var g = c.getContext("2d"); g.imageSmoothingEnabled = true; g.imageSmoothingQuality = "high";
    if (o.bg) { g.fillStyle = o.bg; g.fillRect(0, 0, c.width, c.height); }
    var sw = img.naturalWidth || img.width, sh = img.naturalHeight || img.height;
    if (o.fit === "cover") { var k = Math.max(c.width / sw, c.height / sh), cw = c.width / k, chh = c.height / k; g.drawImage(img, (sw - cw) / 2, (sh - chh) / 2, cw, chh, 0, 0, c.width, c.height); }
    else if (o.fit === "contain") { var k2 = Math.min(c.width / sw, c.height / sh), dw = sw * k2, dh = sh * k2; g.drawImage(img, (c.width - dw) / 2, (c.height - dh) / 2, dw, dh); }
    else g.drawImage(img, 0, 0, c.width, c.height);
    return c;
  }
  var EXT = { "image/jpeg": "jpg", "image/png": "png", "image/webp": "webp" };
  var baseName = function (n) { return String(n || "image").replace(/\.[a-z0-9]{2,5}$/i, "").replace(/[^\w.-]+/g, "-") || "image"; };
  var dl = function (blob, name, label) { return '<a class="btn" download="' + esc(name) + '" href="' + esc(URL.createObjectURL(blob)) + '">' + esc(label || "Download") + "</a>"; };
  var NO_FILE = function (what) { return { note: "Choose " + what + " above. Files are processed in your browser and are not uploaded." }; };
  var IMG_FIELD = function (multi) { return { id: "files", label: multi ? "Images" : "Image", hint: multi ? "JPG, PNG or WebP, up to 20 at once" : "JPG, PNG, WebP or SVG", type: "file", accept: "image/*", multiple: !!multi, as: "dataurl" }; };
  /* Shared runner for compress and convert: each file -> canvas -> blob, with a results table and download buttons. */
  function batch(v, pick) {
    var files = (v.files || []).slice(0, 20);
    if (!files.length) return Promise.resolve(NO_FILE("one or more images"));
    if (!hasCanvas()) return Promise.resolve({ note: "Image tools run in a web browser." });
    var rows = [], links = [], before = 0, after = 0, i = 0;
    var next = function () {
      if (i >= files.length) return Promise.resolve();
      var f = files[i++];
      return loadImg(f.text).then(function (img) {
        var o = pick(f, img), k = o.maxW && img.naturalWidth > o.maxW ? o.maxW / img.naturalWidth : 1, c = render(img, img.naturalWidth * k, img.naturalHeight * k, { bg: o.mime === "image/jpeg" ? "#ffffff" : null });
        return PA.blobOf(c, o.mime, o.q).then(function (b) {
          var name = baseName(f.name) + (o.suffix || "") + "." + EXT[o.mime], kept = b.size < f.size || o.always;
          before += f.size; after += kept ? b.size : f.size;
          rows.push([f.name, c.width + " x " + c.height, kb(f.size), kb(b.size), f.size ? (b.size < f.size ? "-" + Math.round((1 - b.size / f.size) * 100) + "%" : "+" + Math.round((b.size / f.size - 1) * 100) + "%") : "", kept ? { html: dl(b, name, "Download") } : "Already smaller; keep the original"]);
        }, function (e) { rows.push([f.name, "", kb(f.size), "", "", e.message]); });
      }, function (e) { rows.push([f.name, "", kb(f.size), "", "", e.message]); }).then(next);
    };
    return next().then(function () {
      return [
        { stats: [["Files", files.length], ["Before", kb(before)], ["After", kb(after)], ["Saved", before ? Math.round((1 - after / before) * 100) + "%" : "0%"]] },
        { title: "Results", table: { head: ["File", "Pixels", "Before", "After", "Change", "Download"], rows: rows } },
        { note: "Everything happens in your browser; the images are never uploaded. " + (links.length ? "" : "Download each file from the table.") },
      ];
    });
  }

  var VENDORS = [[/googletagmanager\.com/, "Google Tag Manager", "Tag manager"], [/google-analytics\.com|\/gtag\/js/, "Google Analytics", "Analytics"], [/googlesyndication\.com|doubleclick\.net|googleadservices\.com|adservice\.google/, "Google Ads and AdSense", "Advertising"], [/google\.com\/recaptcha|gstatic\.com\/recaptcha/, "Google reCAPTCHA", "Security"], [/maps\.googleapis\.com|maps\.google\.com/, "Google Maps", "Maps"], [/fonts\.googleapis\.com|fonts\.gstatic\.com/, "Google Fonts", "Fonts"], [/youtube\.com|ytimg\.com/, "YouTube", "Video"], [/connect\.facebook\.net|facebook\.com\/tr/, "Meta Pixel", "Advertising"], [/static\.hotjar\.com|hotjar\.com/, "Hotjar", "Analytics"], [/clarity\.ms/, "Microsoft Clarity", "Analytics"], [/bat\.bing\.com/, "Microsoft Ads", "Advertising"], [/snap\.licdn\.com|linkedin\.com/, "LinkedIn Insight", "Advertising"], [/analytics\.tiktok\.com/, "TikTok Pixel", "Advertising"], [/pinimg\.com|pinterest\.com/, "Pinterest", "Advertising"], [/platform\.twitter\.com|ads-twitter\.com|x\.com/, "X (Twitter)", "Social"], [/widget\.intercom\.io|intercomcdn\.com/, "Intercom", "Chat"], [/js\.hs-scripts\.com|hubspot\.com|hs-analytics\.net|hsforms\.net|hs-banner\.com/, "HubSpot", "Marketing"], [/js\.stripe\.com/, "Stripe", "Payments"], [/paypal\.com|paypalobjects\.com/, "PayPal", "Payments"], [/cdn\.shopify\.com|shopifycloud\.com/, "Shopify", "Platform"], [/klaviyo\.com/, "Klaviyo", "Marketing"], [/chimpstatic\.com|mailchimp\.com|list-manage\.com/, "Mailchimp", "Marketing"], [/client\.crisp\.chat/, "Crisp", "Chat"], [/embed\.tawk\.to/, "Tawk.to", "Chat"], [/js\.driftt\.com|drift\.com/, "Drift", "Chat"], [/zdassets\.com|zendesk\.com/, "Zendesk", "Chat"], [/tidio\.co/, "Tidio", "Chat"], [/optimizely\.com/, "Optimizely", "Testing"], [/use\.typekit\.net/, "Adobe Fonts", "Fonts"], [/cookiebot\.com|consent\.cookiebot/, "Cookiebot", "Consent"], [/onetrust\.com|cookielaw\.org/, "OneTrust", "Consent"], [/iubenda\.com/, "iubenda", "Consent"], [/trustpilot\.com/, "Trustpilot", "Reviews"], [/calendly\.com/, "Calendly", "Booking"], [/wistia\.(com|net)/, "Wistia", "Video"], [/vimeo\.com|vimeocdn\.com/, "Vimeo", "Video"], [/cdn\.segment\.com/, "Segment", "Analytics"], [/mixpanel\.com|mxpnl\.com/, "Mixpanel", "Analytics"], [/amplitude\.com/, "Amplitude", "Analytics"], [/plausible\.io/, "Plausible", "Analytics"], [/usefathom\.com/, "Fathom", "Analytics"], [/va\.vercel-scripts\.com|vercel-insights\.com/, "Vercel Analytics", "Analytics"], [/static\.cloudflareinsights\.com/, "Cloudflare Web Analytics", "Analytics"], [/challenges\.cloudflare\.com/, "Cloudflare Turnstile", "Security"], [/sentry\.io|sentry-cdn\.com/, "Sentry", "Monitoring"], [/newrelic\.com|nr-data\.net/, "New Relic", "Monitoring"], [/datadoghq/, "Datadog", "Monitoring"], [/cdn\.jsdelivr\.net/, "jsDelivr", "CDN library"], [/unpkg\.com/, "unpkg", "CDN library"], [/cdnjs\.cloudflare\.com/, "cdnjs", "CDN library"], [/code\.jquery\.com/, "jQuery CDN", "CDN library"], [/ajax\.googleapis\.com/, "Google Hosted Libraries", "CDN library"], [/kit\.fontawesome\.com|use\.fontawesome\.com/, "Font Awesome", "Fonts"], [/squarespace(-cdn)?\.com|sqspcdn\.com/, "Squarespace", "Platform"], [/wixstatic\.com|parastorage\.com/, "Wix", "Platform"], [/wp\.com|gravatar\.com/, "WordPress.com services", "Platform"], [/addthis\.com|sharethis\.com/, "Share buttons", "Social"], [/disqus\.com/, "Disqus", "Comments"], [/tally\.so|typeform\.com|jotform\.com/, "Form embed", "Forms"], [/lemonsqueezy\.com|gumroad\.com|paddle\.com/, "Checkout", "Payments"]];
  var vendor = function (u) { for (var i = 0; i < VENDORS.length; i++) if (VENDORS[i][0].test(u)) return VENDORS[i]; return null; };
  var imgFormat = function (type, src) { var t = String(type || "").toLowerCase(), m = /image\/(avif|webp|jpeg|jpg|png|gif|svg|x-icon|bmp)/.exec(t); if (m) return ({ jpeg: "JPEG", jpg: "JPEG", png: "PNG", gif: "GIF", webp: "WebP", avif: "AVIF", svg: "SVG", "x-icon": "ICO", bmp: "BMP" })[m[1]]; var e = /\.(avif|webp|jpe?g|png|gif|svg|ico|bmp)(?:[?#]|$)/i.exec(src || ""); return e ? e[1].toUpperCase().replace("JPG", "JPEG") : "Unknown"; };

  PA.add("speed", [
    {
      slug: "pagespeed-checker", name: "PageSpeed Checker", kind: "A", button: "Test page speed",
      lead: "Run a Google Lighthouse test on any page, on mobile or desktop, and get its performance, SEO, accessibility and best practices scores with the top fixes.",
      fields: [URLF, STRAT], test: { url: TEST_URL },
      run: function (v, ctx) {
        var u = needUrl(v.url);
        return psi(ctx, u.toString(), v.strategy).then(function (d) {
          if (d.busy) return d.busy;
          var s = d.scores || {}, a = d.audits || {}, lab = LAB.filter(function (m) { return a[m[0]]; }).map(function (m) { var x = a[m[0]]; return [m[1], x.displayValue || "Not measured", x.score === null || x.score === undefined ? "" : { badge: grade(x.score * 100), text: x.score >= 0.9 ? "Good" : x.score >= 0.5 ? "Needs improvement" : "Poor" }]; });
          var opps = Object.keys(a).filter(function (k) { var x = a[k]; return x && x.score !== null && x.score !== undefined && x.score < 0.9 && (x.savingsMs > 0 || x.savingsBytes > 0); }).map(function (k) { return a[k]; }).sort(function (x, y) { return (y.savingsMs || 0) - (x.savingsMs || 0) || (y.savingsBytes || 0) - (x.savingsBytes || 0); });
          var field = cwvBlocks(fromPsiField(d.field), "this page", "From the Chrome UX Report.") || cwvBlocks(fromPsiField(d.originField), "whole site", "From the Chrome UX Report. This page has too few visits for its own data, so the figures cover the whole site.");
          var out = [
            { stats: [["Performance", s.performance === null || s.performance === undefined ? "n/a" : s.performance], ["SEO", s.seo === undefined || s.seo === null ? "n/a" : s.seo], ["Accessibility", s.accessibility === undefined || s.accessibility === null ? "n/a" : s.accessibility], ["Best practices", s["best-practices"] === undefined || s["best-practices"] === null ? "n/a" : s["best-practices"]]] },
            { verdict: s.performance === null || s.performance === undefined ? ["warn", "No score", "Lighthouse did not return a performance score for " + d.url + " on " + d.strategy + ". The other results below may still help; run the test again."] : [grade(s.performance), s.performance >= 90 ? "Fast" : s.performance >= 50 ? "Needs work" : "Slow", "Lighthouse performance score of " + s.performance + " out of 100 on " + d.strategy + " for " + d.url + "."] },
            { title: "Lab measurements (" + d.strategy + ")", table: { head: ["Metric", "Value", "Rating"], rows: lab } },
            { title: "Biggest opportunities", empty: "Lighthouse found no significant savings.", csv: "pagespeed-opportunities.csv", table: { head: ["Fix", "Estimated time saved", "Estimated bytes saved"], rows: opps.slice(0, 12).map(function (x) { return [x.title, x.savingsMs ? Math.round(x.savingsMs) + " ms" : "", x.savingsBytes ? kb(x.savingsBytes) : ""]; }) } },
          ];
          if (field) out.push({ title: "What real visitors experienced", text: "Lab scores come from one simulated load. The figures below come from real Chrome users." }, field[1], field[2]);
          else out.push({ note: "No real-user data is available for this page or site; it needs more Chrome visitors to appear in the Chrome UX Report." });
          out.push({ note: "Tested with Lighthouse " + (d.lighthouse || "") + " through Google PageSpeed Insights. Lab scores vary by a few points between runs, and mobile tests simulate a mid-range phone on a slow connection." });
          return out;
        });
      },
      guideUpdated: "December 2026 against the Lighthouse performance scoring documentation and the Lighthouse 13 release notes on developer.chrome.com, the PageSpeed Insights documentation, web.dev guidance on optimising LCP and CLS, and Google Search Central documentation on page experience",
      guide: {
        about: [
          "The PageSpeed Checker is a free Passive Array tool, with no sign-up, that tests how fast one web page loads and what slows it down. Enter a URL and the PageSpeed Checker asks Google PageSpeed Insights to run Lighthouse on the page, then shows four Lighthouse category scores out of 100 (Performance, SEO, Accessibility and Best practices), the lab measurements behind the performance score, and up to 12 fixes ranked by the time or data Lighthouse estimates they would save.",
          "Each result comes from one simulated page load. Google's PageSpeed Insights documentation says the mobile test emulates a mid-tier phone (it names the Moto G4) on a mobile network, and the desktop test emulates a desktop computer on a wired connection. A test takes 10 to 40 seconds while Lighthouse loads the page, and the Lighthouse version used is printed under the result.",
          "When Google has enough real-user data, the PageSpeed Checker also shows what actual Chrome visitors experienced over the previous 28 days, for the tested page or, when the page alone has too few visits, for the whole site. Lab and field figures answer different questions; the sections below explain when to trust each one.",
          "The PageSpeed Checker tests one public URL at a time; the Bulk PageSpeed Checker on Passive Array compares up to five. Pages behind a login, on localhost, on a private network or on a non-standard port cannot be tested. SEO, Accessibility and Best practices appear as scores only, without the audits behind them, so run the full report at pagespeed.web.dev when you need those. Results are cached for up to five minutes, each connection can run 40 slow checks an hour, and Google PageSpeed Insights caps how many tests it accepts from this site each day. When that cap is hit the result says Daily limit reached: try again tomorrow, or run the same test at pagespeed.web.dev.",
        ],
        how: [
          "Type the page address into Page URL. You can leave out https://, which the tool adds for you.",
          "Choose Mobile or Desktop under Device. Mobile is selected by default; test it first, then Desktop if you need both.",
          "Press Test page speed and keep the tab open until the scores appear.",
          "Read the verdict and the Lab measurements table, then work down Biggest opportunities from the top. That table can be downloaded or copied as CSV for whoever will make the changes.",
          "After a fix goes live, wait five minutes, test again two or three times and compare the typical score rather than a single run.",
        ],
        sections: [
          {
            h: "How do you read a PageSpeed result?",
            p: [
              "A PageSpeed Checker result has four parts: the category scores, the lab measurements, the biggest opportunities and, when Google has the data, what real visitors experienced. The four tiles at the top are Lighthouse category scores, which Lighthouse's scoring documentation puts in three bands: 90 to 100 is good, 50 to 89 needs improvement and 0 to 49 is poor. The verdict line applies the same bands to the Performance score and labels them Fast, Needs work and Slow.",
              "The performance score is a weighted average of five lab metrics, not a load time. Lighthouse's scoring documentation gives these weights for Lighthouse 10, and the Lighthouse 13 release notes (October 2025) say performance scoring did not change: Total Blocking Time 30%, Largest Contentful Paint 25%, Cumulative Layout Shift 25%, First Contentful Paint 10% and Speed Index 10%. Those first three metrics carry 80% of the score, so fixes that cut main-thread blocking, speed up the largest element and stop layout shifts move the score most.",
              "The Lab measurements table lists Largest Contentful Paint, Total Blocking Time, Cumulative Layout Shift, First Contentful Paint, Speed Index and Server response time, each with Lighthouse's rating for that metric: Good when its Lighthouse metric score is 0.9 or higher, Needs improvement from 0.5, and Poor below 0.5. Server response time is a separate Lighthouse audit and does not feed the performance score.",
              "Biggest opportunities lists up to 12 audits that did not pass and for which Lighthouse estimates a saving, sorted by time saved and then by bytes. The savings are estimates for the simulated load, so use the order as a to-do list rather than a promise of how many seconds you will gain.",
              "The last part, What real visitors experienced, gives a verdict on real-user data (Passes, Fails or Partial data) and a table of each metric at the 75th percentile over the previous 28 days, labelled this page or whole site. The verdict is Passes only when all three Core Web Vitals, LCP, INP and CLS, are good, and a value between good and poor is rated Needs improvement. If neither the page nor the site has enough Chrome traffic, a short note appears there instead. The thresholds match Google's PageSpeed Insights documentation:",
            ],
            list: [
              "Largest Contentful Paint (LCP), Core Web Vital: good at 2.5 s or less, poor above 4 s.",
              "Interaction to Next Paint (INP), Core Web Vital: good at 200 ms or less, poor above 500 ms.",
              "Cumulative Layout Shift (CLS), Core Web Vital: good at 0.1 or less, poor above 0.25.",
              "First Contentful Paint (FCP), supporting: good at 1.8 s or less, poor above 3 s.",
              "Time to First Byte (TTFB), supporting: good at 800 ms or less, poor above 1.8 s.",
            ],
          },
          {
            h: "How do you improve a low PageSpeed score?",
            p: [
              "Fix the rows at the top of Biggest opportunities first: most slow pages share a handful of causes, and the seven below cover most of what Lighthouse flags. Audit names change between Lighthouse versions, and Lighthouse 13 replaced many older audits with insight audits, so match each row to the nearest item here.",
            ],
            list: [
              "Render-blocking CSS or JavaScript: inline the small amount of CSS the first screen needs, load the rest later, and add defer or async to scripts that are not needed for the first paint.",
              "Heavy images: serve each image close to the size it is displayed at, compress it, and use a modern format such as WebP. The Image Compressor and WebP Converter on Passive Array do both without uploading anything.",
              "A slow Largest Contentful Paint: web.dev's LCP guide says the LCP resource should be discoverable from the HTML source, that the LCP image should never be lazy-loaded, and that fetchpriority=high is worth adding to it.",
              "Unused JavaScript and CSS: remove plugins and libraries the page does not use, split bundles by template, and load widgets only on the pages that show them.",
              "A long Total Blocking Time: break long scripts into smaller tasks and hold back tag managers, chat widgets and similar third-party code until the main content is usable.",
              "Layout shift: web.dev's CLS guide says to include width and height on images and videos, or reserve their space with CSS aspect-ratio, and to reserve room for ads, embeds and banners that arrive late.",
              "Slow server response: cache the HTML at the server or a CDN so it is not built from scratch on every request.",
            ],
          },
          {
            h: "What is the difference between the PageSpeed score and Core Web Vitals?",
            p: [
              "The PageSpeed score is lab data from one simulated load, while Core Web Vitals are field data from real Chrome users over the previous 28 days. Both appear in PageSpeed Insights, so they are easy to mix up. The Lighthouse score comes from one load, one emulated device and fixed network conditions. The field section shows Core Web Vitals from the Chrome UX Report, which the PageSpeed Insights documentation calls a historical report of how the URL has performed. The same documentation warns that the two sets of values may differ.",
              "The lab is still where you debug, because a lab test can be repeated and shows the cause. Lab tests have blind spots, though. Lighthouse loads the page without tapping or clicking anything, so its table has no Interaction to Next Paint figure; Total Blocking Time, the time the main thread was blocked from responding to input during load, is the closest thing it offers. web.dev also notes that lab tools may not show the full Cumulative Layout Shift, because in the field CLS covers the whole life of the page.",
              "Google's page experience documentation says Core Web Vitals are used by its ranking systems, that good results do not guarantee a top ranking, and that Google Search still shows the most relevant content even when page experience is sub-par; it says nothing about the Lighthouse score. To see the real-user figures for a whole site or one page, on phones or desktop, use the Core Web Vitals Checker on Passive Array.",
            ],
          },
        ],
        faq: [
          ["What is a good PageSpeed score?", "A PageSpeed score of 90 to 100 is good. Lighthouse rates 90 to 100 as good, 50 to 89 as needs improvement and 0 to 49 as poor, for the Performance score and for the SEO, Accessibility and Best practices scores alike."],
          ["Why is my mobile PageSpeed score lower than desktop?", "The mobile test emulates a mid-tier phone on a mobile network, while the desktop test emulates a desktop computer on a wired connection, according to Google's PageSpeed Insights documentation. The same page therefore usually scores lower on Mobile. Test both and fix Mobile first."],
          ["Does the PageSpeed score affect Google rankings?", "Not as such. Google's documentation says Core Web Vitals, measured from real users, are used by its ranking systems, and that it still shows the most relevant content even when page experience is poor. Treat the Lighthouse score as the tool that helps you improve those real-user numbers."],
          ["Why does my PageSpeed score change every time I run it?", "Each run loads the page afresh. Lighthouse's documentation says most of the variation is not caused by Lighthouse but by changing conditions such as ads, A/B tests and network routing. Run the test a few times and go by the typical result."],
          ["Why is there no real-user section for my page?", "Real-user figures come from the Chrome UX Report, which only includes pages and sites that are publicly discoverable and popular enough. When the page has too little data the PageSpeed Checker shows the whole site instead; when the site has too little as well, you get a note in place of the section."],
        ],
      },
    },
    {
      slug: "bulk-pagespeed-checker", name: "Bulk PageSpeed Checker", kind: "A", button: "Test all pages",
      lead: "Run Google Lighthouse on up to five pages at once, on mobile or desktop, and compare their performance scores, LCP, TBT, CLS and FCP side by side.",
      fields: [{ id: "urls", label: "Page URLs", hint: "one per line, up to five; each test takes 10 to 40 seconds", type: "textarea", rows: 5, placeholder: "https://example.com/\nhttps://example.com/pricing/" }, STRAT],
      test: { urls: TEST_URL + "\nhttps://passivearray.com/pricing/" },
      run: function (v, ctx) {
        var list = PA.uniq(PA.lines(v.urls).map(function (l) { var u = PA.url(l); return u ? u.toString() : ""; }).filter(Boolean));
        if (!list.length) throw new Error("Enter at least one page address.");
        var over = list.length > 5; list = list.slice(0, 5);
        var done = 0;
        ctx.progress("Running Lighthouse on " + list.length + " pages. This takes up to a minute.");
        return PA.pool(list, 3, function (u) { return ctx.up("psi", { url: u, strategy: v.strategy || "mobile" }).then(function (d) { ctx.progress("Tested " + (++done) + " of " + list.length); if (!d || d.ok === false) return { url: u, error: (d && d.error) || "No answer" }; return d; }, function (e) { ctx.progress("Tested " + (++done) + " of " + list.length); return { url: u, error: e.message }; }); }).then(function (res) {
          var ok = res.filter(function (r) { return !r.error; }), val = function (r, k) { var a = (r.audits || {})[k]; return a ? a.displayValue || "" : ""; };
          var rows = res.map(function (r) { if (r.error) return [{ href: r.url }, { badge: "bad", text: "Failed" }, r.error.slice(0, 120), "", "", "", ""]; var p = r.scores.performance; return [{ href: r.url }, { badge: grade(p), text: p === null || p === undefined ? "n/a" : String(p) }, val(r, "largest-contentful-paint"), val(r, "total-blocking-time"), val(r, "cumulative-layout-shift"), val(r, "first-contentful-paint"), r.scores.seo === null || r.scores.seo === undefined ? "" : r.scores.seo]; });
          var scores = ok.map(function (r) { return r.scores.performance; }).filter(function (x) { return typeof x === "number"; });
          return [
            { stats: [["Pages tested", ok.length + " of " + list.length], ["Average score", scores.length ? Math.round(scores.reduce(function (a, b) { return a + b; }, 0) / scores.length) : "n/a"], ["Lowest", scores.length ? Math.min.apply(null, scores) : "n/a"], ["Highest", scores.length ? Math.max.apply(null, scores) : "n/a"]] },
            over ? { note: "Only the first five URLs were tested." } : null,
            { title: "Results (" + (v.strategy || "mobile") + ")", csv: "bulk-pagespeed.csv", table: { head: ["Page", "Performance", "LCP", "TBT", "CLS", "FCP", "SEO score"], rows: rows } },
            ok.length > 1 ? { title: "Performance score", bars: ok.map(function (r) { return [new URL(r.url).pathname || "/", r.scores.performance || 0, r.scores.performance === null || r.scores.performance === undefined ? "n/a" : String(r.scores.performance)]; }) } : null,
            { note: "Test one page of each template (home, category, product, article) rather than many pages of the same kind; pages built from the same template usually share the same problems." },
          ];
        });
      },
      guideUpdated: "December 2026 against the Lighthouse performance scoring and Total Blocking Time documentation on developer.chrome.com and the PageSpeed Insights documentation",
      guide: {
        about: [
          "The Bulk PageSpeed Checker is a free Passive Array tool, with no sign-up, that runs Google Lighthouse on up to five web pages in one go and lines up the results in one table. Each page gets a full Lighthouse test through Google PageSpeed Insights, on Mobile or Desktop, and the table shows its Performance score out of 100, four lab metrics (Largest Contentful Paint, Total Blocking Time, Cumulative Layout Shift and First Contentful Paint) and its Lighthouse SEO score.",
          "The Bulk PageSpeed Checker runs three Lighthouse tests at a time, and each test takes 10 to 40 seconds, so a batch of five pages takes up to about a minute. When the batch is done, four tiles sum it up: pages tested (for example 4 of 5), the average Performance score, the lowest score and the highest score. A bar chart of the Performance scores by page path appears when two or more pages were tested.",
          "Speed problems usually belong to a page template rather than to one page, because pages built from the same template load the same scripts, stylesheets and image layout. Testing one page of each template side by side shows which template is slow, which a single test of the home page can miss.",
          "The Bulk PageSpeed Checker reports lab data from one simulated load per page. Google's PageSpeed Insights documentation says the mobile test emulates a mid-tier phone (the Moto G4) on a mobile network and the desktop test emulates a desktop computer on a wired connection. For the list of fixes on one page, or for real-user Core Web Vitals, use the PageSpeed Checker on Passive Array.",
        ],
        how: [
          "Paste up to five page addresses into Page URLs, one per line. You can leave out https://, which the tool adds. Repeated addresses are tested once, lines that are not web addresses are skipped, and if you paste more than five, only the first five are tested.",
          "Choose Mobile or Desktop under Device. Mobile is selected by default; every page in the batch is tested on the same device.",
          "Press Test all pages and keep the tab open. A progress line counts the pages as each test finishes.",
          "Read the four summary tiles, then the Results table, where each Performance score is marked with Lighthouse's three bands: 90 to 100, 50 to 89 and 0 to 49.",
          "Download the table as bulk-pagespeed.csv or copy it for whoever will make the changes, then test the slowest page alone in the PageSpeed Checker to see its fixes.",
        ],
        sections: [
          {
            h: "How do you read the Bulk PageSpeed Checker results?",
            p: [
              "The Bulk PageSpeed Checker's Results table has one row per page and is labelled with the device tested, for example Results (mobile). The columns are the page address, the Performance score, the LCP, TBT, CLS and FCP values as Lighthouse displays them (such as 2.1 s, 150 ms or 0.05), and the Lighthouse SEO score.",
              "Lighthouse's performance scoring documentation puts every score in three bands: 90 to 100 is good, 50 to 89 needs improvement and 0 to 49 is poor. The Performance score is a weighted average of five lab metrics, not a load time; the documentation gives the weights as Total Blocking Time 30%, Largest Contentful Paint 25%, Cumulative Layout Shift 25%, First Contentful Paint 10% and Speed Index 10%. Speed Index is part of the score but has no column in the table.",
              "The Average score tile is the plain average of the Performance scores of the pages that were tested, rounded to a whole number. It is not weighted by traffic, so one slow page with few visitors pulls the average down as much as a slow home page.",
              "A page whose test fails gets a row marked Failed, with the first 120 characters of the error, and the other pages are still shown. The Pages tested tile counts only the pages that worked, and the average, lowest and highest scores ignore the failed ones.",
            ],
          },
          {
            h: "What do LCP, TBT, CLS and FCP mean in a PageSpeed test?",
            p: [
              "LCP, TBT, CLS and FCP are the four Lighthouse lab metrics the Bulk PageSpeed Checker shows for each page. Together with Speed Index they make up the Performance score. The thresholds quoted below are the Core Web Vitals thresholds from Google's PageSpeed Insights documentation, which apply to real-user data at the 75th percentile; a single lab run is only a guide to them.",
            ],
            list: [
              "Largest Contentful Paint (LCP): the time until the largest image or text block in the first screen is painted. Real-user LCP is good at 2.5 seconds or less and poor above 4 seconds. LCP carries 25% of the Performance score.",
              "Total Blocking Time (TBT): the total time the page was blocked from responding to input during load. Lighthouse adds up the part beyond 50 milliseconds of every long task between First Contentful Paint and Time to Interactive; its documentation rates a mobile TBT of up to 200 milliseconds as fast and over 600 milliseconds as slow. TBT carries 30% of the score, the most of any metric, and is the lab stand-in for Interaction to Next Paint, which Lighthouse cannot measure because it does not tap or click.",
              "Cumulative Layout Shift (CLS): how much visible content moves unexpectedly while the page loads. Real-user CLS is good at 0.1 or less and poor above 0.25. CLS carries 25% of the score.",
              "First Contentful Paint (FCP): the time until the first text or image is painted. Real-user FCP is good at 1.8 seconds or less and poor above 3 seconds. FCP carries 10% of the score.",
              "SEO score: a separate Lighthouse category, scored 0 to 100, that checks basic search readiness such as whether the page can be indexed and has a title and a meta description. The SEO score plays no part in the Performance score.",
            ],
          },
          {
            h: "Which pages should you test together?",
            p: [
              "Test one page of each template the site uses, on the same device: the home page, a category or listing page, a product or service page and a blog post or article, plus the landing page that brings in the most visitors. Five pages fit in one batch of the Bulk PageSpeed Checker.",
              "Pages built from the same template usually share the same problems, so testing five blog posts tells you less than testing five different templates. Once the slow template is found, fix it once and every page built from it improves.",
              "To compare a page before and after a change, run the same address on the same device two or three times and compare the typical score, not one run.",
            ],
          },
          {
            h: "Why do Bulk PageSpeed Checker scores change between runs?",
            p: [
              "Each Lighthouse run loads the page afresh, so scores move by a few points between runs. Lighthouse's performance scoring documentation says a lot of that variability is not caused by Lighthouse but by changing conditions such as A/B tests, changes in the ads served and network routing.",
              "The device matters more than the run. The mobile test emulates a mid-tier phone on a mobile network and the desktop test a desktop computer on a wired connection, according to Google's PageSpeed Insights documentation, so the same page usually scores lower on Mobile. Compare pages only within the same device.",
              "Results from Google PageSpeed Insights are cached for up to five minutes, so testing the same page again straight away can return the same result. Wait five minutes after a fix goes live before you test again.",
            ],
          },
          {
            h: "What can the Bulk PageSpeed Checker not tell you?",
            p: [
              "The Bulk PageSpeed Checker compares lab scores; it does not explain them. Its limits:",
            ],
            list: [
              "Five pages per batch. Run the tool again for more pages.",
              "No fixes and no real-user data. The table has no list of opportunities and no Chrome UX Report figures; the PageSpeed Checker and the Core Web Vitals Checker on Passive Array show those for one page or site.",
              "Two of the four Lighthouse categories. Accessibility and Best practices scores are not shown.",
              "Public pages only. Pages behind a login, on localhost or on a private network cannot be tested.",
              "Usage limits. Each page in a batch counts as one of the 40 data-heavy requests one connection can make per hour across the Passive Array SEO suite, and Google PageSpeed Insights caps how many tests it accepts from this site each day. When either limit is reached, the affected rows show Failed with the reason.",
              "Rankings. Google's page experience documentation says Core Web Vitals measured from real users are used by its ranking systems; it says nothing about the Lighthouse score itself.",
            ],
          },
        ],
        faq: [
          ["How many pages can the Bulk PageSpeed Checker test at once?", "The Bulk PageSpeed Checker tests up to five pages per batch. If you paste more, only the first five are tested and a note says so; run the tool again for the rest."],
          ["Why did one page show Failed?", "A Failed row means Google PageSpeed Insights could not test that page, or a usage limit was reached. Common causes are a page that does not load or blocks automated visitors, a private or login-only address, and the daily PageSpeed Insights cap. The error text in the row gives the reason."],
          ["Should I test Mobile or Desktop?", "Test Mobile first. The mobile test emulates a mid-tier phone on a mobile network, so it shows problems that a desktop test on a wired connection hides. Test Desktop as a second batch if desktop visitors matter to the site."],
          ["Does a low PageSpeed score hurt Google rankings?", "Not directly. Google's documentation says Core Web Vitals, measured from real users, are used by its ranking systems, and that it still shows the most relevant content even when page experience is poor. A low Lighthouse score is a sign that real-user Core Web Vitals may be poor too, so check them with the Core Web Vitals Checker."],
          ["What is a good PageSpeed score?", "A Performance score of 90 to 100 is good. Lighthouse rates 90 to 100 as good, 50 to 89 as needs improvement and 0 to 49 as poor, and the Bulk PageSpeed Checker marks each page's score with the same bands."],
        ],
      },
    },
    {
      slug: "core-web-vitals-checker", name: "Core Web Vitals Checker", kind: "A", button: "Check Core Web Vitals",
      lead: "Check whether a page or a whole site passes Core Web Vitals, using real-user LCP, INP and CLS from Google's Chrome UX Report, on phones or desktop.",
      fields: [URLF, { id: "scope", label: "Check", type: "select", half: true, value: "origin", options: [["origin", "Whole site"], ["url", "This page only"]] }, { id: "form", label: "Device", type: "select", half: true, value: "PHONE", options: [["PHONE", "Phones"], ["DESKTOP", "Desktop"], ["", "All devices"]] }],
      test: { url: "https://www.wikipedia.org/" },
      run: function (v, ctx) {
        var u = needUrl(v.url), label = (v.scope === "url" ? "this page" : "whole site") + (v.form === "PHONE" ? ", phones" : v.form === "DESKTOP" ? ", desktop" : "");
        var none = [{ verdict: ["warn", "No data", "The Chrome UX Report has no real-user data for " + (v.scope === "url" ? "this page" : u.origin) + ". Only sites and pages with enough Chrome visitors are included."] }, { note: v.scope === "url" ? "Try checking the whole site instead of this page." : "Use the PageSpeed checker for lab measurements instead." }];
        return ctx.up("crux", { url: u.toString(), scope: v.scope, form: v.form }).then(null, function (e) { return { ok: false, code: "unavailable", error: e && e.message }; }).then(function (d) {
          if (d && d.ok === false) {
            // Fall back to the field data PageSpeed Insights returns, which needs no key.
            return psi(ctx, u.toString(), v.form === "DESKTOP" ? "desktop" : "mobile").then(function (p) {
          if (p.busy) return p.busy;
              var f = v.scope === "url" ? p.field : p.originField, b = cwvBlocks(fromPsiField(f), (v.scope === "url" ? "this page" : "whole site") + (v.form === "DESKTOP" ? ", desktop" : ", phones"), "From the Chrome UX Report, through PageSpeed Insights.");
              return b || none;
            });
          }
          if (!d || d.ok === false) throw new Error((d && d.error) || "The Chrome UX Report did not answer.");
          if (!d.found) return none;
          var b = cwvBlocks(fromCrux(d.record), label, "From the Chrome UX Report.");
          if (!b) return none;
          var cp = d.record.collectionPeriod, day = function (x) { return x ? x.year + "-" + ("0" + x.month).slice(-2) + "-" + ("0" + x.day).slice(-2) : ""; };
          if (cp) b.push({ note: "Collection period: " + day(cp.firstDate) + " to " + day(cp.lastDate) + "." });
          return b;
        });
      },
      guideUpdated: "December 2026 against web.dev's Core Web Vitals and optimisation guides and its INP launch notes, the Chrome UX Report methodology and API documentation, the PageSpeed Insights documentation and Google Search Central documentation on Core Web Vitals and page experience",
      guide: {
        about: [
          "The Core Web Vitals Checker is a free Passive Array tool, with no sign-up, that tells you whether real Chrome visitors find a site, or one page of it, fast and stable enough to pass Google's Core Web Vitals. The Core Web Vitals Checker asks Google's Chrome UX Report (CrUX) for the 75th percentile of the three Core Web Vitals: Largest Contentful Paint (LCP), which web.dev describes as measuring loading performance, Interaction to Next Paint (INP), which measures interactivity, and Cumulative Layout Shift (CLS), which measures visual stability.",
          "A site or page passes Core Web Vitals when its LCP is 2.5 seconds or less, its INP is 200 milliseconds or less and its CLS is 0.1 or less. web.dev advises judging each metric at the 75th percentile of page loads and treating a page as passing only when all three meet that target. The checker also reports First Contentful Paint (FCP) and Time to First Byte (TTFB), two supporting metrics that help explain a slow LCP but play no part in the pass or fail.",
          "In the normal case the Core Web Vitals Checker loads and simulates nothing. The figures describe what Chrome users actually experienced over a rolling 28-day window, and the Chrome UX Report API documentation says that data is refreshed once a day. Re-running the check the same day will therefore not change the answer; only changes to the site, felt by visitors over the following weeks, will.",
          "The Core Web Vitals Checker reads one address per check. A site or page that is new or gets few Chrome visitors has no Chrome UX Report record, so the answer is No data rather than a guess. Chrome UX Report answers are kept for up to an hour, and one visitor can make 40 requests an hour across the data-heavy tools in the Passive Array SEO suite. For a lab test of a page with no field data, use the PageSpeed Checker on Passive Array.",
        ],
        how: [
          "Enter the site or page address in Page URL.",
          "Under Check, keep Whole site to see the origin, meaning every page on that exact protocol and host name, or pick This page only for the URL you typed. https://www.example.com and https://example.com are separate origins.",
          "Under Device, choose Phones, Desktop or All devices. Phones is the default.",
          "Press Check Core Web Vitals and read the tiles, the verdict and the table. The table can be saved as CSV.",
          "If the answer is No data, try Whole site instead of one page, or run the PageSpeed Checker for lab measurements.",
        ],
        sections: [
          {
            h: "How do you read the Core Web Vitals result?",
            p: [
              "A Core Web Vitals Checker result has three parts: one tile for each Core Web Vital with its rating, a verdict of Passes, Fails or Partial data, and a table of every available metric at the 75th percentile. Each tile rates its metric Good, Needs improvement or Poor. The bands follow web.dev and the PageSpeed Insights documentation: LCP turns poor above 4 seconds, INP above 500 milliseconds and CLS above 0.25, with needs improvement in between.",
              "The verdict has three outcomes. Passes means all three Core Web Vitals are good. Fails says how many of the three miss the good threshold. Partial data means the Chrome UX Report lacked enough data for at least one metric, so the Core Web Vitals Checker will not call a pass. PageSpeed Insights handles that case differently: its documentation says a page with too little INP data can pass on LCP and CLS alone, so the two tools can disagree on a site with few interactions.",
              "The table lists each metric with its 75th percentile value, its rating, the good threshold and its role, Core Web Vital or Supporting. The two supporting metrics use the same three bands: First Contentful Paint is good up to 1.8 seconds and poor beyond 3 seconds, and Time to First Byte is good up to 800 milliseconds and poor beyond 1.8 seconds. When the figures come straight from the Chrome UX Report API, a note under the table gives the collection period, the dates the 28 days run between.",
              "The 75th percentile means three in four visits did at least this well. A poor LCP at that point does not mean every visitor waits that long; it means at least a quarter of visits did.",
            ],
          },
          {
            h: "How do you fix a failing Core Web Vital?",
            p: [
              "Start with the metric the verdict names as Poor, because each Core Web Vital has its own causes. These are the first things web.dev's optimisation guides point to for each one.",
            ],
            list: [
              "LCP: make sure the main image or heading is in the HTML the server sends rather than added later by JavaScript, never lazy-load the LCP image, consider fetchpriority=high on it, and shorten the time to first byte. Smaller images in a modern format also cut the download.",
              "INP: find the scripts that run when people tap, click or type, break long tasks into smaller ones so the browser can respond between them, and keep the DOM lean, since web.dev notes that large DOMs make each rendering update more expensive.",
              "CLS: put width and height attributes on images and videos, or reserve their space with CSS aspect-ratio, hold space for ads, embeds and banners that load late, and animate with transform instead of properties that push other elements around.",
              "TTFB, when that supporting metric is poor: cache the HTML at the server or a CDN and cut out redirects before the final page.",
            ],
          },
          {
            h: "What is the difference between the Core Web Vitals Checker and the PageSpeed Checker?",
            p: [
              "The Core Web Vitals Checker shows whether real visitors are getting a good experience, and the PageSpeed Checker helps find out why they are not. The PageSpeed Checker runs Lighthouse once on an emulated device and gives a lab score with a list of fixes; the Core Web Vitals Checker runs no test and reports field data only. The PageSpeed Insights documentation explains that lab and field values may differ because the lab data comes from one device and a fixed set of network conditions.",
              "The lab and field split explains most puzzling results. A page can score well in Lighthouse yet fail Core Web Vitals, for example when visitors use slower phones than the emulated one, or when layout shifts happen after load, which web.dev says lab tools may not capture. Lighthouse also does not tap or click anything during its test, so INP only appears in field data.",
              "Each Chrome UX Report figure covers the 28 days up to its collection date, so a fix shows up gradually and its full effect takes about four weeks to appear; the Core Web Vitals History tool on Passive Array charts the change week by week, and Google Search Console's Core Web Vitals report shows the same field data for sites you have verified. If Passive Array cannot reach the Chrome UX Report API, the Core Web Vitals Checker falls back to the field data PageSpeed Insights returns. That takes longer, because PageSpeed Insights runs a full test, All devices is then reported as phones, and no collection period note is shown.",
            ],
          },
        ],
        faq: [
          ["What are the Core Web Vitals thresholds?", "Good is an LCP of 2.5 seconds or less, an INP of 200 milliseconds or less and a CLS of 0.1 or less, each taken at the 75th percentile. Poor starts above 4 seconds, 500 milliseconds and 0.25 respectively."],
          ["Why is there no Core Web Vitals data for my site?", "The Chrome UX Report has no record for your site or page. The Chrome UX Report only includes pages and origins that are publicly discoverable and popular enough, and it only collects from Chrome users who have usage statistics reporting on and browsing history synced without a sync passphrase. Chrome on iOS does not contribute. New and low-traffic sites often have no record, and a single page has less data than its whole site."],
          ["How much do Core Web Vitals affect Google rankings?", "Core Web Vitals are used by Google's ranking systems, but they do not outrank relevance. Google's page experience documentation says there is no single page experience signal, that Google still shows the most relevant content when the experience is sub-par, and that good scores do not guarantee a top position."],
          ["What happened to First Input Delay?", "Interaction to Next Paint replaced First Input Delay as a Core Web Vital on March 12, 2024. web.dev explains that FID only measured the input delay of the first interaction, while INP covers click, tap and keyboard interactions throughout the visit, up to the next frame being painted."],
          ["Should I check the whole site or one page?", "Start with Whole site. Origins are more likely to have enough data, and the result reflects all templates together. Switch to This page only for an important landing page, provided it gets enough traffic to have its own record."],
        ],
      },
    },
    {
      slug: "core-web-vitals-history", name: "Core Web Vitals History", kind: "A", button: "Show history",
      lead: "Chart how a site's or a page's real-user LCP, INP and CLS have changed week by week over about six months, from Google's Chrome UX Report.",
      fields: [URLF, { id: "scope", label: "Check", type: "select", half: true, value: "origin", options: [["origin", "Whole site"], ["url", "This page only"]] }, { id: "form", label: "Device", type: "select", half: true, value: "PHONE", options: [["PHONE", "Phones"], ["DESKTOP", "Desktop"], ["", "All devices"]] }],
      test: { url: "https://www.wikipedia.org/" },
      run: function (v, ctx) {
        var u = needUrl(v.url);
        return ctx.up("crux", { url: u.toString(), scope: v.scope, form: v.form, history: "1" }).then(null, function (e) { return { ok: false, error: e && e.message }; }).then(function (d) {
          if (d && d.ok === false) return [{ verdict: ["warn", "Not available", "Core Web Vitals history is not available on this site right now."] }, { note: "The history comes from Google's Chrome UX Report API, which this site cannot reach at the moment. The Core Web Vitals checker still shows the current figures." }];
          if (!d.found || !d.record) return [{ verdict: ["warn", "No data", "The Chrome UX Report has no history for " + (v.scope === "url" ? "this page" : u.origin) + "."] }];
          var rec = d.record, periods = (rec.collectionPeriods || []).map(function (p) { var x = p.lastDate; return x ? x.year + "-" + ("0" + x.month).slice(-2) + "-" + ("0" + x.day).slice(-2) : ""; }), out = [], stats = [], rows = periods.map(function (p) { return [p]; });
          CWV.forEach(function (m) {
            var ts = rec.metrics && rec.metrics[m[6]] && rec.metrics[m[6]].percentilesTimeseries, s = ts && ts.p75s;
            if (!s) return;
            var vals = s.map(function (x) { return x === null || x === undefined || x === "NaN" ? null : parseFloat(x); }), have = vals.filter(function (x) { return x !== null && !isNaN(x); });
            if (!have.length) return;
            var first = have[0], last = have[have.length - 1], ch = first ? (last - first) / first * 100 : 0;
            stats.push([m[0] + " now", show(m, last), (Math.abs(ch) < 1 ? "no change" : (ch > 0 ? "+" : "") + ch.toFixed(0) + "% over the period") + ", " + rate(m, last).text.toLowerCase()]);
            if (CWV.indexOf(m) < 3) out.push({ title: m[1] + ", 75th percentile by week", bars: vals.map(function (x, i) { return [periods[i] || String(i + 1), x === null || isNaN(x) ? 0 : x, x === null || isNaN(x) ? "No data" : show(m, x)]; }) });
            vals.forEach(function (x, i) { if (rows[i]) rows[i].push(x === null || isNaN(x) ? "" : show(m, x)); });
          });
          if (!stats.length) return [{ verdict: ["warn", "No data", "The record contains no metric history."] }];
          var heads = ["Week ending"].concat(CWV.filter(function (m) { var ts = rec.metrics && rec.metrics[m[6]] && rec.metrics[m[6]].percentilesTimeseries; return ts && ts.p75s && ts.p75s.some(function (x) { return x !== null && x !== "NaN"; }); }).map(function (m) { return m[0]; }));
          return [{ stats: stats }].concat(out, [{ title: "All weeks", csv: "core-web-vitals-history.csv", table: { head: heads, rows: rows.filter(function (r) { return r.length === heads.length; }) } }, { note: "Each point is the 75th percentile over the 28 days ending that week, from the Chrome UX Report. Lower is better for every metric. Because each point covers 28 days, a fix shows up gradually over about a month." }]);
        });
      },
      guideUpdated: "December 2026 against the Chrome UX Report History API and CrUX Vis documentation on developer.chrome.com and the PageSpeed Insights documentation",
      guide: {
        about: [
          "The Core Web Vitals History is a free Passive Array tool, with no sign-up, that charts how a site's or a page's real-user Core Web Vitals have changed week by week. The Core Web Vitals History asks Google's Chrome UX Report (CrUX) History API for the 75th percentile of Largest Contentful Paint (LCP), Interaction to Next Paint (INP) and Cumulative Layout Shift (CLS) in each of the last 25 weekly collection periods, which is about six months. The Chrome UX Report History API documentation says 25 periods is the default.",
          "Each weekly point covers the previous 28 days of Chrome visits, so neighbouring points overlap. The Chrome UX Report History API documentation says the history is updated each Monday at around 04:00 UTC and holds data up to the Saturday before. The date shown for each week is the last day of its 28-day window.",
          "A single Core Web Vitals reading tells you where a site stands today; the history shows whether it is getting better or worse and in which week a change began. That is how you link a slowdown to a release, a new third-party script or a redesign, or confirm that a fix worked.",
          "The Core Web Vitals History also reports two supporting metrics when the Chrome UX Report has them: First Contentful Paint (FCP) and Time to First Byte (TTFB). The figures are field data from real Chrome users; nothing is loaded or simulated.",
        ],
        how: [
          "Enter the site or page address in Page URL.",
          "Under Check, keep Whole site to chart the origin, meaning every page on that exact protocol and host name, or pick This page only for the URL you typed. https://www.example.com and https://example.com are separate origins.",
          "Under Device, choose Phones, Desktop or All devices. Phones is the default.",
          "Press Show history and read the tiles, the three weekly charts and the All weeks table. The table can be downloaded as core-web-vitals-history.csv or copied.",
          "To check a fix, find the first week after the release date and follow the line for the next four weeks; the full effect shows about 28 days after the change went live.",
        ],
        sections: [
          {
            h: "How do you read the Core Web Vitals History results?",
            p: [
              "A Core Web Vitals History result has three parts: a tile for each metric, a weekly bar chart for each of the three Core Web Vitals, and an All weeks table. Each tile, such as LCP now, shows the latest weekly value, the change in percent between the first and the last week with data (or no change when the difference is under 1%), and the latest rating.",
              "Lower is better for every metric, so a negative change is an improvement. The ratings follow the thresholds in Google's PageSpeed Insights documentation, with Needs improvement between Good and Poor:",
            ],
            list: [
              "Largest Contentful Paint (LCP), Core Web Vital: good at 2.5 s or less, poor above 4 s.",
              "Interaction to Next Paint (INP), Core Web Vital: good at 200 ms or less, poor above 500 ms.",
              "Cumulative Layout Shift (CLS), Core Web Vital: good at 0.1 or less, poor above 0.25.",
              "First Contentful Paint (FCP), supporting: good at 1.8 s or less, poor above 3 s.",
              "Time to First Byte (TTFB), supporting: good at 800 ms or less, poor above 1.8 s.",
            ],
          },
          {
            h: "What do the weekly charts and the All weeks table show?",
            p: [
              "Each Core Web Vitals History chart has one bar per week for one Core Web Vital, at the 75th percentile: three in four visits in that 28-day window did at least this well. A week in which the Chrome UX Report had too little data is drawn as an empty bar labelled No data; the Chrome UX Report History API documentation says it returns null for such periods.",
              "The All weeks table has one row per week, headed Week ending, and one column for each metric with any history, including FCP and TTFB. It is the place to read exact values, and the CSV download lets you chart them next to release dates in a spreadsheet.",
            ],
          },
          {
            h: "Why does a fix take about four weeks to show in Core Web Vitals?",
            p: [
              "A fix takes about four weeks to show in full because every Chrome UX Report point is a rolling 28-day window. The first weekly point after a release holds at most 7 days of visits to the fixed page out of 28; the share grows each week until the old visits have left the window.",
              "Improvements therefore arrive as a slope over about four points, not as a step. Judge a fix by the point roughly 28 days after it went live, and expect the same gradual pattern when something gets worse.",
            ],
          },
          {
            h: "Why did Core Web Vitals change when nothing was released?",
            p: [
              "Core Web Vitals are measured on real visits, so they change when the visits change, not only when the site does. Common causes to check:",
            ],
            list: [
              "A third-party script, such as an ad, chat or analytics tag, changed on its provider's side.",
              "The mix of visitors changed: more traffic from slower phones, slower networks or another country.",
              "Seasonal traffic or a campaign brought many first-time visitors with nothing cached.",
              "Chrome changed how it measures a metric. Chrome publishes such changes, so compare the week of the jump with Chrome release notes.",
              "On a page-level check, the page has little traffic and the figures swing from week to week. Check Whole site for a steadier line.",
            ],
          },
          {
            h: "How is the Core Web Vitals History different from the Core Web Vitals Checker and CrUX Vis?",
            p: [
              "The Core Web Vitals Checker on Passive Array shows the latest 28-day reading with a Passes or Fails verdict, while the Core Web Vitals History shows how that reading has moved week by week. Use the Checker to see where a site stands and the History to see when it changed.",
              "CrUX Vis is Google's own dashboard for the same data. Its documentation says it charts the past 40 weeks from the Chrome UX Report History API, which accepts up to 40 collection periods; the Core Web Vitals History requests the default 25. Google Search Console's Core Web Vitals report shows field data too, but only for sites you have verified.",
            ],
          },
          {
            h: "What are the limits of the Core Web Vitals History?",
            p: [
              "The Core Web Vitals History can only chart what the Chrome UX Report holds. Its limits:",
            ],
            list: [
              "No data for small sites. The Chrome UX Report only includes origins and pages with enough Chrome visitors, so a new or low-traffic site gets No data, and one page has less data than its whole site.",
              "About six months. The history covers 25 weekly points; it cannot show earlier changes.",
              "No tablet view. Phones and Desktop can be charted separately; All devices combines every device type.",
              "No causes. The history shows when a metric moved, not why. Run the PageSpeed Checker on Passive Array for a lab test that lists fixes.",
              "Not available. If Passive Array cannot reach the Chrome UX Report API, the result says Not available; the Core Web Vitals Checker still shows the current figures.",
              "Usage limits. Chrome UX Report answers are kept for up to an hour, and one connection can make 40 data-heavy requests an hour across the Passive Array SEO suite.",
            ],
          },
        ],
        faq: [
          ["How far back does the Core Web Vitals History go?", "The Core Web Vitals History shows 25 weekly points, about six months. Each point covers the 28 days before its date. Google's CrUX Vis dashboard shows up to 40 weeks of the same data."],
          ["When is the Core Web Vitals history updated?", "The Chrome UX Report History API is updated each Monday at around 04:00 UTC, with data up to the Saturday before, according to its documentation. Checking again during the week returns the same points."],
          ["How soon will a fix show in the Core Web Vitals history?", "A fix starts to show in the first weekly point after it goes live and is fully reflected about 28 days later, once the visits from before the fix have left the window."],
          ["Why is there no Core Web Vitals history for my site?", "The Chrome UX Report has no record for the site or page. The Chrome UX Report only includes origins and pages that are publicly discoverable and have enough Chrome visitors. Try Whole site instead of one page, or run the PageSpeed Checker for lab measurements."],
          ["Why are some weeks empty?", "An empty bar labelled No data means the Chrome UX Report did not have enough eligible visits for that metric in that 28-day window. Low-traffic pages and the Desktop view of mobile-heavy sites have gaps most often."],
        ],
      },
    },
    {
      slug: "render-blocking-resource-finder", name: "Render-Blocking Resource Finder", kind: "F", button: "Find blocking resources",
      lead: "Find the scripts and stylesheets in a page's HTML that hold up the first paint, see which are third party, and get the usual fix for each one.",
      fields: [URLF], test: { url: TEST_URL },
      run: function (v, ctx) {
        return PA.getPage(ctx, v.url).then(function (pg) {
          var d = pg.doc, rows = [], origin = new URL(pg.url).origin;
          P.all(d, "head script[src]").forEach(function (s) {
            var src = PA.abs(s.getAttribute("src"), pg.url) || s.getAttribute("src"), type = (s.getAttribute("type") || "").toLowerCase();
            if (s.hasAttribute("async") || s.hasAttribute("defer") || type === "module" || (type && !/javascript|^$/.test(type))) return;
            rows.push(["Script", { href: src, text: src.replace(origin, "").slice(0, 90) }, src.indexOf(origin) === 0 ? "Own" : "Third party", "Add defer, or async if it does not depend on other scripts"]);
          });
          P.all(d, 'link[rel~="stylesheet" i][href]').forEach(function (l) {
            var href = PA.abs(l.getAttribute("href"), pg.url) || l.getAttribute("href"), media = (l.getAttribute("media") || "").toLowerCase().trim();
            if (l.hasAttribute("disabled") || (media && media !== "all" && media !== "screen" && !/^\(?(min|max)-width/.test(media) && /print|speech/.test(media))) return;
            rows.push(["Stylesheet", { href: href, text: href.replace(origin, "").slice(0, 90) }, href.indexOf(origin) === 0 ? "Own" : "Third party", /fonts\.googleapis\.com/.test(href) ? "Self-host the font, or preconnect and add display=swap" : "Inline the critical CSS and load the rest without blocking, or reduce its size"]);
          });
          var imports = P.all(d, "style").filter(function (s) { return /@import\s/i.test(s.textContent || ""); }).length;
          var inlineJs = P.all(d, "head script:not([src])").filter(function (s) { return !/json|template/i.test(s.getAttribute("type") || "") && (s.textContent || "").length > 2000; }).length;
          var scripts = rows.filter(function (r) { return r[0] === "Script"; }).length, styles = rows.length - scripts, checks = [];
          checks.push(scripts ? ["fail", scripts + " script(s) in the head load without async or defer.", "They stop the browser building the page until each has downloaded and run."] : ["pass", "No blocking scripts in the head."]);
          checks.push(styles > 3 ? ["warn", styles + " stylesheets block rendering.", "Combine them, or inline the CSS needed for the first screen."] : styles ? ["info", styles + " stylesheet(s) block rendering. Some blocking CSS is normal; keep it small."] : ["pass", "No blocking stylesheets."]);
          if (imports) checks.push(["warn", imports + " style block(s) use @import, which loads stylesheets one after another.", "Replace @import with link tags."]);
          if (inlineJs) checks.push(["info", inlineJs + " large inline script(s) in the head run before the page can render."]);
          var pre = P.all(d, 'link[rel~="preload" i], link[rel~="preconnect" i]').length;
          checks.push(["info", pre + " preload or preconnect hint(s) found."]);
          return [
            { stats: [["Blocking scripts", scripts], ["Blocking stylesheets", styles], ["Third party", rows.filter(function (r) { return r[2] === "Third party"; }).length]] },
            { verdict: scripts ? ["warn", "Blocking scripts", "Scripts in the head are delaying the first paint. Deferring them is usually a safe, quick win."] : styles > 3 ? ["warn", "Many stylesheets", "Rendering waits for " + styles + " stylesheets."] : ["ok", "Clean", "Nothing unusual is blocking the first paint."] },
            { title: "Checks", checks: checks },
            { title: "Render-blocking resources", csv: "render-blocking.csv", empty: "None found in the HTML.", table: { head: ["Type", "File", "Source", "Fix"], rows: rows } },
            { note: "Found by reading the page's HTML: scripts in the head without async, defer or type=module, and stylesheets that apply to screens. Resources added later by JavaScript are not listed. The PageSpeed checker estimates the time each one costs." },
          ];
        });
      },
      guideUpdated: "December 2026 against Chrome's Render-blocking requests insight documentation and MDN's link and script element references",
      guide: {
        about: [
          "The Render-Blocking Resource Finder is a free Passive Array tool, with no sign-up, that fetches a page's HTML and lists the scripts and stylesheets that make the browser wait before it can paint anything. A render-blocking resource is a file the browser must download, and for a script also run, before it shows the page, so the visitor looks at a blank screen in the meantime. Chrome's documentation for the Render-blocking requests insight says such requests block the page's initial render, which may delay Largest Contentful Paint (LCP).",
          "The Render-Blocking Resource Finder counts two kinds of file. A blocking script is a script element with a src attribute in the head that has no async attribute, no defer attribute and no type=module, and whose type, if set, is a JavaScript type; a script with type=text/plain, as some consent tools use, is skipped. A blocking stylesheet is any link element with rel=stylesheet and an href anywhere in the HTML, except a disabled one and one whose media attribute is for print or speech only. Stylesheets with media=all, media=screen or a width query are counted.",
          "Each file is marked Own when its address starts with the page's own origin and Third party otherwise, so a file on a subdomain such as cdn.example.com counts as third party. The Fix column gives the usual remedy: for a script, add defer, or async if it does not depend on other scripts; for a Google Fonts stylesheet, self-host the font, or preconnect and add display=swap; for any other stylesheet, inline the critical CSS and load the rest without blocking, or reduce its size.",
          "The finder also counts style blocks that use @import, inline scripts in the head longer than 2,000 characters, and the preload and preconnect hints on the page. The table of files can be downloaded as render-blocking.csv.",
        ],
        how: [
          "Enter the address of the page to check, such as example.com/pricing. The finder adds https:// when it is missing and follows redirects to the final page.",
          "Press Find blocking resources, or press Try an example to check the passivearray.com home page.",
          "Read the verdict and the Checks, then the Render-blocking resources table: the type, the file (its first 90 characters), Own or Third party, and the fix.",
          "Fix the blocking scripts first, usually by adding defer, then test the page and run the check again.",
          "Measure the time the remaining files cost with the PageSpeed Checker on Passive Array, which runs Lighthouse and lists its biggest opportunities.",
        ],
        sections: [
          {
            h: "What do the verdict and checks mean?",
            p: [
              "The Render-Blocking Resource Finder gives one of three verdicts. Blocking scripts means at least one script in the head loads without async or defer, which the finder treats as the quickest win. Many stylesheets means there are no blocking scripts but more than 3 blocking stylesheets. Clean means no blocking scripts and 3 stylesheets or fewer.",
              "The Checks list adds detail:",
            ],
            list: [
              "Scripts: a fail with the number of blocking scripts in the head, or a pass when there are none.",
              "Stylesheets: a warning above 3 blocking stylesheets, a note for 1 to 3 (some blocking CSS is normal, so keep it small), or a pass for none.",
              "@import: a warning when a style block uses @import, because it loads stylesheets one after another; replace it with link tags.",
              "Large inline scripts: a note when an inline script in the head is longer than 2,000 characters, because it runs before the page can render.",
              "Hints: the number of preload and preconnect hints found, for information.",
            ],
          },
          {
            h: "How is the finder different from Lighthouse's render-blocking insight?",
            p: [
              "The Render-Blocking Resource Finder reads rules from the HTML, while Lighthouse measures a real page load. The finder's rules are close to Lighthouse's older Eliminate render-blocking resources audit, which Chrome's documentation describes as flagging scripts in the head without defer or async, and stylesheets without a disabled attribute or a media attribute that does not match the device.",
              "As of Lighthouse 13, that audit moved into the Render-blocking requests insight, which highlights requests that prevented the first paint of the page. In the chrome-devtools-frontend source, the insight starts from the requests Chrome itself marked as render blocking while loading the page, keeps those that finished before the first paint, and counts a parser-blocking request in the body only at high priority. So Lighthouse also sees files added by JavaScript and estimates the time saved, which the finder cannot do.",
              "The two can disagree. The finder counts a stylesheet linked in the body, while MDN's link element reference says only link elements in the head can block rendering. Lighthouse can leave out a stylesheet that finished after the first paint, which the finder still lists.",
            ],
          },
          {
            h: "How do I fix render-blocking scripts and stylesheets?",
            p: [
              "Defer scripts the first paint does not need, keep the CSS for the first screen small, and load the rest later. The usual fixes:",
            ],
            list: [
              "defer: MDN says a defer script runs after the document has been parsed, in the order the scripts appear. Use it by default.",
              "async: MDN says an async script runs as soon as it is downloaded, with no guaranteed order. Use it for independent scripts such as analytics.",
              "type=module: MDN says module scripts defer by default, so they never block.",
              "media: give print styles media=print, so they no longer block the screen.",
              "Critical CSS: inline the small amount of CSS the first screen needs and load the rest later. Chrome's documentation calls inlining CSS an advanced technique that most sites do not need to reach the recommended targets.",
              "Fonts: self-host the font files, or preconnect to the font domain; the Preload and Preconnect Tag Generator writes the tags.",
              "@import: replace @import in style blocks with link tags, so the stylesheets download in parallel.",
              "Unused code: the Coverage tab in Chrome DevTools shows how much of each CSS and JavaScript file the page actually used.",
            ],
          },
          {
            h: "Example: what does the finder report for passivearray.com?",
            p: [
              "On December 23, 2026, the Render-Blocking Resource Finder reported 0 blocking scripts, 2 blocking stylesheets and 0 third-party files for the passivearray.com home page, with the verdict Clean. The two stylesheets were the site's own /creator-tools/shared.css and /creator-tools/home.css, each with the fix to inline the critical CSS or reduce its size, and the page had 3 preload or preconnect hints, all of them font preloads. The page's two external scripts, site.js and home.js, are not listed because they load with defer.",
            ],
          },
          {
            h: "What can the Render-Blocking Resource Finder not see?",
            p: [
              "The Render-Blocking Resource Finder reads the HTML the server sends, once. Its limits:",
            ],
            list: [
              "Files added by JavaScript, such as a tag manager inserting scripts, are not listed.",
              "Time is not measured. The finder does not know how many milliseconds each file costs; the PageSpeed Checker estimates that.",
              "@import inside an external stylesheet is not followed; only style blocks in the HTML are checked.",
              "The blocking attribute is not read, so a file marked blocking=render is not flagged for that reason.",
              "Scripts in the body are not counted, although a script without async or defer still stops the parser where it stands.",
              "Long pages are read up to the first 1,500 KB of HTML, which always includes the head.",
              "Pages behind a login, or servers that refuse automated requests, cannot be checked.",
            ],
          },
        ],
        faq: [
          ["What is the difference between async and defer?", "Both attributes let a script download without stopping the parser. MDN says a defer script runs after the document has been parsed, in the order it appears, while an async script runs as soon as it arrives, in no guaranteed order. Use defer by default and async for independent scripts such as analytics."],
          ["Is all render-blocking CSS bad?", "No. A page needs its styles before it can be shown properly, so some blocking CSS is normal; the Render-Blocking Resource Finder only warns above 3 blocking stylesheets. The problem is large or numerous stylesheets, most of which the first screen does not use."],
          ["Will deferring scripts break my site?", "Deferring can break a site when inline code expects a library to be loaded already. Defer the library and the scripts that depend on it together so their order is kept, move dependent inline code into a deferred file, and test the page after the change."],
          ["Do render-blocking resources affect SEO?", "Indirectly. Render-blocking files delay the first paint and can delay Largest Contentful Paint, one of the Core Web Vitals. Google Search Central recommends good Core Web Vitals and says good Core Web Vitals, along with other page experience aspects, align with what its core ranking systems seek to reward."],
          ["Why does the finder list a file that PageSpeed Insights does not?", "The Render-Blocking Resource Finder applies rules to the HTML, while Lighthouse in PageSpeed Insights measures a real load and lists only requests that held up the first paint. A small stylesheet that finished after the first paint, or one linked in the body, can appear in the finder but not in Lighthouse."],
        ],
      },
    },
    {
      slug: "page-weight-breakdown", name: "Page Weight Breakdown", kind: "A", button: "Measure page weight",
      lead: "See the total size of a page and how its bytes and requests split between images, scripts, CSS, fonts and third parties.",
      fields: [URLF, STRAT], test: { url: TEST_URL },
      run: function (v, ctx) {
        var u = needUrl(v.url);
        return psi(ctx, u.toString(), v.strategy).then(function (d) {
          if (d.busy) return d.busy;
          var items = ((d.audits || {})["network-requests"] || {}).items || [];
          if (!items.length) return [{ verdict: ["warn", "No request data", "Lighthouse returned no network requests for this page."] }];
          var host = new URL(d.url).hostname.replace(/^www\./, ""), by = {}, ent = {}, total = 0, third = 0;
          var NAME = { Document: "HTML", Script: "JavaScript", Stylesheet: "CSS", Image: "Images", Font: "Fonts", Media: "Video and audio", XHR: "Data requests", Fetch: "Data requests", Other: "Other" };
          items.forEach(function (i) {
            var t = NAME[i.resourceType] || "Other", b = i.transferSize || 0, h = ""; try { h = new URL(i.url).hostname.replace(/^www\./, ""); } catch (e) {}
            by[t] = by[t] || [0, 0]; by[t][0] += b; by[t][1]++; total += b;
            var is3 = h && h !== host && !new RegExp("(^|\\.)" + host.replace(/\./g, "\\.") + "$").test(h);
            if (is3) { third += b; var k = i.entity || h; ent[k] = ent[k] || [0, 0]; ent[k][0] += b; ent[k][1]++; }
          });
          var types = Object.keys(by).sort(function (a, b) { return by[b][0] - by[a][0]; }), big = items.slice().sort(function (a, b) { return (b.transferSize || 0) - (a.transferSize || 0); }).slice(0, 15);
          return [
            { stats: [["Total weight", kb(total)], ["Requests", items.length], ["Third-party share", total ? Math.round(third / total * 100) + "%" : "0%"], ["Largest type", types[0]]] },
            { verdict: total > 3 * 1048576 ? ["bad", "Heavy", "The page transfers " + kb(total) + ". Pages over about 3 MB are slow on mobile connections."] : total > 1.6 * 1048576 ? ["warn", "Above average", "The page transfers " + kb(total) + "."] : ["ok", "Light", "The page transfers " + kb(total) + "."] },
            { title: "Bytes by type", bars: types.map(function (t) { return [t, by[t][0], kb(by[t][0]) + " in " + by[t][1] + " request" + (by[t][1] === 1 ? "" : "s")]; }) },
            { title: "By type", csv: "page-weight.csv", table: { head: ["Type", "Requests", "Transferred", "Share"], rows: types.map(function (t) { return [t, by[t][1], kb(by[t][0]), total ? Math.round(by[t][0] / total * 100) + "%" : ""]; }) } },
            Object.keys(ent).length ? { title: "Third parties", table: { head: ["Source", "Requests", "Transferred"], rows: Object.keys(ent).sort(function (a, b) { return ent[b][0] - ent[a][0]; }).slice(0, 20).map(function (k) { return [k, ent[k][1], kb(ent[k][0])]; }) } } : null,
            { title: "Largest files", csv: "largest-files.csv", table: { head: ["File", "Type", "Transferred"], rows: big.map(function (i) { return [{ href: i.url, text: i.url.replace(/^https?:\/\//, "").slice(0, 90) }, NAME[i.resourceType] || "Other", kb(i.transferSize || 0)]; }) } },
            { note: "Measured by Lighthouse during one " + d.strategy + " page load. Sizes are transfer sizes, after compression. Content loaded only after scrolling or interaction is not included." },
          ];
        });
      },
      guideUpdated: "December 2026 against the PageSpeed Insights and Lighthouse documentation on developer.chrome.com and the 2025 Web Almanac page weight chapter",
      guide: {
        about: [
          "The Page Weight Breakdown is a free Passive Array tool, with no sign-up, that loads a web page in Lighthouse through Google's PageSpeed Insights API and adds up the bytes transferred for every network request in that page load. The Page Weight Breakdown then splits the total by resource type and by third-party source and lists the 15 largest files.",
          "Page weight is the total number of bytes a browser downloads to show a page. Heavier pages take longer to load on slow connections and cost visitors more mobile data. The 2025 Web Almanac page weight chapter puts the median at 2,559 KB for mobile home pages and 1,769 KB for mobile inner pages, as of July 2025, with images and JavaScript the largest parts.",
          "The Page Weight Breakdown reports four figures: Total weight, Requests, Third-party share and Largest type. Under them it gives a verdict, a Bytes by type chart, a By type table that can be downloaded as page-weight.csv, a Third parties table of up to 20 sources and a Largest files table that can be downloaded as largest-files.csv.",
        ],
        how: [
          "Enter the full address of the page to check, such as https://example.com/.",
          "Choose the Device: Mobile, the default, or Desktop. PageSpeed Insights runs Lighthouse with a different screen size for each, so the totals can differ.",
          "Press Measure page weight. A Lighthouse run takes 10 to 40 seconds.",
          "Read the verdict and the Bytes by type chart to see which resource type dominates, then the Largest files table to find the files to fix first.",
          "Check the Third parties table for tags and embeds nobody uses any more, remove them and run the test again.",
        ],
        sections: [
          {
            h: "What do the Page Weight Breakdown's results mean?",
            p: ["The Page Weight Breakdown adds up the transfer size of each request Lighthouse recorded, counting 1 MB as 1,048,576 bytes:"],
            list: [
              "Total weight: the bytes transferred for all requests, after compression. The verdict is Light up to 1.6 MB, Above average over 1.6 MB and Heavy over 3 MB.",
              "Requests: the number of network requests in the page load, counted up to 300.",
              "Types: requests are grouped as HTML, JavaScript, CSS, Images, Fonts, Video and audio, Data requests (XHR and Fetch) and Other, using the resource type Lighthouse reports.",
              "Third-party share: the part of the total that comes from hosts other than the page's own host name, ignoring www, and its subdomains. On www.example.com a file from cdn.example.com counts as first party, while on blog.example.com a file from example.com counts as third party. Third parties are named by the company Lighthouse identifies, or by host name.",
              "Largest files: the 15 largest requests, with their type and transfer size.",
            ],
          },
          {
            h: "What is a good page weight?",
            p: [
              "There is no official page weight limit. The Page Weight Breakdown's thresholds are working levels: up to 1.6 MB is reported as Light and over 3 MB as Heavy. For comparison, the 2025 Web Almanac gives a median of 2,559 KB for mobile home pages, 2,862 KB for desktop home pages and 1,769 KB for mobile inner pages, so many home pages fall in the Above average band, and a page under 1.6 MB is lighter than most.",
              "Weight matters most on slow mobile connections and for visitors who pay for data. A lighter page usually loads faster, but how the bytes load matters as much as how many there are: a large image lazy-loaded below the first screen costs less at load time than a render-blocking script. The PageSpeed Checker on Passive Array shows the timing metrics for the same page.",
            ],
          },
          {
            h: "Transfer size or resource size: which does the Page Weight Breakdown measure?",
            p: [
              "The Page Weight Breakdown measures transfer size: the bytes sent over the network for each request, after Brotli or gzip compression. Resource size is the size of the file after decompression, which is what the browser parses. For text files such as HTML, CSS and JavaScript the resource size is often several times the transfer size, while images are already compressed, so their two sizes are close.",
              "Because the Page Weight Breakdown counts transfer size, the HTML figure in its By type table is usually smaller than the HTML size shown by the Page Size Checker, which reports the decoded document.",
            ],
          },
          {
            h: "How do I reduce page weight?",
            p: [
              "Start with the largest type in the Bytes by type chart. For images, resize and compress the largest files and serve WebP or AVIF; the Page Image Audit lists the image files in a page's HTML, largest first. For JavaScript, remove unused libraries and tags and split large bundles. For fonts, drop unused weights; the Web Font Checker lists every font a page declares.",
              "Lazy-load images and iframes below the first screen so they leave the initial load; the Lazy Load Checker shows which images do. Then review the Third parties table, because tags left behind by tools nobody uses are often the cheapest bytes to remove.",
            ],
          },
          {
            h: "What can the Page Weight Breakdown not see?",
            p: ["The Page Weight Breakdown reports one Lighthouse page load from Google's servers:"],
            list: [
              "One page load. Sizes can change between runs, for example when ads or personalised content differ.",
              "Content that loads only after scrolling or interaction is not included, so lazy images far down the page, chat widgets that open on a click and later ad refreshes are missing from the total.",
              "Up to 300 requests. The Passive Array server keeps the first 300 network requests Lighthouse reports, so for a page with more requests the total and the request count are too low.",
              "Pages that PageSpeed Insights cannot load, such as pages behind a login, return an error. When Google's daily quota for this site is used up, the result says Daily limit reached; run the test at pagespeed.web.dev instead.",
              "Subdomains of the page's host count as first party, so a tag served from the site's own subdomain, such as a server-side tag manager, does not appear in the Third parties table.",
            ],
          },
        ],
        faq: [
          ["What is a good page weight?", "There is no official limit. The Page Weight Breakdown calls a page Light up to 1.6 MB and Heavy over 3 MB. The 2025 Web Almanac puts the median mobile home page at 2,559 KB, so a home page under about 2.5 MB is lighter than half of the web, and every byte removed helps visitors on slow mobile connections."],
          ["Why do the mobile and desktop results differ?", "PageSpeed Insights runs Lighthouse with a phone screen for Mobile and a wide screen for Desktop. Sites can send different images and scripts to each, and which lazy images load during the test depends on the screen size. The Web Almanac's medians differ too: 2,559 KB for mobile home pages against 2,862 KB for desktop home pages."],
          ["How many HTTP requests should a page make?", "There is no fixed number. The 2025 Web Almanac gives a median of 75 requests for mobile home pages and 80 for desktop home pages. Fewer requests usually mean less work for the browser, but the size and priority of each file matter more than the count alone."],
          ["What counts as a third party in the Page Weight Breakdown?", "Any request to a host outside the page's own host name and its subdomains, such as Google Tag Manager, an ad network, a YouTube embed or a font service. The Page Weight Breakdown adds up their transfer size as the Third-party share and lists up to 20 sources. The Third-Party Script Detector on Passive Array names the company behind each external script in a page's HTML."],
          ["Does page weight affect Google rankings?", "Not directly. Google's page experience documentation names Core Web Vitals, which measure loading, responsiveness and visual stability, not page weight. Heavy pages tend to load more slowly, which can hurt Largest Contentful Paint. The Core Web Vitals Checker on Passive Array shows real-user data for a page."],
        ],
      },
    },
    {
      slug: "page-size-checker", name: "Page Size Checker", kind: "F", button: "Check page size",
      lead: "Check the size of a page's HTML, whether it is compressed, and how much of it is inline scripts and styles.",
      fields: [URLF], test: { url: TEST_URL },
      run: function (v, ctx) {
        return PA.getPage(ctx, v.url).then(function (pg) {
          var d = pg.doc, html = pg.body || "", size = pg.bytes || html.length, enc = (pg.headers["content-encoding"] || "").toLowerCase(), cl = parseInt(pg.headers["content-length"], 10);
          var inlineJs = P.all(d, "script:not([src])").reduce(function (a, s) { return a + (s.textContent || "").length; }, 0), inlineCss = P.all(d, "style").reduce(function (a, s) { return a + (s.textContent || "").length; }, 0), nodes = P.all(d, "*").length, text = P.text ? P.text(d).length : 0, b64 = (html.match(/data:[a-z]+\/[a-z0-9.+-]+;base64,/gi) || []).length;
          var checks = [];
          checks.push(enc ? ["pass", "The HTML is compressed with " + enc + "."] : ["warn", "No content-encoding header was seen for the HTML.", "Enable Brotli or gzip compression on the server."]);
          checks.push(size > 2 * 1048576 ? ["fail", "The HTML is " + kb(size) + ", which is extremely large.", "Search engine crawlers stop reading an HTML file after a size limit measured in megabytes. Move inline data out of the page."] : size > 500 * 1024 ? ["warn", "The HTML is " + kb(size) + ". Most pages are under 100 KB."] : ["pass", "The HTML is " + kb(size) + " uncompressed."]);
          checks.push(nodes > 1500 ? ["warn", fmt(nodes) + " HTML elements. Lighthouse warns above about 1,400; large pages are slower to style and update."] : ["pass", fmt(nodes) + " HTML elements."]);
          if (size && inlineJs / size > 0.4) checks.push(["warn", Math.round(inlineJs / size * 100) + "% of the HTML is inline JavaScript.", "Large inline data, common in JavaScript frameworks, is downloaded on every page view and cannot be cached separately."]);
          if (b64) checks.push(["info", b64 + " base64-encoded file(s) are embedded in the HTML. They add about a third to the size of each file and cannot be cached."]);
          return [
            { stats: [["HTML size", kb(size)], ["Transferred", !isNaN(cl) && enc ? kb(cl) : enc ? "Compressed" : kb(size)], ["Elements", fmt(nodes)], ["Response time", pg.ms ? pg.ms + " ms" : "Unknown"]] },
            { title: "Checks", checks: checks },
            { title: "What the HTML is made of", bars: [["Inline JavaScript", inlineJs, kb(inlineJs)], ["Inline CSS", inlineCss, kb(inlineCss)], ["Visible text", text, kb(text)], ["Markup and the rest", Math.max(0, size - inlineJs - inlineCss - text), kb(Math.max(0, size - inlineJs - inlineCss - text))]] },
            { title: "Files the page references", table: { head: ["Type", "Count"], rows: [["External scripts", P.scripts(d, pg.url).length], ["Stylesheets", P.styles(d, pg.url).length], ["Images", P.images(d, pg.url).length], ["Iframes", P.all(d, "iframe").length]] } },
            pg.truncated ? { note: "The page was larger than this tool's download limit, so the figures cover only the part that was read." } : null,
            { note: "This measures the HTML document only. Images, scripts and styles are separate downloads; the page weight breakdown tool measures the full page." },
          ];
        });
      },
      guideUpdated: "December 2026 against Google Search Central's Googlebot documentation, the Lighthouse DOM size documentation on developer.chrome.com and the 2025 Web Almanac page weight chapter",
      guide: {
        about: [
          "The Page Size Checker is a free Passive Array tool, with no sign-up, that fetches one web page's HTML document and measures it: its size, whether the server compressed it, how many HTML elements it contains, and how much of it is inline JavaScript, inline CSS and visible text. The Page Size Checker measures the HTML document only, not the images, scripts and stylesheets it references.",
          "The HTML document is the first file a browser and a search engine crawler download, and every other file waits for it. The median HTML document is small: the 2025 Web Almanac page weight chapter gives 22 KB for mobile home pages, as of July 2025. A very large HTML document usually means data embedded by a JavaScript framework, images encoded as base64, or a large menu repeated on every page.",
          "The Page Size Checker reports four figures: HTML size, Transferred, Elements and Response time. Under them it lists the checks, a What the HTML is made of chart that splits the document into inline JavaScript, inline CSS, visible text and markup, and a table counting the external scripts, stylesheets, images and iframes the page references.",
        ],
        how: [
          "Enter the full address of the page to check, such as https://example.com/pricing/.",
          "Press Check page size. The Passive Array server downloads the HTML once and accepts a compressed response, as a browser does; nothing is stored.",
          "Read HTML size and Transferred. HTML size is the decoded document. Transferred is the compressed size when the server sends a content-length header, the word Compressed when it compresses without one, and the full size when the response is not compressed.",
          "Read the checks, then the chart, to see whether inline scripts, visible text or markup make up most of the document.",
          "Reduce the largest part, publish the page and run the check again.",
        ],
        sections: [
          {
            h: "What do the Page Size Checker's checks mean?",
            p: ["The Page Size Checker runs up to five checks on the HTML, counting 1 KB as 1,024 bytes:"],
            list: [
              "Compression: a pass when the response has a content-encoding header, such as br for Brotli or gzip, and a warning when it has none. HTML is repetitive text that compresses well, so turning compression on is a quick server fix.",
              "HTML size: a pass up to 500 KB of decoded HTML and a warning above 500 KB. The tool also has a failure level for documents over 2 MB, the Googlebot limit, but because it reads at most about 1,500 KB, a document that large shows the warning and a note that only part of it was read.",
              "Elements: a warning above 1,500 HTML elements, counting every element in the document, the head included. Lighthouse's DOM size guidance warns at about 800 elements in the body and reports an error above about 1,400, so a page that passes here can still be flagged by Lighthouse.",
              "Inline JavaScript: a warning when inline scripts make up more than 40% of the HTML. Inline data is downloaded again on every page view and cannot be cached as a separate file.",
              "Base64 files: a note when the HTML contains base64 data URIs. Base64 makes each embedded file about a third larger, and the embedded file cannot be cached on its own.",
            ],
          },
          {
            h: "Example: what does the Page Size Checker report for passivearray.com?",
            p: ["On 23 December 2026 the Page Size Checker's test page, the passivearray.com home page, gave this result:"],
            list: [
              "HTML size: 103.8 KB, a pass, with 1,045 HTML elements, also a pass, and a response time of 171 ms. Under Lighthouse's guidance, 1,045 elements would be above the 800 element warning level, although this count includes the head.",
              "Transferred: Compressed. The server sent the HTML with Brotli (content-encoding: br) but without a content-length header, so the compressed size could not be shown.",
              "Inline JavaScript: 47.6 KB, 46% of the HTML, which triggers the inline JavaScript warning. Visible text is 18.9 KB, markup and the rest 37.3 KB, and inline CSS 0 B.",
              "Files referenced: 2 external scripts, 2 stylesheets, 0 images and 0 iframes.",
            ],
          },
          {
            h: "Does Google have an HTML size limit?",
            p: [
              "Yes. Google Search Central's Googlebot documentation says Googlebot crawls the first 2 MB of a supported file type such as HTML, and the first 64 MB of a PDF file. The limit applies to the uncompressed data. At the cutoff Googlebot stops the fetch and sends only the part already downloaded for indexing, and each CSS and JavaScript file the HTML references is fetched separately under the same limit.",
              "Earlier versions of Google's documentation gave 15 MB as the default for Google's crawlers and fetchers, so older articles quote that figure. Normal pages are far below 2 MB, but a page that comes close should put its main content early in the HTML, because anything after the cutoff is ignored.",
            ],
          },
          {
            h: "How do I reduce the size of an HTML page?",
            p: [
              "Reduce whichever part the chart shows as largest. Large inline JavaScript usually comes from a framework embedding page data in the HTML; send less of that data, or load it from a separate file that can be cached. Large markup usually comes from navigation menus, repeated SVG icons or long product grids; trim repeated elements and paginate long lists.",
              "Turn on Brotli or gzip compression on the server, move base64 images into normal image files, and strip whitespace and comments with the HTML Minifier on Passive Array. Compression shrinks the transfer, but the browser still parses the full decoded document, so the decoded HTML size matters too.",
            ],
          },
          {
            h: "What can the Page Size Checker not see?",
            p: ["The Page Size Checker measures one HTML response, as the server sends it:"],
            list: [
              "Only the HTML document is measured. Images, scripts, stylesheets and fonts are separate downloads; the Page Weight Breakdown measures them all, and the Page Image Audit checks the image files.",
              "The download stops at about 1,500 KB. A larger document is measured only up to that point, and the result says so.",
              "The HTML is read before any JavaScript runs, so content built in the browser is not counted.",
              "Inline JavaScript, inline CSS and visible text are measured in characters and the HTML size in bytes, so the chart is approximate for pages with many non-Latin characters.",
              "Response time is one request from the Passive Array server, not a measurement from a visitor's location.",
            ],
          },
        ],
        faq: [
          ["How large should an HTML page be?", "Most HTML documents are far below 100 KB: the 2025 Web Almanac puts the median HTML size of mobile home pages at 22 KB. The Page Size Checker passes documents up to 500 KB of decoded HTML and warns above that. A few hundred kilobytes is not harmful in itself but usually points to inline data worth trimming."],
          ["Does the 2 MB Googlebot limit apply to compressed or uncompressed HTML?", "Uncompressed HTML. Google's Googlebot documentation says the file size limit is applied to the uncompressed data, so Brotli or gzip compression does not raise it. Compare the 2 MB limit with the Page Size Checker's HTML size figure, not the Transferred figure."],
          ["Why does compression matter for HTML?", "Compression cuts the bytes sent over the network. HTML is repetitive text, so Brotli or gzip shrinks it to a fraction of its decoded size and the first file of the page arrives sooner. The Page Size Checker names the encoding the server used in its first check."],
          ["What is DOM size, and why does it matter?", "DOM size is the number of HTML elements on a page. A large DOM takes the browser longer to style, lay out and update, which can slow down responsiveness. Lighthouse warns above about 800 elements in the body and reports an error above about 1,400; as of Lighthouse 13 the check is part of the Optimize DOM size insight. The Page Size Checker warns above 1,500 elements in the whole document."],
          ["What is the difference between the Page Size Checker and the Page Weight Breakdown?", "The Page Size Checker measures one file, the HTML document, as the server sends it. The Page Weight Breakdown loads the complete page in Lighthouse and adds up the transfer size of every request, including images, scripts, stylesheets, fonts and third-party files. A page can have a small HTML document and still be heavy."],
        ],
      },
    },
    {
      slug: "page-image-audit", name: "Page Image Audit", kind: "F", button: "Audit images",
      lead: "List every image on a page with its format, file size and dimensions, and flag the heavy and outdated ones.",
      fields: [URLF], test: { url: TEST_URL },
      run: function (v, ctx) {
        return PA.getPage(ctx, v.url).then(function (pg) {
          var imgs = P.images(pg.doc, pg.url).filter(function (i) { return i.src && /^https?:/i.test(i.src); }), seen = {}, list = [];
          imgs.forEach(function (i) { if (!seen[i.src]) { seen[i.src] = 1; list.push(i); } });
          var inline = P.images(pg.doc, pg.url).filter(function (i) { return /^data:/i.test(i.src); }).length;
          if (!list.length) return [{ verdict: ["ok", "No images", "No image files were found in the page's HTML" + (inline ? ", apart from " + inline + " embedded as data URIs." : ".")] }];
          var capped = list.length > 40; list = list.slice(0, 40);
          return ctx.statuses(list.map(function (i) { return i.src; })).then(function (st) {
            var total = 0, heavy = 0, old = 0, nodim = 0, broken = 0;
            var rows = list.map(function (im, i) {
              var s = st[i] || {}, len = typeof s.length === "number" && s.length > 0 ? s.length : null, f = imgFormat(s.type, s.finalUrl || im.src), notes = [];
              if (s.error || s.status >= 400) { broken++; notes.push("Does not load (" + (s.error || s.status) + ")"); }
              if (len) total += len;
              if (len && len > 200 * 1024) { heavy++; notes.push("Over 200 KB"); }
              if ((f === "JPEG" || f === "PNG" || f === "GIF" || f === "BMP") && len && len > 50 * 1024) { old++; notes.push("Try WebP or AVIF"); }
              if (!im.width || !im.height) { nodim++; notes.push("No width and height"); }
              return [{ href: im.src, text: im.src.replace(/^https?:\/\/[^/]+/, "").slice(-70) || im.src }, f, len ? kb(len) : "Unknown", im.width && im.height ? im.width + " x " + im.height : "Not set", notes.join("; ") || "OK", len || 0];
            }).sort(function (a, b) { return b[5] - a[5]; }).map(function (r) { return r.slice(0, 5); });
            return [
              { stats: [["Images", list.length + (capped ? "+" : "")], ["Total size", kb(total)], ["Over 200 KB", heavy], ["Older formats", old]] },
              { verdict: broken ? ["bad", "Broken images", broken + " image(s) do not load."] : heavy ? ["warn", "Heavy images", heavy + " image(s) are over 200 KB. Resize and compress them first."] : old ? ["warn", "Older formats", old + " larger image(s) are JPEG, PNG or GIF and would shrink as WebP or AVIF."] : ["ok", "Good", "No oversized images were found."] },
              { title: "Images, largest first", csv: "image-audit.csv", table: { head: ["Image", "Format", "File size", "HTML width x height", "Notes"], rows: rows } },
              nodim ? { note: nodim + " image(s) have no width and height attributes, which lets the layout jump as they load and hurts Cumulative Layout Shift." } : null,
              { note: "Dimensions are the width and height attributes in the HTML, not the pixel size of the file. File sizes come from the server's content-length header and show as unknown when it is not sent." + (capped ? " Only the first 40 images were checked." : "") + " CSS background images are not included." },
            ];
          });
        });
      },
      guideUpdated: "December 2026 against the Improve image delivery insight documentation on developer.chrome.com, web.dev's Optimize Cumulative Layout Shift guide and the 2025 Web Almanac page weight chapter",
      guide: {
        about: [
          "The Page Image Audit is a free Passive Array tool, with no sign-up, that fetches a web page, finds every img element in its HTML, and requests each image file to read its format, its file size and whether it loads. The Page Image Audit lists the images largest first and flags broken files, files over 200 KB, larger files still in an older format, and images without width and height attributes.",
          "Images are the largest part of most pages. The 2025 Web Almanac page weight chapter puts the median mobile home page at 2,559 KB, of which 911 KB is images, as of July 2025. An oversized image can also slow Largest Contentful Paint (LCP), because the main image is often the largest element on the first screen.",
          "The Page Image Audit reports four figures: Images, Total size, Over 200 KB and Older formats. Under them it gives a verdict and an Images, largest first table with each image's address, format, file size, the width and height set in the HTML, and notes. The table can be downloaded as image-audit.csv.",
        ],
        how: [
          "Enter the full address of the page to check, such as https://example.com/products/. The Page Image Audit needs an HTML page, not the address of an image.",
          "Press Audit images. The Passive Array server fetches the page, then requests up to 40 image files and reads their response headers; nothing is stored.",
          "Read the verdict. It names the most serious problem found: broken images first, then images over 200 KB, then older formats.",
          "Work down the table from the top, because the largest files save the most when they are resized or compressed.",
          "Replace the files, publish the page and run the audit again.",
        ],
        sections: [
          {
            h: "What do the Page Image Audit's flags mean?",
            p: ["The Page Image Audit applies the same rules to every image it checks, counting 1 KB as 1,024 bytes:"],
            list: [
              "Does not load: the request for the image ended in an error or in an HTTP status of 400 or higher, such as 404 Not Found.",
              "Over 200 KB: the file is larger than 200 KB (204,800 bytes). Resize it to the largest size it is displayed at, then compress it.",
              "Try WebP or AVIF: the file is a JPEG, PNG, GIF or BMP larger than 50 KB. The format comes from the content-type header the image server sends, or from the file extension when that header does not name an image type.",
              "No width and height: the img element lacks a width attribute, a height attribute or both, so the browser cannot reserve space and the layout can shift as the image loads.",
              "Verdict: Broken images when any image fails to load, otherwise Heavy images, otherwise Older formats, and Good when none of these apply. Missing dimensions get their own note under the table and do not change the verdict.",
            ],
          },
          {
            h: "How big should an image on a web page be?",
            p: [
              "An image file should be no larger than the size it is displayed at, allowing for the screen's pixel density, and it should be compressed. There is no official byte limit; the Page Image Audit's 200 KB flag is a working threshold, not a Google rule. Lighthouse's Improve image delivery insight works differently: it compares each image's download size with an efficient bytes per pixel ratio for its format and reports images where the estimated saving is at least 4 KiB.",
              "For responsive layouts, serve several sizes with the srcset and sizes attributes or a picture element, so phones download a smaller file than wide desktop screens. The Srcset Generator on Passive Array writes that markup, and the Image Resizer and Image Compressor prepare the files in the browser.",
            ],
          },
          {
            h: "Should I convert images to WebP or AVIF?",
            p: [
              "For photographs and large graphics, usually yes. Chrome's Improve image delivery documentation says AVIF and WebP offer better compression and quality than JPEG and PNG, and that AVIF gives smaller files than other formats at the same quality settings. Both formats work in current versions of the major browsers; the same documentation notes that iPhones before iOS 16 do not support them.",
              "Keep SVG for logos and icons, because SVG scales to any size. Replace large animated GIFs with MP4 or WebM video, which the documentation calls more efficient for animation. The WebP Converter on Passive Array converts JPEG and PNG files in the browser.",
            ],
          },
          {
            h: "What can the Page Image Audit not see?",
            p: ["The Page Image Audit reads one fetch of the page's HTML and the response headers of each image file:"],
            list: [
              "Only one address per image is checked: the src attribute, or data-src or data-lazy-src when there is no src. Larger candidates in srcset, source elements inside a picture element, CSS background images and images added by JavaScript are not checked.",
              "File size comes from the content-length header the image server sends. When the size cannot be read, it shows as Unknown, and the image is left out of the Total size figure and the 200 KB and older format checks.",
              "Dimensions are the width and height attributes in the HTML, not the pixel size of the file, so the audit cannot tell whether a file is larger than its display size.",
              "Up to 40 images. A repeated address is checked once, images embedded as data URIs are mentioned only when the page has no other images, and on a page with more than 40 image files only the first 40 in the HTML are checked.",
              "One page per check. A server that blocks automated requests can make images look broken, so open a flagged image in a browser before replacing it.",
            ],
          },
        ],
        faq: [
          ["What is a good file size for website images?", "There is no single limit. Size each file to the largest dimensions it is shown at and compress it. The Page Image Audit flags files over 200 KB, and JPEG, PNG, GIF or BMP files over 50 KB as candidates for WebP or AVIF. For context, the 2025 Web Almanac puts the images on the median mobile home page at 911 KB in total."],
          ["Why does the Page Image Audit show a file size as Unknown?", "The Page Image Audit reads each file's size from the content-length header in the image server's response, without downloading the whole image. When the size cannot be read from that header, the file size shows as Unknown and the image does not count toward Total size. The Network panel in Chrome DevTools shows the real size of every image a browser downloads."],
          ["Do images without width and height attributes hurt SEO?", "Not directly, but they affect Cumulative Layout Shift (CLS), one of the Core Web Vitals. web.dev's Optimize CLS guide lists images without dimensions as one of the most common causes of a poor CLS and recommends width and height attributes on every image, which modern browsers use to reserve space at the right aspect ratio. A good CLS is 0.1 or less."],
          ["Does the Page Image Audit check alt text?", "No. The Page Image Audit checks image files for speed: format, file size, broken files and dimensions. Alt text is an accessibility and image search question; the Image Alt Text Checker on Passive Array lists the alt text of every image on a page."],
          ["How is the Page Image Audit different from the Page Weight Breakdown?", "The Page Image Audit checks each image in the page's HTML one file at a time, from response headers. The Page Weight Breakdown loads the whole page in Lighthouse and measures the bytes actually transferred for every request, images included, grouped by type. Use the Page Weight Breakdown to see how much images weigh against scripts and CSS, and the Page Image Audit to find which image files to fix."],
        ],
      },
    },
    {
      slug: "lazy-load-checker", name: "Lazy Load Checker", kind: "F", button: "Check lazy loading",
      lead: "Check which images and iframes on a page use lazy loading, and catch the mistake of lazy-loading the first image.",
      fields: [URLF], test: { url: TEST_URL },
      run: function (v, ctx) {
        return PA.getPage(ctx, v.url).then(function (pg) {
          var els = P.all(pg.doc, "img"), frames = P.all(pg.doc, "iframe"), rows = [], lazy = 0, eagerBelow = 0, lazyTop = 0, nodim = 0, prio = 0, jsLazy = 0;
          els.forEach(function (e, i) {
            var src = e.getAttribute("src") || e.getAttribute("data-src") || e.getAttribute("data-lazy-src") || "", loading = (e.getAttribute("loading") || "").toLowerCase(), fp = (e.getAttribute("fetchpriority") || "").toLowerCase(), w = e.getAttribute("width"), h = e.getAttribute("height"), top = i < 2, notes = [];
            var js = !e.getAttribute("src") && (e.getAttribute("data-src") || e.getAttribute("data-lazy-src")) || /\blazy(load)?\b/i.test(e.getAttribute("class") || "");
            if (/^data:/i.test(src) && !js) return;
            if (loading === "lazy") lazy++;
            if (js) { jsLazy++; notes.push("Lazy-loaded by a script"); }
            if (fp === "high") prio++;
            if (top && (loading === "lazy" || js)) { lazyTop++; notes.push("Near the top of the page: do not lazy-load"); }
            if (!top && i >= 3 && loading !== "lazy" && !js) { eagerBelow++; notes.push("Could be lazy-loaded if below the first screen"); }
            if (!w || !h) { nodim++; notes.push("No width and height"); }
            rows.push([i + 1, (PA.abs(src, pg.url) || src).replace(/^https?:\/\/[^/]+/, "").slice(-60) || "(no src)", loading || "not set", fp || "not set", w && h ? w + " x " + h : "Not set", notes.join("; ") || "OK"]);
          });
          var fl = frames.filter(function (f) { return (f.getAttribute("loading") || "").toLowerCase() === "lazy"; }).length, checks = [];
          if (!rows.length && !frames.length) return [{ verdict: ["ok", "Nothing to check", "The page's HTML contains no images or iframes."] }];
          checks.push(lazyTop ? ["fail", lazyTop + " of the first two images are lazy-loaded.", "The first images are usually visible straight away. Lazy-loading them delays Largest Contentful Paint. Remove loading=\"lazy\" and consider fetchpriority=\"high\" on the main one."] : ["pass", "The first images are not lazy-loaded."]);
          checks.push(eagerBelow ? ["warn", eagerBelow + " later image(s) load eagerly.", "Add loading=\"lazy\" to images that start below the first screen."] : ["pass", "Later images are lazy-loaded."]);
          checks.push(nodim ? ["warn", nodim + " image(s) have no width and height attributes.", "Lazy-loaded images without dimensions cause layout shift when they appear."] : ["pass", "Every image has width and height attributes."]);
          if (frames.length) checks.push(fl < frames.length ? ["warn", (frames.length - fl) + " of " + frames.length + " iframe(s) are not lazy-loaded.", "Add loading=\"lazy\" to embeds such as maps and videos below the first screen."] : ["pass", "All " + frames.length + " iframe(s) are lazy-loaded."]);
          checks.push(prio ? ["pass", prio + " image(s) use fetchpriority=\"high\"."] : ["info", "No image uses fetchpriority=\"high\". Adding it to the main image can speed up Largest Contentful Paint."]);
          if (jsLazy) checks.push(["info", jsLazy + " image(s) are lazy-loaded by JavaScript. The browser's own loading attribute does the same job without a script."]);
          return [
            { stats: [["Images", rows.length], ["Lazy-loaded", lazy + jsLazy], ["Iframes", frames.length], ["Missing dimensions", nodim]] },
            { title: "Checks", checks: checks },
            { title: "Images in page order", csv: "lazy-loading.csv", empty: "No images.", table: { head: ["#", "Image", "loading", "fetchpriority", "Width x height", "Notes"], rows: rows, max: 200 } },
            { note: "Position is judged by order in the HTML: the first two images are treated as likely to be on the first screen, and images from the fourth on as likely to be below it. Check the flagged ones against the real layout." },
          ];
        });
      },
      guideUpdated: "December 2026 against web.dev's browser-level image lazy loading and Optimize Cumulative Layout Shift guides, Google Search Central's lazy-loading documentation and the 2025 Web Almanac performance chapter",
      guide: {
        about: [
          "The Lazy Load Checker is a free Passive Array tool, with no sign-up, that fetches a web page and lists every img element in its HTML, in page order, with its loading attribute, its fetchpriority attribute and its width and height attributes. The Lazy Load Checker also counts the page's iframes and how many of them have loading=\"lazy\", then runs up to six checks on the result.",
          "Lazy loading tells the browser to wait before downloading an image or iframe until the visitor scrolls near it. The loading=\"lazy\" attribute does this natively: according to web.dev, Chrome starts the download when an image is about 1,250 pixels from the viewport on a fast connection and about 2,500 pixels on a slower one. The setting cuts both ways. Images below the first screen save data when they are lazy, but an image that is visible when the page opens is delayed, which slows Largest Contentful Paint (LCP).",
          "The Lazy Load Checker reports four figures: Images, Lazy-loaded, Iframes and Missing dimensions. Under them it lists the checks, each marked as a pass, a warning, a failure or a note, and an Images in page order table with each image's number, path, loading and fetchpriority values, width and height, and a note. The table shows up to 200 images and can be downloaded as lazy-loading.csv.",
        ],
        how: [
          "Enter the full address of the page to check, such as https://example.com/blog/. Choose a page with images: a page whose HTML has no img or iframe elements returns Nothing to check.",
          "Press Check lazy loading. The Passive Array server fetches the page's HTML once; nothing is stored.",
          "Read the first check. A failure there means one of the first two images is lazy-loaded and should load normally.",
          "Go down the Images in page order table and compare each flagged image with where it really appears, on a phone and on a desktop screen.",
          "Change the loading and fetchpriority attributes in the template or the plugin settings, publish the page and run the check again.",
        ],
        sections: [
          {
            h: "What do the Lazy Load Checker's checks mean?",
            p: ["The Lazy Load Checker judges position only by the order of the img elements in the HTML, because it does not draw the page. It applies these rules:"],
            list: [
              "First images: the check fails if either of the first two img elements has loading=\"lazy\" or is lazy-loaded by a script. The first images are usually on the first screen, and lazy-loading them delays LCP. Remove loading=\"lazy\" from them.",
              "Later images: an image from the fourth one on that has neither loading=\"lazy\" nor a script lazy-loading marker is counted as loading eagerly, which is a warning. The third image is not judged either way, because it may or may not be on the first screen.",
              "Dimensions: an img element without both a width and a height attribute is a warning. Without them the browser cannot reserve space, so the content below jumps when the image arrives.",
              "Iframes: when any iframe lacks loading=\"lazy\", the check is a warning. Maps, videos and other embeds below the first screen are good candidates, because each one loads a whole separate page.",
              "fetchpriority: at least one image with fetchpriority=\"high\" is a pass. When no image has it, the Lazy Load Checker adds a note suggesting it for the main image.",
              "Script lazy loading: an img element with no src attribute but a data-src or data-lazy-src attribute, or with a class containing the word lazy or lazyload, is counted as lazy-loaded by a script, with a note that the browser's own loading attribute does the same job without JavaScript.",
            ],
          },
          {
            h: "Example: what does the Lazy Load Checker report for the Passive Array blog?",
            p: ["On 23 December 2026 the Lazy Load Checker gave this result for https://passivearray.com/blog/, a page of post cards with cover images:"],
            list: [
              "Images: 13, of which 9 are lazy-loaded, with 0 iframes and 0 missing dimensions. Every cover image has a width and height of 1200 x 630.",
              "First images: a pass. Image 1, the featured post's cover, has no loading attribute and has fetchpriority=\"high\", the recommended setup for a likely LCP image.",
              "Later images: a warning for 1 image. Image 4 loads eagerly, images 2 and 3 are not judged, and images 5 to 13 have loading=\"lazy\".",
              "fetchpriority: a pass, with 1 image using fetchpriority=\"high\".",
              "Whether image 4 needs loading=\"lazy\" depends on whether its card is on the first screen at common screen sizes, which only a look at the rendered page can settle.",
            ],
          },
          {
            h: "Which images should be lazy-loaded, and which should not?",
            p: [
              "Lazy-load images and iframes that start below the first screen, and load the images on the first screen normally. web.dev's lazy loading guide says not to lazy-load images that are likely to be in the viewport when the page loads, especially LCP images, because the browser has to finish layout before it knows a lazy image is in view.",
              "The mistake is common. The 2025 Web Almanac performance chapter found that about one in six mobile pages lazy-load their LCP image: 10.4% with the native loading attribute and 5.9% with JavaScript libraries that hide the address in an attribute such as data-src. Only 17.3% of mobile pages give the LCP image fetchpriority=\"high\".",
              "Adding fetchpriority=\"high\" to a lazy image does not cancel the delay, because the image is still not requested until it is near the viewport. web.dev advises using fetchpriority on its own for the LCP image, without loading=\"lazy\".",
            ],
          },
          {
            h: "Is lazy loading bad for SEO?",
            p: [
              "Lazy loading with the loading attribute is safe for Google Search. Google Search Central's lazy-loading documentation lists the browser's built-in lazy loading for images and iframes, the IntersectionObserver API and libraries that load content as it enters the viewport as supported methods.",
              "The risk is content that loads only after scrolling or clicking. Google's documentation says Google Search does not interact with the page, so an image that a script loads only on a scroll or click may never be seen. To test a page, use the URL Inspection Tool in Google Search Console and check that each image address appears in the src attribute of its img element in the rendered HTML.",
            ],
          },
          {
            h: "What can the Lazy Load Checker not see?",
            p: ["The Lazy Load Checker reads the HTML from one fetch of one page, without running scripts or drawing the layout:"],
            list: [
              "Position is an estimate. The first two img elements are treated as likely to be on the first screen and the fourth onward as likely to be below it, so a large header image placed after several small icons, or a layout that differs between phone and desktop, can make either estimate wrong.",
              "Images added by JavaScript after the page loads, CSS background images and images inside iframes are not listed. Iframes are counted in the checks but not listed in the table.",
              "Script lazy loading is inferred from the data-src, data-lazy-src and class markers, whether or not a script really acts on them. An image with both loading=\"lazy\" and a lazy class is counted twice in the Lazy-loaded figure.",
              "An image whose src is an inline data URI, with no lazy-loading marker, is skipped but keeps its place in the numbering.",
              "One page per check. A server that blocks automated requests returns an error, and other templates on the same site, such as blog posts or product pages, can use different settings, so check each main page type.",
            ],
          },
        ],
        faq: [
          ["Should all images be lazy-loaded?", "No. Lazy-load images that start below the first screen, and leave the logo and the first content images to load normally. The Lazy Load Checker fails a page when either of the first two img elements in its HTML is lazy-loaded, and suggests fetchpriority=\"high\" for the main image."],
          ["Does loading=\"lazy\" work in all browsers?", "Yes, in current versions of the major browsers. web.dev describes browser-level image lazy loading as well supported across all major browsers, with image support from Chrome 77, Edge 79 and Firefox 75, and iframe support in Firefox 121 and Safari 16.4. A browser that does not support the attribute loads the image normally."],
          ["Do lazy-loaded images need width and height?", "Yes. web.dev recommends width and height attributes on all img elements. A lazy image without them takes no space until it downloads, so the content below jumps as the visitor scrolls, which counts toward Cumulative Layout Shift. The 2025 Web Almanac found that 62% of mobile pages leave at least one image without explicit dimensions."],
          ["Should iframes such as YouTube videos and maps be lazy-loaded?", "Yes, when they start below the first screen. Each iframe loads a separate page with its own scripts, so loading=\"lazy\" on an embed below the first screen saves more than on a single image. The Lazy Load Checker warns when any iframe on the page lacks loading=\"lazy\", so ignore that warning for an embed that is on the first screen."],
          ["How is the Lazy Load Checker different from the Page Image Audit?", "The Lazy Load Checker looks at when images load: the loading and fetchpriority attributes and the order of images in the HTML. The Page Image Audit looks at the image files themselves: their format, their file size and whether they load at all. The Page Weight Breakdown shows how many bytes images add to a full page load."],
        ],
      },
    },
    {
      slug: "third-party-script-detector", name: "Third-Party Script Detector", kind: "F", button: "Detect scripts",
      lead: "List the external scripts, stylesheets, embeds and trackers in a page's HTML, the company behind each one and the scripts that block parsing.",
      fields: [URLF], test: { url: TEST_URL },
      run: function (v, ctx) {
        return PA.getPage(ctx, v.url).then(function (pg) {
          var d = pg.doc, host = PA.rootDomain ? PA.rootDomain(new URL(pg.url).hostname) : new URL(pg.url).hostname.replace(/^www\./, ""), found = [], add = function (u, kind, extra) { var h = ""; try { h = new URL(u).hostname; } catch (e) { return; } var root = PA.rootDomain ? PA.rootDomain(h) : h; if (root === host) return; var ven = vendor(u); found.push({ url: u, host: h, kind: kind, vendor: ven ? ven[1] : root, cat: ven ? ven[2] : "Unidentified", extra: extra || "" }); };
          P.scripts(d, pg.url).forEach(function (s) { if (s.src) add(s.src, "Script", s.async ? "async" : s.defer ? "defer" : s.type === "module" ? "module" : "blocking"); });
          P.all(d, "iframe[src]").forEach(function (f) { var u = PA.abs(f.getAttribute("src"), pg.url); if (u) add(u, "Iframe", (f.getAttribute("loading") || "").toLowerCase() === "lazy" ? "lazy" : "eager"); });
          P.styles(d, pg.url).forEach(function (s) { if (s.href) add(s.href, "Stylesheet", ""); });
          P.all(d, 'link[rel~="preconnect" i][href], link[rel~="dns-prefetch" i][href]').forEach(function (l) { var u = PA.abs(l.getAttribute("href"), pg.url); if (u) add(u, "Connection hint", ""); });
          var inline = P.all(d, "script:not([src])").map(function (s) { return s.textContent || ""; }).join("\n"), hidden = [];
          [[/googletagmanager\.com\/gtm\.js|GTM-[A-Z0-9]{4,}/, "Google Tag Manager"], [/gtag\(\s*['"]config['"]|G-[A-Z0-9]{8,}/, "Google Analytics"], [/fbq\(\s*['"]init['"]/, "Meta Pixel"], [/hotjar\.com|_hjSettings/, "Hotjar"], [/clarity\.ms\/tag/, "Microsoft Clarity"], [/ttq\.load\(/, "TikTok Pixel"], [/_linkedin_partner_id/, "LinkedIn Insight"], [/hs-script-loader/, "HubSpot"], [/Intercom\(|intercomSettings/, "Intercom"]].forEach(function (p) { if (p[0].test(inline) && !found.some(function (f) { return f.vendor === p[1] && f.kind === "Script"; })) hidden.push(p[1]); });
          var by = {};
          found.filter(function (f) { return f.kind !== "Connection hint"; }).forEach(function (f) { by[f.vendor] = by[f.vendor] || { cat: f.cat, n: 0, blocking: 0 }; by[f.vendor].n++; if (f.extra === "blocking") by[f.vendor].blocking++; });
          var vendors = Object.keys(by).sort(function (a, b) { return by[b].n - by[a].n; }), blocking = found.filter(function (f) { return f.extra === "blocking"; }).length, files = found.filter(function (f) { return f.kind !== "Connection hint"; });
          if (!files.length && !hidden.length) return [{ verdict: ["ok", "None found", "This page's HTML loads no scripts, styles or embeds from other domains."] }];
          return [
            { stats: [["Third parties", vendors.length + hidden.length], ["External files", files.length], ["Blocking scripts", blocking], ["Loaded by inline code", hidden.length]] },
            { verdict: blocking ? ["warn", "Blocking third parties", blocking + " third-party script(s) load without async or defer, so a slow response from that company delays your page."] : vendors.length + hidden.length > 10 ? ["warn", "Many third parties", "The page depends on " + (vendors.length + hidden.length) + " outside services. Each adds requests and script work."] : ["ok", "Reasonable", "No third-party script blocks rendering."] },
            { title: "Companies", csv: "third-parties.csv", table: { head: ["Company or domain", "Category", "Files", "Blocking"], rows: vendors.map(function (k) { return [k, by[k].cat, by[k].n, by[k].blocking || ""]; }).concat(hidden.map(function (h) { return [h, "Loaded by inline code", "", ""]; })) } },
            { title: "Files", csv: "third-party-files.csv", table: { head: ["Type", "URL", "Company", "Loading"], rows: found.map(function (f) { return [f.kind, { href: f.url, text: f.url.replace(/^https?:\/\//, "").slice(0, 80) }, f.vendor, f.extra]; }), max: 200 } },
            { note: "Found in the HTML the server sends. Tags that a tag manager injects after the page loads are not visible here: if Google Tag Manager is present, open its container to see what else it adds." },
          ];
        });
      },
      guideUpdated: "December 2026 against the HTTP Archive Web Almanac 2025 third parties chapter and MDN's script element reference (checked December 23, 2026)",
      guide: {
        about: [
          "The Third-Party Script Detector is a free Passive Array tool, with no sign-up, that fetches a web page and lists every script, stylesheet, iframe embed and connection hint in its HTML that comes from another domain, with the company behind each one. Third-party code such as analytics, ads, chat widgets, fonts, video players and consent banners adds network requests and browser work that the site owner does not control. The HTTP Archive Web Almanac 2025, published January 15, 2026, found that 90% or more of pages load at least one third party.",
          "Each third-party URL is matched against a built-in list of 60 known services, such as Google Tag Manager, Google Analytics, Meta Pixel, Hotjar, Microsoft Clarity, YouTube, Stripe, Cookiebot and jsDelivr, each with a category such as Analytics, Advertising, Chat, Consent or CDN library. A file that matches no entry is listed under its root domain with the category Unidentified. The detector also scans inline script code for the snippets of nine common tags that load their files with JavaScript, such as a GTM- container ID or a Meta Pixel fbq init call, and lists those tags as Loaded by inline code.",
        ],
        how: [
          "Enter the full address of the page to check, such as https://example.com/pricing. Check the templates that matter, such as the home page, a product page and the checkout, because each can load different tags.",
          "Press Detect scripts. Passive Array's server fetches the page's HTML once; it does not run the page's JavaScript, and nothing is stored.",
          "Read the verdict and the four figures: Third parties, External files, Blocking scripts and Loaded by inline code.",
          "Work down the Companies table and ask of each entry whether anyone still uses it.",
          "Download third-parties.csv and third-party-files.csv to share the inventory, or to compare it with a new run after a clean-up.",
        ],
        sections: [
          {
            h: "What do the Third-Party Script Detector results mean?",
            p: ["The Third-Party Script Detector shows four figures, a verdict and two tables:"],
            list: [
              "Third parties: the number of distinct companies or domains behind third-party files, plus the tags found only in inline code.",
              "External files: third-party scripts, stylesheets and iframes. Preconnect and dns-prefetch hints appear in the Files table but are not counted here.",
              "Blocking scripts: third-party script elements with no async or defer attribute that are not type module. MDN's script element reference says such a script is fetched and run before the browser carries on parsing the page.",
              "Loaded by inline code: tags recognised in inline code that have no matching script file in the HTML.",
              "Verdict: Blocking third parties when at least one third-party script is blocking, Many third parties when there are more than 10 third parties, and Reasonable otherwise.",
              "Companies table: each company or domain, its category, its number of files and how many of them block.",
              "Files table: every file with its type, URL, company and loading mode (async, defer, module or blocking for scripts; lazy or eager for iframes), up to 200 rows on screen and every row in the CSV.",
            ],
          },
          {
            h: "Example: what does the Third-Party Script Detector find on passivearray.com?",
            p: [
              "Run on December 23, 2026 on the passivearray.com home page, the Third-Party Script Detector found 2 third parties, 0 external files and 0 blocking scripts, with the verdict Reasonable. Both third parties were Loaded by inline code: Google Analytics and Microsoft Clarity. The home page's HTML loads only its own files, and inline scripts add the two analytics tags after the page has loaded, so neither tag appears as a file.",
              "The example shows why the Loaded by inline code figure matters. A page can load nothing from other domains in its HTML and still send data to several companies once its scripts run.",
            ],
          },
          {
            h: "How does the Third-Party Script Detector decide what counts as third party?",
            p: ["The Third-Party Script Detector compares root domains. It reduces the page's host name and each file's host name to a root domain: the last two labels, such as example.com, or the last three, such as example.co.uk, when the second-to-last label is co, com, org, net, gov, ac, edu, or, ne or go and the top-level domain has two letters. A file whose root domain differs from the page's root domain is third party. The rule approximates the registrable domain (eTLD+1) that the Web Almanac uses, but it does not read the full Public Suffix List, so a few cases come out differently:"],
            list: [
              "Your own subdomains are first party: cdn.example.com and shop.example.com do not appear when you check www.example.com.",
              "Your other domains are third party: files from example-cdn.net appear even if you own that domain, listed under their root domain as Unidentified.",
              "Shared hosting can hide files. On a site such as name.github.io, files from another-name.github.io share the root domain github.io and are treated as first party.",
              "A service on your own subdomain, such as static.example.com pointed at a content delivery network with a CNAME record, counts as first party, as it does in the Web Almanac.",
            ],
          },
          {
            h: "Do third-party scripts slow down a website?",
            p: [
              "Yes, third-party scripts can slow a page, and how much depends on how they load. A classic script without async or defer is fetched and run before the browser continues parsing the HTML, according to MDN's script element reference, so a slow server at another company holds up everything below the script tag. Scripts with async are fetched in parallel and run as soon as they arrive, scripts with defer run in order after parsing, and module scripts are deferred by default.",
              "Scripts that do not block still cost something: each one adds requests and JavaScript work on the browser's main thread, which can delay how fast the page responds to taps and clicks. The Third-Party Script Detector shows which scripts block parsing; for timings, run the page through the PageSpeed Checker, and for render-blocking files from every origin, use the Render-Blocking Resource Finder.",
            ],
          },
          {
            h: "How do you reduce the impact of third-party scripts?",
            p: ["Start by removing what nobody uses, then change how the rest loads:"],
            list: [
              "Remove tags for tools the team no longer uses; the Companies table is the inventory to check.",
              "Add async or defer to scripts that do not need to run before the page is parsed.",
              "Load chat widgets, video embeds and similar features only when the visitor interacts with them, and give iframes below the first screen loading=\"lazy\".",
              "Self-host fonts and small libraries instead of loading them from a public CDN.",
              "Review the tag manager container, which can add tags that never appear in the HTML.",
              "Run the Third-Party Script Detector again after the clean-up and compare the CSV files.",
            ],
          },
          {
            h: "What can the Third-Party Script Detector not see?",
            p: ["The Third-Party Script Detector reads the HTML the server sends and does not run the page's JavaScript, so it misses anything added later:"],
            list: [
              "Tags a tag manager injects. If Google Tag Manager is present, open its container to see what else it adds.",
              "Files that scripts or stylesheets load, such as tracking pixels, images and fonts requested from inside CSS. Only script, stylesheet, iframe, preconnect and dns-prefetch elements are read.",
              "Inline tags beyond the nine it recognises: Google Tag Manager, Google Analytics, Meta Pixel, Hotjar, Microsoft Clarity, TikTok Pixel, LinkedIn Insight, HubSpot and Intercom.",
              "Consent-managed scripts. Some consent tools give a script a type such as text/plain until the visitor agrees; the detector still lists such a script, and counts it as blocking when it has no async or defer attribute.",
              "Very large pages. HTML beyond 1.5 MB is not read, and a server that blocks automated requests returns an error instead of the page.",
              "Other versions of the page. A page can load different tags by country, device or signed-in state, and the detector makes one visit.",
            ],
          },
        ],
        faq: [
          ["What is the difference between first-party and third-party scripts?", "A first-party script is served from the site's own domain; a third-party script comes from another company's domain, such as googletagmanager.com or connect.facebook.net. The Third-Party Script Detector decides by root domain, so files from the site's own subdomains count as first party."],
          ["Why are some tags missing from the Third-Party Script Detector list?", "Tags fired from inside a tag manager, or added by any other script after the page loads, are not in the page's HTML, and the Third-Party Script Detector does not run JavaScript. Check the tag manager container itself, or the Network panel of your browser's developer tools."],
          ["Does async make a third-party script fast?", "No. Async stops a script from blocking HTML parsing, but the script still downloads and runs on the main thread when it arrives, which can delay responses to taps and clicks. Async removes the blocking label in the Third-Party Script Detector; it does not remove the cost."],
          ["Why does Google Analytics show as Google Tag Manager?", "Google Analytics 4's gtag.js library is served from www.googletagmanager.com, and the Third-Party Script Detector matches files by domain, so the gtag.js file is listed under Google Tag Manager. If the page's inline code also contains a gtag config call or a G- measurement ID, Google Analytics is added as a separate row, Loaded by inline code."],
          ["Does the Third-Party Script Detector check cookie consent or privacy compliance?", "No. The Third-Party Script Detector lists which companies' files a page's HTML loads; it does not check whether those services set cookies before consent or what data they collect."],
        ],
      },
    },
    {
      slug: "font-checker", name: "Web Font Checker", kind: "F", button: "Check fonts",
      lead: "Check the web fonts a page declares: families, font files, formats, font-display, preloads and Google Fonts settings, from a live fetch of the page.",
      fields: [URLF], test: { url: TEST_URL },
      run: function (v, ctx) {
        return PA.getPage(ctx, v.url).then(function (pg) {
          var d = pg.doc, sheets = P.styles(d, pg.url).filter(function (s) { return s.href; }).slice(0, 8), origin = new URL(pg.url).origin;
          var inline = P.all(d, "style").map(function (s) { return s.textContent || ""; }).join("\n");
          return PA.pool(sheets, 4, function (s) { return ctx.page(s.href, { accept: "text/css,*/*" }).then(function (r) { return { href: s.href, css: r.status === 200 ? r.body || "" : "" }; }, function () { return { href: s.href, css: "" }; }); }).then(function (res) {
            var faces = [], parse = function (css, where) {
              var re = /@font-face\s*\{([^}]*)\}/gi, m;
              while ((m = re.exec(css))) {
                var b = m[1], get = function (p) { var x = new RegExp("(?:^|;)\\s*" + p + "\\s*:\\s*([^;]+)", "i").exec(b); return x ? x[1].trim() : ""; }, src = get("src");
                var formats = PA.uniq((src.match(/\.(woff2|woff|ttf|otf|eot|svg)\b/gi) || []).map(function (x) { return x.slice(1).toLowerCase(); }).concat((src.match(/format\(\s*["']?([\w-]+)/gi) || []).map(function (x) { return x.replace(/format\(\s*["']?/i, "").toLowerCase().replace("truetype", "ttf").replace("opentype", "otf").replace("embedded-opentype", "eot"); })));
                var first = /url\(\s*["']?([^"')]+)/i.exec(src);
                faces.push({ family: get("font-family").replace(/["']/g, ""), weight: get("font-weight") || "400", style: get("font-style") || "normal", display: get("font-display"), formats: formats, where: where, url: first ? PA.abs(first[1], where === "inline" ? pg.url : where) || first[1] : "", range: !!get("unicode-range") });
              }
            };
            parse(inline, "inline"); res.forEach(function (r) { parse(r.css, r.href); });
            var gf = P.all(d, 'link[href*="fonts.googleapis.com"]').map(function (l) { return l.getAttribute("href") || ""; }).filter(function (h) { return /\/css/.test(h); }), preloads = P.all(d, 'link[rel~="preload" i][as="font" i]'), pc = P.all(d, 'link[rel~="preconnect" i]').map(function (l) { return l.getAttribute("href") || ""; });
            var fams = PA.uniq(faces.map(function (f) { return f.family; }).filter(Boolean)), noDisp = faces.filter(function (f) { return !f.display; }), block = faces.filter(function (f) { return /^(block|auto)$/i.test(f.display); }), old = faces.filter(function (f) { return f.formats.length && f.formats.indexOf("woff2") < 0; }), ext = faces.filter(function (f) { return f.url && /^https?:/.test(f.url) && f.url.indexOf(origin) !== 0; });
            if (!faces.length && !gf.length) return [{ verdict: ["ok", "No web fonts found", "No @font-face rules were found in the page's inline styles or its first " + sheets.length + " stylesheet(s). The page may use system fonts, or load fonts through a script."] }];
            var checks = [];
            checks.push(fams.length > 3 ? ["warn", fams.length + " font families are loaded: " + fams.slice(0, 8).join(", ") + ".", "Two families is usually enough. Each one adds downloads."] : ["pass", fams.length + " font famil" + (fams.length === 1 ? "y" : "ies") + ": " + (fams.join(", ") || "from Google Fonts") + "."]);
            checks.push(faces.length > 8 ? ["warn", faces.length + " font files are declared.", "Drop weights and styles you do not use, or switch to a variable font."] : ["pass", faces.length + " font file(s) declared."]);
            if (faces.length) checks.push(noDisp.length ? ["warn", noDisp.length + " @font-face rule(s) have no font-display.", "Add font-display: swap (or optional) so text shows in a fallback font while the web font loads."] : block.length ? ["warn", block.length + " rule(s) use font-display: " + block[0].display + ", which can hide text while the font loads."] : ["pass", "Every @font-face rule sets font-display."]);
            if (faces.length) checks.push(old.length ? ["warn", old.length + " font(s) are not offered as WOFF2.", "WOFF2 is the smallest format and works in every current browser."] : ["pass", "Fonts are served as WOFF2."]);
            gf.forEach(function (h) { checks.push(/[?&]display=/.test(h) ? ["pass", "The Google Fonts stylesheet sets a display value."] : ["warn", "The Google Fonts link has no display parameter.", "Add &display=swap to the address."]); });
            if (gf.length || ext.length) checks.push(pc.some(function (h) { return /fonts\.gstatic\.com/.test(h); }) || !gf.length ? ["info", "Fonts are loaded from another domain. Self-hosting them removes an extra connection."] : ["warn", "Google Fonts is used without a preconnect to fonts.gstatic.com.", "Add <link rel=\"preconnect\" href=\"https://fonts.gstatic.com\" crossorigin>."]);
            checks.push(preloads.length ? (preloads.some(function (l) { return !l.hasAttribute("crossorigin"); }) ? ["fail", "A font preload is missing the crossorigin attribute, so the font is downloaded twice.", "Add crossorigin to every font preload, even for fonts on your own domain."] : ["pass", preloads.length + " font(s) preloaded."]) : ["info", "No fonts are preloaded. Preloading the one or two fonts used on the first screen can reduce the flash of fallback text."]);
            if (preloads.length > 3) checks.push(["warn", preloads.length + " fonts are preloaded. Preload only what the first screen needs; too many compete with more important files."]);
            return [
              { stats: [["Families", fams.length || gf.length], ["Font files", faces.length], ["Without font-display", noDisp.length], ["Preloaded", preloads.length]] },
              { title: "Checks", checks: checks },
              faces.length ? { title: "Fonts declared", csv: "fonts.csv", table: { head: ["Family", "Weight", "Style", "font-display", "Formats", "Declared in"], rows: faces.slice(0, 80).map(function (f) { return [f.family || "(unnamed)", f.weight, f.style, f.display || "not set", f.formats.join(", ") || "unknown", f.where === "inline" ? "Inline style" : f.where.replace(/^https?:\/\//, "").slice(0, 50)]; }), max: 80 } } : null,
              { note: "Read from the page's inline styles and its first " + sheets.length + " stylesheet(s). A font declared in CSS is only downloaded if the page uses it, so not every row is necessarily loaded. Fonts added by scripts or by @import are not listed." },
            ];
          });
        });
      },
      guideUpdated: "December 2026 against web.dev's font best practices and Optimize web fonts guides, the Google Fonts CSS API documentation and Chrome's HTTP cache partitioning announcement",
      guide: {
        about: [
          "The Web Font Checker is a free Passive Array tool, with no sign-up, that fetches a web page and lists the web fonts its CSS declares: each font family, weight and style, the file formats offered, the font-display value and which fonts are preloaded. The Web Font Checker reads the @font-face rules in the page's inline style elements and in up to 8 linked stylesheets, then runs a set of checks on them.",
          "Web fonts affect page speed in two ways. Each font file is an extra download, and until a font arrives the browser must choose between showing text in a fallback font and hiding it. According to web.dev's font best practices guide, font-display: block hides text for 2 to 3 seconds while the font loads, swap shows fallback text at once, and optional uses the web font only if it arrives within about 100 milliseconds.",
          "The Web Font Checker reports four figures: Families, Font files, Without font-display and Preloaded. Under them it lists the checks, each marked as a pass, a warning, a failure or a note, and a Fonts declared table of up to 80 @font-face rules with the family, weight, style, font-display value, formats and the stylesheet that declares each one. The table can be downloaded as fonts.csv.",
        ],
        how: [
          "Enter the full address of the page to check, such as https://example.com/. The Web Font Checker needs an HTML page, so enter a page address, not a stylesheet or a font file.",
          "Press Check fonts. The Passive Array server fetches the page and its stylesheets once; nothing is stored.",
          "Read the four figures, then the checks. Each warning and failure names the fix to make.",
          "Use the Fonts declared table to find weights and styles the design no longer uses, and fonts with no font-display value or no WOFF2 file.",
          "Fix the CSS or the link elements in the page head, publish the change and run the check again.",
        ],
        sections: [
          {
            h: "What do the Web Font Checker's checks mean?",
            p: ["The Web Font Checker applies the same thresholds to every page. Each check, and what to do when it is not a pass:"],
            list: [
              "Font families: more than 3 families is a warning, because each family adds downloads. Two families, one for headings and one for body text, cover most designs.",
              "Font files: more than 8 @font-face rules is a warning. Remove the weights and styles the design does not use, or replace several weights with one variable font.",
              "font-display: a rule with no font-display is a warning, and so is a rule set to block or auto, because both can hide text while the font loads. Set font-display: swap, or optional where a stable layout matters more than showing the web font on every view.",
              "WOFF2: a rule that offers other formats but no WOFF2 file is a warning. web.dev says WOFF2 has the widest browser support and compresses about 30% better than WOFF.",
              "Google Fonts display: a fonts.googleapis.com stylesheet link with no display parameter is a warning. Add &display=swap to the address; the Google Fonts CSS API accepts auto, block, swap, fallback and optional.",
              "Preconnect: a page that uses Google Fonts with no preconnect link to fonts.gstatic.com gets a warning, because the font files come from a second domain. Fonts from any other domain get a note that self-hosting removes the extra connection.",
              "Preload: a font preload without the crossorigin attribute is a failure, because the font is then downloaded twice. More than 3 font preloads is a warning, and a page with no font preload gets a note suggesting the one or two fonts used on the first screen.",
            ],
          },
          {
            h: "Example: what does the Web Font Checker report for passivearray.com?",
            p: ["On 23 December 2026 the Web Font Checker's own test page, the passivearray.com home page, gave this result from 2 stylesheets:"],
            list: [
              "Families: 4, a warning. The four are Poppins Fallback, Poppins, Geist and Geist Mono, so the page loads three downloadable families plus one fallback face.",
              "Font files: 11, a warning. Poppins has 8 rules because each of its four weights, 400, 500, 600 and 700, is split into a Latin file and an extended Latin file with unicode-range, and a browser downloads a subset only when the page uses its characters.",
              "Without font-display: 1. The rule is Poppins Fallback, which points to the installed Arial font with local() and resizes it to match Poppins. It downloads no file, so the warning can be ignored.",
              "WOFF2: a pass. Every downloadable font on the page is served as WOFF2.",
              "Preloaded: 3, a pass, so every font preload has the crossorigin attribute.",
            ],
          },
          {
            h: "Which font-display value should I use?",
            p: [
              "font-display: swap suits most sites: text appears at once in a fallback font and changes to the web font when the file arrives. web.dev calls swap the most widely used value. The trade-off is a visible change of typeface, which can shift the layout if the fallback font has different proportions.",
              "font-display: optional suits pages where layout stability matters most, because the browser waits about 100 milliseconds for the web font and otherwise keeps the fallback font. fallback sits between the two, with a 100 millisecond block period and a 3 second swap period. A fallback @font-face rule with size-adjust and ascent, descent and line-gap overrides, like the Poppins Fallback rule in the example, reduces the shift when the web font swaps in.",
            ],
          },
          {
            h: "What can the Web Font Checker not see?",
            p: ["The Web Font Checker reads the CSS from one fetch of one page, so some fonts and settings are outside its view:"],
            list: [
              "Fonts added by JavaScript or through @import are not listed. The Web Font Checker reads the page's HTML, its inline style elements and its first 8 linked stylesheets, and it does not run scripts.",
              "Declared is not the same as downloaded. A browser downloads a font only when the page uses it, and a unicode-range subset only when the page contains its characters, so the Font files figure can be higher than the number of files a visitor receives. The Network panel in Chrome DevTools, filtered to Font, shows what a browser actually downloaded.",
              "Google Fonts sends different CSS to different browsers. The Web Font Checker's server request receives TrueType files from fonts.googleapis.com, while current browsers receive WOFF2 files split into unicode-range subsets, so a Google Fonts page can show a WOFF2 warning and a lower file count than a browser would see.",
              "Fallback faces are counted. An @font-face rule that only points to an installed font with local() counts as a family and a font file, and is flagged when it has no font-display, although it downloads nothing.",
              "One page per check. Each stylesheet is read up to 1,500 KB, a server that blocks automated requests returns no CSS to check, and other templates on the same site can load different fonts, so check each main page type.",
            ],
          },
        ],
        faq: [
          ["What does font-display: swap do?", "font-display: swap tells the browser to show text immediately in a fallback font and swap in the web font when the file has loaded. Text is never invisible; the trade-off is a brief change of typeface, which can shift the layout if the two fonts have different widths."],
          ["Should I self-host Google Fonts?", "Self-hosting usually helps. Self-hosted fonts remove the connections to fonts.googleapis.com and fonts.gstatic.com and can be preloaded. Since Chrome 86 (2020), Chrome partitions its HTTP cache by site, so a Google Fonts file cached on another site is not reused on yours. web.dev's font best practices guide adds that the difference is less clear cut in practice, so serve self-hosted fonts from a CDN over HTTP/2."],
          ["How many web fonts are too many?", "The Web Font Checker warns at more than 3 families or more than 8 @font-face rules. Two families and four or five font files cover most designs, and a variable font can replace several weights of one family with a single file."],
          ["Why does a font preload need the crossorigin attribute?", "Fonts are always requested in CORS mode, even from the same domain. A preload link without crossorigin does not match that request, so the browser downloads the font a second time. The Web Font Checker marks any font preload without crossorigin as a failure."],
          ["Do web fonts affect Core Web Vitals?", "Yes. A font that hides text delays when that text is painted, which matters for Largest Contentful Paint when the largest element is text, and a font that swaps in with different proportions can cause Cumulative Layout Shift. web.dev notes that swapping fonts can affect CLS unless the font is preloaded early or another font-display value is used. The PageSpeed Checker on Passive Array shows both metrics for a page."],
        ],
      },
    },
    {
      slug: "image-compressor", name: "Image Compressor", kind: "C", button: "Compress images",
      lead: "Compress up to 20 JPG, PNG and WebP images at once in your browser, with a quality setting and optional resize. Free, no upload, no sign-up.",
      fields: [IMG_FIELD(true), { id: "q", label: "Quality", hint: "1 to 100; 75 to 85 suits most photos", type: "number", value: "80", half: true, min: 1 }, { id: "fmt", label: "Save as", type: "select", half: true, value: "same", options: [["same", "Same format"], ["image/jpeg", "JPG"], ["image/webp", "WebP"]] }, { id: "maxw", label: "Maximum width in pixels", hint: "optional; wider images are scaled down", type: "number", value: "", half: true, min: 1 }],
      run: function (v) {
        var q = PA.clamp(num(v.q, 80), 1, 100) / 100, maxW = num(v.maxw, 0);
        return batch(v, function (f) { var src = /png/i.test(f.type) ? "image/png" : /webp/i.test(f.type) ? "image/webp" : "image/jpeg", mime = v.fmt === "same" ? src : v.fmt; return { mime: mime, q: mime === "image/png" ? undefined : q, maxW: maxW, suffix: "-min" }; });
      },
      guideUpdated: "December 2026 against the WHATWG HTML standard (canvas image encoding and animated image sources), the W3C PNG specification, Google's WebP documentation, web.dev guidance on Largest Contentful Paint and browser support data for canvas WebP encoding (caniuse and MDN)",
      guide: {
        about: [
          "The Image Compressor is a free Passive Array tool, with no sign-up, that makes JPG, PNG and WebP files smaller so web pages download faster. Choose up to 20 images and the Image Compressor decodes each one, redraws it no wider than the width you allow, and saves a new copy at the Quality you set, in the same format, as JPG or as WebP. For every file it reports the size before and after, the change as a percentage, and a download link whenever the new copy is smaller than the original.",
          "Compression runs on your own device, using the image encoder built into your browser. No file is sent to a server, which makes the Image Compressor suitable for client work, product photos before a launch and anything else that is not public yet.",
          "JPG and WebP output from the Image Compressor is lossy: the encoder discards detail it expects you will not notice, and the Quality number controls how much goes. The WHATWG HTML standard applies a quality value only to image formats that support variable quality, such as JPEG, so Quality has no effect when the output is PNG. A PNG saved as PNG again is re-encoded without loss and seldom shrinks much.",
        ],
        how: [
          "Click the Images field and select one or more JPG, PNG or WebP files. The Image Compressor handles up to 20 per run and skips any beyond the first 20. There is no file size limit, but very large images take longer because the browser has to decode every pixel.",
          "Set Quality between 1 and 100. It starts at 80, and the hint beside it suggests 75 to 85 for most photos.",
          "Pick an output under Save as: Same format, JPG or WebP. Same format keeps PNG as PNG and WebP as WebP, and saves every other type, such as GIF, as JPG.",
          "If the originals are wider than they will ever be displayed, enter a Maximum width in pixels. Wider images are scaled down with their proportions kept; narrower ones keep their size.",
          "Press Compress images, review the Results table, and use the Download link in each row. New files are named after the originals with -min added.",
        ],
        sections: [
          {
            h: "How do you read the Image Compressor's results?",
            p: [
              "The Image Compressor shows four tiles above its table: Files, Before, After and Saved, where Saved is the overall reduction as a percentage. The Results table below gives one row per file with its name, the output dimensions in pixels, the original and new sizes, and the Change, where a minus sign means the file got smaller.",
              "When re-encoding fails to produce a smaller file, the row reads Already smaller; keep the original instead of offering a download, and the After total counts the original size for that file. This is most likely with images that were already well optimised, and with PNG files saved as PNG again.",
              "A file the browser cannot open shows the error message in the Download column, with After left blank. The same column reports it when you choose WebP in a browser that cannot write WebP, rather than saving a file in the wrong format. Animated GIFs come out as a single still picture, because the HTML standard has a canvas draw the default image of an animation, or its first frame when there is no default.",
              "Before you replace the originals, look at the compressed files at the size they will appear on the page. Skies, skin tones, gradients and small text are where compression artefacts show first.",
            ],
          },
          {
            h: "Which quality setting and output format should you choose?",
            p: [
              "For photographs, begin at Quality 80 and lower the number in steps of five until you can see a difference, then go back one step. Large hero and background images usually tolerate a lower setting than product close-ups that shoppers zoom into. Always compress from the original rather than from an already compressed copy, because every lossy save discards detail again.",
              "PNG is a lossless format under the W3C PNG specification, so re-saving a PNG as PNG cannot throw detail away and seldom shrinks it much. If the PNG holds a photograph, choose JPG or WebP under Save as. Keep PNG for screenshots, logos and flat graphics with crisp edges, or choose WebP, which Google's WebP documentation says supports transparency in lossy files, typically three times smaller than PNG, as well as in lossless ones.",
              "JPG has no transparency, so when a transparent PNG is saved as JPG the Image Compressor fills the see-through areas with white. Choose WebP instead when the background has to stay transparent.",
              "The WebP choice under Save as relies on your browser's own encoder. Writing WebP from a canvas works in current Chrome, Edge and Firefox, but caniuse shows no Safari release, on Mac, iPhone or iPad, that can do it as of December 2026, even though Safari displays WebP. Other iPhone and iPad browsers mostly share Safari's engine, so open this page in Chrome, Edge or Firefox on a computer or Android device when you want WebP output.",
            ],
          },
          {
            h: "When should you use the Image Compressor instead of the WebP converter?",
            p: [
              "Use the Image Compressor when you want a smaller file and may need to keep JPG or PNG; use the WebP converter when you want every image in WebP. Both tools share the same in-browser engine but make different promises. The compressor only offers a download when the new copy beats the original. The WebP converter always hands over the WebP file, even in the rare case it is larger, and adds example HTML for serving it with a fallback.",
              "Reach for the compressor when a destination insists on JPG or PNG, such as an upload form that refuses WebP, or when you simply want a lighter version of the same file type. Reach for the converter when you control the page markup and want one modern format throughout. For exact dimensions or a crop to a new shape, run the image resizer first and compress its output.",
              "Shrinking images pays off most for large pictures near the top of a page, because an image there can be the page's Largest Contentful Paint element. web.dev counts an LCP of 2.5 seconds or less as good, measured at the 75th percentile of page loads. Run the PageSpeed checker afterwards to see whether image items have dropped off its list of opportunities.",
            ],
          },
        ],
        faq: [
          ["What quality setting should I use?", "Start at the Image Compressor's default of 80 for photographs and compare by eye; the field hint suggests 75 to 85 for most photos. Go lower for big background images where fine detail matters less, and higher for images containing text or fine patterns."],
          ["Why did my PNG not get smaller?", "PNG compression is lossless and the Quality setting does not apply to it, so re-saving a PNG as PNG often changes little. Save photographic PNGs as JPG or WebP for a real saving. If the new file is not smaller, the Image Compressor tells you to keep the original."],
          ["Are my images uploaded?", "No. The Image Compressor has your browser read and encode the files on your device, and each download link points to a copy held in the browser's memory."],
          ["Does compressing remove EXIF data such as location?", "Yes. The Image Compressor builds each new file from the decoded pixels only, so camera details, GPS coordinates and other metadata in the original are not copied across. Keep the original if you need that information."],
          ["Can I compress an image to a specific size, such as 100 KB?", "Not in one step. The Image Compressor has no target file size setting. Lower Quality in steps of five and press Compress images again until the After figure fits, and enter a Maximum width if the image is wider than it will be shown: halving the width also halves the height, which leaves a quarter of the pixels to encode."],
        ],
      },
    },
    {
      slug: "webp-converter", name: "WebP Converter", kind: "C", button: "Convert to WebP",
      lead: "Convert JPG and PNG images to WebP in your browser, up to 20 at a time, with transparency kept. Nothing is uploaded.",
      fields: [IMG_FIELD(true), { id: "q", label: "Quality", hint: "1 to 100", type: "number", value: "82", half: true, min: 1 }, { id: "maxw", label: "Maximum width in pixels", hint: "optional", type: "number", value: "", half: true, min: 1 }],
      run: function (v) {
        var q = PA.clamp(num(v.q, 82), 1, 100) / 100, maxW = num(v.maxw, 0);
        return batch(v, function () { return { mime: "image/webp", q: q, maxW: maxW, always: true }; }).then(function (b) { if (Array.isArray(b)) b.push({ title: "Use it with a fallback", code: '<picture>\n  <source srcset="image.webp" type="image/webp">\n  <img src="image.jpg" alt="Describe the image" width="800" height="600">\n</picture>' }); return b; });
      },
      guideUpdated: "December 2026 against Google's WebP documentation, WebP FAQ and cwebp reference, the WHATWG HTML standard (picture element and canvas), browser support data for canvas WebP encoding (caniuse and MDN), and web.dev guidance on layout shift and LCP",
      guide: {
        about: [
          "The Passive Array WebP converter is a free browser tool that turns JPG and PNG images into WebP, the image format Google developed for the web with both lossy and lossless compression. It converts up to 20 images per run on your own device, uploads nothing, needs no sign-up, and gives a WebP download for each file, provided your browser can encode WebP.",
          "A transparent PNG stays transparent when converted to WebP. Google's documentation says lossy WebP supports transparency, typically at about a third of the PNG file size, and lossless WebP adds transparency for about 22% more bytes. The converter adds no background, so in a browser that encodes WebP a see-through PNG becomes a see-through WebP rather than gaining a white box behind it.",
          "Google's WebP FAQ lists WebP display support in Chrome, Edge, Firefox, Opera and Safari from version 14 (iOS 14 and macOS Big Sur), so for most sites the WebP file can replace the original outright. If you still want a safety net for older browsers, the results include a picture element you can copy that serves WebP with a JPG fallback.",
          "Displaying WebP and creating WebP are different browser abilities. To make WebP files with this converter you need a browser whose canvas can encode WebP: caniuse lists Chrome from version 50, Edge from 79 and Firefox from 96, and no version of Safari on Mac, iPhone or iPad as of December 2026. Most other iPhone and iPad browsers run on Safari's WebKit engine and cannot encode WebP either. Open this page in Chrome, Edge or Firefox to convert. In a browser that cannot create WebP, the tool says so for each file instead of saving a file with the wrong format.",
        ],
        how: [
          "Select your JPG or PNG files in the Images field. WebP files and other image types your browser can open are accepted too; only the first 20 are converted in one run, so convert larger sets in batches.",
          "Set Quality from 1 to 100. The default is 82; lower it for large photos where a smaller file matters more than fine detail.",
          "Optionally fill in Maximum width in pixels to scale wide images down in the same step. Proportions are kept and narrower images are never enlarged.",
          "In Chrome, Edge or Firefox, press Convert to WebP and download each file from the Results table. Each new file is named after its original, with a .webp extension.",
          "Copy the example under Use it with a fallback if you want to keep the original image as a backup for browsers without WebP.",
        ],
        sections: [
          {
            h: "How do you read the WebP conversion results?",
            p: [
              "The WebP converter's results open with four tiles: the number of files, their combined size before and after, and the total saving as a percentage, which turns negative if the WebP files are bigger overall. Each row of the Results table gives the output dimensions in pixels, the size of the source and of the WebP, and the change, where a minus sign is a saving and a plus sign means the WebP came out bigger. A file that fails shows its error message in the Download column.",
              "Unlike the image compressor, this converter offers every WebP for download even when it is larger than the original, because the point is to change the format. A bigger file is uncommon. Google's WebP FAQ warns that converting a JPEG saved at quality 80 to WebP at quality 95 will usually give a larger file, so if a JPG grows, convert it again at a lower Quality or keep the original.",
              "The Quality setting trades detail for size. The converter starts at 82, while Google's own cwebp encoder defaults to 75 on the same 0 to 100 scale. Screenshots, charts and images with small lettering show soft edges first, so check those at full size before you replace anything.",
            ],
          },
          {
            h: "How do you put WebP images on your site?",
            p: [
              "To put WebP images on your site, upload the WebP files next to or in place of the originals and update the image addresses in your pages. Confirm that your CMS or host accepts WebP uploads before deleting anything.",
              "To keep a fallback, use the picture element shown under Use it with a fallback. Under the HTML standard, the browser takes the WebP source when it supports that type and otherwise loads the JPG in the img element. Keep the alt text, width and height on the img element; web.dev's layout shift guidance recommends width and height on every image so the browser can reserve its space.",
              "Images set as CSS backgrounds are not covered by the picture element. For those, point the url() in the stylesheet at the WebP file.",
            ],
          },
          {
            h: "What can the WebP converter not do?",
            p: [
              "The WebP converter changes the format and, if you ask, the width. It does not crop, set exact dimensions or keep animation. For exact dimensions or a crop, run the image resizer first and then convert, so each WebP is encoded at the size it will actually be shown.",
              "Animated GIFs are not a good fit: drawing to a canvas keeps a single frame, which the HTML standard defines as the animation's default image or its first frame, so the output is a still WebP.",
              "Camera details and location data stay behind. The converter encodes only the pixels it draws, so EXIF fields such as GPS position and camera model are not written into the WebP. Keep the original if you need them.",
              "Very large images need scaling down first. Google's WebP FAQ puts the maximum size of a WebP image at 16,383 by 16,383 pixels, so enter a Maximum width for panoramas wider than that. The converter sets no file size limit of its own, though big photos take longer because your browser decodes and re-encodes every one.",
              "Choose the image compressor instead when a destination only takes JPG or PNG, or when you just want a lighter copy of the same file type; it keeps its download hidden whenever the result is not smaller.",
            ],
          },
        ],
        faq: [
          ["Is WebP better than JPG and PNG?", "For images on web pages, usually. Google's WebP page reports lossy WebP files 25 to 34% smaller than comparable JPEGs at equivalent SSIM quality, and lossless WebP files 26% smaller than PNGs. JPG and PNG are still accepted more widely outside browsers, so keep your originals."],
          ["Does WebP keep transparency?", "Yes. Google's documentation says both lossy and lossless WebP support transparency, and this converter does not paint a background, so transparent parts of a PNG stay transparent as long as your browser can encode WebP."],
          ["Do all browsers support WebP?", "All current major browsers display WebP: Google's WebP FAQ lists Chrome, Edge, Firefox, Opera and Safari 14 or later. Creating WebP is another matter. This converter needs Chrome, Edge or Firefox, because Safari and most browsers on iPhone and iPad cannot encode WebP. For visitors on much older browsers, use the picture element fallback shown with your results."],
          ["Can I convert WebP back to JPG or PNG?", "Not with the WebP converter, which only writes WebP. Open the WebP file in the Passive Array image resizer, enter its original width, and choose JPG or PNG under Save as. JPG has no transparency, so see-through areas are filled with the padding colour, white by default."],
          ["Will converting to WebP improve my PageSpeed score?", "It can when images make up a large share of the page. web.dev's LCP guide lists modern image formats among the ways to shorten resource load time. Run the PageSpeed checker before and after to see whether image items leave its Biggest opportunities list."],
        ],
      },
    },
    {
      slug: "image-resizer", name: "Image Resizer", kind: "C", button: "Resize image",
      lead: "Resize or crop an image to exact pixel dimensions in your browser, keep its proportions or fill a new shape, and save it as JPG, PNG or WebP. No upload.",
      fields: [IMG_FIELD(false), { id: "w", label: "Width in pixels", type: "number", value: "1200", half: true, min: 1 }, { id: "h", label: "Height in pixels", hint: "leave empty to keep the proportions", type: "number", value: "", half: true, min: 1 }, { id: "fit", label: "If the shape differs", type: "select", half: true, value: "cover", options: [["cover", "Crop to fill"], ["contain", "Fit inside, with padding"], ["stretch", "Stretch"]] }, { id: "fmt", label: "Save as", type: "select", half: true, value: "image/jpeg", options: [["image/jpeg", "JPG"], ["image/webp", "WebP"], ["image/png", "PNG"]] }, { id: "q", label: "Quality", type: "number", value: "85", half: true, min: 1 }, { id: "bg", label: "Padding colour", type: "text", value: "#ffffff", half: true }],
      run: function (v) {
        var f = v.files;
        if (!f) return NO_FILE("an image");
        if (!hasCanvas()) return { note: "Image tools run in a web browser." };
        return loadImg(f.text).then(function (img) {
          var sw = img.naturalWidth, sh = img.naturalHeight, w = Math.round(num(v.w, 0)), h = Math.round(num(v.h, 0));
          if (!w && !h) throw new Error("Enter a width, a height, or both.");
          if (!w) w = Math.round(h * sw / sh); if (!h) h = Math.round(w * sh / sw);
          if (w > 8000 || h > 8000) throw new Error("Keep each side to 8,000 pixels or fewer.");
          var bg = /^#[0-9a-f]{3,8}$/i.test(v.bg.trim()) ? v.bg.trim() : "#ffffff", c = render(img, w, h, { fit: v.fit, bg: v.fmt === "image/jpeg" || v.fit === "contain" ? bg : null });
          return PA.blobOf(c, v.fmt, v.fmt === "image/png" ? undefined : PA.clamp(num(v.q, 85), 1, 100) / 100).then(function (b) {
            var name = baseName(f.name) + "-" + w + "x" + h + "." + EXT[v.fmt];
            return [
              { stats: [["Original", sw + " x " + sh, kb(f.size)], ["Resized", w + " x " + h, kb(b.size)], ["Change", f.size ? (b.size < f.size ? "-" : "+") + Math.abs(Math.round((1 - b.size / f.size) * 100)) + "%" : ""]] },
              w > sw || h > sh ? { verdict: ["warn", "Enlarged", "The new size is larger than the original, so the image will look soft. Start from a larger file if you can."] } : null,
              { html: '<p style="text-align:center"><img src="' + esc(URL.createObjectURL(b)) + '" alt="Resized preview" style="max-width:100%;max-height:360px;border-radius:8px"></p><p style="text-align:center">' + dl(b, name, "Download " + name) + "</p>" },
              { note: "Processed in your browser; the image is not uploaded." },
            ];
          });
        });
      },
      guideUpdated: "December 2026 against web.dev's guide to serving images with correct dimensions and Facebook's Images in Link Shares guide",
      guide: {
        about: [
          "The Image Resizer is a free Passive Array tool, with no sign-up, that changes an image to the exact width and height you set and saves it as a JPG, PNG or WebP file. Choose one JPG, PNG, WebP or SVG image, enter the new size and press Resize image; the Image Resizer shows the original and new dimensions and file sizes, a preview and a download button. The Image Resizer runs in your browser, so the image is never uploaded.",
          "Resizing matters for page speed because a browser downloads the whole file even when it displays the image smaller. web.dev's guide to serving images with correct dimensions says an image that was not scaled down before being added to the page wastes users' data and hurts page performance, and Lighthouse lists such images under Properly size images.",
          "The Image Resizer draws the image onto a browser canvas at the new size with high-quality smoothing, then saves it in the chosen format. JPG and WebP use the Quality setting, from 1 to 100 with 85 as the default; PNG is lossless and ignores it. The new file is named after the original with the size added, for example photo-1200x800.jpg.",
        ],
        how: [
          "Choose an image with the Image field. JPG, PNG, WebP and SVG files work.",
          "Enter the new width in pixels. Leave the height empty to keep the original proportions, or enter both to get an exact size.",
          "If the new shape differs from the original, choose Crop to fill, Fit inside with padding, or Stretch, and set the padding colour if you choose Fit inside.",
          "Choose Save as JPG, WebP or PNG and, for JPG or WebP, a quality from 1 to 100.",
          "Press Resize image, check the preview and the new file size, then press the download button.",
        ],
        sections: [
          {
            h: "What do Crop to fill, Fit inside and Stretch do?",
            p: ["The If the shape differs setting matters only when the new width and height have a different aspect ratio from the original image. For a 4,000 by 3,000 pixel photo resized to 1,200 by 630 pixels, the three choices give these results:"],
            list: [
              "Crop to fill scales the photo to 1,200 by 900 pixels, so that it covers the whole area, then trims 135 pixels from the top and 135 from the bottom, keeping the centre. Nothing is stretched, but the edges of the photo are lost.",
              "Fit inside, with padding scales the photo to 840 by 630 pixels, so that all of it fits, and fills a 180 pixel band on the left and on the right with the padding colour, white by default.",
              "Stretch scales the width and the height separately to 1,200 by 630 pixels, which squashes the photo. Use Stretch only for textures or patterns where distortion does not show.",
            ],
          },
          {
            h: "What size should website images be?",
            p: [
              "A website image should be about as wide as the largest size it is displayed at, doubled for sharpness on high-density screens if that matters, and no larger. A photo 4,000 by 3,000 pixels shown at 800 by 600 pixels carries 25 times as many pixels as the space can show.",
              "Find the displayed size in the Elements panel of Chrome DevTools, as web.dev suggests, then resize to that width or twice it. For an Open Graph image shared on Facebook, Facebook's Images in Link Shares guide recommends at least 1,200 by 630 pixels, as of December 2026. For images that appear at different sizes on phones and desktops, make several widths and serve them with srcset; the Srcset Generator on Passive Array writes that code.",
            ],
          },
          {
            h: "Will resizing an image reduce its file size?",
            p: [
              "Resizing a large photo to a smaller size usually cuts the file size sharply, and the Image Resizer shows the change as a percentage next to the original and new sizes. The file can grow instead when the image is enlarged, when a JPG is saved as PNG, or when the quality is set higher than the original's.",
              "For the smallest file at a given size, save photos as WebP or JPG at a quality of about 75 to 85, and keep PNG for graphics with sharp edges or transparency. The Image Compressor on Passive Array compresses up to 20 images at once, and the WebP Converter turns them into WebP files.",
            ],
          },
          {
            h: "What are the limits of the Image Resizer?",
            p: ["The Image Resizer handles one image at a time in your browser. Its limits:"],
            list: [
              "One image per run. To scale down up to 20 images at once, use the maximum width option in the Image Compressor.",
              "Each side can be up to 8,000 pixels, and you must enter a width, a height or both.",
              "Enlarging cannot add detail. When the new width or height is larger than the original, the Image Resizer shows an Enlarged warning, because the result will look soft.",
              "Transparency: JPG has no transparency, so transparent areas become the padding colour. Fit inside also fills its padding with that colour in PNG and WebP; enter an eight-digit colour ending in 00, such as #ffffff00, to keep the padding transparent.",
              "Metadata is removed. The image is redrawn on a canvas, so the saved file carries no EXIF data such as camera details or GPS location.",
              "An SVG is turned into a raster image at the size you set, and an animated GIF or WebP is saved as a single still frame.",
              "WebP needs Chrome, Edge or Firefox. Safari, and most browsers on iPhone and iPad, cannot create WebP files from a canvas, so the Image Resizer shows an error there; choose JPG or PNG instead.",
            ],
          },
        ],
        faq: [
          ["Does the Image Resizer upload my image?", "No. The Image Resizer runs in your browser: the image is read, resized and saved on your device, and nothing is sent to a server."],
          ["How do I resize an image without stretching it?", "Leave the height empty and the Image Resizer keeps the original proportions. If you need an exact width and height in a different shape, choose Crop to fill to trim the edges or Fit inside, with padding to add bands; only Stretch distorts the image."],
          ["What size should a social sharing image be?", "Facebook's Images in Link Shares guide recommends at least 1,200 by 630 pixels for sharp display on high-resolution screens, and 600 by 315 pixels as the minimum for a large link preview, as of December 2026. Enter 1200 and 630 in the Image Resizer and choose Crop to fill."],
          ["Which format should I save a resized image in?", "Save photos as WebP or JPG, which use the Quality setting and give smaller files. Save logos, screenshots and graphics with transparency as PNG, which is lossless. WebP files can only be created in Chrome, Edge or Firefox."],
          ["Why does my resized image look blurry?", "A resized image looks blurry when it was enlarged beyond its original size, which the Image Resizer flags with an Enlarged warning, or when it is displayed larger than its pixel size on a high-density screen. Start from a larger original, or resize to twice the displayed width."],
        ],
      },
    },
    {
      slug: "svg-optimizer", name: "SVG Optimizer", kind: "C",
      lead: "Shrink SVG code in your browser by removing editor data, comments and extra decimal places, then compare the preview before you replace the file.",
      fields: [{ id: "svg", label: "SVG code", type: "textarea", rows: 9, value: '<?xml version="1.0" encoding="UTF-8"?>\n<!-- Generator: Adobe Illustrator -->\n<svg version="1.1" id="Layer_1" xmlns="http://www.w3.org/2000/svg" x="0px" y="0px" viewBox="0 0 24.000 24.000" xml:space="preserve">\n  <metadata>Created with an editor</metadata>\n  <g>\n    <path fill="#1A73E8" d="M 12.000000 , 2.000000 L 22.123456 , 21.987654 L 1.876544 , 21.987654 Z" />\n  </g>\n</svg>' }, { id: "dp", label: "Decimal places", type: "select", half: true, value: "2", options: ["0", "1", "2", "3", "4"] }, { id: "title", label: "Keep the title element", type: "checkbox", value: true, half: true }],
      selftest: function () { var o = minSvg('<svg xmlns="http://www.w3.org/2000/svg"><!-- x --><path d="M 1.23456 , 2.00000 L 3.5 4"/></svg>', 2); return /d="M1\.23,2L3\.5 4"/.test(o) && o.indexOf("<!--") < 0 ? true : "unexpected output: " + o; },
      run: function (v) {
        var src = v.svg.trim();
        if (!src) return { note: "Paste SVG code to optimise it." };
        if (!/<svg[\s>]/i.test(src)) return { verdict: ["bad", "Not SVG", "The code does not contain an <svg> element."] };
        var out = minSvg(src, +v.dp, { keepTitle: v.title }), c = [];
        if (!/viewBox=/i.test(out)) c.push(["warn", "The SVG has no viewBox, so it will not scale to its container.", "Add viewBox=\"0 0 width height\"."]);
        if (/<image\b/i.test(out) || /data:image\//i.test(out)) c.push(["warn", "The SVG embeds a bitmap image. Most of its size is that image; export it as WebP instead, or redraw it as vectors."]);
        if (/<script\b/i.test(out)) c.push(["warn", "The SVG contains a script element. Remove it unless you wrote it; scripts in SVG files are a security risk."]);
        if (!/xmlns=/.test(out)) c.push(["info", "There is no xmlns attribute. That is fine for inline SVG in HTML, but a standalone .svg file needs xmlns=\"http://www.w3.org/2000/svg\"."]);
        var saved = src.length ? Math.round((1 - out.length / src.length) * 100) : 0;
        return [
          { stats: [["Before", kb(src.length)], ["After", kb(out.length)], ["Saved", saved + "%"]] },
          c.length ? { title: "Notes", checks: c } : null,
          { title: "Preview", html: '<div style="max-width:220px;max-height:220px;margin:0 auto;padding:12px;background:#fff;border-radius:8px"><img alt="SVG preview" style="width:100%;max-height:196px" src="data:image/svg+xml;charset=utf-8,' + encodeURIComponent(/xmlns=/.test(out) ? out : out.replace(/<svg/i, '<svg xmlns="http://www.w3.org/2000/svg"')) + '"></div>' },
          { title: "Optimised SVG", code: out, download: "optimised.svg", mime: "image/svg+xml" },
          { note: "Compare the preview with your original before replacing it. Lower the decimal places for smaller files; raise them if curves look uneven. Complex files with filters, masks or animation are best checked carefully." },
        ];
      },
      guideUpdated: "December 2026 against MDN's guide to SVG as an image and the SVG Optimizer's own code",
      guide: {
        about: [
          "The SVG Optimizer is a free Passive Array tool, with no sign-up, that makes SVG code smaller by deleting data that does not draw anything and rounding long decimal numbers. SVG files exported from editors such as Adobe Illustrator, Inkscape and Sketch carry editor metadata, comments and coordinates written to six decimal places. The SVG Optimizer runs in your browser, so the code is never uploaded, and it updates the result as you type: the size before and after, the percentage saved, notes, a preview and the optimised code to copy or download as optimised.svg.",
          "The SVG Optimizer removes these parts: the XML declaration, the DOCTYPE, every comment, the metadata, desc and sodipodi:namedview elements, the title element unless Keep the title element is ticked, self-closing sodipodi and inkscape elements, attributes that start with inkscape, sodipodi or sketch, the xmlns declarations for inkscape, sodipodi, dc, cc, rdf, sketch and svg, the xml:space, data-name, enable-background and version attributes, attributes with an empty value, and g elements that have no attributes and no content.",
          "The SVG Optimizer also deletes id values in the form editors generate automatically: Layer_ followed by digits, and svg, path, g, rect or circle followed by digits, such as Layer_1, svg5 or path12. Other id values, such as logo or layer1, are kept.",
          "The SVG Optimizer rounds decimal numbers to the chosen number of Decimal places, from 0 to 4, in the attributes d, points, transform, viewBox, x, y, x1, x2, y1, y2, cx, cy, r, rx, ry, width, height, stroke-width, opacity, fill-opacity, stroke-opacity and offset. Trailing zeros and the zero before a decimal point are dropped, so 0.50 becomes .5. In path data and points, the spaces around commas and command letters are removed as well. Only values in double quotes that contain a decimal number are changed; style attributes and style blocks are left as they are. Finally, whitespace between tags is removed and runs of spaces become one.",
          "The Notes warn when the result has no viewBox, embeds a bitmap image or contains a script element, and note a missing xmlns attribute, which inline SVG in HTML does without but a standalone .svg file needs.",
        ],
        how: [
          "Open the SVG file in a text editor and paste its code into the SVG code box; a sample Adobe Illustrator export is there to start with.",
          "Choose the Decimal places: 2 suits most icons and logos, 3 or 4 suit small or detailed drawings, and 0 or 1 only large, simple drawings.",
          "Leave Keep the title element ticked for an image that carries meaning, so its accessible name stays.",
          "Compare the Preview with the original and read the Notes.",
          "Copy the optimised code, or download optimised.svg, and replace the original file only once the preview matches.",
        ],
        sections: [
          {
            h: "Example: what does the SVG Optimizer do to its sample file?",
            p: [
              "The SVG Optimizer's sample is a small triangle icon exported from Adobe Illustrator, and at 2 decimal places it shrinks from 379 bytes to 145 bytes, a saving of 62%. The XML declaration, the Generator: Adobe Illustrator comment, the metadata element and the version, id=Layer_1 and xml:space attributes are removed. The viewBox 0 0 24.000 24.000 becomes 0 0 24 24, and the path data M 12.000000 , 2.000000 L 22.123456 , 21.987654 becomes M12,2L22.12,21.99, with the last point rounded the same way.",
              "Two parts of the sample stay: the x=0px and y=0px attributes on the svg element, and the g element around the path, because it is not empty. The SVG Optimizer only removes the parts listed above; it does not drop default values or merge groups.",
            ],
          },
          {
            h: "How many decimal places should I keep?",
            p: [
              "Keep 2 decimal places for most icons and logos, and raise it if curves look uneven in the preview. The Decimal places setting is absolute, not relative to the drawing's size: 2 places means steps of a hundredth of a unit, which is invisible in a 24 by 24 icon but coarse in a drawing whose viewBox is 1 by 1.",
              "Use 0 or 1 decimal places with care. The setting rounds the viewBox, transforms and opacity values too: in a test at 0 places, a viewBox of 0 0 24.5 24.5 became 0 0 25 25, an opacity of 0.75 became 1 and a rotation matrix of 0.866 and 0.5 became 1 and 1, which distorts the drawing. Check the preview after every change of setting.",
            ],
          },
          {
            h: "Is it safe to use an SVG file from someone else?",
            p: [
              "An SVG file is code, and the SVG Optimizer does not make an untrusted file safe. The SVG Optimizer keeps script elements, event handler attributes such as onload, javascript: links, external references such as an image loaded from another site, and foreignObject content. It warns only about script elements.",
              "MDN's guide to SVG as an image says that when an SVG is used as an image, in an img element or a CSS background, browsers may disable JavaScript and block external resources. MDN adds that these restrictions do not apply when the SVG is opened directly or embedded with an iframe, object or embed element. The SVG Optimizer's preview uses an img element, so a script in the file does not run there, but it can run where the file is used later. Remove scripts and event handlers from any SVG you did not make before you paste it inline or upload it.",
            ],
          },
          {
            h: "What can the SVG Optimizer break?",
            p: [
              "The SVG Optimizer edits the code with text rules, not by reading the drawing, so check these cases before you replace a file:",
            ],
            list: [
              "Referenced ids. An id such as path12 or g1 is deleted even when something uses it: a use element, a gradient or clip path referenced with url(#g1), or a CSS rule for #path12. Rename such ids, for example to icon-shape, before optimising.",
              "Old DOCTYPEs. A DOCTYPE with entity declarations inside square brackets, as some older Adobe Illustrator exports have, is cut short at the end of its first entity declaration, which leaves broken code. Delete the DOCTYPE and replace each entity by its value first.",
              "Text spacing. Whitespace between tags is removed, so two tspan elements separated only by a space run together, and Hello world shows as Helloworld.",
              "Descriptions. The desc element is always removed, even when Keep the title element is ticked.",
              "Low precision. At 0 or 1 decimal places, the viewBox, transforms and opacity values can change, as the decimal places section shows.",
            ],
          },
          {
            h: "What does the SVG Optimizer not do?",
            p: [
              "The SVG Optimizer removes editor data and extra precision only; it does not restructure the drawing. Its limits:",
            ],
            list: [
              "No path merging, shape conversion or colour shortening.",
              "No removal of hidden elements, unused definitions or default values such as x=0px.",
              "No minifying of style blocks or style attributes; the CSS Minifier on Passive Array minifies CSS.",
              "No compression. Gzip or Brotli compression is applied by the web server when the file is sent.",
              "One file at a time, pasted as code. For many files or deeper optimisation, the open-source command line tool SVGO, or its web version SVGOMG, offers many more plugins.",
              "The sizes shown are counted in characters, which equal bytes for plain ASCII code.",
            ],
          },
        ],
        faq: [
          ["Will optimising change how my SVG looks?", "At 2 or 3 decimal places the drawing usually looks the same, because the SVG Optimizer only removes data that draws nothing and rounds coordinates slightly. Check the preview anyway: low decimal places, deleted ids that something references and whitespace in text can change the result."],
          ["Should SVGs be inline or separate files?", "Inline small icons that appear once, so they need no extra request. Use a separate file for anything large or reused across pages, so the browser can cache it. MDN notes that browsers may disable scripts in an SVG used as an image, which makes an img element the safer choice for files you did not make."],
          ["Why keep the title element?", "A title element gives the graphic a short accessible name that screen readers can announce. Keep it for images that carry meaning, such as a logo; untick Keep the title element only for purely decorative graphics."],
          ["Does the SVG Optimizer upload my file?", "No. The SVG Optimizer processes the code in your browser, and nothing you paste is sent anywhere."],
          ["Why does my optimised SVG not scale?", "An SVG without a viewBox keeps its fixed width and height and does not scale to its container. The SVG Optimizer warns when the viewBox is missing; add one such as viewBox=\"0 0 24 24\", using the drawing's width and height."],
        ],
      },
    },
    {
      slug: "favicon-generator", name: "Favicon Generator", kind: "C", button: "Generate favicons",
      lead: "Create a full favicon set from one image in your browser: favicon.ico, PNG icons, the Apple touch icon, a web app manifest and the HTML tags.",
      fields: [IMG_FIELD(false), { id: "name", label: "Site name", hint: "for the web app manifest", type: "text", value: "My Site", half: true }, { id: "theme", label: "Theme colour", type: "text", value: "#ffffff", half: true }, { id: "pad", label: "Add padding around the image", type: "checkbox", value: false, half: true }],
      selftest: function () { var f = ico([{ size: 16, bytes: new Uint8Array([1, 2, 3]) }, { size: 32, bytes: new Uint8Array([4, 5]) }]); return f.length === 6 + 32 + 5 && f[2] === 1 && f[4] === 2 && f[6] === 16 && f[22] === 32 && f[18] === 38 ? true : "ico header is wrong"; },
      run: function (v) {
        var f = v.files, theme = /^#[0-9a-f]{3,8}$/i.test(v.theme.trim()) ? v.theme.trim() : "#ffffff";
        var tags = '<link rel="icon" href="/favicon.ico" sizes="48x48">\n<link rel="icon" href="/favicon-32x32.png" type="image/png" sizes="32x32">\n<link rel="icon" href="/favicon-16x16.png" type="image/png" sizes="16x16">\n<link rel="apple-touch-icon" href="/apple-touch-icon.png">\n<link rel="manifest" href="/site.webmanifest">\n<meta name="theme-color" content="' + theme + '">';
        var manifest = JSON.stringify({ name: v.name.trim() || "My Site", short_name: (v.name.trim() || "My Site").slice(0, 12), icons: [{ src: "/android-chrome-192x192.png", sizes: "192x192", type: "image/png" }, { src: "/android-chrome-512x512.png", sizes: "512x512", type: "image/png" }], theme_color: theme, background_color: theme, display: "standalone" }, null, 2);
        var code = [{ title: "Add inside <head>", code: tags }, { title: "site.webmanifest", code: manifest, download: "site.webmanifest", mime: "application/manifest+json" }];
        if (!f) return [NO_FILE("a square image, ideally 512 pixels or larger,")].concat(code);
        if (!hasCanvas()) return [{ note: "Image tools run in a web browser." }].concat(code);
        return loadImg(f.text).then(function (img) {
          var sizes = [[16, "favicon-16x16.png"], [32, "favicon-32x32.png"], [48, ""], [180, "apple-touch-icon.png"], [192, "android-chrome-192x192.png"], [512, "android-chrome-512x512.png"]], made = [];
          var one = function (i) {
            if (i >= sizes.length) return Promise.resolve();
            var s = sizes[i][0], c = document.createElement("canvas"); c.width = c.height = s;
            var g = c.getContext("2d"); g.imageSmoothingQuality = "high";
            if (s === 180) { g.fillStyle = theme; g.fillRect(0, 0, s, s); }
            var p = v.pad || s === 180 ? Math.round(s * (v.pad ? 0.1 : 0.06)) : 0, k = Math.min((s - 2 * p) / img.naturalWidth, (s - 2 * p) / img.naturalHeight), dw = img.naturalWidth * k, dh = img.naturalHeight * k;
            g.drawImage(img, (s - dw) / 2, (s - dh) / 2, dw, dh);
            return PA.blobOf(c, "image/png").then(function (b) { return b.arrayBuffer().then(function (ab) { made.push({ size: s, name: sizes[i][1], blob: b, bytes: new Uint8Array(ab) }); return one(i + 1); }); });
          };
          return one(0).then(function () {
            var icoBlob = new Blob([ico(made.filter(function (m) { return m.size <= 48; }))], { type: "image/x-icon" }), checks = [];
            if (img.naturalWidth !== img.naturalHeight) checks.push(["warn", "The image is " + img.naturalWidth + " x " + img.naturalHeight + ", not square. It is centred with empty space; a square image fills the icon."]);
            if (Math.min(img.naturalWidth, img.naturalHeight) < 512) checks.push(["warn", "The image is smaller than 512 pixels, so the largest icons are enlarged and may look soft."]);
            if (!checks.length) checks.push(["pass", "The source image is square and large enough."]);
            var rows = [["favicon.ico", "16, 32 and 48 in one file", kb(icoBlob.size), { html: dl(icoBlob, "favicon.ico", "Download") }]].concat(made.filter(function (m) { return m.name; }).map(function (m) { return [m.name, m.size + " x " + m.size, kb(m.blob.size), { html: dl(m.blob, m.name, "Download") }]; }));
            return [
              { html: '<p style="text-align:center">' + made.filter(function (m) { return m.size <= 180; }).map(function (m) { return '<img src="' + esc(URL.createObjectURL(m.blob)) + '" width="' + Math.min(m.size, 96) + '" height="' + Math.min(m.size, 96) + '" alt="' + m.size + ' pixel icon" style="margin:0 8px;vertical-align:bottom;border:1px solid #ddd;border-radius:4px">'; }).join("") + "</p>" },
              { title: "Checks", checks: checks },
              { title: "Files", table: { head: ["File", "Size", "Bytes", "Download"], rows: rows } },
            ].concat(code, [{ note: "Upload the files to the root folder of your site and add the tags to every page. Google shows a favicon in search results when it is a multiple of 48 pixels square, which favicon.ico covers. Made in your browser; nothing is uploaded." }]);
          });
        });
      },
      guideUpdated: "December 2026 against Google Search Central's favicon guidelines and web.dev's guide to the web app manifest",
      guide: {
        about: [
          "The Favicon Generator is a free Passive Array tool, with no sign-up, that turns one image into the standard set of favicon files a website needs, together with the HTML tags and a web app manifest. A favicon is the small icon shown in browser tabs, bookmarks, phone home screens and next to a site's name in Google Search results. The Favicon Generator works in your browser, so the image is never uploaded.",
          "From one JPG, PNG, WebP or SVG image the Favicon Generator makes six files: favicon.ico, which holds 16, 32 and 48 pixel icons in one file, favicon-16x16.png, favicon-32x32.png, a 180 by 180 pixel apple-touch-icon.png, and android-chrome-192x192.png and android-chrome-512x512.png for the web app manifest. It also writes site.webmanifest and the tags to paste inside the head of every page.",
          "Each icon is scaled to fit inside its square without stretching and is centred, with a transparent background. The Apple touch icon is the exception: the Favicon Generator fills it with the Theme colour and leaves a 6% margin around the image. Ticking Add padding around the image gives every icon a 10% margin instead.",
          "Before making the files, the Favicon Generator checks the source image. It warns when the image is not square, because the icon is then centred with empty space at the sides, and when the image is smaller than 512 pixels, because the largest icons are then enlarged and may look soft.",
        ],
        how: [
          "Under Image, choose a square image of 512 pixels or more. A bold mark or a single letter works better than a full logo, because fine detail disappears at 16 pixels.",
          "Type the Site name. It becomes the name in site.webmanifest, and its first 12 characters become the short name.",
          "Enter the Theme colour as a hex code such as #1a73e8. It is used for the theme-color tag, the manifest colours and the Apple touch icon background. Anything other than a hex code is replaced by #ffffff.",
          "Tick Add padding around the image if your mark touches the edges of the picture.",
          "Press Generate favicons, check the preview, and download each file from the Files table and site.webmanifest from its code box.",
          "Upload all the files to the root folder of your site, so that favicon.ico opens at /favicon.ico, and paste the tags inside the head of every page.",
        ],
        sections: [
          {
            h: "Which favicon files does a website need?",
            p: [
              "Most websites need a favicon.ico, two small PNG icons, an Apple touch icon and two larger icons listed in a web app manifest, which is the set the Favicon Generator makes. Each file has its own job:",
            ],
            list: [
              "favicon.ico (16, 32 and 48 pixels in one file): the classic icon for browser tabs, linked with sizes 48x48.",
              "favicon-32x32.png and favicon-16x16.png: PNG icons for browsers that pick a PNG of the right size from the tags.",
              "apple-touch-icon.png (180 by 180 pixels): the icon iPhones and iPads use when someone adds the site to the home screen, linked with rel apple-touch-icon.",
              "android-chrome-192x192.png and android-chrome-512x512.png: the icons listed in site.webmanifest, used when the site is added to an Android home screen or installed as an app.",
              "site.webmanifest: the web app manifest, linked with rel manifest, plus a theme-color meta tag with your Theme colour.",
            ],
          },
          {
            h: "What favicon size does Google Search need?",
            p: [
              "Google Search needs a square favicon of at least 8 by 8 pixels, and Google's favicon guidelines recommend one larger than 48 by 48 pixels so it looks good on various surfaces. The Favicon Generator's 180, 192 and 512 pixel icons are all larger than that, and favicon.ico includes a 48 pixel image.",
              "Google's favicon guidelines list the formats Google Search supports: BMP, GIF, ICO, PNG, JPEG, PPM and TIFF. Google reads the favicon from a link tag with rel icon, shortcut icon, apple-touch-icon or apple-touch-icon-precomposed, and all the tags the Favicon Generator writes use those values.",
              "Google Search supports one favicon per site, where a site is a host name, and reads it from the home page. https://www.example.com and https://shop.example.com are separate sites, and a folder such as https://example.com/news cannot have its own favicon in Google Search.",
            ],
          },
          {
            h: "Why is my favicon not showing in Google?",
            p: [
              "A new favicon often takes time to appear because Google has to crawl the home page and the icon again; Google's favicon guidelines say crawling can take anywhere from several days to several weeks. Check these points while you wait:",
            ],
            list: [
              "The link tag is on the home page of the host name, not only on inner pages.",
              "Googlebot-Image can crawl the favicon file and Googlebot can crawl the home page: neither is blocked in robots.txt or by a login.",
              "The favicon is square and at least 8 by 8 pixels, in a format Google supports, such as ICO or PNG.",
              "The favicon URL is stable; Google's guidelines say it must not change frequently.",
              "The favicon represents the site's brand. Google does not show favicons it deems inappropriate, and its guidelines add that a favicon is not guaranteed to appear even when every guideline is met.",
            ],
          },
          {
            h: "What are the Apple touch icon and the web app manifest for?",
            p: [
              "The Apple touch icon is the picture an iPhone or iPad puts on the home screen when someone adds the site there. The Favicon Generator makes it 180 by 180 pixels and fills its background with the Theme colour, so it has no transparent areas.",
              "The web app manifest is a small JSON file that tells browsers how the site should look when it is added to a home screen. web.dev's manifest guide says that for Chromium you must provide at least a 192 by 192 pixel icon and a 512 by 512 pixel icon, which is why the Favicon Generator lists exactly those two. It also says theme_color sets the colour of the toolbar and background_color is used on the splash screen when the app first launches on mobile; the Favicon Generator sets both to the Theme colour and sets display to standalone.",
              "The generated manifest covers the name, icons and colours only. A site meant to be installed as a full progressive web app needs more fields, such as start_url, which web.dev's manifest guide describes.",
            ],
          },
          {
            h: "What are the limits of the Favicon Generator?",
            p: [
              "The Favicon Generator resizes one image; it does not redesign it. Its limits:",
            ],
            list: [
              "No simplification. Fine detail and thin text in the source image become unreadable at 16 pixels; simplify the image before you generate the set.",
              "Transparent backgrounds stay transparent. Every icon except the Apple touch icon keeps the source image's transparency, so a dark mark can be hard to see in a dark browser tab.",
              "PNG and ICO output only. The Favicon Generator does not make an SVG favicon, a maskable icon or a dark-mode version.",
              "Root paths. The tags point to files at the root of the site, such as /favicon.ico; if you upload the files to another folder, edit the paths in the tags and in site.webmanifest.",
              "Hex colours only. A Theme colour written as a name or in rgb() form is replaced by #ffffff.",
            ],
          },
        ],
        faq: [
          ["What size should a favicon be?", "Start from a square image of 512 pixels or more. From it the Favicon Generator makes 16, 32 and 48 pixel icons for browsers, a 180 pixel Apple touch icon and 192 and 512 pixel icons for the web app manifest. Google Search needs a square favicon of at least 8 pixels and recommends one larger than 48 pixels."],
          ["Do I still need favicon.ico?", "favicon.ico is still the safest fallback. Many browsers and other tools look for /favicon.ico at the site root even when no tag points to it, and Google Search supports the ICO format. The Favicon Generator's favicon.ico holds 16, 32 and 48 pixel icons in one file."],
          ["Does the Favicon Generator upload my image?", "No. The Favicon Generator draws every icon in your browser, and the image never leaves your device."],
          ["How long does Google take to show a new favicon?", "Google's favicon guidelines say crawling can take anywhere from several days to several weeks. Keep the link tag on the home page and make sure robots.txt does not block the icon or the home page."],
          ["Can I use an SVG image?", "Yes, as the source image. The Favicon Generator draws the SVG and saves the icons as PNG and ICO files. An SVG favicon is not on the list of formats Google's favicon guidelines say Google Search supports, so the PNG and ICO files are the ones to link."],
        ],
      },
    },
    {
      slug: "srcset-generator", name: "Srcset Generator", kind: "C",
      lead: "Generate responsive img or picture markup with srcset, sizes, width and height from a file name pattern, so each device downloads an image of the right width.",
      fields: [{ id: "pattern", label: "Image URL pattern", hint: "use {w} where the width goes", type: "text", value: "/img/hero-{w}.jpg" }, { id: "widths", label: "Widths you have", hint: "pixels, comma separated", type: "text", value: "480, 800, 1200, 1600", half: true }, { id: "ratio", label: "Width and height of the original", hint: "e.g. 1600x900", type: "text", value: "1600x900", half: true }, { id: "sizes", label: "Displayed width", type: "select", half: true, value: "100vw", options: [["100vw", "Full width of the screen"], ["(min-width: 1024px) 800px, 100vw", "Content column, 800px on desktop"], ["(min-width: 1024px) 50vw, 100vw", "Half width on desktop"], ["(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw", "Grid: 3, 2, then 1 per row"]] }, { id: "alt", label: "Alt text", type: "text", value: "Describe the image", half: true }, { id: "top", label: "This is the main image at the top of the page", type: "checkbox", value: false, half: true }, { id: "webp", label: "Also offer WebP versions", type: "checkbox", value: true, half: true }],
      run: function (v) {
        var W = PA.uniq(v.widths.split(/[,\s]+/).map(function (x) { return parseInt(x, 10); }).filter(function (x) { return x > 0; })).sort(function (a, b) { return a - b; }), pat = v.pattern.trim(), c = [];
        if (!pat || !W.length) return { note: "Enter the image URL pattern and at least one width." };
        if (pat.indexOf("{w}") < 0) return { verdict: ["bad", "No {w}", "The pattern needs {w} where the width appears in the file name, for example /img/photo-{w}.jpg."] };
        var m = /^(\d+)\s*[x:]\s*(\d+)$/i.exec(v.ratio.trim()), big = W[W.length - 1], hOf = function (w) { return m ? Math.round(w * +m[2] / +m[1]) : null; }, set = function (p) { return W.map(function (w) { return p.replace(/\{w\}/g, w) + " " + w + "w"; }).join(",\n          "); };
        var attrs = '\n    sizes="' + v.sizes + '"\n    alt="' + esc(v.alt.trim()) + '"' + (m ? '\n    width="' + big + '" height="' + hOf(big) + '"' : "") + (v.top ? '\n    fetchpriority="high"' : '\n    loading="lazy"') + '\n    decoding="async"';
        var def = pat.replace(/\{w\}/g, W[Math.min(W.length - 1, Math.max(0, W.findIndex(function (w) { return w >= 800; })))] || big);
        var img = '<img\n    src="' + def + '"\n    srcset="' + set(pat).replace(/\n {10}/g, "\n            ") + '"' + attrs + ">";
        var webpPat = pat.replace(/\.(jpe?g|png)(\?|$)/i, ".webp$2"), code = v.webp && webpPat !== pat ? '<picture>\n  <source\n    type="image/webp"\n    srcset="' + set(webpPat).replace(/\n {10}/g, "\n            ") + '"\n    sizes="' + v.sizes + '">\n  ' + img.replace(/\n/g, "\n  ") + "\n</picture>" : img;
        if (!m) c.push(["warn", "No original dimensions given, so width and height are left out.", "Add them, for example 1600x900, to prevent layout shift."]);
        if (!v.alt.trim()) c.push(["info", "Alt text is empty. Leave it empty only for decorative images."]);
        if (W.length < 3) c.push(["info", "Three or four widths cover most devices well."]);
        if (big < 1200 && /100vw/.test(v.sizes)) c.push(["warn", "The largest width is " + big + " pixels, which is small for a full-width image on a desktop or high-density screen."]);
        if (!c.length) c.push(["pass", "The markup includes sizes, dimensions and a sensible loading setting."]);
        return [{ title: "Checks", checks: c }, { title: "Responsive image markup", code: code }, { title: "Files this markup expects", table: { head: ["Width", "Height", "File"], rows: W.map(function (w) { return [w, hOf(w) || "", pat.replace(/\{w\}/g, w) + (v.webp && webpPat !== pat ? " and " + webpPat.replace(/\{w\}/g, w) : "")]; }) } }, { note: "The browser picks the smallest file that is wide enough for the space described by sizes, allowing for screen density. The sizes value must reflect your real layout; if it says 100vw but the image sits in a narrow column, browsers download files that are too large." }];
      },
      guideUpdated: "December 2026 against MDN's img element reference and web.dev's guide to browser-level lazy loading",
      guide: {
        about: [
          "The Srcset Generator is a free Passive Array tool, with no sign-up, that writes responsive image markup from an image URL pattern and the list of widths you have. The srcset attribute lists several files of one image with a width descriptor each, such as 800w for a file 800 pixels wide, and the sizes attribute tells the browser how wide the image will be displayed. MDN's img element reference says the browser divides each width descriptor by that displayed size to get the effective pixel density, and uses it to choose a file. The generator runs in your browser and updates the markup as you type.",
          "The generator writes an img element with these attributes: src set to the first width of 800 pixels or more (or the smallest width when none reaches 800), srcset with every width from smallest to largest, sizes from the Displayed width choice, alt with your text, width and height from the largest width and the original's proportions, fetchpriority=high for the main image at the top of the page or loading=lazy for any other image, and decoding=async.",
          "With Also offer WebP versions ticked and a pattern ending in .jpg, .jpeg or .png, the generator wraps the img element in a picture element with a source of type image/webp, which lists the same widths with the extension changed to .webp and the same sizes. Browsers that support WebP take the WebP file, and the others use the img element.",
          "Each Displayed width choice writes one sizes value. Full width of the screen writes 100vw. Content column, 800px on desktop writes (min-width: 1024px) 800px, 100vw. Half width on desktop writes (min-width: 1024px) 50vw, 100vw. Grid: 3, 2, then 1 per row writes (min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw.",
          "Under the markup, the Checks list warns when the original's dimensions are missing and when the largest width is under 1,200 pixels, and notes an empty alt text and fewer than 3 widths. When nothing needs attention it confirms the markup is complete. A table lists every file the markup expects, with its width, height and file name.",
        ],
        how: [
          "Type the Image URL pattern with {w} where the width goes in the file name, such as /img/hero-{w}.jpg or https://cdn.example.com/photo-{w}.png.",
          "Under Widths you have, list the widths you will create, in pixels, separated by commas, such as 480, 800, 1200, 1600.",
          "Under Width and height of the original, enter the original's size or proportions, such as 1600x900 or 16:9.",
          "Choose the Displayed width that matches the layout, write the Alt text, and tick This is the main image at the top of the page if it is the large image visitors see first.",
          "Copy the markup, then create every file listed under Files this markup expects; the Image Resizer and the WebP Converter on Passive Array make the widths and the WebP copies.",
        ],
        sections: [
          {
            h: "How does the browser choose a file from srcset and sizes?",
            p: [
              "The browser works out how many image pixels the display needs and picks a file from srcset that covers it. The sizes value gives the displayed width in CSS pixels, and the screen's pixel density multiplies it: an image shown 400 pixels wide on a phone with a density of 2 needs a file about 800 pixels wide, so the 800w file fits.",
              "MDN's img element reference says the browser selects a source at its discretion, which leaves room for user preferences and bandwidth, so it may take a smaller file on a slow connection. When srcset uses width descriptors, MDN says src is not considered by browsers that support srcset; src remains the fallback for browsers that do not.",
              "The sizes value has to match the real layout. If sizes says 100vw but the image sits in a column a third of the screen wide, the browser downloads files about three times wider than needed.",
            ],
          },
          {
            h: "Which image widths should I create?",
            p: [
              "Three or four widths, spread from the smallest to about twice the largest displayed width, cover most devices; 480, 800, 1200 and 1600 pixels suit a full-width image. The Srcset Generator notes fewer than 3 widths and warns when the largest width is under 1,200 pixels, which is small for a full-width image on a desktop or a high-density screen.",
              "Every Displayed width choice ends with 100vw for small screens, so the under 1,200 pixels warning appears for all four choices. For an image shown at most 400 pixels wide, a largest width of 800 pixels covers a density of 2 and the warning can be ignored.",
            ],
          },
          {
            h: "Why do width, height, loading and fetchpriority matter?",
            p: [
              "MDN says width and height let the browser calculate the image's aspect ratio before it loads and reserve the space, which reduces or prevents layout shift. The Srcset Generator writes the largest width and its height. Pair them with CSS such as max-width: 100% and height: auto, so the image scales to its container while keeping the ratio.",
              "web.dev's guide to browser-level lazy loading says not to lazy load images that are likely to be in the viewport when the page loads, especially the Largest Contentful Paint image. Ticking This is the main image at the top of the page therefore swaps loading=lazy for fetchpriority=high in the Srcset Generator's markup, and never writes both: web.dev adds that an image with both loading=lazy and fetchpriority=high is still delayed while it is off screen.",
              "decoding=async is a hint. MDN says it lets the next paint go ahead without waiting for the image to decode, and that the effect on a static image is often hard to notice.",
            ],
          },
          {
            h: "What can the Srcset Generator not do?",
            p: [
              "The Srcset Generator writes markup; it does not touch your images or your page. Its limits:",
            ],
            list: [
              "It does not create the files. Every file in the table has to exist at its address, or the browser shows a broken image.",
              "Four layouts only. For another layout, edit the sizes value by hand in both the source and the img element.",
              "No sizes=auto. MDN says sizes=auto lets the browser use the image's real layout width, but only together with loading=lazy; add auto, at the start of sizes by hand for lazy images.",
              "WebP only, and only from a .jpg, .jpeg or .png pattern. It does not add AVIF sources or art direction with different crops per screen size.",
              "Width descriptors only. It does not write density descriptors such as 2x, which suit images shown at one fixed size.",
              "No preload. To preload the main image, use imagesrcset and imagesizes, as the Preload and Preconnect Tag Generator guide explains.",
            ],
          },
        ],
        faq: [
          ["What does the sizes attribute do?", "The sizes attribute tells the browser how wide the image will be displayed at different screen widths, before the CSS has loaded, so it can choose a file from srcset. MDN says sizes defaults to 100vw, the full viewport width, when it is left out."],
          ["Do I need the picture element?", "Only to offer different formats or different crops. For one format at several widths, an img element with srcset and sizes is enough; the Srcset Generator adds a picture element only when you ask for WebP versions."],
          ["Should the main image at the top of the page be lazy loaded?", "No. web.dev says not to lazy load images likely to be in the viewport when the page loads, especially the Largest Contentful Paint image. Tick This is the main image at the top of the page, and the Srcset Generator writes fetchpriority=high instead of loading=lazy."],
          ["What is src for when srcset is set?", "src is the fallback for browsers that do not support srcset. MDN says browsers that support srcset ignore src when srcset uses width descriptors, so the file src points to matters little; the Srcset Generator uses the first width of 800 pixels or more, or the smallest width when none reaches 800."],
          ["Can I use sizes=auto?", "Yes, for lazy loaded images. MDN says sizes=auto uses the image's layout width and is valid only with loading=lazy; a browser that does not support it falls back to the rest of the sizes list. Add auto, at the start of the sizes value the Srcset Generator writes."],
        ],
      },
    },
    {
      slug: "preload-tag-generator", name: "Preload and Preconnect Tag Generator", kind: "C",
      lead: "Generate preload, preconnect and dns-prefetch tags for key files and third-party domains, with the as, type and crossorigin attributes each one needs.",
      fields: [{ id: "preload", label: "Files to preload", hint: "one URL per line: the main image, a key font, critical CSS", type: "textarea", rows: 4, value: "/fonts/inter-var.woff2\n/img/hero-1200.webp" }, { id: "origins", label: "Domains to connect to early", hint: "one per line", type: "textarea", rows: 3, value: "https://fonts.gstatic.com\nhttps://www.googletagmanager.com" }, { id: "hint", label: "For those domains use", type: "select", half: true, value: "preconnect", options: [["preconnect", "preconnect, with dns-prefetch as fallback"], ["dns", "dns-prefetch only"]] }],
      run: function (v) {
        var files = PA.lines(v.preload), origins = PA.lines(v.origins), tags = [], c = [];
        var kind = function (u) { var p = u.split(/[?#]/)[0].toLowerCase(); if (/\.(woff2?|ttf|otf)$/.test(p)) return ["font", "font/" + p.split(".").pop()]; if (/\.css$/.test(p)) return ["style", ""]; if (/\.m?js$/.test(p)) return ["script", ""]; if (/\.(avif|webp|png|jpe?g|gif|svg)$/.test(p)) return ["image", "image/" + p.split(".").pop().replace("jpg", "jpeg").replace("svg", "svg+xml")]; if (/\.(mp4|webm)$/.test(p)) return ["video", ""]; if (/\.json$/.test(p)) return ["fetch", ""]; return [null, ""]; };
        files.forEach(function (u) {
          var k = kind(u);
          if (!k[0]) { c.push(["warn", "Could not tell the file type of " + u.slice(0, 70) + ".", "Add the correct as attribute by hand; a preload without it is ignored."]); tags.push('<link rel="preload" href="' + esc(u) + '" as="">'); return; }
          tags.push('<link rel="preload" href="' + esc(u) + '" as="' + k[0] + '"' + (k[1] && k[0] !== "image" ? ' type="' + k[1] + '"' : k[0] === "image" && /avif|webp/.test(k[1]) ? ' type="' + k[1] + '"' : "") + (k[0] === "font" || k[0] === "fetch" ? " crossorigin" : "") + (k[0] === "image" ? ' fetchpriority="high"' : "") + ">");
        });
        if (files.filter(function (u) { return kind(u)[0] === "font"; }).length) c.push(["info", "Font preloads include crossorigin. It is required even for fonts on your own domain, or the font is downloaded twice."]);
        if (files.length > 4) c.push(["warn", files.length + " preloads. Every preload competes for bandwidth with the rest of the page; keep to the few files the first screen cannot do without."]);
        origins.forEach(function (o) {
          var u = PA.url(o); if (!u) { c.push(["fail", "\"" + o.slice(0, 60) + "\" is not a valid domain."]); return; }
          if (v.hint === "preconnect") tags.push('<link rel="preconnect" href="' + u.origin + '"' + (/fonts\.gstatic\.com|use\.typekit\.net/.test(u.hostname) ? " crossorigin" : "") + ">");
          tags.push('<link rel="dns-prefetch" href="' + u.origin + '">');
        });
        if (v.hint === "preconnect" && origins.length > 4) c.push(["warn", origins.length + " preconnects. Open connections cost effort on both sides; keep preconnect for the two or three most important domains and use dns-prefetch for the rest."]);
        if (!tags.length) return { note: "Add files to preload or domains to connect to." };
        if (!c.some(function (x) { return x[0] !== "info"; })) c.unshift(["pass", tags.length + " tag(s) generated."]);
        return [{ title: "Checks", checks: c }, { title: "Add near the top of <head>", code: tags.join("\n") }, { note: "Preload only files used within the first few seconds of this page; Chrome warns in the console about preloads that go unused. If the main image is in a srcset, preload it with imagesrcset and imagesizes instead of href so the right width is fetched." }];
      },
      guideUpdated: "December 2026 against MDN's rel=preload and link element references and web.dev's resource hints guides",
      guide: {
        about: [
          "The Preload and Preconnect Tag Generator is a free Passive Array tool, with no sign-up, that writes the resource hint tags to paste near the top of a page's head. Resource hints are link tags that tell the browser about a file or a server before it would find them on its own: preload fetches one specific file early, preconnect opens a connection to another domain in advance, and dns-prefetch only looks up the domain's address. The generator runs in your browser, fetches nothing, and updates the tags as you type.",
          "For each file to preload, the generator reads the file extension and sets the as attribute. MDN's rel=preload reference says the as value lets the browser store the file in the cache correctly, apply the right content security policy and send the right Accept header, and web.dev's resource hints guide warns that a preload with no as value is downloaded twice. Fonts (.woff2, .woff, .ttf, .otf) get as=font, a font type and crossorigin. Stylesheets (.css) get as=style. Scripts (.js, .mjs) get as=script. Images (.avif, .webp, .png, .jpg, .jpeg, .gif, .svg) get as=image and fetchpriority=high, plus a type for AVIF and WebP. Videos (.mp4, .webm) get as=video, and JSON files get as=fetch with crossorigin.",
          "For each domain, the generator keeps only the origin, which is the scheme, host and port, and adds https:// when it is missing. With preconnect chosen it writes a preconnect tag followed by a dns-prefetch tag for the same origin. web.dev recommends the two separate tags, because putting both values in one tag makes Safari cancel the preconnect. Preconnects to fonts.gstatic.com and use.typekit.net get crossorigin, because fonts are fetched in anonymous CORS mode. With dns-prefetch only chosen, the generator writes just the dns-prefetch tags.",
          "Above the tags, the Checks list flags a file whose type the generator cannot tell from its extension, more than 4 preloads, more than 4 preconnects and any line that is not a valid domain, and notes that font preloads carry crossorigin. When nothing needs attention, it reports how many tags were generated.",
        ],
        how: [
          "Under Files to preload, enter one URL per line. Keep to files the first screen needs and the browser finds late, such as a font named inside a stylesheet or a main image set as a CSS background.",
          "Under Domains to connect to early, enter one domain per line, such as https://fonts.gstatic.com. Anything after the domain, such as a path, is dropped.",
          "Under For those domains use, choose preconnect, with dns-prefetch as fallback, for the two or three domains the page needs first, or dns-prefetch only for domains used later.",
          "Read the Checks, then copy the tags from the box titled Add near the top of head and paste them into the head of the page, before the stylesheets and scripts.",
          "Reload the page with Chrome DevTools open and confirm in the Network panel that each preloaded file is requested once and used.",
        ],
        sections: [
          {
            h: "What does each generated tag do?",
            p: [
              "Each tag the Preload and Preconnect Tag Generator writes asks the browser to start one piece of work earlier than it otherwise would. A preload only downloads and caches the file; MDN notes that preload does not execute a script, so the page still needs its normal script tag, stylesheet link, img element or font rule to use the file.",
            ],
            list: [
              "Font preload (as=font, type such as font/woff2, crossorigin): fetches a font before the stylesheet that names it is parsed. MDN says font and fetch preloads require crossorigin, even when the file is on the same domain.",
              "Stylesheet preload (as=style): downloads a stylesheet early without applying it.",
              "Script preload (as=script): downloads a script early without running it.",
              "Image preload (as=image, fetchpriority=high, and type=image/avif or image/webp): fetches an image early at high priority. MDN says the browser uses the type value to skip a format it does not support.",
              "Fetch preload (as=fetch, crossorigin): downloads a JSON file that the page later loads with fetch.",
              "Preconnect: completes the DNS lookup, the connection and the TLS handshake to another domain in advance. web.dev says the browser closes a connection that is not used within 10 seconds.",
              "dns-prefetch: looks up the domain's address only. web.dev's resource hints guide calls it a much less costly hint than preconnect.",
            ],
          },
          {
            h: "When should a page use preload, preconnect or dns-prefetch?",
            p: [
              "Use preload for a file the first screen cannot do without and that the browser discovers late, use preconnect for the two or three other domains the page needs straight away, and use dns-prefetch for other domains used later in the page. web.dev's resource hints guide says preload directives should be limited to late discovered critical resources, because preload can create bandwidth contention that slows the page.",
              "Files already written in the HTML, such as an img element near the top of the body, are found early by the browser and rarely need a preload. For such an image, fetchpriority=high on the img element itself raises its priority; web.dev notes that browsers fetch images at a lower priority by default.",
              "Keep the number of hints small. The Preload and Preconnect Tag Generator warns above 4 preloads and above 4 preconnects. Lighthouse 13 checks preconnects in its Network dependency tree insight, which warns when more than 4 preconnect connections are found and flags a preconnect the page does not use.",
            ],
          },
          {
            h: "Example: what does the generator write for its sample input?",
            p: [
              "The Preload and Preconnect Tag Generator opens with two files, /fonts/inter-var.woff2 and /img/hero-1200.webp, and two domains, https://fonts.gstatic.com and https://www.googletagmanager.com, with preconnect chosen. It writes 6 tags and one note that font preloads include crossorigin:",
            ],
            list: [
              "A preload for /fonts/inter-var.woff2 with as=font, type=font/woff2 and crossorigin.",
              "A preload for /img/hero-1200.webp with as=image, type=image/webp and fetchpriority=high.",
              "A preconnect to https://fonts.gstatic.com with crossorigin, then a dns-prefetch for the same origin.",
              "A preconnect to https://www.googletagmanager.com without crossorigin, then a dns-prefetch for the same origin.",
            ],
          },
          {
            h: "How do I preload a responsive image from a srcset?",
            p: [
              "To preload an image that uses srcset and sizes, write the preload tag by hand with imagesrcset and imagesizes instead of href; the Preload and Preconnect Tag Generator writes href only. MDN's link element reference says imagesrcset and imagesizes work with rel=preload and as=image only, with the same syntax as the srcset and sizes attributes of the img element they match.",
              "Copy the srcset list into imagesrcset and the sizes value into imagesizes, keep as=image and fetchpriority=high, and leave href out: web.dev's resource hints guide says to exclude it so browsers that do not support imagesrcset do not download the fallback file. The Srcset Generator on Passive Array writes the srcset and sizes values to copy.",
            ],
          },
          {
            h: "What can the Preload and Preconnect Tag Generator not do?",
            p: [
              "The Preload and Preconnect Tag Generator writes tags from the lines you enter; it does not look at your page. Its limits:",
            ],
            list: [
              "No page check. It cannot tell whether a file is really used on the first screen. Chrome's DevTools console warns when a preloaded file is not used soon after the page loads.",
              "Extension only. A URL with no known extension, such as an image CDN address with a query string, gets an empty as value and a warning; fill in the as value by hand.",
              "JavaScript modules. A .mjs file gets rel=preload with as=script and no crossorigin. MDN recommends rel=modulepreload for JavaScript modules, so write that tag by hand instead.",
              "Video. A .mp4 or .webm file gets as=video, but web.dev's guide to audio and video preload says link preload with as=video is not currently supported in Chrome or Safari, and MDN's list of as values does not include video. Use the preload attribute of the video element instead.",
              "Crossorigin on preconnect is added only for fonts.gstatic.com and use.typekit.net. Add it yourself for another domain that serves fonts or CORS requests; Lighthouse flags a preconnect left unused because crossorigin did not match.",
              "Every image preload gets fetchpriority=high. Keep that only for the main image at the top of the page.",
            ],
          },
        ],
        faq: [
          ["When should I use preload?", "Use preload for a file needed on the first screen that the browser discovers late, such as a main image set in CSS or a font named inside a stylesheet. Files already in the HTML are found early and rarely need a preload."],
          ["What is the difference between preconnect and dns-prefetch?", "dns-prefetch looks up a domain's address only. Preconnect also opens the connection and completes the TLS handshake, which saves more time but costs more, and the browser closes it if it is unused for 10 seconds. Use preconnect for the two or three most important domains and dns-prefetch for the rest."],
          ["Why does a font preload need crossorigin?", "Fonts are fetched in anonymous CORS mode, even from your own domain. MDN says font preloads require the crossorigin attribute to match that mode; without it the preload does not match the real request and the font is downloaded twice."],
          ["How many preload and preconnect tags should a page have?", "As few as the first screen needs. The Preload and Preconnect Tag Generator warns above 4 preloads and above 4 preconnects, and Lighthouse 13's Network dependency tree insight warns when it finds more than 4 preconnect connections."],
          ["Does preloading the main image improve Largest Contentful Paint?", "Preloading helps when the main image is discovered late, for example when it is a CSS background, because the download starts before the stylesheet is parsed. When the image is already an img element in the HTML, add fetchpriority=high to that element instead."],
        ],
      },
    },
    {
      slug: "html-minifier", name: "HTML Minifier", kind: "C",
      lead: "Minify HTML in your browser: remove comments and extra whitespace, optionally minify inline CSS, JavaScript and JSON-LD, and see the bytes saved.",
      fields: [{ id: "code", label: "HTML", type: "textarea", rows: 10, value: '<!DOCTYPE html>\n<html lang="en">\n  <head>\n    <!-- page title -->\n    <title>Example</title>\n    <style>\n      body { margin: 0; color: #333; }\n    </style>\n  </head>\n  <body>\n    <h1>  Hello  </h1>\n    <p>\n      Some <b>text</b> here.\n    </p>\n  </body>\n</html>' }, { id: "comments", label: "Remove comments", type: "checkbox", value: true, half: true }, { id: "inline", label: "Minify inline CSS and JavaScript", type: "checkbox", value: true, half: true }, { id: "aggressive", label: "Remove all spaces between tags", hint: "can join inline elements together", type: "checkbox", value: false, half: true }],
      selftest: function () { var o = minHtml("<div>\n  <p> a <b>b</b> c </p>\n  <pre>  x\n  y</pre>\n</div>", {}); return o === "<div><p>a <b>b</b> c</p><pre>  x\n  y</pre></div>" ? true : "unexpected output: " + o; },
      run: function (v) {
        var src = v.code;
        if (!src.trim()) return { note: "Paste HTML to minify it." };
        var out = minHtml(src, { comments: v.comments, inline: v.inline, aggressive: v.aggressive });
        return [{ stats: [["Before", kb(src.length)], ["After", kb(out.length)], ["Saved", Math.round((1 - out.length / src.length) * 100) + "%"]] }, { title: "Minified HTML", code: out, download: "minified.html", mime: "text/html" }, { note: "Content inside pre and textarea elements is left untouched, and conditional comments are kept. If your server already compresses pages with Brotli or gzip, minifying HTML saves only a few percent more; compression matters far more." }];
      },
      guideUpdated: "December 2026 against web.dev's guide to reducing network payloads with text compression",
      guide: {
        about: [
          "The HTML Minifier is a free Passive Array tool, with no sign-up, that makes an HTML document smaller by removing the characters a browser does not need to display it. Paste HTML into the box and the HTML Minifier shows the minified HTML, the size before and after and the percentage saved, ready to copy or download as minified.html. The HTML Minifier runs in your browser, so the HTML is never uploaded.",
          "By default the HTML Minifier removes comments, collapses every run of spaces, tabs and line breaks into a single space, and removes the whitespace before and after block-level tags such as html, head, body, div, p, h1 to h6, ul, li and table, where browsers never display it. Between inline elements such as a, b and span it keeps one space, so words do not run together. Content inside pre and textarea elements is left exactly as written, and conditional comments that start with [if are kept.",
          "With Minify inline CSS and JavaScript ticked, the HTML Minifier also minifies the contents of style elements with the same rules as the CSS Minifier, removes comments and indentation from JavaScript in script elements without renaming anything, and rewrites JSON and JSON-LD script blocks, such as structured data, onto one line. Script blocks of any other type, such as HTML templates, are only trimmed.",
          "web.dev's guide to text compression describes minification as removing unnecessary and redundant characters from source code, and says that compressing with gzip or Brotli on top of minification gives additional savings. A smaller HTML document finishes downloading sooner, which matters most on slow mobile connections.",
        ],
        how: [
          "Paste your HTML into the HTML box, replacing the example. The result updates as you type.",
          "Leave Remove comments and Minify inline CSS and JavaScript ticked for the usual result, or untick one to keep comments or inline code as written.",
          "Tick Remove all spaces between tags only for markup where no inline elements sit side by side, because the option can join words together.",
          "Read the Before, After and Saved figures, then press Copy, or Download minified.html.",
          "Open the minified page in a browser and compare it with the original before you publish, and keep the readable source for future edits.",
        ],
        sections: [
          {
            h: "What does the HTML Minifier change? An example",
            p: ["The HTML Minifier's built-in example is a 262-character page with a comment, a style element, a heading and a paragraph. Minified with the default settings, it becomes 169 characters, a saving of 35%. These are the changes the HTML Minifier makes to that example:"],
            list: [
              "The comment that says page title is removed.",
              "All indentation and line breaks are removed, so the whole document ends up on one line.",
              "The spaces around Hello inside the h1 heading are removed, because whitespace next to a block-level tag is never displayed.",
              "The style element becomes body{margin:0;color:#333}, minified with the CSS rules.",
              "Inside the paragraph, the spaces on each side of the bold word text are kept, because b is an inline element and removing them would join the words.",
              "The doctype, the lang attribute and every tag stay as they were. The HTML Minifier does not drop optional closing tags or attribute quotes.",
            ],
          },
          {
            h: "How much does minifying HTML save after gzip or Brotli compression?",
            p: [
              "Minifying HTML saves much less on the network than the Saved figure suggests when the server already compresses pages with gzip or Brotli, because repeated whitespace compresses to very little. The HTML Minifier's own result note says the same: with compression switched on, minifying HTML saves only a few percent more, and compression matters far more.",
              "web.dev's text compression guide shows the scale of compression: in its table, Brotli shrinks the already minified Angular 1.8.3 library from 173 KiB to 53 KiB, a 69% saving, and gzip shrinks it to 60 KiB. Switch compression on first, then minify HTML as a build step. The Saved figure counts characters, which equals bytes only for plain ASCII text.",
            ],
          },
          {
            h: "When should I use Remove all spaces between tags?",
            p: [
              "Remove all spaces between tags is off by default because it can change how a page looks. The option deletes the space between any two tags, so in a paragraph with a link, a space and a bold word, the link text and the bold word run together with no gap.",
              "Use the option only on markup made of block-level elements, such as a list of cards, and check the result in a browser. The default setting already removes the whitespace next to block-level tags, so the extra saving is usually small.",
            ],
          },
          {
            h: "Does minifying HTML help SEO?",
            p: [
              "Minifying HTML helps SEO only indirectly, through a slightly smaller download. The HTML Minifier keeps every tag, attribute, link and word of text, so search engines read the minified page the same way as the original.",
              "Where page speed is the concern, the PageSpeed Checker on Passive Array shows whether the server response or the size of the HTML is holding the page back, which tells you whether minifying is worth the effort.",
            ],
          },
          {
            h: "What are the limits of the HTML Minifier?",
            p: ["The HTML Minifier is a quick, conservative text minifier, not a full HTML optimiser. Its limits:"],
            list: [
              "Whitespace is collapsed everywhere outside pre and textarea, including inside code elements and attribute values, so a title attribute with double spaces, or text styled with the CSS rule white-space: pre, loses its extra spaces.",
              "Inline JavaScript gets a basic pass only: comments and indentation are removed, line breaks are kept and names are not shortened. Use the JavaScript Minifier for script files.",
              "No optional tag, quote or attribute removal. The HTML Minifier keeps closing tags, attribute quotes and redundant attributes, which fuller build tools such as html-minifier-terser can remove.",
              "A JSON-LD block that is not valid JSON is left as written, not reported. Use the Schema Validator to check structured data.",
              "One document at a time, with no build integration. For a site that changes often, minify HTML in the build or let the CMS or CDN do it.",
            ],
          },
        ],
        faq: [
          ["Is it safe to minify HTML?", "Yes, with the default settings. The HTML Minifier removes only comments and whitespace a browser does not display, keeps one space between inline elements and leaves pre and textarea content untouched. Check the page after minifying if you tick Remove all spaces between tags or rely on the CSS white-space property."],
          ["Does the HTML Minifier upload my code?", "No. The HTML Minifier runs in your browser, and the HTML you paste is not sent anywhere."],
          ["Is minifying HTML better than gzip compression?", "No. Compression with gzip or Brotli saves far more and should be switched on first; minifying HTML is a small extra on top. web.dev's text compression guide recommends Brotli over gzip wherever possible."],
          ["Does the HTML Minifier keep conditional comments?", "Yes. Comments that start with [if, used by old versions of Internet Explorer and by some email templates for Outlook, are kept with their end markers. All other comments are removed when Remove comments is ticked."],
          ["Can I minify the JSON-LD structured data in my page?", "Yes. With Minify inline CSS and JavaScript ticked, the HTML Minifier rewrites each script block of type application/ld+json or application/json onto one line without changing its data. A block that is not valid JSON is left as written."],
        ],
      },
    },
    {
      slug: "css-minifier", name: "CSS Minifier", kind: "C",
      lead: "Minify CSS in your browser: strip comments, whitespace, units on zero values and final semicolons, and see the size saved, without reordering any rules.",
      fields: [{ id: "code", label: "CSS", type: "textarea", rows: 10, value: "/* Buttons */\n.btn {\n  display: inline-block;\n  padding: 0.5rem 1rem;\n  margin: 0px;\n  color: #ffffff;\n  background: url(\"img/a b.png\") no-repeat;\n}\n\n.btn:hover,\n.btn :focus {\n  opacity: 0.8;\n}\n\n@media (min-width: 640px) {\n  .btn { padding: 1rem 2rem; }\n}" }],
      selftest: function () { var o = minCssSafe("a , b > c { color : red ; margin : 0px ; }\n@media (min-width: 1px) { .x :hover { opacity: 0.5; } }"); return o === "a,b>c{color:red;margin:0}@media (min-width: 1px){.x :hover{opacity:.5}}" ? true : "unexpected output: " + o; },
      run: function (v) {
        var src = v.code;
        if (!src.trim()) return { note: "Paste CSS to minify it." };
        var out = minCssSafe(src), open = (src.match(/\{/g) || []).length, close = (src.match(/\}/g) || []).length;
        return [{ stats: [["Before", kb(src.length)], ["After", kb(out.length)], ["Saved", Math.round((1 - out.length / src.length) * 100) + "%"]] }, open !== close ? { verdict: ["warn", "Unbalanced braces", "The CSS has " + open + " opening and " + close + " closing braces. Fix the source; the minified output may be wrong."] } : null, { title: "Minified CSS", code: out, download: "styles.min.css", mime: "text/css" }, { note: "Comments are removed except those starting with /*! which usually hold licence text. Rules are not reordered or merged, so the result behaves exactly like the original." }];
      },
      guideUpdated: "December 2026 against web.dev's guide to render-blocking CSS and the Lighthouse Minify CSS audit documentation on developer.chrome.com",
      guide: {
        about: [
          "The CSS Minifier is a free Passive Array tool, with no sign-up, that makes a stylesheet smaller by removing the characters a browser does not need. Paste CSS into the box and the CSS Minifier shows the minified CSS, the size before and after, and the percentage saved, ready to copy or download as styles.min.css. The CSS Minifier runs in your browser, so the CSS is never uploaded.",
          "The CSS Minifier removes comments, line breaks, indentation and the spaces around braces, colons, semicolons, commas and selector combinators. The CSS Minifier also drops the last semicolon in each block, the unit on a zero value in px, em, rem or pt, and the leading zero of a decimal, so 0.5rem becomes .5rem. Text inside quotes is left exactly as it is, and comments that start with /*! are kept, because they usually hold licence text.",
          "The CSS Minifier is deliberately conservative: it never reorders, merges or deletes rules, and it does not rewrite values such as colours. Lighthouse's Minify CSS documentation notes that other minifiers go further, for example by shortening #000000 to #000 or merging rules that share a declaration. Keeping the rules as written means the output behaves like the original, apart from the two edge cases listed under the limits below.",
          "Smaller stylesheets matter because web.dev's guide to render-blocking CSS says that by default CSS is treated as a render-blocking resource: the browser does not render processed content until it has built the CSS object model. A smaller stylesheet in the head downloads sooner, so the page can appear sooner.",
        ],
        how: [
          "Paste your CSS into the CSS box, replacing the example. The result updates as you type.",
          "Read the Before, After and Saved figures at the top of the result.",
          "If an Unbalanced braces warning appears, fix the missing { or } in your source first; the minified output may be wrong until you do.",
          "Press Copy, or Download styles.min.css, and keep your readable source file for future edits.",
          "Replace the stylesheet on a test copy of the page and check that it looks the same before you publish.",
        ],
        sections: [
          {
            h: "What does the CSS Minifier change? An example",
            p: [
              "The CSS Minifier's built-in example is a 255-character stylesheet with a comment, a .btn rule, a hover and focus rule and a media query. Minified, it becomes 192 characters, a saving of 25%. These are the changes the CSS Minifier makes to that example:",
            ],
            list: [
              "The comment /* Buttons */ is removed.",
              "Line breaks and indentation are removed, so the whole stylesheet ends up on one line.",
              "padding: 0.5rem 1rem; becomes padding:.5rem 1rem, losing the space after the colon and the leading zero.",
              "margin: 0px; becomes margin:0, because a zero length needs no unit.",
              "The last semicolon before each closing brace is dropped.",
              "The selector list .btn:hover, .btn :focus loses the space after its comma but keeps the space before :focus, because .btn :focus means a focused element inside .btn, which is not the same as .btn:focus.",
              "The quoted URL \"img/a b.png\" and the media query condition (min-width: 640px) are left as they were.",
            ],
          },
          {
            h: "How much smaller will my CSS be?",
            p: [
              "The saving depends on how much whitespace and how many comments the source has: the CSS Minifier's own example shrinks by 25%, while a stylesheet that is already compact shrinks much less. The Saved figure compares the number of characters before and after, which equals the size in bytes for CSS written in plain ASCII.",
              "The saving on the network is smaller than the Saved figure when the server compresses files with gzip or Brotli, because repeated whitespace compresses well. Minify and compress together; compression should be switched on first.",
            ],
          },
          {
            h: "What saves more: minifying CSS or removing unused CSS?",
            p: [
              "Removing unused CSS can save far more than minifying on sites that load a whole framework or theme stylesheet, because the CSS Minifier keeps every rule, used or not. Chrome DevTools' Coverage panel shows how many bytes of each stylesheet a page actually used.",
              "Remove the rules the site never uses first, then minify what is left. Both steps shrink the render-blocking download; neither changes how fast the remaining rules apply.",
            ],
          },
          {
            h: "Does minifying CSS help SEO or Core Web Vitals?",
            p: [
              "Minifying CSS helps SEO only indirectly, through a smaller download that lets the page render sooner. Search engines read minified and formatted CSS the same way, and no ranking system rewards minified code as such.",
              "A smaller render-blocking stylesheet can bring forward First Contentful Paint and Largest Contentful Paint, most noticeably on slow mobile connections. The PageSpeed Checker on Passive Array shows whether stylesheets are holding up a page and how much time Lighthouse estimates a fix would save.",
            ],
          },
          {
            h: "What are the limits of the CSS Minifier?",
            p: [
              "The CSS Minifier is a quick text minifier, not a full CSS optimiser. Its limits:",
            ],
            list: [
              "calc() with a zero length: 0px inside calc() is shortened to 0, which makes an expression such as calc(0px + 10px) invalid, because calc() needs the unit. Check the output for calc() and put the unit back, or remove the zero term from the source.",
              "Unquoted url() paths that start with 0.: url(0.5x.png) becomes url(.5x.png), which points to a different file. Put quotes around such paths, as in url(\"0.5x.png\"), and they are left alone.",
              "No value rewriting: colours such as #ffffff stay as they are, duplicate rules are not merged and empty rules are kept.",
              "Zero values in other units keep their unit, for example 0%, 0s and 0vh.",
              "Media query conditions keep their spaces, for example (min-width: 640px).",
              "No build integration. Lighthouse's Minify CSS documentation suggests an online minifier for small, rarely updated sites and an automated build step for professional workflows; for a site that changes often, minify in the build and keep source maps.",
            ],
          },
        ],
        faq: [
          ["Is it safe to minify CSS?", "Yes, for ordinary stylesheets. The CSS Minifier removes only characters the browser ignores and never reorders or merges rules. Check the output if your CSS uses a zero with a unit inside calc() or an unquoted url() path that starts with 0., the two cases the CSS Minifier changes incorrectly."],
          ["Does the CSS Minifier upload my code?", "No. The CSS Minifier runs in your browser, and the CSS you paste is not sent anywhere."],
          ["Why does the CSS Minifier keep some comments?", "Comments that start with /*! are kept because they usually hold licence or copyright text that must stay with the code. All other comments are removed."],
          ["Is minified CSS harder to debug?", "Yes, so keep the readable source and minify as a build or deploy step. Source maps let browser developer tools show the original lines."],
          ["Does the CSS Minifier handle media queries and nested CSS?", "Yes. Media queries and other at-rules are kept with their conditions unchanged, and nested rules stay valid, although declarations directly before a nested rule are minified less."],
        ],
      },
    },
    {
      slug: "javascript-minifier", name: "JavaScript Minifier", kind: "C", button: "Minify JavaScript",
      lead: "Minify JavaScript in your browser with Terser: remove comments and whitespace, shorten variable names, simplify code and see the bytes saved. No upload.",
      fields: [{ id: "code", label: "JavaScript", type: "textarea", rows: 10, value: "// Add two numbers and log the result\nfunction addNumbers(firstNumber, secondNumber) {\n  const total = firstNumber + secondNumber;\n  /* show it */\n  console.log('Total: ' + total);\n  return total;\n}\n\naddNumbers(2, 3);" }, { id: "mangle", label: "Shorten variable names", type: "checkbox", value: true, half: true }, { id: "compress", label: "Simplify code", type: "checkbox", value: true, half: true }, { id: "module", label: "Code is an ES module", type: "checkbox", value: false, half: true }],
      selftest: function () { var o = minJsLight("// c\nvar a = 'x // y'; /* z */\n  var r = /\\/\\//g;\nreturn a / 2;"); return o === "var a = 'x // y'; \nvar r = /\\/\\//g;\nreturn a / 2;" || o === "var a = 'x // y';\nvar r = /\\/\\//g;\nreturn a / 2;" ? true : "unexpected output: " + JSON.stringify(o); },
      run: function (v, ctx) {
        var src = v.code;
        if (!src.trim()) return { note: "Paste JavaScript to minify it." };
        var blocks = function (out, how, warn) { return [{ stats: [["Before", kb(src.length)], ["After", kb(out.length)], ["Saved", Math.round((1 - out.length / src.length) * 100) + "%"]] }, warn ? { verdict: ["warn", "Basic mode", warn] } : null, { title: "Minified JavaScript", code: out, download: "script.min.js", mime: "text/javascript" }, { note: how + " Test the minified file before publishing it. Code that reads function or variable names as text can break when names are shortened; turn that option off if so." }]; };
        return ctx.lib("terser").then(function () {
          var T = typeof Terser !== "undefined" ? Terser : (typeof window !== "undefined" && window.Terser); // eslint-disable-line no-undef
          if (!T || !T.minify) throw new Error("missing");
          return Promise.resolve(T.minify(src, { mangle: !!v.mangle, compress: v.compress ? {} : false, module: !!v.module, format: { comments: /^!|@license|@preserve/i } })).then(function (r) { if (r.error) throw r.error; return blocks(r.code || "", "Minified with Terser, in your browser."); }, function (e) { var where = e && e.line ? " (line " + e.line + ", column " + e.col + ")" : ""; return [{ verdict: ["bad", "Syntax error", "The code could not be parsed: " + String(e && e.message || e).slice(0, 200) + where + "."] }]; });
        }, function () { return null; }).then(function (r) {
          if (r) return r;
          return blocks(minJsLight(src), "Comments and indentation were removed; names were not shortened.", "The full minifier could not be loaded, so a basic pass was used. Reload the page to try again.");
        }, function () { return blocks(minJsLight(src), "Comments and indentation were removed; names were not shortened.", "The full minifier could not be loaded, so a basic pass was used. Reload the page to try again."); });
      },
      guideUpdated: "December 2026 against the Terser 5 API reference (terser.org) and web.dev's guide to reducing network payloads with text compression",
      guide: {
        about: [
          "The JavaScript Minifier is a free Passive Array tool, with no sign-up, that makes a script smaller with Terser 5, an open-source JavaScript minifier, running in your browser. Paste JavaScript into the box and press Minify JavaScript; the JavaScript Minifier shows the minified code, the size before and after and the percentage saved, ready to copy or download as script.min.js. The code is never uploaded.",
          "The JavaScript Minifier always removes comments, line breaks and indentation, keeping only comments that start with an exclamation mark or contain @license or @preserve, which usually hold licence text. Two more changes can be switched off. Shorten variable names renames local variables and function parameters to one or two letters. Simplify code rewrites statements into shorter equivalents, for example by joining statements with commas and removing code that can never run.",
          "Top-level names are kept unless Code is an ES module is ticked, because other scripts on the page may call them. Terser's API reference says the module option implies strict mode and lets names in the top scope be mangled. If the Terser script cannot be loaded, the JavaScript Minifier falls back to a basic mode that only removes comments and indentation, and shows a Basic mode warning.",
          "Smaller scripts matter because a browser must download, parse and run JavaScript before it works. web.dev's text compression guide gives the Angular 1.8.3 library as an example: the development version is nearly 1.4 megabytes, and the minified production version is 177 kilobytes.",
        ],
        how: [
          "Paste your JavaScript into the JavaScript box, replacing the example.",
          "Leave Shorten variable names and Simplify code ticked for the smallest file, or untick them if the code reads function or variable names as text.",
          "Tick Code is an ES module only if the file is loaded as a JavaScript module, so that top-level names can be shortened too.",
          "Press Minify JavaScript and read the Before, After and Saved figures. A Syntax error result gives the line and column where Terser stopped.",
          "Press Copy or Download script.min.js, then test the minified file on a copy of the site before you publish it.",
        ],
        sections: [
          {
            h: "What does the JavaScript Minifier change? An example",
            p: ["The JavaScript Minifier's built-in example is a 217-character script with two comments, a function that adds two numbers and logs the total, and a call to that function. With the default settings, Terser turns it into function addNumbers(o,n){const d=o+n;return console.log(\"Total: \"+d),d}addNumbers(2,3); which is 87 characters, a saving of 60%. The changes:"],
            list: [
              "Both comments are removed, along with every line break and the indentation.",
              "The parameters firstNumber and secondNumber become o and n, and the local variable total becomes d.",
              "The function name addNumbers is kept, because it is a top-level name that another script could call.",
              "Simplify code joins the log call and the return into one statement, return console.log(\"Total: \"+d),d.",
              "The single quotes around Total: become double quotes, Terser's default quote style.",
              "With Code is an ES module also ticked, Terser inlines the whole function into a single call of 58 characters, a 73% saving, because nothing outside a module can call addNumbers. With both other options unticked, only comments and whitespace go, leaving 141 characters, a 35% saving.",
            ],
          },
          {
            h: "Is minified JavaScript faster?",
            p: [
              "Minified JavaScript downloads faster because the file is smaller, and the browser has fewer characters to parse. The work the code does once it runs is essentially unchanged, so a slow script stays slow after minifying.",
              "Removing code a page never runs usually saves more: the Coverage panel in Chrome DevTools shows how many bytes of each script a page actually used. Compress scripts with gzip or Brotli as well; web.dev's text compression guide shows Brotli shrinking the minified Angular 1.8.3 file from 173 KiB to 53 KiB, a further 69%.",
            ],
          },
          {
            h: "Can minifying JavaScript break my code?",
            p: [
              "Minifying with Terser rarely breaks valid JavaScript, but three cases need care. Code that reads a function or class name as text, through Function.prototype.name, can change when names are shortened; Terser's API reference offers keep_fnames for that case, and in the JavaScript Minifier you untick Shorten variable names.",
              "Ticking Code is an ES module for an ordinary script lets Terser rename or remove top-level functions that other scripts or inline event handlers call, so tick it only for real modules. Code that is not valid JavaScript stops with a Syntax error result, and nothing is minified until the error is fixed.",
            ],
          },
          {
            h: "What are the limits of the JavaScript Minifier?",
            p: ["The JavaScript Minifier minifies one script at a time in your browser. Its limits:"],
            list: [
              "No bundling or build integration. For a site that changes often, minify JavaScript as part of the build instead of pasting files by hand.",
              "No source map. The JavaScript Minifier does not create a source map, so keep the readable source for debugging.",
              "Plain JavaScript only. Terser does not read TypeScript or JSX, so compile them to JavaScript first; type annotations or JSX tags give a Syntax error.",
              "Basic mode does much less. If the Terser script cannot be loaded, the fallback removes only comments and indentation, keeps line breaks and does not shorten names; the built-in example then shrinks by 28%, to 156 characters. Reload the page to try again.",
              "The Saved figure counts characters, which equals bytes only for plain ASCII text.",
              "Minified is not hidden. Minified code is hard to read but can be reformatted, so never rely on minification to protect API keys or other secrets.",
            ],
          },
        ],
        faq: [
          ["Does the JavaScript Minifier upload my code?", "No. The JavaScript Minifier loads Terser from passivearray.com and runs it in your browser, so the JavaScript you paste is not sent anywhere."],
          ["Is minifying JavaScript the same as obfuscation?", "No. Minified JavaScript is hard to read but is not designed to hide logic, and any code formatter can lay it out again. Do not rely on minification to protect secrets."],
          ["Which comments does the JavaScript Minifier keep?", "The JavaScript Minifier keeps comments that start with an exclamation mark, such as a block comment opening with /*!, and comments that contain @license or @preserve, because they usually hold licence or copyright text that must stay with the code. All other comments are removed."],
          ["Should I minify JavaScript if my server uses gzip or Brotli?", "Yes. Minifying and compressing work together: minifying removes characters and shortens names, and compression then encodes what is left. web.dev's text compression guide says applying compression on top of minification gives additional savings."],
          ["What does Code is an ES module do?", "Code is an ES module tells Terser that the file is a JavaScript module, which implies strict mode and lets Terser shorten or remove top-level names that nothing outside the file can reach. Tick it only for files loaded as modules; for an ordinary script, leaving it off keeps top-level functions callable from other scripts."],
        ],
      },
    },
    {
      slug: "website-carbon-calculator", name: "Website Carbon Calculator", kind: "F", button: "Estimate emissions",
      lead: "Estimate the grams of CO2 a web page emits per view and per year from the data it transfers, using Sustainable Web Design model figures.",
      fields: [URLF, { id: "views", label: "Page views per month", type: "number", value: "10000", half: true, min: 0 }, { id: "kwh", label: "Energy per gigabyte, kWh", hint: "model figure; edit if you use another", type: "number", value: "0.3", half: true, min: 0 }, { id: "grid", label: "Grid intensity, grams CO2 per kWh", hint: "global average; use your country's if known", type: "number", value: "494", half: true, min: 0 }, { id: "manual", label: "Page weight in KB", hint: "optional; skips the measurement", type: "number", value: "", half: true, min: 0 }],
      test: { url: TEST_URL },
      run: function (v, ctx) {
        var kwh = num(v.kwh, 0.3), grid = num(v.grid, 494), views = Math.max(0, num(v.views, 0)), manual = num(v.manual, 0);
        var result = function (bytes, how, parts) {
          var gb = bytes / 1e9, g = gb * kwh * grid, year = g * views * 12 / 1000;
          return [
            { stats: [["CO2 per view", g < 0.01 ? g.toFixed(4) + " g" : g.toFixed(2) + " g"], ["Page weight", kb(bytes)], ["Per year", year >= 1 ? fmt(year, 1) + " kg" : fmt(year * 1000, 0) + " g", "at " + fmt(views) + " views a month"], ["Energy per year", fmt(gb * kwh * views * 12, 2) + " kWh"]] },
            { verdict: bytes > 3 * 1048576 ? ["warn", "Heavy page", "This page transfers a lot of data per view. Cutting page weight is the most direct way to cut its emissions."] : ["ok", "Estimated", "About " + (g < 0.01 ? g.toFixed(4) : g.toFixed(2)) + " grams of CO2 per page view under the assumptions shown."] },
            parts ? { title: "Where the bytes are", bars: parts } : null,
            { title: "The calculation", table: { head: ["Step", "Value"], rows: [["Data transferred per view", kb(bytes) + " (" + gb.toFixed(6) + " GB)"], ["Energy per gigabyte", kwh + " kWh"], ["Energy per view", (gb * kwh * 1000).toFixed(4) + " Wh"], ["Grid carbon intensity", grid + " g CO2 per kWh"], ["CO2 per view", g.toFixed(4) + " g"]] } },
            { note: how + " The energy and grid figures default to values published with the Sustainable Web Design model; they are revised from time to time, so check the current version and enter your own if they differ. This is an estimate of a quantity nobody can measure directly: treat it as a way to compare pages, not as an audited figure. It does not account for returning visitors' caches or for green hosting." },
          ];
        };
        if (manual > 0) return result(manual * 1024, "Based on the page weight you entered.");
        return PA.getPage(ctx, v.url).then(function (pg) {
          var d = pg.doc, html = parseInt(pg.headers["content-length"], 10) || Math.round((pg.bytes || 0) / ((pg.headers["content-encoding"] || "") ? 1 : 4)) || 0, assets = [];
          P.scripts(d, pg.url).forEach(function (s) { if (s.src) assets.push([s.src, "JavaScript"]); });
          P.styles(d, pg.url).forEach(function (s) { if (s.href) assets.push([s.href, "CSS"]); });
          P.images(d, pg.url).forEach(function (i) { if (i.src && /^https?:/i.test(i.src)) assets.push([i.src, "Images"]); });
          var seen = {}; assets = assets.filter(function (a) { if (seen[a[0]]) return false; seen[a[0]] = 1; return true; });
          var total = assets.length; assets = assets.slice(0, 60);
          return (assets.length ? ctx.statuses(assets.map(function (a) { return a[0]; })) : Promise.resolve([])).then(function (st) {
            var by = { HTML: html, JavaScript: 0, CSS: 0, Images: 0 }, unknown = 0;
            st.forEach(function (s, i) { if (s && typeof s.length === "number" && s.length > 0) by[assets[i][1]] += s.length; else unknown++; });
            var bytes = by.HTML + by.JavaScript + by.CSS + by.Images;
            if (!bytes) return [{ verdict: ["warn", "Could not measure", "The server did not report file sizes for this page. Enter the page weight by hand; the page weight breakdown tool gives the figure."] }];
            return result(bytes, "Page weight is the HTML plus " + (assets.length - unknown) + " of " + total + " scripts, stylesheets and images found in it, by the size the server reports." + (unknown || total > assets.length ? " " + (unknown + total - assets.length) + " file(s) could not be sized, and fonts, video and files loaded by scripts are not counted, so the true figure is higher. Enter the weight from the page weight breakdown tool for a fuller estimate." : ""), Object.keys(by).filter(function (k) { return by[k]; }).map(function (k) { return [k, by[k], kb(by[k])]; }));
          });
        });
      },
      guideUpdated: "December 2026 against the Sustainable Web Design model version 4 on sustainablewebdesign.org (checked December 23, 2026)",
      guide: {
        about: [
          "The Website Carbon Calculator is a free Passive Array tool, with no sign-up, that estimates the carbon dioxide emitted each time a web page is viewed, and over a year at your monthly page views, from the amount of data the page transfers. Every page view uses electricity in the data centre that serves it, the networks that carry it and the device that shows it. The result is a model-based estimate, not a measurement: nobody can meter the energy of a single page view from outside.",
          "The calculator uses one formula: grams of CO2 per view equal the page weight in gigabytes times the energy per gigabyte in kWh times the grid carbon intensity in grams of CO2 per kWh. The defaults, 0.3 kWh per gigabyte and 494 grams per kWh, come from version 4 of the Sustainable Web Design model, released in 2024 and published at sustainablewebdesign.org (checked December 23, 2026). The 0.3 kWh is the sum of version 4's six energy intensities in kWh per gigabyte: data centres 0.055 operational and 0.012 embodied, networks 0.059 and 0.013, and user devices 0.080 and 0.081. Operational energy is used while the equipment runs; embodied energy is the share of the energy used to make it. The 494 grams is the global average grid intensity from Ember's data, the model's default.",
          "Both factors are editable fields, because they are estimates that get revised and grid intensity varies by country. The calculator leaves out the model's other inputs: it treats every view as a first visit with nothing cached, and it does not check whether the site uses green hosting. It labels the result CO2, while version 4 of the model expresses results as CO2e (carbon dioxide equivalent).",
        ],
        how: [
          "Enter the address of the page, such as https://example.com/. To skip the measurement, type the page weight in KB instead; the Page Weight Breakdown in this toolkit gives a fuller figure.",
          "Enter Page views per month. The default is 10,000.",
          "Leave Energy per gigabyte at 0.3 kWh unless you are applying another model's figure.",
          "Leave Grid intensity at 494 grams of CO2 per kWh, or enter another figure if you have a reason to (see the grid intensity section below).",
          "Press Estimate emissions and read CO2 per view, Page weight, Per year and Energy per year, with the calculation table under them.",
        ],
        sections: [
          {
            h: "How does the Website Carbon Calculator measure page weight?",
            p: [
              "When you enter only an address, the Website Carbon Calculator fetches the page once and adds up the transfer sizes it can find. The HTML size comes from the server's Content-Length header, or is estimated from the HTML received when that header is missing. The calculator then lists the scripts, stylesheets and images in the HTML, removes duplicates, takes the first 60 and asks each file's server for its size in the Content-Length header.",
              "The note under the result says how many files could be sized. Files whose server sends no Content-Length, fonts, video and files that scripts load are not counted, so the measured page weight is usually lower than the real total, and so is the estimate. For a fuller figure, measure the page in the Page Weight Breakdown or in your browser's developer tools and enter the weight in KB.",
            ],
          },
          {
            h: "What do the Website Carbon Calculator results mean?",
            p: ["The Website Carbon Calculator shows four figures, a verdict, a byte breakdown when it measured the page, and the calculation step by step:"],
            list: [
              "CO2 per view: grams of CO2 for one page view, to four decimal places below 0.01 grams and two decimal places above.",
              "Page weight: the bytes the estimate uses, in KB or MB.",
              "Per year: CO2 per view times monthly views times 12, in kilograms, or in grams below 1 kilogram.",
              "Energy per year: page weight in gigabytes times energy per gigabyte times monthly views times 12, in kWh.",
              "Verdict: Heavy page when the page weight is over 3 MB (3,072 KB), and Estimated otherwise, with the grams per view.",
              "Where the bytes are: the measured bytes split into HTML, JavaScript, CSS and Images.",
              "The calculation: each step from data transferred per view to CO2 per view, so the figures can be checked by hand.",
            ],
          },
          {
            h: "Example: what does the Website Carbon Calculator give for a 2 MB page?",
            p: [
              "With a page weight of 2,048 KB entered by hand and the default factors, the Website Carbon Calculator works it out like this: 2,048 KB is 2,097,152 bytes, or 0.002097 GB. Times 0.3 kWh per gigabyte, that is 0.6291 Wh per view; times 494 grams per kWh, that is 0.3108 grams of CO2 per view, shown as 0.31 g.",
              "At 10,000 views a month, the calculator reports 37.3 kg of CO2 and 75.50 kWh a year. The page is under the 3 MB line, so the verdict is Estimated. Halving the page weight halves every figure, because the formula is linear in the data transferred.",
            ],
          },
          {
            h: "Which grid intensity should I enter in the Website Carbon Calculator?",
            p: [
              "Keep 494 grams of CO2 per kWh, the global average the Sustainable Web Design model uses by default, unless you know where the energy is used. Version 4 of the model allows a regional grid intensity for operational emissions, but recommends keeping the global average for embodied emissions, because equipment is made around the world.",
              "The Website Carbon Calculator applies one grid figure to the whole 0.3 kWh per gigabyte, including the 0.106 kWh of embodied energy. A low country figure entered here therefore lowers the embodied part too, and gives a smaller estimate than the model itself would. Ember publishes grid carbon intensity by country if you want a local figure for comparison.",
            ],
          },
          {
            h: "Does green hosting reduce a website's carbon footprint?",
            p: [
              "Green hosting reduces only the data centre's operational share in the Sustainable Web Design model, and the Website Carbon Calculator does not adjust for it. Version 4 applies a green hosting factor between 0 and 1 to data centre operational emissions only, and data centre operational energy is 0.055 of the 0.3 kWh per gigabyte, about 18% of the total. A site on fully renewable hosting therefore cuts its model estimate by at most about 18% at the same grid intensity, because networks and visitors' devices still draw grid power.",
              "To check whether a host runs on green energy, version 4 of the model points to The Green Web Foundation's Green Web Check. Cutting page weight lowers every part of the estimate, so it does more than a change of host.",
            ],
          },
          {
            h: "What does the Website Carbon Calculator leave out?",
            p: ["The Website Carbon Calculator keeps the model simple and shows every factor, which also means it leaves several things out:"],
            list: [
              "Returning visitors and caching. Every view is treated as a first visit with nothing cached, while version 4 of the model has inputs for the shares of new visitors, returning visitors and cached data. Version 3 assumed 25% returning visitors loading 2% of the data; version 4 sets no default.",
              "Green hosting. There is no green hosting check and no adjustment.",
              "Part of the page. Fonts, video and files loaded by scripts are not measured, and at most 60 files are sized.",
              "Separate grid figures. One grid intensity is applied to all the energy, embodied energy included.",
              "Other gases. The result is labelled CO2; the model's figures are CO2e.",
              "Units. Bytes are converted at 1,000,000,000 bytes to the gigabyte, while KB figures use 1,024 bytes to the kilobyte.",
            ],
          },
        ],
        faq: [
          ["How accurate is a website carbon estimate?", "A website carbon estimate is a rough, model-based figure, best used for comparisons. The Sustainable Web Design model treats data transferred as a proxy for energy, and its factors change between versions: version 3 used 0.81 kWh per gigabyte and 442 grams per kWh, so before any caching adjustment, version 4's defaults give about 41% of the version 3 figure for the same page. Quote the model version and factors beside any figure you publish."],
          ["How can I reduce my website's carbon emissions?", "Transfer less data: compress and resize images, ship less JavaScript, remove unused third-party scripts and cache static files. The same work makes pages faster. In the Sustainable Web Design model, moving to green hosting lowers only the data centre's operational share."],
          ["Why does the Website Carbon Calculator show a lower page weight than my browser?", "The Website Carbon Calculator sizes only the HTML and up to 60 scripts, stylesheets and images whose servers report a Content-Length. Fonts, video, files loaded by scripts and files without a size header are left out. Enter the weight from your browser's developer tools or from the Page Weight Breakdown, in KB, to use the full figure."],
          ["What is the Sustainable Web Design model?", "The Sustainable Web Design model is a public method for estimating the energy and emissions of digital services from the data they transfer, published at sustainablewebdesign.org. Version 4, released in 2024, splits energy into data centres, networks and user devices, each with an operational and an embodied part, adding up to 0.3 kWh per gigabyte."],
          ["Does the Website Carbon Calculator store my page or traffic figures?", "No. Passive Array's server fetches the page once to measure it, the calculation runs in your browser, and nothing is stored."],
        ],
      },
    },
  ]);
})(typeof module === "object" && module.exports ? require("../kit.js") : window.PA);
