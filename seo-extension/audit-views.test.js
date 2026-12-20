const test = require("node:test");
const assert = require("node:assert/strict");
const { JSDOM } = require("jsdom");
const PAX = require("./views.js");
require("./audit.js");
require("./audit-views.js");
const fx = require("./test-fixtures.js");

const V = PAX.views;
const URL_ = "https://stridelab.co/guides/flat-feet";
const frag = (html) => new JSDOM("<body>" + html + "</body>").window.document.body;
const txt = (html) => frag(html).textContent.replace(/\s+/g, " ").trim();
const page = (head, body, live) => PAX.audit(fx.doc("<!DOCTYPE html><html lang=\"en-US\"><head>" + (head || "") + "</head><body>" + (body || "") + "</body></html>", URL_), URL_, live);

/* ---------------------------------------------------------------- Page tab extras */
test("On this page has three buttons that open the Headings, Links and Images tabs, problems in red", () => {
  const a = page("", '<h1>A</h1><h3>B</h3><a href="/x">x</a><a href="https://o.com/">o</a><img src="/a.jpg">');
  const f = frag(V.onThisPage(a));
  const tiles = [...f.querySelectorAll("button[data-go]")];
  assert.deepEqual(tiles.map((b) => b.getAttribute("data-go")), ["headings", "links", "images"]);
  assert.deepEqual(tiles.map((b) => b.querySelector("b").textContent), ["2", "2", "1"]);
  assert.equal(tiles[0].querySelector("em").textContent, "1 problem");
  assert.ok(tiles[0].querySelector("em").classList.contains("neg"));
  assert.equal(tiles[1].querySelector("em").textContent, "1 in · 1 out");
  assert.equal(tiles[2].querySelector("em").textContent, "1 missing alt");
});

test("the meta card lists canonical, robots, X-Robots-Tag, language and viewport, and says what it could not check", () => {
  const a = page('<link rel="canonical" href="/guides/flat-feet"><meta name="robots" content="index, follow"><meta name="viewport" content="width=device-width">', "", { xRobots: null });
  const f = frag(V.metaCard(a.meta, URL_));
  const rows = Object.fromEntries([...f.querySelectorAll(".kv")].map((r) => [r.querySelector(".k").textContent, r]));
  assert.deepEqual(Object.keys(rows), ["Canonical", "Meta robots", "X-Robots-Tag", "Language", "Viewport"], "author, publisher and updated only show when the page has them");
  assert.equal(rows.Canonical.querySelector(".v").textContent, "/guides/flat-feet");
  assert.equal(rows.Canonical.querySelector(".tag").textContent, "This page");
  assert.equal(rows["X-Robots-Tag"].querySelector(".v").textContent, "Not sent");
  assert.equal(frag(V.metaCard(page("", "").meta, URL_)).querySelectorAll(".kv")[2].querySelector(".v").textContent, "Couldn't check");
  assert.ok(f.querySelector("button[data-copy=meta]"));
});

test("noindex, a missing viewport and a canonical to another page are flagged", () => {
  const m = page('<link rel="canonical" href="https://stridelab.co/other"><meta name="robots" content="noindex">', "", { xRobots: "noindex, nofollow" }).meta;
  const f = frag(V.metaCard(m, URL_));
  const row = (k) => [...f.querySelectorAll(".kv")].find((r) => r.querySelector(".k").textContent === k);
  assert.ok(row("Meta robots").classList.contains("miss"));
  assert.ok(row("X-Robots-Tag").classList.contains("miss"));
  assert.equal(row("Viewport").querySelector(".v").textContent, "Missing");
  assert.ok(row("Viewport").classList.contains("miss"));
  assert.equal(row("Canonical").querySelector(".tag").textContent, "Other page");
});

test("author, publisher and the updated date show when present, the date written out", () => {
  const m = page('<meta name="author" content="Maya Okafor"><meta property="og:site_name" content="StrideLab"><meta property="article:modified_time" content="2026-12-02T10:00:00Z">', "").meta;
  const t = txt(V.metaCard(m, URL_));
  ["Author", "Maya Okafor", "Publisher", "StrideLab", "Updated", "2 Dec 2026"].forEach((s) => assert.ok(t.includes(s), s + " in " + t));
});

/* ---------------------------------------------------------------- Headings */
test("the Headings tab shows counts for H1 to H6, the problems, then the outline with bad rows marked", () => {
  const f = frag(V.headingsTab(page("", "<h1>Best shoes</h1><h2>Tested</h2><h4>Arch</h4>").headings));
  assert.deepEqual([...f.querySelectorAll(".lv-sum b")].map((b) => b.textContent), ["1", "1", "0", "1", "0", "0"]);
  assert.ok(txt(f.innerHTML).includes("An H4 comes straight after an H2, skipping H3."));
  const rows = [...f.querySelectorAll(".htree .h")];
  assert.deepEqual(rows.map((r) => r.className), ["h l1", "h l2", "h l4 bad"]);
  assert.equal(rows[2].querySelector(".t").textContent, "Arch");
  ["data-hl=headings", "data-copy=headings", "data-csv=headings"].forEach((s) => assert.ok(f.querySelector("button[" + s + "]"), s));
});

test("a page with no headings says so", () => {
  assert.ok(txt(V.headingsTab(page("", "<p>x</p>").headings)).includes("No headings on this page."));
});

/* ---------------------------------------------------------------- Links */
function manyLinks(n) { let s = ""; for (let i = 0; i < n; i++) s += '<a href="/p' + i + '">Page ' + i + "</a>"; return s; }

test("the Links tab shows totals, a filter with counts, and each link's text, address and rel", () => {
  const l = page("", '<a href="/how-we-test">How we test</a><a href="https://www.amazon.com/dp/1?tag=x" rel="sponsored nofollow">Check price</a><a href="/r"><img src="r.jpg" alt="Hoka"></a>').links;
  const f = frag(V.linksTab(l, "all", false));
  assert.deepEqual([...f.querySelectorAll(".tile b")].map((b) => b.textContent), ["3", "3", "1"]);
  assert.deepEqual([...f.querySelectorAll("button[data-filter]")].map((b) => b.textContent), ["All 3", "Internal 2", "External 1"]);
  assert.equal(f.querySelector("button[data-filter].on").getAttribute("data-filter"), "all");
  const rows = [...f.querySelectorAll("a.lrow")];
  assert.deepEqual(rows.map((r) => r.querySelector(".u").textContent), ["/how-we-test", "amazon.com/dp/1?tag=x", "/r"]);
  assert.deepEqual([...rows[1].querySelectorAll(".tag")].map((t) => t.textContent), ["sponsored", "nofollow"]);
  assert.equal(rows[2].querySelector(".a").textContent, "Image: Hoka");
  assert.ok(rows.every((r) => r.getAttribute("target") === "_blank" && r.getAttribute("rel") === "noopener noreferrer"));
  ["data-hl=nofollow", "data-copy=links", "data-csv=links"].forEach((s) => assert.ok(f.querySelector("button[" + s + "]"), s));
});

test("the Links filter keeps only internal or external links", () => {
  const l = page("", '<a href="/a">a</a><a href="https://o.com/">o</a>').links;
  assert.deepEqual([...frag(V.linksTab(l, "external", false)).querySelectorAll(".lrow .a")].map((a) => a.textContent), ["o"]);
  assert.deepEqual([...frag(V.linksTab(l, "internal", false)).querySelectorAll(".lrow .a")].map((a) => a.textContent), ["a"]);
});

test("long link lists show 50, then a button for the rest", () => {
  const l = page("", manyLinks(62)).links;
  const f = frag(V.linksTab(l, "all", false));
  assert.equal(f.querySelectorAll(".lrow").length, 50);
  assert.equal(f.querySelector("button[data-more]").textContent, "Show 12 more");
  assert.equal(frag(V.linksTab(l, "all", true)).querySelectorAll(".lrow").length, 62);
});

test("a link with no text says so instead of showing a blank row", () => {
  assert.equal(frag(V.linksTab(page("", '<a href="/x"></a>').links, "all", false)).querySelector(".lrow .a").textContent, "No anchor text");
});

test("a page with no links says so", () => {
  assert.ok(txt(V.linksTab(page("", "").links, "all", false)).includes("No links on this page."));
});

/* ---------------------------------------------------------------- Images */
test("the Images tab shows totals, missing alt in red, decoration alt plainly, and real and shown sizes", () => {
  const live = { imgs: [{ src: "https://stridelab.co/img/a.webp", nw: 1200, nh: 800, w: 640, h: 427 }, { src: "https://stridelab.co/img/b.jpg", nw: 0, nh: 0, w: 0, h: 0 }, { src: "https://stridelab.co/img/c.svg", nw: 10, nh: 10, w: 10, h: 10 }] };
  const i = page("", '<img src="/img/a.webp" alt="Brooks" width="640" height="427"><img src="/img/b.jpg"><img src="/img/c.svg" alt="">', live).images;
  const f = frag(V.imagesTab(i, "all", false));
  assert.deepEqual([...f.querySelectorAll(".tile b")].map((b) => b.textContent), ["3", "1", "2"]);
  const rows = [...f.querySelectorAll(".irow")];
  assert.deepEqual(rows.map((r) => r.querySelector(".alt").textContent), ["Brooks", "No alt attribute", "Empty alt, treated as decoration"]);
  assert.ok(rows[1].classList.contains("bad") && !rows[0].classList.contains("bad"));
  assert.ok(rows[0].querySelector(".dm").textContent.startsWith("1200 × 800 · shown 640 × 427"));
  assert.ok(rows[2].querySelector(".dm .tag").textContent.includes("No width or height"));
  const img = rows[0].querySelector("img.thumb");
  assert.equal(img.getAttribute("src"), "https://stridelab.co/img/a.webp");
  assert.equal(img.getAttribute("referrerpolicy"), "no-referrer");
  assert.equal(img.getAttribute("loading"), "lazy");
});

test("the Images filter shows only images missing alt, or only images with no size", () => {
  const i = page("", '<img src="/a.jpg" alt="a" width="1" height="1"><img src="/b.jpg">').images;
  assert.deepEqual([...frag(V.imagesTab(i, "noalt", false)).querySelectorAll(".fn")].map((x) => x.textContent), ["b.jpg"]);
  assert.deepEqual([...frag(V.imagesTab(i, "nosize", false)).querySelectorAll(".fn")].map((x) => x.textContent), ["b.jpg"]);
  assert.ok(frag(V.imagesTab(i, "all", false)).querySelector("button[data-hl=images]"));
});

test("image addresses from the page cannot break out of the markup", () => {
  const i = page("", '<img src="/x.jpg&quot; onerror=&quot;alert(1)" alt="&lt;b&gt;x&lt;/b&gt;">').images;
  const f = frag(V.imagesTab(i, "all", false));
  assert.equal(f.querySelectorAll("[onerror]").length, 0);
  assert.equal(f.querySelector(".alt").textContent, "<b>x</b>");
});

/* ---------------------------------------------------------------- Schema */
test("the Schema tab lists each type, the first one open, with test links for this page and hreflang below", () => {
  const a = page('<script type="application/ld+json">{"@graph":[{"@type":"Article","headline":"<b>X</b>"},{"@type":"FAQPage","mainEntity":[]}]}</script>' +
    '<link rel="alternate" hreflang="en-us" href="' + URL_ + '"><link rel="alternate" hreflang="en-gb" href="/uk/guides/flat-feet">', "");
  const f = frag(V.schemaTab(a.schema, a.hreflang, URL_));
  const blocks = [...f.querySelectorAll("details.sb")];
  assert.deepEqual(blocks.map((d) => d.querySelector("summary b").textContent), ["Article", "FAQPage"]);
  assert.ok(blocks[0].hasAttribute("open") && !blocks[1].hasAttribute("open"));
  assert.ok(blocks[0].querySelector(".json").textContent.includes('"headline": "<b>X</b>"'), "JSON shown as text");
  assert.equal(blocks[0].querySelector(".json b"), null);
  const hrefs = [...f.querySelectorAll("a[data-ext]")].map((x) => x.getAttribute("href"));
  assert.ok(hrefs.includes("https://search.google.com/test/rich-results?url=" + encodeURIComponent(URL_)));
  assert.ok(hrefs.includes("https://validator.schema.org/#url=" + encodeURIComponent(URL_)));
  const langs = [...f.querySelectorAll(".kv")].map((r) => [r.querySelector(".k").textContent, r.querySelector(".v").textContent, r.querySelector(".tag") ? r.querySelector(".tag").textContent : ""]);
  assert.deepEqual(langs, [["en-us", "/guides/flat-feet", "This page"], ["en-gb", "/uk/guides/flat-feet", ""]]);
});

test("schema that is not valid JSON is reported; no schema and no hreflang say so", () => {
  const bad = page('<script type="application/ld+json">{ nope</script>', "");
  assert.ok(txt(V.schemaTab(bad.schema, bad.hreflang, URL_)).includes("1 JSON-LD block isn't valid JSON."));
  const none = page("", "");
  const t = txt(V.schemaTab(none.schema, none.hreflang, URL_));
  assert.ok(t.includes("No structured data on this page."));
  assert.ok(t.includes("No hreflang tags on this page."));
});

/* ---------------------------------------------------------------- Social */
test("the Social tab previews the share card and lists Open Graph and X tags, missing ones in red", () => {
  const s = page('<title>T</title><meta property="og:title" content="Best shoes"><meta property="og:description" content="We ran 400 miles."><meta property="og:image" content="/og.jpg">', "").social;
  const f = frag(V.socialTab(s, "fb"));
  assert.equal(f.querySelector(".share small").textContent, "stridelab.co");
  assert.equal(f.querySelector(".share b").textContent, "Best shoes");
  assert.equal(f.querySelector(".share p").textContent, "We ran 400 miles.");
  assert.equal(f.querySelector(".share img").getAttribute("src"), "https://stridelab.co/og.jpg");
  assert.equal(f.querySelector("button[data-preview].on").getAttribute("data-preview"), "fb");
  const row = (k) => [...f.querySelectorAll(".kv")].find((r) => r.querySelector(".k").textContent === k);
  assert.equal(row("og:site_name").querySelector(".v").textContent, "Not set");
  assert.ok(!row("og:site_name").classList.contains("miss"));
  assert.equal(row("twitter:title").querySelector(".v").textContent, "Not set, uses og:title");
  const missing = frag(V.socialTab(page("<title>T</title>", "").social, "fb"));
  const ogImage = [...missing.querySelectorAll(".kv")].find((r) => r.querySelector(".k").textContent === "og:image");
  assert.ok(ogImage.classList.contains("miss"));
  assert.equal(ogImage.querySelector(".v").textContent, "Missing");
  assert.ok(missing.querySelector(".share .noimg"), "no image shows an empty frame, not a broken image");
});

test("the X preview shows the image with the domain and title only", () => {
  const f = frag(V.socialTab(page('<meta property="og:title" content="Best shoes"><meta property="og:description" content="D">', "").social, "x"));
  assert.ok(f.querySelector(".share.x"));
  assert.equal(f.querySelector(".share p"), null);
  assert.equal(f.querySelector("button[data-preview].on").getAttribute("data-preview"), "x");
});

/* ---------------------------------------------------------------- Tools */
test("quick links point at this site's robots.txt and sitemap and at outside tools for this page, all in new tabs", () => {
  const f = frag(V.quickLinks("https://www.stridelab.co/guides/x?y=1"));
  const hrefs = [...f.querySelectorAll("a")].map((a) => a.getAttribute("href"));
  assert.deepEqual(hrefs, [
    "https://www.stridelab.co/robots.txt",
    "https://www.stridelab.co/sitemap.xml",
    "https://pagespeed.web.dev/analysis?url=" + encodeURIComponent("https://www.stridelab.co/guides/x?y=1"),
    "https://search.google.com/test/rich-results?url=" + encodeURIComponent("https://www.stridelab.co/guides/x?y=1"),
    "https://www.google.com/search?q=" + encodeURIComponent("site:stridelab.co"),
    "https://web.archive.org/web/*/" + encodeURIComponent("https://www.stridelab.co/guides/x?y=1"),
  ]);
  assert.ok([...f.querySelectorAll("a")].every((a) => a.getAttribute("target") === "_blank" && a.getAttribute("rel") === "noopener noreferrer"));
});

test("the note about keyword and backlink data names no price and promises nothing", () => {
  const t = txt(V.later());
  assert.ok(t.includes("Keyword and backlink data"));
  assert.ok(!/\$|Pro\b|unlock|buy/i.test(t), t);
});
