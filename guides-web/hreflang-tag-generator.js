// Long-form guide for /hreflang-tag-generator/.
// Describes only what the tool does (creator-tools/public/seo-tools.js, "Hreflang & canonical generator"): runs in the browser,
// 20 codes in a dropdown, optional canonical, HTML link tags or one sitemap <url> block, 5 checks (count, x-default,
// duplicate code, absolute URL, canonical matches a listed URL). Google rules from Search Central (read 2026-12-23).
module.exports = {
  seoTitle: "Hreflang Tag Generator: HTML & Sitemap Tags | Passive Array",
  seoDescription: "Free hreflang tag generator: build hreflang link tags or sitemap xhtml:link lines with x-default and a canonical, with checks for duplicate codes and URLs.",
  guideUpdated: "December 2026",
  guide: [
    {
      h: "What does the Hreflang & Canonical Tag Generator do?",
      p: [
        "The Hreflang & Canonical Tag Generator is a free Passive Array tool that turns a list of language versions of one page into hreflang tags you can copy. You pick a language or region code for each version, paste its URL, and the generator writes the tags as HTML link elements for the page's &lt;head&gt; or as xhtml:link lines for an XML sitemap, with an optional canonical tag. The tool runs in your browser, needs no sign-up and sends nothing you type to a server.",
        "Hreflang tags tell Google which URL is the right language or regional version for a searcher. They do not change rankings on their own: they help Google show the Spanish page to Spanish speakers instead of the English one.",
      ],
      table: {
        head: ["Part", "What it does"],
        rows: [
          ["Canonical URL", "An optional field for the page the tags will sit on; written as a rel=\"canonical\" link in HTML mode"],
          ["Language / Region rows", "One row per version: a code from the dropdown and the version's full URL. Add rows with <b>+ Add language / region URL</b> and delete them with <b>Remove</b>"],
          ["HTML &lt;head&gt; Tags / XML Sitemap Tags", "Switches the output between link elements and a sitemap &lt;url&gt; block"],
          ["Validation checks", "Up to 5 checks on your rows, updated as you type"],
          ["Copy code", "Copies the generated tags"],
        ],
      },
    },
    {
      h: "How does the hreflang generator build the tags?",
      p: [
        "In HTML mode, the Hreflang & Canonical Tag Generator writes one &lt;link rel=\"canonical\"&gt; line if you filled in the canonical field, then one &lt;link rel=\"alternate\" hreflang=\"…\" href=\"…\"&gt; line for each row that has a URL. Rows with an empty URL are skipped.",
        "In XML mode, the generator writes one sitemap &lt;url&gt; block. Its &lt;loc&gt; is the canonical URL, or the first row's URL if the canonical field is empty, followed by one &lt;xhtml:link rel=\"alternate\"&gt; line for each row.",
        "The code dropdown offers 20 values: x-default, en, en-US, en-GB, es, es-MX, fr, de, pt, pt-BR, ar, hi, bn, ja, ko, zh-Hans, it, nl, tr and id. Because codes come from the list, the generator cannot produce a misspelled code such as en-UK. Characters such as &amp; in a URL are written as &amp;amp;, which HTML and XML both require.",
      ],
    },
    {
      h: "How do you generate hreflang tags for a multilingual site?",
      p: ["To build hreflang tags for one page that exists in several languages with the Hreflang & Canonical Tag Generator:"],
      ordered: true,
      list: [
        "List every language version of the page, including the one you are editing, with its full https:// URL.",
        "Add one row per version and choose its code. Add an x-default row for the page that should be shown when no language matches, often a language picker or your main version.",
        "Type the URL of the page the tags will go on into the canonical field. Each version's canonical points to itself.",
        "Choose <b>HTML &lt;head&gt; Tags</b> to paste into the page's head, or <b>XML Sitemap Tags</b> if you manage hreflang in a sitemap.",
        "Read the validation checks, then press <b>Copy code</b>.",
        "Repeat for every other language version. The alternate lines stay the same on every version; only the canonical (in HTML) or the &lt;loc&gt; (in XML) changes to that version's own URL.",
      ],
      after: ["Step 6 is the one most sites miss. Google's documentation says \"if two pages don't both point to each other, the tags will be ignored\", so tags placed only on the English page do nothing."],
    },
    {
      h: "What do the hreflang generator's validation checks mean?",
      p: ["The Hreflang & Canonical Tag Generator runs 5 checks on your rows:"],
      table: {
        head: ["Check", "Pass", "Warning", "Fail"],
        rows: [
          ["Tags generated", "At least one row has a URL (shows the count)", "Never", "No row has a URL"],
          ["x-default", "An x-default row is included", "No x-default row", "Never"],
          ["Duplicate codes", "Not shown when every code is used once", "Never", "The same code is used on two or more rows"],
          ["Absolute URLs", "Not shown when every URL starts with http:// or https://", "Never", "One or more URLs without http:// or https://"],
          ["Canonical match", "Not shown when the canonical matches a row URL or is empty", "The canonical is not exactly one of the row URLs", "Never"],
        ],
      },
      after: ["The canonical check compares text exactly, so https://example.com/es and https://example.com/es/ count as different URLs. Use the same form, trailing slash included, in both places."],
    },
    {
      h: "Example: hreflang tags for an English, Spanish and fallback page",
      p: ["The generator loads with a three-version example: example.com/ as the x-default page, /en/ for English and /es/ for Spanish, with the canonical set to https://example.com/. Both checks that can pass do pass: 3 hreflang alternate tags generated, and the x-default tag is included. The HTML output is:"],
      table: {
        head: ["Line", "Generated tag"],
        rows: [
          ["1", "<code>&lt;link rel=\"canonical\" href=\"https://example.com/\" /&gt;</code>"],
          ["2", "<code>&lt;link rel=\"alternate\" hreflang=\"x-default\" href=\"https://example.com/\" /&gt;</code>"],
          ["3", "<code>&lt;link rel=\"alternate\" hreflang=\"en\" href=\"https://example.com/en/\" /&gt;</code>"],
          ["4", "<code>&lt;link rel=\"alternate\" hreflang=\"es\" href=\"https://example.com/es/\" /&gt;</code>"],
        ],
      },
      after: ["On https://example.com/es/, lines 2 to 4 stay the same and line 1 becomes the Spanish page's own URL. Changing the canonical to https://example.com/es without the trailing slash makes the canonical-match check warn, because that exact URL is not in the list."],
    },
    {
      h: "What are Google's rules for hreflang tags?",
      p: ["Google's guide to localized versions of a page sets these rules, as read on 23 December 2026:"],
      list: [
        "<b>Every version lists every version.</b> \"Each language version must list itself as well as all other language versions.\"",
        "<b>Links must go both ways.</b> \"If two pages don't both point to each other, the tags will be ignored.\"",
        "<b>Full URLs only.</b> \"Alternate URLs must be fully-qualified, including the transport method (http/https).\"",
        "<b>Standard codes.</b> Only ISO 639-1 language codes and ISO 3166-1 Alpha 2 region codes are supported, and a script can be added with ISO 15924, as in zh-Hans. Reserved codes such as UK and EU have no effect, so English for Britain is en-GB.",
        "<b>x-default is the fallback.</b> \"The reserved x-default value is used when no other language/region matches the user's browser setting.\"",
        "<b>Three equal methods.</b> HTML link elements, HTTP headers and an XML sitemap all work. In a sitemap, the &lt;urlset&gt; needs xmlns:xhtml=\"http://www.w3.org/1999/xhtml\", and each URL gets its own &lt;url&gt; element listing every version, itself included.",
      ],
      after: ["The same guide says Google does not use hreflang or the HTML lang attribute to detect a page's language: it reads the content. Hreflang only links versions that already exist in their own language."],
    },
    {
      h: "Should each language version have its own canonical tag?",
      p: [
        "Yes. Each language version should have a canonical tag that points to itself, not to the English or main version. Google's canonicalization documentation says that with hreflang you should \"specify a canonical page in the same language, or the best possible substitute language\".",
        "A Spanish page whose canonical points to the English page tells Google the Spanish page is a duplicate, which works against the hreflang tags on it. The Hreflang & Canonical Tag Generator's canonical-match warning catches the most common form of this mistake: a canonical that is not one of the listed versions.",
        "Google's documentation also says rel=\"canonical\" links that carry an hreflang attribute are not used for canonicalization. Language versions are linked with rel=\"alternate\", which is what the generator writes.",
      ],
    },
    {
      h: "Should hreflang go in the HTML head or in the XML sitemap?",
      p: [
        "Either works: Google treats HTML link elements, HTTP headers and sitemap entries as equal ways to declare language versions. Pick one method per site and use it consistently.",
      ],
      table: {
        head: ["Method", "Good for", "Watch out for"],
        rows: [
          ["HTML &lt;head&gt; tags", "Small sites, or a CMS where you can edit each page's head", "Every version needs the full set; 10 languages means 11 lines on every page, x-default included"],
          ["XML sitemap", "Large sites, or sites where the page template is hard to change", "One &lt;url&gt; block per version, and the xhtml namespace on &lt;urlset&gt;"],
          ["HTTP header", "PDFs and other files that have no HTML head", "Not generated by this tool"],
        ],
      },
      after: ["For a whole sitemap with many page groups at once, the <a href=\"/hreflang-sitemap-generator/\">Hreflang Sitemap Generator</a> builds every &lt;url&gt; block in one go."],
    },
    {
      h: "What can't the hreflang generator do?",
      list: [
        "<b>Only 20 codes.</b> Codes outside the dropdown, such as fr-CA, en-AU or zh-Hant, are not offered. Generate the tags, then edit the code in the copied text; check the value first in <a href=\"/hreflang-language-codes/\">Hreflang Language and Country Codes</a>.",
        "<b>One page at a time.</b> The output covers one page's set. Repeat it for each version, or use the Hreflang Sitemap Generator for many pages.",
        "<b>No wrapper in XML mode.</b> The XML output is a single &lt;url&gt; block without the &lt;urlset&gt; element or the xhtml namespace, so paste it into an existing sitemap that declares xmlns:xhtml.",
        "<b>No live check.</b> The generator does not fetch your pages, so it cannot see whether the URLs load, return 200 or carry return tags. The <a href=\"/hreflang-checker/\">Hreflang Checker</a> reads a live page and checks return tags on up to 20 alternates.",
        "<b>No language detection.</b> The generator trusts the code you choose; it does not check that the page at the URL is really in that language.",
      ],
    },
  ],
  faq: [
    ["Should I put hreflang tags in the HTML head or in my XML sitemap?", "Either works for Google, which treats HTML link elements, HTTP headers and sitemap entries as equal methods. HTML tags suit small sites; a sitemap keeps the page's HTML lighter on sites with many languages. Use one method consistently."],
    ["What is x-default in hreflang?", "x-default is the reserved hreflang value for the page Google should show when no listed language or region matches the searcher's browser setting, often a language picker or the main version. The Hreflang & Canonical Tag Generator warns when no x-default row is set."],
    ["Can I point all hreflang versions to one canonical URL?", "No. Each language version should have a canonical that points to itself. Google's canonicalization documentation says to specify a canonical page in the same language, or the best possible substitute language."],
    ["Do hreflang tags need to be on every language version?", "Yes. Google says each language version must list itself and all other versions, and that tags are ignored if two pages do not both point to each other. Generate the set once and add it to every version, changing only the canonical or the sitemap loc."],
    ["Is en-UK a valid hreflang code?", "No. Google supports ISO 3166-1 Alpha 2 region codes, where the United Kingdom is GB, so use en-GB. Reserved codes such as UK and EU have no effect in Google Search."],
    ["Where can I see hreflang errors in Google Search Console?", "Nowhere as a report any more: Google retired Search Console's International Targeting report, which listed hreflang errors, in September 2022. Google's help page says it \"will continue to support and use hreflang tags\". To find errors now, check a live page with an hreflang checker that fetches the alternate pages and their return tags."],
  ],
};
