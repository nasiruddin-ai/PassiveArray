const test = require("node:test");
const assert = require("node:assert/strict");
const PAX = require("./audit.js");
const fx = require("./test-fixtures.js");

const URL_ = "https://stridelab.co/guides/flat-feet";
const page = (head, body, attrs) => fx.doc("<!DOCTYPE html><html" + (attrs || "") + "><head>" + (head || "") + "</head><body>" + (body || "") + "</body></html>", URL_);
const audit = (head, body, live, attrs) => PAX.audit(page(head, body, attrs), URL_, live);

/* ---------------------------------------------------------------- meta and indexing */
test("meta reads canonical (marked self), robots, language, viewport, author, publisher and updated date", () => {
  const m = audit(
    '<link rel="canonical" href="/guides/flat-feet"><meta name="robots" content="index, follow"><meta name="viewport" content="width=device-width, initial-scale=1">' +
    '<meta name="author" content="Maya Okafor"><meta property="article:modified_time" content="2026-12-02T10:00:00Z">' +
    '<script type="application/ld+json">{"@type":"Article","publisher":{"@type":"Organization","name":"StrideLab"}}</script>', "", null, ' lang="en-US"').meta;
  assert.deepEqual(m.canonical, { href: "https://stridelab.co/guides/flat-feet", self: true });
  assert.equal(m.robots, "index, follow");
  assert.equal(m.lang, "en-US");
  assert.equal(m.viewport, "width=device-width, initial-scale=1");
  assert.equal(m.author, "Maya Okafor");
  assert.equal(m.publisher, "StrideLab");
  assert.equal(m.modified, "2026-12-02T10:00:00Z");
});

test("meta leaves what the page lacks as null, and X-Robots-Tag unknown without a live read", () => {
  const m = audit("", "").meta;
  ["canonical", "robots", "viewport", "author", "publisher", "modified"].forEach((k) => assert.equal(m[k], null, k));
  assert.equal(m.lang, "");
  assert.equal(m.xRobots, undefined, "not read is different from not sent");
  assert.equal(audit("", "", { xRobots: null }).meta.xRobots, null);
  assert.equal(audit("", "", { xRobots: "noindex" }).meta.xRobots, "noindex");
});

test("a canonical to another page is not marked self", () => {
  assert.equal(audit('<link rel="canonical" href="https://stridelab.co/other">', "").meta.canonical.self, false);
});

/* ---------------------------------------------------------------- headings */
test("headings list every level in order with counts for H1 to H6", () => {
  const h = audit("", "<h1>Best shoes</h1><h2>How we tested</h2><h3>Brooks</h3><h2>FAQ</h2>").headings;
  assert.deepEqual(h.list.map((x) => [x.level, x.text]), [[1, "Best shoes"], [2, "How we tested"], [3, "Brooks"], [2, "FAQ"]]);
  assert.deepEqual(h.counts, [1, 2, 1, 0, 0, 0]);
  assert.deepEqual(h.problems, []);
  assert.ok(h.list.every((x) => !x.bad));
});

test("a heading that skips a level is marked and explained in one plain sentence", () => {
  const h = audit("", "<h1>A</h1><h2>B</h2><h4>C</h4><h2>D</h2>").headings;
  assert.deepEqual(h.list.map((x) => !!x.bad), [false, false, true, false]);
  assert.deepEqual(h.problems, ["An H4 comes straight after an H2, skipping H3."]);
});

test("missing H1, more than one H1 and empty headings are problems", () => {
  assert.deepEqual(audit("", "<h2>A</h2>").headings.problems, ["There is no H1."]);
  const two = audit("", "<h1>A</h1><h1>B</h1>").headings;
  assert.deepEqual(two.problems, ["There are 2 H1s. A page should have one."]);
  assert.deepEqual(two.list.map((x) => !!x.bad), [true, true]);
  const empty = audit("", "<h1>A</h1><h2> </h2>").headings;
  assert.deepEqual(empty.problems, ["1 heading is empty."]);
  assert.equal(empty.list[1].bad, true);
});

test("several skips are counted, not listed sentence by sentence", () => {
  assert.deepEqual(audit("", "<h1>A</h1><h3>B</h3><h1>C</h1><h4>D</h4>").headings.problems.filter((p) => /skip/.test(p)), ["2 headings skip a level. The first: H1 to H3."]);
});

/* ---------------------------------------------------------------- links */
test("links are counted as total, unique, internal, external and nofollow; image links say so", () => {
  const l = audit("",
    '<a href="/how-we-test">How we test</a><a href="/how-we-test#top">How we test again</a>' +
    '<a href="https://amazon.com/dp/1" rel="sponsored nofollow">Check price</a><a href="https://apma.org/">APMA</a>' +
    '<a href="/reviews/hoka"><img src="h.jpg" alt="Hoka Arahi 7"></a><a href="mailto:a@b.c">Mail</a><a href="#faq">FAQ</a>').links;
  assert.equal(l.total, 5, "mailto and same-page jumps are not links to pages");
  assert.equal(l.unique, 4, "a #fragment is the same page");
  assert.equal(l.internal, 3);
  assert.equal(l.external, 2);
  assert.equal(l.nofollow, 1);
  const img = l.list.find((x) => x.image);
  assert.equal(img.text, "Image: Hoka Arahi 7");
  const paid = l.list.find((x) => x.sponsored);
  assert.ok(paid.nofollow && !paid.internal);
});

/* ---------------------------------------------------------------- images */
test("images report alt (missing, empty or text), file name and whether a size is set", () => {
  const i = audit("", '<img src="/img/brooks.webp" alt="Brooks side view" width="640" height="427"><img src="/img/asics.jpg"><img src="/img/wave.svg" alt=""><noscript><img src="/pixel.gif"></noscript>').images;
  assert.equal(i.total, 3, "noscript copies are not on the page");
  assert.equal(i.noAlt, 1);
  assert.equal(i.noSize, 2);
  assert.deepEqual(i.list.map((x) => x.alt), ["Brooks side view", null, ""]);
  assert.deepEqual(i.list.map((x) => x.file), ["brooks.webp", "asics.jpg", "wave.svg"]);
  assert.equal(i.list[0].src, "https://stridelab.co/img/brooks.webp");
  assert.equal(i.list[0].natural, null, "no live read, no real size");
});

test("a live read adds each image's real and shown size, matched in order", () => {
  const live = { imgs: [{ src: "https://stridelab.co/img/a.jpg", nw: 1200, nh: 800, w: 640, h: 427 }, { src: "https://stridelab.co/img/b.jpg", nw: 0, nh: 0, w: 0, h: 0 }] };
  const i = audit("", '<img src="/img/a.jpg" alt="a"><img src="/img/b.jpg" alt="b">', live).images;
  assert.deepEqual(i.list[0].natural, { w: 1200, h: 800 });
  assert.deepEqual(i.list[0].shown, { w: 640, h: 427 });
  assert.equal(i.list[1].natural, null, "an image that has not loaded has no size, not 0 × 0");
});

test("live sizes are not used when the live list does not line up with the page", () => {
  const live = { imgs: [{ src: "https://other.example/x.jpg", nw: 10, nh: 10, w: 10, h: 10 }] };
  assert.equal(audit("", '<img src="/img/a.jpg" alt="a">', live).images.list[0].natural, null);
});

/* ---------------------------------------------------------------- schema and hreflang */
test("schema lists each JSON-LD item with its type, field count and pretty JSON; broken JSON is reported", () => {
  const s = audit('<script type="application/ld+json">{"@context":"https://schema.org","@graph":[{"@type":"Article","headline":"X","author":{"@type":"Person","name":"M"}},{"@type":"BreadcrumbList","itemListElement":[]}]}</script>' +
    '<script type="application/ld+json">{ broken </script>', "").schema;
  assert.deepEqual(s.blocks.map((b) => [b.type, b.fields]), [["Article", 2], ["BreadcrumbList", 1]]);
  assert.ok(s.blocks[0].json.includes('\n  "headline": "X"'), s.blocks[0].json);
  assert.equal(s.errors.length, 1);
});

test("hreflang lists each version and marks this page", () => {
  const h = audit('<link rel="alternate" hreflang="en-us" href="https://stridelab.co/guides/flat-feet"><link rel="alternate" hreflang="en-gb" href="/uk/guides/flat-feet">', "").hreflang;
  assert.deepEqual(h, [{ lang: "en-us", href: "https://stridelab.co/guides/flat-feet", self: true }, { lang: "en-gb", href: "https://stridelab.co/uk/guides/flat-feet", self: false }]);
});

/* ---------------------------------------------------------------- social */
test("social: Open Graph rows flag missing title, description and image; X rows fall back to Open Graph", () => {
  const s = audit('<title>T</title><meta property="og:title" content="Best shoes"><meta property="og:image" content="/img/og.jpg"><meta name="twitter:card" content="summary_large_image">', "").social;
  const og = Object.fromEntries(s.og.map((r) => [r.key, r]));
  assert.equal(og["og:title"].state, "ok");
  assert.equal(og["og:description"].state, "miss");
  assert.equal(og["og:image"].value, "https://stridelab.co/img/og.jpg", "the image URL is made absolute");
  assert.equal(og["og:site_name"].state, "none");
  const tw = Object.fromEntries(s.twitter.map((r) => [r.key, r]));
  assert.equal(tw["twitter:card"].state, "ok");
  assert.equal(tw["twitter:title"].state, "fallback");
  assert.equal(tw["twitter:title"].value, "og:title");
  assert.equal(tw["twitter:description"].state, "none");
  assert.deepEqual(s.preview, { site: "stridelab.co", title: "Best shoes", description: "", image: "https://stridelab.co/img/og.jpg" });
});

test("the share preview falls back to the page title and meta description", () => {
  const p = audit('<title>Page title</title><meta name="description" content="Desc">', "").social.preview;
  assert.equal(p.title, "Page title");
  assert.equal(p.description, "Desc");
  assert.equal(p.image, null);
});

/* ---------------------------------------------------------------- exports */
test("csv() quotes cells and defuses spreadsheet formulas from page text", () => {
  assert.equal(PAX.csv([["Text", "URL"], ['=HYPERLINK("x")', "a,b"], ["+1", "-2"], ["@me", "ok"]]),
    'Text,URL\r\n"\'=HYPERLINK(""x"")","a,b"\r\n\'+1,\'-2\r\n\'@me,ok');
});

test("exports give CSV rows for headings, links and images, and a plain outline for headings", () => {
  const a = audit("", '<h1>A</h1><h2>B</h2><a href="/x" rel="nofollow">X</a><img src="/i.png" alt="I" width="2" height="3">');
  const e = PAX.exports(a);
  assert.equal(e.headingsCsv, "Level,Text\r\nH1,A\r\nH2,B");
  assert.equal(e.headingsText, "H1 A\n  H2 B");
  assert.equal(e.linksCsv, "Anchor text,URL,Type,Rel\r\nX,https://stridelab.co/x,Internal,nofollow");
  assert.equal(e.linksText, "https://stridelab.co/x");
  assert.equal(e.imagesCsv, "File,URL,Alt text,Width,Height\r\nI.png,https://stridelab.co/i.png,I,2,3".replace("I.png", "i.png"));
});

/* ---------------------------------------------------------------- the page read */
test("readPage is one self-contained function Chrome can inject", () => {
  const src = PAX.readPage.toString();
  assert.ok(!/\bPAX\b|\bPA\./.test(src), "readPage uses names that do not exist inside the page");
  assert.match(src, /outerHTML/);
  assert.match(src, /naturalWidth/);
  assert.match(src, /x-robots-tag/i);
});
