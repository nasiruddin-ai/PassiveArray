# SEO suite

Every tool in `tools/<category>.js` becomes a page at `/<slug>/`. `/seo-tools/` lists them all.

| File | Role |
|---|---|
| `kit.js` | Helpers shared by build, tests and browser (`PA`). Pure: no DOM globals, no network. |
| `tools/<category>.js` | Tool definitions: name, fields, `run()`, guide text. Loaded by the build and by the page. |
| `engine.js` | Browser only. Reads the form, calls `run()`, renders the blocks it returns. |
| `test.js` | Runs every tool in Node with its sample input. |
| `../pages/seo-suite.js` | Build: prints each tool page and the hub. |
| `../lib/api-seo.js` | Server: `/api/seo/<action>` (routed through `api/pro.js`). |

Reference implementation: `tools/onpage.js`. Read it before writing a category.

## Test

```
node seo-suite/test.js --cat=<category>          # one category
node seo-suite/test.js --slug=<slug> --show      # one tool, print its result
node seo-suite/test.js --offline                 # skip tools that need the network
```

Server calls run in-process against `lib/api-seo.js`, so F and A tools need internet.

## A category file

```js
(function (PA) {
  "use strict";
  PA.add("<category>", [ { ...tool }, { ...tool } ]);
})(typeof module === "object" && module.exports ? require("../kit.js") : window.PA);
```

Plain ES5-style functions are safest, but anything that runs in current browsers and Node 20 is fine. The file runs in the browser as a classic script: no `require`, no `import`, no Node APIs, no `window`/`document` at load time or inside `run()`.

## A tool

```js
{
  slug: "redirect-chain-checker",        // the URL. Lower-case, hyphens, the phrase people search for.
  name: "Redirect Chain Checker",        // H1
  kind: "F",                             // C browser only | F fetches a URL via our server | A free upstream API | AI templates + optional AI
  lead: "One sentence, 175 characters at most, saying what it does.",
  fields: [ ...see below ],
  button: "Check redirects",             // omit for live tools that recompute as you type (kind C with instant results)
  test: { url: "https://passivearray.com/" },   // sample values for test.js, merged over field defaults. May be an array of samples.
  run: function (v, ctx) { ... },        // v = { fieldId: value }. Returns a block, an array of blocks, or a Promise of either.
  guide: {
    about: ["Paragraph one.", "Paragraph two."],      // required: what it does, how it works, how to read the result
    how: ["Step one.", "Step two."],                  // optional
    faq: [["Question?", "Answer."], ...],             // required, 3 entries
  },
  privacy: "Optional one-line override of the default note shown under the lead.",
}
```

### Fields

`{ id, label, type, value, placeholder, hint, half, rows, options, accept, multiple, as, min, max, step }`

| type | value passed to `run` |
|---|---|
| `text`, `url`, `number`, `textarea`, `select` | string (parse numbers with `PA.num`) |
| `checkbox` | boolean |
| `file` | `{ name, size, type, text }` or `null`; an array with `multiple: true`. `as: "dataurl"` puts a data URL in `text`. |

- `value` is the default shown on the page. Live tools (no `button`) should ship a realistic default so the page shows a worked example on load.
- URL and domain fields on button tools should have an empty default and a `placeholder`; put the sample in `test`.
- `half: true` puts a field in a two-column row. `select` options are `["a", "b"]` or `[["value", "Label"]]`.
- Add `live: true` to a button tool to re-run when a select changes after the first result.

### Empty and bad input

- Live tool with nothing typed: return `{ note: "Paste text to begin." }`.
- Button tool: `throw new Error("Enter a page URL first.")`. The message is shown under the form. Use `PA.needUrl`, `PA.needDomain`, `PA.urlList`, `PA.getPage`, which throw readable errors.
- Never return a block containing `NaN`, `undefined` or `[object Object]`. The test fails on those.

### Result blocks

Each block renders as one card. All text is escaped by the engine except `html`.

| Key | Shape |
|---|---|
| `title` | Card heading (optional on any block) |
| `stats` | `[["Label", value], ...]` big-number tiles. Optional third item is a small hint. |
| `verdict` | `["ok" or "warn" or "bad", "Short label", "Sentence"]` |
| `checks` | `[["pass" or "warn" or "fail" or "info", "What was found.", "Optional fix."], ...]` |
| `table` | `{ head: [...], rows: [[...]] }`. A cell is a string, a number, `{ href, text }`, `{ badge: "ok/warn/bad", text }` or `{ html }`. Add `csv: "file.csv"` for download and copy buttons, `empty: "..."` for the no-rows message. |
| `code` | String in a `<pre>` with a Copy button. Add `download: "robots.txt"` (and `mime`) for a download button. |
| `bars` | `[["Label", number, "optional display value"], ...]` horizontal bars |
| `text` | Paragraph, or array of paragraphs |
| `html` | Raw HTML. You must escape every dynamic value with `PA.esc`. Use only for previews that the other blocks cannot express. |
| `note` | Small muted line |

Falsy entries in the array are skipped, so `cond ? {...} : null` is fine.

### ctx

| Call | Resolves to |
|---|---|
| `ctx.page(url, { ua, identity, noBody, accept })` | `{ url (final), requested, status, chain: [{ url, status, ms, location }], ms, headers: { "lower-case": value }, type, body, bytes, truncated, doc }`. `doc` is a parsed Document or `null` when not HTML. `ua` is `googlebot`, `googlebot-mobile`, `bingbot`, `gptbot`, `claudebot`, `perplexitybot`, `chrome`, `mobile` or a full UA string. `identity: true` asks for no compression. Body is text types only, capped at 1.5 MB. A 404 or 500 still resolves (check `status`); rejects only when the host cannot be reached or the address is refused. |
| `PA.getPage(ctx, rawUrl, opts)` | Same, after validating the URL, and guaranteed to have `doc`. |
| `ctx.statuses(urls, { ua })` | `[{ url, status, finalUrl, hops, chain, ms, type, robots, length, error }]` in input order. Bodies are not read. Batches itself; shows progress. |
| `ctx.up(svc, params, body)` | A free upstream API. See the table below. When the site has no key for it, resolves to `{ ok: false, code: "no_key", error }`: show `error` in a `verdict` and offer what you can without it. |
| `ctx.dns(name, type, resolver)` | `{ status, answers: [{ name, type, ttl, data }] }`. `status` 0 is success, 3 is NXDOMAIN. Resolvers: `cloudflare` (default), `google`, `quad9`, `alidns`, `adguard`. |
| `ctx.tls(host)` | `{ authorized, authError, protocol, alpn, cipher, subject, issuer, issuerCN, validFrom, validTo, daysLeft, san, sanCount, bits, chain, ms }` |
| `ctx.ip()` | `{ ip, version, country, region, city, latitude, longitude, timezone, userAgent, language }` for the visitor |
| `ctx.ai(action, inputs)` | The model's JSON for that action, or `null` when AI is not available. Always have a template fallback. Actions and shapes are in `SCHEMAS` in `api/creator-ai.js` (`seo_*`). |
| `ctx.progress("Checked 3 of 20")` | Shows a status line while a button tool runs. |
| `ctx.lib("qrcode" or "terser")` | Browser only: loads a vendored library, then resolves. |

Limit work per run so one click stays under about 20 seconds: at most 4 pages in parallel with `PA.pool(items, 4, fn)`, and cap list sizes (say so in the field hint).

### Upstream services (`ctx.up`)

Exact params and return shapes are in `UP` in `lib/api-seo.js`. Read it; do not guess.

| svc | Params | Gives |
|---|---|---|
| `suggest` | `{ engine: google/youtube/bing/ddg/amazon/appstore, q, hl, gl }`, or body `{ qs: [up to 40] }` | `results: [{ q, suggestions: [] }]` |
| `rdap` | `{ domain }` | registration, expiry, registrar, nameservers, status |
| `doh` | `{ name, type, resolver }` | DNS answers (use `ctx.dns`) |
| `dnsbl` | `{ ip }` | `lists: [{ zone, listed }]` |
| `ipinfo` | `{ host }` or `{ ip }` | IP, country, city, org, ISP, ASN, PTR |
| `googlebot` | `{ ip }` | whether the IP is in Google's published crawler ranges, PTR, forward-confirmed |
| `wayback` | `{ mode: avail, url }`, `{ mode: history, domain }`, `{ mode: urls, domain, limit }` | nearest snapshot / first and last capture and per-year counts / archived page URLs |
| `crtsh` | `{ domain }` | `names: [{ name, lastCert }]` subdomains from certificate logs |
| `commoncrawl` | `{ url }` | whether the URL is in the two latest crawls |
| `opr` | `{ domains }` (needs key) | Open PageRank score per domain |
| `tranco` | `{ domain }` | `ranks: [{ date, rank }]` |
| `psi` | `{ url, strategy: mobile/desktop }` | Lighthouse scores, trimmed audits, field data. Takes 10 to 40 seconds. |
| `crux` | `{ url, scope: origin/url, form, history: "1" }` (needs key) | Chrome UX Report record |
| `wikipedia` | `{ mode: search/topic, q, lang }` | search results / sections, links, categories, extract |
| `pageviews` | `{ article, lang, months }` | monthly Wikipedia views |
| `wikidata` | `{ q, lang }` | entities with ids and sameAs links |
| `nominatim` | `{ q }` | geocoded addresses |
| `grammar` | body `{ text, language }` | LanguageTool matches |
| `indexnow` | body `{ host, key, urls }` | submission result |
| `places` | `{ q }` (needs key) | Google place ids |

### Custom UI tools

For tools a form cannot express (image conversion, canvas work, drag and drop), replace `fields` and `run` with:

```js
mount: function (root, ctx, ui) { /* build the UI inside root with DOM APIs; only runs in the browser */ },
selftest: function () { /* optional, runs in Node: test your pure helper functions; return true or a problem string */ },
```

`ui` has `msg(text, "bad"|"good")`, `copy(text, buttonEl)`, `download(name, textOrBlob, mime)`, `render(blocks)` (renders result blocks under the form), `readText(file)`, `readDataUrl(file)`, `loadImage(src)`. Reuse the site's classes: `btn`, `btn ghost`, `seo-row`, `sg-fields`, `seo-chips`/`seo-chip`, `seo-stats`/`seo-stat`, `sg-out`, `note`. Prefer `fields` + `run` whenever possible: custom tools are not exercised by the test.

## Copy rules

- Plain English, short sentences, British or neutral spelling as in `onpage.js`. No en or em dashes (the test rejects them); use commas, colons or full stops.
- Say what the tool actually does. No invented statistics, no "studies show", no promises about rankings.
- State real limits (page caps, "reads the HTML the server sends, does not run JavaScript").
- Guide text is plain text, not HTML.
- Do not claim a search engine behaviour you are not sure of. When a number is a convention and not a rule, say so.

## Notes added after the full build

- `ctx.parse(html)` returns a parsed Document in both Node and the browser. Live (no button) tools receive `ctx` too.
- `csv` and `empty` sit on the block, beside `table`, not inside it.
- Tools that depend on a quota-limited upstream (PageSpeed Insights) return a `verdict` when the quota is used up instead of throwing.
- `node seo-suite/smoke.js` runs vendored libraries (`qrcode`, `terser`) from `dist/creator-tools/suite/vendor/`.

## Premium features

Features that need a paid key are shown as "Premium, coming soon" until they are switched on, and the free version of the tool keeps working.

- `/api/seo/features` returns `{ places, ai }`. A feature is on when its key is set (`GOOGLE_PLACES_KEY`, `ANTHROPIC_API_KEY`) and it is not listed in `PREMIUM_LOCKED` (comma separated, for example `places,ai`).
- A tool declares `premium: [{ feature, fields, title, text }]`. While the feature is off the engine disables those fields and shows a premium card above the button. Every kind AI tool gets an "AI writing" card automatically, and `ctx.ai` resolves to `null` without calling the server.
- `ctx.features` holds the answer in the browser (undefined in Node tests).
- A result block `{ premium: ["Title", "Text"] }` renders the same card, for a paid call that fails at run time.
- `ctx.up` resolves (does not throw) for `code: "premium"`, like `no_key`.
