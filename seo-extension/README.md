# Passive Array SEO (Chrome extension)

A full audit of the page you are on (checks, meta, headings, links, images, structured data,
social tags), the site's domain age and real-user speed, and one line of data under every Google
result. Manifest V3, no build step.

This is a separate extension from the YouTube one in `../chrome-extension/` and the SERP exporter
in `../serp-extension/`. Nothing here imports from them. Background and decisions:
[context.md](context.md), [DEVELOPMENT.md](DEVELOPMENT.md).

## Load it in Chrome

```
node pack.js --vendor
```

Then open `chrome://extensions`, turn on **Developer mode**, click **Load unpacked** and pick this
folder. Click the toolbar icon for a quick look in a popup, then **Open full panel** for the side panel. After editing a file, press the reload arrow
on the extension's card. Run `node pack.js --vendor` again when `../seo-suite/` changes.

## Publish to the Chrome Web Store

```
node pack.js
```

This writes `store/passive-array-seo-v<version>/`. Upload the zip in it, and follow
`STORE-LISTING.md` in the same folder for the listing text, the store images and the privacy
answers. Raise `version` in `manifest.json` before each upload. After a UI change, run
`node store-listing/make-store-assets.js` first to redraw the screenshots.

## What works today

| Part | Source | State |
|---|---|---|
| Page checks (title, description, H1, indexable, images, schema, words) | The open tab, in your browser | Live |
| Page tab: meta and indexing (canonical, meta robots, X-Robots-Tag, language, viewport, author, publisher, updated) | The open tab, plus one HEAD request to the same URL for X-Robots-Tag | Live |
| Headings, Links, Images, Schema, Social tabs | The open tab, in your browser. Copy and CSV for headings, links and images | Live |
| Tools tab: quick links (robots.txt, sitemap, PageSpeed, Rich Results, `site:`, Wayback) | Links only | Live |
| Domain age | `passivearray.com/api/seo/up` (registry data) | Live |
| Real-user speed (LCP, INP, CLS) | Chrome UX Report through the same API | Live when the server has a `CRUX_API_KEY`. The server allows 40 of these lookups an hour per connection |
| Fix and Show on page: outline images without alt, extra H1s, every heading, or nofollow links | `highlight.js` | Live |
| Tools tab: all suite tools, searchable | `tools.json`, generated from `../seo-suite/` | Live, links open on passivearray.com |
| Line under Google results | `/api/data/domains` | **Switched off** (`RESULT_LINES` in `overlay.js`) until the API exists, so nothing on a Google page is sent. Turning it on means updating the privacy policy and store listing |
| Keyword bar on Google | Shows the query with a link to the related-ideas tool | Volume and CPC are left out until there is real data for them |

## Not yet

- The data API (`/api/data/domains`), its Common Crawl pipeline, keyword volume and backlinks. See DEVELOPMENT.md.
- "Indexable" on the Google result line. It needs a fetch of every result page.
- Running suite tools inside the panel. Tool links open the website, and the page URL is not prefilled because the suite pages do not read a `url` parameter.
- Other Google country domains. Only `www.google.com` is matched.
- Hosted subdomains (github.io, blogspot.com, myshopify.com, netlify.app and about 25 others) are looked up as the user's own site. Other platforms fall back to the registrable domain.

## Files

| File | Role |
|---|---|
| `checks.js` | Page checks from a parsed document. Pure |
| `format.js` | Number formatting. A missing value is "–", never 0 |
| `client.js` | Every network call. Each fails on its own and resolves to `null` |
| `views.js`, `panel.css` | The panel's shared screens as HTML strings: tab row, site card, page checks, speed, tools, footer |
| `audit.js` | `PAX.audit()`: meta, headings, links, images, schema, hreflang and social tags from the page. Also the CSV and copy text, and `readPage()`, the function injected to read the tab. Pure apart from `readPage` |
| `audit-views.js` | The Headings, Links, Images, Schema and Social tabs and the Page tab's meta card. Pure |
| `panel.html`, `panel.js` | Side panel wiring |
| `popup.html`, `popup.js`, `popup.css` | The popup under the icon: site numbers, what needs fixing, speed, and the button that opens the side panel |
| `theme.js` | The Auto / Light / Dark switch shared by the popup and the panel, saved in the extension's localStorage. The Google bar follows the system setting |
| `background.js` | Service worker: network calls, cache in session storage (good answers 6 hours, failures not cached) |
| `highlight.js` | One self-contained function injected into the page |
| `serp.js`, `overlay.js`, `overlay.css` | Google results: find results, build markup, inject |
| `make-catalogue.js` | Writes `tools.json` from the suite |
| `make-icons.js` | Renders `icons/mark.svg` to PNG |
| `pack.js` | Copies shared files into `vendor/`. Without `--vendor` it also writes `store/passive-array-seo-v<version>/`: the zip to upload, the same files unpacked, the listing text and the store images |
| `store-listing/` | Chrome Web Store listing text and the store images (the privacy policy is a website page, `../pages/seo-extension-privacy.js`). `make-store-assets.js` redraws the images from the real panel code |
| `design/` | Mockups, and `panel-preview.html` to see the real panel in a normal tab with sample data (`design/sample/` holds its pictures) |

`vendor/`, `tools.json` and `store/*.zip` are generated and git-ignored.

## Privacy

- Page content never leaves the browser. Checks run in the panel.
- A site's domain is sent to passivearray.com only when you open the popup or the panel on it, or when it appears on a Google results page you are viewing. Switching tabs sends nothing.
- Your Google search query is never sent. The keyword bar only displays it.
- No account, no cookies sent with requests, no analytics.

## Permissions

- `sidePanel`, `storage`: the panel and its cache.
- `activeTab`, `scripting`: read the page you opened the panel on, and outline failing elements.
- `https://passivearray.com/*`: the data API.
- `https://www.google.com/*`: the results overlay.
- `https://*/*`, `http://*/*`: **optional**. Asked for with the "Allow on all sites" button, so the panel keeps working as you move between pages.

## Test

```
node --test "seo-extension/*.test.js" "seo-suite/*.test.js"
node seo-suite/test.js --offline
```

Tests cover the pure files. `panel.js`, `popup.js`, `background.js` and `overlay.js` are Chrome wiring and need a hand check in the browser.

### Hand test in Chrome

```
cd seo-extension
node testing/serve.js
```

Open http://127.0.0.1:5178/ for a 28-step checklist with two test pages: one with five planted problems, one that passes every check. Mark each step Pass, Fail or Skip, then use **Copy results** to get a plain-text report. `handtest.test.js` runs the real page checks on both test pages, so the checklist's expected results stay true. The `testing/` folder is not packed into the store zip.

## Pack for the store

```
node pack.js
```

Writes `store/passive-array-seo-v<version>.zip`.
