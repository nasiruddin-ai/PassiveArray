// Handler for /api/seo/<action> (served through api/pro.js): the data layer of the SEO suite
// (seo-suite/). Every tool that needs a server uses one of these actions:
//
//   GET  /api/seo/page?url=&ua=&identity=1   fetch one URL: status, redirect chain, headers, body (text types, capped)
//   POST /api/seo/status  { urls: [<=10], ua, sizes } status and redirect chain for each URL, bodies not read
//                          (sizes: true counts the bytes sent when a 2xx answer has no content-length)
//   GET  /api/seo/tls?host=                  TLS certificate, protocol and ALPN (HTTP/2) for a host
//   GET  /api/seo/ip                         the caller's own IP and location (from Vercel's headers)
//   GET|POST /api/seo/up?svc=<name>&...      allowlisted free upstream APIs (see UP below)
//
// Only public http/https addresses on standard ports are fetched. Private, loopback, link-local and
// metadata addresses are refused on every redirect hop. Responses are size- and time-capped, and
// callers are rate limited per IP when the store is configured.

const dns = require("dns").promises;
const net = require("net");
const tls = require("tls");
const http = require("http");
const https = require("https");
const store = require("./store.js");

const MAX_BODY = 1500 * 1024;
const TIMEOUT = 9000;
const SIZE_CAP = 8 * 1048576;
const SITE_UA = "PassiveArraySEO/1.0 (+https://passivearray.com/seo-tools/)";
const UAS = {
  default: "Mozilla/5.0 (compatible; " + SITE_UA + ")",
  chrome: "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36",
  mobile: "Mozilla/5.0 (Linux; Android 10; K) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Mobile Safari/537.36",
  googlebot: "Mozilla/5.0 (compatible; Googlebot/2.1; +http://www.google.com/bot.html)",
  "googlebot-mobile": "Mozilla/5.0 (Linux; Android 6.0.1; Nexus 5X Build/MMB29P) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Mobile Safari/537.36 (compatible; Googlebot/2.1; +http://www.google.com/bot.html)",
  bingbot: "Mozilla/5.0 (compatible; bingbot/2.0; +http://www.bing.com/bingbot.htm)",
  gptbot: "Mozilla/5.0 AppleWebKit/537.36 (KHTML, like Gecko); compatible; GPTBot/1.2; +https://openai.com/gptbot",
  claudebot: "Mozilla/5.0 AppleWebKit/537.36 (KHTML, like Gecko); compatible; ClaudeBot/1.0; +claudebot@anthropic.com",
  perplexitybot: "Mozilla/5.0 AppleWebKit/537.36 (KHTML, like Gecko); compatible; PerplexityBot/1.0; +https://perplexity.ai/perplexitybot",
};

class Fail extends Error { constructor(message, status, code) { super(message); this.status = status || 400; this.code = code || ""; } }

function json(res, code, body, cache) {
  res.setHeader("Content-Type", "application/json; charset=utf-8");
  res.setHeader("Cache-Control", code === 200 && cache ? "public, max-age=" + cache : "no-store");
  res.status(code).send(JSON.stringify(body));
}

/* ------------------------------------------------------------------ address safety */
function privateIp(ip) {
  if (net.isIPv4(ip)) {
    const [a, b, c] = ip.split(".").map(Number);
    return a === 10 || a === 127 || a === 0 || (a === 169 && b === 254) || (a === 172 && b >= 16 && b <= 31) || (a === 192 && b === 168) || (a === 100 && b >= 64 && b <= 127) || (a === 192 && b === 0 && c === 0) || (a === 198 && (b === 18 || b === 19)) || a >= 224;
  }
  const v = ip.toLowerCase();
  const mapped = v.match(/^::ffff:(\d+\.\d+\.\d+\.\d+)$/);
  if (mapped) return privateIp(mapped[1]);
  return v === "::1" || v === "::" || /^f[cd]/.test(v) || /^fe[89ab]/.test(v) || v.startsWith("::ffff:") || v.startsWith("64:ff9b:") || v.startsWith("2001:db8:");
}

async function assertPublicHost(host) {
  host = String(host || "").toLowerCase().replace(/^\[|\]$/g, "");
  if (!host || host === "localhost" || /\.(local|internal|localhost|lan|home|corp)$/.test(host)) throw new Fail("Local addresses cannot be checked.");
  let ips;
  if (net.isIP(host)) ips = [host];
  else {
    try { ips = (await dns.lookup(host, { all: true })).map((r) => r.address); }
    catch (_) { throw new Fail("That domain does not resolve. Check the spelling."); }
  }
  if (!ips.length || ips.some(privateIp)) throw new Fail("Private or local addresses cannot be checked.");
  return ips;
}

async function assertPublicUrl(u) {
  if (!/^https?:$/.test(u.protocol)) throw new Fail("Only http and https addresses can be checked.");
  if (u.port && !["80", "443"].includes(u.port)) throw new Fail("Only standard web ports can be checked.");
  if (u.username || u.password) throw new Fail("Addresses with a username or password cannot be checked.");
  return assertPublicHost(u.hostname);
}

function parseUrl(raw) {
  raw = String(raw || "").trim();
  if (!raw) throw new Fail("Enter a web address, for example https://example.com/page.");
  if (raw.length > 2048) throw new Fail("That address is too long.");
  if (!/^https?:\/\//i.test(raw)) raw = "https://" + raw;
  try { return new URL(raw); } catch (_) { throw new Fail("That does not look like a web address."); }
}

function domainOf(raw) {
  const d = String(raw || "").trim().toLowerCase().replace(/^[a-z]+:\/\//, "").replace(/[\/?#].*$/, "").replace(/:\d+$/, "").replace(/\.$/, "");
  if (!/^(?=.{1,253}$)([a-z0-9_]([a-z0-9_-]{0,61}[a-z0-9])?\.)+[a-z0-9-]{2,63}$/.test(d)) throw new Fail("Enter a domain name, for example example.com.");
  return d;
}

/* ------------------------------------------------------------------ fetching */
async function readCapped(r, max) {
  const reader = r.body && r.body.getReader ? r.body.getReader() : null;
  if (!reader) { const t = await r.text(); return { text: t.slice(0, max), bytes: Buffer.byteLength(t), truncated: t.length > max }; }
  const chunks = []; let size = 0, truncated = false;
  while (true) {
    const { done, value } = await reader.read();
    if (done) break;
    size += value.length; chunks.push(Buffer.from(value));
    if (size >= max) { truncated = true; try { await reader.cancel(); } catch (_) {} break; }
  }
  return { text: Buffer.concat(chunks).toString("utf8"), bytes: size, truncated };
}

function headersOf(r) {
  const h = {};
  r.headers.forEach((v, k) => { h[k] = h[k] ? h[k] + ", " + v : v; });
  if (typeof r.headers.getSetCookie === "function") { const c = r.headers.getSetCookie(); if (c.length) h["set-cookie"] = c.length + " cookie" + (c.length > 1 ? "s" : "") + " set"; }
  return h;
}

// Follows redirects by hand so every hop is checked and recorded.
async function follow(start, opts) {
  const chain = [];
  let url = start;
  const ua = UAS[opts.ua] || (opts.ua && opts.ua.length > 8 ? String(opts.ua).slice(0, 300) : UAS.default);
  const t0 = Date.now();
  const deadline = t0 + (opts.budget || 20000);
  for (let hop = 0; hop <= (opts.maxHops || 8); hop++) {
    const u = new URL(url);
    await assertPublicUrl(u);
    const ctrl = new AbortController();
    const timer = setTimeout(() => ctrl.abort(), Math.max(1000, Math.min(TIMEOUT, deadline - Date.now())));
    const h0 = Date.now();
    let r;
    try {
      const headers = { "User-Agent": ua, Accept: opts.accept || "text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.5", "Accept-Language": "en" };
      if (opts.identity) headers["Accept-Encoding"] = "identity";
      r = await fetch(url, { method: opts.method || "GET", redirect: "manual", signal: ctrl.signal, headers });
    } catch (e) {
      clearTimeout(timer);
      const why = e.name === "AbortError" ? "no answer within " + Math.round(TIMEOUT / 1000) + " seconds" : (e.cause && (e.cause.code || e.cause.message)) || e.message;
      throw Object.assign(new Fail("Could not reach " + u.hostname + ": " + why + ".", 502, "unreachable"), { chain });
    }
    const loc = r.headers.get("location");
    const step = { url, status: r.status, ms: Date.now() - h0 };
    if (r.status >= 300 && r.status < 400 && loc) {
      clearTimeout(timer);
      try { if (r.body) await r.body.cancel(); } catch (_) {}
      let nextUrl;
      try { nextUrl = new URL(loc, url).toString(); } catch (_) { step.location = loc; chain.push(step); throw Object.assign(new Fail("A redirect points to an address that is not valid: " + loc, 502), { chain }); }
      step.location = nextUrl;
      chain.push(step);
      if (chain.filter((c) => c.url === nextUrl).length) throw Object.assign(new Fail("Redirect loop: " + nextUrl + " redirects back to itself.", 502, "loop"), { chain });
      url = nextUrl;
      continue;
    }
    chain.push(step);
    return { r, timer, url, chain, ms: Date.now() - t0 };
  }
  throw Object.assign(new Fail("More than " + (opts.maxHops || 8) + " redirects. The address may be stuck in a redirect loop.", 502, "too_many"), { chain });
}

async function actionPage(q) {
  const u = parseUrl(q.url);
  const { r, timer, url, chain, ms } = await follow(u.toString(), { ua: q.ua, identity: q.identity === "1", accept: q.accept ? String(q.accept).slice(0, 120) : "" });
  try {
    const headers = headersOf(r);
    const type = (headers["content-type"] || "").toLowerCase();
    const textual = !type || /text\/|html|xml|json|javascript|svg|csv/.test(type);
    let body = "", bytes = 0, truncated = false;
    if (q.nobody !== "1" && textual) ({ text: body, bytes, truncated } = await readCapped(r, MAX_BODY));
    else { try { if (r.body) await r.body.cancel(); } catch (_) {} }
    return { ok: true, requested: u.toString(), url, status: r.status, chain, ms, headers, type, body, bytes, truncated, textual };
  } finally { clearTimeout(timer); }
}

// Counts the bytes a server sends for one URL, still compressed, for answers that carry no
// content-length (Brotli and gzip responses are usually streamed without one). fetch() decodes
// bodies, so this uses http(s).request, pinned to an address that passed the public-address check.
// Resolves to null when the count fails, times out or passes SIZE_CAP.
async function transferSize(url, ua, ms) {
  const u = new URL(url);
  const ips = await assertPublicUrl(u);
  const ip = ips[0], family = net.isIP(ip);
  const lookup = (host, opts, cb) => { if (typeof opts === "function") cb = opts; if (opts && opts.all) cb(null, [{ address: ip, family }]); else cb(null, ip, family); };
  return new Promise((resolve) => {
    let size = 0, done = false, req = null;
    const finish = (v) => { if (done) return; done = true; clearTimeout(timer); try { req && req.destroy(); } catch (_) {} resolve(v); };
    const timer = setTimeout(() => finish(null), ms);
    try {
      req = (u.protocol === "https:" ? https : http).request(u, { method: "GET", lookup, headers: { "User-Agent": ua, Accept: "*/*", "Accept-Encoding": "br, gzip, deflate" } }, (res) => {
        if (res.statusCode < 200 || res.statusCode >= 300) return finish(null);
        const cl = parseInt(res.headers["content-length"], 10);
        if (cl > 0) return finish(cl);
        res.on("data", (c) => { size += c.length; if (size > SIZE_CAP) finish(null); });
        res.on("end", () => finish(size > 0 ? size : null));
        res.on("error", () => finish(null));
      });
      req.on("error", () => finish(null));
      req.end();
    } catch (_) { finish(null); }
  });
}

async function statusOne(raw, ua, sizes) {
  let u;
  try { u = parseUrl(raw); } catch (e) { return { url: String(raw).slice(0, 300), error: e.message }; }
  try {
    const { r, timer, url, chain, ms } = await follow(u.toString(), { ua, budget: 12000 });
    clearTimeout(timer);
    const headers = headersOf(r);
    try { if (r.body) await r.body.cancel(); } catch (_) {}
    const out = { url: u.toString(), status: r.status, finalUrl: url, hops: chain.length - 1, chain, ms, type: headers["content-type"] || "", robots: headers["x-robots-tag"] || "", length: headers["content-length"] || "" };
    if (sizes && !out.length && r.status >= 200 && r.status < 300) {
      const n = await transferSize(url, UAS[ua] || (ua && ua.length > 8 ? String(ua).slice(0, 300) : UAS.default), 8000).catch(() => null);
      if (n) { out.length = String(n); out.counted = true; }
    }
    return out;
  } catch (e) {
    const chain = e.chain || [];
    return { url: u.toString(), error: e.message, code: e.code || "", chain, hops: chain.length };
  }
}

async function actionStatus(q, body) {
  let urls = body && Array.isArray(body.urls) ? body.urls : String(q.urls || "").split(/\n|,(?=https?:)/);
  urls = urls.map((x) => String(x).trim()).filter(Boolean).slice(0, 10);
  if (!urls.length) throw new Fail("Add at least one URL.");
  const ua = (body && body.ua) || q.ua;
  const sizes = !!((body && body.sizes) || q.sizes === "1");
  return { ok: true, results: await Promise.all(urls.map((x) => statusOne(x, ua, sizes))) };
}

function actionTls(q) {
  const host = domainOf(q.host);
  return assertPublicHost(host).then(() => new Promise((resolve, reject) => {
    const t0 = Date.now();
    const sock = tls.connect({ host, port: 443, servername: host, ALPNProtocols: ["h2", "http/1.1"], rejectUnauthorized: false, timeout: 8000 });
    const done = (fn, v) => { try { sock.destroy(); } catch (_) {} fn(v); };
    sock.once("timeout", () => done(reject, new Fail("No TLS answer from " + host + " within 8 seconds.", 502)));
    sock.once("error", (e) => done(reject, new Fail("Could not open a secure connection to " + host + ": " + (e.code || e.message) + ".", 502)));
    sock.once("secureConnect", () => {
      const c = sock.getPeerCertificate(true);
      const chain = [];
      let cur = c, guard = 0;
      while (cur && cur.subject && guard++ < 6) {
        chain.push({ subject: cur.subject.CN || cur.subject.O || "", issuer: (cur.issuer && (cur.issuer.CN || cur.issuer.O)) || "", validTo: cur.valid_to });
        if (!cur.issuerCertificate || cur.issuerCertificate === cur) break;
        cur = cur.issuerCertificate;
      }
      const san = String(c.subjectaltname || "").split(/,\s*/).map((s) => s.replace(/^DNS:/, "")).filter(Boolean);
      done(resolve, {
        ok: true, host, ms: Date.now() - t0, authorized: sock.authorized, authError: sock.authorizationError ? String(sock.authorizationError) : "",
        protocol: sock.getProtocol(), alpn: sock.alpnProtocol || "", cipher: (sock.getCipher() || {}).name || "",
        subject: (c.subject && c.subject.CN) || "", issuer: (c.issuer && (c.issuer.O || c.issuer.CN)) || "", issuerCN: (c.issuer && c.issuer.CN) || "",
        validFrom: c.valid_from ? new Date(c.valid_from).toISOString() : "", validTo: c.valid_to ? new Date(c.valid_to).toISOString() : "",
        daysLeft: c.valid_to ? Math.floor((new Date(c.valid_to) - Date.now()) / 86400000) : null,
        san: san.slice(0, 100), sanCount: san.length, serial: c.serialNumber || "", bits: c.bits || null, chain,
      });
    });
  }));
}

function actionIp(q, body, req) {
  const h = req.headers || {};
  const ip = String(h["x-real-ip"] || String(h["x-forwarded-for"] || "").split(",")[0] || "").trim();
  const dec = (s) => { try { return decodeURIComponent(String(s || "")); } catch (_) { return String(s || ""); } };
  return { ok: true, ip, version: net.isIP(ip) || null, country: h["x-vercel-ip-country"] || "", region: h["x-vercel-ip-country-region"] || "", city: dec(h["x-vercel-ip-city"]), latitude: h["x-vercel-ip-latitude"] || "", longitude: h["x-vercel-ip-longitude"] || "", timezone: h["x-vercel-ip-timezone"] || "", userAgent: String(h["user-agent"] || "").slice(0, 300), language: String(h["accept-language"] || "").slice(0, 100) };
}

/* ------------------------------------------------------------------ upstream APIs */
async function get(url, opts) {
  opts = opts || {};
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), opts.timeout || 12000);
  try {
    const r = await fetch(url, { method: opts.method || "GET", signal: ctrl.signal, headers: Object.assign({ "User-Agent": SITE_UA, Accept: "application/json" }, opts.headers || {}), body: opts.body });
    const text = (await readCapped(r, opts.max || 6 * 1024 * 1024)).text;
    if (opts.raw) return { status: r.status, text };
    if (!r.ok && !opts.allowError) throw new Fail((opts.name || "The data source") + " answered " + r.status + ". Try again in a moment.", 502, "upstream_" + r.status);
    try { return JSON.parse(text); } catch (_) { if (opts.allowText) return text; throw new Fail((opts.name || "The data source") + " sent a reply that could not be read.", 502, "upstream_parse"); }
  } catch (e) {
    if (e instanceof Fail) throw e;
    throw new Fail((opts.name || "The data source") + (e.name === "AbortError" ? " took too long to answer." : " could not be reached."), 502, "upstream_down");
  } finally { clearTimeout(timer); }
}
const enc = encodeURIComponent;
const str = (v, max) => String(v == null ? "" : v).trim().slice(0, max || 200);
const need = (v, msg) => { if (!v) throw new Fail(msg); return v; };
const noKey = (what, envName) => ({ ok: false, code: "no_key", error: what + " needs a free API key that is not set up on this site yet (" + envName + ")." });

const SUGGEST = {
  google: (q, p) => get("https://suggestqueries.google.com/complete/search?client=firefox&q=" + enc(q) + "&hl=" + enc(p.hl || "en") + (p.gl ? "&gl=" + enc(p.gl) : ""), { name: "Google Suggest", headers: { "User-Agent": UAS.chrome } }).then((d) => d[1] || []),
  youtube: (q, p) => get("https://suggestqueries.google.com/complete/search?client=firefox&ds=yt&q=" + enc(q) + "&hl=" + enc(p.hl || "en") + (p.gl ? "&gl=" + enc(p.gl) : ""), { name: "YouTube Suggest", headers: { "User-Agent": UAS.chrome } }).then((d) => d[1] || []),
  bing: (q, p) => get("https://api.bing.com/osjson.aspx?query=" + enc(q) + (p.gl ? "&mkt=" + enc((p.hl || "en") + "-" + String(p.gl).toUpperCase()) : ""), { name: "Bing Suggest" }).then((d) => d[1] || []),
  ddg: (q) => get("https://duckduckgo.com/ac/?q=" + enc(q) + "&type=list", { name: "DuckDuckGo Suggest", headers: { "User-Agent": UAS.chrome } }).then((d) => d[1] || []),
  amazon: (q, p) => get("https://completion.amazon.com/api/2017/suggestions?limit=11&alias=aps&mid=" + enc(p.mid || "ATVPDKIKX0DER") + "&prefix=" + enc(q), { name: "Amazon Suggest", headers: { "User-Agent": UAS.chrome } }).then((d) => (d.suggestions || []).map((s) => s.value)),
  appstore: (q, p) => get("https://itunes.apple.com/search?entity=software&limit=25&country=" + enc(p.gl || "us") + "&term=" + enc(q), { name: "App Store search" }).then((d) => (d.results || []).map((a) => a.trackName)),
};

function cidrMatch(ip, cidr) {
  const [range, bitsRaw] = cidr.split("/");
  const bits = Number(bitsRaw);
  const toBig = (addr) => {
    if (net.isIPv4(addr)) return { v: 4, n: addr.split(".").reduce((a, o) => (a << 8n) + BigInt(o), 0n) };
    if (!net.isIPv6(addr)) return null;
    let [head, tail] = addr.split("::");
    const hs = head ? head.split(":") : [], ts = tail != null && tail !== "" ? tail.split(":") : [];
    const parts = addr.includes("::") ? [...hs, ...Array(8 - hs.length - ts.length).fill("0"), ...ts] : hs;
    return { v: 6, n: parts.reduce((a, o) => (a << 16n) + BigInt(parseInt(o || "0", 16)), 0n) };
  };
  const a = toBig(ip), b = toBig(range);
  if (!a || !b || a.v !== b.v) return false;
  const total = a.v === 4 ? 32n : 128n, shift = total - BigInt(bits);
  return (a.n >> shift) === (b.n >> shift);
}

const DOH = {
  cloudflare: "https://cloudflare-dns.com/dns-query",
  google: "https://dns.google/resolve",
  quad9: "https://dns.quad9.net:5053/dns-query",
  alidns: "https://dns.alidns.com/resolve",
  adguard: "https://dns.adguard-dns.com/resolve",
};
const DNS_TYPES = { 1: "A", 2: "NS", 5: "CNAME", 6: "SOA", 12: "PTR", 15: "MX", 16: "TXT", 28: "AAAA", 33: "SRV", 43: "DS", 48: "DNSKEY", 257: "CAA", 65: "HTTPS" };
async function doh(name, type, resolver) {
  const base = DOH[resolver] || DOH.cloudflare;
  const d = await get(base + "?name=" + enc(name) + "&type=" + enc(type), { name: "DNS resolver " + (DOH[resolver] ? resolver : "cloudflare"), headers: { Accept: "application/dns-json" }, timeout: 6000 });
  return { ok: true, resolver: DOH[resolver] ? resolver : "cloudflare", name, type, status: d.Status, answers: (d.Answer || []).map((a) => ({ name: String(a.name || "").replace(/\.$/, ""), type: DNS_TYPES[a.type] || String(a.type), ttl: a.TTL, data: String(a.data || "").replace(/^"|"$/g, "").replace(/" "/g, "") })), authority: (d.Authority || []).map((a) => String(a.data || "")) };
}

const DNSBL = ["bl.spamcop.net", "b.barracudacentral.org", "psbl.surriel.com", "dnsbl-1.uceprotect.net", "dnsbl.dronebl.org", "all.s5h.net", "bl.0spam.org", "spam.dnsbl.anonmails.de", "bl.mailspike.net", "z.mailspike.net", "dnsbl.spfbl.net", "rbl.interserver.net"];

const PSI_AUDITS = ["first-contentful-paint", "largest-contentful-paint", "total-blocking-time", "cumulative-layout-shift", "speed-index", "interactive", "server-response-time", "render-blocking-resources", "render-blocking-insight", "total-byte-weight", "resource-summary", "third-party-summary", "third-parties-insight", "unused-javascript", "unused-css-rules", "uses-optimized-images", "modern-image-formats", "image-delivery-insight", "uses-responsive-images", "offscreen-images", "uses-text-compression", "unminified-css", "unminified-javascript", "uses-long-cache-ttl", "cache-insight", "dom-size", "dom-size-insight", "bootup-time", "mainthread-work-breakdown", "font-display", "font-display-insight", "network-requests", "lcp-lazy-loaded", "largest-contentful-paint-element", "lcp-discovery-insight", "unsized-images", "redirects"];

// Each upstream takes (params, body) and returns a JSON-able object. Inputs are validated here; nothing
// from the caller is ever used as a host name except after domainOf()/assertPublicHost().
const UP = {
  async suggest(p, body) {
    const engine = SUGGEST[p.engine] ? p.engine : "google";
    let qs = body && Array.isArray(body.qs) ? body.qs : [p.q];
    qs = [...new Set(qs.map((x) => str(x, 120)).filter(Boolean))].slice(0, 40);
    need(qs.length, "Type a keyword first.");
    const results = [];
    for (let i = 0; i < qs.length; i += 8) {
      const part = await Promise.all(qs.slice(i, i + 8).map((q) => SUGGEST[engine](q, { hl: str(p.hl, 8), gl: str(p.gl, 4), mid: str(p.mid, 20) }).then((s) => ({ q, suggestions: s.map(String).slice(0, 25) }), () => ({ q, suggestions: [], failed: true }))));
      results.push(...part);
    }
    if (results.every((r) => r.failed)) throw new Fail("The suggestion source did not answer. Try again in a moment.", 502, "upstream_down");
    return { ok: true, engine, results };
  },

  async rdap(p) {
    const domain = domainOf(p.domain);
    const r = await get("https://rdap.org/domain/" + enc(domain), { name: "The RDAP registry", raw: true, headers: { Accept: "application/rdap+json, application/json" } });
    let d = null;
    try { d = JSON.parse(r.text); } catch (_) { d = null; }
    /* A registry answers 404 for a name that is not registered, sometimes with an empty body (Verisign for .com).
       rdap.org answers 404 itself, with this title, for an extension that has no RDAP service at all. */
    if (r.status === 404) return { ok: true, domain, found: false, noService: !!(d && /no rdap service/i.test(String(d.title || ""))) };
    if (r.status < 200 || r.status >= 300) throw new Fail("The RDAP registry answered " + r.status + ". Try again in a moment.", 502, "upstream_" + r.status);
    if (!d) throw new Fail("The RDAP registry sent a reply that could not be read.", 502, "upstream_parse");
    if (!d.ldhName && !d.events) return { ok: true, domain, found: false, noService: false };
    const ev = (name) => { const e = (d.events || []).find((x) => x.eventAction === name); return e ? e.eventDate : ""; };
    const vcard = (ent, key) => { const v = ((ent.vcardArray || [])[1] || []).find((x) => x[0] === key); return v ? [].concat(v[3]).filter(Boolean).join(" ") : ""; };
    const ents = [];
    (function walk(list) { (list || []).forEach((e) => { ents.push(e); walk(e.entities); }); })(d.entities);
    const registrar = ents.find((e) => (e.roles || []).includes("registrar"));
    const abuse = ents.find((e) => (e.roles || []).includes("abuse"));
    const registrant = ents.find((e) => (e.roles || []).includes("registrant"));
    return {
      ok: true, domain, found: true, name: String(d.ldhName || domain).toLowerCase(), status: d.status || [],
      registered: ev("registration"), expires: ev("expiration"), updated: ev("last changed"),
      registrar: registrar ? vcard(registrar, "fn") : "", registrarIanaId: registrar ? ((registrar.publicIds || [])[0] || {}).identifier || "" : "",
      abuseEmail: abuse ? vcard(abuse, "email") : "", registrant: registrant ? (vcard(registrant, "org") || vcard(registrant, "fn")) : "", registrantCountry: registrant ? String(((((registrant.vcardArray || [])[1] || []).find((x) => x[0] === "adr") || [])[1] || {}).cc || "") : "",
      nameservers: (d.nameservers || []).map((n) => String(n.ldhName || "").toLowerCase()).filter(Boolean), dnssec: !!(d.secureDNS && d.secureDNS.delegationSigned),
    };
  },

  doh(p) {
    const name = str(p.name, 253).toLowerCase().replace(/\.$/, "");
    need(/^[a-z0-9_.\-*]+$/.test(name) && name.includes("."), "Enter a domain name, for example example.com.");
    const type = str(p.type, 10).toUpperCase() || "A";
    need(/^[A-Z0-9]{1,10}$/.test(type), "Unknown record type.");
    return doh(name, type, str(p.resolver, 12));
  },

  async dnsbl(p) {
    const ip = str(p.ip, 45);
    need(net.isIPv4(ip) && !privateIp(ip), "Enter a public IPv4 address, for example 8.8.8.8.");
    const rev = ip.split(".").reverse().join(".");
    const lists = await Promise.all(DNSBL.map((zone) => dns.resolve4(rev + "." + zone).then((a) => ({ zone, listed: true, code: a[0] }), (e) => ({ zone, listed: false, error: e.code === "ENOTFOUND" || e.code === "ENODATA" ? "" : e.code || "error" }))));
    return { ok: true, ip, lists };
  },

  async ipinfo(p) {
    let ip = str(p.ip, 45), host = "";
    let ips = [];
    if (!net.isIP(ip)) { host = domainOf(p.host || p.ip); ips = await assertPublicHost(host); ip = ips.find(net.isIPv4) || ips[0]; }
    else if (privateIp(ip)) throw new Fail("That is a private address. Enter a public IP or a domain.");
    const d = await get("https://ipwho.is/" + enc(ip), { name: "The IP data source" });
    if (d.success === false) throw new Fail("No data for that address: " + (d.message || "unknown") + ".", 502);
    let ptr = [];
    try { ptr = await dns.reverse(ip); } catch (_) {}
    const c = d.connection || {};
    return { ok: true, host, ip, ips, ptr, type: d.type || "", country: d.country || "", countryCode: d.country_code || "", region: d.region || "", city: d.city || "", latitude: d.latitude, longitude: d.longitude, org: c.org || "", isp: c.isp || "", asn: c.asn || "", domain: c.domain || "", timezone: (d.timezone || {}).id || "" };
  },

  async googlebot(p) {
    const ip = str(p.ip, 45);
    need(net.isIP(ip), "Enter an IPv4 or IPv6 address.");
    const files = [["Googlebot (common crawlers)", "googlebot.json"], ["Special-case crawlers", "special-crawlers.json"], ["User-triggered fetchers", "user-triggered-fetchers.json"], ["User-triggered fetchers (Google)", "user-triggered-fetchers-google.json"]];
    const lists = await Promise.all(files.map(([label, f]) => get("https://developers.google.com/static/search/apis/ipranges/" + f, { name: "Google's IP range list" }).then((d) => ({ label, prefixes: (d.prefixes || []).map((x) => x.ipv4Prefix || x.ipv6Prefix).filter(Boolean), updated: d.creationTime || "" }), () => ({ label, prefixes: [], failed: true }))));
    if (lists.every((l) => l.failed)) throw new Fail("Google's IP range lists could not be loaded. Try again in a moment.", 502);
    let match = null;
    for (const l of lists) { const hit = l.prefixes.find((c) => cidrMatch(ip, c)); if (hit) { match = { list: l.label, prefix: hit }; break; } }
    let ptr = [];
    try { ptr = await dns.reverse(ip); } catch (_) {}
    let forward = false;
    if (ptr[0] && /\.(googlebot\.com|google\.com|googleusercontent\.com)$/i.test(ptr[0])) { try { forward = (await dns.lookup(ptr[0], { all: true })).some((a) => a.address === ip); } catch (_) {} }
    return { ok: true, ip, match, ptr, forwardConfirmed: forward, lists: lists.map((l) => ({ label: l.label, count: l.prefixes.length, updated: l.updated })) };
  },

  async wayback(p) {
    const mode = str(p.mode, 10) || "avail";
    if (mode === "avail") {
      const u = parseUrl(p.url);
      const d = await get("https://archive.org/wayback/available?url=" + enc(u.toString()) + (p.timestamp ? "&timestamp=" + enc(str(p.timestamp, 14).replace(/\D/g, "")) : ""), { name: "The Wayback Machine", timeout: 15000 });
      const c = (d.archived_snapshots || {}).closest || null;
      return { ok: true, url: u.toString(), snapshot: c ? { url: String(c.url).replace(/^http:/, "https:"), timestamp: c.timestamp, status: c.status } : null };
    }
    const domain = domainOf(p.domain || p.url);
    if (mode === "history") {
      const rows = await get("https://web.archive.org/cdx/search/cdx?url=" + enc(domain) + "&output=json&fl=timestamp,statuscode&collapse=timestamp:6&limit=3000", { name: "The Wayback Machine", timeout: 25000 });
      const data = rows.slice(1);
      const years = {};
      data.forEach((r) => { const y = r[0].slice(0, 4); years[y] = (years[y] || 0) + 1; });
      return { ok: true, domain, months: data.length, first: data[0] ? data[0][0] : "", last: data.length ? data[data.length - 1][0] : "", years, capped: data.length >= 3000 };
    }
    // mode === "urls": distinct HTML pages the archive has seen on the domain
    const limit = Math.min(1000, Math.max(10, parseInt(p.limit, 10) || 500));
    const rows = await get("https://web.archive.org/cdx/search/cdx?url=" + enc(domain) + "/*&output=json&fl=original,timestamp,statuscode&collapse=urlkey&filter=statuscode:200&filter=mimetype:text/html&limit=" + limit, { name: "The Wayback Machine", timeout: 25000 });
    return { ok: true, domain, urls: rows.slice(1).map((r) => ({ url: r[0], last: r[1] })), capped: rows.length - 1 >= limit };
  },

  async crtsh(p) {
    const domain = domainOf(p.domain);
    const rows = await get("https://crt.sh/?q=" + enc("%." + domain) + "&output=json", { name: "crt.sh (certificate logs)", timeout: 25000 });
    const names = new Map();
    (Array.isArray(rows) ? rows : []).forEach((r) => String(r.name_value || "").split("\n").forEach((n) => {
      n = n.trim().toLowerCase().replace(/^\*\./, "");
      if (!n || n.includes("@") || !(n === domain || n.endsWith("." + domain))) return;
      const last = String(r.not_before || "").slice(0, 10);
      if (!names.has(n) || names.get(n) < last) names.set(n, last);
    }));
    /* crt.sh lists a precertificate and its final certificate as two rows with the same issuer and serial number. */
    const certs = new Set((Array.isArray(rows) ? rows : []).map((r) => String(r.issuer_ca_id) + ":" + String(r.serial_number || r.id)));
    return { ok: true, domain, certificates: certs.size, names: [...names.entries()].sort((a, b) => a[0].localeCompare(b[0])).slice(0, 2000).map(([name, last]) => ({ name, lastCert: last })) };
  },

  async commoncrawl(p) {
    const u = parseUrl(p.url);
    const info = await get("https://index.commoncrawl.org/collinfo.json", { name: "Common Crawl", timeout: 15000 });
    const out = [];
    for (const c of info.slice(0, 2)) {
      const r = await get(c["cdx-api"] + "?url=" + enc(u.toString()) + "&output=json&limit=3", { name: "Common Crawl", raw: true, timeout: 20000 }).catch(() => ({ status: 0, text: "" }));
      const hits = r.status === 200 ? r.text.split("\n").filter(Boolean).map((l) => { try { return JSON.parse(l); } catch (_) { return null; } }).filter(Boolean) : [];
      out.push({ crawl: c.id, name: c.name, found: hits.length > 0, error: r.status !== 200 && r.status !== 404, captures: hits.map((h) => ({ timestamp: h.timestamp, status: h.status, mime: h.mime, languages: h.languages || "" })) });
    }
    return { ok: true, url: u.toString(), crawls: out };
  },

  async opr(p, body) {
    const key = process.env.OPEN_PAGERANK_KEY;
    if (!key) return noKey("Domain rank", "OPEN_PAGERANK_KEY");
    let domains = body && Array.isArray(body.domains) ? body.domains : String(p.domains || p.domain || "").split(/[\s,]+/);
    domains = [...new Set(domains.map((d) => { try { return domainOf(d); } catch (_) { return ""; } }).filter(Boolean))].slice(0, 100);
    need(domains.length, "Enter at least one domain.");
    const d = await get("https://openpagerank.com/api/v1.0/getPageRank?" + domains.map((x, i) => "domains%5B" + i + "%5D=" + enc(x)).join("&"), { name: "Open PageRank", headers: { "API-OPR": key } });
    return { ok: true, results: (d.response || []).map((r) => ({ domain: r.domain, found: r.status_code === 200, score: r.page_rank_decimal === "" ? null : Number(r.page_rank_decimal), integer: r.page_rank_integer === "" ? null : Number(r.page_rank_integer), rank: r.rank ? Number(r.rank) : null })) };
  },

  async tranco(p) {
    const domain = domainOf(p.domain);
    const d = await get("https://tranco-list.eu/api/ranks/domain/" + enc(domain), { name: "The Tranco list" });
    return { ok: true, domain, ranks: (d.ranks || []).map((r) => ({ date: r.date, rank: r.rank })) };
  },

  async psi(p) {
    const u = parseUrl(p.url);
    await assertPublicUrl(u);
    const strategy = p.strategy === "desktop" ? "desktop" : "mobile";
    const key = process.env.PAGESPEED_API_KEY || process.env.GOOGLE_API_KEY || "";
    const cats = ["performance", "seo", "accessibility", "best-practices"].map((c) => "&category=" + c).join("");
    const d = await get("https://www.googleapis.com/pagespeedonline/v5/runPagespeed?url=" + enc(u.toString()) + "&strategy=" + strategy + cats + (key ? "&key=" + enc(key) : ""), { name: "PageSpeed Insights", timeout: 55000, allowError: true, max: 12 * 1024 * 1024 });
    if (d.error) throw new Fail("PageSpeed Insights could not test that page: " + String(d.error.message || "unknown error").slice(0, 200), d.error.code === 429 ? 429 : 502, d.error.code === 429 ? "quota" : "psi_error");
    const lh = d.lighthouseResult || {};
    const audits = {};
    PSI_AUDITS.forEach((id) => {
      const a = (lh.audits || {})[id];
      if (!a) return;
      const det = a.details || {};
      let items = Array.isArray(det.items) ? det.items : [];
      if (id === "network-requests") items = items.map((i) => ({ url: i.url, resourceType: i.resourceType, transferSize: i.transferSize, resourceSize: i.resourceSize, mimeType: i.mimeType, statusCode: i.statusCode, priority: i.priority, entity: i.entity })).slice(0, 300);
      else items = items.slice(0, 40).map((i) => { const o = {}; Object.keys(i).forEach((k) => { const v = i[k]; if (v == null || typeof v === "number" || typeof v === "string" || typeof v === "boolean") o[k] = v; else if (v && typeof v === "object" && (v.url || v.text || v.snippet || v.selector)) o[k] = v.url || v.text || v.snippet || v.selector; }); return o; });
      audits[id] = { title: a.title, score: a.score, displayValue: a.displayValue || "", numericValue: a.numericValue, unit: a.numericUnit || "", savingsMs: det.overallSavingsMs, savingsBytes: det.overallSavingsBytes, items };
    });
    const field = (le) => { if (!le || !le.metrics) return null; const o = { overall: le.overall_category || "" }; Object.keys(le.metrics).forEach((k) => { o[k] = { p75: le.metrics[k].percentile, category: le.metrics[k].category }; }); return o; };
    const scores = {};
    Object.keys(lh.categories || {}).forEach((k) => { scores[k] = lh.categories[k].score == null ? null : Math.round(lh.categories[k].score * 100); });
    return { ok: true, url: lh.finalDisplayedUrl || lh.finalUrl || u.toString(), strategy, scores, audits, field: field(d.loadingExperience), originField: field(d.originLoadingExperience), fetched: lh.fetchTime || "", lighthouse: lh.lighthouseVersion || "" };
  },

  async crux(p) {
    const key = process.env.CRUX_API_KEY || process.env.PAGESPEED_API_KEY || process.env.GOOGLE_API_KEY || "";
    if (!key) return noKey("Chrome UX Report data", "CRUX_API_KEY");
    const u = parseUrl(p.url);
    const q = {};
    if (p.scope === "url") q.url = u.toString(); else q.origin = u.origin;
    if (["PHONE", "DESKTOP", "TABLET"].includes(String(p.form || "").toUpperCase())) q.formFactor = String(p.form).toUpperCase();
    const history = p.history === "1";
    const d = await get("https://chromeuxreport.googleapis.com/v1/records:" + (history ? "queryHistoryRecord" : "queryRecord") + "?key=" + enc(key), { name: "The Chrome UX Report", method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(q), allowError: true });
    if (d.error) { if (d.error.code === 404) return { ok: true, found: false, query: q }; throw new Fail("The Chrome UX Report answered: " + String(d.error.message || "error").slice(0, 200), 502, "crux_error"); }
    return { ok: true, found: true, query: q, history, record: d.record };
  },

  async wikipedia(p) {
    const lang = /^[a-z]{2,3}(-[a-z]+)?$/.test(str(p.lang, 12)) ? str(p.lang, 12) : "en";
    const q = need(str(p.q, 150), "Type a topic first.");
    const base = "https://" + lang + ".wikipedia.org/w/api.php?format=json&formatversion=2&origin=*";
    const mode = str(p.mode, 10) || "search";
    if (mode === "search") {
      const d = await get(base + "&action=query&list=search&srlimit=20&srprop=snippet|wordcount&srsearch=" + enc(q), { name: "Wikipedia" });
      return { ok: true, lang, results: ((d.query || {}).search || []).map((r) => ({ title: r.title, words: r.wordcount, snippet: String(r.snippet || "").replace(/<[^>]+>/g, "").replace(/&quot;/g, '"').replace(/&amp;/g, "&") })) };
    }
    // mode === "topic": the page's sections, outgoing links, categories and a short extract
    const d = await get(base + "&action=parse&redirects=1&prop=sections|links|categories&page=" + enc(q), { name: "Wikipedia", allowError: true });
    if (d.error) return { ok: true, lang, found: false };
    const pg = d.parse || {};
    const ex = await get(base + "&action=query&prop=extracts&exintro=1&explaintext=1&redirects=1&titles=" + enc(pg.title || q), { name: "Wikipedia" }).catch(() => null);
    return {
      ok: true, lang, found: true, title: pg.title, url: "https://" + lang + ".wikipedia.org/wiki/" + enc(String(pg.title || q).replace(/ /g, "_")),
      extract: ex ? String((((ex.query || {}).pages || [])[0] || {}).extract || "").slice(0, 1200) : "",
      sections: (pg.sections || []).map((s) => ({ level: Number(s.toclevel), title: String(s.line || "").replace(/<[^>]+>/g, "") })).slice(0, 80),
      links: (pg.links || []).filter((l) => l.ns === 0 && l.exists !== false).map((l) => l.title).slice(0, 300),
      categories: (pg.categories || []).filter((c) => !c.hidden).map((c) => String(c.category || "").replace(/_/g, " ")).slice(0, 40),
    };
  },

  async pageviews(p) {
    const lang = /^[a-z]{2,3}(-[a-z]+)?$/.test(str(p.lang, 12)) ? str(p.lang, 12) : "en";
    const article = need(str(p.article, 200), "Type a Wikipedia article title.").replace(/ /g, "_");
    const months = Math.min(60, Math.max(3, parseInt(p.months, 10) || 24));
    const end = new Date(); end.setUTCDate(1);
    const start = new Date(end); start.setUTCMonth(start.getUTCMonth() - months);
    const ymd = (d) => d.toISOString().slice(0, 10).replace(/-/g, "");
    const d = await get("https://wikimedia.org/api/rest_v1/metrics/pageviews/per-article/" + lang + ".wikipedia/all-access/user/" + enc(article) + "/monthly/" + ymd(start) + "/" + ymd(end), { name: "Wikimedia pageviews", allowError: true });
    if (!d.items) return { ok: true, found: false, article, lang };
    return { ok: true, found: true, article, lang, months: d.items.map((i) => ({ month: i.timestamp.slice(0, 4) + "-" + i.timestamp.slice(4, 6), views: i.views })) };
  },

  async wikidata(p) {
    const q = need(str(p.q, 150), "Type a name first.");
    const lang = /^[a-z]{2,3}$/.test(str(p.lang, 3)) ? str(p.lang, 3) : "en";
    const s = await get("https://www.wikidata.org/w/api.php?action=wbsearchentities&format=json&origin=*&limit=8&language=" + lang + "&uselang=" + lang + "&search=" + enc(q), { name: "Wikidata" });
    const hits = s.search || [];
    if (!hits.length) return { ok: true, results: [] };
    const e = await get("https://www.wikidata.org/w/api.php?action=wbgetentities&format=json&origin=*&props=sitelinks/urls|claims&sitefilter=" + lang + "wiki|enwiki&ids=" + hits.map((h) => h.id).join("|"), { name: "Wikidata" }).catch(() => ({ entities: {} }));
    const claim = (ent, prop) => (((ent.claims || {})[prop] || []).map((c) => ((c.mainsnak || {}).datavalue || {}).value).filter((v) => typeof v === "string"));
    return {
      ok: true, results: hits.map((h) => {
        const ent = (e.entities || {})[h.id] || {};
        const sl = ent.sitelinks || {};
        const wiki = (sl[lang + "wiki"] || sl.enwiki || {}).url || "";
        const first = (prop, tpl) => { const v = claim(ent, prop)[0]; return v ? tpl.replace("$1", v) : ""; };
        return { id: h.id, label: h.label || "", description: h.description || "", url: "https://www.wikidata.org/wiki/" + h.id, wikipedia: wiki, website: claim(ent, "P856")[0] || "", sameAs: [wiki, first("P2002", "https://x.com/$1"), first("P2013", "https://www.facebook.com/$1"), first("P2003", "https://www.instagram.com/$1"), first("P4264", "https://www.linkedin.com/company/$1"), first("P2397", "https://www.youtube.com/channel/$1"), first("P2671", "https://www.google.com/search?kgmid=$1")].filter(Boolean) };
      }),
    };
  },

  async nominatim(p) {
    const q = need(str(p.q, 250), "Type an address first.");
    const d = await get("https://nominatim.openstreetmap.org/search?format=jsonv2&addressdetails=1&limit=5&q=" + enc(q), { name: "OpenStreetMap", headers: { "User-Agent": SITE_UA, "Accept-Language": "en" } });
    return { ok: true, results: (Array.isArray(d) ? d : []).map((r) => ({ name: r.display_name, lat: Number(r.lat), lon: Number(r.lon), type: r.type || "", country: (r.address || {}).country || "", countryCode: String((r.address || {}).country_code || "").toUpperCase(), region: (r.address || {}).state || "", city: (r.address || {}).city || (r.address || {}).town || (r.address || {}).village || "", postcode: (r.address || {}).postcode || "" })) };
  },

  async grammar(p, body) {
    const text = need(str((body && body.text) || p.text, 12000), "Paste some text first.");
    const language = /^[a-z]{2}(-[A-Z]{2})?$|^auto$/.test(str((body && body.language) || p.language, 6)) ? str((body && body.language) || p.language, 6) : "en-US";
    const d = await get("https://api.languagetool.org/v2/check", { name: "LanguageTool", method: "POST", headers: { "Content-Type": "application/x-www-form-urlencoded" }, body: "language=" + enc(language) + "&text=" + enc(text), timeout: 20000 });
    return { ok: true, language: (d.language || {}).name || language, matches: (d.matches || []).slice(0, 300).map((m) => ({ message: m.message, short: m.shortMessage || "", offset: m.offset, length: m.length, replacements: (m.replacements || []).slice(0, 4).map((r) => r.value), category: ((m.rule || {}).category || {}).name || "", type: (m.rule || {}).issueType || "", context: (m.context || {}).text || "", contextOffset: (m.context || {}).offset || 0 })) };
  },

  async indexnow(p, body) {
    body = body || {};
    const host = domainOf(body.host);
    const key = str(body.key, 128);
    need(/^[a-zA-Z0-9-]{8,128}$/.test(key), "The IndexNow key must be 8 to 128 letters, digits or dashes.");
    const urls = (Array.isArray(body.urls) ? body.urls : []).map((x) => str(x, 2048)).filter((x) => { try { return new URL(x).hostname.toLowerCase().replace(/^www\./, "") === host.replace(/^www\./, ""); } catch (_) { return false; } }).slice(0, 500);
    need(urls.length, "Add at least one URL on " + host + ".");
    await assertPublicHost(host);
    const keyLocation = "https://" + host + "/" + key + ".txt";
    // The key file must already be live on the site, which is what proves the caller controls it.
    const kf = await get(keyLocation, { name: "Your key file", raw: true, timeout: 8000 }).catch(() => ({ status: 0, text: "" }));
    if (kf.status !== 200 || kf.text.trim() !== key) return { ok: true, submitted: false, keyLocation, keyStatus: kf.status, reason: "The key file was not found at " + keyLocation + " or its content does not match the key. Upload it first." };
    const r = await get("https://api.indexnow.org/indexnow", { name: "IndexNow", method: "POST", raw: true, headers: { "Content-Type": "application/json; charset=utf-8" }, body: JSON.stringify({ host, key, keyLocation, urlList: urls }) });
    return { ok: true, submitted: r.status === 200 || r.status === 202, status: r.status, count: urls.length, keyLocation };
  },

  async places(p) {
    const key = process.env.GOOGLE_PLACES_KEY;
    if (!key) return noKey("Business search", "GOOGLE_PLACES_KEY");
    const q = need(str(p.q, 200), "Type a business name and city.");
    const d = await get("https://places.googleapis.com/v1/places:searchText", { name: "Google Places", method: "POST", headers: { "Content-Type": "application/json", "X-Goog-Api-Key": key, "X-Goog-FieldMask": "places.id,places.displayName,places.formattedAddress,places.rating,places.userRatingCount,places.googleMapsUri" }, body: JSON.stringify({ textQuery: q, maxResultCount: 5 }), allowError: true });
    if (d.error) throw new Fail("Google Places answered: " + String(d.error.message || "error").slice(0, 160), 502);
    return { ok: true, results: (d.places || []).map((x) => ({ placeId: x.id, name: (x.displayName || {}).text || "", address: x.formattedAddress || "", rating: x.rating || null, reviews: x.userRatingCount || 0, maps: x.googleMapsUri || "" })) };
  },
};

const HEAVY = { psi: 1, crux: 1, crtsh: 1, commoncrawl: 1, grammar: 1, indexnow: 1, places: 1 };
const CACHE = { rdap: 3600, tranco: 3600, wikipedia: 3600, pageviews: 3600, wikidata: 3600, nominatim: 3600, crtsh: 1800, wayback: 900, commoncrawl: 3600, psi: 300, crux: 3600, doh: 60, suggest: 900, googlebot: 600, ipinfo: 3600, opr: 3600 };

// Paid features. A feature is on when its key is set and it is not listed in PREMIUM_LOCKED
// (comma separated, e.g. "places,ai"), which keeps it in the "Premium, coming soon" state.
const lockedList = () => String(process.env.PREMIUM_LOCKED || "").toLowerCase().split(/[\s,]+/).filter(Boolean);
function premiumFeatures() {
  const locked = lockedList();
  return { places: !!process.env.GOOGLE_PLACES_KEY && !locked.includes("places"), ai: !!process.env.ANTHROPIC_API_KEY && !locked.includes("ai") };
}

async function handle(req, res) {
  const q = req.query || {};
  const action = String(q.action || "").toLowerCase();
  const body = req.body && typeof req.body === "object" ? req.body : null;
  if (req.method === "POST" && req.body === "\u0000invalid") return json(res, 400, { ok: false, error: "Body must be JSON." });
  const svc = action === "up" ? String(q.svc || "").toLowerCase() : "";
  if (action === "features") return json(res, 200, { ok: true, features: premiumFeatures() }, 60);
  if (!["page", "status", "tls", "ip", "up"].includes(action) || (action === "up" && !Object.prototype.hasOwnProperty.call(UP, svc))) return json(res, 404, { ok: false, error: "Unknown action." });

  const ip = String(((req.headers || {})["x-forwarded-for"] || "").split(",")[0] || "anon").trim();
  const heavy = HEAVY[svc];
  const { limited } = await store.hitLimit("seo:" + (heavy ? "heavy" : "std") + ":ip:" + ip, heavy ? 40 : 600, 3600);
  if (limited) return json(res, 429, { ok: false, code: "rate_limited", error: "Too many requests in an hour from your connection. Try again later." });

  try {
    let out, cache = 0;
    if (action === "page") { out = await actionPage(q); cache = 60; }
    else if (action === "status") out = await actionStatus(q, body);
    else if (action === "tls") { out = await actionTls(q); cache = 300; }
    else if (action === "ip") out = actionIp(q, body, req);
    else if (svc === "places" && !premiumFeatures().places) out = { ok: false, code: "premium", error: "Business search is a premium feature, coming soon." };
    else { out = await UP[svc](q, body); cache = req.method === "GET" ? CACHE[svc] || 0 : 0; }
    return json(res, 200, out, out && out.ok === false ? 0 : cache);
  } catch (e) {
    if (!(e instanceof Fail)) console.error("api-seo " + action + (svc ? ":" + svc : "") + " failed: " + (e && e.stack || e));
    return json(res, e instanceof Fail ? e.status : 500, { ok: false, code: e.code || "", error: e instanceof Fail ? e.message : "Something went wrong on our side. Try again.", chain: e.chain || undefined });
  }
}

module.exports = handle;
module.exports.UP = UP;
module.exports.privateIp = privateIp;
