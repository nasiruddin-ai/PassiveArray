# Passive Array SEO extension: development guide

How to build the SEO extension as a **data toolbar**: authority, link and keyword numbers for the page you are on and for every Google result, plus the on-page checks from the SEO suite.

Read [context.md](context.md) first. It covers the separation from the YouTube extension, the SEO suite's `ctx` design, Chrome Web Store rules and the competitors.

Status: plan. Written 2026-12-15. Prices and limits below come from vendor pages and reviews on that date and are marked "verify" where sources disagreed.

Update 2026-12-20: the side panel no longer shows PA Authority, Tranco rank or Open PageRank, and the toolbar badge is gone. Its site card shows domain age only, and the panel became a seven-tab page audit (Page, Headings, Links, Images, Schema, Social, Tools) read from the open tab. PA Authority below is still the plan for the Google results line and for a later return to the panel, once the data API exists.

---

## 1. What we are building

A data toolbar shows numbers that come from a database the user cannot see from the page itself. Ahrefs, Moz, SEOquake and Keywords Everywhere all do this. Their numbers come from their own crawl of the web, and they charge for them.

We do not have a crawler the size of Ahrefs'. We build our numbers from **free public web data we process ourselves**, and we buy the data that cannot be built cheaply (keyword volumes, page-level backlinks) only when a paying user asks for it.

### The three surfaces

| Surface | Where | Shows |
|---|---|---|
| Page panel | Side panel for the active tab | PA Authority, rank, referring domains, Tranco rank, domain age, on-page summary from the SEO suite, links into all 225 tools |
| Results overlay | Under each Google result | PA Authority and referring domains per result. Keyword volume for the query (Pro) |
| Domain and keyword views | Inside the side panel | Referring domain list, keyword volumes and ideas, backlinks (Pro) |

### Naming

Our score is **"PA Authority"**. Never call it Domain Authority (Moz) or Domain Rating (Ahrefs), and never present it as matching their numbers. The panel says in one line what it is built from.

---

## 2. Metrics and their sources

| Metric | Source | Cost | Fresh | Plan | Status |
|---|---|---|---|---|---|
| PA Authority (0 to 100) | Common Crawl domain web graph, harmonic centrality rank, processed by us | Free | Each Common Crawl graph release (roughly quarterly) | Free | To build |
| Referring domains (count) | Common Crawl domain graph, in-degree, processed by us | Free | Same | Free | To build |
| Referring domains (list) | Common Crawl domain graph edges | Free, but heavy processing | Same | Free, top list only | Later phase |
| Open PageRank | openpagerank.com | Free key | Their schedule | Free | Already in `lib/api-seo.js` (`opr`) |
| Popularity rank | Tranco list | Free | Daily | Free | Already in `lib/api-seo.js` (`tranco`) |
| Domain age, first seen | Wayback Machine | Free | Live | Free | Already in `lib/api-seo.js` |
| Real-user speed | Chrome UX Report API | Free key | Rolling 28 days | Free | Already in `lib/api-seo.js` (`CRUX_API_KEY`) |
| On-page checks | The open tab, through the SEO suite | Free | Live | Free | Built (`seo-suite/`) |
| Keyword volume, CPC | DataForSEO Keywords Data | Paid per task (about $0.06 per task of up to 1,000 keywords, verify) | Monthly | Pro credits | To build |
| Page-level backlinks with anchors | DataForSEO Backlinks | Paid per request plus per row (about $0.024 + $0.000036 per row, verify) | Their index | Pro credits | To build |
| Keyword ideas | Autocomplete from Google, Bing, YouTube, Amazon and others | Free | Live | Free | Already in `lib/api-seo.js` (`suggest`) |
| Search interest trend | Google Trends API | Free, alpha by application only | | Free | Apply now, do not plan on it |
| Your own site's clicks and impressions | Google Search Console API with the user's own sign-in | Free | 2 to 3 days | Free | Later phase |

### Why these choices

- **Common Crawl web graph.** Common Crawl publishes host and domain web graphs with ranks by harmonic centrality and PageRank. The May to July 2026 release has 118 million domains and 2.8 billion links between them at the domain level. Open PageRank is also built on Common Crawl, which confirms the approach works. Harmonic centrality is harder to game with link spam than PageRank, so PA Authority uses it.
- **DataForSEO instead of the Google Ads API.** The Google Ads API keyword planner needs a developer token, an approved permissible use and access review. Tools whose main feature is keyword planner data also risk Google's minimum functionality rules. DataForSEO sells the same kind of data per request with a $50 deposit and no monthly minimum (the $100/month backlinks minimum was reported dropped on 1 July 2026, verify).
- **No Moz, Majestic or Semrush APIs.** Majestic's API starts around $399/month and Semrush's is priced for agencies. Neither fits a $9/month Pro plan.

---

## 3. Architecture

```
 OFFLINE (your machine, each Common Crawl graph release)
   seo-data/ pipeline
     download domain ranks + vertices + edges  ->  compute PA Authority and referring domains
     ->  write sharded lookup files  ->  upload to object storage (R2)

 ONLINE
   Lookup API     GET  /api/data/domains?d=a.com,b.com      free, cached at the edge, reads shards
   Paid proxy     POST /api/data/keywords   /api/data/backlinks   Pro, API key, credits, KV cache
   Existing       /api/seo/*   (SEO suite tools, unchanged)

 EXTENSION (seo-extension/)
   side panel  ->  page panel, domain and keyword views, all suite tools
   content script on Google results  ->  overlay
   service worker  ->  API calls, cache in chrome.storage, auth key
```

### Where the code lives

| Folder | Holds | Shipped in the extension zip? |
|---|---|---|
| `seo-extension/` | Manifest, side panel, content scripts, service worker, packer, tests | Yes, the runtime files |
| `seo-data/` (new) | The offline pipeline that builds PA Authority and referring domains | No. Runs on your machine |
| `lib/api-data.js` (new) | Lookup API and paid proxy handlers, routed like `lib/api-seo.js` | No. Runs on the server |
| `seo-suite/` | The 225 tools, copied into the zip by `pack.js` | Copied, never edited for the extension |

`seo-data/` is separate from `seo-extension/` because the website can use the same scores later (for example a domain authority checker page).

### Lookup storage

There are 118 million domains, which is too many for the Upstash Redis store the site already uses. That store is priced by memory, and 118 million keys would cost too much.

Recommended: **sharded files in Cloudflare R2**.
- Hash each domain into one of 65,536 shards. Each shard is a small gzipped file of sorted `domain → [score, rank, refDomains]` rows.
- The lookup API reads one shard per domain, and the CDN caches it. A whole Google page of 10 results needs at most 10 small reads.
- R2 has no egress fees, and the files only change once per release.
- Rough size: 118 million rows of about 25 bytes each is about 3 GB raw, about 1 GB gzipped. Measure this in spike S1.

Alternative: Cloudflare D1 (SQLite) in one table. It is simpler to query, but it is close to the size limit of one database. Decide after spike S1.

Every shard carries the **score version** (for example `2026-q3`). The API returns it, and the panel shows it in the "about this score" line.

### Authentication

Users sign in to the extension with an **API key from their Passive Array account**, not with the site cookie. The site's MCP feature already issues, lists and revokes per-user keys and counts credits (`lib/mcp.js`, `lib/api-mcp-account.js`). Reuse that system with a key type for the extension:
- The extension sends `Authorization: Bearer <key>`. It never relies on cookies, which an extension's requests may not carry.
- Free lookups (PA Authority, referring domains, Tranco) need **no key**. They are rate limited per IP like `/api/seo/*`.
- Paid lookups need a key on a Pro account and charge credits only when the call succeeds, the same rule as `lib/mcp.js`.

### Paid data rules

- The DataForSEO login lives only in server environment variables (`DATAFORSEO_LOGIN`, `DATAFORSEO_PASSWORD`). It never ships in the extension.
- Cache every paid answer in KV: keyword volumes for 30 days, since Google updates them monthly, and backlinks for 7 days. A cached answer costs the user no credits.
- A global daily spend cap (`DATA_DAILY_BUDGET_USD`). When it is reached, paid calls return `{ ok: false, code: "budget" }` and the panel says so.
- Set credit prices so that a Pro user who uses all their credits costs less than a third of the $9 subscription in data. Work this out in spike S3 from the real per-request prices.

---

## 4. The PA Authority score

### Inputs

From each Common Crawl domain graph release:
- The domain ranks file (harmonic centrality position and value, PageRank position and value, domain name written in reverse, for example `com.example`).
- The vertices and edges files, for referring domain counts.

Check the exact file names and columns in spike S1. They are listed on each release's Common Crawl blog post.

### Starting formula

```
score = round(100 * (1 - ln(position) / ln(N)))     clipped to 0..100
position = harmonic centrality rank (1 is the most central domain)
N        = number of domains in the release
```

This is a starting point, not a final formula. Calibrate it in spike S2 against Open PageRank and Tranco for a sample of about 1,000 known domains. Change it only between releases, and bump the score version when you do.

### Properties the tests must hold

- The score is an integer from 0 to 100.
- Position 1 scores 100.
- The score never goes up when the position gets worse.
- The same input gives the same output.
- A domain that is missing from the graph returns `null`, never 0. The panel shows "Not in the web graph yet" rather than a score of zero.
- `www.` and letter case are normalized before lookup. Subdomains look up their registrable domain (`blog.example.co.uk` → `example.co.uk`).

### Referring domains

Referring domains is the number of distinct other domains that link to the domain in the graph, which is its in-degree. Links from a domain to itself do not count. Label it **"Referring domains (Common Crawl sample)"**. Common Crawl only sees the part of the web it crawled, so the number will be lower than Ahrefs' count.

---

## 5. Test-first workflow

Every piece follows red, green, refactor:
1. Write one test for one behaviour.
2. Run it and watch it fail because the feature is missing, not because of a typo.
3. Write the least code that passes.
4. Run the whole suite.
5. Tidy the code while the tests stay green.

Tests use Node's built-in runner (`node:test`) and jsdom, which are already in the repo. There is no new test framework.

### What to test at each layer

| Layer | Tests | Fixtures |
|---|---|---|
| Pipeline (`seo-data/`) | Parsing a ranks line. Reversing domain names. Score properties from section 4. In-degree counting, including self-links. Shard key is stable. Shard encode and decode round trip | A tiny hand-made graph of 10 domains whose answers you know |
| Lookup API (`lib/api-data.js`) | Response shape. Batch limit. Unknown domain returns `null`. Domain normalization. Score version present | Shard files built from the tiny graph |
| Paid proxy | No key returns `signin`. Free account returns `premium`. Cached answer charges nothing. Failed upstream call charges nothing. Budget cap returns `budget` | A fake upstream passed in as a function, not a mocked network |
| Extension: overlay | Finding results on saved Google results pages. Injecting a badge once per result. No badge on ads | Saved HTML from Google results pages. Copy the approach in `serp-extension/serp-extract.js` |
| Extension: panel | A score renders, a missing score renders "Not in the web graph yet", a Pro lock renders for free users | jsdom |
| Packaging | Every file the manifest names exists. No remote script URLs. Permissions match an allowlist. Zip entries use forward slashes | The real manifest |

### Commands

```
node --test seo-data/*.test.js seo-extension/*.test.js seo-suite/*.test.js
node seo-suite/test.js --offline
```

Run both before calling any piece done. Report any failure by name, including ones you did not cause.

### What tests cannot cover

Check these by hand, by loading the unpacked extension in Chrome before every store upload:
- The side panel opens on a normal site, on a page behind a login and on `chrome://` pages (it must say it cannot read those).
- The overlay appears on google.com and one other Google country domain, and survives scrolling and the "More results" button.
- A free account sees the Pro lock, and a Pro account gets keyword volumes.
- Turning off the network shows readable errors, not blank panels.

---

## 6. Phases

Each phase ends with something that runs and has passing tests. Do not start a phase until the one before meets its exit criteria.

### Phase 0: Spikes (exploration, throwaway code)

Spike code is the one exception to test first. Its job is to answer questions, so it is deleted when the answers are written down here.

| Spike | Question | Answer goes in |
|---|---|---|
| S1 | Domain ranks, vertices and edges files: exact names, columns, sizes, row counts. Time and memory to compute in-degree on this machine | Section 3 storage decision and section 4 inputs |
| S2 | Score formula against Open PageRank and Tranco for about 1,000 domains. Does the distribution look sensible? | Section 4 formula |
| S3 | DataForSEO: current prices, which endpoints we need, and whether their terms allow showing the data to our users | Section 3 credit prices |
| S4 | Extension calls to passivearray.com with a Bearer key: CORS and preflight work from the side panel and the service worker | Section 3 authentication |

### Phase 1: Score pipeline (`seo-data/`)

Build: download, parse, score, in-degree, shard, upload.
Exit: the tiny-graph tests pass. A full run on one real release produces shards. A spot check of 20 well-known domains looks sensible.

### Phase 2: Lookup API

Build: `GET /api/data/domains?d=` with batches of up to 20, per-IP rate limit, edge cache.
Exit: contract tests pass. The deployed API answers for a Google page of 10 domains in under one second when the cache is warm.

### Phase 3: Extension skeleton and page panel (version 0.1, private)

Build: manifest, side panel, service worker, `pack.js`, page panel with PA Authority, referring domains, Tranco rank, domain age and an on-page summary from the SEO suite.
Exit: packaging and panel tests pass. The manual checklist passes. Load it unpacked and use it for a week.

### Phase 4: Google results overlay

Build: content script on Google results pages, one batched lookup per page, badges under each result.
Exit: the overlay tests pass on at least three saved results pages. The manual checklist passes.

### Phase 5: Accounts and keyword volume (Pro)

Build: API key connection in the extension, `POST /api/data/keywords`, KV cache, credits, budget cap. Volume for the query shown on Google results, plus a keyword view in the panel.
Exit: all paid proxy tests pass. Pro and free accounts behave correctly by hand.

### Phase 6: Backlinks

Build: the top referring domains list from the Common Crawl graph (free) and page-level backlinks with anchors from DataForSEO (Pro).
Exit: tests pass. Actual cost per Pro user is measured and below the target from section 3.

### Phase 7: Store release (version 1.0)

Build: icons, store art, landing page `/seo-extension/`, privacy page `/seo-extension/privacy/`, store listing text, single purpose and permission reasons.
Exit: Chrome Web Store approval.

### Later

- Search Console connection for your own sites. This needs Google OAuth verification for the Search Console scope, which takes weeks, so apply early.
- A Firefox and Edge build.
- PA Authority history across releases.

---

## 7. Risks

| Risk | Effect | What we do |
|---|---|---|
| PA Authority disagrees with Ahrefs or Moz | Users distrust it | Say what it is built from, in one line, on every screen. Never compare it to DR or DA in marketing |
| Common Crawl misses small sites | "Not in the web graph" for many small domains | Show that state honestly. Fall back to Tranco |
| Google changes its results page markup | Overlay breaks | Find results by structure, not class names. Keep saved pages as test fixtures and add the new markup when it breaks |
| Paid data costs run away | Losses on Pro | Cache, credits, daily budget cap, and the measured cost per user from Phase 6 |
| Vendor terms forbid showing data to users | Paid features cannot ship | Spike S3 checks the terms before any paid code is written |
| Store review rejects permissions | Release delayed | Request access to all sites only as optional. Google domains are required only for the overlay, and each permission gets a written reason |
| Abuse of the free lookup API | Server cost | Per-IP rate limits, batch limit of 20, and edge caching |

---

## 8. Decisions still open

1. Lookup storage: R2 shards (recommended) or D1. Decide after spike S1.
2. Whether to fold the SERP exporter into the results overlay or keep it as its own extension.
3. How many credits Pro includes for paid data, and whether a separate data add-on is needed. Decide after spike S3.
4. Whether the website also shows PA Authority (for example on a domain authority checker page) once Phase 2 is live.

---

## Sources

- [Common Crawl host and domain web graphs, May, June and July 2026](https://www.commoncrawl.org/blog/host--and-domain-level-web-graphs-may-june-and-july-2026)
- [Common Crawl web graph statistics](https://commoncrawl.github.io/cc-webgraph-statistics)
- [DataForSEO Backlinks API pricing](https://dataforseo.com/pricing/backlinks/backlinks)
- [DataForSEO pricing update, July 2026](https://dataforseo.com/update/pricing-update-in-dataforseo-apis)
- [DataForSEO pricing review, Market Intelligence Tools](https://marketintelligencetools.com/reports/dataforseo-pricing/)
- [Google Ads API access levels](https://developers.google.com/google-ads/api/docs/access-levels)
- [Google Ads API keyword planning](https://developers.google.com/google-ads/api/docs/keyword-planning)
- [Google Trends API alpha](https://developers.google.com/search/apis/trends)
- [SE Ranking backlinks API](https://seranking.com/backlinks-api.html)
- [6 best backlink APIs, technical report 2026](https://thevisualcommunicationguy.com/2026/06/22/6-best-backlink-apis-for-strategic-search-optimization-technical-report-2026/)
