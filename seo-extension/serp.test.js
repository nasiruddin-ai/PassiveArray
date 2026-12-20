const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("fs");
const path = require("path");
const { JSDOM } = require("jsdom");
const PAX = require("./serp.js");

const S = PAX.serp;
const load = (name) => new JSDOM(fs.readFileSync(path.join(__dirname, "fixtures", name), "utf8"), { url: "https://www.google.com/search?q=running+shoes+for+flat+feet" }).window.document;
const frag = (html) => new JSDOM("<body>" + html + "</body>").window.document.body;
const txt = (html) => frag(html).textContent.replace(/\s+/g, " ").trim();

test("finds the three organic results in the basic fixture, in order", () => {
  const r = S.find(load("serp-basic.html"));
  assert.deepEqual(r.map((x) => x.domain), ["stridelab.co", "footcarejournal.com", "mileswithmo.blog"]);
  assert.equal(r[1].url, "https://www.footcarejournal.com/flat-feet/shoes", "Google's /url?q= redirect is unwrapped");
  r.forEach((x) => assert.ok(x.el.matches(".g"), "the line goes into the result card, not the link"));
});

test("skips ads, People also ask, carousels, Google's own pages and side blocks", () => {
  const r = S.find(load("serp-ads-paa.html"));
  assert.deepEqual(r.map((x) => x.domain), ["stridelab.co", "mileswithmo.blog"]);
});

test("a link with no headline and a private address are skipped without throwing", () => {
  const urls = S.find(load("serp-ads-paa.html")).map((x) => x.url).join(" ");
  assert.ok(!urls.includes("no-headline.com"));
  assert.ok(!urls.includes("192.168.0.1"));
});

test("the same URL twice in one card gives one result", () => {
  assert.equal(S.find(load("serp-ads-paa.html")).filter((x) => x.domain === "mileswithmo.blog").length, 1);
});

test("results already marked are not returned again", () => {
  const doc = load("serp-basic.html");
  const first = S.find(doc);
  first.slice(0, 2).forEach(S.mark);
  assert.deepEqual(S.find(doc).map((x) => x.domain), ["mileswithmo.blog"]);
  S.find(doc).forEach(S.mark);
  assert.deepEqual(S.find(doc), []);
});

test("a page with no results container returns an empty list", () => {
  assert.deepEqual(S.find(new JSDOM("<body><p>nothing</p></body>").window.document), []);
  assert.deepEqual(S.find(new JSDOM("").window.document), []);
});

test("line shows PA 54, 1.2K ref. domains and Tranco #8,412", () => {
  const html = S.line({ authority: 54, refDomains: 1240, tranco: 8412 });
  assert.equal(txt(html), "PA 54 1.2K ref. domains · Tranco #8,412");
  assert.ok(frag(html).querySelector(".pax-sc.pax-high"));
  assert.ok(frag(S.line({ authority: 41, refDomains: 486, tranco: null })).querySelector(".pax-sc.pax-mid"));
  assert.equal(txt(S.line({ authority: 41, refDomains: 486, tranco: null })), "PA 41 486 ref. domains");
  assert.ok(frag(S.line({ authority: 0, refDomains: 0, tranco: null })).querySelector(".pax-sc.pax-low"));
  assert.equal(txt(S.line({ authority: 0, refDomains: 0, tranco: null })), "PA 0 0 ref. domains", "a real zero is shown as zero");
});

test("line with authority null shows PA – and the web graph note, never 0", () => {
  const html = S.line({ authority: null, refDomains: null, tranco: 61203 });
  assert.equal(txt(html), "PA – Not in the web graph yet · Tranco #61,203");
  assert.ok(frag(html).querySelector(".pax-sc.pax-none"));
  assert.ok(!/\b0\b/.test(txt(html)));
});

test("line with null data is empty", () => {
  assert.equal(S.line(null), "");
  assert.equal(S.line(undefined), "");
});

test("bar escapes the query", () => {
  const html = S.bar({ query: '<img src=x onerror="alert(1)">' });
  assert.equal(frag(html).querySelectorAll("img, [onerror]").length, 0);
  assert.ok(frag(html).textContent.includes('<img src=x onerror="alert(1)">'));
});

test("bar shows the query, a related-ideas link and Hide, with no volume, CPC or Pro", () => {
  const html = S.bar({ query: "running shoes for flat feet" });
  const t = txt(html);
  ["running shoes for flat feet", "Related ideas", "Hide"].forEach((x) => assert.ok(t.includes(x), x + " / " + t));
  ["Monthly volume", "CPC", "Pro"].forEach((x) => assert.ok(!t.includes(x), "the bar still mentions " + x + " / " + t));
  assert.equal(frag(html).querySelectorAll(".pax-lock, .pax-sep").length, 0);
  assert.ok(!/\d/.test(t), t);
  assert.ok(frag(html).querySelector("a.pax-ideas svg"), "an arrow icon marks the link as opening a new tab");
  const a = frag(html).querySelector("a.pax-ideas");
  assert.equal(a.getAttribute("href"), "https://passivearray.com/google-autocomplete-keyword-tool/");
  assert.ok(frag(html).querySelector("button[data-pax-hide]"));
});

test("query() reads q from the search string", () => {
  assert.equal(S.query("?q=running+shoes+for+flat+feet&hl=en"), "running shoes for flat feet");
  assert.equal(S.query("?q=caf%C3%A9"), "café");
  assert.equal(S.query("?tbm=isch"), "");
  assert.equal(S.query(""), "");
});

test("the ideas link points at a tool that exists in the suite", () => {
  const PA = require("../seo-suite/kit.js");
  fs.readdirSync(path.join(__dirname, "../seo-suite/tools")).forEach((f) => require("../seo-suite/tools/" + f));
  assert.ok(PA.tools.some((t) => t.slug === S.IDEAS_TOOL), S.IDEAS_TOOL);
});

test("unmark lets a result be found again", () => {
  const doc = load("serp-basic.html");
  const all = S.find(doc);
  all.forEach(S.mark);
  S.unmark(all[1]);
  assert.deepEqual(S.find(doc).map((x) => x.domain), ["footcarejournal.com"]);
});

test("the Google bar's styles carry no purple and no lock styles", () => {
  const css = require("fs").readFileSync(require("path").join(__dirname, "overlay.css"), "utf8");
  assert.ok(!/#5B6ABF|#AEB8F0|#EEF0FA|#2B2F45/i.test(css), "purple left in overlay.css");
  assert.ok(!/\.pax-lock|\.pax-sep|\.pax-k\b/.test(css), "styles for removed parts are left in overlay.css");
});
