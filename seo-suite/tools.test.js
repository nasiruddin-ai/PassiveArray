const test = require("node:test");
const assert = require("node:assert/strict");
const PA = require("./kit.js");
["technical", "speed", "domain"].forEach((f) => require("./tools/" + f + ".js"));
const tool = (slug) => PA.tools.find((t) => t.slug === slug);
const guideText = (t) => JSON.stringify(t.guide);
const noop = () => {};
const verdictOf = (blocks) => blocks.filter((b) => b && b.verdict)[0].verdict;

const redirect = (chain) => tool("redirect-chain-checker").run({ url: "http://a.example/", ua: "" }, { page: () => Promise.resolve({ chain: chain, doc: null }), progress: noop });
const hop = (url, status, location) => ({ url: url, status: status, location: location, ms: 5 });

test("redirect chain ending on a 404 is Broken", async () => {
  const v = verdictOf(await redirect([hop("http://a.example/", 301, "https://a.example/"), hop("https://a.example/", 404)]));
  assert.equal(v[0], "bad");
  assert.equal(v[1], "Broken");
  assert.ok(v[2].includes("404"), v[2]);
});

test("single permanent redirect to 200 is Clean", async () => {
  const v = verdictOf(await redirect([hop("http://a.example/", 301, "https://a.example/"), hop("https://a.example/", 200)]));
  assert.equal(v[1], "Clean");
});

test("two hops to 200 is Needs attention", async () => {
  const v = verdictOf(await redirect([hop("http://a.example/", 301, "https://a.example/"), hop("https://a.example/", 301, "https://www.a.example/"), hop("https://www.a.example/", 200)]));
  assert.equal(v[1], "Needs attention");
});

const upCtx = (data) => ({ up: () => Promise.resolve(data), progress: noop });
const strings = (x, out) => { out = out || []; if (typeof x === "string") out.push(x); else if (x && typeof x === "object") Object.keys(x).forEach((k) => strings(x[k], out)); return out; };

test("pagespeed with no performance score never prints null", async () => {
  const data = { ok: true, url: "https://a.example/", strategy: "mobile", lighthouse: "12", scores: { performance: null, seo: 90 }, audits: {} };
  const out = await tool("pagespeed-checker").run({ url: "https://a.example/", strategy: "mobile" }, upCtx(data));
  const v = verdictOf(out);
  assert.equal(v[1], "No score");
  assert.equal(v[0], "warn");
  assert.ok(!strings(out).some((s) => /null/.test(s)), "a string contains null");
  assert.ok(!/(^|[^"\w])null([^"\w]|$)/.test(JSON.stringify(out.filter((b) => b && b.stats).map((b) => b.stats))), "a stat is null");
});

test("bulk pagespeed shows n/a for a missing score", async () => {
  const mk = (u, p) => ({ ok: true, url: u, scores: { performance: p, seo: 100 }, audits: {} });
  const calls = [mk("https://a.example/", null), mk("https://a.example/b", 80)];
  let i = 0;
  const out = await tool("bulk-pagespeed-checker").run({ urls: "https://a.example/\nhttps://a.example/b", strategy: "mobile" }, { up: () => Promise.resolve(calls[i++]), progress: noop });
  const rows = out.filter((b) => b && b.table)[0].table.rows;
  const badges = rows.map((r) => r[1].text);
  assert.ok(badges.includes("n/a"), JSON.stringify(badges));
  assert.ok(!strings(out).some((s) => /null/.test(s)), "a string contains null");
  const bars = out.filter((b) => b && b.bars)[0].bars;
  assert.ok(bars.some((b) => b[2] === "n/a" && b[1] === 0));
  const avg = out[0].stats.filter((s) => s[0] === "Average score")[0][1];
  assert.equal(avg, 80);
});

test("PA.blobOf rejects a wrong-type blob", async () => {
  const canvas = (b) => ({ toBlob: (cb) => cb(b) });
  await assert.rejects(PA.blobOf(canvas({ type: "image/png", size: 10 }), "image/webp", 0.8), { message: "This browser cannot create WebP files. Chrome, Edge and Firefox can." });
  await assert.rejects(PA.blobOf(canvas({ type: "image/png", size: 10 }), "image/jpeg", 0.8), { message: "This browser cannot create JPG files. Chrome, Edge and Firefox can." });
  const ok = await PA.blobOf(canvas({ type: "image/webp", size: 10 }), "image/webp", 0.8);
  assert.equal(ok.type, "image/webp");
  await assert.rejects(PA.blobOf(canvas(null), "image/webp", 0.8), { message: "The browser could not encode that image." });
});

test("webp-converter lead is honest", () => {
  const lead = tool("webp-converter").lead;
  assert.equal(lead, "Convert JPG and PNG images to WebP in your browser, up to 20 at a time, with transparency kept. Nothing is uploaded.");
  assert.ok(lead.length <= 175);
  assert.ok(guideText(tool("webp-converter")).includes("instead of saving a file with the wrong format"));
});

test("redirect guide no longer carries the caveat", () => {
  const g = guideText(tool("redirect-chain-checker"));
  assert.ok(!g.includes("Neither Clean nor Needs attention"));
  assert.ok(/4xx or 5xx/.test(g));
});

test("domain guides", () => {
  const ssl = tool("ssl-certificate-checker"), dns = tool("dns-record-lookup");
  assert.ok(!guideText(ssl).includes("server's clock"));
  assert.ok(!guideText(ssl).includes("clients differ in how they handle the gap"));
  assert.ok(!guideText(ssl).includes("before each renewal"));
  assert.ok(ssl.guideUpdated.includes("RFC 7301"));
  assert.ok(dns.guideUpdated.includes("RFC 7208"));
  PA.tools.filter((t) => t.cat === "domain" && t.guide).forEach((t) => (t.guide.sections || []).forEach((s) => assert.ok(s.p && s.p.length >= 1, t.slug + ": " + s.h)));
});

["ai", "calc", "schema"].forEach((f) => require("./tools/" + f + ".js"));
const { JSDOM } = require("jsdom");
const htmlDoc = (html) => new JSDOM(html).window.document;

test("robots: Applebot group does not decide Applebot-Extended", () => {
  const t = "User-agent: Applebot\nDisallow: /";
  assert.equal(PA.robotsAllowed(t, "/", "Applebot-Extended").allowed, true);
  assert.equal(PA.robotsAllowed(t, "/", "Applebot").allowed, false);
});

test("robots: groups naming the same bot are combined", () => {
  const t = "User-agent: GPTBot\nDisallow: /a\n\nUser-agent: GPTBot\nDisallow: /b";
  assert.equal(PA.robotsAllowed(t, "/b/x", "GPTBot").allowed, false);
  assert.equal(PA.robotsAllowed(t, "/a/x", "GPTBot").allowed, false);
  assert.equal(PA.robotsAllowed(t, "/c", "GPTBot").allowed, true);
});

test("robots: version suffix is ignored", () => {
  assert.equal(PA.robotsAllowed("User-agent: GPTBot/1.1\nDisallow: /", "/", "GPTBot").allowed, false);
});

test("robots: star groups are combined", () => {
  const t = "User-agent: *\nDisallow: /a\n\nUser-agent: *\nDisallow: /b";
  assert.equal(PA.robotsAllowed(t, "/a/x", "CCBot").allowed, false);
  assert.equal(PA.robotsAllowed(t, "/b/x", "CCBot").allowed, false);
  assert.equal(PA.robotsAllowed(t, "/c", "CCBot").allowed, true);
});

const robotsCtx = (status) => ({ page: (u) => Promise.resolve({ status: status, body: "", url: u, type: "text/plain" }), progress: noop });

test("ai crawler checker treats a 5xx robots.txt as all blocked", async () => {
  const out = await tool("ai-crawler-access-checker").run({ url: "https://a.example/" }, robotsCtx(503));
  const v = verdictOf(out);
  assert.equal(v[0], "bad");
  assert.equal(v[1], "robots.txt error");
  assert.equal(v[2], "robots.txt at https://a.example/robots.txt answered 503. RFC 9309 says a crawler that gets a server error must assume it may fetch nothing, so treat every crawler as blocked until the file returns 200 or 404.");
  const rows = out.filter((b) => b && b.table)[0].table.rows;
  assert.ok(rows.every((r) => r[3].badge === "bad" && r[4] === "robots.txt answered 503"));
  assert.equal(out[0].stats.filter((s) => s[0] === "robots.txt")[0][1], "Error 503");
});

test("ai crawler checker treats a 404 robots.txt as all allowed", async () => {
  const v = verdictOf(await tool("ai-crawler-access-checker").run({ url: "https://a.example/" }, robotsCtx(404)));
  assert.equal(v[1], "No robots.txt");
});

test("ai citation readiness fails on a 5xx robots.txt", async () => {
  const ctx = { page: (u) => /robots\.txt$/.test(u) ? Promise.resolve({ status: 500, body: "", url: u }) : Promise.resolve({ status: 200, url: u, headers: {}, doc: htmlDoc("<title>x</title><h1>x</h1>"), chain: [] }), progress: noop };
  const out = await tool("ai-citation-readiness-checker").run({ url: "https://a.example/" }, ctx);
  const access = out.filter((b) => b && b.title === "Access")[0].checks;
  assert.ok(access.some((c) => c[0] === "fail" && c[1] === "robots.txt answers 500, so crawlers must treat the whole site as blocked." && c[2] === "Make /robots.txt return 200 or 404."), JSON.stringify(access));
  assert.ok(!access.some((c) => /not blocked by robots/.test(c[1])));
});

test("llms generator skips non-200 pages and keeps hyphenated titles", async () => {
  const pages = {
    "https://a.example/missing/": { status: 404, html: "<title>Page not found</title>" },
    "https://a.example/care/": { status: 200, html: "<title>Full-grain leather care | Northfield</title>" },
  };
  const ctx = { page: (u) => Promise.resolve({ status: pages[u].status, url: u, type: "text/html", doc: htmlDoc(pages[u].html), headers: {}, chain: [] }), progress: noop };
  const out = await tool("llms-txt-generator").run({ name: "N", summary: "S", src: "https://a.example/missing/\nhttps://a.example/care/" }, ctx);
  const code = out.filter((b) => b && b.code)[0].code;
  assert.ok(code.includes("[Full-grain leather care]("), code);
  assert.ok(!code.includes("missing"), code);
  assert.equal(out[0].stats.filter((s) => s[0] === "Skipped")[0][1], 1);
  assert.ok(out.some((b) => b && b.note && b.note.includes("https://a.example/missing/") && b.note.includes("status 404")));
});

test("gsc reads decimal commas", () => {
  const out = tool("search-console-export-analyzer").run({ paste: 'Top queries,Clicks,Impressions,CTR,Position\nwallet,10,200,"5,0%","8,4"', from: 8, to: 20 });
  const strike = out.filter((b) => b && b.title && /^Striking distance/.test(b.title))[0];
  assert.deepEqual(strike.table.rows[0], ["wallet", "10", "200", "5.00%", "8.4"]);
});

test("gsc without position column gives totals only", () => {
  const out = tool("search-console-export-analyzer").run({ paste: "Top queries,Clicks,Impressions,CTR\nwallet,10,200,5%", from: 8, to: 20 });
  assert.ok(out.some((b) => b && b.note === "This file has no Position column, so striking distance and page-one click-through cannot be worked out. Export the Queries table from the Performance report with Average position switched on."));
  assert.ok(!out.some((b) => b && b.title && /^Striking distance/.test(b.title)));
  assert.ok(!out.some((b) => b && b.title && /^Low click-through/.test(b.title)));
  assert.equal(out[0].stats.filter((s) => s[0] === "Average position")[0][1], "n/a");
  const split = tool("brand-vs-non-brand-traffic-splitter").run({ paste: "Top queries,Clicks,Impressions,CTR\nwallet,10,200,5%", brand: "north" });
  assert.equal(split.filter((b) => b && b.table)[0].table.rows[0][4], "n/a");
});

test("gsc headerless paste keeps the first row", () => {
  const out = tool("search-console-export-analyzer").run({ paste: "wallet,10,200,5%,8.4\nbelt,5,100,5%,12", from: 8, to: 20 });
  assert.equal(out[0].stats.filter((s) => s[0] === "Queries")[0][1], "2");
});

const faqItem = '{"@context":"https://schema.org","@type":"FAQPage","mainEntity":[{"@type":"Question","name":"Q?","acceptedAnswer":{"@type":"Answer","text":"A."}}]}';
const howtoItem = '{"@context":"https://schema.org","@type":"HowTo","name":"H","step":[{"@type":"HowToStep","text":"Do it."}]}';

test("FAQ is not reported as an eligible rich result", async () => {
  const elig = await tool("rich-result-eligibility-checker").run({ url: "", code: '<script type="application/ld+json">' + faqItem + '</script><script type="application/ld+json">' + howtoItem + "</script>" }, { progress: noop });
  const rows = elig.filter((b) => b && b.table)[0].table.rows;
  rows.forEach((r) => { assert.equal(r[1], "None", r[0]); assert.equal(r[2].text, "No rich result", r[0]); });
  assert.equal(rows[0][3], "Google no longer shows FAQ rich results: the feature was removed from Google Search on May 7, 2026. FAQPage is still valid schema.org vocabulary.");
  const note = elig[elig.length - 1].note;
  assert.ok(!/government and health/.test(note), note);
  assert.ok(/May 7, 2026/.test(note) && /2023/.test(note), note);
  const val = await tool("schema-validator").run({ url: "", code: '<script type="application/ld+json">' + faqItem + "</script>" }, { progress: noop });
  assert.ok(!val.some((b) => b && b.title && /FAQ rich result/.test(b.title)));
  const gen = tool("faq-schema-generator").run({ qa: "Q?\nA." });
  assert.ok(gen.some((b) => b && b.note && b.note.startsWith("Google no longer shows FAQ rich results (removed May 7, 2026). The markup still describes the page's questions and answers to any system that reads schema.org.")));
  const prev = tool("rich-snippet-preview").run({ title: "t", site: "s", crumb: "", desc: "d", rating: "", count: "", price: "", stock: "", faq: "Q?" });
  const info = prev.filter((b) => b && b.checks)[0].checks.map((c) => c[1]).join(" ");
  assert.ok(!/government and health/.test(info) && /May 7, 2026/.test(info), info);
  const faqGuide = guideText(tool("rich-result-eligibility-checker"));
  assert.ok(!/government and health sites\. Other sites/.test(faqGuide) && /May 7, 2026/.test(faqGuide));
});

test("FAQ generator output cannot close its script tag", () => {
  const out = tool("faq-schema-generator").run({ qa: "Can I break it?\nTry </script><b> here." });
  const code = out.filter((b) => b && b.code)[0].code;
  assert.equal(code.split("</script>").length - 1, 1, code);
  assert.ok(code.endsWith("</script>"));
  const json = JSON.parse(code.replace(/^<script[^>]*>/, "").replace(/<\/script>$/, ""));
  assert.equal(json.mainEntity[0].acceptedAnswer.text, "Try </script><b> here.");
});

test("guides no longer describe fixed bugs", () => {
  const ai = PA.tools.filter((t) => t.cat === "ai").map(guideText).join(" ");
  ["Full-grain", "merge them into one", "short overview"].forEach((s) => assert.ok(!ai.includes(s), s));
  assert.ok(!PA.tools.filter((t) => t.cat === "calc").map(guideText).join(" ").includes("Change decimal commas to dots"));
});

const fs = require("node:fs");
const path = require("node:path");
require("./tools/content.js");
const src = (p) => fs.readFileSync(path.join(__dirname, "..", p), "utf8");

test("FAQ status is current in the content tool, the web schema generator and its guide", () => {
  const content = src("seo-suite/tools/content.js"), web = src("creator-tools/public/seo-tools.js"), guide = src("guides-web/schema-markup-generator.js");
  assert.ok(!content.includes("Google now shows FAQ rich results mainly for well-known government and health sites"));
  assert.ok(!content.includes("Rarely. Since August 2023 Google shows FAQ rich results"));
  assert.ok(!web.includes("Google shows FAQ rich results mainly for authoritative government and health sites"));
  assert.ok(!guide.includes("Since 2023, Google shows FAQ rich results mainly"));
  [content, web, guide].forEach((s) => assert.ok(!/government and health/.test(s)));
  const faqGen = tool("faq-generator");
  const ans = faqGen.guide.faq.filter((f) => f[0] === "Does FAQ schema still give rich results?")[0][1];
  assert.ok(ans.startsWith("No.") && ans.includes("May 7, 2026") && ans.includes("The markup is still valid and can help machines read the page."), ans);
  assert.ok(/May 7, 2026/.test(web) && /May 7, 2026/.test(guide));
  const g = require("../guides-web/schema-markup-generator.js");
  const why = g.faq.filter((f) => f[0] === "Why are my FAQ rich results not showing?")[0][1];
  assert.ok(!/passes the Rich Results Test/.test(why) && /May 7, 2026/.test(why), why);
});

test("Dataset is not reported as an eligible rich result", async () => {
  const ds = '{"@context":"https://schema.org","@type":"Dataset","name":"D","description":"A dataset.","creator":"C","license":"https://example.com/l"}';
  const elig = await tool("rich-result-eligibility-checker").run({ url: "", code: ds }, { progress: noop });
  const r = elig.filter((b) => b && b.table)[0].table.rows[0];
  assert.equal(r[1], "None");
  assert.equal(r[2].text, "No rich result");
  assert.equal(r[3], "Google says Dataset structured data is used by Dataset Search, not Google Search (November 2025).");
  assert.equal(elig[0].stats.filter((s) => s[0] === "Eligible")[0][1], 0);
});

test("gsc reads thousands dots in clicks and impressions", () => {
  const out = tool("search-console-export-analyzer").run({ paste: "Query;Clicks;Impressions;CTR;Position\nwallet;1.234;1.234.567;0,1%;12.345\nbelt;5;20.000;0,1%;9", from: 8, to: 20 });
  const st = (k) => out[0].stats.filter((s) => s[0] === k)[0][1];
  assert.equal(st("Clicks"), PA.fmt(1239));
  assert.equal(st("Impressions"), PA.fmt(1254567));
  const strike = out.filter((b) => b && b.title && /^Striking distance/.test(b.title))[0].table.rows;
  assert.deepEqual(strike.map((r) => r[4]), ["12.3", "9.0"]);
});

test("ctr curve builder refuses a file without a Position column", () => {
  assert.throws(() => tool("ctr-curve-builder").run({ paste: "Top queries,Clicks,Impressions,CTR\nwallet,10,200,5%", brand: "", min: 0 }), { message: "This file has no Position column, so a click-through curve cannot be built. Export the Queries table from the Performance report with Average position switched on." });
});

test("gsc column-order fallback with four columns has no position", () => {
  const out = tool("search-console-export-analyzer").run({ paste: "Suchanfragen;Klicks;Impressionen;CTR\nwallet;10;200;5%", from: 8, to: 20 });
  assert.ok(out.some((b) => b && b.note && b.note.startsWith("This file has no Position column")));
  assert.equal(out[0].stats.filter((s) => s[0] === "Average position")[0][1], "n/a");
});

test("llms generator trims only the last title segment", async () => {
  const titles = { "https://a.example/a/": "Guide - Part 2 - Northfield", "https://a.example/b/": "Full-grain leather care", "https://a.example/c/": "Oiling a wallet | Northfield", "https://a.example/d/": "Café – Shop" };
  const ctx = { page: (u) => Promise.resolve({ status: 200, url: u, type: "text/html", doc: htmlDoc("<title>" + titles[u] + "</title>"), headers: {}, chain: [] }), progress: noop };
  const out = await tool("llms-txt-generator").run({ name: "N", summary: "S", src: Object.keys(titles).join("\n") }, ctx);
  const code = out.filter((b) => b && b.code)[0].code;
  ["[Guide - Part 2](", "[Full-grain leather care](", "[Oiling a wallet](", "[Café](https://a.example/d/)"].forEach((s) => assert.ok(code.includes(s), s + "\n" + code));
  assert.ok(guideText(tool("llms-txt-generator")).includes("Guide - Part 2 - Northfield becomes Guide - Part 2"));
});

test("redirect chain ending on a 403 is a warning, not Broken", async () => {
  const v = verdictOf(await redirect([hop("https://a.example/", 403)]));
  assert.equal(v[0], "warn");
  assert.equal(v[1], "Blocked or restricted");
  assert.ok(v[2].includes("403") && v[2].includes("open the address in a browser"), v[2]);
});

test("MX lookup accepts a mail server that only has an IPv6 address", async () => {
  const ans = (name, type, data) => ({ status: 0, answers: data ? [{ name, type, data, ttl: 300 }] : [] });
  const ctx = { progress: noop, dns: (name, type) => Promise.resolve(
    type === "MX" ? ans(name, "MX", "10 mx6.example.net.") :
    type === "AAAA" ? ans(name, "AAAA", "2001:db8::25") : ans(name, "A")) };
  const out = await tool("mx-lookup").run({ domain: "example.com" }, ctx);
  const table = out.filter((b) => b && b.table)[0].table;
  assert.equal(table.rows[0][2], "2001:db8::25");
  const checks = out.filter((b) => b && b.checks)[0].checks;
  assert.equal(checks[0][0], "pass", JSON.stringify(checks[0]));
});

test("QR code generator encodes non-Latin text as UTF-8", async () => {
  require("./tools/local.js");
  const qrcode = require("qrcode-generator");
  global.qrcode = qrcode;
  try {
    const out = await tool("qr-code-generator").run({ text: "日本 café 🙂", size: "512", ec: "M", fg: "#000000", bg: "#ffffff" }, { lib: () => Promise.resolve(), progress: noop });
    const svg = out.filter((b) => b && b.code)[0].code;
    // Reference: the UTF-8 bytes fed one per character through the plain byte encoder.
    const saved = qrcode.stringToBytes;
    qrcode.stringToBytes = qrcode.stringToBytesFuncs["default"];
    const q = qrcode(0, "M");
    q.addData(String.fromCharCode.apply(null, Array.from(Buffer.from("日本 café 🙂", "utf8"))), "Byte"); q.make();
    qrcode.stringToBytes = saved;
    let path = ""; const n = q.getModuleCount();
    for (let r = 0; r < n; r++) for (let c = 0; c < n; c++) if (q.isDark(r, c)) path += "M" + (c + 4) + " " + (r + 4) + "h1v1h-1z";
    assert.ok(svg.includes('d="' + path + '"'), "pattern matches the UTF-8 bytes");
  } finally { delete global.qrcode; }
});

test("favicon guidance follows Google's current size rule, not the old multiple of 48", () => {
  const g = guideText(tool("favicon-generator"));
  assert.ok(!/multiple of 48/i.test(g));
  assert.ok(g.includes("at least 8 by 8 pixels"));
  assert.ok(!/multiple of 48/i.test(String(tool("favicon-generator").run)));
});

test("Markdown contents links follow GitHub's heading anchor rules", () => {
  require("./tools/content.js");
  const src = "## Setup\n\n## FAQ: Pricing & plans\n\n## Setup\n\n## Café menu";
  const out = tool("table-of-contents-generator").run({ src, levels: "2-3", out: "md", ordered: false }, { parse: () => null });
  const toc = out.filter((b) => b && b.code)[0].code;
  assert.ok(toc.includes("[Setup](#setup)"), toc);
  assert.ok(toc.includes("[FAQ: Pricing & plans](#faq-pricing--plans)"), toc);
  assert.ok(toc.includes("[Setup](#setup-1)"), toc);
  assert.ok(toc.includes("[Café menu](#café-menu)"), toc);
});

test("HTML contents ids stay clean slugs, numbered from 2 when repeated", () => {
  require("./tools/content.js");
  const out = tool("table-of-contents-generator").run({ src: "## Setup\n\n## Setup", levels: "2-3", out: "html", ordered: false }, { parse: () => null });
  const toc = out.filter((b) => b && b.code)[0].code;
  assert.ok(toc.includes('href="#setup"') && toc.includes('href="#setup-2"'), toc);
});

test("Subdomain finder counts each certificate once, not each precertificate and certificate pair", async () => {
  const { UP } = require("../lib/api-seo.js");
  const rows = [
    { issuer_ca_id: 1, serial_number: "aa", name_value: "www.example.com", not_before: "2026-10-01T00:00:00" },
    { issuer_ca_id: 1, serial_number: "aa", name_value: "www.example.com", not_before: "2026-10-01T00:00:00" },
    { issuer_ca_id: 2, serial_number: "bb", name_value: "shop.example.com\n*.example.com", not_before: "2026-11-02T00:00:00" },
  ];
  const real = global.fetch;
  global.fetch = async () => new Response(JSON.stringify(rows), { status: 200 });
  try {
    const d = await UP.crtsh({ domain: "example.com" });
    assert.equal(d.certificates, 2);
    assert.deepEqual(d.names.map((n) => n.name), ["example.com", "shop.example.com", "www.example.com"]);
  } finally { global.fetch = real; }
});

test("Coordinates keep six decimal places, as Google's LocalBusiness geo needs at least five", async () => {
  require("./tools/local.js");
  const ctx = { up: () => Promise.resolve({ results: [{ name: "Somewhere", lat: 51.5001, lon: -0.12, type: "house", countryCode: "GB" }] }) };
  const out = await tool("coordinates-finder").run({ q: "Somewhere" }, ctx);
  const codes = out.filter((b) => b && b.code).map((b) => b.code);
  const geo = codes.find((c) => /GeoCoordinates/.test(c));
  assert.ok(geo.includes("51.500100") && geo.includes("-0.120000"), geo);
  assert.equal(JSON.parse("{" + geo + "}").geo.latitude, 51.5001);
  assert.ok(codes.includes("51.500100, -0.120000"), codes.join(" | "));
});

test("Passive voice checker looks past not yet and knows prefixed irregular participles", () => {
  require("./tools/content.js");
  const rows = (text) => tool("passive-voice-checker").run({ text }).find((b) => b && b.table).table.rows.map((r) => r[0]);
  assert.deepEqual(rows("The results are not yet published."), ["are not yet published"]);
  assert.deepEqual(rows("The page is being rebuilt."), ["is being rebuilt"]);
  assert.deepEqual(rows("The old guide was rewritten last week."), ["was rewritten"]);
  assert.deepEqual(rows("She was tired after the launch."), []);
  assert.deepEqual(rows("The cause is unknown and she is outspoken."), []);
});

test("FAQ generator does not report an answer length for template prompts", async () => {
  require("./tools/content.js");
  const out = await tool("faq-generator").run({ topic: "solar panel installation", audience: "homeowners" }, { ai: () => Promise.resolve(null) });
  const stats = Object.fromEntries(out.find((b) => b && b.stats).stats);
  assert.equal(stats["Source"], "Template");
  assert.equal(stats["Average answer"], "Not written yet");
  assert.ok(!out.some((b) => b && b.title === "FAQPage structured data"), "no schema for placeholder answers");
});

test("RDAP tells an unregistered domain from an extension with no RDAP service", async () => {
  const { UP } = require("../lib/api-seo.js");
  const real = global.fetch;
  const reply = (status, body) => { global.fetch = async () => new Response(body, { status, headers: { "Content-Type": "application/rdap+json" } }); };
  try {
    reply(404, "");
    assert.deepEqual(await UP.rdap({ domain: "this-domain-should-not-exist-9x7q.com" }), { ok: true, domain: "this-domain-should-not-exist-9x7q.com", found: false, noService: false });
    reply(404, JSON.stringify({ errorCode: 404, title: "No RDAP service is available for this resource" }));
    const de = await UP.rdap({ domain: "nic.de" });
    assert.equal(de.found, false);
    assert.equal(de.noService, true);
    reply(503, "");
    await assert.rejects(UP.rdap({ domain: "example.com" }), /answered 503/);
  } finally { global.fetch = real; }
});

test("Domain expiry checker labels unregistered names and missing RDAP services separately", async () => {
  const replies = { "free-name.com": { ok: true, found: false, noService: false }, "nic.de": { ok: true, found: false, noService: true } };
  const ctx = { up: (a, p) => Promise.resolve(replies[p.domain]), progress: () => {} };
  const out = await tool("domain-expiry-checker").run({ domains: "free-name.com\nnic.de" }, ctx);
  const rows = Object.fromEntries(out.find((b) => b && b.table).table.rows.map((r) => [r[0], r[1].text]));
  assert.equal(rows["free-name.com"], "Not registered");
  assert.equal(rows["nic.de"], "No RDAP service");
});

test("Markdown links and images keep balanced parentheses in the address", () => {
  require("./tools/content.js");
  const html = (src) => tool("markdown-to-html-converter").run({ dir: "md", src }, {}).find((b) => b && b.code).code;
  assert.equal(html("See [Python](https://en.wikipedia.org/wiki/Python_(programming_language)) now."), '<p>See <a href="https://en.wikipedia.org/wiki/Python_(programming_language)">Python</a> now.</p>');
  assert.equal(html("![chart](https://example.com/a_(1).png)"), '<p><img src="https://example.com/a_(1).png" alt="chart"></p>');
  assert.equal(html("[a](https://example.com/x) and (aside)"), '<p><a href="https://example.com/x">a</a> and (aside)</p>');
  assert.equal(html("[click](javascript:alert(1))"), '<p><a href="#">click</a></p>');
  assert.equal(html("[n](https://example.com/a_(b_(c)))"), '<p><a href="https://example.com/a_(b_(c))">n</a></p>');
  assert.equal(html("[n](https://example.com/a_(b_(c_(d))))"), '<p><a href="https://example.com/a_(b_(c_(d)))">n</a></p>');
});

test("Percentage change shows no multiple when a value is negative", () => {
  require("./tools/calc.js");
  const stats = (v) => Object.fromEntries([].concat(tool("percentage-change-calculator").run(v)).find((b) => b && b.stats).stats.map((s) => [s[0], s[1]]));
  const neg = stats({ old: -200, now: 100, periods: 1 });
  assert.equal(neg["Change"], "+150.00%");
  assert.ok(!("Multiple" in neg), JSON.stringify(neg));
  assert.equal(stats({ old: 8200, now: 9750, periods: 12 })["Multiple"], "1.19x");
});

test("URL parser does not turn mailto and other scheme:value text into a login address", () => {
  assert.equal(PA.url("mailto:a@b.co"), null);
  assert.equal(PA.url("tel:+441234567890"), null);
  assert.equal(String(PA.url("example.com:8080/x")), "https://example.com:8080/x");
  assert.equal(String(PA.url("https://user@example.com/")), "https://user@example.com/");
  assert.equal(String(PA.url("example.com")), "https://example.com/");
});

test("Bulk URL opener resumes from the first tab the pop-up blocker stopped", () => {
  const { JSDOM } = require("jsdom");
  const w = new JSDOM('<div id="r"></div>').window, opened = [];
  let allow = 1;
  w.open = (u) => { if (opened.length >= allow) return null; opened.push(u); return {}; };
  const root = w.document.getElementById("r");
  let msg = "";
  tool("bulk-url-opener").mount(root, {}, { msg: (m) => { msg = m; } });
  const area = root.querySelector("#buo-urls"), btn = root.querySelector("button.btn");
  area.value = ["https://example.com/a", "https://example.com/b", "https://example.com/c", "https://example.com/d", "https://example.com/e"].join("\n");
  root.querySelector("#buo-size").value = "3";
  area.dispatchEvent(new w.Event("input"));
  btn.click();
  assert.deepEqual(opened, ["https://example.com/a"]);
  assert.match(root.querySelector("p.note").textContent, /^Opened 1 of 5 URLs\./);
  assert.match(msg, /blocked 2 of 3/);
  assert.equal(btn.textContent, "Open next 3");
  allow = 99;
  btn.click();
  assert.deepEqual(opened, ["https://example.com/a", "https://example.com/b", "https://example.com/c", "https://example.com/d"]);
});

// lib/api-seo.js statusOne returns content-length as the raw header string ("307200"), not a number.
const sizeCtx = (html, sizes, headers) => ({
  page: (u) => Promise.resolve({ status: 200, url: u, type: "text/html", doc: htmlDoc(html), headers: headers || {}, bytes: 0, chain: [] }),
  statuses: (urls) => Promise.resolve(urls.map((u) => ({ url: u, status: 200, finalUrl: u, type: (sizes[u] || [""])[0], length: (sizes[u] || ["", ""])[1] }))),
  progress: noop,
});

test("image audit reads file sizes sent as header strings", async () => {
  const big = "https://a.example/big.jpg", small = "https://a.example/small.webp";
  const out = await tool("page-image-audit").run({ url: "https://a.example/" }, sizeCtx(
    '<img src="' + big + '" width="10" height="10"><img src="' + small + '" width="10" height="10">',
    { [big]: ["image/jpeg", "307200"], [small]: ["image/webp", "10240"] }));
  const stats = Object.fromEntries(out.filter((b) => b && b.stats)[0].stats);
  assert.equal(stats["Over 200 KB"], 1);
  assert.equal(stats["Older formats"], 1);
  assert.notEqual(stats["Total size"], "0 B");
  const rows = out.filter((b) => b && b.table)[0].table.rows;
  assert.ok(!rows.some((r) => r[2] === "Unknown"), JSON.stringify(rows));
  assert.equal(verdictOf(out)[1], "Heavy images");
});

test("image audit still shows Unknown when no size is sent", async () => {
  const img = "https://a.example/x.png";
  const out = await tool("page-image-audit").run({ url: "https://a.example/" }, sizeCtx('<img src="' + img + '">', { [img]: ["image/png", ""] }));
  assert.equal(out.filter((b) => b && b.table)[0].table.rows[0][2], "Unknown");
});

test("carbon calculator adds asset sizes sent as header strings", async () => {
  const js = "https://a.example/app.js", css = "https://a.example/site.css";
  const out = await tool("website-carbon-calculator").run({ url: "https://a.example/", views: "1000" }, sizeCtx(
    '<link rel="stylesheet" href="' + css + '"><script src="' + js + '"></script>',
    { [js]: ["text/javascript", "102400"], [css]: ["text/css", "20480"] },
    { "content-length": "10240" }));
  const bars = out.filter((b) => b && b.bars)[0].bars;
  const note = out.filter((b) => b && b.note).map((b) => b.note).join(" ");
  assert.ok(note.includes("2 of 2"), note);
  const calc = out.filter((b) => b && b.table)[0].table.rows[0][1];
  assert.ok(calc.includes("130.0 KB"), calc); // 10 KB HTML + 100 KB script + 20 KB stylesheet = 133,120 bytes
  assert.ok(bars.length >= 3, JSON.stringify(bars));
});

test("carbon calculator estimates compressed HTML below its decoded size", async () => {
  const ctx = sizeCtx("<p>hi</p>", {}, { "content-encoding": "br" });
  ctx.page = (u) => Promise.resolve({ status: 200, url: u, type: "text/html", doc: htmlDoc("<p>hi</p>"), headers: { "content-encoding": "br" }, bytes: 400000, chain: [] });
  const out = await tool("website-carbon-calculator").run({ url: "https://a.example/", views: "1000" }, ctx);
  const calc = out.filter((b) => b && b.table)[0].table.rows[0][1];
  assert.ok(calc.includes("0.000100"), calc); // 400,000 decoded bytes / 4 = 100,000 bytes transferred
});

test("statuses asks the server to count sizes only when a tool asks for them", async () => {
  const bodies = [];
  const ctx = PA.makeCtx({ call: (a, p, body) => { bodies.push(body); return Promise.resolve({ ok: true, results: body.urls.map((u) => ({ url: u, status: 200 })) }); }, progress: noop });
  await ctx.statuses(["https://a.example/x.js"]);
  await ctx.statuses(["https://a.example/x.js"], { sizes: true });
  assert.equal(bodies[0].sizes, undefined);
  assert.equal(bodies[1].sizes, true);
});

test("carbon calculator uses the counted HTML size when the page has no content-length", async () => {
  const ctx = sizeCtx("<p>hi</p>", { "https://a.example/": ["text/html", "50000"] });
  ctx.page = (u) => Promise.resolve({ status: 200, url: u, type: "text/html", doc: htmlDoc("<p>hi</p>"), headers: { "content-encoding": "br" }, bytes: 400000, chain: [] });
  const out = await tool("website-carbon-calculator").run({ url: "https://a.example/", views: "1000" }, ctx);
  const calc = out.filter((b) => b && b.table)[0].table.rows[0][1];
  assert.ok(calc.includes("0.000050"), calc); // the counted 50,000 bytes, not 400,000 / 4
  const note = out.filter((b) => b && b.note).map((b) => b.note).join(" ");
  assert.ok(note.includes("0 of 0"), note); // the page itself is not counted as an asset
});
