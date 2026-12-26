// Long-form guide for /meta-tag-checker/.
// Describes only what the tool does (lib/api-meta.js): server fetch (public URLs, standard ports, 8 s timeout,
// first 3 MB read, up to 5 redirects), raw HTML only, no JavaScript, 19 checks with the thresholds in checks().
module.exports = {
  seoTitle: "Meta Tag Checker: Check Any Page's SEO Tags | Passive Array",
  seoDescription: "Free meta tag checker: see any page's title, description, robots, canonical, Open Graph, headings and redirects, each marked pass, warning or fail.",
  guideUpdated: "December 2026",
  guide: [
    {
      h: "What does the Meta Tag Checker check?",
      p: ["The Meta Tag Checker is a free Passive Array tool, with no sign-up, that fetches one public web page and runs 19 checks on the HTML the page's server returns. Each check is marked pass, warning or fail, with a one-line fix next to anything that is not a pass. Hreflang, link counts and pages without images are shown for information only."],
      table: {
        head: ["Group", "Checks", "What it reads"],
        rows: [
          ["Response (3)", "Status code, redirects, response time", "The final HTTP status, every redirect hop with its status, and the time to get the page"],
          ["Search (6)", "Title, meta description, robots directives, canonical, language, hreflang", "The title tag, meta description, meta robots, meta googlebot, the X-Robots-Tag header, rel=canonical, the html lang attribute and hreflang alternates"],
          ["Content (5)", "H1 heading, subheadings, word count, image alt text, links", "H1 text, H2 and H3 counts, visible words, images without an alt attribute, internal and external links"],
          ["Mobile (2)", "Viewport, character set", "The viewport meta tag and the charset declaration"],
          ["Social (2)", "Open Graph, Twitter card", "og:title, og:description and og:image, and twitter:card"],
          ["Structured data (1)", "Schema types", "The schema.org types in every JSON-LD block, including blocks inside @graph"],
        ],
      },
      after: ["A summary line counts the passes, warnings and failures, and the <b>Preview in Google</b> button sends the page's title and description to the <a href=\"/serp-snippet-preview/\">SERP snippet preview</a>."],
    },
    {
      h: "How do you check the meta tags on a web page?",
      p: ["To check a page's meta tags, paste its address into the Meta Tag Checker and read the result group by group:"],
      ordered: true,
      list: [
        "Paste the full page URL, such as https://example.com/page/. If you leave out https://, the checker adds it.",
        "Press <b>Check page</b>. The server fetches the page, following up to 5 redirects.",
        "Read the summary line first, then any failures: a fail on robots, status code, H1 or viewport matters more than a warning on description length.",
        "Copy the address bar to share the result. The page URL is kept in the link, so opening it runs the same check again.",
      ],
    },
    {
      h: "Example: two pages run through the Meta Tag Checker",
      p: ["Two pages checked on 22 December 2026 show how the results read. The first was entered as http://www.passivearray.com/meta-tag-checker, an old-style address that has to redirect; the second is the plain https://example.com/ page."],
      table: {
        head: ["Check", "passivearray.com (via an old address)", "example.com"],
        rows: [
          ["Redirects", "Fail: 3 hops (308 to https, 308 to the domain without www, 308 to the trailing slash)", "Pass: none"],
          ["Response time", "Pass: 664 ms", "Pass: 84 ms"],
          ["Title", "Warning: 64 characters (since shortened to 59)", "Warning: 14 characters (Example Domain)"],
          ["Meta description", "Pass", "Warning: missing"],
          ["Canonical", "Pass: points to itself", "Warning: missing"],
          ["H1 heading", "Pass: one H1", "Fail: missing"],
          ["Word count", "Pass: 1,735 words", "Warning: 25 words"],
          ["Open Graph", "Pass: all three tags set", "Fail: og:title, og:description and og:image missing"],
          ["Schema types", "Pass: WebPage, FAQPage, BreadcrumbList", "Warning: none found"],
        ],
      },
      after: ["The redirect failure on the first page is a linking problem, not a page problem: anyone who links to the old address sends visitors through three hops, so the fix is to link to https://passivearray.com/meta-tag-checker/ directly. The example.com page is a placeholder with no H1, description or social tags, so it fails the checks a real page should pass."],
    },
    {
      h: "What thresholds does the Meta Tag Checker use?",
      p: ["The Meta Tag Checker grades each check against fixed thresholds, written into the tool's code:"],
      table: {
        head: ["Check", "Pass", "Warning", "Fail"],
        rows: [
          ["Status code", "200", "Any other code under 400", "400 or higher"],
          ["Redirects", "None", "1 hop", "2 hops or more"],
          ["Response time", "Under 800 ms", "800 to 1,999 ms", "2,000 ms or more"],
          ["Title", "30 to 60 characters", "Under 30 or over 60 characters", "Missing"],
          ["Meta description", "70 to 160 characters", "Under 70, over 160, or missing", "Never"],
          ["Robots directives", "No noindex or nofollow", "nofollow", "noindex"],
          ["Canonical", "Points to the page itself", "Missing, or points to another URL", "Never"],
          ["H1 heading", "Exactly one", "More than one", "None"],
          ["Word count", "300 words or more", "Under 300 words", "Never"],
          ["Image alt text", "Every image has an alt attribute", "One or more images have none", "Never"],
          ["Viewport", "Present", "Never", "Missing"],
          ["Open Graph", "og:title, og:description and og:image all set", "One or two missing", "All three missing"],
          ["Schema types", "At least one type found", "None found", "A JSON-LD block that does not parse"],
        ],
      },
      after: [
        "Language, subheadings (at least one H2), the character set and the Twitter card pass when present and give a warning when missing. An empty alt attribute counts as alt text, so decorative images marked alt=\"\" pass.",
        "Title length is a character count. Google cuts titles by pixel width, so the <a href=\"/serp-snippet-preview/\">SERP snippet preview</a> gives the exact cut point.",
      ],
    },
    {
      h: "Which Meta Tag Checker results can keep a page out of Google?",
      p: ["A noindex directive, a canonical that points elsewhere and a status code other than 200 are the three results that can keep a page out of Google's results entirely, so read them before any warning about length or social tags:"],
      table: {
        head: ["Result", "What it means", "What to do"],
        rows: [
          ["noindex in meta robots, meta googlebot or X-Robots-Tag", "The page asks search engines not to show it.", "Remove it if the page should appear in search. Check the header as well as the HTML: the header is easy to miss."],
          ["Canonical points elsewhere", "The page tells Google another URL is the main version.", "Fine for duplicates. On a page you want ranked, point the canonical at the page itself."],
          ["Final status is not 200", "The page is missing, erroring or redirecting.", "Fix the error, or update links so they point straight at the final URL."],
          ["2 or more redirect hops", "Visitors and crawlers pass through a chain.", "Redirect the first URL directly to the last one, and update internal links."],
        ],
      },
      after: [
        "Google's canonicalization documentation calls a canonical preference \"a hint, not a rule\", and says Google may choose a different page as canonical. The Meta Tag Checker shows what the page declares; the URL Inspection tool in Google Search Console shows both the user-declared canonical and the Google-selected canonical.",
        "Google's robots meta tag documentation also says noindex is read only if crawlers are allowed to fetch the page. The Meta Tag Checker does not read robots.txt, so a page blocked there can pass the robots check here and still never have its noindex seen by Google.",
      ],
    },
    {
      h: "Why does the Meta Tag Checker miss tags I can see in my browser?",
      p: [
        "The Meta Tag Checker does not run JavaScript. It reads the HTML the server sends, so a title, description, canonical or body text that a script adds after the page loads is reported as missing, even though it appears in your browser.",
        "Google processes JavaScript pages in three phases (crawling, rendering and indexing), and its JavaScript SEO documentation says a page may stay in the rendering queue \"for a few seconds, but it can take longer than that.\" The same page says server-side rendering or pre-rendering \"is still a great idea\", because not every bot can run JavaScript. Tags that are in the server's HTML from the start are the safer setup, and the Meta Tag Checker shows exactly what that HTML contains.",
      ],
      list: [
        "<b>Public pages only.</b> Only http and https addresses on the standard web ports are fetched. Private, local and login-protected pages are refused.",
        "<b>8 seconds, 3 MB, 5 redirects.</b> A page that takes longer than 8 seconds returns an error, only the first 3 MB of HTML is read, and more than 5 redirects is reported as a possible loop.",
        "<b>HTML only.</b> A URL that returns a PDF, an image or JSON is reported as not an HTML page.",
        "<b>60 checks an hour.</b> The checker allows up to 60 checks per hour from one IP address.",
      ],
    },
    {
      h: "How do you fix the other Meta Tag Checker warnings?",
      list: [
        "<b>Title or description length.</b> Rewrite to 30 to 60 characters for the title and 70 to 160 for the description, then confirm the cut point in the <a href=\"/serp-snippet-preview/\">SERP snippet preview</a>.",
        "<b>Several H1s.</b> Keep one H1 that says what the page is about and make the others H2. Several H1s are valid HTML but often point to a template problem.",
        "<b>Missing lang or viewport.</b> The lang attribute tells browsers and screen readers the page language; the viewport tag makes the page display at phone width.",
        "<b>Images without alt text.</b> Add a short description to each image that carries meaning, and alt=\"\" to decorative ones.",
        "<b>Missing Open Graph or Twitter tags.</b> Without them, Facebook, LinkedIn, WhatsApp and X guess the link preview. These tags control previews, not Google rankings.",
        "<b>No structured data.</b> Not required, but valid JSON-LD makes a page eligible for some rich results. The <a href=\"/schema-markup-generator/\">schema markup generator</a> builds it for 7 common types.",
        "<b>Under 300 words.</b> The count is a prompt, not a rule. A short page that fully answers its question is fine, and text loaded by JavaScript is not counted.",
      ],
    },
    {
      h: "When should you run a meta tag check?",
      list: [
        "<b>After you publish or edit a page,</b> to confirm the CMS saved the tags you typed.",
        "<b>After a redesign or platform move,</b> when noindex tags, wrong canonicals and redirect chains often slip in.",
        "<b>When a page drops out of Google,</b> as a first look for a noindex or a canonical pointing elsewhere.",
        "<b>When a shared link shows the wrong preview,</b> to see which Open Graph tags are missing.",
        "<b>To study a competitor's page</b> and see how its title, headings and structured data are set up.",
      ],
      after: ["Checking the domain rather than the page? The <a href=\"/domain-age-checker/\">domain age checker</a> shows when it was registered and when it expires."],
    },
  ],
  faq: [
    ["How do I check the meta tags on a website?", "Paste the page's full URL into the Meta Tag Checker and press Check page. The tool fetches the page and lists its title, description, robots directives, canonical, social tags, headings and structured data, each marked pass, warning or fail."],
    ["Why does the Meta Tag Checker say my title or description is missing when I can see it?", "Your site most likely adds the tag with JavaScript after the page loads. The Meta Tag Checker reads the HTML the server returns and does not run scripts, so it cannot see tags added later. Putting the tags in the server's HTML is the more reliable setup."],
    ["Can I check a page that needs a login or is on my local network?", "No. The Meta Tag Checker fetches only public http and https pages on the standard web ports. Private and local addresses are refused, and the checker cannot log in."],
    ["What is the difference between meta robots and X-Robots-Tag?", "Both tell search engines whether to index a page and follow its links. Meta robots is a tag in the page's HTML; X-Robots-Tag is sent in the HTTP header and also works for files such as PDFs. The Meta Tag Checker reads both, plus the meta googlebot tag, and flags noindex or nofollow in any of them."],
    ["Does Google still use the meta keywords tag?", "No. Google's documentation on the meta tags it supports says the meta keywords tag is not used by Google Search and has no effect on indexing and ranking, so the Meta Tag Checker does not score it."],
    ["Will fixing every warning improve my rankings?", "No checker can promise that. Removing a noindex or fixing a canonical can bring a page back into search, but most checks are about clarity and presentation, and rankings depend on far more than tags."],
    ["Is the Meta Tag Checker free?", "Yes, with no sign-up. The checker allows up to 60 checks per hour from one IP address, waits up to 8 seconds for a page and reads the first 3 MB of its HTML."],
  ],
};
