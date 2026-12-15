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
