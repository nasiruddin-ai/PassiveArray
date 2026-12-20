# Passive Array SEO extension: context

Read this before working on the SEO Chrome extension. It covers what the extension is, how it must stay separate from the YouTube extension, how it reuses the SEO suite, and what competitors do.

Status: planning. No extension code yet. Researched 2026-12-15.

**Decision (2026-12-15): the extension is a data toolbar** (authority, links and keyword numbers on pages and Google results) plus the SEO suite's on-page checks. How to build it: [DEVELOPMENT.md](DEVELOPMENT.md).

---

## 1. It is a separate product from the YouTube extension

The repo already ships a Chrome extension for YouTube. The SEO extension is a **different extension** with its own folder, its own Chrome Web Store listing and its own pages. Do not add SEO features to the YouTube extension, and do not add YouTube features to this one.

### The folder trap

The YouTube extension's folder has a generic name. Read folder names carefully:

| Folder | What it is | Touch it for SEO work? |
|---|---|---|
| `chrome-extension/` | **The YouTube extension** ("Passive Array: YouTube SEO, Tags & Stats", v1.2.x, live in the store) | **No** |
| `youtube-extension/` | Landing page and privacy page builder for the YouTube extension (`pages.js` → `/youtube-extension/`) | **No** |
| `serp-extension/` | Google results to CSV exporter, a third extension | No (see open decision 2) |
| `seo-extension/` | **This extension.** Everything for it lives here | Yes |
| `seo-suite/` | The 225 SEO tools the website runs. Shared source for this extension | Only through tests, see section 3 |

### Separation rules

| Item | YouTube extension | SEO extension |
|---|---|---|
| Folder | `chrome-extension/` | `seo-extension/` |
| Store listing | Its own item ID | A new item, never an update to the YouTube item |
| Name | "Passive Array: YouTube SEO, Tags & Stats" | Must not contain "YouTube". Working name: "Passive Array SEO Tools" |
| Version line | 1.x | Starts at 0.1.0, independent |
| Landing page | `/youtube-extension/` | `/seo-extension/` (new `pages` builder, not `youtube-extension/pages.js`) |
| Privacy page | `/youtube-extension/privacy/` | `/seo-extension/privacy/` with its own text |
| Host permissions | youtube.com, studio.youtube.com, suggestqueries, passivearray.com | The active tab, passivearray.com, and optional all-sites access only when a feature needs it |
| Icons and store art | `chrome-extension/icons/`, `chrome-extension/store/` | `seo-extension/icons/`, `seo-extension/store/` |
| Packer | `chrome-extension/pack.js` | `seo-extension/pack.js` |

- No file in `seo-extension/` imports or copies from `chrome-extension/`. Copying a small utility such as the zip writer is fine if it is copied once and owned here.
- The site nav link "Extension" in `build.js` points to `/youtube-extension/`. Leave it as it is. Adding an SEO extension link is a site decision made later, not part of building the extension.
- Store privacy answers, single purpose text and permission reasons are written for this extension alone. Never copy the YouTube ones.

---

## 2. Why the SEO suite fits an extension

`seo-suite/` was built so that tool logic has no page and no network inside it:

- `seo-suite/kit.js` and `seo-suite/tools/*.js` are plain scripts that run in the browser and in Node. They have no `window` or `document` at load time.
- A tool is `run(values, ctx)`. It reaches the network only through `ctx`: `ctx.page(url)`, `ctx.statuses(urls)`, `ctx.up(service)`, `ctx.dns()`, `ctx.tls()`, `ctx.ai()`.
- `PA.makeCtx(env)` (`seo-suite/kit.js`) builds `ctx` from an `env` with `call(action, params, body)`, `parse(html)`, `progress`, `ai`, `lib`. The website's `env.call` fetches `/api/seo/<action>` (`seo-suite/engine.js`).
- The extension supplies its own `env`. **No tool file is changed or forked for the extension.**

Tool counts by kind at the time of writing (225 in total):

| Kind | Count | Meaning | In the extension |
|---|---|---|---|
| C | 109 | Runs entirely in the browser | Works as is |
| F | 67 | Fetches a URL through the server | Current tab: read the open page. Other URLs: passivearray.com API |
| A | 40 | Free upstream API through the server | passivearray.com API |
| AI | 9 | Templates plus optional AI | passivearray.com API. Keys never ship inside the extension |

### What the extension can and cannot do without the server

| Need | Source | Why |
|---|---|---|
| Rendered HTML of the page the user is on | `chrome.scripting.executeScript` on the active tab | Includes JavaScript-built content, staging sites and pages behind a login that the server cannot see |
| Redirect hops of a page the user just opened | `chrome.webRequest` listeners (observe only, allowed in MV3) | This is how Redirect Path works. Shows the real chain the browser followed |
| Redirect chain of an arbitrary URL | Server | `fetch(..., { redirect: "manual" })` in an extension returns an opaque redirect with no status or Location |
| Custom user agent (Googlebot simulator) | Server | Chrome ignores a User-Agent header set in `fetch`. `declarativeNetRequest` header rules could change it, but that adds a permission for one tool |
| TLS certificate details | Server | Not exposed to extensions |
| DNS | Server (`ctx.dns`) or DNS-over-HTTPS directly | Either works |

### Chrome Web Store rules that shape the design

- **No remote code.** Every tool, kit and vendor library must be inside the zip. Loading JavaScript from passivearray.com is a rejection reason. Fetching JSON data from passivearray.com is fine.
- **Full functionality must be readable from the submitted code.** No minified or obfuscated bundles without readable source.
- **Single purpose.** "On-page and technical SEO checks for the page you are viewing and any URL you enter" is one purpose. Keyword volume databases or backlink indexes would stretch it.
- **Data use limited to that purpose.** Page HTML sent to passivearray.com must be stated in the privacy page and the store's privacy answers.
- `DOMParser` does not exist in the MV3 service worker. Parse HTML in the side panel page or an offscreen document.

Sources: [Chrome Web Store program policies](https://developer.chrome.com/docs/webstore/program-policies/policies), [MV3 requirements](https://developer.chrome.com/docs/webstore/program-policies/mv3-requirements), [Troubleshooting violations](https://developer.chrome.com/docs/webstore/troubleshooting).

---

## 3. How it is built: test first

Every change follows red, green, refactor: write a failing test, watch it fail for the right reason, write the least code to pass, then run the whole suite.

The whole suite before calling anything done:

```
node --test seo-suite/*.test.js seo-extension/*.test.js
node seo-suite/test.js --offline
```

Baseline on 2026-12-15: 45 of 45 unit tests pass, 118 of 118 offline tool samples pass.

Planned phases (detail goes in a separate plan file once the open decisions are settled):

1. Move the result renderer out of `seo-suite/engine.js` into a shared module. First write characterization tests in jsdom that pin the current HTML output, so the website does not change.
2. Extension skeleton: manifest, side panel, tool picker, `pack.js`. Tests: every file the manifest names exists, no remote script URLs, permissions match an allowlist, a form built from a tool's `fields` has the right inputs.
3. Server-backed `env`: every tool works as it does on the website. Test: the extension's `ctx.page()` result has the same shape as the website's for the same fixture.
4. "This page" mode: the current URL is answered from the captured tab HTML without a network call. Other URLs still go to the server.
5. Optional: direct fetching for tools that do not need the server, behind optional host permissions.
6. Packaging, store art, landing and privacy pages, manual check by loading the unpacked folder in Chrome.

---

## 4. Competitors and how they work

Figures are store and article snapshots gathered on 2026-12-15. Sources disagree on user counts, ratings and prices, so check the live Chrome Web Store listing before quoting any number publicly.

| Extension | Owner | Price model | How it works | What users say or note |
|---|---|---|---|---|
| Detailed SEO Extension | Ahrefs (bought Detailed.com in 2025) | 100% free, no account | Content script reads the open page. One panel: title, meta, H1 to H6, robots, canonical, Open Graph, schema, links to robots.txt and sitemap.xml | Most articles name it the best free on-page extension. Claims 450,000+ weekly users. Now also a funnel into Ahrefs |
| Ahrefs SEO Toolbar | Ahrefs | Free on-page and technical checks. DR, UR and backlink metrics need a paid Ahrefs plan (from $29/month reported) | Toolbar and SERP overlay. Metrics come from Ahrefs' own backlink index | Without a paid account the metrics are locked |
| SEOquake | Semrush | Free. Extra metrics with a free or paid Semrush account | SERP overlay and page audit. Metrics from Semrush's database | Fully free, but busy interface |
| MozBar | Moz | Free with a Moz account. Premium features paid | Toolbar showing Domain Authority and Page Authority from Moz's index | Account required even for basics |
| Keywords Everywhere | Keywords Everywhere | Credits (1 credit = 1 keyword, credits expire after a year). Annual plans | Injects search volume, CPC and competition into Google, YouTube, Amazon and others via its own API | Main paid keyword-volume extension |
| SEO Minion | Axeman Tech | Now needs a Keywords Everywhere Silver plan or higher | On-page analysis, broken links, hreflang, SERP preview, location simulator, HTML vs rendered DOM | About 4.1 stars from 790 ratings. Many 1-star reviews from users angry it moved behind a paywall |
| Redirect Path | Ayima | Free | Listens to the browser's own requests (`webRequest`) and shows the status codes, HTTP, JavaScript and meta redirects for the page just loaded | About 300,000 users. Standard tool for redirect checks |
| Link Redirect Trace | LinkResearchTools | Free | Redirect chain plus headers, canonical, robots.txt | About 4.8 stars |
| SEO META in 1 CLICK | Independent | Free | Content script showing meta tags, headings, images, links, robots, canonical and headers | About 4.9 stars from 1,200 ratings |
| Keyword Surfer | Surfer | Free | Google search volume in results | Free alternative to Keywords Everywhere, Google only |

### Patterns

- **Two kinds of competitor.** (a) Page readers that inspect the open tab: Detailed, SEO META in 1 CLICK, SEO Minion, Redirect Path. These are free and need no account. (b) Data toolbars backed by a paid index of backlinks, authority or keyword volume: Ahrefs, Moz, SEOquake, Keywords Everywhere. These are funnels into a subscription.
- **We are building (b), and covering (a) as well.** We have no crawler of our own, so the numbers come from free public web data we process ourselves (the Common Crawl web graph), with keyword volumes and page-level backlinks bought per request for Pro users. See [DEVELOPMENT.md](DEVELOPMENT.md), sections 2 and 3.
- **Users punish free tools that become paid.** SEO Minion's reviews show this. Whatever ships free stays free.
- **Most page readers stop at the open tab.** They cover one page at a time. Bulk and site-level checks need a separate desktop crawler or a paid tool.

### Where Passive Array can stand out

- **Breadth from one panel.** 225 tools, including bulk and site-level checks (sitemap status, broken links, orphan pages, click depth, bulk meta tags) that page-reader extensions do not do.
- **AI search checks.** AI crawler access, llms.txt generator and validator, AI citation readiness. None of the extensions above lead with these.
- **Rendered page and server view side by side.** Compare what the browser rendered with what the server returned. SEO Minion did this before it went behind a paywall.
- **Free and no account** for every tool that is free on the website. Same results as the website, because it is the same code.

### Competitor sources

- [The 11 Best SEO Chrome Extensions in 2026, AnswerSocrates](https://blog.answersocrates.com/best-seo-chrome-extensions/)
- [Best SEO Chrome Extensions Checked for Updates, Privacy and Price, Hustle Marketers](https://hustlemarketers.com/seo-chrome-extensions/)
- [Detailed SEO Extension, Chrome Web Store](https://chromewebstore.google.com/detail/detailed-seo-extension/pfjdepjjfjjahkjfpkcgfmfhmnakjfba)
- [Detailed has been acquired by Ahrefs, detailed.com](https://detailed.com/updated-backup/)
- [Detailed SEO Extension alternatives, Rankability](https://www.rankability.com/alternatives/detailed-seo-extension/)
- [Ahrefs SEO Toolbar, Chrome Web Store](https://chromewebstore.google.com/detail/ahrefs-seo-toolbar/hgmoccdbjhknikckedaaebbpdeebhiei?hl=en)
- [SEOquake, Chrome Web Store](https://chromewebstore.google.com/detail/seoquake/akdgnmcogleenhbclghghlkkdndkjdjc)
- [MozBar alternatives, Search Atlas](https://searchatlas.com/mozbar-alternatives)
- [Compare Keywords Everywhere plans](https://keywordseverywhere.com/compare-plans.html)
- [SEO Minion, Chrome Web Store](https://chromewebstore.google.com/detail/seo-minion/giihipjfimkajhlcilipnjeohabimjhi)
- [SEO Minion reviews, Firefox Add-ons](https://addons.mozilla.org/en-US/firefox/addon/seo-minion/reviews/)
- [Redirect Path, Chrome Web Store](https://chromewebstore.google.com/detail/redirect-path/aomidfkchockcldhbkggjokdkkebmdll)
- [Ayima Redirect Path](https://www.ayima.com/insights/redirect-checker.html)
- [Link Redirect Trace, Chrome Web Store](https://chrome.google.com/webstore/detail/link-redirect-trace/nnpljppamoaalgkieeciijbcccohlpoh)
- [SEO META in 1 CLICK, Chrome Web Store](https://chromewebstore.google.com/detail/seo-meta-in-1-click/bjogjfinolnhfhkbipphpdlldadpnmhc)

---

## 5. Open decisions

The data toolbar decisions are tracked in [DEVELOPMENT.md](DEVELOPMENT.md), section 8. Still open from the first round:

1. **SERP exporter:** keep `serp-extension/` as its own extension, or fold its export into the results overlay.
2. **Server load and limits:** `/api/seo/*` rate limits callers per IP when the store is configured. Confirm the limits suit extension traffic, and whether Premium and AI gating must work inside the extension.
