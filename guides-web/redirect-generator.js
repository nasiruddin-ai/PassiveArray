// Long-form guide for /redirect-generator/.
// Describes only what the tool does (creator-tools/public/seo-tools.js, "301 Redirect rule generator"): one pair per
// line split on ->, comma, tab or spaces; old full URLs cut to their path (query and hash dropped); a leading slash
// added; Vercel uses permanent true/false (308/307 on Vercel), Apache "Redirect 301|302", Netlify "301!|302!",
// Nginx "rewrite ^path$ dest permanent|redirect;"; checks: no rules (fail), unparsed lines (warn), src === dst (fail),
// duplicate sources (warn). No chain detection.
module.exports = {
  seoTitle: "301 Redirect Generator: .htaccess, Nginx, Vercel | Passive Array",
  seoDescription: "Free 301 redirect generator: paste old and new URLs to get rules for .htaccess, Nginx, Netlify _redirects and vercel.json, checked for loops.",
  guideUpdated: "December 2026",
  guide: [
    {
      h: "What does the 301 Redirect Rule Generator do?",
      p: [
        "The 301 Redirect Rule Generator is a free Passive Array tool that turns a list of old and new URLs into redirect rules for four platforms: Apache (.htaccess), Nginx, Netlify (_redirects) and Vercel (vercel.json). You choose a permanent or a temporary redirect, and the tool checks the list for lines it cannot read, self-redirect loops and duplicate old paths. It runs in your browser, needs no sign-up and sends nothing you paste to a server.",
        "For each platform, the generator writes one rule per line of your list, in that platform's own syntax:",
      ],
      table: {
        head: ["Platform", "Where the rules go", "Rule the generator writes", "Status with 301 chosen", "Status with 302 chosen"],
        rows: [
          ["Apache", "The .htaccess file in the site's root folder, or the server configuration", "<code>Redirect 301 /old/ /new/</code>", "301", "302"],
          ["Nginx", "Inside the site's server { } block (the download is named redirects.conf)", "<code>rewrite ^/old/$ /new/ permanent;</code>", "301", "302"],
          ["Netlify", "The _redirects file in the publish directory", "<code>/old/  /new/  301!</code>", "301", "302"],
          ["Vercel", "The vercel.json file in the project root", "<code>{ \"source\": \"/old/\", \"destination\": \"/new/\", \"permanent\": true }</code>", "308 (Vercel's permanent redirect)", "307 (Vercel's temporary redirect)"],
        ],
      },
      after: [
        "The Vercel row is the exception. The generator writes Vercel's <code>permanent</code> flag, and Vercel's vercel.json documentation says <code>permanent: true</code> returns a 308 and <code>permanent: false</code> returns a 307. Google treats 308 the same as 301 and 307 the same as 302, so the search effect is the same. For an exact 301 on Vercel, replace <code>\"permanent\": true</code> with <code>\"statusCode\": 301</code> in each rule (Vercel does not allow both in one rule).",
        "On Netlify, the ! after the status code forces the redirect even if a file still exists at the old path. Netlify's documentation says a rule without it does not \"shadow\" a URL that exists on the site.",
      ],
    },
    {
      h: "How does the redirect generator read your list?",
      p: ["The 301 Redirect Rule Generator reads one redirect per line. The first item on a line is the old path and the second is the new destination. Items can be separated by -&gt;, a comma, a tab or spaces, so <code>/old-page/ -&gt; /new-page/</code>, <code>/old-page/,/new-page/</code> and <code>/old-page/ /new-page/</code> give the same rule."],
      list: [
        "<b>Old URLs become paths.</b> A full address such as https://example.com/old-page/?ref=1#top is cut to its path, /old-page/. The domain, query string and #fragment are dropped, because each rule format matches a path on your own site.",
        "<b>A missing leading slash is added</b> to an old or new path, so old-page becomes /old-page.",
        "<b>Full new URLs are kept in full.</b> A destination that starts with http:// or https:// is written as it is, which is how you redirect to another domain.",
        "<b>Anything after the second item is ignored.</b> On the line /a/ -&gt; /b/ extra, the word extra is dropped.",
        "<b>A line with only one item cannot be read.</b> The line is left out of the rules and counted in a warning.",
        "<b>A space splits a path.</b> Write a space inside a path as %20, or the line is cut at the space.",
      ],
      after: ["The rules update as you type and keep the order of your list."],
    },
    {
      h: "How do you create 301 redirect rules?",
      p: ["To build redirect rules with the 301 Redirect Rule Generator:"],
      ordered: true,
      list: [
        "List every old URL with the closest matching new URL. For a large site move, the <a href=\"/redirect-map-builder/\">Redirect Map Builder</a> suggests matches by path and slug similarity.",
        "Pick the platform: Vercel, Apache (.htaccess), Netlify or Nginx. Vercel is selected when the page opens.",
        "Choose <b>301 Permanent</b> for a URL that has moved for good, or <b>302 Temporary</b> for one that will come back.",
        "Paste your pairs into the box, one per line, replacing the three sample lines.",
        "Read the validation checks and fix any unreadable line, loop or duplicate.",
        "Press <b>Copy rules</b>, or <b>Download file</b> to save vercel.json, .htaccess, _redirects or redirects.conf.",
        "Add the rules to your existing file, deploy, then test a few old URLs with the <a href=\"/redirect-chain-checker/\">Redirect Chain Checker</a> to confirm each one returns a single redirect to the right page.",
      ],
      after: [
        "Where the rules go: on Apache, add the lines to the .htaccess file in the site root (the host must allow .htaccess overrides). On Nginx, put the rewrite lines inside the site's server { } block, or include the downloaded redirects.conf there, then reload Nginx. On Netlify, the _redirects file must end up in the folder that gets deployed. On Vercel, copy the redirects array into the vercel.json at the project root next to your other settings.",
      ],
    },
    {
      h: "What do the redirect generator's checks mean?",
      p: ["The 301 Redirect Rule Generator shows its checks under the form and updates them as you type:"],
      table: {
        head: ["Check", "When it appears", "What to do"],
        rows: [
          ["Pass: rules generated", "At least one line was read. The message gives the number of rules, the code you chose and the platform.", "Copy the rules"],
          ["Fail: enter at least one pair", "No line could be read", "Paste an old and a new path on the same line"],
          ["Warning: lines could not be parsed", "A line has only one item", "Add the missing path, in the form /old-path/ -&gt; /new-path/"],
          ["Fail: self-redirect loop", "The old and new path on a line are exactly the same", "Correct the destination or delete the line: a page that redirects to itself never loads"],
          ["Warning: duplicate source paths", "The same old path appears on more than one line", "Keep one destination per old path. Apache and Netlify use the first matching rule, so the later lines never run"],
        ],
      },
      after: [
        "The generator still writes a rule for a loop or a duplicate, so fix the list before you copy the output. The pass message repeats the code you picked, so on Vercel it says 301 although Vercel will answer with a 308.",
      ],
    },
    {
      h: "Example: the sample list in all four formats",
      p: ["The tool opens with three sample lines: <code>/old-blog-post/ -&gt; /blog/new-post/</code>, <code>/services.html -&gt; /youtube-seo-service/</code> and <code>/pricing-old/ -&gt; https://example.com/pricing/</code>. Run through the generator's own code on 23 December 2026 with 301 chosen, they give 3 rules, no warnings and these outputs:"],
      table: {
        head: ["Platform", "Generated rules"],
        rows: [
          ["Apache", "<code>Redirect 301 /old-blog-post/ /blog/new-post/</code><br><code>Redirect 301 /services.html /youtube-seo-service/</code><br><code>Redirect 301 /pricing-old/ https://example.com/pricing/</code>"],
          ["Nginx", "<code>rewrite ^/old-blog-post/$ /blog/new-post/ permanent;</code><br><code>rewrite ^/services\\.html$ /youtube-seo-service/ permanent;</code><br><code>rewrite ^/pricing-old/$ https://example.com/pricing/ permanent;</code>"],
          ["Netlify", "<code>/old-blog-post/  /blog/new-post/  301!</code><br><code>/services.html  /youtube-seo-service/  301!</code><br><code>/pricing-old/  https://example.com/pricing/  301!</code>"],
          ["Vercel", "A <code>redirects</code> array with 3 objects, each with <code>source</code>, <code>destination</code> and <code>\"permanent\": true</code>"],
        ],
      },
      after: ["In the Nginx rules, the dot in /services.html becomes \\. because a rewrite pattern is a regular expression, and the ^ and $ anchors make each rule match that exact path only. The third pair sends /pricing-old/ to a full https:// address, which every format keeps in full."],
    },
    {
      h: "Should you use a 301 or a 302 redirect?",
      p: [
        "Use a 301 redirect when a URL has moved for good, and a 302 only when the old URL will come back. Google Search Central's redirects documentation treats 301 and 308 as permanent: Googlebot follows them, and indexing takes them as a signal that the new URL should be canonical and shown in search results. It treats 302, 303 and 307 as temporary: Googlebot follows them, but the old URL is the one shown in search results.",
        "Google's page on HTTP status codes calls a 301 a strong signal and a 302 a weak signal that the target should be processed, and lists 308 as equal to 301 and 307 as equal to 302. Google advises a permanent redirect only when you are sure the redirect won't be reverted.",
      ],
      list: [
        "<b>301 (or 308):</b> a changed slug, merged articles, a new domain, a move from HTTP to HTTPS.",
        "<b>302 (or 307):</b> a short promotion, a page down for maintenance, a test that ends soon.",
      ],
    },
    {
      h: "How long should you keep 301 redirects in place?",
      p: [
        "Keep 301 redirects for as long as possible, and for at least one year. Google's guide to site moves with URL changes says: \"Keep the redirects for as long as possible, generally at least 1 year.\" Backlinks, bookmarks and links in old emails keep sending people to the old URLs long after Google has updated its index, and a removed redirect sends them to a 404 page.",
        "The same guide says to change your internal links and your sitemaps to the new URLs, so crawlers and visitors reach the new pages without a redirect at all. The <a href=\"/xml-sitemap-generator/\">XML Sitemap Generator</a> builds a new sitemap.xml from the new URLs.",
      ],
    },
    {
      h: "Do redirect chains and homepage redirects hurt SEO?",
      p: [
        "Redirect chains slow pages down and can stop crawlers before the final page, so redirect each old URL straight to its final destination. Google's site move guide advises redirecting to the final destination directly and, where a chain cannot be avoided, keeping it short: ideally no more than 3 redirects and fewer than 5. Google's crawling documentation says its crawlers follow up to 10 redirect hops by default.",
        "Redirecting many old URLs to the home page is a separate problem. Google's site move guide says: \"Don't redirect many old URLs to one irrelevant single URL destination, such as the home page of the new site.\" Google says this can confuse users and may be treated as a soft 404. Send each old page to the closest matching new page; merging several old pages into one new page on the same topic is fine.",
        "The 301 Redirect Rule Generator does not detect chains. A list with <code>/a/ -&gt; /b/</code> and <code>/b/ -&gt; /c/</code> gives two rules and no warning, so change the first line to <code>/a/ -&gt; /c/</code> before you copy the rules.",
      ],
    },
    {
      h: "What can't the redirect generator do?",
      list: [
        "<b>It does not detect redirect chains.</b> Only an old path that points to the exact same path is flagged.",
        "<b>It writes one exact path per rule.</b> There are no wildcards or patterns, so moving a whole folder needs one line per URL, or a pattern rule written by hand.",
        "<b>Apache rules also match everything below the path.</b> Apache's Redirect directive matches by prefix: <code>Redirect 301 /blog /news</code> also sends /blog/post to /news/post. Apache uses the first match, so put longer, more specific paths higher in your list.",
        "<b>Nginx rules match the exact path only.</b> Because of the ^ and $ anchors, a rule for /old-page/ does not catch /old-page. Add a second line if both forms were in use.",
        "<b>Rules cannot match query strings.</b> Apache, Nginx and Vercel match the path, so a source such as /page?id=7 will not match. A full old URL has its query string removed.",
        "<b>The download is not merged with your file.</b> The downloaded vercel.json holds only the redirects, and the .htaccess holds only the Redirect lines. Copy them into your existing file; uploading them over it deletes your other settings.",
        "<b>It does not test the new URLs.</b> Check the destinations after you deploy with the Redirect Chain Checker or the <a href=\"/http-status-code-checker/\">HTTP Status Code Checker</a>.",
        "<b>Vercel caps the list.</b> Vercel's documentation allows up to 2,048 redirects in the vercel.json redirects array and recommends Middleware for more.",
      ],
    },
  ],
  faq: [
    ["Does the redirect generator make 301 redirects for Vercel?", "It makes permanent redirects. The Vercel rules use the <code>\"permanent\": true</code> flag, which Vercel's documentation says returns a 308 status, and Google treats a 308 like a 301. For an exact 301, replace <code>\"permanent\": true</code> with <code>\"statusCode\": 301</code> in each rule."],
    ["Do 301 redirects pass PageRank?", "Google's documentation says a 301 is a strong signal that the new URL should be canonical, so the new URL takes the old one's place in search results. Google publishes no figure for how much ranking value passes; Google's Gary Illyes said in July 2016 that 30x redirects no longer lose PageRank."],
    ["How long should I keep 301 redirects active?", "At least one year, and longer if you can. Google's guide to site moves says to keep redirects \"for as long as possible, generally at least 1 year\", because backlinks and bookmarks keep using the old URLs."],
    ["Can I paste full https:// URLs instead of paths?", "Yes. The 301 Redirect Rule Generator cuts an old full URL to its path and drops the domain, query string and #fragment. A full new URL is kept as it is, so you can redirect to another domain."],
    ["Why does the generator flag a self-redirect loop?", "A self-redirect loop is a line whose old and new path are identical, such as /pricing/ -&gt; /pricing/. A browser that follows that rule asks for the same page again and again and never loads it, so the generator marks it as a fail."],
    ["Is my URL list sent to a server?", "No. The 301 Redirect Rule Generator runs entirely in your browser, and nothing you paste is sent anywhere."],
  ],
};
