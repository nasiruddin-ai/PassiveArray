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
      lead: "Run a Lighthouse test on any page and see its performance, SEO, accessibility and best practice scores with the main fixes.",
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
      guideUpdated: "December 2026 against the Lighthouse documentation on developer.chrome.com, the PageSpeed Insights documentation, web.dev guidance on optimising LCP and CLS, and Google Search Central documentation on page experience",
      guide: {
        about: [
          "A PageSpeed checker tells you how quickly a page loads under test conditions and what is holding it back. Enter a URL and this tool asks Google PageSpeed Insights to run Lighthouse on it, then shows four category scores out of 100 (Performance, SEO, Accessibility and Best practices), the lab measurements behind the performance score, and the fixes Lighthouse estimates would save the most time or data.",
          "Every result comes from one simulated load. Google's PageSpeed Insights documentation says the mobile run emulates a mid-tier phone on a mobile network and the desktop run emulates a desktop computer on a wired connection. A run takes 10 to 40 seconds while Lighthouse loads the page.",
          "When Google has enough real-user data, the tool also adds what actual Chrome visitors experienced, for this page or, when the page alone has too few visits, for the whole site. Lab and field figures answer different questions, and the sections below explain when to trust each one.",
        ],
        how: [
          "Type the page address into Page URL. You can leave out https://, which the tool adds for you.",
          "Choose Mobile or Desktop under Device. Mobile is selected by default; test it first, then Desktop if you need both.",
          "Press Test page speed and keep the tab open until the scores appear.",
          "Read the verdict and the Lab measurements table, then work down Biggest opportunities from the top. That table can be downloaded or copied as CSV for whoever will make the changes.",
          "After a fix goes live, test again two or three times and compare the typical score rather than a single run.",
        ],
        sections: [
          {
            h: "How to read the PageSpeed result",
            p: [
              "The four tiles at the top are Lighthouse category scores. Lighthouse's scoring documentation puts them in three bands: 90 to 100 is good, 50 to 89 needs improvement and 0 to 49 is poor. The verdict line applies the same bands to Performance and calls them Fast, Needs work and Slow.",
              "The performance score is not a timing in itself. Lighthouse calculates it from five lab metrics, First Contentful Paint, Speed Index, Largest Contentful Paint, Total Blocking Time and Cumulative Layout Shift, and the last three carry most of the weight. The Lab measurements table lists those metrics with Lighthouse's rating for each, plus Server response time, which Lighthouse reports as a separate audit that does not feed the score.",
              "Biggest opportunities lists up to 12 audits that did not pass and for which Lighthouse estimates a saving, sorted by time saved and then by bytes. The savings are estimates for the simulated load, so use the order as a to-do list rather than a promise of how many seconds you will gain.",
              "The last part, What real visitors experienced, gives a verdict on real-user data (Passes, Fails or Partial data) and a table of each metric at the 75th percentile over the previous 28 days, labelled this page or whole site. If neither the page nor the site has enough Chrome traffic, a short note appears there instead.",
            ],
          },
          {
            h: "Common problems Lighthouse flags and how to fix them",
            p: [
              "Audit names change between Lighthouse versions, so match each row in Biggest opportunities to the nearest item here. Most slow pages share a handful of causes.",
            ],
            list: [
              "Render-blocking CSS or JavaScript: inline the small amount of CSS the first screen needs, load the rest later, and add defer or async to scripts that are not needed for the first paint.",
              "Heavy images: serve each image close to the size it is displayed at, compress it, and use a modern format such as WebP. The image compressor and WebP converter here do both without uploading anything.",
              "A slow Largest Contentful Paint: web.dev's LCP guide says the LCP resource should be discoverable from the HTML source, that the LCP image should never be lazy-loaded, and that fetchpriority=high is worth adding to it.",
              "Unused JavaScript and CSS: remove plugins and libraries the page does not use, split bundles by template, and load widgets only on the pages that show them.",
              "A long Total Blocking Time: break long scripts into smaller tasks and hold back tag managers, chat widgets and similar third-party code until the main content is usable.",
              "Layout shift: web.dev's CLS guide says to include width and height on images and videos, or reserve their space with CSS aspect-ratio, and to reserve room for ads, embeds and banners that arrive late.",
              "Slow server response: cache the HTML at the server or a CDN so it is not built from scratch on every request.",
            ],
          },
          {
            h: "PageSpeed score vs Core Web Vitals",
            p: [
              "Both appear in PageSpeed Insights, so they are easy to mix up. The Lighthouse score is lab data: one load, one emulated device and fixed network conditions. The field section shows Core Web Vitals from the Chrome UX Report, which the PageSpeed Insights documentation calls a historical report of how the URL has performed. The same documentation warns that the two sets of values may differ.",
              "The lab is still where you debug, because a test can be repeated and shows the cause. It has blind spots, though. Lighthouse loads the page without tapping or clicking anything, so its table has no Interaction to Next Paint figure; Total Blocking Time, the time the main thread was blocked from responding to input during load, is the closest thing it offers. web.dev also notes that lab tools may not show the full Cumulative Layout Shift, because in the field CLS covers the whole life of the page.",
              "Google's page experience documentation says Core Web Vitals are used by its ranking systems; it says nothing about the Lighthouse score. To see the real-user figures for a whole site or one page, on phones or desktop, use the Core Web Vitals checker.",
            ],
          },
        ],
        faq: [
          ["What is a good PageSpeed score?", "Lighthouse rates 90 to 100 as good, 50 to 89 as needs improvement and 0 to 49 as poor. Mobile results are often lower than Desktop for the same page because the mobile run emulates a mid-tier phone on a mobile network."],
          ["Does the PageSpeed score affect Google rankings?", "Not as such. Google's documentation says Core Web Vitals, measured from real users, are used by its ranking systems, and that it still shows the most relevant content even when page experience is poor. Treat the Lighthouse score as the tool that helps you improve those real-user numbers."],
          ["Why does my score change every time I run it?", "Each run loads the page afresh. Lighthouse's documentation says most of the variation is not caused by Lighthouse but by changing conditions such as ads, A/B tests and network routing. Run the test a few times and go by the typical result."],
          ["What does Daily limit reached mean?", "The tests go through Google PageSpeed Insights, which caps how many it accepts from this site each day. When the cap is hit, try again tomorrow, or run the same test yourself at pagespeed.web.dev."],
          ["Why is there no real-user section for my page?", "Real-user figures come from the Chrome UX Report, which only includes pages and sites that are publicly discoverable and popular enough. When the page has too little data the tool shows the whole site instead; when the site has too little as well, you get a note in place of the section."],
        ],
      },
    },
    {
      slug: "bulk-pagespeed-checker", name: "Bulk PageSpeed Checker", kind: "A", button: "Test all pages",
      lead: "Test the Lighthouse performance of up to five pages at once and compare their scores and loading metrics side by side.",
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
      guide: {
        about: [
          "Speed problems usually belong to a template, not a single page. Testing the home page alone can miss a slow product or article layout. This tool runs Lighthouse on up to five pages in one go and lines up their performance scores and key metrics, so the weak template stands out.",
          "Each test is a full Lighthouse run through Google PageSpeed Insights, which is why the batch is small and takes up to a minute.",
        ],
        faq: [
          ["Which pages should I test?", "One example of each page type on the site: home, a category or listing page, a product or service page, and a blog post."],
          ["Why only five pages at a time?", "Each Lighthouse run takes 10 to 40 seconds and Google limits how many can be requested. Run the tool again for more pages."],
          ["What do LCP, TBT and CLS mean?", "Largest Contentful Paint is when the main content appears, Total Blocking Time is how long scripts keep the page unresponsive during load, and Cumulative Layout Shift measures unexpected movement."],
        ],
      },
    },
    {
      slug: "core-web-vitals-checker", name: "Core Web Vitals Checker", kind: "A", button: "Check Core Web Vitals",
      lead: "See whether a page or site passes Core Web Vitals, using real-user LCP, INP and CLS data from the Chrome UX Report.",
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
      guideUpdated: "December 2026 against web.dev's Core Web Vitals and optimisation guides, the Chrome UX Report documentation, the PageSpeed Insights documentation and Google Search Central documentation on page experience",
      guide: {
        about: [
          "This Core Web Vitals checker tells you whether real visitors find a site, or one page of it, fast and stable enough to pass. It asks Google's Chrome UX Report for the 75th percentile of the three Core Web Vitals: Largest Contentful Paint, which web.dev describes as measuring loading performance, Interaction to Next Paint, which measures interactivity, and Cumulative Layout Shift, which measures visual stability.",
          "Good means an LCP of 2.5 seconds or less, an INP of 200 milliseconds or less and a CLS of 0.1 or less. web.dev advises judging each metric at the 75th percentile of page loads and treating a page as passing only when all three meet that target. The checker also reports First Contentful Paint and Time to First Byte, two supporting metrics that help explain a slow LCP but play no part in the pass or fail.",
          "Normally no page is loaded or simulated. The figures describe what Chrome users actually experienced over a rolling 28-day window, so re-running the check the same day will not change them; only changes to the site, felt by visitors over the following weeks, will.",
        ],
        how: [
          "Enter the site or page address in Page URL.",
          "Under Check, keep Whole site to see the origin, meaning every page on that exact protocol and host name, or pick This page only for the URL you typed. https://www.example.com and https://example.com are separate origins.",
          "Under Device, choose Phones, Desktop or All devices. Phones is the default.",
          "Press Check Core Web Vitals and read the tiles, the verdict and the table.",
          "If the answer is No data, try Whole site instead of one page, or run the PageSpeed checker for lab measurements.",
        ],
        sections: [
          {
            h: "How to read the Core Web Vitals result",
            p: [
              "Each tile shows one Core Web Vital with a rating of Good, Needs improvement or Poor. The bands follow web.dev and the PageSpeed Insights documentation: LCP turns poor above 4 seconds, INP above 500 milliseconds and CLS above 0.25, with needs improvement in between.",
              "The verdict has three outcomes. Passes means all three metrics are good. Fails says how many of the three miss the good threshold. Partial data means the Chrome UX Report lacked enough data for at least one metric, so the tool will not call a pass. PageSpeed Insights handles that case differently: its documentation says a page with too little INP data can pass on LCP and CLS alone, so the two can disagree on a site with few interactions.",
              "The table gives every available metric with its 75th percentile value, rating, good threshold and role, Core Web Vital or Supporting, and can be saved as CSV. When the figures come straight from the Chrome UX Report API, a note under it gives the collection period, the dates the 28 days run between.",
              "The 75th percentile means three in four visits did at least this well. A poor LCP at that point does not mean everyone waits that long; it means at least a quarter of visits did.",
            ],
          },
          {
            h: "Fixing a failing metric",
            p: [
              "Each metric has its own causes. These are the first things web.dev's optimisation guides point to for each one.",
            ],
            list: [
              "LCP: make sure the main image or heading is in the HTML the server sends rather than added later by JavaScript, never lazy-load the LCP image, consider fetchpriority=high on it, and shorten the time to first byte. Smaller images in a modern format also cut the download.",
              "INP: find the scripts that run when people tap, click or type, break long tasks into smaller ones so the browser can respond between them, and keep the DOM lean, since web.dev notes that large DOMs make each rendering update more expensive.",
              "CLS: put width and height attributes on images and videos, or reserve their space with CSS aspect-ratio, hold space for ads, embeds and banners that load late, and animate with transform instead of properties that push other elements around.",
              "TTFB, when that supporting metric is poor: cache the HTML at the server or a CDN and cut out redirects before the final page.",
            ],
          },
          {
            h: "Core Web Vitals checker vs PageSpeed checker",
            p: [
              "Use this tool to learn whether real visitors are getting a good experience, and the PageSpeed checker to find out why they are not. PageSpeed runs Lighthouse once on an emulated device and gives a lab score with a list of fixes; this checker runs no test and reports field data only. The PageSpeed Insights documentation explains that lab and field values may differ because the lab data comes from one device and a fixed set of network conditions.",
              "That difference explains most puzzling results. A page can score well in Lighthouse yet fail here, for example when visitors use slower phones than the emulated one, or when layout shifts happen after load, which web.dev says lab tools may not capture. Lighthouse also does not tap or click anything during its test, so INP only appears in field data.",
              "Each figure covers the 28 days up to its collection date, so a fix shows up gradually and its full effect takes about four weeks to appear; the Core Web Vitals history tool charts the change week by week. If this site cannot reach the Chrome UX Report API, the checker falls back to the field data PageSpeed Insights returns. That takes longer, because PageSpeed Insights runs a full test, All devices is then reported as phones, and no collection period note is shown.",
            ],
          },
        ],
        faq: [
          ["What are the Core Web Vitals thresholds?", "Good is an LCP of 2.5 seconds or less, an INP of 200 milliseconds or less and a CLS of 0.1 or less, each taken at the 75th percentile. Poor starts above 4 seconds, 500 milliseconds and 0.25 respectively."],
          ["Why is there no data for my site?", "The Chrome UX Report only includes pages and origins that are publicly discoverable and popular enough, and it only collects from Chrome users who have usage statistics reporting on and browsing history synced without a sync passphrase. Chrome on iOS does not contribute. New and low-traffic sites often have no record, and a single page has less data than its whole site."],
          ["How much do Core Web Vitals affect rankings?", "Google's page experience documentation says Core Web Vitals are used by its ranking systems, but also that there is no single page experience signal, that Google still shows the most relevant content when the experience is sub-par, and that good scores do not guarantee a top position."],
          ["What happened to First Input Delay?", "Interaction to Next Paint succeeded it. web.dev explains that FID only measured the input delay of the first interaction, while INP covers click, tap and keyboard interactions throughout the visit, up to the next frame being painted."],
          ["Should I check the whole site or one page?", "Start with Whole site. Origins are more likely to have enough data, and the result reflects all templates together. Switch to This page only for an important landing page, provided it gets enough traffic to have its own record."],
        ],
      },
    },
    {
      slug: "core-web-vitals-history", name: "Core Web Vitals History", kind: "A", button: "Show history",
      lead: "Chart how a site's real-user LCP, INP and CLS have changed week by week over the past six months.",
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
      guide: {
        about: [
          "A single Core Web Vitals reading tells you where a site stands today. The history tells you whether it is getting better or worse and when a change happened, which is how you link a regression to a release, a new script or a redesign. This tool charts the weekly 75th percentile of each metric for roughly the last six months.",
          "Every point is a rolling 28-day window, so improvements arrive as a slope, not a step. Allow about four weeks after a fix before judging its full effect.",
        ],
        faq: [
          ["How far back does the history go?", "The Chrome UX Report history covers about 25 weekly points by default, roughly six months."],
          ["Why did my metrics change with no release?", "Possible causes include a third-party script updating, a change in the mix of visitors and devices, seasonal traffic, or a change in how Chrome measures a metric."],
          ["How soon will a fix show in the data?", "It begins to show within days and is fully reflected after 28 days, when the old visits have left the window."],
        ],
      },
    },
    {
      slug: "render-blocking-resource-finder", name: "Render-Blocking Resource Finder", kind: "F", button: "Find blocking resources",
      lead: "List the CSS and JavaScript files in a page's head that delay the first paint, with the fix for each.",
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
      guide: {
        about: [
          "A browser cannot show a page until it has dealt with every stylesheet and every ordinary script in the head. Each of those files is render-blocking: the visitor looks at a blank screen while it downloads. This tool reads a page's HTML and lists the files that block, separating your own from third-party ones, with the usual fix for each.",
          "Scripts are the easy win. Adding the defer attribute lets the browser keep building the page while the script downloads, and runs it afterwards in order. CSS is harder, because the page needs its styles; the aim there is to keep the blocking part small.",
        ],
        faq: [
          ["What is the difference between async and defer?", "Both download without blocking. A defer script runs after the page is parsed, in order. An async script runs as soon as it arrives, in any order. Use defer by default and async for independent scripts such as analytics."],
          ["Is all blocking CSS bad?", "No. A page needs its styles before it can be shown properly. The problem is large or numerous stylesheets, most of which the first screen does not use."],
          ["Will deferring scripts break my site?", "It can if inline code expects a library to be loaded already. Test after the change, and defer the dependent scripts together so their order is kept."],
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
      guide: {
        about: [
          "Page weight is the total number of bytes a browser downloads to show a page. Heavier pages take longer to load and cost visitors more data, especially on phones. This tool loads the page in Lighthouse, records every request, and breaks the total down by type and by third-party source, with the largest individual files listed.",
          "On most sites images and JavaScript account for the bulk. The breakdown shows where to look first: one oversized image or one bloated script often outweighs everything else.",
        ],
        faq: [
          ["What is a good page weight?", "There is no official limit. As a working guide, under about 1.5 MB is comfortable and over 3 MB is heavy for mobile. Fewer bytes is almost always faster."],
          ["What is the difference between transfer size and resource size?", "Transfer size is what travels over the network, after compression. Resource size is the file once unpacked. This tool reports transfer size."],
          ["How do I reduce page weight?", "Compress and resize images, serve modern formats, remove unused scripts and styles, lazy-load content below the first screen, and audit third-party tags."],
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
      guide: {
        about: [
          "The HTML document is the first thing a browser and a search engine crawler download, and everything else waits on it. This tool fetches a page and reports the size of its HTML, whether the server compressed it, how many elements it contains, and how much of it is inline script and style.",
          "Most HTML documents are well under 100 KB. Very large ones are usually caused by data embedded in the page by a JavaScript framework, images encoded as base64, or enormous menus repeated on every page.",
        ],
        faq: [
          ["How large should an HTML page be?", "Under 100 KB uncompressed is typical. A few hundred kilobytes is not harmful in itself, but it suggests inline data worth trimming."],
          ["Does Google have a page size limit?", "Yes. Google's crawlers read only up to a set number of megabytes of an HTML file and ignore the rest. Normal pages never come close; check Google's crawler documentation for the current figure."],
          ["Why does compression matter?", "Text compresses very well. Brotli or gzip usually cuts HTML to a quarter of its size or less, which shortens the first download."],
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
      guide: {
        about: [
          "Images are usually the heaviest part of a page and the most common cause of a slow Largest Contentful Paint. This audit finds every image in a page's HTML, asks the server for each file's type and size, and lists them largest first. It flags files over 200 KB, larger images still in JPEG, PNG or GIF, and images without width and height attributes.",
          "Fix from the top of the list. Resizing one oversized hero image to the size it is displayed at often saves more than every other optimisation combined.",
        ],
        faq: [
          ["What image size is too big for a web page?", "As a guide, keep ordinary content images under 100 KB and large hero images under 200 KB. Size the file to the largest dimensions it is shown at."],
          ["Should I convert everything to WebP or AVIF?", "For photographs, yes: both are much smaller than JPEG at the same quality and are supported by all current browsers. Keep SVG for logos and icons."],
          ["Why do width and height attributes matter?", "They let the browser reserve the right space before the image arrives, so content below does not jump. That prevents layout shift."],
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
      guide: {
        about: [
          "Lazy loading tells the browser to skip an image or iframe until the visitor scrolls near it, which saves data and speeds up the first view. The loading=\"lazy\" attribute does this natively in every modern browser. This checker lists each image in page order with its loading and fetchpriority settings and its dimensions.",
          "The setting cuts both ways. Images below the first screen should be lazy. The main image at the top must not be, because holding it back delays Largest Contentful Paint, and that mistake is common where a plugin applies lazy loading to everything.",
        ],
        faq: [
          ["Should all images be lazy-loaded?", "No. Lazy-load images that start off-screen. Leave the logo and the first content image to load normally, and give the main one fetchpriority=\"high\"."],
          ["Is lazy loading bad for SEO?", "Not when done with the loading attribute, which Google supports. Problems come from scripts that only load images after a scroll or click, which crawlers do not perform."],
          ["Do lazy images need width and height?", "Yes. Without them the browser cannot reserve space, and the page jumps when each image arrives."],
        ],
      },
    },
    {
      slug: "third-party-script-detector", name: "Third-Party Script Detector", kind: "F", button: "Detect scripts",
      lead: "Find every external script, embed and tracker on a page and see which company each one belongs to.",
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
      guide: {
        about: [
          "Third-party scripts are code your page loads from other companies: analytics, ads, chat widgets, fonts, video players, consent banners. Each one adds network requests and work for the browser, and you do not control how fast it responds. They are a leading cause of slow, unresponsive pages. This tool lists every external file in a page's HTML and names the company behind it.",
          "Use the list as an inventory. Ask of each entry whether anyone still uses it. Tags left over from tools a team stopped using years ago are common, and removing them is the cheapest speed improvement available.",
        ],
        faq: [
          ["Do third-party scripts slow down a site?", "Yes, to varying degrees. They add downloads and JavaScript execution, which mainly affects responsiveness (INP) and can delay the first paint if they block rendering."],
          ["How do I reduce their impact?", "Remove what is unused, load the rest with async or defer, delay non-essential widgets such as chat until the visitor interacts, and self-host fonts and small libraries."],
          ["Why are some tags missing from the list?", "Tags fired from inside a tag manager are added by JavaScript after load and are not in the page's HTML. Check the tag manager container itself."],
        ],
      },
    },
    {
      slug: "font-checker", name: "Web Font Checker", kind: "F", button: "Check fonts",
      lead: "See which web fonts a page loads, their formats, whether font-display is set, and which are preloaded.",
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
      guide: {
        about: [
          "Web fonts affect speed in two ways: they are extra files to download, and until they arrive the browser must decide whether to show text in a fallback font or hide it. This checker reads the @font-face rules a page declares and reports the families, weights and formats, whether font-display is set, and whether fonts are preloaded correctly.",
          "The usual fixes are few. Serve WOFF2, load only the weights you use, set font-display so text is never invisible, and preload the one or two fonts that appear on the first screen.",
        ],
        faq: [
          ["What does font-display: swap do?", "It shows text immediately in a fallback font and swaps in the web font when it has loaded. That avoids invisible text; the trade-off is a brief change of typeface."],
          ["Should I self-host Google Fonts?", "It usually helps. Self-hosting removes the connections to Google's font servers and lets you preload the files. Browsers no longer share cached fonts between sites, so the old caching benefit is gone."],
          ["How many fonts are too many?", "Aim for two families and no more than four or five files in total. A variable font can replace several weights with one file."],
        ],
      },
    },
    {
      slug: "image-compressor", name: "Image Compressor", kind: "C", button: "Compress images",
      lead: "Reduce the file size of JPG, PNG and WebP images in your browser. Nothing is uploaded, and there is no sign-up.",
      fields: [IMG_FIELD(true), { id: "q", label: "Quality", hint: "1 to 100; 75 to 85 suits most photos", type: "number", value: "80", half: true, min: 1 }, { id: "fmt", label: "Save as", type: "select", half: true, value: "same", options: [["same", "Same format"], ["image/jpeg", "JPG"], ["image/webp", "WebP"]] }, { id: "maxw", label: "Maximum width in pixels", hint: "optional; wider images are scaled down", type: "number", value: "", half: true, min: 1 }],
      run: function (v) {
        var q = PA.clamp(num(v.q, 80), 1, 100) / 100, maxW = num(v.maxw, 0);
        return batch(v, function (f) { var src = /png/i.test(f.type) ? "image/png" : /webp/i.test(f.type) ? "image/webp" : "image/jpeg", mime = v.fmt === "same" ? src : v.fmt; return { mime: mime, q: mime === "image/png" ? undefined : q, maxW: maxW, suffix: "-min" }; });
      },
      guideUpdated: "December 2026 against the WHATWG HTML standard (canvas image encoding), the W3C PNG specification, Google's WebP documentation and browser support data for canvas WebP encoding (caniuse and MDN)",
      guide: {
        about: [
          "An image compressor makes picture files smaller so pages download faster. Choose up to 20 JPG, PNG or WebP files and this tool decodes each one, redraws it, and saves a new copy at the quality you set. For every file it reports the size before and after, the change as a percentage, and a download link whenever the new copy is smaller.",
          "All of this runs on your own device, using the image encoder built into your browser. No file is sent to a server, which makes the tool suitable for client work, product photos before a launch and anything else that is not public yet.",
          "For JPG and WebP the compression is lossy: the encoder discards detail it expects you will not notice, and the Quality number controls how much goes. The HTML standard applies a quality value only to image formats that support variable quality, so the setting has no effect when the output is PNG.",
        ],
        how: [
          "Click the Images field and select one or more files. Up to 20 are processed per run; any beyond the first 20 are skipped.",
          "Set Quality between 1 and 100. It starts at 80, and the hint beside it suggests 75 to 85 for most photos.",
          "Pick an output under Save as: Same format, JPG or WebP. Same format keeps PNG as PNG and WebP as WebP, and saves every other type as JPG.",
          "If the originals are wider than they will ever be displayed, enter a Maximum width in pixels. Wider images are scaled down with their proportions kept; narrower ones keep their size.",
          "Press Compress images, review the Results table, and use the Download link in each row. New files are named after the originals with -min added.",
        ],
        sections: [
          {
            h: "How to read the compression results",
            p: [
              "The tiles at the top count the files, total their size before and after, and give the overall saving as a percentage. Below them, the Results table has one row per file with its name, the pixel dimensions of the output, the original and new sizes, and the change.",
              "When re-encoding fails to produce a smaller file, the row reads Already smaller; keep the original instead of offering a download, and the After total counts the original size for that file. This is most likely with images that were already well optimised, and with PNG files saved as PNG again.",
              "A file the browser cannot open shows the error message in the Download column, with After left blank. Animated GIFs come out as a single still picture, because the HTML standard has a canvas draw the default image of an animation, or its first frame when there is no default.",
              "Before you replace the originals, look at the compressed files at the size they will appear on the page. Skies, skin tones, gradients and small text are where compression artefacts show first.",
            ],
          },
          {
            h: "Choosing the quality and output format",
            p: [
              "Begin at 80 for photographs and lower the number in steps of five until you can see a difference, then go back one step. Large hero and background images usually tolerate a lower setting than product close-ups that shoppers zoom into.",
              "PNG is a lossless format under the W3C PNG specification, so re-saving a PNG as PNG cannot throw detail away and seldom shrinks it much. If the PNG holds a photograph, choose JPG or WebP under Save as. Keep PNG for screenshots, logos and flat graphics with crisp edges, or choose WebP, which Google's documentation says supports transparency in its lossy form as well as its lossless one.",
              "JPG has no transparency, so when a transparent PNG is saved as JPG this tool fills the see-through areas with white. Choose WebP instead when the background has to stay transparent.",
              "The WebP choice under Save as relies on your browser's own encoder. Chrome, Edge and Firefox can write WebP files; Safari on a Mac and every browser on iPhone and iPad cannot, even though they display WebP, so pick one of the first three when you want WebP output from this page.",
            ],
          },
          {
            h: "Image compressor vs WebP converter",
            p: [
              "Both tools share the same in-browser engine but make different promises. The compressor exists to make a file smaller, so it only offers a download when the new copy beats the original, and it can keep the original format. The WebP converter exists to give you WebP, so it always hands over the WebP file, even in the rare case it is larger, and adds example HTML for serving it with a fallback.",
              "Reach for the compressor when a destination insists on JPG or PNG, such as an upload form that refuses WebP, or when you simply want a lighter version of the same file type. Reach for the converter when you control the page markup and want one modern format throughout. For exact dimensions or a crop to a new shape, run the image resizer first and compress its output.",
              "Shrinking images pays off most for large pictures near the top of a page, which can be the page's Largest Contentful Paint element. Run the PageSpeed checker afterwards to see whether image items have dropped off its list of opportunities.",
            ],
          },
        ],
        faq: [
          ["What quality setting should I use?", "Start at the default of 80 for photographs and compare by eye. Go lower for big background images where fine detail matters less, and higher for images containing text or fine patterns."],
          ["Why did my PNG not get smaller?", "PNG compression is lossless and the quality setting does not apply to it, so re-saving often changes little. Save photographic PNGs as JPG or WebP for a real saving. If the new file is not smaller, the tool tells you to keep the original."],
          ["Are my images uploaded?", "No. Your browser reads and encodes the files on your device, and each download link points to a copy held in the browser's memory."],
          ["Does compressing remove EXIF data such as location?", "The new file is built from the decoded pixels only. The tool does not copy camera details, GPS coordinates or other metadata from the original into it, so keep the original if you need that information."],
          ["How many images can I compress at once?", "Up to 20 per run. For more, select the next batch and press Compress images again. The tool sets no limit on file size, but very large images take longer because the browser has to decode every pixel."],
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
      guideUpdated: "December 2026 against Google's WebP documentation and FAQ, the WHATWG HTML standard (picture element and canvas), browser support data for canvas WebP encoding (caniuse and MDN), and web.dev guidance on layout shift",
      guide: {
        about: [
          "A WebP converter turns JPG and PNG images into WebP, the image format Google released for the web with both lossy and lossless compression. Google's WebP pages describe it as giving smaller files than comparable JPEG and PNG images. This tool converts up to 20 images per run inside your browser, uploads nothing, and offers a WebP download for each file, provided your browser is able to encode WebP.",
          "Transparency can survive. Google's documentation says lossy WebP also supports transparency, and the converter adds no background, so in a browser that encodes WebP a see-through PNG becomes a see-through WebP rather than gaining a white box behind it.",
          "Google's WebP FAQ lists support in Chrome, Edge, Firefox, Opera and Safari from version 14, so for most sites the WebP file can replace the original outright. If you still want a safety net for older browsers, the results include a picture element you can copy that serves WebP with a JPG fallback.",
          "Showing WebP and creating it are different abilities. To make WebP files here you need a browser that can encode them: Chrome, Edge and Firefox can, but Safari on a Mac and every browser on iPhone and iPad cannot. Open this page in Chrome, Edge or Firefox to convert. In a browser that cannot create WebP, the tool says so for each file instead of saving a file with the wrong format.",
        ],
        how: [
          "Select your JPG or PNG files in the Images field. WebP files and other image types your browser can open are accepted too, and the first 20 are converted.",
          "Set Quality from 1 to 100. The default is 82; lower it for large photos where a smaller file matters more than fine detail.",
          "Optionally fill in Maximum width in pixels to scale wide images down in the same step. Proportions are kept and narrower images are never enlarged.",
          "In Chrome, Edge or Firefox, press Convert to WebP and download each file from the Results table. Each new file is named after its original, with a .webp extension.",
          "Copy the example under Use it with a fallback if you want to keep the original image as a backup for browsers without WebP.",
        ],
        sections: [
          {
            h: "How to read the conversion results",
            p: [
              "The tiles show how many files were converted, their combined size before and after, and the total saving. Each row of the Results table gives the output dimensions in pixels, the size of the source and of the WebP, and the change, where a minus sign is a saving and a plus sign means the WebP came out bigger.",
              "Unlike the image compressor, this converter offers its output for download even when it is larger than the original, because the point is to change the format. A bigger file is uncommon. Google's WebP FAQ notes that raising the quality of a source that was already lossy can inflate the result, so if a JPG grows, convert it again at a lower Quality or keep the original.",
              "The Quality number trades detail for size, so inspect screenshots, charts and images with small lettering closely, since soft edges show there first. Animated GIFs are not a good fit: drawing to a canvas keeps a single frame, which the HTML standard defines as the animation's default image or its first frame, so the output is a still WebP.",
            ],
          },
          {
            h: "Putting WebP images on your site",
            p: [
              "Upload the WebP files next to or in place of the originals and update the image addresses in your pages. Confirm that your CMS or host accepts WebP uploads before deleting anything.",
              "To keep a fallback, use the picture element shown under Use it with a fallback. Under the HTML standard, the browser takes the WebP source when it supports that type and otherwise loads the JPG in the img element. Keep the alt text, width and height on the img element; web.dev's layout shift guidance recommends width and height on every image so the browser can reserve its space.",
              "Images set as CSS backgrounds are not covered by the picture element. For those, point the url() in the stylesheet at the WebP file.",
            ],
          },
          {
            h: "WebP converter vs image compressor",
            p: [
              "Choose this converter when the aim is a single modern format across the site and you control the markup. Choose the image compressor when a destination only takes JPG or PNG, or when you just want a lighter copy of the same file type; it keeps its download hidden whenever the result is not smaller.",
              "Neither tool crops or sets exact dimensions. Do that first with the image resizer, then convert, so each WebP is encoded at the size it will actually be shown.",
            ],
          },
        ],
        faq: [
          ["Is WebP better than JPG?", "For images on web pages, usually. Google's WebP page reports lossy WebP files 25 to 34% smaller than comparable JPEGs at equivalent SSIM quality, and lossless WebP files 26% smaller than PNGs. JPG is still accepted more widely outside browsers, so keep your originals."],
          ["Does WebP keep transparency?", "Yes. Google's documentation says both lossy and lossless WebP support transparency, and this converter does not paint a background, so transparent parts of a PNG stay transparent as long as your browser can encode WebP."],
          ["Do all browsers support WebP?", "Google's WebP FAQ lists Chrome, Edge, Firefox, Opera and Safari 14 or later. That list is about displaying WebP. Creating it is another matter: this converter needs Chrome, Edge or Firefox, because Safari and the browsers on iPhone and iPad cannot encode WebP. For visitors on much older browsers, use the picture element fallback shown with your results."],
          ["Is there a limit on how many images I can convert?", "Each run converts up to 20 images; for more, convert them in batches. No file size limit is set, but large photos take longer because your own browser decodes and re-encodes them."],
          ["Will converting to WebP improve my PageSpeed score?", "It can when images make up a large share of the page. web.dev's LCP guide lists modern image formats among the ways to shorten resource load time. Run the PageSpeed checker before and after to see whether image items leave its Biggest opportunities list."],
        ],
      },
    },
    {
      slug: "image-resizer", name: "Image Resizer", kind: "C", button: "Resize image",
      lead: "Resize or crop an image to exact pixel dimensions in your browser, and save it as JPG, PNG or WebP.",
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
      checkedOn: "2026-12-20",
      guideUpdated: "December 2026 against Lighthouse's properly size images audit, Google's Discover image guidance and Meta's link share image guidance",
      guideSources: [
        { name: "Chrome for Developers: Properly size images (Lighthouse)", url: "https://developer.chrome.com/docs/lighthouse/performance/uses-responsive-images" },
        { name: "Google Search Central: Get on Discover", url: "https://developers.google.com/search/docs/appearance/google-discover" },
        { name: "Meta for Developers: Images in link shares", url: "https://developers.facebook.com/docs/sharing/webmasters/images" },
      ],
      guide: {
        about: [
          "An image should be no larger than the biggest size it is shown at. This tool resizes an image to the width and height you set, crops or pads it to fit a different shape, and saves it as JPG, WebP or PNG, all in your browser, so the file is never uploaded.",
          "Leave Height empty to keep the original proportions: a 4,000 by 3,000 photo set to 1,200 wide becomes 1,200 by 900. Give both a width and a height to force a shape, then choose what happens if it differs from the original: crop to fill, fit inside with padding, or stretch.",
          "The result shows the old and new dimensions and file sizes, warns if you have enlarged the image, and offers a download named after the original with the new size added, such as photo-1200x900.jpg.",
        ],
        how: [
          "Choose an image file: JPG, PNG, WebP or SVG.",
          "Enter the Width in pixels, and a Height only if you need an exact shape.",
          "Pick what happens If the shape differs. Crop to fill suits social images and thumbnails; Fit inside keeps the whole picture and pads the rest with the Padding colour.",
          "Choose Save as: JPG for photos, WebP for smaller files, PNG for graphics with sharp edges or transparency. Leave Quality at 85 unless the file is still too big.",
          "Press Resize image, compare the sizes in the stats row, and download the result.",
        ],
        sections: [
          {
            h: "What size should a website image be?",
            p: [
              "As large as it is displayed, and no larger. Lighthouse's [properly size images](https://developer.chrome.com/docs/lighthouse/performance/uses-responsive-images) audit compares each image's rendered size, adjusted for the screen's device pixel ratio, with its actual size, and flags it when the rendered version would be at least 4 KiB smaller. A 4,000 pixel photo in an 800 pixel column fails that check by a wide margin.",
              "Device pixel ratio is why many sites store images at about twice their display width: an 800 pixel column on a screen with a ratio of 2 shows 1,600 real pixels. When one image has to serve phones and desktops, export several widths and let srcset pick; the srcset generator in this toolkit writes that markup.",
            ],
            table: {
              head: ["Use", "Size to export", "Why"],
              rows: [
                ["Facebook and other link previews", "1200 x 630", "[Meta](https://developers.facebook.com/docs/sharing/webmasters/images) recommends at least 1200 x 630 and a ratio as close to 1.91:1 as possible"],
                ["Google Discover", "At least 1200 wide", "[Google](https://developers.google.com/search/docs/appearance/google-discover) asks for large images at least 1200 px wide, with max-image-preview:large set"],
                ["Image in an 800 pixel content column", "1600 wide", "Twice the column, for screens with a device pixel ratio of 2"],
                ["Thumbnail or card image", "Twice its displayed size", "Crop to fill keeps the centre of the picture"],
              ],
            },
          },
          {
            h: "Crop to fill, fit inside or stretch?",
            p: [
              "Crop to fill scales the image until it covers the whole target, then trims the overflow equally from both sides, keeping the centre. A 4,000 by 3,000 photo cropped to 1,200 by 630 is scaled to 1,200 by 900 and loses 135 pixels from the top and the bottom, so keep the subject in the middle band of the frame.",
              "Fit inside keeps the whole picture and fills the leftover space with the padding colour. The same photo fitted inside 1,200 by 630 becomes an 840 by 630 picture with 180 pixel bands on the left and right.",
              "Stretch forces the image into the new shape and distorts it. Use it only when the target shape is almost the same as the original. JPG has no transparency, so a transparent image saved as JPG gets the padding colour behind it, white unless you change it.",
            ],
          },
          {
            h: "Enlarging, formats and quality",
            p: [
              "Making an image larger cannot add detail that was never captured, so an enlarged image looks soft; the tool warns when either new side is bigger than the original. Start from the largest original you have.",
              "JPG and WebP use the Quality setting, from 1 to 100 with 85 as the default. PNG ignores it because PNG is lossless. Each side can be up to 8,000 pixels.",
              "Resizing cuts the number of pixels, which often shrinks a file more than any compression setting can. To squeeze the resized file further, run it through the image compressor or the WebP converter in this toolkit.",
            ],
          },
        ],
        faq: [
          ["What size should website images be?", "Match the largest size they are displayed at, doubled for high density screens if sharpness matters. Lighthouse flags an image when its rendered size would be at least 4 KiB smaller than the file it downloaded."],
          ["What does crop to fill do?", "It scales the image to cover the whole target size and trims whatever overflows, keeping the centre. Nothing is stretched."],
          ["Can I make a small image larger?", "You can, but it will look blurred, because the missing detail cannot be recovered. Use a larger original."],
          ["What size is a Facebook or Open Graph image?", "Meta recommends at least 1200 by 630 pixels, as close to a 1.91:1 ratio as possible, with 600 by 315 as the minimum for larger previews and a file no bigger than 8 MB."],
          ["Is my image uploaded?", "No. The image is decoded, resized and saved by your browser, and nothing leaves your device."],
        ],
      },
    },
    {
      slug: "svg-optimizer", name: "SVG Optimizer", kind: "C",
      lead: "Shrink SVG code by removing editor data, comments and extra precision, without changing how the image looks.",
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
      guide: {
        about: [
          "SVG files exported from design tools carry a lot of baggage: editor metadata, comments, unused attributes and coordinates written to six decimal places. None of it affects the picture. This optimiser strips that out and rounds the numbers, which commonly cuts an icon or logo by a third or more.",
          "The output is plain, compact SVG that you can save as a file or paste inline into HTML. A preview is shown so you can confirm nothing changed.",
        ],
        faq: [
          ["Will optimising change how my SVG looks?", "It should not at two or three decimal places. Very small or very detailed drawings may need more precision; check the preview."],
          ["Should SVGs be inline or separate files?", "Inline small icons that appear once, so they need no extra request. Use a file for anything large or reused across pages, so it can be cached."],
          ["Why keep the title element?", "A title gives the graphic an accessible name for screen readers. Keep it for meaningful images; it can go for purely decorative ones."],
        ],
      },
    },
    {
      slug: "favicon-generator", name: "Favicon Generator", kind: "C", button: "Generate favicons",
      lead: "Create a full favicon set from one image: favicon.ico, PNG icons, the Apple touch icon and the HTML tags.",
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
            ].concat(code, [{ note: "Upload the files to the root folder of your site and add the tags to every page. Google Search accepts a square favicon of at least 8 by 8 pixels and recommends one larger than 48 by 48, which the 180 pixel Apple touch icon covers. Made in your browser; nothing is uploaded." }]);
          });
        });
      },
      checkedOn: "2026-12-20",
      guideUpdated: "December 2026 against Google Search Central's favicon guidelines and web.dev's guide to the web app manifest",
      guideSources: [
        { name: "Google Search Central: Define a favicon to show in search results", url: "https://developers.google.com/search/docs/appearance/favicon-in-search" },
        { name: "web.dev: Add a web app manifest", url: "https://web.dev/articles/add-manifest" },
      ],
      guide: {
        about: [
          "A favicon is the small icon in browser tabs, bookmarks and beside your site in Google's results. Different places want different sizes. This generator takes one image and produces the standard set: a favicon.ico holding 16, 32 and 48 pixel versions, PNG icons, a 180 pixel Apple touch icon, and 192 and 512 pixel icons for Android, together with the HTML tags and a web app manifest.",
          "Start from a simple, square image of at least 512 pixels. Fine detail disappears at 16 pixels, so a bold mark or a single letter works better than a full logo. Everything is drawn in your browser and nothing is uploaded.",
        ],
        how: [
          "Choose a square image of 512 pixels or more.",
          "Enter the Site name for the web app manifest, and a Theme colour, which also fills the background of the Apple touch icon.",
          "Tick Add padding around the image if your mark touches the edges and looks cramped.",
          "Press Generate favicons, check the previews at each size, and read the Checks.",
          "Download every file into your site's root folder, save the manifest as site.webmanifest, and paste the tags inside the head of every page.",
        ],
        sections: [
          {
            h: "What files does the favicon generator make?",
            p: ["One upload gives you six image sizes in five image files, plus the HTML tags and a web app manifest."],
            table: {
              head: ["File", "Size in pixels", "Used by"],
              rows: [
                ["favicon.ico", "16, 32 and 48 in one file", "Browsers and tools that request /favicon.ico by default"],
                ["favicon-16x16.png, favicon-32x32.png", "16 and 32", "Browser tabs and bookmarks"],
                ["apple-touch-icon.png", "180, on the theme colour", "iPhone and iPad home screens"],
                ["android-chrome-192x192.png, android-chrome-512x512.png", "192 and 512", "The web app manifest, for installed sites and Android"],
                ["site.webmanifest", "None", "Names the site and lists the two large icons"],
              ],
            },
            after: [
              "The two large icons follow web.dev's guide to the [web app manifest](https://web.dev/articles/add-manifest), which says that for Chromium you must provide at least a 192 by 192 pixel icon and a 512 by 512 pixel icon, and that Chrome scales those two to fit the device. The Apple touch icon is drawn on a solid background of your theme colour with a small margin.",
            ],
          },
          {
            h: "How do I get my favicon to show in Google Search?",
            p: [
              "Google's [favicon guidelines](https://developers.google.com/search/docs/appearance/favicon-in-search) ask for a square icon at least 8 by 8 pixels and recommend one larger than 48 by 48 so it looks good on various surfaces. It must be referenced with a link tag on the home page, Googlebot must be able to crawl the home page, and Googlebot-Image must be able to crawl the icon. Google accepts BMP, GIF, ICO, PNG, JPEG, PPM and TIFF files, and asks for a favicon URL that does not change often.",
              "Google reads the icon, shortcut icon, apple-touch-icon and apple-touch-icon-precomposed rel values, so the tags this tool writes give it a 48 pixel favicon.ico and a 180 pixel Apple touch icon, both within the guidelines. Google supports one favicon per hostname: www.example.com and shop.example.com can have different icons, but example.com/shop cannot have its own.",
              "Changes are not instant. Google says crawling can take from several days to several weeks, and that a favicon is not guaranteed to appear even when every guideline is met. You can ask for the home page to be recrawled with the URL Inspection tool in Search Console.",
            ],
          },
          {
            h: "Designing a favicon that works at 16 pixels",
            p: [
              "At 16 by 16 there are only 256 pixels to work with. Words shrink to a smudge, thin lines vanish, and a detailed logo becomes a coloured blob. Use the boldest part of your brand: a letter, a monogram or a simple shape.",
              "Check the previews the tool shows at 16, 32, 48 and 180 pixels against both a light and a dark browser tab. If the mark touches the edges, tick Add padding, which leaves a 10% margin on every side.",
              "The source image should be square. A wide logo is centred with empty space above and below, and the tool warns you; crop it square first with the image resizer in this toolkit.",
            ],
          },
        ],
        faq: [
          ["What size favicon does Google need?", "Square and at least 8 by 8 pixels, according to Google's favicon guidelines, which recommend going larger than 48 by 48. The 180 pixel Apple touch icon this tool makes meets that recommendation."],
          ["Do I still need favicon.ico?", "It is the safest fallback. Browsers and other tools request /favicon.ico by default even without a tag, so having it there avoids a missing file request."],
          ["Why is my favicon not showing in Google?", "Google has to recrawl your home page first, which can take days to weeks, and even then a favicon is not guaranteed. Check that the link tag is on the home page, that robots.txt blocks neither the page nor the icon, and that the icon URL stays the same."],
          ["What is the web app manifest for?", "It tells browsers the site's name, colours and large icons, which are used when someone installs the site or adds it to a home screen. Save it as site.webmanifest in the root folder; the tags link to it."],
          ["Can I use an SVG favicon?", "Browsers can show one, but SVG is not on Google Search's list of supported favicon formats. Keep the ICO and PNG files this tool makes even if you add an SVG icon as well."],
        ],
      },
    },
    {
      slug: "srcset-generator", name: "Srcset Generator", kind: "C",
      lead: "Generate responsive image markup with srcset and sizes, so each device downloads an image of the right width.",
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
      guide: {
        about: [
          "A phone does not need the same image file as a desktop monitor. The srcset attribute lists several widths of one image, and the sizes attribute tells the browser how wide the image will appear. With both, the browser downloads the smallest file that still looks sharp. This generator writes the markup from a file name pattern and a list of widths.",
          "It adds the details that are easy to forget: width and height to prevent layout shift, lazy loading for images further down the page, and high fetch priority instead when the image is the main one at the top.",
        ],
        faq: [
          ["What does the sizes attribute do?", "It tells the browser the displayed width of the image at different screen sizes, before the CSS has loaded. Without it the browser assumes the full screen width."],
          ["Which widths should I create?", "Three or four, spread between the smallest and largest displayed sizes, for example 480, 800, 1200 and 1600. Include a width about double the largest displayed size for high-density screens."],
          ["Do I need the picture element?", "Only to offer different formats or different crops. For one format at several widths, an img with srcset and sizes is enough."],
        ],
      },
    },
    {
      slug: "preload-tag-generator", name: "Preload and Preconnect Tag Generator", kind: "C",
      lead: "Generate preload, preconnect and dns-prefetch tags for your key files and third-party domains, with the right attributes.",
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
      guide: {
        about: [
          "Resource hints tell the browser about important files and servers before it would discover them on its own. Preload fetches a specific file early, such as the main image or a font referenced deep inside a stylesheet. Preconnect opens a connection to another domain in advance, and dns-prefetch does the cheaper first step of that. This generator writes the tags with the attributes each needs.",
          "Used sparingly they improve Largest Contentful Paint and reduce font flashes. Used freely they slow a page down, because every hint claims priority and bandwidth from something else.",
        ],
        faq: [
          ["When should I use preload?", "For a file that is needed on the first screen and discovered late: the main image when it is set in CSS, or a font loaded from a stylesheet. Files already in the HTML rarely need it."],
          ["What is the difference between preconnect and dns-prefetch?", "dns-prefetch resolves the domain name only. preconnect also completes the connection and encryption handshake, saving more time at a higher cost. Use preconnect for a few critical domains."],
          ["Why does a font preload need crossorigin?", "Fonts are always fetched in a mode that requires it. A preload without crossorigin does not match the real request, so the browser downloads the font again."],
        ],
      },
    },
    {
      slug: "html-minifier", name: "HTML Minifier", kind: "C",
      lead: "Minify HTML by removing comments and unnecessary whitespace, with optional minifying of inline CSS and JavaScript.",
      fields: [{ id: "code", label: "HTML", type: "textarea", rows: 10, value: '<!DOCTYPE html>\n<html lang="en">\n  <head>\n    <!-- page title -->\n    <title>Example</title>\n    <style>\n      body { margin: 0; color: #333; }\n    </style>\n  </head>\n  <body>\n    <h1>  Hello  </h1>\n    <p>\n      Some <b>text</b> here.\n    </p>\n  </body>\n</html>' }, { id: "comments", label: "Remove comments", type: "checkbox", value: true, half: true }, { id: "inline", label: "Minify inline CSS and JavaScript", type: "checkbox", value: true, half: true }, { id: "aggressive", label: "Remove all spaces between tags", hint: "can join inline elements together", type: "checkbox", value: false, half: true }],
      selftest: function () { var o = minHtml("<div>\n  <p> a <b>b</b> c </p>\n  <pre>  x\n  y</pre>\n</div>", {}); return o === "<div><p>a <b>b</b> c</p><pre>  x\n  y</pre></div>" ? true : "unexpected output: " + o; },
      run: function (v) {
        var src = v.code;
        if (!src.trim()) return { note: "Paste HTML to minify it." };
        var out = minHtml(src, { comments: v.comments, inline: v.inline, aggressive: v.aggressive });
        return [{ stats: [["Before", kb(src.length)], ["After", kb(out.length)], ["Saved", Math.round((1 - out.length / src.length) * 100) + "%"]] }, { title: "Minified HTML", code: out, download: "minified.html", mime: "text/html" }, { note: "Content inside pre and textarea elements is left untouched, and conditional comments are kept. If your server already compresses pages with Brotli or gzip, minifying HTML saves only a few percent more; compression matters far more." }];
      },
      guide: {
        about: [
          "Minifying HTML removes characters the browser does not need: comments, indentation and line breaks between tags. The page renders the same and the file is smaller. This tool does that safely, leaving preformatted text alone, and can also minify the CSS and JavaScript written inline in the page.",
          "Keep the benefit in proportion. With server compression switched on, as it should be, repeated whitespace compresses to almost nothing, so minification typically trims a few percent from the transferred size. It is worth automating in a build step, and not worth doing by hand for each page.",
        ],
        faq: [
          ["Does minifying HTML improve SEO?", "Only indirectly and slightly, through a marginally smaller download. Search engines read minified and formatted HTML the same way."],
          ["Can minification break a page?", "Removing every space between tags can push inline elements such as links and buttons together. The default setting keeps one space where it could matter."],
          ["Is this better than gzip?", "No. Compression gives far larger savings and should be enabled first. Minification is a small extra on top."],
        ],
      },
    },
    {
      slug: "css-minifier", name: "CSS Minifier", kind: "C",
      lead: "Minify CSS by stripping comments, whitespace and redundant characters to make stylesheets smaller.",
      fields: [{ id: "code", label: "CSS", type: "textarea", rows: 10, value: "/* Buttons */\n.btn {\n  display: inline-block;\n  padding: 0.5rem 1rem;\n  margin: 0px;\n  color: #ffffff;\n  background: url(\"img/a b.png\") no-repeat;\n}\n\n.btn:hover,\n.btn :focus {\n  opacity: 0.8;\n}\n\n@media (min-width: 640px) {\n  .btn { padding: 1rem 2rem; }\n}" }],
      selftest: function () { var o = minCssSafe("a , b > c { color : red ; margin : 0px ; }\n@media (min-width: 1px) { .x :hover { opacity: 0.5; } }"); return o === "a,b>c{color:red;margin:0}@media (min-width: 1px){.x :hover{opacity:.5}}" ? true : "unexpected output: " + o; },
      run: function (v) {
        var src = v.code;
        if (!src.trim()) return { note: "Paste CSS to minify it." };
        var out = minCssSafe(src), open = (src.match(/\{/g) || []).length, close = (src.match(/\}/g) || []).length;
        return [{ stats: [["Before", kb(src.length)], ["After", kb(out.length)], ["Saved", Math.round((1 - out.length / src.length) * 100) + "%"]] }, open !== close ? { verdict: ["warn", "Unbalanced braces", "The CSS has " + open + " opening and " + close + " closing braces. Fix the source; the minified output may be wrong."] } : null, { title: "Minified CSS", code: out, download: "styles.min.css", mime: "text/css" }, { note: "Comments are removed except those starting with /*! which usually hold licence text. Rules are not reordered or merged, so the result behaves exactly like the original." }];
      },
      guide: {
        about: [
          "CSS written for people to read is full of spaces, line breaks and comments that a browser ignores. Minifying removes them, along with small redundancies such as the unit on a zero value and the final semicolon in a block. Stylesheets block rendering, so a smaller one helps the page appear sooner.",
          "This minifier is deliberately conservative. It never reorders or merges rules, which is where aggressive tools occasionally change how a page looks, so the output is a drop-in replacement.",
        ],
        faq: [
          ["How much smaller will my CSS be?", "Typically 15 to 30 percent before compression, depending on how the source is formatted and commented."],
          ["Is minified CSS harder to debug?", "Yes, so keep the readable source and minify as a build or deploy step. Source maps let browser tools show the original."],
          ["What saves more: minifying or removing unused CSS?", "Removing unused rules, by a wide margin, on most sites. Minify as well, but look at coverage in browser developer tools first."],
        ],
      },
    },
    {
      slug: "javascript-minifier", name: "JavaScript Minifier", kind: "C", button: "Minify JavaScript",
      lead: "Minify JavaScript in your browser with Terser: removes whitespace and comments and shortens local variable names.",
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
      guide: {
        about: [
          "JavaScript is often the largest and most expensive part of a page, because the browser must download, parse and run it. Minifying shrinks the download by removing comments and whitespace, shortening local variable names and simplifying expressions. This tool runs Terser, the minifier used by most modern build tools, directly in your browser, so your code is not sent anywhere.",
          "Minification is safe for ordinary code and should be part of every deployment. It reduces file size; it does not reduce how much work the script does once it runs, so removing unused code remains the bigger win.",
        ],
        faq: [
          ["Is minified JavaScript faster?", "It downloads and parses faster because it is smaller. Execution speed is essentially unchanged."],
          ["Can minification break my code?", "Rarely. The usual causes are missing semicolons combined with unusual formatting, or code that depends on function names as text. Test the output."],
          ["Is this the same as obfuscation?", "No. Minified code is hard to read but is not designed to hide logic, and it can be reformatted. Do not rely on it to protect secrets."],
        ],
      },
    },
    {
      slug: "website-carbon-calculator", name: "Website Carbon Calculator", kind: "F", button: "Estimate emissions",
      lead: "Estimate the CO2 emitted each time a page is viewed, from the data it transfers, using the Sustainable Web Design model.",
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
      guide: {
        about: [
          "Every page view uses electricity: in the data centre that serves it, the networks that carry it and the device that displays it. The Sustainable Web Design model estimates that energy from the amount of data transferred, then converts it to carbon dioxide using the carbon intensity of the electricity grid. This calculator applies that method to a page and shows each step.",
          "The two factors, energy per gigabyte and grams of CO2 per kilowatt hour, are shown as editable fields because they are estimates that get revised and that vary by country. The honest use of the result is comparison: the same page before and after optimisation, or one template against another.",
        ],
        faq: [
          ["How accurate is a website carbon estimate?", "It is a rough model. Data transfer is a proxy for energy, and real consumption depends on hardware, networks and usage that cannot be seen from outside. Use it for relative comparisons."],
          ["How can I reduce my website's emissions?", "Transfer less data: smaller images, less JavaScript, fewer third-party scripts, good caching. The same work makes the site faster. Hosting on renewable energy lowers the data centre's share."],
          ["Does green hosting change the result?", "This calculator does not adjust for it. In the underlying model, renewable hosting reduces the data centre portion only, which is a minority of the total."],
        ],
      },
    },
  ]);
})(typeof module === "object" && module.exports ? require("../kit.js") : window.PA);
