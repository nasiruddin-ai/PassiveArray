# SEO tools that can be built for free

Research date: 2026-12-08. 225 tools, none of which need a paid data source.

## How to read this

**Build type** says what each tool costs to run:

| Code | Meaning | Running cost |
|---|---|---|
| **C** | Runs entirely in the browser (JavaScript only) | Nothing |
| **F** | Needs a server function to fetch a URL (browsers block cross-site fetches) | Free within the Netlify function allowance |
| **A** | Uses a free third-party API or public endpoint, named in the row | Free, subject to that provider's limits |
| **AI** | Works from templates, better with an LLM | Free with templates; LLM calls are paid |

Already live on the site and therefore left out: SERP snippet preview, meta tag checker, schema markup generator, robots.txt generator and tester, XML sitemap generator and validator, hreflang and canonical generator, 301 redirect generator, Open Graph preview, keyword density checker, heading and readability checker, slug and UTM builder, domain age checker, domain finder, plagiarism checker, SEO ROI calculator, and the YouTube keyword and tag tools.

Demand is not measured here. The order inside each section is my judgement of usefulness, not search volume. Run the tool names through `blog/research/harvest.js` before committing to a build order.

## 1. On-page and meta tags (20)

| # | Tool | What it does | Build |
|---|---|---|---|
| 1 | Title tag length checker | Counts characters and pixel width, flags truncation | C |
| 2 | Meta description length checker | Same for descriptions, mobile and desktop limits | C |
| 3 | Bulk meta tag checker | Title, description, H1 and canonical for a list of URLs, CSV export | F |
| 4 | Meta robots and X-Robots-Tag checker | Shows noindex, nofollow and header directives for a URL | F |
| 5 | Canonical tag checker | Finds the canonical, flags missing, multiple or cross-domain | F |
| 6 | Heading outline extractor | Pulls the H1 to H6 tree from a live URL | F |
| 7 | Image alt text checker | Lists images with missing or empty alt text | F |
| 8 | Link extractor | Exports every link on a page, internal and external | F |
| 9 | Nofollow link checker | Lists links by rel value: nofollow, sponsored, ugc | F |
| 10 | Anchor text extractor | Anchor text frequency table for a page | F |
| 11 | Page word counter | Word count of the main content of a URL | F |
| 12 | Text to HTML ratio checker | Ratio of visible text to markup | F |
| 13 | Keyword placement checker | Is the keyword in title, H1, URL, first paragraph, alt text | F |
| 14 | One-page SEO audit | Scored report combining the checks above | F |
| 15 | Page vs page comparison | Your page beside a competitor: length, headings, meta, schema | F |
| 16 | Duplicate title and description finder | Finds repeats across a URL list or sitemap | F |
| 17 | Meta tag generator | Builds title, description, robots, viewport and charset tags | C |
| 18 | Title tag generator | Title variants from keyword and brand | AI |
| 19 | Meta description generator | Description variants at the right length | AI |
| 20 | Viewport, lang and charset checker | Confirms the basic head tags are present and valid | F |

## 2. Technical SEO and crawling (34)

| # | Tool | What it does | Build |
|---|---|---|---|
| 21 | HTTP status code checker | Status for one URL or a bulk list | F |
| 22 | Redirect chain checker | Follows every hop, flags chains, loops and 302s | F |
| 23 | HTTP header viewer | Full response headers for any URL | F |
| 24 | Broken link checker | Checks every link on a page for 4xx and 5xx | F |
| 25 | WWW and HTTPS redirect checker | Tests all four host variants resolve to one | F |
| 26 | Indexability checker | Status, robots.txt, meta robots and canonical in one verdict | F |
| 27 | Sitemap finder | Locates the sitemap of any site via robots.txt and common paths | F |
| 28 | Sitemap URL extractor | Turns a sitemap or sitemap index into a URL list | F |
| 29 | Sitemap status checker | Fetches each sitemap URL and flags non-200s | F |
| 30 | Googlebot simulator | Fetches a page with a chosen crawler user agent | F |
| 31 | Text-only page viewer | Shows a page as a crawler without JavaScript sees it | F |
| 32 | Raw HTML content checker | Tests whether key text exists before JavaScript runs | F |
| 33 | Soft 404 checker | Requests a nonsense URL and checks it returns 404 | F |
| 34 | Mixed content checker | Finds http resources on an https page | F |
| 35 | Security headers checker | HSTS, CSP, X-Frame-Options and the rest | F |
| 36 | Compression checker | Confirms gzip or Brotli and shows the saving | F |
| 37 | HTTP/2 and HTTP/3 checker | Reports protocol support from the response | F |
| 38 | Cache header checker | Explains Cache-Control, ETag and Expires for a URL | F |
| 39 | Trailing slash checker | Tests whether both versions resolve or redirect | F |
| 40 | Hreflang checker | Validates return tags and language codes on live pages | F |
| 41 | Ads.txt checker | Fetches and validates ads.txt | F |
| 42 | Googlebot IP verifier | Checks an IP against Google's published crawler ranges | A (Google IP range JSON) |
| 43 | IndexNow submitter | Generates a key and submits URLs to Bing and Yandex | A (IndexNow) |
| 44 | Server log analyzer | Upload an access log, see crawler hits by bot, URL and status | C |
| 45 | Redirect map builder | Matches old URLs to new URLs by similarity for migrations | C |
| 46 | Htaccess generator | HTTPS, www, caching and compression rules | C |
| 47 | Robots meta tag generator | Builds meta robots and X-Robots-Tag directives | C |
| 48 | Regex tester for Search Console | Tests RE2 patterns against sample queries | C |
| 49 | Search Console regex generator | Ready patterns for questions, brand terms, long queries | C |
| 50 | Crawl budget calculator | Pages, crawl rate and time to full recrawl | C |
| 51 | URL parser | Splits a URL into protocol, host, path and parameters | C |
| 52 | URL encoder and decoder | Percent-encoding both ways | C |
| 53 | URL list cleaner | Dedupes, strips parameters, normalises case and slashes | C |
| 54 | Bulk URL opener | Opens a list of URLs in tabs | C |

## 3. Structured data (18)

Rows 59 to 70 are single-type versions of the existing schema generator. Each targets its own search term, and they share one code base.

| # | Tool | What it does | Build |
|---|---|---|---|
| 55 | Schema validator | Parses JSON-LD from a URL or paste, checks required fields | F |
| 56 | Schema extractor | Lists every structured data block on a page | F |
| 57 | Rich result eligibility checker | Maps found schema to Google rich result types | F |
| 58 | Microdata to JSON-LD converter | Converts inline microdata markup | C |
| 59 | FAQ schema generator | FAQPage markup from question and answer pairs | C |
| 60 | HowTo schema generator | Steps, tools and time | C |
| 61 | LocalBusiness schema generator | Address, hours, geo and service area | C |
| 62 | Product schema generator | Price, availability, reviews | C |
| 63 | Article schema generator | Article, NewsArticle and BlogPosting | C |
| 64 | Breadcrumb schema generator | Builds BreadcrumbList from a URL path | C |
| 65 | Organization schema generator | Logo, sameAs, contact points | C |
| 66 | Review schema generator | Review and AggregateRating | C |
| 67 | Event schema generator | Dates, venue, offers | C |
| 68 | Video schema generator | VideoObject with duration and thumbnails | C |
| 69 | Recipe schema generator | Ingredients, times, nutrition | C |
| 70 | JobPosting schema generator | Salary, location, validity dates | C |
| 71 | JSON-LD formatter | Pretty-prints, minifies and syntax-checks JSON-LD | C |
| 72 | Rich snippet preview | Mock of stars, FAQ and breadcrumbs in a search result | C |

## 4. Keyword research (26)

Rows 73 to 80 use autocomplete endpoints. These are public but unofficial, so call them from a server function with caching and expect occasional changes.

| # | Tool | What it does | Build |
|---|---|---|---|
| 73 | Google autocomplete keyword tool | Suggestions for a seed by country and language | A (Google Suggest) |
| 74 | Bing keyword suggestions | Same from Bing | A (Bing Suggest) |
| 75 | Amazon keyword tool | Product search suggestions | A (Amazon Suggest) |
| 76 | DuckDuckGo keyword suggestions | Same from DuckDuckGo | A (DDG Suggest) |
| 77 | App store keyword suggestions | App search suggestions | A (iTunes Search hints) |
| 78 | Question keyword generator | Seed combined with who, what, why, how, can, does | A (Suggest) |
| 79 | Alphabet soup keyword tool | Seed plus a to z expansion | A (Suggest) |
| 80 | Comparison keyword finder | Seed with vs, or, alternative, like, without | A (Suggest) |
| 81 | Wikipedia topic finder | Related entities and subtopics for a seed | A (Wikipedia API) |
| 82 | Wikipedia pageviews trend | Monthly interest for a topic as a demand proxy | A (Wikimedia Pageviews) |
| 83 | Keyword combiner | Mixes two or three lists into every combination | C |
| 84 | Keyword match type tool | Wraps keywords in broad, phrase and exact syntax | C |
| 85 | Keyword list cleaner | Dedupes, trims, lowercases, removes symbols | C |
| 86 | Keyword grouper | Clusters a list by shared stems and phrases | C |
| 87 | Keyword intent classifier | Tags informational, commercial, transactional, navigational by rule | C |
| 88 | N-gram analyzer | Most common one, two and three word phrases in a list | C |
| 89 | Local keyword generator | Services multiplied by cities and modifiers | C |
| 90 | Negative keyword list builder | Starter negatives by industry | C |
| 91 | Typo keyword generator | Common misspellings of a term | C |
| 92 | Keyword to URL mapping builder | Assigns keywords to pages, exports a sheet | C |
| 93 | Search operator query builder | Builds site:, intitle:, inurl: queries | C |
| 94 | Term comparison tool | Paste competitor texts, see terms they share that you lack | C |
| 95 | Content gap finder | Same idea across two to five URLs | F |
| 96 | Keyword cannibalization checker | Upload a Search Console export, find queries with several URLs | C |
| 97 | Seed keyword generator | Starting topics for a niche | AI |
| 98 | Google Trends comparison | Embeds the official Trends widget for up to five terms | C |

## 5. Content and writing (26)

| # | Tool | What it does | Build |
|---|---|---|---|
| 99 | Word counter | Words, characters, sentences, paragraphs | C |
| 100 | Character counter | With limits for titles, descriptions, posts and ads | C |
| 101 | Reading time calculator | Minutes to read and to speak | C |
| 102 | Sentence length checker | Highlights long sentences and paragraphs | C |
| 103 | Passive voice checker | Highlights passive constructions | C |
| 104 | Transition word checker | Share of sentences with transitions | C |
| 105 | Case converter | Title, sentence, upper, lower | C |
| 106 | Headline analyzer | Scores length, word balance, numbers, power words | C |
| 107 | Featured snippet checker | Tests an answer for paragraph, list or table snippet format | C |
| 108 | Text diff checker | Compares two versions of text | C |
| 109 | Page similarity checker | Percentage overlap between two URLs | F |
| 110 | Thin content checker | Word counts across a URL list, flags short pages | F |
| 111 | Publish date finder | Finds published and modified dates from markup and headers | F |
| 112 | Table of contents generator | Builds a linked contents list from headings | C |
| 113 | Text summarizer | Extractive summary without an LLM | C |
| 114 | Stop word remover | Strips filler words from text | C |
| 115 | Duplicate line remover | Removes repeats and blank lines | C |
| 116 | HTML to text converter | Strips tags, keeps structure | C |
| 117 | Markdown to HTML converter | Both directions | C |
| 118 | Lorem ipsum generator | Placeholder text | C |
| 119 | E-E-A-T checklist | Interactive scoring for author, sources, trust signals | C |
| 120 | Grammar checker | Spelling and grammar | A (LanguageTool public API, rate limited) |
| 121 | Blog title generator | Headline ideas for a keyword | AI |
| 122 | Blog outline generator | H2 and H3 structure for a topic | AI |
| 123 | FAQ generator | Questions and answers for a page | AI |
| 124 | Content brief generator | Audience, intent, headings, terms, links | AI |

## 6. Links and authority (16)

A general backlink checker is not on this list because it needs a paid crawl index. These work without one.

| # | Tool | What it does | Build |
|---|---|---|---|
| 125 | Backlink live checker | Paste pages that should link to you, verify the link and its rel | F |
| 126 | Reciprocal link checker | Confirms a partner page links back | F |
| 127 | Internal link finder | Scans your sitemap pages for mentions of a keyword to link from | F |
| 128 | Orphan page finder | Sitemap URLs with no internal links, for small sites | F |
| 129 | Click depth checker | Clicks from the homepage to a page, for small sites | F |
| 130 | Domain rank checker | Authority score for a domain | A (Open PageRank, free key) |
| 131 | Bulk domain rank checker | Same for a list | A (Open PageRank) |
| 132 | Top sites rank lookup | Position in a public top-million list | A (Tranco list) |
| 133 | Lost page finder | Old URLs of a domain from the archive, to redirect or restore | A (Wayback CDX) |
| 134 | Domain history checker | First seen date and snapshot count for an expired domain | A (Wayback) |
| 135 | Wayback snapshot viewer | Nearest archived copy of any URL | A (Wayback Availability) |
| 136 | Common Crawl presence checker | Is a URL in the open web crawl | A (Common Crawl index) |
| 137 | Anchor text analyzer | Upload a backlink export, see anchor distribution | C |
| 138 | Disavow file generator | Formats domains and URLs into a disavow file | C |
| 139 | Link rel attribute generator | Builds links with the right rel and target values | C |
| 140 | Link prospect query generator | Search queries for guest posts, resource pages, roundups | C |

## 7. Domain, DNS and hosting (22)

| # | Tool | What it does | Build |
|---|---|---|---|
| 141 | WHOIS lookup | Registrar, dates and status | A (RDAP) |
| 142 | Domain expiry checker | Days until expiry, bulk | A (RDAP) |
| 143 | DNS record lookup | A, AAAA, CNAME, TXT, NS, SOA | A (DNS over HTTPS) |
| 144 | DNS propagation checker | Same record from several public resolvers | A (Cloudflare, Google, Quad9 DoH) |
| 145 | MX lookup | Mail servers and priority | A (DoH) |
| 146 | SPF checker | Validates the record and counts lookups | A (DoH) |
| 147 | DKIM checker | Fetches and checks a selector | A (DoH) |
| 148 | DMARC checker | Explains the policy | A (DoH) |
| 149 | SPF and DMARC generator | Builds the records | C |
| 150 | Website IP and hosting lookup | IP, host company and location of a site | A (DoH plus a free IP data API) |
| 151 | What is my IP | Visitor IP and location | A (Netlify geo context) |
| 152 | Blacklist checker | Tests an IP against DNS blocklists | A (DoH to DNSBLs) |
| 153 | Subdomain finder | Subdomains seen in certificate logs | A (crt.sh, sometimes slow) |
| 154 | SSL certificate checker | Issuer, expiry, chain and hostname match | F |
| 155 | Website down checker | Is it down for everyone | F |
| 156 | Server response time checker | Time to first byte | F |
| 157 | CMS detector | Which platform a site runs on | F |
| 158 | WordPress theme and plugin detector | From asset paths in the page source | F |
| 159 | Shopify theme detector | Theme name from the page source | F |
| 160 | Squarespace template detector | Template family from the page source | F |
| 161 | CDN detector | Identifies the CDN from headers | F |
| 162 | Punycode converter | International domain names both ways | C |

## 8. Speed and images (22)

| # | Tool | What it does | Build |
|---|---|---|---|
| 163 | PageSpeed checker | Lighthouse scores for mobile and desktop | A (PageSpeed Insights API) |
| 164 | Bulk PageSpeed checker | Scores for a URL list | A (PageSpeed Insights) |
| 165 | Core Web Vitals checker | Real-user LCP, INP and CLS | A (CrUX API, free key) |
| 166 | Core Web Vitals history | Trend of field data over months | A (CrUX History API) |
| 167 | Render-blocking resource finder | Lists blocking CSS and JS | A (PageSpeed Insights) |
| 168 | Page weight breakdown | Bytes and requests by type | A (PageSpeed Insights) |
| 169 | Page size checker | HTML size and transfer size | F |
| 170 | Page image audit | Format, file size and dimensions of every image | F |
| 171 | Lazy-load checker | Which images have loading and size attributes | F |
| 172 | Third-party script detector | Lists external scripts and their vendors | F |
| 173 | Font checker | Fonts loaded and their font-display setting | F |
| 174 | Image compressor | Reduces JPG and PNG size in the browser | C |
| 175 | WebP converter | Converts images to WebP | C |
| 176 | Image resizer | Resize and crop to exact pixels | C |
| 177 | SVG optimizer | Cleans and shrinks SVG code | C |
| 178 | Favicon generator | All sizes and the head tags | C |
| 179 | Srcset generator | Responsive image markup | C |
| 180 | Preload tag generator | Preload, preconnect and dns-prefetch tags | C |
| 181 | HTML minifier | Shrinks HTML | C |
| 182 | CSS minifier | Shrinks CSS | C |
| 183 | JavaScript minifier | Shrinks JS | C |
| 184 | Website carbon calculator | Estimated CO2 per page view from page weight | F |

## 9. Local SEO (12)

| # | Tool | What it does | Build |
|---|---|---|---|
| 185 | Review rating calculator | How many five-star reviews to reach a target average | C |
| 186 | NAP consistency checker | Normalises and compares name, address, phone across listings | C |
| 187 | Google Maps embed generator | Embed code for an address | C |
| 188 | Opening hours schema generator | OpeningHoursSpecification markup | C |
| 189 | Business profile post preview | Character count and preview for profile posts | C |
| 190 | Service area title generator | Titles and H1s for service and city pages | C |
| 191 | Citation tracker builder | Checklist of directories with status, exported as a sheet | C |
| 192 | QR code generator | QR codes for review links and URLs | C |
| 193 | Geo meta tag generator | Geo position and region tags | C |
| 194 | Coordinates finder | Latitude and longitude for an address | A (OpenStreetMap Nominatim) |
| 195 | Google review link generator | Direct write-a-review link | A (Google Places, free tier, billing account required) |
| 196 | Review reply generator | Draft replies to reviews | AI |

## 10. Calculators and Search Console exports (17)

| # | Tool | What it does | Build |
|---|---|---|---|
| 197 | Search Console export analyzer | Upload a CSV, get striking-distance and low-CTR queries | C |
| 198 | Brand vs non-brand splitter | Splits an export by brand terms | C |
| 199 | CTR curve builder | Your own click-through rate by position from an export | C |
| 200 | CTR calculator | Clicks divided by impressions, with benchmarks | C |
| 201 | Organic traffic estimator | Volume times CTR for a target position | C |
| 202 | Traffic value calculator | Organic clicks priced at ad cost | C |
| 203 | Traffic forecast calculator | Compound monthly growth projection | C |
| 204 | Conversion rate calculator | Rate, and revenue from a rate change | C |
| 205 | A/B test significance calculator | Is the difference real | C |
| 206 | Sample size calculator | Visitors needed for a test | C |
| 207 | ROAS, CPC, CPM and CPA calculator | Paid media maths in one tool | C |
| 208 | Share of voice calculator | Your visibility against named competitors | C |
| 209 | AdSense revenue calculator | Earnings from traffic, CTR and CPC | C |
| 210 | SEO pricing calculator | Retainer estimate from scope | C |
| 211 | Percentage change calculator | Month over month and year over year | C |
| 212 | SEO audit checklist | Interactive checklist with progress and export | C |
| 213 | Site migration checklist | Pre-launch, launch and post-launch steps | C |

## 11. AI search and international (12)

| # | Tool | What it does | Build |
|---|---|---|---|
| 214 | AI crawler access checker | Does robots.txt allow GPTBot, ClaudeBot, PerplexityBot and others | F |
| 215 | AI bot robots.txt generator | Allow or block rules for each AI crawler | C |
| 216 | Llms.txt generator | Builds an llms.txt from a sitemap or page list | F |
| 217 | Llms.txt validator | Checks format and that linked pages resolve | F |
| 218 | AI traffic regex generator | Analytics filter matching ChatGPT, Perplexity, Gemini referrals | C |
| 219 | Citation readiness checker | Author, dates, sources, schema and answer-first structure on a page | F |
| 220 | Wikidata entity lookup | Entity IDs and a sameAs block for schema | A (Wikidata API) |
| 221 | Token counter | Approximate token length of a page or text | C |
| 222 | Country search URL builder | Google search links for another country and language | C |
| 223 | Hreflang sitemap generator | Sitemap with alternate language annotations | C |
| 224 | Language and country code lookup | Valid ISO codes for hreflang | C |
| 225 | Query fan-out generator | Sub-questions an AI search engine may run for a topic | AI |

## Free data sources behind the A tools

| Source | Used for | Limits to know |
|---|---|---|
| Google PageSpeed Insights API | Speed, page weight, blocking resources | Free; a key raises the daily quota |
| Chrome UX Report API | Real-user Core Web Vitals | Free key; only sites with enough traffic have data |
| RDAP | WHOIS data, expiry | Free, no key; some country domains have no RDAP |
| DNS over HTTPS (Cloudflare, Google, Quad9) | All DNS and email record tools | Free, no key, callable from the browser |
| Wayback Machine APIs | Lost pages, history, snapshots | Free; can be slow |
| Common Crawl index | Crawl presence | Free; slow, best cached |
| crt.sh | Subdomains | Free; unreliable under load |
| Open PageRank | Domain authority score | Free key, rate limited |
| Tranco | Top-million ranking | Free download, refresh periodically |
| Wikipedia, Wikimedia, Wikidata | Topics, pageviews, entities | Free; send a descriptive user agent |
| Autocomplete endpoints | Keyword suggestions | Unofficial; proxy and cache |
| LanguageTool public API | Grammar | Low rate limit, text length cap |
| IndexNow | URL submission | Free |
| OpenStreetMap Nominatim | Geocoding | One request per second, attribution required |

Search Console's API is also free. With Google sign-in it would allow a rank tracker based on average position, a live striking-distance finder, a content decay detector and bulk URL inspection. These need OAuth and Google's app verification, so they are a larger project than anything above.

## What cannot be built free

| Tool people ask for | Why not | Closest free substitute |
|---|---|---|
| Backlink checker | Needs a crawl index of the web | 125, 130, 133 |
| Search volume and keyword difficulty | Only paid data sets have it | 82 as a demand proxy, 197 for your own data |
| Live rank tracker | Needs search result scraping or a paid SERP API | Search Console average position |
| Domain Authority or Domain Rating | Proprietary scores | 130 |
| People Also Ask extractor | Needs search results | 78 |
| Local rank grid | Needs geo-located search results | None |
| AI content detector | No free method is reliable enough to publish | None |

## Build notes

- **One fetch function serves 66 tools.** Every F tool needs the same thing: fetch a URL, return status, headers and HTML. Build that once, then each tool is a parser on top.
- **That function must block internal addresses.** A public "fetch any URL" endpoint can be pointed at localhost, private IP ranges and cloud metadata addresses. Resolve the host and reject those before fetching, cap response size and time, and rate limit by IP.
- **Function time limits rule out full site crawls.** Tools 128 and 129 should cap at a few hundred pages and run the crawl loop from the browser, one function call per page.
- **The C tools cost nothing at any traffic level.** There are 109 of them.

## Suggested first 20

Chosen for reuse of the fetch function and for how often I see these on competing free tool sites. Not validated against search volume.

1. HTTP status code checker (21)
2. Redirect chain checker (22)
3. Broken link checker (24)
4. One-page SEO audit (14)
5. FAQ schema generator (59)
6. Word counter (99)
7. Google autocomplete keyword tool (73)
8. PageSpeed checker (163)
9. Core Web Vitals checker (165)
10. DNS record lookup (143)
11. WHOIS lookup (141)
12. SSL certificate checker (154)
13. CMS detector (157)
14. AI crawler access checker (214)
15. Llms.txt generator (216)
16. Search Console export analyzer (197)
17. Image compressor (174)
18. WebP converter (175)
19. Sitemap URL extractor (28)
20. Schema validator (55)
