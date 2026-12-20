const test = require("node:test");
const assert = require("node:assert/strict");
const suite = require("../pages/seo-suite.js");
const { esc } = require("../creator-tools/build-tools.js");
const { TOOLS, CATEGORIES } = suite;
const label = Object.fromEntries(CATEGORIES.map(([k, l]) => [k, l]));
const render = (t) => suite.page(t, label[t.cat]);

test("relatedFor returns up to 8 same-category neighbours, never the tool itself", () => {
  for (const t of TOOLS) {
    const r = suite.relatedFor(t);
    const mates = TOOLS.filter((o) => o.cat === t.cat && o !== t).length;
    assert.equal(r.length, Math.min(8, mates), t.slug);
    assert.ok(r.every((o) => o.cat === t.cat && o !== t), t.slug);
    assert.equal(new Set(r).size, r.length, t.slug + " has duplicates");
  }
});

test("relatedFor wraps: first and last tools of a category get both neighbours", () => {
  const cat = TOOLS.filter((t) => t.cat === "technical");
  const first = cat[0], last = cat[cat.length - 1];
  assert.deepEqual(suite.relatedFor(first).slice(0, 2), [cat[1], last]);
  assert.deepEqual(suite.relatedFor(last).slice(0, 2), [first, cat[cat.length - 2]]);
});

test("every SEO tool page is linked from at least 4 other SEO tool pages", () => {
  const inl = Object.fromEntries(TOOLS.map((t) => [t.slug, 0]));
  for (const t of TOOLS) for (const m of render(t).matchAll(/href="\.\.\/([a-z0-9-]+)\/"/g)) if (m[1] in inl && m[1] !== t.slug) inl[m[1]]++;
  const weak = Object.entries(inl).filter(([, n]) => n < 4);
  assert.deepEqual(weak, []);
});

test("tool page: no sibling chip row, related cards carry each neighbour's lead, link to hub category", () => {
  const t = TOOLS.find((x) => x.slug === "redirect-chain-checker");
  const html = render(t);
  assert.ok(!html.includes('class="siblings"'));
  for (const o of suite.relatedFor(t)) assert.ok(html.includes(esc(o.lead)), "lead of " + o.slug);
  assert.ok(html.includes('href="../seo-tools/#technical"'));
});

test("SEO tool pages drop the gradient 'Free, no sign-up' card", () => {
  const html = render(TOOLS.find((x) => x.slug === "redirect-chain-checker"));
  assert.ok(!html.includes("ga-cta"));
});

const fs = require("node:fs");
const path = require("node:path");
const { JSDOM } = require("jsdom");

test("example button appears exactly when exampleOf returns a sample", () => {
  for (const t of TOOLS) {
    const has = render(t).includes("data-example");
    assert.equal(has, suite.exampleOf(t) !== null, t.slug);
    if (!t.button || typeof t.mount === "function") assert.equal(has, false, t.slug);
  }
});

test("exampleOf: first sample of an array; null when a sample uses a file field", () => {
  const arr = TOOLS.find((t) => Array.isArray(t.test) && t.button && !t.mount);
  if (arr) assert.equal(suite.exampleOf({ ...arr, test: arr.test }), suite.exampleOf({ ...arr, test: arr.test[0] }));
  const fileTool = { ...TOOLS.find((t) => t.slug === "search-console-export-analyzer") };
  delete fileTool.example;
  assert.equal(suite.exampleOf(fileTool), null);
});

test("clicking Try an example fills the form from the sample and runs the tool", async () => {
  const t = TOOLS.find((x) => x.slug === "redirect-map-builder");
  const dom = new JSDOM(render(t).replace(/<script[^>]*src=[^>]*><\/script>/g, ""), { runScripts: "outside-only", url: "https://passivearray.com/redirect-map-builder/" });
  const w = dom.window;
  w.fetch = () => Promise.resolve({ json: () => Promise.resolve({}) });
  for (const f of ["kit.js", "tools/technical.js", "engine.js"]) w.eval(fs.readFileSync(path.join(__dirname, f), "utf8"));
  w.document.querySelector("[data-example]").click();
  assert.equal(w.document.querySelector('[name="old"]').value, t.test.old);
  assert.equal(w.document.querySelector('[name="neu"]').value, t.test.neu);
  await new Promise((r) => setTimeout(r, 50));
  assert.ok(w.document.querySelector("[data-suite-out]").children.length > 0, "tool ran and rendered");
});

const site = require("../creator-tools/build-tools.js");
const ldOf = (html) => [...html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)].map((m) => JSON.parse(m[1]));

test("every SEO tool page has a free WebApplication with no rating", () => {
  for (const t of TOOLS) {
    const app = ldOf(render(t)).find((x) => x["@type"] === "WebApplication");
    assert.ok(app, t.slug);
    assert.equal(app.offers.price, "0");
    assert.equal(app.applicationCategory, "BusinessApplication");
    assert.equal(app.url, "https://passivearray.com/" + t.slug + "/");
    assert.ok(!("aggregateRating" in app));
  }
});

test("toolAppLd survives quotes, ampersands and angle brackets", () => {
  const ld = site.toolAppLd({ name: 'A "B" & <C>', url: "https://x/", description: "d & e", category: "BusinessApplication" });
  const out = site.ldScripts(ld);
  assert.doesNotThrow(() => JSON.parse(out.replace(/^<script[^>]*>|<\/script>$/g, "")));
  assert.ok(!out.slice(30, -9).includes("<"));
});

const { llmsTxt } = require("../pages/llms-txt.js");
const webTools = site.WEB_TOOLS.filter(([href]) => href !== "seo-tools/");
const llms = () => llmsTxt({ site, tools: site.tools, posts: [], categories: [], seoTools: TOOLS, seoCategories: CATEGORIES, webTools });

test("llms.txt lists every SEO tool and original web tool once with its own URL", () => {
  const out = llms();
  for (const t of TOOLS) assert.equal(out.split("(https://passivearray.com/" + t.slug + "/)").length - 1, 1, t.slug);
  for (const [href] of webTools) assert.equal(out.split("(https://passivearray.com/" + href + ")").length - 1, 1, href);
  assert.match(out, /^## SEO tools$/m);
  assert.match(out, /^### Most used$/m);
  assert.ok(out.includes("(https://passivearray.com/seo-tools/)"));
});

test("llms.txt states both counts and drops the old single count", () => {
  const out = llms();
  assert.ok(out.includes("All " + site.tools.length + " creator tools and " + (TOOLS.length + webTools.length) + " SEO tools are free"));
  assert.ok(!out.includes("- All " + site.tools.length + " tools are free"));
});

test("llms.txt tool lines are single lines starting with '- ['", () => {
  const lines = llms().split("\n").filter((l) => l.includes("](https://passivearray.com/"));
  assert.ok(lines.every((l) => l.startsWith("- [") || l.startsWith("Categories:")));
});

test("llms.txt collapses whitespace inside a tool name or lead", () => {
  const odd = [{ slug: "odd-tool", cat: CATEGORIES[0][0], name: "Odd\n  Tool", lead: "Line one\n\nline  two" }];
  const out = llmsTxt({ site, tools: site.tools, posts: [], categories: [], seoTools: odd, seoCategories: CATEGORIES, webTools: [] });
  assert.ok(out.includes("- [Odd Tool](https://passivearray.com/odd-tool/): Line one line two\n"));
});

const DEEP = [
  "http-status-code-checker", "redirect-chain-checker", "broken-link-checker", "sitemap-url-extractor", "on-page-seo-checker",
  "pagespeed-checker", "core-web-vitals-checker", "image-compressor", "webp-converter", "word-counter",
  "dns-record-lookup", "whois-lookup", "ssl-certificate-checker", "cms-detector", "google-autocomplete-keyword-tool",
  "faq-schema-generator", "schema-validator", "ai-crawler-access-checker", "llms-txt-generator", "search-console-export-analyzer",
  "character-counter", "qr-code-generator", "what-is-my-ip", "meta-description-generator", "mx-lookup",
  "text-summarizer", "grammar-checker", "amazon-keyword-tool", "image-resizer", "favicon-generator",
  "case-converter", "table-of-contents-generator", "headline-analyzer", "html-to-text-converter", "lorem-ipsum-generator",
  "subdomain-finder", "coordinates-finder", "passive-voice-checker", "faq-generator", "link-extractor",
  "domain-expiry-checker", "markdown-to-html-converter", "sitemap-finder", "percentage-change-calculator", "bulk-url-opener",
];
const guideText = (t) => { const g = t.guide || {}; return [].concat(g.about || [], g.how || [], ...(g.sections || []).map((s) => [s.h].concat(s.p || [], s.list || [])), ...(g.faq || []).map((f) => f)).join(" "); };
const shingles = (s) => { const w = s.toLowerCase().replace(/[^a-z0-9 ]+/g, " ").split(/\s+/).filter(Boolean), out = new Set(); for (let i = 0; i + 5 <= w.length; i++) out.add(w.slice(i, i + 5).join(" ")); return out; };

test("priority tools have full guides", () => {
  for (const slug of DEEP) {
    const t = TOOLS.find((x) => x.slug === slug);
    const g = t.guide;
    assert.ok(guideText(t).split(/\s+/).length >= 600, slug + " under 600 words");
    assert.ok(g.how && g.how.length >= 3 && g.how.length <= 6, slug + " how");
    assert.ok(g.sections && g.sections.length >= 2 && g.sections.length <= 3, slug + " sections");
    assert.equal(g.faq.length, 5, slug + " faq");
    assert.match(t.guideUpdated || "", /^December 2026 against /, slug + " guideUpdated");
    assert.ok(!/[—<>]/.test(guideText(t)), slug + " has an em dash or markup");
    assert.ok(render(t).includes('class="author-box"'), slug + " author box");
  }
});

test("priority guides do not repeat each other", () => {
  const sh = DEEP.map((s) => shingles(guideText(TOOLS.find((x) => x.slug === s))));
  for (let i = 0; i < sh.length; i++) for (let j = i + 1; j < sh.length; j++) {
    let n = 0; for (const x of sh[i]) if (sh[j].has(x)) n++;
    assert.ok(n / (sh[i].size + sh[j].size - n) < 0.08, DEEP[i] + " vs " + DEEP[j]);
  }
});

test("llms.txt summary covers the SEO tools and scopes the live-data claim", () => {
  const out = llms();
  assert.ok(out.includes("free SEO tools for website owners"));
  assert.ok(out.includes("SEO tools that check a site fetch"));
  assert.ok(out.includes("[All creator tools]"));
});

test("tool pages keep the category name as written", () => {
  const t = TOOLS.find((o) => o.slug === "redirect-chain-checker");
  const html = render(t);
  assert.ok(html.includes("<h2>More tools in " + esc(label[t.cat]) + "</h2>"));
  assert.ok(html.includes("All tools in " + esc(label[t.cat])));
  assert.ok(!html.includes("Related "));
});

test("the Search Console tools render a working Try an example button", () => {
  for (const slug of ["search-console-export-analyzer", "brand-vs-non-brand-traffic-splitter", "ctr-curve-builder"]) {
    const t = TOOLS.find((o) => o.slug === slug);
    assert.ok(render(t).includes("data-example"), slug);
    assert.ok(suite.exampleOf(t).paste, slug + " example fills the paste field");
  }
});

test("guide text is escaped and only http(s) Markdown links become anchors", () => {
  assert.equal(suite.rich('a < b & "c"'), "a &lt; b &amp; &quot;c&quot;");
  assert.equal(suite.rich("See [RFC 7505](https://www.rfc-editor.org/rfc/rfc7505)."), 'See <a href="https://www.rfc-editor.org/rfc/rfc7505" rel="noopener">RFC 7505</a>.');
  assert.equal(suite.rich("[x](javascript:alert(1))"), "[x](javascript:alert(1))");
  assert.ok(!suite.rich('[x](https://e.com/"onmouseover=1)').includes('"onmouseover'));
});

test("guide sections can carry a table and text after it, rendered on the page", () => {
  const t = { ...TOOLS.find((x) => x.slug === "character-counter") };
  t.guide = { about: ["A"], sections: [{ h: "Sec", p: ["Intro"], table: { head: ["K", "V"], rows: [["<b>", "[Doc](https://example.com/doc)"]] }, after: ["Then"] }], faq: [["Q", "[A](https://example.com/a)"]] };
  const g = suite.guideOf(t);
  assert.deepEqual(g.guide[1].table.rows, [["&lt;b&gt;", '<a href="https://example.com/doc" rel="noopener">Doc</a>']]);
  assert.deepEqual(g.guide[1].after, ["Then"]);
  const html = render(t);
  assert.ok(html.includes('<td>&lt;b&gt;</td><td><a href="https://example.com/doc" rel="noopener">Doc</a></td>'));
  assert.ok(html.includes("<p>Then</p>"));
  const faq = html.split("<script type=\"application/ld+json\">").find((b) => b.includes("FAQPage")).split("</script>")[0];
  assert.ok(faq.includes("\"text\":\"A\""), faq);
  assert.ok(!/href|\\u003ca/i.test(faq), "FAQ schema keeps plain text");
});
