# SEO Tool Pages Quality Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Make the 225 SEO suite pages stronger for search and AI assistants: better internal links, a working example on load, WebApplication schema, an llms.txt that lists them, and full guides for the 20 priority tools.

**Architecture:** All page markup comes from `pages/seo-suite.js` (build time, Node) using helpers in `creator-tools/build-tools.js`; browser behaviour lives in `seo-suite/engine.js`; tool content lives in `seo-suite/tools/<category>.js`. New tests use Node's built-in runner (`node --test`) in one file, `seo-suite/pages.test.js`, which renders pages in-process.

**Tech Stack:** Node 24 (CommonJS), plain ES5-style browser JS, jsdom (already a devDependency), `node:test` + `node:assert/strict`.

**Spec:** `docs/superpowers/specs/2026-12-15-seo-tool-pages-quality-design.md`

## Global Constraints

- Never edit or stage `creator-tools/public/shared.css` or `creator-tools/public/shared.js` (the owner has uncommitted work there). Commit with explicit paths only: `git add -- <paths>` then `git commit -m "..." -- <paths>`.
- New CSS for SEO pages goes in the `CSS` constant in `pages/seo-suite.js`, using only existing tokens: `--line`, `--teal`, `--muted`, `--bg`, `--text`, `--soft`.
- Browser code (`seo-suite/engine.js`, `seo-suite/tools/*.js`) stays ES5-style: `var`, `function`, no arrow functions, no `require`, no DOM access at load time inside tool files.
- No invented figures: no `aggregateRating`, no made-up statistics, percentages or search volumes. A claim about how Google, Bing or a browser behaves appears only if the vendor's own documentation says it; if unsure, leave the claim out.
- Guide text is plain text (it is HTML-escaped): no HTML tags, no Markdown, no em dashes (—). Match the spelling already used in the same tool file. Voice: plain, direct, second person, no marketing words ("powerful", "ultimate", "seamless", "unlock", "boost").
- After every task: `node --test seo-suite/pages.test.js` passes and `node seo-suite/test.js --offline` still reports `0 failed`.
- Do not run `node build.js` before Task 9 (it rewrites `sitemap-dates.json`).

## Review Focus

- A tool first or last in its category: the related ring must wrap, so it still gets neighbours on both sides and still receives inlinks (test in Task 1).
- A tool whose `test` is an array of samples: "Try an example" uses the first sample (test in Task 2).
- A sample containing a checkbox value or a file field: checkboxes set `checked`; a sample with any file-type field gets no example button at all (tests in Task 2).
- Custom-UI tools (`mount()`) and live tools (no `button`): no example button (test in Task 2).
- Tool names or leads containing `&`, quotes or `<`: JSON-LD stays valid JSON, llms.txt lines stay one line each (tests in Tasks 3 and 4).

---

### Task 1: Related-tool ring, card grid and calmer page layout

**Files:**
- Modify: `pages/seo-suite.js`
- Modify: `creator-tools/build-tools.js` (`guideHtml` only)
- Create: `seo-suite/pages.test.js`

**Interfaces:**
- Produces: `relatedFor(t, n = 8) -> Tool[]` and `page(t, catLabel) -> string` exported from `pages/seo-suite.js` (add both to `module.exports` next to `buildInto, TOOLS, CATEGORIES`). `guideOf(t)` now also returns `guideUpdated` (from `t.guideUpdated`) and `cta: false`. `guideHtml(t)` in build-tools omits the `ga-cta` "Free, no sign-up" box when `t.cta === false` (other boxes unchanged).

- [ ] **Step 1: Write the failing tests** in `seo-suite/pages.test.js`

```js
const test = require("node:test");
const assert = require("node:assert/strict");
const suite = require("../pages/seo-suite.js");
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
  for (const o of suite.relatedFor(t)) assert.ok(html.includes(o.lead.replace(/&/g, "&amp;")), "lead of " + o.slug);
  assert.ok(html.includes('href="../seo-tools/#technical"'));
});

test("SEO tool pages drop the gradient 'Free, no sign-up' card", () => {
  const html = render(TOOLS.find((x) => x.slug === "redirect-chain-checker"));
  assert.ok(!html.includes("ga-cta"));
});
```

- [ ] **Step 2: Run tests to verify they fail**

Run: `node --test seo-suite/pages.test.js`
Expected: FAIL (`suite.relatedFor is not a function`, `suite.page is not a function`).

- [ ] **Step 3: Implement**

In `pages/seo-suite.js`:
- `relatedFor(t, n = 8)`: list = `TOOLS.filter((o) => o.cat === t.cat)` in registration order; from the tool's index `i`, take `i+1, i-1, i+2, i-2, ...` modulo the list length, skipping the tool itself and repeats, until `n` or the list is exhausted.
- In `page()`: delete the `<div class="siblings">…</div>` line. Replace the `related-posts` section with `<section class="card su-related"><h2>Related ${catLabel lowercased} tools</h2><div class="su-grid">` + one `<a href="../<slug>/"><b>name</b><span>lead</span></a>` per `relatedFor(t)` + `</div><p class="note"><a href="../seo-tools/#${t.cat}">All ${catLabel lowercased} tools</a> · <a href="../seo-tools/">All ${TOOLS.length} free SEO tools</a></p></section>`. Escape name and lead with `esc`.
- CSS: change the three `.su-hub .su-grid…` rules so they apply to `.su-grid` anywhere (keep the hub's `margin-top`); add `.su-related{margin-top:16px}`.
- `guideOf(t)` returns `{ guide, faq, guideUpdated: t.guideUpdated, cta: false }`.

In `creator-tools/build-tools.js` `guideHtml`: render the `<div class="ga-box ga-cta"><b>Free, no sign-up</b>…</div>` line only when `t.cta !== false`.

- [ ] **Step 4: Run tests to verify they pass**

Run: `node --test seo-suite/pages.test.js` then `node seo-suite/test.js --offline`
Expected: all pass; suite test ends `0 failed`.

- [ ] **Step 5: Commit**

```bash
git add -- seo-suite/pages.test.js pages/seo-suite.js creator-tools/build-tools.js
git commit -m "Link every SEO tool from its category neighbours and calm the page layout" -- seo-suite/pages.test.js pages/seo-suite.js creator-tools/build-tools.js
```

---

### Task 2: "Try an example" on button tools

**Files:**
- Modify: `pages/seo-suite.js` (`formHtml`)
- Modify: `seo-suite/engine.js`
- Modify: `seo-suite/pages.test.js`

**Interfaces:**
- Consumes: `page(t, catLabel)` from Task 1.
- Produces: `exampleOf(t) -> object | null` exported from `pages/seo-suite.js`: the sample (`t.test`, or `t.test[0]` when an array) when `t.button` is set, `t.mount` is not a function, the sample is non-empty, and every key of the sample names a field whose `type` is not `"file"`; otherwise `null`. The button markup is `<button type="button" class="btn ghost" data-example>Try an example</button>`, placed right after the run button.

- [ ] **Step 1: Write the failing tests** (append to `seo-suite/pages.test.js`)

```js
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
  const fileTool = TOOLS.find((t) => t.slug === "search-console-export-analyzer");
  assert.equal(suite.exampleOf(fileTool), null);
});

test("clicking Try an example fills the form from the sample and runs the tool", async () => {
  const t = TOOLS.find((x) => x.slug === "redirect-map-builder");
  const dom = new JSDOM(render(t).replace(/<script[^>]*src=[^>]*><\/script>/g, ""), { runScripts: "outside-only", url: "https://passivearray.com/redirect-map-builder/" });
  const w = dom.window;
  for (const f of ["kit.js", "tools/technical.js", "engine.js"]) w.eval(fs.readFileSync(path.join(__dirname, f), "utf8"));
  w.document.querySelector("[data-example]").click();
  assert.equal(w.document.querySelector('[name="old"]').value, t.test.old);
  assert.equal(w.document.querySelector('[name="neu"]').value, t.test.neu);
  await new Promise((r) => setTimeout(r, 50));
  assert.ok(w.document.querySelector("[data-suite-out]").children.length > 0, "tool ran and rendered");
});
```

- [ ] **Step 2: Run tests to verify they fail**

Run: `node --test seo-suite/pages.test.js`
Expected: FAIL (`suite.exampleOf is not a function`).

- [ ] **Step 3: Implement**
- `pages/seo-suite.js`: add `exampleOf(t)` per the Interfaces block; in `formHtml`, after the run button, print the example button when `exampleOf(t)` is not null. Export `exampleOf`.
- `seo-suite/engine.js`: on click of `[data-example]`, compute the sample the same way (array → first element), set each named form control: checkbox → `checked = !!value`, otherwise `value = String(value)`; then call `run(true)`. Do nothing if the tool has no `test`.

- [ ] **Step 4: Run tests to verify they pass**

Run: `node --test seo-suite/pages.test.js` then `node seo-suite/test.js --offline`
Expected: all pass; `0 failed`.

- [ ] **Step 5: Commit**

```bash
git commit -m "Add Try an example to SEO tools with a sample input" -- pages/seo-suite.js seo-suite/engine.js seo-suite/pages.test.js
```

---

### Task 3: WebApplication structured data on every tool page

**Files:**
- Modify: `creator-tools/build-tools.js` (new `toolAppLd`, used in `jsonLd`, exported)
- Modify: `pages/seo-suite.js` (`page()` jsonld)
- Modify: `seo-suite/pages.test.js`

**Interfaces:**
- Produces: `toolAppLd({ name, url, description, category }) -> object`, exported from `creator-tools/build-tools.js`, returning exactly:
  `{ "@context": "https://schema.org", "@type": "WebApplication", name, url, description, applicationCategory: category, operatingSystem: "Any (runs in a web browser)", browserRequirements: "Requires JavaScript", isAccessibleForFree: true, offers: { "@type": "Offer", price: "0", priceCurrency: "USD" }, publisher: { "@type": "Organization", name: BRAND, url: SITE + "/" } }`.
- SEO tool pages pass `category: "BusinessApplication"`; creator tool pages (`jsonLd(t, url)`) pass `"MultimediaApplication"` with `t.name`, `url`, `t.short`.

- [ ] **Step 1: Write the failing tests** (append)

```js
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
```

- [ ] **Step 2: Run tests to verify they fail**

Run: `node --test seo-suite/pages.test.js`
Expected: FAIL (`site.toolAppLd is not a function`).

- [ ] **Step 3: Implement** `toolAppLd` in `creator-tools/build-tools.js` next to `webPageLd`; add it to `module.exports`; in `jsonLd(t, url)` include `toolAppLd({ name: t.name, url, description: t.short, category: "MultimediaApplication" })` in the emitted list. In `pages/seo-suite.js` `page()`, `jsonld` becomes the array `[pageLd, appLd]` plus `faqLd` when there is an FAQ.

- [ ] **Step 4: Run tests to verify they pass**

Run: `node --test seo-suite/pages.test.js` then `node seo-suite/test.js --offline`
Expected: all pass; `0 failed`.

- [ ] **Step 5: Commit**

```bash
git commit -m "Declare every tool page a free WebApplication in JSON-LD" -- creator-tools/build-tools.js pages/seo-suite.js seo-suite/pages.test.js
```

---

### Task 4: llms.txt lists the SEO tools

**Files:**
- Modify: `pages/llms-txt.js`
- Modify: `build.js` (the `llms.llmsTxt({...})` call at line ~340)
- Modify: `seo-suite/pages.test.js`

**Interfaces:**
- Consumes: `TOOLS`, `CATEGORIES` from `pages/seo-suite.js` (`seoSuite` is already required in `build.js` at line ~161).
- Produces: `llmsTxt({ site, tools, posts, categories, seoTools = [], seoCategories = [], webTools = [] })`. `webTools` is `site.WEB_TOOLS` minus the `"seo-tools/"` entry (16 `[href, name, desc]` rows: the original web tools such as `meta-tag-checker/`). Let `N = seoTools.length + webTools.length` (241 today; the same total the `/seo-tools/` hub prints). When `seoTools` is non-empty the output:
  - replaces the first fact with: `- All <tools.length> creator tools and <N> SEO tools are free and need no sign-up.` followed by the existing sentence `Earnings and pricing tools return a range, not a single number, because real rates vary by audience country, niche and format.` on the same line;
  - adds `line("/seo-tools/", "All SEO tools", "<N> checkers, generators, lookups and calculators for website owners")` to "Start here";
  - adds, after the creator platform sections and before "## Research", `## SEO tools`, a blank line, the paragraph `Free tools for website owners. Some run in the browser; live checks fetch the page you enter or a free public source at the moment you ask. Nothing is stored.`, a blank line, then `### Most used` with one `line("/" + href, name, desc)` per `webTools` row, then per category with tools: `### <label>`, blank line, one `line("/" + slug + "/", name, lead)` per tool, blank line.
- Each tool line must stay on one line: collapse any whitespace run in name or lead to a single space.

- [ ] **Step 1: Write the failing tests** (append)

```js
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
```

- [ ] **Step 2: Run tests to verify they fail**

Run: `node --test seo-suite/pages.test.js`
Expected: FAIL on the `## SEO tools` assertion.

- [ ] **Step 3: Implement** in `pages/llms-txt.js` per the Interfaces block, and pass `seoTools: seoSuite.TOOLS, seoCategories: seoSuite.CATEGORIES, webTools: site.WEB_TOOLS.filter(([href]) => href !== "seo-tools/")` from `build.js`.

- [ ] **Step 4: Run tests to verify they pass**

Run: `node --test seo-suite/pages.test.js`
Expected: all pass.

- [ ] **Step 5: Commit**

```bash
git commit -m "List all SEO tools in llms.txt for AI assistants" -- pages/llms-txt.js build.js seo-suite/pages.test.js
```

---

### Tasks 5-8: Full guides for the 20 priority tools

Each of Tasks 5-8 is the same shape, for five tools. Task 5 also adds the shared test.

| Task | File(s) | Tools (slugs) |
|---|---|---|
| 5 | `seo-suite/tools/technical.js`, `seo-suite/tools/onpage.js` | http-status-code-checker, redirect-chain-checker, broken-link-checker, sitemap-url-extractor, on-page-seo-checker |
| 6 | `seo-suite/tools/speed.js`, `seo-suite/tools/content.js` | pagespeed-checker, core-web-vitals-checker, image-compressor, webp-converter, word-counter |
| 7 | `seo-suite/tools/domain.js`, `seo-suite/tools/keywords.js` | dns-record-lookup, whois-lookup, ssl-certificate-checker, cms-detector, google-autocomplete-keyword-tool |
| 8 | `seo-suite/tools/schema.js`, `seo-suite/tools/ai.js`, `seo-suite/tools/calc.js` | faq-schema-generator, schema-validator, ai-crawler-access-checker, llms-txt-generator, search-console-export-analyzer |

**Interfaces:**
- Consumes: `guideOf` passes `guideUpdated` through (Task 1); `guide.sections` items are `{ h, p: [string], list?: [string] }`.
- Per tool, the `guide` object ends up with: `about` (keep and improve the existing paragraphs), `how` (3-6 steps that match the tool's real fields and button), `sections` (2 or 3, each specific to this tool, for example "How to read the result", "Common problems and how to fix them", "<this tool> vs <related check>"), `faq` (exactly 5 entries: keep good existing ones, add new), and on the tool object `guideUpdated: "December 2026 against <named official documentation>"` (for example "Google Search Central documentation" or "the WHATWG HTML standard"), naming only documentation the guide's claims actually rest on.
- Read the tool's `run()` before writing: the guide must describe what this tool actually does and shows, field names and button label included. Do not describe features it does not have.

- [ ] **Step 1 (Task 5 only): add the failing shared test** (append to `seo-suite/pages.test.js`)

```js
const DEEP = [
  "http-status-code-checker", "redirect-chain-checker", "broken-link-checker", "sitemap-url-extractor", "on-page-seo-checker",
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
```

- [ ] **Step 1 (Tasks 6-8): extend `DEEP`** with this task's five slugs (append to the array).

- [ ] **Step 2: Run tests to verify they fail**

Run: `node --test seo-suite/pages.test.js`
Expected: FAIL in "priority tools have full guides" for this task's slugs.

- [ ] **Step 3: Write the five guides** in the files listed, per the Interfaces block and the Global Constraints on claims and style.

- [ ] **Step 4: Run tests to verify they pass**

Run: `node --test seo-suite/pages.test.js` then `node seo-suite/test.js --offline`
Expected: all pass; `0 failed`.

- [ ] **Step 5: Commit** (paths = the task's tool files + `seo-suite/pages.test.js`)

```bash
git commit -m "Write full guides for <the five tool names>" -- <tool files> seo-suite/pages.test.js
```

---

### Task 9: Build, refresh sitemap dates, verify the result

**Files:**
- Modify: `sitemap-dates.json` (written by the build)

- [ ] **Step 1: Build**

Run: `node build.js`
Expected: exits 0; log includes `pages/seo-suite.js -> dist/ (225 tool pages and /seo-tools/)` and `llms.txt -> dist/`.

- [ ] **Step 2: Verify the built output**

Run:
```bash
node -e "const fs=require('fs');const h=fs.readFileSync('dist/redirect-chain-checker/index.html','utf8');console.log(h.includes('WebApplication'),h.includes('su-related'),h.includes('data-example'),!h.includes('class=\"siblings\"'))"
grep -c "^## SEO tools" dist/llms.txt
grep -o "<lastmod>2026-12-1[5-9]" dist/sitemap-tools.xml | wc -l
```
Expected: `true true true true`; `1`; a count of at least 225 (tool pages whose text changed today).

- [ ] **Step 3: Commit the sitemap dates**

```bash
git commit -m "Move sitemap dates for the rewritten SEO tool pages" -- sitemap-dates.json
```
