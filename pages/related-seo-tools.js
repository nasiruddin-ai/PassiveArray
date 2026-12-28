// Topic links into the SEO suite (/<slug>/) from the rest of the site: blog posts, creator tool
// pages, the original SEO tools and the homepage.
// In December 2026 Search Console showed most suite pages as "Discovered - currently not indexed":
// Google knew the URLs from the sitemap but had not crawled them. Links from pages Google already
// indexes are what move a URL up its crawl queue, so every picked link here is chosen by topic.
//
// Each section carries data-links, so build.js leaves its heading out of the content hash: adding
// or changing these links never moves a page's sitemap lastmod (only a real text edit should).
//
// This file loads the suite's tool data straight from seo-suite/, not through pages/seo-suite.js,
// because creator-tools/build-tools.js requires it and pages/seo-suite.js requires build-tools.js.

const fs = require("fs");
const path = require("path");
const crypto = require("crypto");

const SUITE = path.join(__dirname, "..", "seo-suite");
const PA = require(path.join(SUITE, "kit.js"));
for (const f of fs.readdirSync(path.join(SUITE, "tools")).filter((x) => x.endsWith(".js")).sort()) require(path.join(SUITE, "tools", f));
const BY_SLUG = new Map(PA.tools.map((t) => [t.slug, t]));

const esc = (s) => String(s == null ? "" : s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

/* ------------------------------------------------------------------ creator topics
   Suite tools that are genuinely useful to a creator, each with the words that, in a post's slug,
   keyword or title (or a creator tool's slug and name), make it the right link for that page. */
const CREATOR_TOOLS = {
  "google-autocomplete-keyword-tool": "keyword keywords search tags rank ranking seo",
  "question-keyword-generator": "keyword keywords ideas questions search seo",
  "seed-keyword-generator": "keyword keywords niche niches ideas",
  "alphabet-soup-keyword-tool": "keyword keywords tags",
  "keyword-list-cleaner": "tags tag hashtags keyword keywords",
  "keyword-grouper": "keyword keywords tags",
  "keyword-intent-classifier": "keyword keywords search seo",
  "typo-keyword-generator": "keyword keywords",
  "comparison-keyword-finder": "vs alternatives alternative compare comparison",
  "ngram-analyzer": "competitor transcript description descriptions comment comments",
  "google-trends-comparison": "trend trends trending niche niches ideas vs",
  "wikipedia-pageviews-trend": "trend trends trending niche niches",
  "headline-analyzer": "title titles thumbnail thumbnails click ctr captions",
  "character-counter": "title titles description descriptions bio caption captions hashtags name username",
  "word-counter": "script description descriptions caption captions",
  "reading-time-calculator": "script long length",
  "case-converter": "title titles name names",
  "text-summarizer": "transcript script",
  "content-brief-generator": "script ideas",
  "video-schema-generator": "google rank ranking seo timestamp chapters",
  "image-resizer": "banner thumbnail thumbnails picture profile story size",
  "image-compressor": "banner thumbnail thumbnails picture",
  "webp-converter": "thumbnail thumbnails banner",
  "adsense-revenue-calculator": "pay rpm cpm revenue money make income earn ad monetized monetization",
  "ctr-calculator": "ctr click through thumbnail thumbnails impressions",
  "percentage-change-calculator": "down drop change increase growth engagement rate",
  "traffic-forecast-calculator": "forecast predict growth",
  "organic-traffic-value-calculator": "worth value",
  "conversion-rate-calculator": "affiliate merch memberships conversion sales",
  "roas-calculator": "sponsored sponsorship charge brand brands influencer ads marketing",
  "share-of-voice-calculator": "competitor competitors influencer brands marketing",
  "ab-test-significance-calculator": "test thumbnail thumbnails title titles compare",
  "qr-code-generator": "media kit obs subscribe link",
  "domain-rank-checker": "vet influencer business",
  "live-backlink-checker": "affiliate vet influencer",
};

// The fallback for each blog category when a post's own words match fewer than four tools.
const CATEGORY_POOLS = {
  "earnings": ["adsense-revenue-calculator", "ctr-calculator", "conversion-rate-calculator", "percentage-change-calculator"],
  "sponsorships": ["roas-calculator", "conversion-rate-calculator", "share-of-voice-calculator", "qr-code-generator", "ctr-calculator"],
  "engagement": ["percentage-change-calculator", "ctr-calculator", "ab-test-significance-calculator", "headline-analyzer", "character-counter", "conversion-rate-calculator"],
  "youtube-seo": ["google-autocomplete-keyword-tool", "question-keyword-generator", "seed-keyword-generator", "keyword-list-cleaner", "headline-analyzer", "video-schema-generator", "google-trends-comparison", "keyword-intent-classifier"],
  "growth": ["google-trends-comparison", "question-keyword-generator", "seed-keyword-generator", "headline-analyzer", "percentage-change-calculator", "content-brief-generator", "wikipedia-pageviews-trend"],
  "for-brands": ["roas-calculator", "share-of-voice-calculator", "conversion-rate-calculator", "domain-rank-checker", "live-backlink-checker", "ctr-calculator"],
};

/* ------------------------------------------------------------------ the original SEO tools
   Hand-picked suite tools that are the natural next step from each original tool page. */
const CLASSIC = {
  "serp-snippet-preview": ["title-tag-length-checker", "meta-description-length-checker", "title-tag-generator", "meta-description-generator", "rich-snippet-preview", "featured-snippet-checker"],
  "meta-tag-checker": ["bulk-meta-tag-checker", "meta-robots-checker", "canonical-tag-checker", "heading-extractor", "on-page-seo-checker", "duplicate-title-finder"],
  "schema-markup-generator": ["schema-validator", "rich-result-eligibility-checker", "faq-schema-generator", "local-business-schema-generator", "product-schema-generator", "json-ld-formatter"],
  "robots-txt-generator": ["googlebot-simulator", "indexability-checker", "ai-crawler-access-checker", "ai-bot-robots-txt-generator", "robots-meta-tag-generator", "crawl-budget-calculator"],
  "xml-sitemap-generator": ["sitemap-finder", "sitemap-url-extractor", "sitemap-status-checker", "hreflang-sitemap-generator", "indexnow-submitter", "orphan-page-finder"],
  "hreflang-tag-generator": ["hreflang-checker", "hreflang-sitemap-generator", "hreflang-language-codes", "canonical-tag-checker", "google-search-by-country"],
  "redirect-generator": ["redirect-chain-checker", "redirect-map-builder", "htaccess-generator", "http-status-code-checker", "www-redirect-checker", "trailing-slash-checker"],
  "open-graph-preview": ["meta-tag-generator", "image-resizer", "image-compressor", "rich-snippet-preview", "title-tag-length-checker"],
  "keyword-density-checker": ["word-counter", "ngram-analyzer", "keyword-placement-checker", "thin-content-checker", "stop-word-remover", "page-word-counter"],
  "heading-analyzer": ["heading-extractor", "table-of-contents-generator", "sentence-length-checker", "passive-voice-checker", "transition-word-checker", "headline-analyzer"],
  "utm-url-builder": ["url-parser", "url-encoder-decoder", "url-list-cleaner", "case-converter", "ctr-calculator", "conversion-rate-calculator"],
};

/* ------------------------------------------------------------------ directories
   Every suite category has one home on an older page about the same subject, so every suite tool has
   a link from a page Google already crawls, not only from other new suite pages. */
const DIRECTORY = {
  "serp-snippet-preview": [["onpage", "On-page and meta tag tools"], ["ai", "AI search and international SEO tools"]],
  "meta-tag-checker": [["technical", "Technical SEO and crawling tools"]],
  "schema-markup-generator": [["schema", "Structured data tools"], ["local", "Local SEO tools"]],
  "domain-age-checker": [["domain", "Domain, DNS and hosting tools"]],
  "domain-finder": [["links", "Link and domain authority tools"]],
  "plagiarism-checker": [["content", "Writing and content tools"]],
  "jpg-to-pdf": [["speed", "Image and page speed tools"]],
  "seo-roi-calculator": [["calc", "SEO calculators and Search Console tools"]],
  "research": [["keywords", "Keyword research tools for Google and other search engines"]],
};

// The homepage row: everyday tools people search for by name.
const HOME = ["word-counter", "character-counter", "whois-lookup", "dns-record-lookup", "what-is-my-ip", "http-status-code-checker",
  "redirect-chain-checker", "broken-link-checker", "pagespeed-checker", "image-compressor", "qr-code-generator", "title-tag-length-checker"];

function validate() {
  const lists = [["CREATOR_TOOLS", Object.keys(CREATOR_TOOLS)], ["HOME", HOME],
    ...Object.entries(CATEGORY_POOLS).map(([k, v]) => ["CATEGORY_POOLS." + k, v]),
    ...Object.entries(CLASSIC).map(([k, v]) => ["CLASSIC." + k, v])];
  for (const [where, list] of lists) for (const s of list) if (!BY_SLUG.has(s)) throw new Error("related-seo-tools.js " + where + ": no SEO suite tool " + s);
  const homed = new Set(Object.values(DIRECTORY).flat().map(([cat]) => cat));
  for (const t of PA.tools) if (!homed.has(t.cat)) throw new Error("related-seo-tools.js DIRECTORY: no home page for category " + t.cat);
  for (const k of Object.keys(CATEGORY_POOLS)) for (const s of CATEGORY_POOLS[k]) if (!CREATOR_TOOLS[s]) throw new Error("related-seo-tools.js CATEGORY_POOLS." + k + ": add " + s + " to CREATOR_TOOLS");
}
validate();

/* ------------------------------------------------------------------ picking */
const words = (s) => String(s || "").toLowerCase().split(/[^a-z0-9]+/).filter(Boolean);
// Stable tie-break, different for every page, so equally good tools share the links between pages.
const tieKey = (page, slug) => crypto.createHash("sha1").update(page + "|" + slug).digest("hex");

// A trigger word shared by many tools says less about which one fits, so each word counts
// 1 / (number of tools it triggers): "bio" points at one tool, "ideas" at several.
const WEIGHT = {};
for (const trig of Object.values(CREATOR_TOOLS)) for (const w of new Set(words(trig))) WEIGHT[w] = (WEIGHT[w] || 0) + 1;
for (const w of Object.keys(WEIGHT)) WEIGHT[w] = 1 / WEIGHT[w];

function pickCreator(pageKey, text, pool, n = 4) {
  const have = new Set(words(text));
  const scored = Object.entries(CREATOR_TOOLS).map(([slug, trig]) => {
    const fit = [...new Set(words(trig))].filter((w) => have.has(w)).reduce((s, w) => s + WEIGHT[w], 0);
    // The category pool only breaks ties and fills the gaps when the page's own words match too few tools.
    return { slug, score: fit + (pool.includes(slug) ? 0.1 : 0), key: tieKey(pageKey, slug) };
  }).filter((o) => o.score > 0);
  scored.sort((a, b) => b.score - a.score || (a.key < b.key ? -1 : 1));
  return scored.slice(0, n).map((o) => BY_SLUG.get(o.slug));
}

// Four suite tools for a blog post, from its slug and target keyword (titles add loose words such as
// "by channel size"), then its category.
function forPost(p) {
  const cat = (p.category && p.category.slug) || "";
  return pickCreator(p.slug, [p.slug, p.keyword || p.title].join(" "), CATEGORY_POOLS[cat] || CATEGORY_POOLS.growth);
}

// Four suite tools for a creator tool page.
function forCreatorTool(t) {
  const pool = t.platform === "YouTube" ? CATEGORY_POOLS["youtube-seo"] : CATEGORY_POOLS.engagement;
  return pickCreator(t.slug, [t.slug, t.name].join(" "), pool);
}

function forClassic(slug) {
  return (CLASSIC[slug] || []).map((s) => BY_SLUG.get(s));
}

/* ------------------------------------------------------------------ html */
// Card grid in the blog's own style (blog/build-blog.js toolCards).
function blogSection(list) {
  if (!list.length) return "";
  return `<section class="tools-used" data-links><h2>More free tools for this topic</h2><div class="grid c3">${list.map((t) => `<a class="card" href="/${t.slug}/"><span class="tagline"><span class="plat" style="color:var(--deep)">SEO TOOL</span></span><h3>${esc(t.name)}</h3><p>${esc(t.lead)}</p></a>`).join("")}</div></section>`;
}

// Plain link list in the "related-posts" card style used under tool guides.
function listSection(heading, list) {
  if (!list.length) return "";
  return `<section class="card related-posts" data-links><h2>${esc(heading)}</h2><div class="rp-list">${list.map((t) => `<a href="/${t.slug}/">${esc(t.name)}</a>`).join("")}<a href="/seo-tools/">All free SEO tools</a></div></section>`;
}

// The category lists for one page. plain: for the self-contained web tools, which do not load shared.css.
function directorySections(page, plain) {
  return (DIRECTORY[page] || []).map(([cat, heading]) => {
    const links = PA.tools.filter((t) => t.cat === cat).map((t) => `<a href="/${t.slug}/">${esc(t.name)}</a>`);
    return plain
      ? `<section data-links><h2>${esc(heading)}</h2><p>${links.join(" · ")}</p></section>`
      : `<section class="card related-posts" data-links><h2>${esc(heading)}</h2><div class="rp-list rp-dir">${links.join("")}</div></section>`;
  }).join("");
}

module.exports = { directorySections, DIRECTORY, forPost, forCreatorTool, forClassic, blogSection, listSection, HOME: HOME.map((s) => BY_SLUG.get(s)), CREATOR_TOOLS, CATEGORY_POOLS, CLASSIC, SUITE_COUNT: PA.tools.length };
