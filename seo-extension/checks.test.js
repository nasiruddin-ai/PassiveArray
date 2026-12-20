const test = require("node:test");
const assert = require("node:assert/strict");
const PAX = require("./checks.js");
const fx = require("./test-fixtures.js");

const row = (r, id) => r.rows.find((x) => x.id === id);
const page = (head, body) => fx.doc("<!DOCTYPE html><html><head>" + (head || "") + "</head><body>" + (body || "") + "</body></html>");

test("the mockup page gives 2 to fix: description and images", () => {
  const r = PAX.pageChecks(fx.doc(fx.mockupHtml()), fx.URL);
  assert.deepEqual(r.rows.map((x) => x.id), ["title", "description", "h1", "indexable", "images", "schema", "words"]);
  assert.equal(r.toFix, 2);
  assert.equal(row(r, "title").value, "52 characters");
  assert.equal(row(r, "title").verdict, "good");
  assert.equal(row(r, "description").value, "Missing");
  assert.equal(row(r, "description").verdict, "fix");
  assert.equal(row(r, "h1").value, "1 heading");
  assert.equal(row(r, "indexable").value, "Yes · canonical is this page");
  assert.equal(row(r, "images").value, "4 of 18 without alt text");
  assert.equal(row(r, "images").verdict, "fix");
  assert.equal(row(r, "schema").value, "Article, BreadcrumbList, FAQPage");
  assert.equal(row(r, "schema").verdict, "good");
  assert.equal(row(r, "words").verdict, "");
});

test("every row has a label and a tool slug that exists in the suite", () => {
  const PA = require("../seo-suite/kit.js");
  require("fs").readdirSync(__dirname + "/../seo-suite/tools").forEach((f) => require("../seo-suite/tools/" + f));
  const slugs = PA.tools.map((t) => t.slug);
  PAX.pageChecks(fx.doc(fx.mockupHtml()), fx.URL).rows.forEach((x) => {
    assert.ok(x.label, x.id + " has no label");
    assert.ok(slugs.includes(x.tool), x.id + " points at unknown tool " + x.tool);
  });
});

test("empty document returns seven rows and does not throw", () => {
  const r = PAX.pageChecks(fx.doc(""), fx.URL);
  assert.equal(r.rows.length, 7);
  ["title", "description", "h1"].forEach((id) => assert.equal(row(r, id).value, "Missing"));
  assert.equal(row(r, "images").value, "No images");
  assert.equal(row(r, "schema").value, "None found");
  assert.equal(row(r, "schema").verdict, "");
  assert.equal(row(r, "words").value, "0");
  assert.ok(!/undefined|NaN|null/.test(JSON.stringify(r)));
});

test("a title over 60 characters or under 30 needs fixing", () => {
  assert.equal(row(PAX.pageChecks(page("<title>" + "a".repeat(61) + "</title>"), fx.URL), "title").verdict, "fix");
  assert.equal(row(PAX.pageChecks(page("<title>" + "a".repeat(29) + "</title>"), fx.URL), "title").verdict, "fix");
  assert.equal(row(PAX.pageChecks(page("<title>" + "a".repeat(60) + "</title>"), fx.URL), "title").verdict, "good");
});

test("a description between 70 and 160 characters is good", () => {
  const d = (n) => row(PAX.pageChecks(page('<meta name="description" content="' + "a".repeat(n) + '">'), fx.URL), "description");
  assert.equal(d(120).verdict, "good");
  assert.equal(d(120).value, "120 characters");
  assert.equal(d(69).verdict, "fix");
  assert.equal(d(161).verdict, "fix");
});

test("two H1 headings need fixing", () => {
  const r = row(PAX.pageChecks(page("", "<h1>a</h1><h1>b</h1>"), fx.URL), "h1");
  assert.equal(r.value, "2 headings");
  assert.equal(r.verdict, "fix");
});

test("noindex page is not indexable", () => {
  const r = row(PAX.pageChecks(page('<meta name="robots" content="NOINDEX, follow">'), fx.URL), "indexable");
  assert.equal(r.value, "No · noindex");
  assert.equal(r.verdict, "fix");
});

test("canonical to another URL says so and stays good", () => {
  const r = row(PAX.pageChecks(page('<link rel="canonical" href="https://stridelab.co/other">'), fx.URL), "indexable");
  assert.equal(r.value, "Yes · canonical points elsewhere");
  assert.equal(r.verdict, "good");
});

test("a relative canonical and a trailing slash still count as this page", () => {
  const r = row(PAX.pageChecks(page('<link rel="canonical" href="/guides/flat-feet-running-shoes/">'), fx.URL + "#top"), "indexable");
  assert.equal(r.value, "Yes · canonical is this page");
});

test("no canonical is reported plainly", () => {
  assert.equal(row(PAX.pageChecks(page(""), fx.URL), "indexable").value, "Yes · no canonical");
});

test('alt="" counts as having alt text', () => {
  const r = row(PAX.pageChecks(page("", '<img src="a.png" alt=""><img src="b.png" alt="b">'), fx.URL), "images");
  assert.equal(r.value, "All 2 have alt text");
  assert.equal(r.verdict, "good");
});

test("invalid JSON-LD is ignored, @graph types are read", () => {
  const r = row(PAX.pageChecks(page('<script type="application/ld+json">{broken</script><script type="application/ld+json">{"@graph":[{"@type":["Product","Thing"]},{"@type":"Product"}]}</script>'), fx.URL), "schema");
  assert.equal(r.value, "Product, Thing");
});

test("word count skips script and style text", () => {
  const r = row(PAX.pageChecks(page("<style>.a{}</style>", "<p>one two three</p><script>var four = 5;</script>"), fx.URL), "words");
  assert.equal(r.value, "3");
});

test("failing(doc,'images') returns the img elements without alt", () => {
  const d = fx.doc(fx.mockupHtml());
  const els = PAX.failing(d, "images");
  assert.equal(els.length, 4);
  assert.ok(els.every((e) => e.tagName === "IMG" && !e.hasAttribute("alt")));
  assert.deepEqual(PAX.failing(d, "title"), []);
});

test("images inside noscript are not counted (the panel parses with scripting off)", () => {
  const { JSDOM } = require("jsdom");
  const d = new JSDOM('<body><img src="a.png" alt="a"><noscript><img height="1" width="1" src="https://pixel.example/tr"></noscript></body>').window.document;
  assert.equal(d.querySelectorAll("img").length, 2, "precondition: the noscript image is a real element here, as in DOMParser");
  const r = row(PAX.pageChecks(d, fx.URL), "images");
  assert.equal(r.value, "All 1 have alt text");
  assert.equal(r.verdict, "good");
  assert.deepEqual(PAX.failing(d, "images"), []);
});

test("title and description rows carry the measured length and target range; missing ones do not", () => {
  const d = fx.doc('<html><head><title>' + "x".repeat(64) + '</title><meta name="description" content="' + "y".repeat(146) + '"></head><body></body></html>');
  const r = PAX.pageChecks(d, fx.URL);
  assert.deepEqual(row(r, "title").measure, { n: 64, min: 30, max: 60, scale: 90 });
  assert.deepEqual(row(r, "description").measure, { n: 146, min: 70, max: 160, scale: 200 });
  assert.equal(row(r, "h1").measure, undefined);
  const empty = PAX.pageChecks(fx.doc("<html><head></head><body></body></html>"), fx.URL);
  assert.equal(row(empty, "title").measure, undefined, "Missing has nothing to measure");
});
