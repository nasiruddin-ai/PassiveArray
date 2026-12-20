# Chrome Web Store listing: Passive Array SEO

Everything to paste into the developer console at https://chrome.google.com/webstore/devconsole.
A one-time $5 registration fee applies on first use. Review usually takes 1 to 3 days, longer for
a new developer account.

## Before you upload (checklist)

1. **Privacy policy page.** The store asks for one, and the site's general policy at
   https://passivearray.com/privacy/ does not mention this extension. Publish the text in
   `privacy-policy.md` (next to this file) at https://passivearray.com/seo-extension/privacy/ and
   check that it opens.
2. **Google results line.** It asks `passivearray.com/api/data/domains` for data on every Google
   results page, and that API does not exist yet (it answers 404). Decide before uploading whether
   to ship it switched off. The listing below does not advertise it, but the privacy answers
   describe it as it ships today. If you switch it off, delete the sentences marked (Google line)
   here and in `privacy-policy.md`.
3. Upload `passive-array-seo-v0.1.0.zip` from this folder.
4. Upload the five screenshots and the promo tile from this folder.

## Store listing tab

**Name** (from manifest.json, 75 max)
Passive Array SEO

**Summary** (from manifest.json, 132 max)
Free on-page SEO audit for any page: meta tags, headings, links, images, schema and social tags, plus domain age and page speed.

**Description**

A free on-page SEO audit in Chrome's side panel. Open any page, click the Passive Array icon, and see what search engines and social networks will read from it, without leaving the page.

Click the icon for a quick look: what needs fixing, the domain's age and real-user speed. Open the full panel for the complete audit in seven tabs.

PAGE
• Checks for title, meta description, H1, indexability, image alt text, structured data and word count, each with a plain verdict
• One-click Fix opens the matching free tool on passivearray.com and outlines the problem on the page
• Meta and indexing: canonical, meta robots, X-Robots-Tag header, language, viewport, author, publisher and last-updated date
• Domain age, and real-user speed (LCP, INP, CLS) from the Chrome UX Report when the site has enough traffic

HEADINGS
• Counts for H1 to H6 and the full heading outline, indented
• Missing H1, extra H1s, skipped levels and empty headings, in plain words
• Show on page outlines every heading on the page itself. Copy the outline or download a CSV

LINKS
• Every link with its anchor text, internal or external, and its rel tags (nofollow, sponsored, ugc)
• Filter internal and external, highlight nofollow links on the page, copy or download a CSV

IMAGES
• Every image with its alt text, file name, real size and the size the page shows it at
• Filters for missing alt text and missing width and height. Highlight images without alt on the page. CSV export

SCHEMA
• Each JSON-LD block, readable, with links to Google's Rich Results Test and the Schema.org validator
• Hreflang tags, with the version for this page marked

SOCIAL
• A preview of the share card for Facebook, LinkedIn and X
• Every Open Graph and X tag, with missing ones marked

TOOLS
• Quick links for the site: robots.txt, sitemap, PageSpeed Insights, Rich Results Test, Google site: search and the Wayback Machine
• Search all 225 free SEO tools on passivearray.com

PRIVATE BY DESIGN
The audit runs in your browser. The page's content never leaves your computer. Only domain names are sent to passivearray.com: the site you check, for its age and speed, and the sites listed on a Google results page you view (Google line). Search queries are never sent. No account, no ads, no tracking.

Light and dark themes. Works in Chrome, Edge and Brave.

**Category:** Tools (Productivity). In the newer category list, pick "Developer Tools".
**Language:** English

**Store icon:** `icon-128.png` (128 x 128)
**Screenshots (1280 x 800):** `screenshot-1-page.png`, `screenshot-2-headings.png`, `screenshot-3-links.png`, `screenshot-4-images.png`, `screenshot-5-social.png`
**Small promo tile (440 x 280):** `promo-small-440x280.png`

**Official URL / homepage:** https://passivearray.com/seo-tools/
**Support URL:** https://passivearray.com/contact/

## Privacy practices tab

**Single purpose description**
Audits the on-page SEO of the page the user is viewing (meta tags, headings, links, images, structured data and social tags) and shows the site's domain age and real-user speed.

**Permission justifications**

- `activeTab`: when the user clicks the toolbar icon, lets the extension read the open page once to audit it. Nothing is read on pages the user has not clicked the icon on.
- `scripting`: runs the audit's reader in the open tab to get the page's HTML and image sizes, and draws the outlines when the user clicks Fix or Show on page. Every injected function is in the package.
- `sidePanel`: shows the full audit in Chrome's side panel when the user clicks "Open full panel".
- `storage`: caches domain-age and speed answers for up to 6 hours in session storage, so switching back to a site does not repeat the lookup, and remembers whether the user hid the bar on Google.
- `favicon`: shows the site's own icon next to its domain, from Chrome's favicon cache, without a network request.
- Host permission `https://passivearray.com/*`: our server. It returns a domain's registration date and its Chrome UX Report speed data. Only the domain (and the site's origin, for speed) is sent.
- Host permission `https://www.google.com/*`: on Google results pages, adds a small bar with a link to the keyword ideas tool, and looks up the domains of the listed results to add a line of data under each (Google line). The search query is not sent anywhere.
- Optional host permissions `https://*/*` and `http://*/*`: asked for only when the user clicks "Allow on all sites" in the panel, so the panel can follow the user from tab to tab instead of needing an icon click on each page. Not requested at install.

**Remote code:** No, I am not using remote code. All JavaScript is in the package. The extension only fetches JSON data from passivearray.com.

**Data usage, what the extension collects:**
- "Web history": tick it. The domain of a site the user checks is sent to passivearray.com to look up its age and speed, and so are the domains of the results on a Google results page the user views (Google line). Full page addresses, page content and search queries are not sent.
- "Website content": do not tick. Page content is read and audited inside the browser and is never transmitted.
- "Personally identifiable information", "Health", "Financial", "Authentication", "Personal communications", "Location", "User activity": not collected. Do not tick.

Certify all three statements: not sold to third parties, not used for purposes unrelated to the core function, not used for creditworthiness or lending.

**Privacy policy URL**
https://passivearray.com/seo-extension/privacy/

## Distribution tab

- Visibility: Public
- Regions: all
- Free, no in-app purchases

## After it is approved

1. Copy the store link (it looks like https://chromewebstore.google.com/detail/...).
2. Link it from the SEO tools pages on passivearray.com.
3. For every update, raise `version` in `manifest.json`, run `node pack.js` and upload the new zip.

## Remaking this folder

From `seo-extension/`:

```
node store-listing/make-store-assets.js   # only after a UI change: redraws the screenshots and promo tile
node pack.js                              # writes store/passive-array-seo-v<version>/
```
