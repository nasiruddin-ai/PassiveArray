// Long-form guide for /xml-sitemap-generator/.
// Describes only what the tool does (creator-tools/public/seo-tools.js, "XML sitemap generator & validator"): one URL per
// line parsed with new URL() (http/https only), duplicates by normalised href skipped, optional <lastmod> = today's UTC
// date for every URL, <changefreq> weekly/daily/monthly/yearly, <priority> auto (1.0 for "/", else 0.8), 0.8 or 0.5;
// checks: no valid URL (fail), invalid (fail), duplicates (warn), more than one hostname (warn), http:// (warn),
// over 50,000 URLs (fail). "Remove duplicates & sort" dedupes exact lines and sorts them A to Z.
module.exports = {
  seoTitle: "Free XML Sitemap Generator from a URL List | Passive Array",
  seoDescription: "Paste your page URLs to build a sitemap.xml with optional lastmod, changefreq and priority, checked for invalid, duplicate, http and mixed-domain URLs.",
  guideUpdated: "December 2026",
  guide: [
    {
      h: "What does the XML Sitemap Generator & Validator do?",
      p: [
        "The XML Sitemap Generator & Validator is a free Passive Array tool that turns a list of page URLs into a sitemap.xml file in the format of the Sitemaps protocol (sitemaps.org), ready to upload. It checks the list as you type for invalid URLs, duplicates, http:// addresses and URLs from more than one hostname. The tool runs in your browser, needs no sign-up and sends nothing you paste to a server.",
        "The page shows four numbers above the checks:",
      ],
      table: {
        head: ["Result", "What it shows"],
        rows: [
          ["Valid URLs", "The URLs that will appear in the sitemap"],
          ["Duplicates skipped", "Repeats of a URL already in the list, left out of the XML"],
          ["Invalid URLs", "Lines that are not a full http:// or https:// address, also left out"],
          ["XML file size", "The size of the generated sitemap.xml in KB"],
        ],
      },
      after: ["Under the checks, the <b>Generated sitemap.xml</b> card shows the file with <b>Copy XML</b> and <b>Download sitemap.xml</b> buttons."],
    },
    {
      h: "How does the sitemap generator build each entry?",
      p: ["The XML Sitemap Generator & Validator writes one &lt;url&gt; entry per valid line, in the order of your list:"],
      list: [
        "<b>&lt;loc&gt;</b> holds the full URL. The generator reads each line as a URL, so the host is lowercased, a bare domain gets a trailing slash, spaces and accented letters are percent-encoded, and an &amp; in a query string is written as &amp;amp;, the entity escaping the protocol requires.",
        "<b>&lt;lastmod&gt;</b> is either today's date (in UTC, as YYYY-MM-DD) on every URL, or left out. The menu has no per-URL dates.",
        "<b>&lt;changefreq&gt;</b> is weekly (the default), daily, monthly or yearly for every URL, or left out.",
        "<b>&lt;priority&gt;</b> is set to <b>Auto</b> by default: 1.0 for the home page (a URL whose path is /) and 0.8 for every other URL. You can also give every URL 0.8 or 0.5, or leave the tag out.",
      ],
      after: [
        "Two URLs that differ only in ways the URL reader normalises, such as https://Example.com and https://example.com/, count as duplicates. URLs that differ in their path, such as /about and /about/, are kept as two entries.",
        "The <b>Remove duplicates &amp; sort</b> button rewrites the box itself: it drops lines that are exactly the same and sorts the rest from A to Z.",
      ],
    },
    {
      h: "How do you create an XML sitemap from a list of URLs?",
      p: ["To build a sitemap with the XML Sitemap Generator & Validator:"],
      ordered: true,
      list: [
        "Collect the URLs of the pages you want in search results, one full https:// address per line. To start from a sitemap you already have, the <a href=\"/sitemap-url-extractor/\">Sitemap URL Extractor</a> pulls its URLs into a list.",
        "Paste them into <b>Page URLs</b>, replacing the four example lines.",
        "Choose the lastmod, change frequency and priority options. Leaving lastmod out is safer than stamping today's date on pages that did not change (see below).",
        "Press <b>Remove duplicates &amp; sort</b> if the list is messy, then read the checks and fix any invalid URL or second hostname.",
        "Press <b>Download sitemap.xml</b> and upload the file to the root of your site, so it opens at https://yourdomain.com/sitemap.xml.",
        "Submit the sitemap URL in Google Search Console and add a Sitemap line to your robots.txt.",
      ],
    },
    {
      h: "What do the sitemap validator's checks mean?",
      p: ["The XML Sitemap Generator & Validator grades the list with these checks:"],
      table: {
        head: ["Check", "When it appears", "What to do"],
        rows: [
          ["Pass: valid URLs included", "At least one valid URL; it gives the count", "Nothing"],
          ["Fail: add at least one valid URL", "No line is a valid http:// or https:// URL", "Paste full addresses, starting with https://"],
          ["Fail: invalid URLs ignored", "A line is not a full http(s) URL, such as example.com/page or ftp://…; the first three are listed", "Add https:// or delete the line; invalid lines are left out of the XML"],
          ["Warning: duplicate URLs removed", "The same URL appears more than once", "Nothing is needed in the XML, but clean your source list"],
          ["Warning: multiple hostnames", "The list mixes hosts, including www and non-www versions of one domain", "Keep only your canonical host, or make one sitemap per site"],
          ["Warning: http:// URLs", "At least one URL starts with http://", "List the https:// version if your site redirects to HTTPS"],
          ["Fail: over 50,000 URLs", "More than 50,000 valid URLs", "Split the list into files of up to 50,000 URLs and list them in a sitemap index file"],
        ],
      },
      after: ["A fail does not stop the file from being written: the generator still builds the XML from the valid URLs, so read the checks before you download."],
    },
    {
      h: "Example: two lists run through the sitemap generator",
      p: ["Two lists were run through the XML Sitemap Generator & Validator's own code on 23 December 2026. The first is the four-URL sample the tool opens with, using the default options. The second is a messy eight-line list with all three optional tags turned off."],
      table: {
        head: ["Result", "Sample list (4 URLs)", "Messy list (8 lines)"],
        rows: [
          ["Valid URLs", "4", "5"],
          ["Duplicates skipped", "0", "1 (https://Example.com and https://example.com/ are the same URL)"],
          ["Invalid URLs", "0", "2 (example.com/b with no https://, and an ftp:// address)"],
          ["XML file size", "0.7 KB", "0.4 KB"],
          ["Priority", "1.0 for https://example.com/, 0.8 for /pricing/, /blog/ and /contact/", "Left out"],
          ["Warnings", "None", "Multiple hostnames (example.com and www.example.com); some URLs use http://"],
        ],
      },
      after: ["In the messy list, http://example.com/café page was kept and written as http://example.com/caf%C3%A9%20page, and /a and /a/ stayed as two separate entries. Both are worth fixing in the source list before you upload."],
    },
    {
      h: "Does Google use lastmod, changefreq and priority?",
      p: [
        "Google uses &lt;lastmod&gt; but ignores &lt;changefreq&gt; and &lt;priority&gt;. Google Search Central's guide to building a sitemap says: \"Google ignores &lt;priority&gt; and &lt;changefreq&gt; values\", and that Google uses the &lt;lastmod&gt; value if it is consistently and verifiably accurate. The value must be in W3C Datetime format; a date such as 2026-12-23 qualifies, and a time needs a time zone offset.",
        "The XML Sitemap Generator & Validator's <b>Today's date</b> option gives every URL the same lastmod. That is accurate only on the day every listed page changed. Regenerating the file each week with today's date on unchanged pages is the kind of lastmod Google's guide says it will not trust, so choose <b>Omit &lt;lastmod&gt;</b> unless the whole list really changed, or edit the dates in the file by hand.",
        "The sitemaps.org protocol still defines changefreq and priority, so the tool lets you include or omit them. Leaving both out makes the file smaller and changes nothing for Google.",
      ],
    },
    {
      h: "Which URLs belong in an XML sitemap?",
      p: [
        "An XML sitemap should list the URLs you want to appear in search results, one version of each page. Google's guide says to \"include the URLs in your sitemap that you want to see in Google's search results\", and when several URLs show the same content, to list the preferred (canonical) one instead of all of them. It also asks for fully-qualified, absolute URLs.",
      ],
      list: [
        "<b>Include:</b> pages that return a 200 status, are indexable and are their own canonical URL.",
        "<b>Leave out:</b> URLs that redirect, return a 404, carry a noindex tag or point their canonical tag elsewhere, and duplicates such as tracking or sort parameters.",
        "<b>Pick one host:</b> https://example.com or https://www.example.com, whichever your site redirects to.",
      ],
      after: ["The generator does not fetch your pages, so it cannot see redirects or noindex tags. After you upload the file, the <a href=\"/sitemap-status-checker/\">Sitemap Status Checker</a> requests up to 100 URLs from a live sitemap and flags any that redirect, return an error or send a noindex header."],
    },
    {
      h: "How many URLs can one sitemap hold?",
      p: [
        "One sitemap can hold up to 50,000 URLs or 50 MB uncompressed, whichever comes first, according to Google's guide to building a sitemap. A larger site splits its URLs across several sitemaps and lists them in a sitemap index file.",
        "With all three optional tags turned on, each entry the XML Sitemap Generator & Validator writes for a short URL adds about 160 bytes, so 50,000 such URLs come to roughly 8 MB. For most sites the 50,000-URL limit is reached long before the 50 MB one. The generator fails the list above 50,000 URLs but does not split it or write a sitemap index.",
      ],
    },
    {
      h: "How do you submit a sitemap to Google?",
      p: ["Upload the sitemap to your site's root folder, then tell Google where it is in one or both of these ways. Google's guide recommends the root because a sitemap affects only the URLs in and below its own folder, unless you submit it in Search Console."],
      ordered: true,
      list: [
        "<b>Google Search Console:</b> open the Sitemaps report, enter sitemap.xml (or the file's full URL) and press Submit. The report later shows whether Google could read the file and how many URLs it found.",
        "<b>robots.txt:</b> add a line such as <code>Sitemap: https://example.com/sitemap.xml</code> anywhere in the file. The <a href=\"/robots-txt-generator/\">Robots.txt Generator &amp; Tester</a> adds Sitemap lines for you.",
      ],
      after: ["Submitting a sitemap is a hint, not a request Google must follow: Google's guide says submitting one \"doesn't guarantee that Google will download the sitemap or use the sitemap for crawling URLs on the site.\""],
    },
    {
      h: "What can't the sitemap generator do?",
      list: [
        "<b>It does not crawl your site.</b> It uses only the URLs you paste. Use the <a href=\"/sitemap-finder/\">Sitemap Finder</a> or the Sitemap URL Extractor to start from what a site already has.",
        "<b>It does not check status codes, noindex or canonical tags.</b> A redirected or 404 URL in your list goes into the file.",
        "<b>Lastmod is one date for all URLs.</b> There are no per-page dates, and the date is today's date in UTC, which can be a day off your local date near midnight.",
        "<b>It does not split large lists.</b> Above 50,000 URLs it shows a fail but writes one file; there is no sitemap index output.",
        "<b>No image, video, news or hreflang tags.</b> For hreflang alternates in a sitemap, use the <a href=\"/hreflang-tag-generator/\">Hreflang &amp; Canonical Tag Generator</a>.",
        "<b>No gzip.</b> The download is a plain sitemap.xml, which is fine: Google's guide says compression is optional.",
        "<b>Trailing slashes are not matched.</b> /about and /about/ are kept as two URLs, so list only the form your site uses.",
      ],
    },
  ],
  faq: [
    ["Should I include noindex or redirected URLs in sitemap.xml?", "No. List only URLs you want in search results: pages that return 200, are indexable and are their own canonical URL. Google's guide says to list the canonical URL instead of every URL that shows the same content."],
    ["Does XML sitemap priority affect Google rankings?", "No. Google's guide to building a sitemap says Google ignores the &lt;priority&gt; and &lt;changefreq&gt; values. It does use &lt;lastmod&gt; when the dates are consistently and verifiably accurate."],
    ["Is there a URL limit for this generator?", "The generator itself has no limit, because it runs in your browser, but it fails a list of more than 50,000 URLs. Google's limit for one sitemap is 50,000 URLs or 50 MB uncompressed; larger sites need several sitemaps and a sitemap index file."],
    ["Should I set lastmod to today's date?", "Only if every listed page changed today. The XML Sitemap Generator & Validator gives all URLs the same date, and Google uses lastmod only when it is accurate, so choose Omit &lt;lastmod&gt; when most pages did not change."],
    ["Where should I upload sitemap.xml?", "Upload it to your site's root folder, so it opens at https://yourdomain.com/sitemap.xml, then submit it in Google Search Console and add a Sitemap line to robots.txt. Google's guide says a sitemap in a subfolder affects only URLs in that folder, unless you submit it in Search Console."],
    ["Is my URL list sent to a server?", "No. The XML Sitemap Generator & Validator runs entirely in your browser, and nothing you paste is sent anywhere."],
  ],
};
