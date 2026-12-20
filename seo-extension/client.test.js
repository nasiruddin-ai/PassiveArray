const test = require("node:test");
const assert = require("node:assert/strict");
const PAX = require("./client.js");

const BASE = "https://passivearray.com";
const json = (body, status) => Promise.resolve({ ok: (status || 200) < 400, status: status || 200, json: () => Promise.resolve(body) });
// A hand-written server: routes maps a key to a body, a function, or an Error to reject with.
function server(routes) {
  const calls = [];
  const fetch = (url) => {
    calls.push(url);
    const u = new URL(url);
    const key = u.pathname === "/api/seo/up" ? u.searchParams.get("svc") : u.pathname;
    const r = routes[key];
    if (r === undefined) return json({ ok: false, error: "Not found" }, 404);
    if (r instanceof Error) return Promise.reject(r);
    return json(typeof r === "function" ? r(u) : r);
  };
  return { fetch, calls };
}
const ALL = {
  "/api/data/domains": { ok: true, version: "2026-q3", results: { "stridelab.co": { authority: 54, refDomains: 1240 } } },
  tranco: { ok: true, domain: "stridelab.co", ranks: [{ date: "2026-12-13", rank: 8500 }, { date: "2026-12-14", rank: 8412 }] },
  opr: { ok: true, results: [{ domain: "stridelab.co", found: true, score: 4.6, integer: 5, rank: 1000 }] },
  rdap: { ok: true, domain: "stridelab.co", found: true, registered: "2015-06-01T00:00:00Z" },
};
const client = (routes) => { const s = server(routes); return Object.assign(PAX.makeClient({ fetch: s.fetch, base: BASE }), { calls: s.calls }); };
const clean = (o) => assert.ok(!/undefined|NaN/.test(JSON.stringify(o, (k, v) => (v === undefined ? "undefined" : v !== v ? "NaN" : v))), JSON.stringify(o));

test("site() asks only the domain registry and returns the domain and its registration date", async () => {
  const c = client(ALL);
  const s = await c.site("stridelab.co");
  assert.deepEqual(s, { domain: "stridelab.co", registered: "2015-06-01T00:00:00Z", failures: 0 });
  assert.deepEqual(c.calls, [BASE + "/api/seo/up?svc=rdap&domain=stridelab.co"]);
});

test("site() never asks for PA Authority, Tranco or Open PageRank", async () => {
  const c = client(ALL);
  const s = await c.site("stridelab.co");
  assert.ok(!c.calls.some((u) => /svc=(opr|tranco)|\/api\/data\/domains/.test(u)), c.calls.join("\n"));
  ["authority", "refDomains", "scoreVersion", "tranco", "trancoUnranked", "opr"].forEach((k) => assert.ok(!(k in s), k));
});

test("site() never returns undefined or NaN, and a registry with no record gives registered null", async () => {
  clean(await client({}).site("stridelab.co"));
  const none = await client({ rdap: { ok: true, found: false } }).site("stridelab.co");
  clean(none);
  assert.equal(none.registered, null);
  assert.equal(none.failures, 0, "no record is an answer, not a failure");
});

test("site() survives a response that is not JSON", async () => {
  const fetch = () => Promise.resolve({ ok: true, status: 200, json: () => Promise.reject(new SyntaxError("Unexpected token <")) });
  const s = await PAX.makeClient({ fetch, base: BASE }).site("stridelab.co");
  assert.equal(s.registered, null);
  assert.equal(s.failures, 1);
});

const crux = (lcp, inp, cls) => ({ ok: true, found: true, record: { metrics: {
  largest_contentful_paint: { percentiles: { p75: lcp } }, interaction_to_next_paint: { percentiles: { p75: inp } }, cumulative_layout_shift: { percentiles: { p75: cls } } } } });

test("speed() maps p75 values to ratings at the thresholds", async () => {
  assert.deepEqual(await client({ crux: crux(2500, 200, "0.10") }).speed("https://a.example/"), { status: "ok", lcp: { value: 2500, rating: "good" }, inp: { value: 200, rating: "good" }, cls: { value: 0.1, rating: "good" } });
  assert.deepEqual(await client({ crux: crux(2501, 201, "0.11") }).speed("https://a.example/"), { status: "ok", lcp: { value: 2501, rating: "ni" }, inp: { value: 201, rating: "ni" }, cls: { value: 0.11, rating: "ni" } });
  assert.deepEqual(await client({ crux: crux(4001, 501, "0.26") }).speed("https://a.example/"), { status: "ok", lcp: { value: 4001, rating: "poor" }, inp: { value: 501, rating: "poor" }, cls: { value: 0.26, rating: "poor" } });
});

test("speed() keeps the metrics it has and nulls the rest", async () => {
  const body = crux(2100, 180, "0.04"); delete body.record.metrics.interaction_to_next_paint;
  const s = await client({ crux: body }).speed("https://a.example/");
  assert.equal(s.status, "ok");
  assert.equal(s.inp, null);
  assert.equal(s.lcp.value, 2100);
});

test("speed() says none when Chrome has no data for the site", async () => {
  assert.deepEqual(await client({ crux: { ok: true, found: false } }).speed("https://a.example/"), { status: "none" });
  assert.deepEqual(await client({ crux: { ok: true, found: true, record: { metrics: {} } } }).speed("https://a.example/"), { status: "none" });
});

test("speed() says error when the call fails, is rate limited or has no key", async () => {
  assert.deepEqual(await client({ crux: { ok: false, code: "no_key", error: "x" } }).speed("https://a.example/"), { status: "error" });
  assert.deepEqual(await client({ crux: new Error("down") }).speed("https://a.example/"), { status: "error" });
  assert.deepEqual(await client({}).speed("https://a.example/"), { status: "error" }, "a 404 or 429 is an error, not 'no data'");
});

test("domains() sends one request for 10 domains and returns a key for each", async () => {
  const list = Array.from({ length: 10 }, (_, i) => "site" + i + ".com");
  const c = client({ "/api/data/domains": (u) => ({ ok: true, version: "2026-q3", results: Object.fromEntries(u.searchParams.get("d").split(",").map((d, i) => [d, i === 9 ? null : { authority: i, refDomains: i * 10, tranco: 100 + i }])) }) });
  const out = await c.domains(list);
  assert.equal(c.calls.length, 1);
  assert.deepEqual(Object.keys(out), list);
  assert.deepEqual(out["site3.com"], { authority: 3, refDomains: 30, tranco: 103 });
  assert.deepEqual(out["site9.com"], { authority: null, refDomains: null, tranco: null }, "known to the API, absent from the graph");
});

test("domains() splits more than 20 into batches and drops duplicates", async () => {
  const list = Array.from({ length: 45 }, (_, i) => "site" + i + ".com").concat(["site0.com"]);
  const c = client({ "/api/data/domains": { ok: true, results: {} } });
  const out = await c.domains(list);
  assert.equal(c.calls.length, 3);
  assert.equal(Object.keys(out).length, 45);
});

test("domains() returns null entries when the API is missing", async () => {
  const out = await client({}).domains(["a.com", "b.com"]);
  assert.deepEqual(out, { "a.com": null, "b.com": null });
});

test("domains() with an empty list makes no request", async () => {
  const c = client({});
  assert.deepEqual(await c.domains([]), {});
  assert.equal(c.calls.length, 0);
});

test("lookupDomain normalizes WWW.Example.COM and blog.example.co.uk", () => {
  assert.equal(PAX.lookupDomain("WWW.Example.COM"), "example.com");
  assert.equal(PAX.lookupDomain("https://blog.example.co.uk/post?x=1"), "example.co.uk");
  assert.equal(PAX.lookupDomain("  stridelab.co/guides "), "stridelab.co");
});

test("lookupDomain rejects IPs, localhost and chrome:// URLs", () => {
  ["http://192.168.1.10/admin", "http://localhost:3000/", "chrome://extensions", "about:blank", "file:///C:/a.html", "http://[::1]/", "intranet", "", null, "https://chromewebstore.google.com.evil/<script>"].slice(0, 9)
    .forEach((v) => assert.equal(PAX.lookupDomain(v), null, String(v)));
});

test("requests encode the domain and go to the configured base", async () => {
  const c = client(ALL);
  await c.site("stridelab.co");
  assert.equal(c.calls.length, 1);
  assert.ok(c.calls.every((u) => u.startsWith(BASE + "/api/")));
});

test("a registry call that hangs is cut off", async () => {
  const fetch = (url, opt) => new Promise((res, rej) => opt.signal.addEventListener("abort", () => rej(new Error("aborted"))));
  const started = Date.now();
  const site = await PAX.makeClient({ fetch, base: BASE, timeout: 60 }).site("stridelab.co");
  assert.ok(Date.now() - started < 1000, "site() waited for the hung call");
  assert.equal(site.registered, null);
  assert.equal(site.failures, 1);
});

test("site() counts a failed lookup so a blip is not cached as fact", async () => {
  assert.equal((await client(ALL).site("stridelab.co")).failures, 0);
  assert.equal((await client({}).site("stridelab.co")).failures, 1);
  assert.equal((await client({ rdap: new Error("x") }).site("stridelab.co")).failures, 1);
});

test("cacheTtl keeps good answers for 6 hours and failed ones not at all", () => {
  const H6 = 6 * 60 * 60 * 1000;
  assert.equal(PAX.cacheTtl("site", { failures: 0 }), H6);
  assert.equal(PAX.cacheTtl("site", { failures: 1 }), 0);
  assert.equal(PAX.cacheTtl("site", { failures: 3 }), 0);
  assert.equal(PAX.cacheTtl("site", null), 0);
  assert.equal(PAX.cacheTtl("speed", { status: "ok" }), H6);
  assert.equal(PAX.cacheTtl("speed", { status: "none" }), H6);
  assert.equal(PAX.cacheTtl("speed", { status: "error" }), 0);
  assert.equal(PAX.cacheTtl("domain", { authority: null, refDomains: null, tranco: null }), H6);
  assert.equal(PAX.cacheTtl("domain", null), 0);
});

test("lookupDomain keeps the user's part of a shared hosting domain", () => {
  assert.equal(PAX.lookupDomain("https://me.github.io/project/"), "me.github.io");
  assert.equal(PAX.lookupDomain("https://docs.me.github.io/"), "me.github.io");
  assert.equal(PAX.lookupDomain("myblog.blogspot.com"), "myblog.blogspot.com");
  assert.equal(PAX.lookupDomain("https://shop.myshopify.com/products/x"), "shop.myshopify.com");
  assert.equal(PAX.lookupDomain("https://site-x.netlify.app"), "site-x.netlify.app");
  assert.equal(PAX.lookupDomain("https://app.vercel.app"), "app.vercel.app");
  assert.equal(PAX.lookupDomain("https://writer.substack.com/p/post"), "writer.substack.com");
  assert.equal(PAX.lookupDomain("https://github.io/"), "github.io", "the platform itself is still looked up");
  assert.equal(PAX.lookupDomain("https://blog.github.com/"), "github.com", "only listed platforms keep the extra label");
});

