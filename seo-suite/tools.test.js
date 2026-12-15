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
