// AI search visibility signals: checked dates as dateModified, linked guide sources, the brand's
// Organization identity and the homepage H1. Run: node creator-tools/ai-visibility.test.js
const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("fs");
const os = require("os");
const path = require("path");
const site = require("./build-tools.js");
const suite = require("../pages/seo-suite.js");

const ldOf = (html) => [...html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)].map((m) => JSON.parse(m[1]));
const label = Object.fromEntries(suite.CATEGORIES.map(([k, l]) => [k, l]));
const suitePage = (slug) => { const t = suite.TOOLS.find((x) => x.slug === slug); return suite.page(t, label[t.cat]); };

test("checkedIso reads the month a guide was checked, never inventing a day", () => {
  assert.equal(site.checkedIso({ guideUpdated: "October 2026" }), "2026-10");
  assert.equal(site.checkedIso({ guideUpdated: "December 2026 against RFC 9110" }), "2026-12");
  assert.equal(site.checkedIso({ guideUpdated: "December 2026", checkedOn: "2026-12-20" }), "2026-12-20");
  assert.equal(site.checkedIso({ guideUpdated: "Soon" }), null);
  assert.equal(site.checkedIso({ checkedOn: "20 Dec 2026" }), null);
  assert.equal(site.checkedIso({}), null);
});

test("webPageLd stays unchanged for existing callers and adds dateModified and citation on request", () => {
  const plain = site.webPageLd("A", "https://x/", "d");
  assert.equal("dateModified" in plain, false);
  assert.equal("citation" in plain, false);
  const rich = site.webPageLd("A", "https://x/", "d", { dateModified: "2026-12", sources: [{ name: "RFC 9110", url: "https://www.rfc-editor.org/rfc/rfc9110" }] });
  assert.equal(rich.dateModified, "2026-12");
  assert.deepEqual(rich.citation, [{ "@type": "CreativeWork", name: "RFC 9110", url: "https://www.rfc-editor.org/rfc/rfc9110" }]);
});

test("guideSourcesOf keeps only named http(s) links", () => {
  const t = { guideSources: [{ name: "Ok", url: "https://a/" }, { name: "Bad", url: "javascript:alert(1)" }, { url: "https://b/" }, null] };
  assert.deepEqual(site.guideSourcesOf(t), [{ name: "Ok", url: "https://a/" }]);
});

test("authorBox links sources, escapes them, and is unchanged without them", () => {
  assert.equal(site.authorBox("Guide by", "October 2026").includes("author-sources"), false);
  const html = site.authorBox("Guide by", "October 2026", [{ name: 'A "B" & <C>', url: "https://a/?x=1&y=2" }]);
  assert.match(html, /<p class="author-sources">Sources: <a href="https:\/\/a\/\?x=1&amp;y=2" rel="noopener" target="_blank">A &quot;B&quot; &amp; &lt;C&gt;<\/a><\/p>/);
});

test("an SEO tool with a checked date and sources gets dateModified, citation and visible links", () => {
  const html = suitePage("redirect-chain-checker");
  const page = ldOf(html).find((x) => x["@type"] === "WebPage");
  assert.equal(page.dateModified, "2026-12");
  assert.ok(page.citation.some((c) => c.url === "https://www.rfc-editor.org/rfc/rfc9110"));
  assert.match(html, /class="author-sources">Sources: <a href="https:\/\/developers\.google\.com\/search\/docs\/crawling-indexing\/301-redirects"/);
});

test("an SEO tool with no checked date gets no dateModified at all", () => {
  // Every tool now carries a checked date, so test an undated copy of one.
  const t = Object.assign({}, suite.TOOLS[0]);
  delete t.guideUpdated; delete t.checkedOn; delete t.guideSources;
  const page = ldOf(suite.page(t, label[t.cat])).find((x) => x["@type"] === "WebPage");
  assert.equal("dateModified" in page, false, t.slug);
  assert.equal("citation" in page, false, t.slug);
});

test("every SEO tool page that shows a checked month carries the same month in dateModified", () => {
  for (const t of suite.TOOLS.filter((x) => x.guideUpdated)) {
    const page = ldOf(suite.page(t, label[t.cat])).find((x) => x["@type"] === "WebPage");
    assert.equal(page.dateModified, site.checkedIso(t), t.slug);
    assert.match(page.dateModified, /^\d{4}-\d{2}(-\d{2})?$/, t.slug);
  }
});

test("creator tool pages carry dateModified from their guide, and the monetization checker cites YouTube Help", () => {
  const out = fs.mkdtempSync(path.join(os.tmpdir(), "pa-ld-"));
  try {
    site.buildInto(out);
    const read = (slug) => fs.readFileSync(path.join(out, slug, "index.html"), "utf8");
    const money = ldOf(read("youtube-monetization-checker")).find((x) => x["@type"] === "WebPage");
    assert.match(money.dateModified, /^2026-\d{2}$/);
    assert.ok(money.citation.some((c) => c.url === "https://support.google.com/youtube/answer/72851"));
    const dated = site.tools.filter((t) => t.guideUpdated);
    assert.ok(dated.length >= 80, "expected most creator tools to have a checked date, got " + dated.length);
    for (const t of dated) assert.equal(ldOf(read(t.slug)).find((x) => x["@type"] === "WebPage").dateModified, site.checkedIso(t), t.slug);
  } finally {
    fs.rmSync(out, { recursive: true, force: true });
  }
});

test("homepage Organization names the brand's own profiles, a description and founding year; the H1 covers SEO tools", () => {
  const html = site.homePage([]);
  const org = ldOf(html).find((x) => x["@type"] === "Organization");
  assert.deepEqual(org.sameAs, site.ORG_SAME_AS);
  assert.equal(org.sameAs.some((u) => /linkedin\.com\/in\/|github\.com\/nasiruddin-ai$/.test(u)), false, "personal profiles belong to the founder's Person");
  assert.equal(org.foundingDate, "2026");
  const seo = site.seoToolTotal();
  assert.ok(seo > 200, "SEO tool total " + seo);
  assert.equal(org.description, site.ORG_DESCRIPTION(site.tools.length, seo));
  assert.match(html, /<h1>Free YouTube SEO, Creator &amp; Website SEO Tools<\/h1>/);
  assert.match(html, new RegExp(`<a href="seo-tools/">${seo} free SEO tools</a> for websites`));
});

test("the Chrome Web Store description states the site's current tool counts", () => {
  // The store text is pasted by hand into the developer console; this keeps the copy in the repo honest.
  const listing = fs.readFileSync(path.join(__dirname, "..", "chrome-extension", "STORE-LISTING.md"), "utf8");
  assert.ok(listing.includes(`${site.tools.length} creator tools`), `STORE-LISTING.md should say "${site.tools.length} creator tools"`);
  assert.ok(listing.includes(`${site.seoToolTotal()} SEO tools`), `STORE-LISTING.md should say "${site.seoToolTotal()} SEO tools"`);
  assert.equal(/\d+\+ (more )?(creator )?tools/.test(listing), false, 'no vague "40+ tools" counts');
});

test("server.json fits the MCP Registry schema limits and names the brand", () => {
  const server = JSON.parse(fs.readFileSync(path.join(__dirname, "..", "server.json"), "utf8"));
  assert.ok(server.description.length <= 100, "registry maxLength is 100, got " + server.description.length);
  assert.ok(server.title.length <= 100);
  assert.match(server.version, /^\d+\.\d+\.\d+$/);
  assert.match(server.description, /^Passive Array: /, "the name travels with its category, since 'passive array' is also a radar term");
});
