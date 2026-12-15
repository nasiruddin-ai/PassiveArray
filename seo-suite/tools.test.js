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
