# SEO tool pages: quality, AI visibility and crawl paths

Date: 2026-12-15. Owner's brief: "Research the tool pages and blog pages that are not
working on SEO and AI visibility, improve the design quality, and optimise crawl budget
for fast indexing. You select the role and fix it for me."

## What the research found

An audit of all 474 built pages in `dist/` (titles, descriptions, canonicals, headings,
JSON-LD, word counts, internal links, click depth, sitemap dates, text overlap between
pages, screenshots):

- **Blog (112 posts) and creator tools (87 pages): healthy.** Long, unique (6-10% shared
  text between sibling pages), correct schema, at most 2 clicks from home, at least 2
  inlinks each. Not touched by this work.
- **The 225 SEO suite pages (`/<slug>/`) are the weak spot.**
  - Thin: median guide text is 196 words (about + FAQ). Creator tools carry ~1,000.
  - Templated: 36-45% of each page's main text is shared with its category siblings,
    mostly the identical "More ... tools" list of the first 14 tools in the category.
  - Under-linked: 64 pages have exactly one inlink (the `/seo-tools/` hub), because every
    page links to the *first* 14 siblings, so tools late in a category get nothing.
  - Weaker design: button tools open on an empty form with no example; a row of five
    sibling chips sits above the form; the related list is 15 full-width bars with names
    only; the guide sidebar holds a two-item contents box and a gradient "Free, no sign-up
    / Use the tool" card that links back up the page.
  - Schema is WebPage + FAQPage + BreadcrumbList only: nothing says "this is a free web
    application".
- **AI assistants cannot see the SEO suite.** `llms.txt` says "All 87 tools" and lists
  only creator tools; one SEO tool URL appears in it at all.
- **Crawl budget is not the constraint.** robots.txt already blocks parameter and API
  URLs; sitemap `lastmod` moves only when a page's text changes (`sitemap-dates.json`);
  depth is <= 3 everywhere; IndexNow is wired (`scripts/indexnow.js`). For a site of
  ~470 URLs, Google's limit is its judgement of page quality, not crawl capacity. So
  "fast indexing" here means: stronger internal links to every page, less templated text,
  honest lastmod changes on the pages we improve, and an IndexNow push after deploy.

## Role decided for the SEO suite

A second product line for website owners, kept indexable and made to earn its place,
not pruned. Creator tools stay the site's centre. (Owner delegated this call.)

## Goals

1. Every SEO tool page is linked from at least 4 other SEO tool pages.
2. Related-tool text on each page is specific to that page (ring of neighbours with one-
   line descriptions), not one identical list per category.
3. Button tools with a sample input offer "Try an example" that fills the form and runs.
4. Every SEO tool and creator tool page declares itself a free `WebApplication` in JSON-LD.
5. `llms.txt` lists every SEO tool, grouped by category, and states both tool counts.
6. The 20 priority tools get full guides: how-to steps, 2-3 specific sections, 5 FAQs,
   at least 600 words, with an author box and date.

## Non-goals

- No change to blog posts, creator tool content, site header/footer, or shared.css /
  shared.js (the owner has uncommitted work there).
- No new tools, no pruning or noindexing.
- No change to the server fetch (`lib/api-seo.js`).

## Anti-goals (failure even if it "works")

- Invented numbers or fake ratings: no `aggregateRating`, no made-up statistics or
  search volumes. Claims about Google/Bing behaviour only where their own documentation
  says so.
- More boilerplate: no auto-generated filler paragraphs stamped across 225 pages.
- Regressions on creator tool pages or the 118 passing offline suite tests.

## Approaches considered

1. **Template fixes for all 225 + deep guides for a priority 20 (chosen).** One code
   change lifts every page (links, example, schema, layout); content effort goes where
   search demand is clearest. Cost: 205 pages stay short on guide text for now.
2. **Write full guides for all 225.** Biggest content lift, but ~110k words in one pass
   risks the mass-produced pattern search engines discount, and delays the template
   wins that help every page today.
3. **Noindex or merge the thin pages.** Fastest way to tidy the index, but throws away
   pages the owner built and that match real tool searches; wrong for a free-tool site.

## Design

- `pages/seo-suite.js`
  - `relatedFor(t, n = 8)`: neighbours in the same category, alternating next/previous
    around the tool's position (wrapping), up to `n`.
  - Tool page: drop the sibling-chip row above the form; replace the bar list with a
    card grid (name + lead) of `relatedFor(t)`, ending with a link to the tool's
    category on the hub (`../seo-tools/#<cat>`).
  - Form: "Try an example" ghost button when the tool has a button and a `test` sample
    whose keys are all non-file fields.
  - Guide: pass `guideUpdated` through; pass `cta: false` so the gradient card is not
    shown on SEO tool pages.
  - JSON-LD adds a `WebApplication` object.
- `seo-suite/engine.js`: the example button fills fields from the sample (first sample
  if an array) and runs the tool.
- `creator-tools/build-tools.js`: `toolAppLd()` helper; `guideHtml` honours `cta === false`;
  creator tool pages also emit `WebApplication`.
- `pages/llms-txt.js` + `build.js`: SEO tools section and corrected facts.
- `seo-suite/tools/*.js`: deeper `guide` for the 20 priority tools (list in the plan).

## Left to the builder

Exact copy of guides (within the rules above), CSS details of the card grid within the
existing tokens (`--line`, `--teal`, `--muted`, `--bg`, `--text`), test file layout.

## After deploy (owner)

Run `node scripts/indexnow.js changed` once the new build is live, and request indexing
in Search Console for `/seo-tools/` and a few rewritten tool pages.
