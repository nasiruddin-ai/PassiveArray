// Long-form guide for /robots-txt-generator/.
// Describes only what the tool does (creator-tools/public/seo-tools.js, "Robots.txt generator & tester"): 5 presets
// (WordPress loaded first), rule blocks, whole-second Crawl-delay, Sitemap lines, and a path tester that picks the blocks
// whose User-agent appears in the typed name (else *), then the longest matching rule, Allow on ties.
module.exports = {
  seoTitle: "Free Robots.txt Generator & URL Tester | Passive Array",
  seoDescription: "Generate a valid robots.txt file for Googlebot and AI crawlers, add Sitemap URLs and Disallow rules, and test any URL path instantly in your browser.",
  guideUpdated: "December 2026",
  guide: [
    {
      h: "What does the Robots.txt Generator & Tester do?",
      p: ["The Robots.txt Generator & Tester is a free Passive Array tool, with no sign-up, that writes a robots.txt file from rule blocks you fill in and tests any URL path against those rules before the file goes live. It gives you:"],
      list: [
        "<b>5 presets:</b> Standard Site, WordPress, Next.js / Vercel, Shopify and Block AI Crawlers. The WordPress rules are loaded when the page opens.",
        "<b>Rule blocks:</b> one block per User-agent, each with Disallow paths, Allow paths and an optional Crawl-delay. <b>+ Add User-agent block</b> adds a block for Googlebot that you can rename.",
        "<b>Sitemap lines:</b> one Sitemap URL per line, printed at the end of the file.",
        "<b>A live URL path tester</b> that says Allowed or Blocked for any path and User-agent, and names the rule that decided it.",
        "<b>Copy and download buttons.</b> The download is saved as robots.txt.",
      ],
      after: ["Everything runs in your browser: nothing you type is sent to a server."],
    },
    {
      h: "What does each robots.txt directive mean?",
      p: ["A robots.txt file is a plain text file made of groups: each group starts with a User-agent line, followed by the Allow and Disallow rules for that crawler. The Robots.txt Generator writes these five directives:"],
      table: {
        head: ["Directive", "What it tells crawlers", "Example"],
        rows: [
          ["User-agent", "Which crawler the group applies to. <code>*</code> means every crawler that has no group of its own.", "User-agent: Googlebot"],
          ["Disallow", "A path the crawler should not request. Rules match from the start of the path. An empty Disallow allows everything.", "Disallow: /admin/"],
          ["Allow", "An exception inside a disallowed path. The longer matching rule wins.", "Allow: /wp-admin/admin-ajax.php"],
          ["Crawl-delay", "Seconds to wait between requests. Google ignores it; Bing and Anthropic's ClaudeBot say they follow it.", "Crawl-delay: 5"],
          ["Sitemap", "The full URL of an XML sitemap. It is not tied to any one group.", "Sitemap: https://example.com/sitemap.xml"],
        ],
      },
      after: ["Google's robots.txt specification says rule paths are case-sensitive, <code>*</code> matches any run of characters and <code>$</code> marks the end of the URL. So <code>Disallow: /*.pdf$</code> blocks every URL that ends in .pdf."],
    },
    {
      h: "What do the five presets contain?",
      p: ["Each preset loads a starting set of rules that you then edit. Replace example.com with your own domain in the Sitemap line before you upload the file."],
      table: {
        head: ["Preset", "User-agent groups", "Allow", "Disallow", "Sitemap"],
        rows: [
          ["Standard Site", "*", "/", "/api/, /admin/, /private/", "/sitemap.xml"],
          ["WordPress", "*", "/wp-admin/admin-ajax.php", "/wp-admin/, /wp-includes/, /?s=, /search/", "/sitemap_index.xml"],
          ["Next.js / Vercel", "*", "/", "/api/, /_next/static/", "/sitemap.xml"],
          ["Shopify", "*", "/", "/admin, /cart, /orders, /checkout, /account, /*?*oseid=", "/sitemap.xml"],
          ["Block AI Crawlers", "*, plus GPTBot, CCBot, ClaudeBot and Google-Extended", "/ (for *)", "/admin/ and /api/ for *; / for each AI crawler", "/sitemap.xml"],
        ],
      },
    },
    {
      h: "How do you create a robots.txt file with the generator?",
      ordered: true,
      list: [
        "Click the preset closest to your site, or keep the WordPress rules that load first.",
        "Edit each rule block: the User-agent name, the paths to disallow, the exceptions to allow and, only if a crawler needs slowing down, a Crawl-delay in whole seconds. A Crawl-delay that is not a whole number is left out of the file.",
        "Add a block for each crawler that needs its own rules, and remove the blocks you do not need.",
        "Put your real sitemap URLs in the Sitemap box, one per line.",
        "Test the paths that matter in the URL path tester until each verdict is the one you want.",
        "Copy the file or download it as robots.txt.",
      ],
    },
    {
      h: "How does the URL path tester decide whether a path is allowed?",
      p: [
        "The URL path tester follows the longest-match rule in Google's robots.txt specification: among the Allow and Disallow rules that match a path, the rule with the longest path wins, and when an Allow rule and a Disallow rule are the same length, the less restrictive Allow rule wins.",
        "The tester works in three steps:",
      ],
      list: [
        "<b>Path:</b> type a path or a full URL. For a full URL, the tester keeps the path and query string. A missing leading / is added.",
        "<b>Group:</b> the tester uses the blocks whose User-agent name appears in the crawler name you type (not case-sensitive). If none match, it uses the <code>*</code> block. If there is no <code>*</code> block either, the path is allowed.",
        "<b>Rule:</b> within those blocks, the longest matching rule decides. Rules match from the start of the path, case-sensitively, with <code>*</code> and <code>$</code> as wildcards.",
      ],
      after: ["Example with the WordPress preset and Googlebot: <code>/wp-admin/</code> is blocked by <code>Disallow: /wp-admin/</code>. <code>/wp-admin/admin-ajax.php</code> is allowed, because <code>Allow: /wp-admin/admin-ajax.php</code> (24 characters) is longer than <code>Disallow: /wp-admin/</code> (10 characters). <code>/?s=shoes</code> is blocked by <code>Disallow: /?s=</code>. <code>/WP-ADMIN/</code> is allowed, because paths are case-sensitive."],
    },
    {
      h: "How do you upload robots.txt and check that Google reads it?",
      ordered: true,
      list: [
        "Save the file as robots.txt, all lowercase, as UTF-8 plain text. Google reads only the first 500 KiB.",
        "Upload it to the root of the host so it loads at https://yourdomain.com/robots.txt. A robots.txt file applies only to the protocol, host and port it is served on, so each subdomain needs its own file.",
        "On Shopify there is no file to upload: Shopify's help center says to add a robots.txt.liquid template to the theme instead.",
        "Open the address in a browser to check that the live file is the one you uploaded.",
        "In Google Search Console, open the robots.txt report (under Settings) to see when Google last fetched the file and any parsing issues. After a critical change, use <b>Request a recrawl</b>.",
      ],
      after: ["Google generally caches robots.txt for up to 24 hours, so a change can take a day to apply. OpenAI says OAI-SearchBot also takes about 24 hours to pick up a robots.txt change. To test the live rules for one URL, use the <a href=\"/indexability-checker/\">indexability checker</a>."],
    },
    {
      h: "How do you block AI training crawlers without leaving AI search?",
      p: ["To block AI model training but stay visible in AI search, disallow the training crawlers by name and leave the search crawlers allowed. The Block AI Crawlers preset does this: it keeps <code>User-agent: *</code> open and adds a <code>Disallow: /</code> group for four training crawlers."],
      table: {
        head: ["Crawler token", "Operator", "What blocking it does"],
        rows: [
          ["GPTBot", "OpenAI", "Signals that the site's content should not be used to train OpenAI's foundation models"],
          ["ClaudeBot", "Anthropic", "Signals that the site's future content should be left out of Anthropic's training data"],
          ["Google-Extended", "Google", "Stops use in training future Google foundation models and in grounding outside Google Search. It does not affect inclusion or ranking in Google Search."],
          ["CCBot", "Common Crawl", "Stops the crawler that collects pages for Common Crawl's open repository of web crawl data"],
        ],
      },
      after: ["The preset leaves OAI-SearchBot (ChatGPT search), Claude-SearchBot and Claude-User (Claude search and user requests) and Googlebot allowed through the <code>*</code> group. OpenAI says ChatGPT-User visits pages only when a user asks, and robots.txt rules may not apply to it. Google-Extended does not control AI Overviews or AI Mode: Google points to a separate Search generative AI control in Search Console for those. For 17 AI crawlers grouped by purpose, use the <a href=\"/ai-bot-robots-txt-generator/\">AI bot robots.txt generator</a>, then check the live file with the <a href=\"/ai-crawler-access-checker/\">AI crawler access checker</a>."],
    },
    {
      h: "What can't robots.txt and this tester do?",
      list: [
        "<b>Keep a page out of Google.</b> Google says robots.txt is not a mechanism for keeping a page out of Google: a blocked URL can still appear in results without a description. Use a noindex robots meta tag or X-Robots-Tag header (the <a href=\"/robots-meta-tag-generator/\">robots meta tag generator</a> writes both), and leave that page crawlable so Google can see the noindex.",
        "<b>Protect private content.</b> Anyone can read a robots.txt file, and Google says it cannot enforce crawler behavior: it is up to each crawler to obey it. Put private pages behind a login or password.",
        "<b>Read your live file.</b> The tester checks the rules in the editor, not the robots.txt on your site. Paste your live rules into the blocks to test them, or test one live URL with the <a href=\"/indexability-checker/\">indexability checker</a>.",
        "<b>Copy Google's group choice in every case.</b> Google uses only the group with the most specific matching user agent. The tester combines every block whose name appears in the crawler name you type, so with both a Googlebot and a Googlebot-Image block, testing Googlebot-Image applies both.",
        "<b>Judge script and style folders.</b> The Next.js preset disallows /_next/static/ and the WordPress preset disallows /wp-includes/, folders that hold scripts and styles. Google advises not blocking resource files when their absence makes a page harder for Google to understand, so remove those lines if your pages need those files to render.",
      ],
    },
  ],
  faq: [
    ["Where should I put my robots.txt file?", "At the root of the host, for example https://example.com/robots.txt. Google's robots.txt specification says the rules apply only to the protocol, host and port the file is served on, and crawlers do not look for robots.txt files in subfolders, so /blog/robots.txt has no effect."],
    ["Does robots.txt stop Google from indexing a page?", "No. robots.txt controls crawling, not indexing. Google says a blocked URL can still appear in search results without a description. To keep a page out of results, use a noindex meta tag or X-Robots-Tag header and leave the page crawlable so Google can see it."],
    ["How do I block AI crawlers like GPTBot without hurting Google SEO?", "Keep User-agent: * open for your public pages and add separate groups with Disallow: / for GPTBot, ClaudeBot, CCBot and Google-Extended. The Block AI Crawlers preset writes exactly that. Google says Google-Extended does not affect inclusion or ranking in Google Search, and Googlebot stays allowed."],
    ["Does Google support Crawl-delay?", "No. Google's robots.txt specification says crawl-delay is not supported. Bing's webmaster blog says Bingbot follows it, and Anthropic says ClaudeBot respects it where appropriate. The Robots.txt Generator writes a Crawl-delay line only when you enter a whole number of seconds."],
    ["How long does a robots.txt change take to apply?", "Google generally caches robots.txt for up to 24 hours, and OpenAI says OAI-SearchBot takes about 24 hours. After a critical change, use Request a recrawl in Search Console's robots.txt report."],
    ["What happens if my site has no robots.txt file?", "Crawlers treat the whole site as allowed. Google treats a 4xx response for robots.txt, other than 429, as if there were no robots.txt file. A 5xx or 429 response is different: Google stops crawling the site for the first 12 hours while it keeps retrying the file."],
    ["Is this robots.txt generator free?", "Yes. The Robots.txt Generator & Tester is free with no sign-up, and it runs in your browser without sending your URLs or rules to any server."],
  ],
};
