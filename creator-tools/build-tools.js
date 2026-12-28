// Generates the Passive Array site pages from tools.js.
//
//   node creator-tools/build-tools.js            -> writes into creator-tools/.out (tools only, for server.js)
//   require("./creator-tools/build-tools").buildInto(dir)   tools hub + 35 tool pages (used by the root build.js)
//   require("./creator-tools/build-tools").homePage()       the site home page HTML
//
// Output layout (relative to the target folder):
//   index.html               the tools directory with filters
//   shared.css, shared.js, site.js
//   <slug>/index.html        one page per tool

const fs = require("fs");
const path = require("path");
const { tools } = require("./tools");
const seoLinks = require("../pages/related-seo-tools.js"); // topic links into the SEO suite
const { isWaiting } = require("../pages/index-priority.js");
// Long-form guides live one per tool in creator-tools/guides/<slug>.js and are merged in here.
for (const t of tools) {
  const f = path.join(__dirname, "guides", t.slug + ".js");
  if (fs.existsSync(f)) Object.assign(t, require(f));
}

const HERE = __dirname;
// Netlify sets URL, Vercel sets VERCEL_PROJECT_PRODUCTION_URL (host only). SITE_URL overrides both.
// Change the fallback when the real domain is live.
const SITE = (
  process.env.SITE_URL ||
  process.env.URL ||
  (process.env.VERCEL_PROJECT_PRODUCTION_URL ? "https://" + process.env.VERCEL_PROJECT_PRODUCTION_URL : "") ||
  "https://passivearray.com"
).replace(/\/$/, "");
const BRAND = "Passive Array";
const TAGLINE = "Free tools for creators and brands";

const esc = (s) => String(s ?? "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

/* ------------------------------------------------------------------ shared chrome */
const MARK = (id) => `<svg viewBox="0 0 120 120" aria-hidden="true"><defs><linearGradient id="${id}" gradientUnits="userSpaceOnUse" x1="7" y1="7" x2="113" y2="113"><stop offset="0" stop-color="#2A9D8F"/><stop offset="1" stop-color="#5B6ABF"/></linearGradient></defs>${[0, 1, 2].map((r) => [0, 1, 2].map((c) => (r === 2 && c === 2 ? `<circle cx="98" cy="98" r="15" fill="#8FD3C7"/>` : `<rect x="${7 + c * 38}" y="${7 + r * 38}" width="30" height="30" rx="7" fill="url(#${id})"/>`)).join("")).join("")}</svg>`;

const ICON = {
  search: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/></svg>`,
  moon: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z"/></svg>`,
  arrow: `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg>`,
  check: `<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/></svg>`,
  compare: `<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="10" width="5" height="10" rx="1"/><rect x="10" y="4" width="5" height="16" rx="1"/><rect x="17" y="13" width="4" height="7" rx="1"/></svg>`,
  money: `<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M12 7v10M9.5 9.5h3.75a1.75 1.75 0 0 1 0 3.5H10.5a1.75 1.75 0 0 0 0 3.5H15"/></svg>`,
  chev: `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m6 9 6 6 6-6"/></svg>`,
  create: `<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3v3M12 18v3M3 12h3M18 12h3M5.6 5.6l2.1 2.1M16.3 16.3l2.1 2.1M5.6 18.4l2.1-2.1M16.3 7.7l2.1-2.1"/><circle cx="12" cy="12" r="3"/></svg>`,
};

// <head> lines for favicons and the link preview image. Files are copied to the site root by build.js.
// Google Search Console verification. The same tag goes on every page. Replace the token if the
// property is ever re-verified; an empty string leaves the tag out.
const GOOGLE_VERIFICATION = "iEH5a0QzRXb2Kg7UB2k-xXTEPeNOa-NQFCKFZ8pfG8Q";
const VERIFY_TAG = GOOGLE_VERIFICATION ? `<meta name="google-site-verification" content="${GOOGLE_VERIFICATION}">` : "";

// Analytics. Google Analytics 4 is the measurement stream; GTM_ID can also be
// set later if a tag manager container is ever wanted. Either one switches
// analytics on; with both blank the site emits no Google code at all.
//
// The measurement id is public (it appears in the page source), so it lives
// here rather than in an environment variable, and can still be overridden.
// Several streams can share one gtag.js: list them comma-separated.
const GA4_IDS = (process.env.GA4_ID !== undefined ? process.env.GA4_ID : "G-ZPSB0F8VM4,G-W12Z0YLW71").split(",").map((s) => s.trim()).filter(Boolean);
const GA4_ID = GA4_IDS[0] || "";
const GTM_ID = (process.env.GTM_ID || "").trim();
// Microsoft Clarity project id (session recordings and heatmaps). Public like
// the GA id; set CLARITY_ID to override it, or to an empty string to drop Clarity.
const CLARITY_ID = (process.env.CLARITY_ID !== undefined ? process.env.CLARITY_ID : "zbw63f7u7h").trim();
const ANALYTICS = !!(GA4_ID || GTM_ID || CLARITY_ID);

// Consent first, always. This runs before any Google script loads and denies
// every kind of storage, so no cookie is written and no advertising identifier
// is sent until the visitor accepts in the banner that site.js shows. A stored
// acceptance is applied here, before the tags fire, so a returning visitor is
// measured immediately instead of losing the first page of the session.
const CONSENT_HEAD = ANALYTICS ? `<script>
window.PA_ANALYTICS=true;window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments)}
gtag('consent','default',{ad_storage:'denied',ad_user_data:'denied',ad_personalization:'denied',analytics_storage:'denied',personalization_storage:'denied',functionality_storage:'granted',security_storage:'granted'});
try{if(localStorage.getItem('pa-consent')==='granted')gtag('consent','update',{analytics_storage:'granted'});}catch(e){}
</script>` : "";

// GA4 itself. dataLayer and gtag already exist above, so this only loads the
// library and configures the stream.
// gtag.js (~180 KB) is the heaviest file on the page, so it loads after the first scroll, tap or
// key press, or 6 seconds after load, whichever comes first. Consent defaults are set above it.
const GA4_HEAD = GA4_ID ? `<script>gtag('js',new Date());${GA4_IDS.map((id) => `gtag('config','${id}');`).join("")}
(function(){var done=false;function go(){if(done)return;done=true;var s=document.createElement('script');s.async=true;s.src='https://www.googletagmanager.com/gtag/js?id=${GA4_ID}';document.head.appendChild(s);}
['scroll','pointerdown','keydown','touchstart'].forEach(function(e){addEventListener(e,go,{once:true,passive:true});});
addEventListener('load',function(){setTimeout(go,6000);});})();</script>` : "";

const GTM_SCRIPT = GTM_ID ? `<script>(function(w,d,s,l,i){w[l]=w[l]||[];w[l].push({'gtm.start':new Date().getTime(),event:'gtm.js'});var f=d.getElementsByTagName(s)[0],j=d.createElement(s),dl=l!='dataLayer'?'&l='+l:'';j.async=true;j.src='https://www.googletagmanager.com/gtm.js?id='+i+dl;f.parentNode.insertBefore(j,f);})(window,document,'script','dataLayer','${GTM_ID}');</script>` : "";

// Clarity records how a page is used, which is more than counting, so unlike
// gtag it is not loaded at all until the visitor accepts. paClarity() runs
// Microsoft's standard snippet once and tells Clarity consent was given. It is
// called here for a stored acceptance, and by site.js when Accept is clicked.
const CLARITY_HEAD = CLARITY_ID ? `<script>
window.paClarity=function(){if(window.paClarity.on)return;window.paClarity.on=true;
(function(c,l,a,r,i,t,y){c[a]=c[a]||function(){(c[a].q=c[a].q||[]).push(arguments)};t=l.createElement(r);t.async=1;t.src="https://www.clarity.ms/tag/"+i;y=l.getElementsByTagName(r)[0];y.parentNode.insertBefore(t,y);})(window,document,"clarity","script","${CLARITY_ID}");
window.clarity('consentv2',{ad_Storage:'denied',analytics_Storage:'granted'});};
try{if(localStorage.getItem('pa-consent')==='granted')window.paClarity();}catch(e){}
</script>` : "";

const ANALYTICS_HEAD = [CONSENT_HEAD, GA4_HEAD, GTM_SCRIPT, CLARITY_HEAD].filter(Boolean).join("\n");
const GTM_BODY = GTM_ID ? `<noscript><iframe src="https://www.googletagmanager.com/ns.html?id=${GTM_ID}" height="0" width="0" style="display:none;visibility:hidden"></iframe></noscript>` : "";

const HEAD = `${VERIFY_TAG}
<link rel="icon" href="/favicon.ico" sizes="48x48">
<link rel="icon" href="/favicon.svg" type="image/svg+xml">
<link rel="apple-touch-icon" href="/apple-touch-icon.png">
<link rel="manifest" href="/site.webmanifest">
<link rel="alternate" type="application/rss+xml" title="${BRAND} RSS Feed" href="${SITE}/rss.xml">
<meta name="theme-color" content="#1F2A44">
<meta name="twitter:card" content="summary_large_image">
<!-- Prefetch a same-site page when a visitor starts to hover or tap its link, so it opens with no wait for the first byte. Prefetch only, so analytics never counts a page nobody opened. -->
<script type="speculationrules">{"prefetch":[{"source":"document","where":{"and":[{"href_matches":"/*"},{"not":{"href_matches":["/api/*","/login/*","/signup/*","/account/*","/app/*","/*\\\\?*"]}}]},"eagerness":"moderate"}]}</script>
${ANALYTICS_HEAD}`;

// The tools mega-menu. Built from the tool list so it can never drift out of
// date, and grouped the way people arrive: by what they are trying to do.
function megaMenu(root) {
  const bySlug = (s) => tools.find((t) => t.slug === s);
  const col = (title, slugs, more) => `<div class="mcol"><h4>${esc(title)}</h4>${
    slugs.map((s) => {
      const t = bySlug(s);
      return t ? `<a href="${root}creator-tools/${t.slug}/">${esc(t.name.replace(/^YouTube /, ""))}</a>` : "";
    }).join("")
  }${more ? `<a class="mmore" href="${root}${more[0]}">${esc(more[1])}</a>` : ""}</div>`;

  return `<div class="mega" id="mega-tools" hidden>
    <div class="wrap mgrid">
      ${col("Check a channel", ["youtube-monetization-checker", "youtube-subscriber-count-checker", "youtube-engagement-rate-calculator", "youtube-channel-quality-checker", "youtube-channel-comparison"], ["creator-tools/#check", "All checkers"])}
      ${col("Create content", ["youtube-title-generator", "youtube-description-generator", "youtube-video-ideas-generator", "youtube-script-outline-generator", "youtube-thumbnail-downloader"], ["creator-tools/#create", "All generators"])}
      ${col("Rank on YouTube", ["youtube-keyword-generator", "youtube-tag-generator", "youtube-title-analyzer", "youtube-niche-finder", "youtube-hashtag-generator"], ["creator-tools/#rank", "All SEO tools"])}
      ${col("Money and pricing", ["youtube-money-calculator", "youtube-sponsorship-price-calculator", "instagram-pricing-calculator", "tiktok-money-calculator", "instagram-emv-calculator"], ["creator-tools/#estimate", "All calculators"])}
      <div class="mcol">
        <h4>Other platforms</h4>
        <a href="${root}creator-tools/#Instagram">Instagram tools</a>
        <a href="${root}creator-tools/#TikTok">TikTok tools</a>
        <a href="${root}creator-tools/#Twitch">Twitch tools</a>
        <a href="${root}creator-tools/#X">X tools</a>
        <a class="mmore" href="${root}creator-tools/">View all ${tools.length} tools</a>
      </div>
    </div>
    <div class="mfoot"><div class="wrap">
      <span><b>Every tool is free.</b> No account needed. Sign in to track your channel and watch competitors from your dashboard.</span>
      <span class="mfoot-right"><span class="gslot" data-google-slot data-google-size="medium" data-google-width="210" hidden></span><a href="${root}compare/">Compare with vidIQ and TubeBuddy</a></span>
    </div></div>
  </div>
  <div class="mega small" id="mega-resources" hidden>
    <div class="wrap mgrid three">
      <div class="mcol"><h4>Learn</h4>
        <a href="${root}blog/">Blog</a>
        <a href="${root}blog/category/youtube-seo/">YouTube SEO guides</a>
        <a href="${root}blog/category/earnings/">What creators earn</a>
        <a href="${root}blog/category/sponsorships/">Pricing a sponsorship</a>
        <a href="${root}faq/">Questions and answers</a>
      </div>
      <div class="mcol"><h4>Compare</h4>
        <a href="${root}compare/vidiq-alternative/">Passive Array vs vidIQ</a>
        <a href="${root}compare/tubebuddy-alternative/">Passive Array vs TubeBuddy</a>
        <a href="${root}compare/">All comparisons</a>
        <a href="${root}pricing/">Pricing: free tools, optional Pro</a>
      </div>
      <div class="mcol"><h4>Product &amp; Services</h4>
        <a href="${root}app/">Creator Dashboard</a>
        <a href="${root}youtube-seo-service/">Done-For-You YouTube SEO</a>
        <a href="${root}youtube-extension/">Chrome Extension</a>
        <a href="${root}about/">About Passive Array</a>
        <a href="${root}contact/">Contact</a>
      </div>
    </div>
  </div>`;
}

function header(root, active, withSearch) {
  const link = (href, label, key) => `<a href="${root}${href}"${active === key ? ' class="active"' : ""}>${label}</a>`;
  return `<header class="site-header"><div class="wrap">
  <a class="brand" href="${root}" aria-label="${BRAND} home">${MARK("m" + Math.random().toString(36).slice(2, 6))}<span>Passive <b>Array</b></span></a>
  ${withSearch ? `<form class="hsearch" data-search role="search">${ICON.search}<label for="hq" style="position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0);margin:0">Check a channel</label><input id="hq" type="text" placeholder="Paste a link or @handle" autocomplete="off"><button type="submit">Check</button></form>` : ""}
  <nav class="nav" id="site-nav">
    <button type="button" class="navbtn${active === "tools" ? " active" : ""}" data-mega="mega-tools" aria-expanded="false" aria-controls="mega-tools">Tools ${ICON.chev}</button>
    <button type="button" class="navbtn${["blog", "compare", "extension"].includes(active) ? " active" : ""}" data-mega="mega-resources" aria-expanded="false" aria-controls="mega-resources">Resources ${ICON.chev}</button>
    ${link("research/", "Research", "research")}${link("youtube-seo-service/", "SEO Service", "service")}${link("pricing/", "Pricing", "pricing")}${link("about/", "About", "about")}
    <span class="gslot mob" data-google-slot data-google-size="large" data-google-width="260" hidden></span><a class="navmob" href="${root}app/">Dashboard</a><a class="navmob" href="${root}youtube-seo-service/">SEO Service</a><a class="navmob" href="${root}youtube-extension/">Extension</a><a class="navmob" href="${root}blog/">Blog</a><a class="navmob" href="${root}compare/">Compare</a></nav>
  <div class="hactions">
    <button type="button" class="iconbtn" data-theme-toggle aria-label="Switch to dark mode">${ICON.moon}</button>
    <a class="hlogin" href="${root}login/" data-login-link>Log in</a>
    <span class="gslot" data-google-slot data-google-size="medium" data-google-width="196" hidden></span>
    <a class="btn hsignup" href="${root}signup/" data-signup-link>Start now</a>
    <button type="button" class="iconbtn menubtn" data-menu aria-label="Open menu" aria-expanded="false" aria-controls="site-nav"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M4 7h16M4 12h16M4 17h16"/></svg></button>
  </div>
</div>${megaMenu(root)}</header>`;
}

const POPULAR_SLUGS = ["youtube-monetization-checker", "youtube-money-calculator", "youtube-tag-generator", "youtube-subscriber-count-checker", "youtube-engagement-rate-calculator", "youtube-keyword-generator", "youtube-title-generator", "youtube-sponsorship-price-calculator"];

const WEB_TOOLS = [
  ["seo-tools/", "All Free SEO Tools", "Every Passive Array SEO tool in one searchable list: checkers, generators, lookups and calculators."],
  ["meta-tag-checker/", "Meta Tag Checker", "Check any page's title, description, robots, canonical, headings, Open Graph and schema, with a fix for each."],
  ["serp-snippet-preview/", "SERP Snippet Preview", "See how your title and meta description look in Google, measured in pixels on desktop and mobile."],
  ["schema-markup-generator/", "Schema Markup Generator", "Build valid JSON-LD for FAQs, local businesses, articles, products, organisations and people."],
  ["robots-txt-generator/", "Robots.txt Generator & Tester", "Generate a valid robots.txt file for Googlebot and AI crawlers and test any URL path."],
  ["xml-sitemap-generator/", "XML Sitemap Generator", "Build a Google-ready sitemap.xml with lastmod, changefreq and priority, plus duplicate checks."],
  ["hreflang-tag-generator/", "Hreflang & Canonical Generator", "Generate HTML hreflang alternate tags and XML xhtml:link blocks for multilingual sites."],
  ["redirect-generator/", "301 Redirect Rule Generator", "Bulk-generate 301/302 redirect rules for vercel.json, .htaccess, Netlify and Nginx."],
  ["open-graph-preview/", "Open Graph & Social Preview", "Preview how your link looks on Facebook, LinkedIn, X and WhatsApp, and copy og: tags."],
  ["keyword-density-checker/", "Keyword Density Checker", "Analyze word count, reading time and top 1, 2 and 3-word keyword density."],
  ["heading-analyzer/", "Heading & Readability Checker", "Inspect your H1–H6 heading tree, catch skipped levels and check Flesch readability."],
  ["utm-url-builder/", "SEO Slug & UTM Builder", "Clean messy titles into SEO URL slugs and build UTM campaign tracking links."],
  ["domain-finder/", "Domain Finder", "Type a name idea and see which domains are free to buy right now."],
  ["domain-age-checker/", "Domain Age Checker", "Find out when a domain was first registered and how old it is."],
  ["plagiarism-checker/", "Plagiarism Checker", "Paste text, upload a file or enter a URL. Each sentence is marked plagiarised or unique."],
  ["jpg-to-pdf/", "JPG to PDF Converter", "Turn images into a PDF. Everything happens in your browser."],
  ["seo-roi-calculator/", "SEO ROI Calculator", "Estimate the traffic, conversions and revenue first-page rankings could bring."],
];

function footer(root, note) {
  const col = (title, links) => `<div class="fcol"><h2 class="fh">${esc(title)}</h2>${links.map(([href, label]) => `<a href="${/^https?:/.test(href) ? href : root + href}">${esc(label)}</a>`).join("")}</div>`;
  return `<footer class="site-footer"><div class="wrap">
  <div class="fgrid">
    <div class="fbrand">
      <a class="brand" href="${root}" aria-label="${BRAND} home">${MARK("f" + Math.random().toString(36).slice(2, 6))}<span>Passive <b>Array</b></span></a>
      <p>${TAGLINE}. Live data from official APIs, the formula on every page, nothing behind a wall.</p>
      <form class="fnews" data-subscribe data-kind="newsletter" novalidate>
        <label for="fn-email">Weekly creator report</label>
        <div class="row"><input id="fn-email" type="email" name="email" placeholder="you@example.com" required autocomplete="email"><button type="submit" class="btn">Subscribe</button></div>
        <input type="text" name="website" tabindex="-1" autocomplete="off" class="hp" aria-hidden="true">
        <span class="fmsg" data-msg>Benchmarks, rate changes and new tools — one email a week.</span>
      </form>
    </div>
    ${col("YouTube & Creator", [
      ["creator-tools/youtube-monetization-checker/", "Monetization Checker"],
      ["creator-tools/youtube-money-calculator/", "YouTube Money Calculator"],
      ["creator-tools/youtube-tag-generator/", "Tag & Keyword Generator"],
      ["creator-tools/youtube-channel-growth-tracker/", "Channel Growth Tracker"],
      ["creator-tools/youtube-comment-audit/", "Comment Health Audit"],
      ["creator-tools/", `All ${tools.length} Creator Tools`],
    ])}
    ${col("Research & Platform", [
      ["app/", "Creator Dashboard"],
      ["youtube-extension/", "Chrome Extension"],
      ["research/", "Keyword Research"],
      ["research/outliers/", "Outlier Video Finder"],
      ["research/shorts/", "Viral Shorts Finder"],
      ["compare/vidiq-alternative/", "Passive Array vs vidIQ"],
    ])}
    ${col("SEO & Web Utilities", [
      ["meta-tag-checker/", "Meta Tag Checker"],
      ["serp-snippet-preview/", "SERP Snippet Preview"],
      ["schema-markup-generator/", "Schema Markup Generator"],
      ["domain-finder/", "Domain Name Finder"],
      ["domain-age-checker/", "Domain Age Checker"],
      ["seo-roi-calculator/", "SEO ROI Calculator"],
      ["seo-tools/", "All SEO Tools"],
    ])}
    ${col("Company", [
      ["about/", "About Us"],
      ["founder/", "Founder"],
      ["pricing/", "Pricing ($9/mo Pro)"],
      ["blog/", "Creator Blog"],
      ["youtube-seo-service/", "YouTube SEO Service"],
      ["contact/", "Contact"],
    ])}
  </div>
  <div class="fbottom">
    <span>&copy; ${new Date().getFullYear()} ${BRAND}. ${esc(note || "Estimates use public numbers and typical industry rates. A starting point, not a guarantee.")}</span>
    <nav><a href="${root}privacy/">Privacy Policy</a><a href="${root}terms/">Terms of Use</a><a href="${root}refund-policy/">Refund Policy</a><a href="${root}faq/">FAQ</a><a href="${root}mcp">MCP API</a><button type="button" class="flink" data-consent-open hidden>Cookie choices</button></nav>
  </div>
</div></footer>`;
}

function trimMeta(s, max = 160) {
  s = String(s || "").trim();
  if (s.length <= max) return s;
  const cut = s.slice(0, max);
  const dot = Math.max(cut.lastIndexOf(". "), cut.lastIndexOf("; "), cut.lastIndexOf(": "));
  if (dot >= max * 0.65) return cut.slice(0, dot + 1).trim();
  const comma = cut.lastIndexOf(", ");
  if (comma >= max * 0.72) return cut.slice(0, comma).trim() + ".";
  const space = cut.lastIndexOf(" ");
  return (space > 0 ? cut.slice(0, space) : cut).replace(/[,;:\s]+$/, "") + ".";
}

/* ------------------------------------------------------------------ tool metadata */
const INTENTS = {
  check: { label: "Check an account", sub: "Live data for YouTube and Twitch, typed numbers for the rest", icon: "check" },
  compare: { label: "Compare", sub: "Two or three accounts side by side, leader marked on every row", icon: "compare" },
  estimate: { label: "Estimate money or price", sub: "Always a range, with the formula on the page", icon: "money" },
  fake: { label: "Spot fakes", sub: "Suspicion scores from the numbers on a profile", icon: "check" },
  find: { label: "Find creators", sub: "Search YouTube by niche, country or a channel you already like", icon: "check" },
  create: { label: "Create content", sub: "Titles, descriptions, ideas, scripts and hashtags", icon: "create" },
  rank: { label: "Rank on YouTube", sub: "Keywords, tags, title scoring and niche research", icon: "search" },
};
function intentOf(t) {
  if (t.intent) return t.intent;
  if (t.api === "ai") return "create";
  if (t.compare || t.action === "compare") return "compare";
  if (/fake/.test(t.slug)) return "fake";
  if (/find|search|lookalike/.test(t.slug)) return "find";
  if (/money|pricing|sponsorship|emv/.test(t.slug)) return "estimate";
  return "check";
}
const isLive = (t) => t.api === "youtube" || t.api === "twitch";
const PLATFORMS = ["YouTube", "Instagram", "TikTok", "Twitch", "X"];
const PLAT_COLOR = { YouTube: "#CC0000", Instagram: "#C13584", TikTok: "#1F2A44", Twitch: "#6441A5", X: "#5A6478" };

function toolCard(t, root) {
  return `<a class="card" href="${root}creator-tools/${t.slug}/" data-intent="${intentOf(t)}" data-platform="${t.platform}"><span class="tagline"><span class="plat ${t.platform}">${t.platform.toUpperCase()}</span>${isLive(t) ? '<span class="live">LIVE</span>' : ""}</span><h3>${esc(t.name)}</h3><p>${esc(t.short)}</p></a>`;
}

/* ------------------------------------------------------------------ form fields */
function fieldHtml(f, prefix = "", wide = false) {
  const id = prefix + f.id;
  const hint = f.hint ? `<span class="hint">${esc(f.hint)}</span>` : "";
  const req = f.optional ? "" : " required";
  let control;
  if (f.type === "select") {
    const opts = (f.options || []).map(([v, l]) => `<option value="${esc(v)}"${String(f.value ?? "") === String(v) ? " selected" : ""}>${esc(l)}</option>`).join("");
    control = `<select id="${id}" name="${id}">${opts}</select>`;
  } else if (f.type === "file") {
    control = `<input type="file" id="${id}" name="${id}" accept="${esc(f.accept || "image/*")}"${req}>`;
  } else if (f.type === "textarea") {
    control = `<textarea id="${id}" name="${id}" rows="${f.rows || 6}" placeholder="${esc(f.placeholder || "")}"${req}>${esc(f.value || "")}</textarea>`;
  } else {
    const attrs = [
      `type="${f.type === "number" ? "number" : "text"}"`, `id="${id}"`, `name="${id}"`,
      f.placeholder != null ? `placeholder="${esc(f.placeholder)}"` : "",
      f.value != null ? `value="${esc(f.value)}"` : "",
      f.min != null ? `min="${f.min}"` : "", f.max != null ? `max="${f.max}"` : "",
      f.step != null ? `step="${f.step}"` : f.type === "number" ? `step="any"` : "",
      f.type === "number" ? `inputmode="decimal"` : "", req.trim(),
    ].filter(Boolean).join(" ");
    control = `<input ${attrs}>`;
  }
  return `<div class="field${wide || f.type === "textarea" ? " wide" : ""}"><label for="${id}">${esc(f.label)}</label>${hint}${control}</div>`;
}

function formHtml(t) {
  if (t.compare) {
    const cols = t.compare.labels.map((label, i) => {
      const prefix = "abc"[i] + "_";
      const optional = i === 2;
      const fields = t.compare.fields.map((f) => fieldHtml(optional ? { ...f, optional: true } : f, prefix)).join("");
      return `<div class="col"><h2>${esc(label)}${optional ? ' <span class="hint" style="display:inline">optional</span>' : ""}</h2>${fields}</div>`;
    }).join("");
    return `<div class="cols">${cols}</div>`;
  }
  const inputs = t.inputs || [];
  // The first text input (the channel or topic) spans the full row when there are other fields.
  return `<div class="fields${inputs.length > 5 ? " fields-many" : ""}">${inputs.map((f, i) => fieldHtml(f, "", i === 0 && inputs.length > 1 && f.type === "text")).join("")}</div>`;
}

function buttonLabel(t) {
  if (t.buttonLabel) return t.buttonLabel;
  if (t.compare || t.action === "compare") return "Compare";
  if (t.action === "search" || t.action === "lookalike") return "Find channels";
  if (t.api === "ai") return "Generate";
  if (t.api) return "Check";
  if (t.buttonLabel) return t.buttonLabel;
  if (/generator/.test(t.slug)) return "Generate";
  return "Calculate";
}

const ENTITIES = { "&amp;": "&", "&lt;": "<", "&gt;": ">", "&quot;": '"', "&#39;": "'", "&apos;": "'", "&nbsp;": " ", "&mdash;": "—", "&ndash;": "–", "&rsquo;": "’", "&lsquo;": "‘", "&rdquo;": "”", "&ldquo;": "“", "&hellip;": "…" };
function stripHtml(s) {
  return String(s || "")
    .replace(/<[^>]+>/g, " ")
    .replace(/&(?:#(\d+)|#x([0-9a-fA-F]+)|[a-zA-Z]+);/g, (m, dec, hex) => (dec ? String.fromCodePoint(Number(dec)) : hex ? String.fromCodePoint(parseInt(hex, 16)) : ENTITIES[m] || m))
    .replace(/\s+/g, " ")
    .trim();
}

function ldScripts(jsonld) {
  if (!jsonld) return "";
  const items = Array.isArray(jsonld) ? jsonld.filter(Boolean) : [jsonld];
  return items.map((x) => `<script type="application/ld+json">${JSON.stringify(x).replace(/</g, "\\u003c")}</script>`).join("\n");
}

// extra (optional): { dateModified, sources: [{ name, url }] }. Sources become schema.org `citation`.
function webPageLd(name, url, description, extra = {}) {
  const ld = {
    "@context": "https://schema.org",
    "@type": "WebPage",
    name,
    description,
    url,
    isAccessibleForFree: true,
    isPartOf: { "@type": "WebSite", name: BRAND, url: SITE + "/" },
    publisher: { "@type": "Organization", name: BRAND, url: SITE + "/" },
  };
  if (extra.dateModified) ld.dateModified = extra.dateModified;
  if (extra.sources && extra.sources.length) ld.citation = extra.sources.map((s) => ({ "@type": "CreativeWork", name: s.name, url: s.url }));
  return ld;
}

/* When a tool guide's rules and figures were last checked, as an ISO 8601 date for dateModified.
   `checkedOn` ("2026-12-20") wins when a tool sets it. Otherwise the month and year that open
   `guideUpdated` ("October 2026", "December 2026 against ...") give "2026-10": ISO 8601 at month
   precision, because the day was never recorded and must not be invented. Null when neither is set,
   so a page with no checked date gets no dateModified rather than a made-up one. */
const MONTHS = ["january", "february", "march", "april", "may", "june", "july", "august", "september", "october", "november", "december"];
function checkedIso(t) {
  if (t.checkedOn && /^\d{4}-\d{2}-\d{2}$/.test(t.checkedOn)) return t.checkedOn;
  const m = /^\s*([a-z]+)\s+(\d{4})\b/i.exec(t.guideUpdated || "");
  const mi = m ? MONTHS.indexOf(m[1].toLowerCase()) : -1;
  return mi >= 0 ? `${m[2]}-${String(mi + 1).padStart(2, "0")}` : null;
}

// Guide sources a tool cites: [{ name, url }], http(s) links only.
function guideSourcesOf(t) {
  return (t.guideSources || []).filter((s) => s && s.name && /^https?:\/\//.test(s.url || ""));
}

function toolAppLd({ name, url, description, category }) {
  return {
    "@context": "https://schema.org",
    "@type": "WebApplication",
    name,
    url,
    description,
    applicationCategory: category,
    operatingSystem: "Any (runs in a web browser)",
    browserRequirements: "Requires JavaScript",
    isAccessibleForFree: true,
    offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
    publisher: { "@type": "Organization", name: BRAND, url: SITE + "/" },
  };
}

function jsonLd(t, url) {
  const page = webPageLd(t.name, url, t.short, { dateModified: checkedIso(t), sources: guideSourcesOf(t) });
  const app = toolAppLd({ name: t.name, url, description: t.short, category: "MultimediaApplication" });
  if (!t.faq || !t.faq.length) return ldScripts([page, app]);
  // The FAQ is also printed on the page (guideHtml). Google no longer shows FAQ rich results (May 2026); the markup stays valid schema.org.
  return ldScripts([page, app, faqLd(t.faq)]);
}

/* Long-form guide and FAQ under a tool. Sections: { h, p: [html], list: [html], table: { head, rows } }.
   Written for people first; related phrases appear where they answer a real question, never as lists. */
// Articles that list this tool in their front matter, linked back from the tool page.
function relatedArticles(t) {
  const list = POSTS.filter((p) => (p.tools || []).includes(t.slug)).slice(0, 3);
  if (!list.length) return "";
  return `<section class="card related-posts"><h2>Read the guides behind this tool</h2><div class="rp-list">${list.map((p) => `<a href="/blog/${p.slug}/">${esc(p.title)}</a>`).join("")}</div></section>`;
}

function faqLd(faq) {
  return { "@context": "https://schema.org", "@type": "FAQPage", mainEntity: faq.map(([q, a]) => ({ "@type": "Question", name: stripHtml(q), acceptedAnswer: { "@type": "Answer", text: stripHtml(a) } })) };
}

function guideHtml(t) {
  if (!t.guide && !t.faq) return "";
  const slug = (s) => String(s).toLowerCase().replace(/<[^>]+>/g, "").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 60);
  const secs = (t.guide || []).map((s) => ({ ...s, id: slug(s.h) }));
  const sec = (s) => `<section class="guide-sec" id="${s.id}"><h2>${esc(s.h)}</h2>${(s.p || []).map((p) => `<p>${p}</p>`).join("")}${s.list ? `<${s.ordered ? "ol" : "ul"}>${s.list.map((li) => `<li>${li}</li>`).join("")}</${s.ordered ? "ol" : "ul"}>` : ""}${s.table ? `<div class="tablewrap"><table><thead><tr>${s.table.head.map((h) => `<th>${esc(h)}</th>`).join("")}</tr></thead><tbody>${s.table.rows.map((r) => `<tr>${r.map((c) => `<td>${c}</td>`).join("")}</tr>`).join("")}</tbody></table></div>` : ""}${(s.after || []).map((p) => `<p>${p}</p>`).join("")}</section>`;
  const faqTitle = t.faqTitle || "Frequently asked questions";
  const faq = t.faq && t.faq.length ? `<section class="guide-sec guide-faq" id="faq"><h2>${esc(faqTitle)}</h2><div class="faq">${t.faq.map(([q, a]) => `<details><summary>${esc(q)}</summary><p>${a}</p></details>`).join("")}</div></section>` : "";
  const toc = secs.map((s) => `<a href="#${s.id}">${esc(s.h)}</a>`).join("") + (faq ? `<a href="#faq">${esc(faqTitle)}</a>` : "");
  // Related links in the sidebar: the cluster mates of a creator tool, if this is one.
  const mates = t.slug && typeof clusterMates === "function" ? relatedTools(t.slug) : [];
  const related = mates.length ? `<div class="ga-box"><h3>Related tools</h3>${mates.map((o) => `<a href="/creator-tools/${o.slug}/">${esc(anchorName(o))}</a>`).join("")}</div>` : "";
  const aside = `<aside class="guide-aside" aria-label="On this page">
    <div class="ga-box"><h3>On this page</h3><nav class="ga-toc">${toc}</nav></div>
    ${t.cta === false ? "" : `<div class="ga-box ga-cta"><b>Free, no sign-up</b><span>Everything in this guide is built into the tool above.</span><a class="btn" href="#top">Use the tool</a></div>`}
    ${related}
    ${t.platform === "YouTube" ? `<div class="ga-box ga-cta"><b>Want this done for you?</b><span>Keyword research, titles, tags and channel structure by the founder.</span><a class="btn ghost" href="/youtube-seo-service/">YouTube SEO service</a></div>` : ""}
  </aside>`;
  const note = t.guideUpdated ? authorBox("Guide by", t.guideUpdated, guideSourcesOf(t)) : "";
  return `<article class="card guide"><div class="guide-main">${secs.map(sec).join("")}${faq}${note}</div>${aside}</article>`;
}

/* ------------------------------------------------------------------ author card */
// Shown under every tool guide and blog post. Facts match FOUNDER in pages/site-pages.js
// (LinkedIn, October 2026): SEO since March 2022, based in Dhaka.
const AUTHOR = {
  name: "Nasir Uddin",
  photo: "/founder-nasir-192.webp",
  role: "Founder of Passive Array \u00b7 SEO and AI automation specialist",
  bio: "Nasir has worked in SEO since 2022, for e-commerce stores, affiliate sites and design agencies. He builds Passive Array's free tools to show their working, and checks the rules and figures on each page against the platforms' own help pages.",
  linkedin: "https://www.linkedin.com/in/seoconsultantnasir/",
};
// sources (optional): [{ name, url }] shown as links under the checked date, so the primary
// sources a guide was checked against can be followed, not just named.
function authorBox(label, checked, sources = []) {
  const a = AUTHOR;
  const src = sources.length ? `<p class="author-sources">Sources: ${sources.map((s) => `<a href="${esc(s.url)}" rel="noopener" target="_blank">${esc(s.name)}</a>`).join(" · ")}</p>` : "";
  return `<aside class="author-box" aria-label="About the author">
  <a class="author-photo" href="/founder/"><img src="${a.photo}" alt="${esc(a.name)}" width="72" height="72" loading="lazy" decoding="async"></a>
  <div class="author-body">
    <div class="author-kicker">${esc(label)}</div>
    <div class="author-name"><a href="/founder/">${esc(a.name)}</a></div>
    <div class="author-role">${a.role}</div>
    <p>${esc(a.bio)}</p>
    <div class="author-meta"><span>Rules and figures checked ${esc(checked)}</span><a href="/founder/">About Nasir</a><a href="${a.linkedin}" rel="noopener" target="_blank">LinkedIn</a></div>${src ? "\n    " + src : ""}
  </div>
</aside>`;
}

/* ------------------------------------------------------------------ tool page */
// Topic clusters. Each tool's "Next steps" links stay inside its cluster first, so authority
// flows between related pages and up to the cluster's pillar (listed first).
const CLUSTERS = [
  ["youtube-money-calculator", "youtube-monetization-checker", "youtube-sponsorship-price-calculator", "youtube-channel-value-calculator", "youtube-channel-quality-checker"],
  ["youtube-sponsorship-price-calculator", "youtube-engagement-rate-calculator", "instagram-pricing-calculator", "tiktok-pricing-calculator", "youtube-money-calculator"],
  ["youtube-engagement-rate-calculator", "instagram-engagement-rate-calculator", "tiktok-engagement-rate-calculator", "youtube-channel-quality-checker", "instagram-engagement-rate-benchmark"],
  ["youtube-keyword-generator", "youtube-tag-generator", "youtube-title-generator", "youtube-title-analyzer", "youtube-description-generator", "youtube-hashtag-generator", "youtube-niche-finder"],
  ["youtube-subscriber-count-checker", "youtube-channel-growth-tracker", "youtube-monetization-checker", "youtube-channel-quality-checker", "youtube-channel-comparison", "youtube-engagement-rate-calculator"],
  ["instagram-fake-follower-checker", "tiktok-fake-follower-checker", "instagram-audit", "tiktok-audit", "find-youtube-influencers-by-niche", "youtube-lookalike-finder"],
  ["youtube-video-ideas-generator", "youtube-script-outline-generator", "youtube-title-generator", "youtube-thumbnail-downloader", "youtube-channel-name-generator"],
  ["instagram-engagement-rate-calculator", "instagram-engagement-rate-benchmark", "instagram-likes-to-followers-ratio", "instagram-follower-to-following-ratio", "instagram-money-calculator", "instagram-pricing-calculator"],
  ["instagram-hashtag-generator", "instagram-caption-analyzer", "instagram-bio-generator", "instagram-content-ideas-generator", "instagram-growth-advisor"],
  ["tiktok-engagement-rate-calculator", "tiktok-money-calculator", "tiktok-pricing-calculator", "tiktok-likes-to-followers-ratio", "tiktok-account-comparison"],
  ["find-youtube-influencers-by-niche", "search-youtube-influencers-by-location", "youtube-lookalike-finder", "youtube-channel-comparison"],
  ["twitch-follower-count-checker", "twitch-follower-tracker", "twitch-channel-comparison", "youtube-subscriber-count-checker"],
  ["youtube-channel-growth-tracker", "youtube-subscriber-count-checker", "youtube-channel-comparison", "youtube-channel-quality-checker", "twitch-follower-tracker"],
  ["youtube-comment-audit", "youtube-comment-analyzer", "youtube-comment-exporter", "youtube-comment-search", "youtube-first-comment-finder", "youtube-comment-picker", "youtube-blocked-words-list"],
  ["youtube-channel-value-calculator", "youtube-money-calculator", "youtube-monetization-checker", "youtube-sponsorship-price-calculator"],
  ["x-follower-to-following-ratio", "x-account-comparison", "instagram-follower-to-following-ratio"],
  ["top-youtube-channels-by-country", "youtube-most-subscribed-channels", "youtube-trending-tags-by-country", "search-youtube-influencers-by-location", "youtube-channel-comparison"],
  ["youtube-trending-tags-by-country", "youtube-tag-generator", "youtube-hashtag-generator", "youtube-tag-extractor", "youtube-keyword-generator"],
  ["youtube-emv-calculator", "tiktok-emv-calculator", "instagram-emv-calculator", "youtube-sponsorship-price-calculator", "tiktok-pricing-calculator"],
  ["tiktok-average-views-calculator", "tiktok-engagement-rate-calculator", "tiktok-pricing-calculator", "tiktok-money-calculator", "tiktok-emv-calculator"],
  ["youtube-video-seo-checker", "youtube-title-analyzer", "youtube-tag-extractor", "youtube-description-generator", "youtube-channel-keywords-finder"],
  ["youtube-channel-keywords-finder", "youtube-tag-extractor", "youtube-channel-comparison", "youtube-lookalike-finder", "youtube-keyword-generator"],
  ["youtube-video-stats-checker", "youtube-playlist-length-calculator", "youtube-tag-extractor", "youtube-comment-analyzer", "youtube-video-seo-checker"],
  ["youtube-watch-hours-calculator", "youtube-monetization-checker", "youtube-money-calculator", "youtube-channel-growth-tracker"],
  ["youtube-subscribe-link-generator", "youtube-embed-code-generator", "youtube-timestamp-link-generator", "youtube-channel-id-finder", "youtube-thumbnail-downloader"],
  ["youtube-cpm-calculator", "youtube-rpm-calculator", "youtube-money-calculator", "youtube-sponsorship-price-calculator", "youtube-channel-value-calculator"],
  ["youtube-rpm-calculator", "youtube-cpm-calculator", "youtube-money-calculator", "youtube-monetization-checker", "youtube-watch-hours-calculator"],
  ["youtube-chapters-checker", "youtube-video-seo-checker", "youtube-timestamp-link-generator", "youtube-description-generator", "youtube-title-analyzer"],
  ["video-bitrate-calculator", "video-file-size-calculator", "aspect-ratio-calculator", "youtube-thumbnail-tester", "youtube-embed-code-generator"],
  ["instagram-username-generator", "tiktok-username-generator", "youtube-channel-name-generator", "instagram-bio-generator"],
  ["youtube-tag-sorter", "youtube-tag-generator", "youtube-tag-extractor", "youtube-hashtag-generator", "youtube-video-seo-checker"],
  ["youtube-milestone-calculator", "youtube-channel-growth-tracker", "youtube-subscriber-count-checker", "youtube-monetization-checker", "youtube-watch-hours-calculator"],
  ["youtube-channel-video-exporter", "youtube-upload-schedule-checker", "youtube-channel-comparison", "youtube-comment-exporter", "youtube-channel-keywords-finder"],
  ["youtube-demonetization-checker", "youtube-title-analyzer", "youtube-monetization-checker", "youtube-video-seo-checker", "youtube-blocked-words-list"],
  ["tiktok-username-generator", "tiktok-account-comparison", "tiktok-engagement-rate-calculator", "tiktok-money-calculator"],
  ["x-account-comparison", "x-follower-to-following-ratio", "youtube-channel-comparison", "tiktok-account-comparison"],
];
function clusterMates(slug) {
  const out = [];
  for (const c of CLUSTERS) if (c.includes(slug)) for (const s of c) if (s !== slug && !out.includes(s)) out.push(s);
  return out.map((s) => tools.find((o) => o.slug === s)).filter(Boolean);
}
// The sidebar's related tools. Usually the first four cluster mates. A page Google already crawls
// shows six and shares them out among the tools still waiting for a first crawl: cluster mates
// first, then tools for the same platform and job, each new link going to the least linked.
let SHARED = null;
function relatedTools(slug) {
  if (!SHARED) {
    SHARED = new Map();
    const waits = (o) => isWaiting(`/creator-tools/${o.slug}/`);
    const links = new Map(tools.map((o) => [o, 0]));
    for (const t of tools.filter((o) => !waits(o))) {
      const mates = clusterMates(t.slug);
      if (!mates.length) continue;
      const fit = (o) => (mates.includes(o) ? 3 : 0) + (o.platform === t.platform ? (intentOf(o) === intentOf(t) ? 1 : 0.5) : 0);
      const list = [];
      while (list.length < 6) {
        const best = tools.filter((o) => o !== t && waits(o) && fit(o) && !list.includes(o))
          .map((o) => [fit(o) / (1 + links.get(o)) ** 2, o]).sort((a, b) => b[0] - a[0])[0];
        if (!best || list.length >= 4) break;
        list.push(best[1]);
        links.set(best[1], links.get(best[1]) + 1);
      }
      // Always keep the closest cluster mates too, crawled or not.
      for (const o of mates) if (list.length < 6 && !list.includes(o)) list.push(o);
      SHARED.set(t.slug, list);
    }
  }
  return SHARED.get(slug) || clusterMates(slug).slice(0, 4);
}
function siblingMates(slug) {
  const primaries = [];
  const mates = [];
  for (const c of CLUSTERS) {
    if (!c.includes(slug)) continue;
    if (c[0] !== slug && !primaries.includes(c[0])) primaries.push(c[0]);
    for (const s of c) if (s !== slug && !mates.includes(s)) mates.push(s);
  }
  const out = [];
  const max = Math.max(primaries.length, mates.length);
  for (let i = 0; i < max; i++) {
    if (i < primaries.length && !out.includes(primaries[i])) out.push(primaries[i]);
    if (i < mates.length && !out.includes(mates[i])) out.push(mates[i]);
  }
  return out.map((s) => tools.find((o) => o.slug === s)).filter(Boolean);
}
// Short keyword anchor: the tool's name, which is its main search phrase.
const anchorName = (o) => o.name.replace(/ (Twitter)/, "");

let POSTS = [];
function setPosts(posts) { POSTS = posts || []; }

function toolPage(template, t) {
  const root = "../../";
  const url = `${SITE}/creator-tools/${t.slug}/`;
  const same = tools.filter((o) => o.platform === t.platform && o.slug !== t.slug);
  const sibs = siblingMates(t.slug).filter((o) => o.platform === t.platform).concat(same).filter((o, i, a) => a.indexOf(o) === i).slice(0, 4);
  const siblings = sibs.map((o) => `<a href="../${o.slug}/">${esc(anchorName(o))}</a>`).join("");
  // A tool can name its own follow-ups with "next"; otherwise pick nearby ones.
  const picked = (t.next || []).map((s) => tools.find((o) => o.slug === s)).filter(Boolean);
  // Three cluster links plus one rotating slot to a priority page, so money pages keep
  // receiving links from across the site, not only from their own cluster.
  const PRIORITY = ["youtube-monetization-checker", "youtube-subscriber-count-checker", "youtube-money-calculator", "youtube-engagement-rate-calculator", "youtube-tag-generator", "youtube-keyword-generator", "youtube-title-analyzer", "youtube-sponsorship-price-calculator"];
  const idx = tools.indexOf(t);
  const withPriority = (list) => {
    const base = list.filter((o) => o.slug !== t.slug).slice(0, 3);
    for (let k = 0; k < PRIORITY.length; k++) {
      const s = PRIORITY[(idx + k) % PRIORITY.length];
      if (s !== t.slug && !base.some((o) => o.slug === s)) { const o = tools.find((x) => x.slug === s); if (o) { base.push(o); break; } }
    }
    return base;
  };
  const nextList = withPriority(picked.length ? picked : clusterMates(t.slug).length >= 3 ? clusterMates(t.slug) : [
    ...same.filter((o) => intentOf(o) !== intentOf(t)).slice(0, 3),
    ...tools.filter((o) => o.platform !== t.platform && intentOf(o) === intentOf(t)).slice(0, 1),
  ]).slice(0, 4).map((o) => `<a class="tp-next-card" href="../${o.slug}/"><b>${esc(anchorName(o))}</b><span>${esc(o.short)}</span></a>`).join("");
  // "Try an example": values for the required fields that start empty. A field can carry its
  // own "example"; YouTube lookups fall back to a well-known public channel or video.
  const EX_BY_ID = t.platform === "YouTube" && t.api !== "ai" ? { channel: "@mkbhd", video: "https://www.youtube.com/watch?v=dQw4w9WgXcQ" } : {};
  let example = null, runOnly = false;
  const hasFile = (t.inputs || []).some((f) => f.type === "file");
  // Browser comparisons: fill accounts A and B from the fields' own "e.g." hints, B a size up.
  if (t.compare && !t.api) {
    const ex = {};
    let ok = true;
    ["a_", "b_"].forEach((pre, col) => t.compare.fields.forEach((f) => {
      if (f.type === "number") {
        const m = /e\.g\.\s+([\d,.]+)$/.exec(String(f.placeholder || ""));
        if (!m) { ok = false; return; }
        const n = parseFloat(m[1].replace(/,/g, ""));
        ex[pre + f.id] = String(col ? Math.round(n * 1.6) : n);
      } else ex[pre + f.id] = col ? "@example_two" : "@example_one";
    }));
    if (ok) example = ex;
  }
  // The thumbnail tester has nothing to type, so its example is a sample image drawn in the browser.
  if (hasFile) example = { __image: 1 };
  if (!t.compare) {
    const need = (t.inputs || []).filter((f) => !f.optional && f.type !== "file" && f.type !== "select" && (f.value == null || f.value === ""));
    const ex = {};
    // Otherwise the field's own "e.g." placeholder is the example, so the two never disagree.
    const fromHint = (f) => {
      const ph = String(f.placeholder || "");
      if (f.type === "textarea" && ph.indexOf(String.fromCharCode(10)) >= 0) return ph;
      const m = /e\.g\.\s+(.+)$/.exec(ph);
      if (!m) return null;
      if (f.type === "number") { const n = m[1].replace(/,/g, ""); return /^[\d.]+$/.test(n) ? n : null; }
      return f.type === "textarea" ? m[1] : m[1].split(/,\s| or /)[0].trim();
    };
    (t.inputs || []).forEach((f) => { const v = f.example != null ? f.example : EX_BY_ID[f.id] != null ? EX_BY_ID[f.id] : fromHint(f); if (v != null && (f.value == null || f.value === "")) ex[f.id] = v; });
    if (need.length && need.every((f) => ex[f.id] != null) && !hasFile) example = ex;
    // Live lookups with nothing left to fill (only menus): the panel offers the run button itself.
    if (!need.length && t.api && !t.autorun && !hasFile) runOnly = true;
  }
  const live = !t.api && !(t.inputs || []).some((f) => f.type === "file");
  const meta = "Free · No account · " + (t.api === "youtube" ? "Live data from the YouTube API" : t.api === "twitch" ? "Live data from the Twitch API" : t.api === "ai" ? "Works without signing in" : "Runs in your browser");
  const privacy = t.api === "youtube" || t.api === "twitch" ? `Reads public data from the official ${t.api === "twitch" ? "Twitch" : "YouTube"} API. No sign-in to your account.` : t.api === "ai" ? "" : "Runs in your browser. Nothing you type is sent anywhere.";
  const stage = `<div class="stage-empty"><div class="k">YOUR RESULT</div><div class="v">${hasFile ? "Choose an image" : live ? "Fill in the form" : "Ready when you are"}</div><div class="n">${esc(t.short)}</div>${example ? '<div class="hactions"><button type="button" class="btn mint" id="tryex">' + (hasFile ? "Try a sample image" : "Try an example") + "</button></div>" : runOnly ? '<div class="hactions"><button type="button" class="btn mint" id="tryrun">' + esc(buttonLabel(t)) + "</button></div>" : ""}</div>`;
  const wbClass = (t.compare ? " wb-stack" : "") + (live ? " wb-live" : "");
  const clientTool = {
    slug: t.slug, name: t.name, platform: t.platform, api: t.api || null, action: t.action || null, autorun: !!t.autorun, params: t.params || null, downloadNeedsAccount: !!t.downloadNeedsAccount,
    compare: t.compare ? { labels: t.compare.labels, fields: t.compare.fields.map((f) => ({ id: f.id, label: f.label, type: f.type })) } : null,
    inputs: (t.inputs || []).map((f) => ({ id: f.id, label: f.label, type: f.type, optional: !!f.optional })),
    example: example,
  };
  let seoTitle = t.seoTitle || t.name + " | " + BRAND;
  if (seoTitle.length > 65 && seoTitle.endsWith(" | " + BRAND)) {
    seoTitle = seoTitle.slice(0, -(" | " + BRAND).length);
  }
  const seoDesc = trimMeta(t.seoDescription || t.short, 160);
  const convBanner = `<div class="result-cta">
    <div class="result-cta-copy"><b>Want daily tracking or hands-on YouTube SEO?</b><span>Track up to 100 channels in the Dashboard ($9/mo), or book a channel audit with founder Nasir Uddin.</span></div>
    <div class="result-cta-actions"><a class="btn" href="${root}app/">Open Dashboard</a><a class="btn ghost" href="${root}youtube-seo-service/">YouTube SEO Service &rarr;</a></div>
  </div>`;
  return template
    .replace(/{{title}}/g, esc(seoTitle))
    .replace(/{{description}}/g, esc(seoDesc))
    .replace(/{{root}}/g, root)
    .replace(/{{name}}/g, esc(t.name))
    .replace(/{{short}}/g, esc(t.short))
    .replace(/{{intro}}/g, esc(t.intro))
    .replace(/{{platform}}/g, esc(t.platform))
    .replace(/{{platformSlug}}/g, esc(t.platform))
    .replace(/{{canonical}}/g, url)
    .replace("{{head}}", HEAD)
    .replace("{{gtmbody}}", GTM_BODY)
    .replace("{{header}}", header(root, "tools", true))
    .replace("{{footer}}", footer(root, `Data for live tools comes from the official ${t.platform === "Twitch" ? "Twitch" : "YouTube"} API. Estimates are a starting point, not a guarantee.`))
    .replace("{{jsonld}}", jsonLd(t, url))
    .replace("{{form}}", formHtml(t))
    .replace("{{meta}}", esc(meta))
    .replace("{{privacy}}", esc(privacy))
    .replace("{{stage}}", stage)
    .replace("{{wbClass}}", wbClass)
    .replace("{{button}}", buttonLabel(t))
    .replace("{{siblings}}", siblings)
    .replace("{{convBanner}}", convBanner)
    .replace("{{howTitle}}", esc(t.howTitle || "How this number is worked out"))
    .replace("{{how}}", (t.how || []).map((h) => `<li>${esc(h)}</li>`).join(""))
    .replace("{{next}}", nextList)
    .replace("{{guide}}", guideHtml(t) + relatedArticles(t) + seoLinks.listSection("Free SEO tools that go with this one", seoLinks.forCreatorTool(t)))
    .replace("{{tooljson}}", JSON.stringify(clientTool).replace(/</g, "\\u003c"));
}

/* ------------------------------------------------------------------ directory (creator-tools/index.html) */
// The four tools the all-tools page leads with, each with a line icon.
const HUB_ICON = (d) => `<svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
const HUB_FEATURED = [
  ["youtube-money-calculator", HUB_ICON('<path d="M12 2v20"/><path d="M17 6H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"/>')],
  ["youtube-video-seo-checker", HUB_ICON('<path d="M3 17l6-6 4 4 8-8"/><path d="M15 7h6v6"/>')],
  ["youtube-subscriber-count-checker", HUB_ICON('<circle cx="9" cy="8" r="4"/><path d="M2 21a7 7 0 0 1 14 0"/><path d="M19 8v6"/><path d="M16 11h6"/>')],
  ["youtube-tag-extractor", HUB_ICON('<path d="M20 12l-8 8-9-9V3h8z"/><circle cx="7.5" cy="7.5" r="1.5"/>')],
];

function directoryPage() {
  const root = "../";
  const fbtn = (filter, value, label, on, dot) => `<button type="button" class="fbtn${on ? " on" : ""}" data-filter="${filter}" data-value="${esc(value)}">${dot ? `<i style="background:${dot}"></i>` : ""}${esc(label)}</button>`;
  const groups = Object.entries(INTENTS).map(([key, meta]) => {
    const list = tools.filter((t) => intentOf(t) === key);
    if (!list.length) return "";
    return `<section class="group" id="${key}"><h2>${esc(meta.label)} <span class="sub">${esc(meta.sub)}</span></h2><div class="grid c4">${list.map((t) => toolCard(t, root)).join("")}</div></section>`;
  }).join("");
  return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>All ${tools.length} Free YouTube &amp; Creator Tools | ${BRAND}</title>
<meta name="description" content="${tools.length} free tools for creators and brands: engagement and money calculators, fake follower checks, audits, comparisons, influencer finders and generators.">
<link rel="canonical" href="${SITE}/creator-tools/">
<meta property="og:title" content="All ${tools.length} Free YouTube &amp; Creator Tools | ${BRAND}">
<meta property="og:description" content="${TAGLINE}: YouTube, Instagram, TikTok, Twitch and X.">
${HEAD}
<link rel="preload" href="/fonts/poppins-600.woff2" as="font" type="font/woff2" crossorigin>
<link rel="preload" href="/fonts/poppins-400.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="shared.css">
<script>try{var t=localStorage.getItem("pa-theme-v2");document.documentElement.setAttribute("data-theme",t==="dark"?"dark":"light");}catch(e){document.documentElement.setAttribute("data-theme","light");}</script>
</head>
<body data-root="${root}">${GTM_BODY}
${header(root, "tools", true)}
<main class="wrap" data-directory>
  <div class="hub-hero">
    <div class="crumbs"><a href="${root}">Home</a> / All tools</div>
    <h1>${tools.length} free creator tools</h1>
    <p class="intro">No account. Every number shows its working. Search, or pick by what you want to do.</p>
    <div class="search-row hub-search">${ICON.search}<label for="dq" style="position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0);margin:0">Search tools</label><input id="dq" type="search" placeholder="Search ${tools.length} tools by name or by what they do"></div>
    <div class="filters">
      <div class="row">${fbtn("platform", "all", "All " + tools.length, true)}${PLATFORMS.map((p) => fbtn("platform", p, `${p} ${tools.filter((t) => t.platform === p).length}`, false, PLAT_COLOR[p])).join("")}</div>
      <div class="row">${fbtn("intent", "all", "Everything", true)}${Object.entries(INTENTS).map(([k, m]) => fbtn("intent", k, m.label)).join("")}</div>
    </div>
  </div>
  <section class="hub-feat" data-feat>
    <h2>Most used <span class="sub">Start here</span></h2>
    <div class="grid c4">${HUB_FEATURED.map(([slug, icon], i) => { const t = tools.find((o) => o.slug === slug); return t ? `<a class="feat${i === 0 ? " lead" : ""}" href="${root}creator-tools/${t.slug}/">${icon}<b>${esc(t.name)}</b><span>${esc(t.short)}</span></a>` : ""; }).join("")}</div>
  </section>
  ${groups}
  <p class="empty" style="display:none">No tool matches. Clear a filter or try another word.</p>
</main>
${footer(root)}
<script defer src="site.js"></script>
</body>
</html>`;
}

/* ------------------------------------------------------------------ home (dist/index.html) */


// Small abstract mock-ups for the capability blocks. Deliberately not
// screenshots: they show the shape of each answer without pretending to be
// real data from a real channel.
const STEP_ART = [
  `<div class="art">
    <div class="art-head">Keyword ideas <b>38</b></div>
    <div class="art-chips"><span>how to youtube seo</span><span>youtube seo for beginners</span><span>best youtube seo</span><span>youtube seo mistakes</span><span class="dim">+34 more</span></div>
    <div class="art-row"><span>Niche score</span><b>65 / 100</b></div>
    <div class="art-bar"><i style="width:65%"></i></div>
  </div>`,
  `<div class="art">
    <div class="art-head">Title score <b>83 / 100</b></div>
    <div class="art-title">5 YouTube SEO Mistakes That Kill Your Views</div>
    <div class="art-row"><span>Length</span><b>43 / 60</b></div><div class="art-bar"><i style="width:100%"></i></div>
    <div class="art-row"><span>Keyword position</span><b>Front</b></div><div class="art-bar"><i style="width:100%"></i></div>
    <div class="art-row"><span>Click appeal</span><b>Number + strong word</b></div><div class="art-bar"><i style="width:72%"></i></div>
  </div>`,
  `<div class="art">
    <div class="art-head">Channel check <b>Live</b></div>
    <div class="art-tiles"><div><b>41K</b><span>Subscribers</span></div><div><b>22K</b><span>Avg views</span></div><div><b>4.8%</b><span>Engagement</span></div><div><b>54%</b><span>Views per sub</span></div></div>
    <div class="art-row"><span>Quality score</span><b>78 / 100</b></div>
    <div class="art-bar"><i style="width:78%"></i></div>
  </div>`,
  `<div class="art">
    <div class="art-head">Monthly ad earnings</div>
    <div class="art-big">$200 <span>to</span> $1,600</div>
    <div class="art-row"><span>400,000 views x $0.50 to $4.00 RPM</span></div>
    <div class="art-bar wide"><i style="width:38%"></i></div>
    <div class="art-row"><span>Sponsored integration</span><b>$2,400 to $6,000</b></div>
  </div>`,
];


/* ------------------------------------------------------------------ home page
   Structure follows what works on the pages people compare us with: a promise,
   proof, the differentiator stated plainly, numbered capability blocks, a tool
   finder, and an FAQ that search engines can read. The difference is that every
   claim here is checkable and every tool it points at is actually free. */

// Used on the home page and, as structured data, by search engines.
const HOME_FAQ = [
  ["Is Passive Array really free?",
    "Yes, and there is no trial to expire. Every one of the tools works without an account, without a card, and without a credit limit. The site runs on free hosting and free API allowances, which is why it can stay that way."],
  ["Do I need an account?",
    "No. Nothing on this site is behind a sign-in. An account is optional and lets you link your YouTube channel to your Creator Dashboard and watch up to 3 channels for free. Every tool works whether you have an account or not."],
  ["How is this different from vidIQ or TubeBuddy?",
    "Those are subscriptions with a free tier attached. The free tier is a sample: a limited number of AI credits a month, a sign-in with Google before you see anything, and the useful parts reserved for the paid plan. Here the result loads first and nothing is reserved."],
  ["Where do the numbers come from?",
    "Live YouTube and Twitch figures come from those platforms' official APIs. Instagram, TikTok and X have no free public API, so those tools work from numbers you type in, and say so on the page. Every estimate shows the formula that produced it."],
  ["Why do you not show search volume for keywords?",
    "Because nobody outside Google has YouTube's search volume. Every tool that displays one is modelling it, usually from web search data, then presenting the guess with a precision it has not earned. We show what the top results are actually doing instead, which is measured rather than modelled."],
  ["Are the earnings figures accurate?",
    "They are ranges, not payslips. Revenue per thousand views swings with your niche, your audience's country and your share of Shorts, so a single figure would be a lie. We show the range and the assumption behind each end, and you can change the assumptions."],
  ["Is there a browser extension?",
    "Yes, and it is free too. It puts engagement rate, hidden tags, views per day and a keyword score directly on YouTube's video, channel and search pages."],
];

// Guides linked by name from the home page (after the three newest posts). Order is display order.
const HOME_GUIDES = [
  "youtube-monetization-requirements", "how-much-does-youtube-pay-per-view", "what-is-cpm-on-youtube",
  "youtube-click-through-rate", "how-to-avoid-copyright-on-youtube", "youtube-content-id",
  "ways-to-make-money-on-youtube", "how-long-can-youtube-shorts-be", "youtube-shorts-thumbnail",
  "how-youtube-seo-works", "youtube-algorithm-explained", "how-to-tell-if-a-youtube-channel-is-monetized",
];

const homeV2 = require("./home-v2.js");
/* The brand's identity for AI search and Knowledge Graph matching: one description, used the same way
   in the Organization schema as on the Chrome Web Store, Glama and llms.txt, and links to profiles the
   brand itself owns (not the founder's personal ones, which belong to his Person on /founder/). */
const ORG_DESCRIPTION = (creatorCount, seoCount) =>
  `Passive Array is a free website with ${creatorCount} creator tools for YouTube, Instagram, TikTok, Twitch and X and ${seoCount} SEO tools for websites, with no sign-up. Every page shows its formula or method.`;
const ORG_SAME_AS = [
  "https://chromewebstore.google.com/detail/passive-array-youtube-seo/folfdjnhhipokaandmpdaimjcfcgebep",
  "https://github.com/nasiruddin-ai/PassiveArray",
  "https://glama.ai/mcp/connectors/com.passivearray/mcp",
];
// Same count as the /seo-tools/ hub: suite tools plus the original web tools (minus the hub itself).
const seoToolTotal = () => seoLinks.SUITE_COUNT + WEB_TOOLS.filter(([href]) => href !== "seo-tools/").length;

function homePage(posts = []) {
  const root = "";
  const liveCount = tools.filter(isLive).length;
  const seoTotal = seoToolTotal();
  const PLAT_ICON = {
    YouTube: `<span class="pbadge yt" aria-hidden="true"><svg width="20" height="20" viewBox="0 0 24 24"><path fill="#fff" d="M9.5 8.5v7l6-3.5z"/></svg></span>`,
    Instagram: `<span class="pbadge ig" aria-hidden="true"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="2"><rect x="4" y="4" width="16" height="16" rx="5"/><circle cx="12" cy="12" r="3.5"/><circle cx="17" cy="7" r="1" fill="#fff" stroke="none"/></svg></span>`,
    TikTok: `<span class="pbadge tt" aria-hidden="true"><svg width="20" height="20" viewBox="0 0 24 24"><path fill="#fff" d="M13.5 4h2.6c.2 1.8 1.4 3.2 3.2 3.4v2.6c-1.2 0-2.3-.4-3.2-1v6.2a4.9 4.9 0 1 1-4.9-4.9c.3 0 .6 0 .9.1v2.7a2.3 2.3 0 1 0 1.4 2.1z"/></svg></span>`,
    Twitch: `<span class="pbadge tw" aria-hidden="true"><svg width="20" height="20" viewBox="0 0 24 24"><path fill="#fff" d="M5 4h14v9l-4 4h-3l-2 2H8v-2H5zm2 2v8h3v2l2-2h3l2-2V6zm6 2h2v4h-2zm-4 0h2v4H9z"/></svg></span>`,
    X: `<span class="pbadge x" aria-hidden="true"><svg width="20" height="20" viewBox="0 0 24 24"><path fill="#fff" d="M5 5h3.5l3.4 4.7L15.8 5H19l-5.6 6.5L19.5 19H16l-3.7-5L8 19H4.8l6-6.9z"/></svg></span>`,
  };
  const tick = `<svg class="tick" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m5 12 5 5L20 7"/></svg>`;

  /* ---- 3. tool finder: every tool, filtered client-side by search and intent ---- */
  const FIRST = ["youtube-monetization-checker", "youtube-keyword-generator", "youtube-tag-generator", "youtube-channel-quality-checker", "youtube-money-calculator", "youtube-title-analyzer",
    "instagram-engagement-rate-calculator", "tiktok-fake-follower-checker", "twitch-channel-comparison", "youtube-subscriber-count-checker", "instagram-hashtag-generator", "youtube-sponsorship-price-calculator"];
  const ordered = FIRST.map((s) => tools.find((t) => t.slug === s)).filter(Boolean).concat(tools.filter((t) => !FIRST.includes(t.slug)));
  const finderCard = (t, i) => `<a class="tcard" href="${root}creator-tools/${t.slug}/" data-intent="${intentOf(t)}" data-platform="${esc(t.platform)}" data-text="${esc((t.name + " " + t.short + " " + t.platform).toLowerCase())}"${i >= 12 ? " hidden data-more" : ""}>
      <div class="tcard-top">${PLAT_ICON[t.platform] || ""}<span class="tplat">${esc(t.platform)}</span>${isLive(t) ? '<span class="live">LIVE</span>' : ""}</div>
      <h3>${esc(t.name.replace(/^(YouTube|Instagram|TikTok|Twitch|X \(Twitter\)) /, ""))}</h3>
      <p>${esc(t.short)}</p>
    </a>`;
  const intentCounts = {};
  const platCounts = {};
  tools.forEach((t) => {
    const k = intentOf(t); intentCounts[k] = (intentCounts[k] || 0) + 1;
    platCounts[t.platform] = (platCounts[t.platform] || 0) + 1;
  });
  const PLAT_ORDER = ["YouTube", "Instagram", "TikTok", "Twitch", "X (Twitter)"];
  const platChips = `<button type="button" class="fbtn on" data-platform-filter="all">All Platforms <small>${tools.length}</small></button>` +
    PLAT_ORDER.filter((p) => platCounts[p]).map((p) => `<button type="button" class="fbtn" data-platform-filter="${esc(p)}">${esc(p === "X (Twitter)" ? "X" : p)} <small>${platCounts[p]}</small></button>`).join("");
  const CHIP_ORDER = ["rank", "check", "estimate", "create", "fake", "compare", "find"];
  const chips = `<button type="button" class="fbtn on" data-intent-filter="all">All</button>` +
    CHIP_ORDER.filter((k) => intentCounts[k]).map((k) => `<button type="button" class="fbtn" data-intent-filter="${k}">${esc(INTENTS[k].label)} <small>${intentCounts[k]}</small></button>`).join("");

  /* ---- 4. numbered capabilities ---- */
  const NUMBERED = [
    ["01", "Keyword research that is measured", "What the top results actually do for a keyword: views per day, channel sizes, freshness. Never a modelled search volume.", "research/", ICON.search, "teal"],
    ["02", "Outlier videos, refreshed daily", "Videos and Shorts doing 3x to 100x what their channel normally does, from the last 90 days. The biggest surprises, not the biggest channels.", "research/outliers/", ICON.compare, "indigo"],
    ["03", "Channel checks on live data", "Monetization signals, engagement rate, views per subscriber and a quality score, straight from the YouTube and Twitch APIs.", "creator-tools/youtube-channel-quality-checker/", '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3l7 3v5c0 5-3.5 8.5-7 10-3.5-1.5-7-5-7-10V6z"/><path d="m9 12 2 2 4-4"/></svg>', "mint"],
    ["04", "Watch channels over time", "Save channels to a watchlist and see 7-day and 30-day change. Pro adds a Monday email of who moved and CSV export.", "app/", ICON.money, "gold"],
  ];
  const numbered = NUMBERED.map(([n, title, text, href, icon, tone]) => `<a class="numcard ${tone}" href="${root}${href}">
      <div class="numcard-top"><span class="num">${n}</span><span class="numcard-ic">${icon}</span></div>
      <h3>${esc(title)}</h3><p>${esc(text)}</p>
    </a>`).join("");

  /* ---- 5. comparison, on the dark band. Real rows, checked by hand. ---- */
  const CMP = [
    ["Keyword research", "Free", "Limited", "Limited"],
    ["Tag and title generation", "Free, unlimited", "AI credits", "Limited"],
    ["Monetization check", "Free", "No", "No"],
    ["Channel audit and engagement", "Free", "Free", "Free"],
    ["Instagram, TikTok and Twitch", "Included", "Instagram only", "No"],
    ["Works without an account", "Yes", "No", "No"],
    ["Formula shown on the page", "Always", "No", "No"],
    ["Paid plan", "$9/mo, watchlist and exports only", "From $16.58/mo billed yearly", "Paid plans"],
  ];
  const cmpCell = (v, us) => {
    const good = /^(free|yes|included|always)/i.test(v);
    return `<td class="${us ? "us" : ""}${good ? " good" : ""}">${good ? tick : ""}<span>${esc(v)}</span></td>`;
  };

  const faqHtml = HOME_FAQ.map(([q, a]) => `<details><summary>${esc(q)}</summary><p>${esc(a)}</p></details>`).join("");
  const jsonld = [
    { "@context": "https://schema.org", "@type": "WebSite", name: BRAND, url: SITE + "/", description: TAGLINE,
      potentialAction: { "@type": "SearchAction", target: SITE + "/creator-tools/youtube-subscriber-count-checker/?channel={search_term_string}", "query-input": "required name=search_term_string" } },
    { "@context": "https://schema.org", "@type": "Organization", name: BRAND, url: SITE + "/", logo: SITE + "/icon-512.png",
      description: ORG_DESCRIPTION(tools.length, seoTotal),
      foundingDate: "2026",
      founder: { "@type": "Person", name: "Nasir Uddin", url: SITE + "/founder/" },
      // The brand's own profiles. The founder's personal LinkedIn and GitHub sit on his Person (/founder/).
      sameAs: ORG_SAME_AS },
    webPageLd(`${tools.length} Free YouTube SEO & Creator Tools`, SITE + "/", `${tools.length} free creator tools for YouTube, Instagram, TikTok, Twitch and X, and ${seoTotal} free SEO tools for websites. No account required.`),
    faqLd(HOME_FAQ),
  ];

  return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${tools.length} Free YouTube SEO &amp; Creator Tools (No Sign-Up) | ${BRAND}</title>
<meta name="description" content="Audit any YouTube channel, check monetization status, research high-opportunity keywords, and calculate RPM earnings across ${tools.length} free creator tools.">
<link rel="canonical" href="${SITE}/">
<meta property="og:title" content="${tools.length} Free YouTube SEO &amp; Creator Tools | ${BRAND}">
<meta property="og:description" content="Audit any YouTube channel, check monetization status, research keywords, and calculate earnings with live API data and transparent formulas.">
${HEAD}
<link rel="preload" href="/fonts/poppins-600.woff2" as="font" type="font/woff2" crossorigin>
<link rel="preload" href="/fonts/poppins-400.woff2" as="font" type="font/woff2" crossorigin>
<link rel="preload" href="/fonts/geist-var.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="creator-tools/shared.css">
<link rel="stylesheet" href="creator-tools/home.css">
<script>try{var t=localStorage.getItem("pa-theme-v2");document.documentElement.setAttribute("data-theme",t==="dark"?"dark":"light");}catch(e){document.documentElement.setAttribute("data-theme","light");}</script>
${ldScripts(jsonld)}
</head>
<body data-root="${root}" class="home lp">${GTM_BODY}
<a class="lp-announce" href="${root}creator-tools/youtube-comment-audit/"><span class="lp-new">New</span><span>Comment Audit: score any channel's comment section out of 100, free</span><i aria-hidden="true">&rarr;</i></a>
${header(root, "home", false)}

<main>
${homeV2.main({ tools, posts, esc, intentOf, INTENTS, isLive, faq: HOME_FAQ, guides: HOME_GUIDES, root, seoTools: seoLinks.HOME, seoTotal })}
</main>
${footer(root)}
<div class="lp-sticky" data-sticky hidden>
  <span><b>${tools.length} free YouTube tools</b> No sign-up</span>
  <a class="btn" href="${root}creator-tools/">Try free</a>
  <button type="button" class="lp-sticky-x" data-sticky-close aria-label="Close">&times;</button>
</div>
<script defer src="creator-tools/site.js"></script>
<script defer src="creator-tools/home.js"></script>
</body>
</html>`;
}



/* ------------------------------------------------------------------ build */
function buildInto(outDir, posts) {
  if (posts) setPosts(posts);
  const template = fs.readFileSync(path.join(HERE, "template.html"), "utf8");
  fs.mkdirSync(outDir, { recursive: true });
  for (const asset of ["shared.css", "shared.js", "site.js", "research.js", "app.js", "seo-tools.js", "home.js"]) fs.copyFileSync(path.join(HERE, "public", asset), path.join(outDir, asset));
  fs.writeFileSync(path.join(outDir, "home.css"), homeV2.css());
  fs.writeFileSync(path.join(outDir, "index.html"), directoryPage());
  const seen = new Set();
  for (const t of tools) {
    if (seen.has(t.slug)) throw new Error("Duplicate tool slug: " + t.slug);
    seen.add(t.slug);
    const dir = path.join(outDir, t.slug);
    fs.mkdirSync(dir, { recursive: true });
    fs.writeFileSync(path.join(dir, "index.html"), toolPage(template, t));
  }
  return tools.length;
}

/* ------------------------------------------------------------------ shared page shell for blog, extension and company pages */
const fmtDate = (s) => new Date(s + (String(s).length === 10 ? "T12:00:00Z" : "")).toLocaleDateString("en-US", { year: "numeric", month: "short", day: "numeric" });

// A post's category is an object from blog/build-blog.js; older callers passed a string.
function postCard(p, root) {
  const label = typeof p.category === "string" ? p.category : p.category.label;
  return `<a class="card post" href="${root}blog/${p.slug}/"><span class="tagline"><span class="plat" style="color:var(--deep)">${esc(label.toUpperCase())}</span><span class="muted" style="font-size:.78rem">${p.minutes} min read</span></span><h3>${esc(p.title)}</h3><p>${esc(p.description)}</p><span class="pdate">${fmtDate(p.date)}</span></a>`;
}

function seoDocTitle(title) {
  const full = title + " | " + BRAND;
  if (full.length <= 65) return full;
  for (const sep of [": ", "? ", " (", ", "]) {
    const idx = title.indexOf(sep);
    if (idx >= 18) {
      const head = sep === "? " ? title.slice(0, idx + 1) : title.slice(0, idx);
      const cand = head.trim() + " | " + BRAND;
      if (cand.length <= 68) return cand;
    }
  }
  return full.length <= 70 ? full : title + " | Guide";
}

// path is the site path the page is served at, e.g. "/blog/some-post/". Body goes inside <main class="wrap">.
function shell({ title, description, path, body, active = "", head = "", scripts = "", jsonld = null, narrow = false, ogTitle, image }) {
  const depth = path.split("/").filter(Boolean).length;
  const root = path === "/" ? "" : !path.endsWith("/") ? "/" : "../".repeat(depth);
  const canonical = SITE + path;
  const metaDesc = trimMeta(description, 160);
  return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(seoDocTitle(title))}</title>
<meta name="description" content="${esc(metaDesc)}">
<link rel="canonical" href="${canonical}">
<meta property="og:title" content="${esc(ogTitle || title)}">
<meta property="og:description" content="${esc(metaDesc)}">
<meta property="og:type" content="website">
<meta property="og:url" content="${canonical}">
<meta property="og:image" content="${image || SITE + "/og-image-1200x630.png"}">
${HEAD}
${head}
<link rel="preload" href="/fonts/poppins-600.woff2" as="font" type="font/woff2" crossorigin>
<link rel="preload" href="/fonts/poppins-400.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="${root}creator-tools/shared.css">
<script>try{var t=localStorage.getItem("pa-theme-v2");document.documentElement.setAttribute("data-theme",t==="dark"?"dark":"light");}catch(e){document.documentElement.setAttribute("data-theme","light");}</script>
${ldScripts(jsonld)}
</head>
<body data-root="${root}">${GTM_BODY}
${header(root, active, false)}
<main class="wrap${narrow ? " narrow" : ""}">
${body}
</main>
${footer(root)}
${scripts}
<script defer src="${root}creator-tools/site.js"></script>
</body>
</html>`;
}

module.exports = { authorBox, AUTHOR, ANALYTICS_HEAD, GTM_BODY, GTM_ID, GA4_ID, CLARITY_ID, ANALYTICS, buildInto, homePage, tools, SITE, BRAND, TAGLINE, WEB_TOOLS, header, footer, shell, postCard, fmtDate, esc, ICON, VERIFY_TAG, intentOf, INTENTS, guideHtml, faqLd, webPageLd, toolAppLd, ldScripts, stripHtml, trimMeta, checkedIso, guideSourcesOf, ORG_DESCRIPTION, ORG_SAME_AS, seoToolTotal };

if (require.main === module) {
  const out = path.join(HERE, ".out");
  fs.rmSync(out, { recursive: true, force: true });
  const count = buildInto(out);
  fs.writeFileSync(path.join(out, "home.html"), homePage());
  console.log(`Passive Array: ${count} tool pages + directory written to ${out}`);
}
