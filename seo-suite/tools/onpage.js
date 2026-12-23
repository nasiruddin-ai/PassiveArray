/* SEO suite: on-page and meta tag tools. Contract in seo-suite/README.md. */
(function (PA) {
  "use strict";
  var P = PA.P, fmt = PA.fmt;
  var TEST_URL = "https://passivearray.com/";

  function lenCheck(label, text, min, max) {
    var n = text.length;
    if (!n) return ["fail", label + " is missing."];
    if (n < min) return ["warn", label + " is " + n + " characters. That is short; aim for " + min + " to " + max + "."];
    if (n > max) return ["warn", label + " is " + n + " characters and is likely to be cut off. Aim for " + min + " to " + max + "."];
    return ["pass", label + " is " + n + " characters, inside the " + min + " to " + max + " range."];
  }
  function short(s, n) { s = String(s || ""); return s.length > (n || 90) ? s.slice(0, (n || 90) - 1) + "…" : s; }
  function pageFacts(pg) {
    var d = pg.doc, hs = P.headings(d), text = P.mainText(d);
    return {
      url: pg.url, status: pg.status, title: P.title(d), description: P.meta(d, "description") || "", h1: hs.filter(function (h) { return h.level === 1; }).map(function (h) { return h.text; }),
      headings: hs, canonicals: P.canonicals(d, pg.url), robots: P.robots(d, pg.headers), words: PA.words(text).length, text: text,
      images: P.images(d, pg.url), links: P.links(d, pg.url), schema: P.jsonld(d), lang: P.lang(d), viewport: P.meta(d, "viewport"), og: { title: P.meta(d, "og:title"), image: P.meta(d, "og:image") },
    };
  }
  function sameUrl(a, b) { try { var x = new URL(a), y = new URL(b); return x.host.replace(/^www\./, "") === y.host.replace(/^www\./, "") && x.pathname.replace(/\/$/, "") === y.pathname.replace(/\/$/, "") && x.search === y.search; } catch (e) { return false; } }

  PA.add("onpage", [
    {
      slug: "title-tag-length-checker", name: "Title Tag Length Checker", kind: "C",
      lead: "Count the characters, words and pixel width of a title tag and see whether it is likely to be cut off in desktop search results.",
      fields: [{ id: "title", label: "Title tag", type: "text", value: "Free Title Tag Length Checker: Characters and Pixels", placeholder: "Paste or type a page title" }],
      run: function (v) {
        var t = v.title.trim();
        if (!t) return { note: "Type a title to measure it." };
        var px = Math.round(PA.pixelWidth(t, 20)), words = PA.words(t).length;
        return [
          { stats: [["Characters", t.length], ["Pixels (desktop limit 600)", px], ["Words", words]] },
          { title: "Checks", checks: [
            lenCheck("The title", t, 30, 60),
            px > 600 ? ["fail", "At " + px + " px the title is wider than Google's desktop limit of about 600 px, so the end will be replaced with an ellipsis."] : ["pass", "At " + px + " px the title fits inside Google's desktop limit of about 600 px."],
            /\|.*\|.*\|/.test(t) ? ["warn", "Three or more pipe separators make a title read like a keyword list."] : ["info", "Put the main topic in the first half of the title: that part is always visible."],
            t === t.toUpperCase() && /[A-Z]/.test(t) ? ["warn", "All capitals are harder to read and take more pixels. Use title or sentence case."] : ["pass", "Capitalisation looks normal."],
          ] },
        ];
      },
      guideUpdated: "December 2026 against Google Search Central's title links documentation",
      guide: {
        about: [
          "The Title Tag Length Checker is a free Passive Array tool that measures a title tag you paste or type, in characters, words and pixel width, and runs four checks on it: a 30 to 60 character range, a 600 pixel desktop width, a separator check and a capitals check. A title tag is the HTML title element in a page's head, and Google uses it, among other sources, to create the title link of the page's search result. The tool suits writers, editors and SEOs checking a title before they publish it, and it needs no account.",
          "Google Search Central's title links documentation says there is no limit on how long a title element can be, but that the title link is truncated in Google Search results as needed, typically to fit the device width. Because the cut depends on width rather than on a character count, the Title Tag Length Checker measures pixels: the width of the title in Arial at 20 pixels, measured by your browser, or estimated from a built-in table of character widths when the browser cannot measure text. The 600 pixel width and the 30 to 60 character range are Passive Array's working thresholds, not numbers Google publishes.",
          "The Title Tag Length Checker runs in your browser and updates as you type, and nothing you type is sent anywhere. Spaces at the start and end of the title are removed before anything is counted. The results show three figures (Characters, Pixels against the desktop limit of 600, and Words) and four checks. The tool checks the desktop width only and has no separate mobile limit.",
        ],
        how: [
          "Paste or type the title into Title tag.",
          "Read Characters, Pixels and Words, which update as you type.",
          "Read the four checks: the character range, the 600 pixel width, the separators and the capital letters.",
          "If the title is too wide, shorten it or move the main topic to the start, so the words that matter are still visible if the end is cut.",
          "Copy the final text into the page's title element, inside the head.",
        ],
        sections: [
          {
            h: "What do the Title Tag Length Checker's checks mean?",
            p: ["The Title Tag Length Checker runs four checks on the trimmed title, and an empty box shows Type a title to measure it instead. The character check and the pixel check can disagree, because letters differ in width: by the built-in width table, 30 capital Ws measure 522 pixels, while 60 lower-case ls measure 300 pixels. The four checks:"],
            list: ["Character range: warning under 30 characters as short, warning over 60 characters as likely to be cut off, and pass from 30 to 60 characters.", "Desktop width: pass at 600 pixels or less, and fail above 600 pixels, with the message that the end will be replaced with an ellipsis.", "Separators: warning when the title has three or more pipe characters, because it reads like a keyword list. Otherwise an info line advises putting the main topic in the first half of the title.", "Capitals: warning when the whole title is in capital letters, because capitals are harder to read and take more pixels. Otherwise a pass for normal capitalisation."],
          },
          {
            h: "What does the Title Tag Length Checker report for sample titles?",
            p: ["The sample title in the box, Free Title Tag Length Checker: Characters and Pixels, measures 52 characters, 8 words and 483 pixels by the built-in width table; the metrics of the Arial font itself give about 478 pixels. It passes the character range, the width check and the capitals check, and gets the info line about putting the main topic first.", "Five more titles, measured with the built-in width table:"],
            list: ["Title Tag Length Checker: 24 characters and 229 pixels. It fits the width but gets the short warning.", "Standing Desk for Small Spaces with Free Returns | Northfield: 61 characters and 558 pixels. It gets the over 60 characters warning but passes the 600 pixel width, so it is likely to fit on desktop.", "Standing Desks for Small Home Offices: 12 Compact Desks Tested and Ranked: 73 characters and 715 pixels. It gets the over 60 characters warning and fails the width check, so the end is likely to be cut.", "Standing Desks | Small Desks | Cheap Desks | Desk Shop: 54 characters and 521 pixels. It fits, but gets the separator warning for three pipes.", "BEST STANDING DESKS FOR SMALL SPACES: 36 characters and 449 pixels. It fits, but gets the capitals warning."],
          },
          {
            h: "How long should a title tag be for Google?",
            p: ["Google has no title tag length limit. Google Search Central's title links documentation says there is no limit on how long a title element can be, and that the title link is truncated as needed, typically to fit the device width. The same documentation asks for descriptive and concise titles and warns against unnecessarily long or verbose text.", "Character counts quoted elsewhere, such as 50 to 60 characters, are rules of thumb from SEO tools, not Google figures. The Title Tag Length Checker's own thresholds are 30 to 60 characters and 600 pixels, and the pixel check is the closer guide, because two titles with the same number of characters can differ a lot in width."],
          },
          {
            h: "Why does Google change my title tag?",
            p: ["Google may show a title link that differs from the title element, because Google creates title links automatically from several sources. Google's title links documentation names the title element, the main visual title on the page, heading elements such as the H1, og:title meta tags, other large and prominent text, other text on the page, anchor text on the page, text in links that point to the page, and WebSite structured data.", "The same documentation lists common reasons Google uses other text: a half-empty title with part of the text missing, an obsolete title that was not updated to the latest date, an inaccurate title, repeated boilerplate titles across a set of pages, and a title whose language or writing system does not match the page's main content. A title that fits the width can still be replaced, so the Title Tag Length Checker cannot predict whether Google will use your title."],
          },
          {
            h: "What are the limits of the Title Tag Length Checker?",
            p: ["The Title Tag Length Checker estimates where a title may be cut on desktop. It cannot predict the exact cut, or whether Google shows the title at all. Other limits:"],
            list: ["The pixel width is an estimate in Arial at 20 pixels. The font, size and layout of real search results vary by device and change over time, and a browser without Arial measures a substitute font.", "Only the desktop width is checked. Mobile results have a different width, and the tool has no mobile limit.", "The words are measured, not judged: the checker does not look for the keyword, duplicates or accuracy. To write new options from a keyword, use the Title Tag Generator on Passive Array.", "One title per run. To see the titles of up to 25 live pages side by side, use the Bulk Meta Tag Checker on Passive Array, and to find titles repeated across pages, use the Duplicate Title and Meta Description Finder."],
          },
        ],
        faq: [
          ["How long should a title tag be?", "Google sets no title length limit and truncates title links to fit the device width. The Title Tag Length Checker passes 30 to 60 characters and fails titles wider than 600 pixels, which are Passive Array's working thresholds. Put the main topic near the start so it stays visible if the end is cut."],
          ["Why measure pixels instead of characters?", "Google truncates title links to fit the device width, and letters differ in width. By the Title Tag Length Checker's built-in width table, 30 capital Ws measure 522 pixels while 60 lower-case ls measure 300 pixels, so two titles with the same character count can be cut at different points."],
          ["Does Google always show my title tag?", "No. Google creates title links from several sources, including the title element, the H1 and other headings, og:title tags and links pointing to the page. Google's title links documentation says it may use other text when a title is half-empty, obsolete, inaccurate, repeated boilerplate, or in a different language from the page."],
          ["Is the pixel width exact?", "No, it is an estimate. The Title Tag Length Checker measures the title in Arial at 20 pixels with your browser, or with a built-in table of character widths when the browser cannot measure text. The sample title measures 483 pixels by the table and about 478 pixels by the Arial font itself, and real search results vary by device."],
          ["Does a long title tag hurt rankings?", "Google's title links documentation sets no length limit and says long title links are truncated to fit the device width; it does not describe a ranking penalty for length. The same documentation asks for concise titles and warns against keyword stuffing, so trim words that repeat the keyword or add nothing for the reader."],
        ],
      },
    },
    {
      slug: "meta-description-length-checker", name: "Meta Description Length Checker", kind: "C",
      lead: "Measure a meta description in characters and pixels and see whether it is likely to be cut off in desktop or mobile search results.",
      fields: [{ id: "desc", label: "Meta description", type: "textarea", rows: 3, value: "Check your meta description length in characters and pixels, and see whether Google will cut it off on desktop or on mobile before you publish.", placeholder: "Paste or type a meta description" }],
      run: function (v) {
        var t = v.desc.replace(/\s+/g, " ").trim();
        if (!t) return { note: "Type a description to measure it." };
        var px = Math.round(PA.pixelWidth(t, 14));
        return [
          { stats: [["Characters", t.length], ["Pixels (desktop limit 920)", px], ["Pixels (mobile limit 680)", px], ["Words", PA.words(t).length]] },
          { title: "Checks", checks: [
            lenCheck("The description", t, 70, 160),
            px > 920 ? ["fail", "Too wide for desktop results (" + px + " of about 920 px)."] : ["pass", "Fits desktop results (" + px + " of about 920 px)."],
            px > 680 ? ["warn", "Too wide for mobile results (" + px + " of about 680 px), so phones will cut the end. Put the key point in the first 120 characters."] : ["pass", "Fits mobile results (" + px + " of about 680 px)."],
            /[.!?]$/.test(t) ? ["pass", "Ends with a full sentence."] : ["info", "It does not end with punctuation. A complete sentence reads better in results."],
          ] },
        ];
      },
      guideUpdated: "December 2026 against Google Search Central's snippet documentation, Google's SEO Starter Guide and Google's September 2009 statement on meta tags in ranking",
      guide: {
        about: [
          "The Meta Description Length Checker is a free Passive Array tool that measures a meta description you paste or type, in characters, words and pixel width, and checks it against a 70 to 160 character range and two pixel limits: about 920 pixels for desktop results and about 680 pixels for mobile results. A meta description is the HTML meta tag that summarises a page for its search result. The tool suits writers, editors and SEOs checking a description before they publish it, and it needs no account.",
          "Google Search Central's snippet documentation says there is no limit on how long a meta description can be, but that the snippet is truncated in Google Search results as needed, typically to fit the device width. Because the cut depends on width rather than on a character count, the Meta Description Length Checker measures pixels: the width of the text in Arial at 14 pixels, measured by your browser, or estimated from a built-in table of character widths when the browser cannot measure text. The 920 and 680 pixel limits and the 70 to 160 character range are Passive Array's working thresholds, not numbers Google publishes.",
          "The Meta Description Length Checker runs in your browser and updates as you type, and nothing you type is sent anywhere. The results show four counts (Characters, Pixels against the desktop limit of 920, Pixels against the mobile limit of 680, and Words) and four checks. Spaces and line breaks are collapsed into single spaces before anything is counted.",
        ],
        how: [
          "Paste or type the description into Meta description.",
          "Read Characters and the two Pixels counts, which update as you type. Both Pixels counts show the same width, measured once and compared with each limit.",
          "Read the four checks: the character range, the desktop width, the mobile width, and whether the text ends with a full stop, question mark or exclamation mark.",
          "If the mobile check warns, move the main point into the first 120 characters, as the check advises, or earlier, so it is still visible when phones cut the end.",
          "Copy the final text into the content attribute of the page's meta description tag.",
        ],
        sections: [
          {
            h: "What do the Meta Description Length Checker's checks mean?",
            p: ["The Meta Description Length Checker runs four checks on the cleaned-up text, and an empty box shows Type a description to measure it instead. Most text reaches 680 pixels well before 160 characters, so many descriptions that pass the character range still get the mobile warning, which is advice about what phones may cut, not an error. The four checks:"],
            list: ["Character range: warning under 70 characters as short, warning over 160 characters as likely to be cut off, and pass from 70 to 160 characters.", "Desktop width: pass at 920 pixels or less, fail above 920 pixels.", "Mobile width: pass at 680 pixels or less, warning above 680 pixels, with the advice to put the key point in the first 120 characters.", "Ending: pass when the text ends with a full stop, question mark or exclamation mark, and info when it does not, because a complete sentence reads better in results."],
          },
          {
            h: "What does the Meta Description Length Checker report for its sample description?",
            p: ["The sample description in the box, Check your meta description length in characters and pixels, and see whether Google will cut it off on desktop or on mobile before you publish., measures 143 characters and 25 words. The built-in character width table puts it at 888 pixels, and the metrics of the Arial font itself give about 883 pixels, so the checks are the same either way.", "Three more examples, measured with the built-in table. Free standing desks guide. is 26 characters and 168 pixels, so it fits both widths but gets the short warning. Compare 12 compact standing desks for small home offices by height range, desk size, weight limit, noise and price. is 115 characters and 730 pixels, so it passes the character range and the desktop width but already gets the mobile warning. Compare 12 compact standing desks for small home offices, with tested height ranges, desktop sizes, weight limits, motor noise and prices, plus our picks for every budget. is 171 characters and 1076 pixels, so it gets the over-160 warning, the desktop fail and the mobile warning. The four checks for the sample description:"],
            list: ["Pass: 143 characters, inside the 70 to 160 range.", "Pass: fits desktop results, 888 of about 920 pixels.", "Warning: too wide for mobile results, 888 of about 680 pixels, so phones will cut the end.", "Pass: ends with a full sentence."],
          },
          {
            h: "Does Google have a meta description length limit?",
            p: ["Google has no meta description length limit. Google Search Central's snippet documentation says there is no limit on how long a meta description can be, and that the snippet is truncated as needed, typically to fit the device width. The same page says snippets are primarily created from the page content itself, and that Google sometimes uses the meta description when it might give users a more accurate description of the page.", "A length check is still useful because the visible part of a result is limited by width: text past the cut is not shown. Google's SEO Starter Guide describes a good meta description as short, unique to one particular page and including the most relevant points, typically in one or two sentences. Google said in September 2009 that it does not use the description meta tag in ranking."],
          },
          {
            h: "What are the limits of the Meta Description Length Checker?",
            p: ["The Meta Description Length Checker estimates where a snippet may be cut. It cannot predict the exact cut, or whether Google shows the description at all. Other limits:"],
            list: ["The pixel width is an estimate in Arial at 14 pixels. The font, size and layout of real search results vary by device and change over time.", "Desktop and mobile use the same measured width compared with two limits, not two separate measurements.", "The advice to keep the key point in the first 120 characters is a rule of thumb. Ordinary text can pass 680 pixels before 120 characters, as the 115-character example above shows, so put the main point earlier still.", "The text is measured, not judged: the checker does not look for the keyword, duplicates or accuracy. To write new options from facts about a page, use the Meta Description Generator on Passive Array.", "One description per run. To see the meta descriptions of up to 25 live pages side by side, use the Bulk Meta Tag Checker on Passive Array, and to find descriptions repeated across pages, use the Duplicate Title and Meta Description Finder."],
          },
        ],
        faq: [
          ["How long should a meta description be?", "Google sets no limit, but truncates snippets to fit the device width. The Meta Description Length Checker passes 70 to 160 characters, warns above about 680 pixels for mobile and fails above about 920 pixels for desktop, which are Passive Array's working thresholds. Keep the main point in the first 120 characters so it survives on phones."],
          ["Why measure pixels instead of characters?", "Google truncates snippets to fit the device width, and letters differ in width: a W is much wider than an i. Two descriptions with the same character count can therefore be cut at different points. The Meta Description Length Checker shows both the character count and the pixel width."],
          ["Why does my description fit desktop but not mobile?", "The mobile limit of about 680 pixels is lower than the desktop limit of about 920 pixels, so most descriptions inside the 70 to 160 character range pass desktop but get the mobile warning. The sample description in the Meta Description Length Checker is 143 characters and 888 pixels, which fits desktop and is too wide for mobile."],
          ["Will Google use my meta description?", "Not always. Google Search Central's snippet documentation says snippets are primarily created from the page content, and that Google sometimes uses the meta description when it might describe the page more accurately. The Meta Description Length Checker cannot tell whether Google will choose your description."],
          ["Do meta descriptions affect rankings?", "Google said in a September 2009 Search Central blog post that it does not use the description meta tag in ranking. A meta description matters for clicks: when Google shows it as the snippet, it is the page's pitch in the search result."],
        ],
      },
    },
    {
      slug: "bulk-meta-tag-checker", name: "Bulk Meta Tag Checker", kind: "F", button: "Check pages",
      lead: "Fetch up to 25 pages at once and compare their titles, meta descriptions, H1s, canonicals and robots tags in one table.",
      fields: [{ id: "urls", label: "Page URLs", hint: "one per line, up to 25", type: "textarea", rows: 6, placeholder: "https://example.com/\nhttps://example.com/about/" }],
      test: { urls: TEST_URL + "\nhttps://passivearray.com/pricing/" },
      run: function (v, ctx) {
        var urls = PA.urlList(v.urls, 25), done = 0;
        return PA.pool(urls, 4, function (u) {
          return PA.getPage(ctx, u).then(pageFacts).then(function (f) { ctx.progress("Checked " + (++done) + " of " + urls.length); return f; });
        }).then(function (rows) {
          var ok = rows.filter(function (r) { return !r.error; });
          return [
            { stats: [["Pages checked", ok.length], ["Missing title", ok.filter(function (r) { return !r.title; }).length], ["Missing description", ok.filter(function (r) { return !r.description; }).length], ["No H1", ok.filter(function (r) { return !r.h1.length; }).length], ["Noindex", ok.filter(function (r) { return r.robots.noindex; }).length]] },
            { title: "Meta tags by page", csv: "meta-tags.csv", table: { head: ["URL", "Status", "Title", "Title length", "Description", "Description length", "H1", "Canonical", "Robots"], rows: rows.map(function (r, i) {
              if (r.error) return [{ href: urls[i] }, "Error", r.error, "", "", "", "", "", ""];
              return [{ href: r.url }, r.status, r.title, r.title.length, r.description, r.description.length, r.h1.join(" | "), r.canonicals.length ? (sameUrl(r.canonicals[0], r.url) ? "Self" : r.canonicals[0]) : "Missing", r.robots.all || "index, follow"];
            }) } },
          ];
        });
      },
      guideUpdated: "December 2026 against Google Search Central's title link, snippet, robots meta tag and JavaScript SEO documentation and its SEO Starter Guide",
      guide: {
        about: [
          "The Bulk Meta Tag Checker is a free Passive Array tool that fetches up to 25 web pages in one run and lines up each page's title tag, meta description, H1 headings, canonical URL and robots directives in one table. Seeing the pages side by side shows missing tags, repeated titles and accidental noindex rules that a one-page check hides. The tool suits site owners, developers checking a release and SEOs auditing a section of a site. It needs no account, and the table downloads as meta-tags.csv.",
          "The Bulk Meta Tag Checker reads the HTML each server returns, which is the response a crawler receives before any JavaScript runs. Google's JavaScript SEO documentation says JavaScript can set or change the title element and the meta description, so a tag that a script adds after the page loads appears empty here even if Google picks it up after rendering. Passive Array's server fetches four pages at a time and stores nothing after the run.",
          "Above the table, five counts summarise the run: Pages checked, Missing title, Missing description, No H1 and Noindex. A page that cannot be fetched gets a row marked Error with the reason, and that page is left out of the counts.",
        ],
        how: [
          "Paste the page addresses into Page URLs, one per line, up to 25. An address typed without https:// is read as https, and an address that appears twice is checked once.",
          "Select Check pages and wait for the progress line to reach the last page.",
          "Read the five counts at the top for missing titles, missing descriptions, pages with no H1 and pages set to noindex.",
          "Scan the Meta tags by page table one column at a time for empty cells, repeated titles and canonicals that do not say Self.",
          "Download meta-tags.csv to sort or filter the results in a spreadsheet.",
        ],
        sections: [
          {
            h: "What does each column of the Bulk Meta Tag Checker show?",
            p: ["The Bulk Meta Tag Checker's Meta tags by page table has nine columns, one row per address. The columns:"],
            list: ["URL: the final address after any redirects.", "Status: the HTTP status code of the final response.", "Title and Title length: the text of the title element and its length in characters.", "Description and Description length: the content of the meta description tag. The cell is empty when the tag is missing or has no content.", "H1: every H1 heading on the page, separated by a vertical bar, so a page with two H1s shows both.", "Canonical: Self when the first canonical tag points to the page's own address, the canonical address when it points somewhere else, and Missing when the HTML has no canonical tag. The Self comparison ignores http or https, www and a trailing slash.", "Robots: the combined directives from the robots, googlebot and bingbot meta tags and the X-Robots-Tag HTTP header, or index, follow when none is set. The Noindex count includes pages with noindex or none, which Google defines as equivalent to noindex, nofollow."],
          },
          {
            h: "What does the Bulk Meta Tag Checker report for a sample of four pages?",
            p: ["A sample run of four addresses on example.com, one of which could not be reached, returns these counts: Pages checked 3, Missing title 0, Missing description 1, No H1 1 and Noindex 1. The four rows explain each count:"],
            list: ["https://example.com/: a 52-character title, a 112-character description, one H1, canonical Self and robots index, follow. Nothing needs fixing.", "https://example.com/about/, entered as example.com/about/: the title About (5 characters), no description, two H1s shown as About us | Our story, and a canonical that points to https://example.com/, which asks search engines to index the home page instead of the About page.", "https://example.com/old-sale/: no H1, because the main heading is an H2, canonical Missing, and robots noindex, follow, which keeps the page out of search results.", "https://example.com/missing/: Error, with the reason the page could not be fetched. The row is not counted in Pages checked."],
          },
          {
            h: "What do Google's guidelines say about titles, descriptions and noindex?",
            p: ["Google sets no maximum length for titles or meta descriptions. Google Search Central says there is no limit on how long a title element or a meta description can be, and that Google truncates both in search results as needed, typically to fit the device width. The Bulk Meta Tag Checker therefore shows each length in characters without a pass or fail.", "Google's SEO Starter Guide says a good title is \"unique to the page, clear and concise\", and a good meta description is \"short, unique to one particular page, and includes the most relevant points of the page.\" Google's robots meta tag documentation defines noindex as \"Do not show this page, media, or resource in search results.\" Google's JavaScript SEO documentation adds that when Google finds noindex it may skip rendering, so removing noindex with JavaScript may not work: if a page should be indexed, keep noindex out of the original HTML."],
          },
          {
            h: "What are the limits of the Bulk Meta Tag Checker?",
            p: ["The Bulk Meta Tag Checker reports what each page's HTML says, not what Google has indexed. Other limits:"],
            list: ["Only the first canonical tag in the HTML is shown. To test duplicate canonicals, a canonical in the Link HTTP header or whether the canonical target loads, use the Canonical Tag Checker on Passive Array.", "Duplicates are not grouped automatically. The Duplicate Title and Meta Description Finder on Passive Array groups pages that share a title or description, up to 40 pages per run.", "Each request waits up to 9 seconds and reads the first 1,500 KB of HTML. Sites that block unfamiliar crawlers may return an error row."],
          },
        ],
        faq: [
          ["Why is a title or description shown as empty?", "A title or description shows as empty when the tag is missing from the HTML, has no content, or is added by JavaScript after the page loads. Google can render JavaScript, but tags in the original HTML are read without waiting for rendering, so the Bulk Meta Tag Checker shows what the HTML itself contains."],
          ["What does Self mean in the canonical column?", "Self means the page's canonical tag points to its own address, which is the setup Google recommends for the page you want indexed. The comparison ignores http or https, www and a trailing slash. Any other address in the column means the page asks search engines to index that URL instead."],
          ["Can I check more than 25 pages with the Bulk Meta Tag Checker?", "Run the list in batches of 25. The cap keeps each run fast and avoids sending a burst of requests to the site you are checking."],
          ["How long should a title tag and meta description be?", "Google sets no maximum length for a title tag or a meta description; both are truncated in search results as needed, typically to fit the device width. The Bulk Meta Tag Checker shows each length in characters without a pass or fail. Passive Array's Title Tag Length Checker and Meta Description Length Checker test a single title or description against a length range."],
          ["Does the Bulk Meta Tag Checker follow redirects?", "Yes. The Bulk Meta Tag Checker follows up to 8 redirects for each address and reports the tags of the page it lands on. The URL column shows that final address, so an address that redirects shows a different URL from the one you entered."],
        ],
      },
    },
    {
      slug: "meta-robots-checker", name: "Meta Robots Tag Checker", kind: "F", button: "Check robots tags",
      lead: "Check a page's robots meta tags and X-Robots-Tag header for noindex, nofollow, nosnippet and other directives, and see whether they block indexing.",
      fields: [{ id: "url", label: "Page URL", type: "url", placeholder: "https://example.com/page/" }],
      test: { url: TEST_URL },
      run: function (v, ctx) {
        return PA.getPage(ctx, v.url).then(function (pg) {
          var d = pg.doc, rows = [];
          ["robots", "googlebot", "googlebot-news", "bingbot"].forEach(function (n) { var c = P.meta(d, n); if (c != null) rows.push(["Meta tag: " + n, c]); });
          if (pg.headers["x-robots-tag"]) rows.push(["HTTP header: X-Robots-Tag", pg.headers["x-robots-tag"]]);
          var r = P.robots(d, pg.headers), dir = r.all;
          var checks = [
            r.noindex ? ["fail", "This page is set to noindex, so search engines are asked to keep it out of results."] : ["pass", "No noindex directive. The page may be indexed."],
            r.nofollow ? ["warn", "nofollow is set for the whole page, so links on it will not pass value."] : ["pass", "Links on the page can be followed."],
          ];
          if (/noarchive/.test(dir)) checks.push(["info", "noarchive: search engines will not show a cached copy."]);
          if (/nosnippet/.test(dir)) checks.push(["warn", "nosnippet: no text snippet will be shown, and the page cannot be used in AI Overviews."]);
          var ms = dir.match(/max-snippet:\s*(-?\d+)/), mi = dir.match(/max-image-preview:\s*(\w+)/);
          if (ms) checks.push(["info", "max-snippet is " + ms[1] + (ms[1] === "-1" ? " (no limit)." : " characters.")]);
          if (mi) checks.push([mi[1] === "large" ? "pass" : "info", "max-image-preview is " + mi[1] + (mi[1] === "large" ? ", which Google Discover needs for large images." : ".")]);
          if (pg.status !== 200) checks.push(["warn", "The page answered " + pg.status + ", not 200. Robots directives only matter on pages that load."]);
          return [
            { verdict: r.noindex ? ["bad", "Blocked", "This page asks not to be indexed."] : ["ok", "Indexable", "Nothing in the robots tags blocks indexing."] },
            { title: "Directives found", table: { head: ["Where", "Value"], rows: rows }, empty: "No robots meta tag and no X-Robots-Tag header. The default applies: index, follow." },
            { title: "What they mean", checks: checks },
          ];
        });
      },
      guideUpdated: "December 2026 against Google Search Central's robots meta tag, robots.txt and JavaScript SEO documentation",
      guide: {
        about: [
          "The Meta Robots Tag Checker is a free Passive Array tool, with no sign-up, that fetches a web page, lists every robots directive the page sends in its HTML and its HTTP headers, and says whether those directives block indexing. A robots directive tells search engines what they may do with a page they have already crawled: index it or not, follow its links or not, and how much of it to show in results. Directives sit either in a robots meta tag in the head of the page or in an X-Robots-Tag HTTP header. The header never appears in the page source, so it is easy to miss.",
          "The Meta Robots Tag Checker reads four meta tags, named robots, googlebot, googlebot-news and bingbot, and the X-Robots-Tag header. Passive Array's server fetches the address, follows up to 8 redirects and checks the page it lands on. The page is read as the server sent it, before any JavaScript runs. That matters because Google's JavaScript SEO guide says that when Google finds a noindex tag it may skip rendering and JavaScript, so a script that removes noindex later may never run.",
          "The result has three parts: a verdict, Indexable or Blocked; a Directives found table with each meta tag or header and its exact value; and a What they mean list that explains the directives found. Nothing is stored.",
        ],
        how: [
          "Enter the full address of the page in Page URL, such as https://example.com/page/. Each page can carry its own directives, so check the exact page, not only the home page.",
          "Press Check robots tags, or press Try an example to check the Passive Array home page.",
          "Read the verdict. Blocked means noindex or none was found in the robots, googlebot or bingbot meta tag or in the X-Robots-Tag header.",
          "Read the Directives found table to see where each directive comes from. An empty table means the page sends no robots directives, so the defaults apply.",
          "Fix a directive where it is set: the meta tag in the page template or the CMS setting, or the X-Robots-Tag header in the server or CDN configuration. Then run the check again.",
        ],
        sections: [
          {
            h: "What do the Meta Robots Tag Checker's results mean?",
            p: ["The Meta Robots Tag Checker gives one verdict and a list of checks. The verdict is Blocked when noindex or none appears in the robots, googlebot or bingbot meta tag or in the X-Robots-Tag header, and Indexable otherwise. Google's robots meta tag documentation defines none as equivalent to noindex, nofollow. The checks:"],
            list: [
              "noindex: fail when the page asks search engines to keep it out of their results, pass when no noindex or none is found.",
              "nofollow: warning when the whole page is set to nofollow or none, so search engines are asked not to follow any of its links, and pass otherwise.",
              "nosnippet: warning, because no text snippet will be shown. Google's documentation says nosnippet applies to AI Overviews and AI Mode too and stops the content being used as a direct input for them.",
              "max-snippet: info with the number of characters allowed in a text snippet. A value of -1 means no limit, and Google treats 0 as equivalent to nosnippet.",
              "max-image-preview: pass when it is large, which Google Discover needs to show large images, and info when it is standard or none.",
              "noarchive: info, with the note that search engines will not show a cached copy. Google's documentation now says Google Search no longer uses noarchive, because Google results no longer have cached links, so for Google the rule changes nothing.",
              "Status: warning when the page answered with a status other than 200, because robots directives only matter on pages that load.",
            ],
          },
          {
            h: "Example: what does the Meta Robots Tag Checker report for a noindex page?",
            p: [
              "The Try an example button checks the Passive Array home page. On December 23, 2026 that page sent no robots meta tag and no X-Robots-Tag header, so the result was Indexable, with an empty Directives found table and the note that the default applies: index, follow.",
              "A page with problems gives a fuller result. Take a page whose robots meta tag says noindex, follow, max-snippet:50, max-image-preview:large and whose server also sends the header X-Robots-Tag: noarchive. The Meta Robots Tag Checker reports:",
            ],
            list: [
              "Verdict: Blocked. This page asks not to be indexed.",
              "Directives found: Meta tag: robots with its full value, and HTTP header: X-Robots-Tag with noarchive.",
              "Fail: the page is set to noindex.",
              "Pass: links on the page can be followed, because follow blocks nothing.",
              "Info: noarchive.",
              "Info: max-snippet is 50 characters.",
              "Pass: max-image-preview is large.",
            ],
          },
          {
            h: "What is the difference between a robots meta tag and the X-Robots-Tag header?",
            p: [
              "A robots meta tag and the X-Robots-Tag header carry the same directives in different places. Google's robots meta tag documentation says any rule that can be used in a robots meta tag can also be specified as an X-Robots-Tag. The meta tag sits in the head of an HTML page. The header is sent by the server with the response, so it also works for files that have no HTML head, such as PDFs and images, and it can be set for many URLs at once.",
              "An X-Robots-Tag header may name a crawler before its rules, for example googlebot: noindex, and rules without a crawler name apply to all crawlers. When rules conflict, Google applies the more restrictive one, so a single noindex in either place keeps the page out of Google's results even if another tag says index.",
            ],
          },
          {
            h: "Why can a page blocked in robots.txt still appear in search results?",
            p: ["Robots.txt and robots directives do different jobs. Robots.txt controls whether a crawler may fetch a URL; the robots meta tag and the X-Robots-Tag header control what a search engine does with the page after fetching it. Google's robots meta tag documentation says that if a page is disallowed in robots.txt, any indexing or serving rules on it will not be found. Google's robots.txt guide adds that a disallowed URL linked from other places can still be indexed and appear without a description. To keep a page out of Google, allow crawling and use noindex."],
          },
          {
            h: "What are the limits of the Meta Robots Tag Checker?",
            p: ["The Meta Robots Tag Checker reports the directives a page sends, not how a search engine finally treats the page. Its limits:"],
            list: [
              "Robots.txt is not read. The Robots.txt Generator and Tester on Passive Array tests whether a crawler may fetch a path, and the Indexability Checker tests status code, redirects, robots.txt, robots directives and canonical together.",
              "Only HTML pages are checked. For a PDF or an image the tool shows an error, so use the HTTP Header Checker to see its X-Robots-Tag header.",
              "The raw HTML is read. A robots tag that JavaScript adds or changes is not seen.",
              "Only the first meta tag of each name is read. If a page has two robots meta tags, the second one is not checked.",
              "Crawler-specific rules are not separated. A noindex in the bingbot tag, or in a header that names one crawler, gives the Blocked verdict for every search engine. The googlebot-news tag is listed in the table but changes neither the verdict nor the checks.",
              "The page is fetched once by Passive Array's server with its own user agent, not Googlebot's. A server that answers crawlers differently can give Google another result; the Googlebot Simulator fetches a page with Googlebot's user agent.",
              "Other rules, such as noimageindex, notranslate, unavailable_after and indexifembedded, appear in the Directives found table but get no explanation in the checks.",
            ],
          },
        ],
        faq: [
          ["What does noindex, follow mean?", "Noindex, follow asks search engines to keep the page out of their results but still follow the links on it. Following links is the default, so noindex alone has the same effect. For noindex, follow the Meta Robots Tag Checker shows the verdict Blocked and passes the link check."],
          ["What happens if a page has no robots meta tag?", "Without a robots meta tag or an X-Robots-Tag header, search engines may index the page and follow its links. Google's documentation calls this default all, a value that has no effect when it is set. The Meta Robots Tag Checker then shows an empty Directives found table and the note that the default applies: index, follow."],
          ["Why is my page not indexed if there is no noindex?", "Noindex is only one reason a page stays out of search results. A robots.txt block, a status code other than 200, a canonical tag pointing to another URL, or Google deciding not to index the page can also keep it out. The Indexability Checker tests several of these together, and the URL Inspection tool in Google Search Console shows Google's own view of the URL."],
          ["Does nosnippet affect AI Overviews?", "Yes. Google's robots meta tag documentation says nosnippet applies to AI Overviews and AI Mode and also prevents the content from being used as a direct input for them. The Meta Robots Tag Checker warns when nosnippet is set. To shorten snippets without removing them, max-snippet sets a maximum length in characters."],
          ["How do I add noindex to a PDF?", "Send the HTTP header X-Robots-Tag: noindex with the PDF, because a PDF has no HTML head for a meta tag. The header is set in the server or CDN configuration. The Meta Robots Tag Checker checks HTML pages only, so check a PDF's header with the HTTP Header Checker."],
        ],
      },
    },
    {
      slug: "canonical-tag-checker", name: "Canonical Tag Checker", kind: "F", button: "Check canonical",
      lead: "Find the canonical tag on any page and see whether it is missing, duplicated, pointing elsewhere or pointing at a broken URL.",
      fields: [{ id: "url", label: "Page URL", type: "url", placeholder: "https://example.com/page/" }],
      test: { url: TEST_URL },
      run: function (v, ctx) {
        return PA.getPage(ctx, v.url).then(function (pg) {
          var cans = P.canonicals(pg.doc, pg.url), link = pg.headers.link || "", hdr = (link.match(/<([^>]+)>\s*;\s*rel="?canonical"?/i) || [])[1] || "";
          var checks = [], target = cans[0] || hdr;
          if (!cans.length && !hdr) checks.push(["warn", "No canonical tag found.", "Add <link rel=\"canonical\" href=\"" + pg.url + "\"> to the head so parameter and duplicate versions consolidate here."]);
          if (cans.length > 1) checks.push(PA.uniq(cans).length > 1 ? ["fail", "There are " + cans.length + " canonical tags with different addresses. Search engines ignore conflicting canonicals.", "Keep exactly one."] : ["warn", "The same canonical tag appears " + cans.length + " times. Keep one."]);
          if (hdr && cans.length && !sameUrl(hdr, cans[0])) checks.push(["fail", "The Link header canonical (" + hdr + ") disagrees with the tag in the HTML."]);
          if (target) {
            checks.push(sameUrl(target, pg.url) ? ["pass", "The canonical points to this page (self-referencing)."] : ["warn", "The canonical points to a different address: " + target, "That tells search engines to index the other URL instead of this one. Correct if this page is a duplicate; a problem if it should rank."]);
            if (/^http:/.test(target) && /^https:/.test(pg.url)) checks.push(["warn", "The canonical uses http while the page is served over https."]);
            if (PA.rootDomain(target) !== PA.rootDomain(pg.url)) checks.push(["info", "It is a cross-domain canonical, pointing to " + PA.host(target) + "."]);
          }
          if (pg.chain.length > 1) checks.push(["info", "The address you entered redirected to " + pg.url + " before the page loaded."]);
          var r = P.robots(pg.doc, pg.headers);
          if (r.noindex && target) checks.push(["warn", "The page has both noindex and a canonical. These are mixed signals; use one or the other."]);
          var follow = target && !sameUrl(target, pg.url) ? ctx.statuses([target]).then(function (s) { var x = s[0] || {}; checks.push(x.error ? ["fail", "The canonical target could not be loaded: " + x.error] : x.status === 200 && !x.hops ? ["pass", "The canonical target loads with 200 OK."] : ["fail", "The canonical target answers " + x.status + (x.hops ? " after " + x.hops + " redirect(s)" : "") + ". A canonical should point straight at a 200 page."]); }) : Promise.resolve();
          return follow.then(function () {
            return [
              { stats: [["Canonical tags", cans.length + (hdr ? 1 : 0)], ["Self-referencing", target ? (sameUrl(target, pg.url) ? "Yes" : "No") : "No tag"], ["Page status", pg.status]] },
              { title: "Canonical URL", code: target || "(none)" },
              { title: "Checks", checks: checks },
            ];
          });
        });
      },
      guideUpdated: "December 2026 against Google Search Central's canonicalization and duplicate URL documentation and RFC 6596 (the canonical link relation, April 2012)",
      guide: {
        about: [
          "The Canonical Tag Checker is a free Passive Array tool that fetches one web page, finds every canonical declaration in its HTML and in its Link HTTP header, and tests whether the canonical is missing, duplicated, pointing elsewhere or pointing at an address that redirects or fails. A canonical tag, the link element with rel=canonical, names the one address that should represent a page when the same content can be reached at several URLs. The tool suits site owners, developers and SEOs checking a template or a single problem page, and it needs no account.",
          "The same content often loads at several addresses: with tracking or sorting parameters, over http and https, with and without www, and with and without a trailing slash. Google Search Central calls a canonical preference \"a hint, not a rule\", and lists rel=canonical as a strong signal next to redirects, while a sitemap entry is a weak signal.",
          "The results show three counts (Canonical tags, Self-referencing and Page status), the canonical URL in full, and a list of checks marked pass, warning, fail or info. Passive Array's server fetches the page, and the canonical target when it differs from the page, at the moment you run the check, and stores nothing.",
        ],
        how: [
          "Enter the page address in Page URL, including any parameters you want to test, for example https://example.com/shoes/?sort=price.",
          "Select Check canonical.",
          "Read Self-referencing: Yes means the canonical names the page itself, No means it names another address or there is no tag.",
          "Work through the Checks list, starting with any fail.",
          "If the canonical points to another address, open that address and confirm it is the version you want search engines to index.",
        ],
        sections: [
          {
            h: "Which canonical problems does the Canonical Tag Checker test?",
            p: ["The Canonical Tag Checker can return ten kinds of result, depending on what the page contains. The page's canonical is the first canonical tag in the HTML, or the Link header canonical when the HTML has none. The checks:"],
            list: ["No canonical in the HTML or the Link header: warning, with the tag to add for the page's own address.", "More than one canonical tag: fail when the tags name different addresses, warning when the same tag repeats. RFC 6596 advises specifying only one canonical link relation for a resource.", "A Link header canonical that names a different address from the HTML tag: fail.", "A canonical that names the page itself: pass. The comparison ignores http or https, www and a trailing slash, but a different query string counts as a different address.", "A canonical that names a different address: warning. That is correct for a duplicate page and a problem for a page that should rank.", "A canonical that uses http on a page served over https: warning.", "A canonical on another domain: info, naming the other host.", "The target of a canonical that names a different address: pass when it answers 200 OK without a redirect; fail when it redirects, answers any other status or cannot be loaded. RFC 6596 says the target should not be an address that returns an error such as a 4xx response.", "An entered address that redirected before the page loaded: info.", "A page with both noindex and a canonical: warning, because the two send mixed signals."],
          },
          {
            h: "What does the Canonical Tag Checker report for a sample page?",
            p: ["On a sample page at https://example.com/shoes/?sort=price whose canonical tag reads http://example.com/shoes, the Canonical Tag Checker reports Canonical tags 1, Self-referencing No and Page status 200, with three checks:", "Changing the tag to https://example.com/shoes/ clears the http warning and the redirect fail, and the target check passes. The different-address warning stays, which is the intended result for a duplicate. On https://example.com/shoes/ itself, the same tag gives Self-referencing Yes and a single pass."],
            list: ["Warning: the canonical points to a different address. Here that is correct, because the sorted list duplicates the shoes category page.", "Warning: the canonical uses http while the page is served over https.", "Fail: the canonical target answers 200 after 1 redirect, because http://example.com/shoes redirects to https://example.com/shoes/. A canonical should point straight at a page that answers 200."],
          },
          {
            h: "What does Google say about canonical tags?",
            p: ["Google Search Central says that \"indicating a canonical preference is a hint, not a rule\" and that Google may choose a different page as canonical than you do. Google recommends a self-referential canonical on the canonical page itself, absolute URLs rather than relative paths, and one canonicalization method rather than several that disagree.", "Google accepts the rel=canonical link element only when it appears in the head section of the HTML. Google supports a rel=canonical Link HTTP header, including for non-HTML documents such as PDF files. Google does not recommend noindex for choosing a canonical page within a single site, and says not to use robots.txt for canonicalization. RFC 6596, published in April 2012 by Maile Ohye and Joachim Kupke, defines the canonical link relation and allows the target to be on a different hostname or domain."],
          },
          {
            h: "What are the limits of the Canonical Tag Checker?",
            p: ["The Canonical Tag Checker reports what the page declares, not which canonical Google chose. The URL Inspection tool in Google Search Console shows the Google-selected canonical. Other limits:"],
            list: ["Canonical tags are counted wherever they appear in the HTML, including the body, where Google ignores them.", "Canonical tags added by JavaScript after the page loads are not seen.", "Only the first canonical in a Link header is read.", "Sitemaps, internal links, redirects to the page and hreflang annotations are not checked.", "One page per run. To see the canonical of up to 25 pages side by side, use the Bulk Meta Tag Checker on Passive Array."],
          },
        ],
        faq: [
          ["Does every page need a canonical tag?", "Google recommends a self-referential canonical on every page you want indexed. A self-referencing canonical tells search engines which address to keep when tracking parameters or other URL variations create copies of the page. The Canonical Tag Checker warns when a page has none."],
          ["Is a canonical tag a directive or a hint?", "A canonical tag is a hint. Google Search Central says a canonical preference is a hint, not a rule, and that Google may choose a different canonical, for example when redirects or sitemap entries point to another URL."],
          ["Can a canonical tag point to another domain?", "Yes. RFC 6596 allows the canonical target to be on a different hostname or domain, which is how a republished article can name the original. The Canonical Tag Checker accepts a cross-domain canonical and marks it as info with the other host's name."],
          ["Should a canonical URL be absolute or relative?", "Use an absolute URL. RFC 6596 permits relative addresses, but Google recommends absolute ones. The Canonical Tag Checker resolves a relative canonical against the page address before comparing, so a relative tag can still show as self-referencing."],
          ["Can I use noindex instead of a canonical tag?", "Google does not recommend noindex for choosing a canonical page within a single site. Noindex removes the page from results, while a canonical consolidates duplicates into one URL. The Canonical Tag Checker warns when a page has both, because together they send mixed signals."],
        ],
      },
    },
    {
      slug: "heading-extractor", name: "Heading Outline Extractor", kind: "F", button: "Extract headings",
      lead: "Pull the full H1 to H6 outline from any live page and catch missing H1s, duplicate H1s and skipped heading levels.",
      fields: [{ id: "url", label: "Page URL", type: "url", placeholder: "https://example.com/page/" }],
      test: { url: TEST_URL },
      run: function (v, ctx) {
        return PA.getPage(ctx, v.url).then(function (pg) {
          var hs = P.headings(pg.doc), h1 = hs.filter(function (h) { return h.level === 1; }), checks = [], prev = 0, skips = 0;
          hs.forEach(function (h) { if (prev && h.level > prev + 1) skips++; prev = h.level; });
          checks.push(h1.length === 1 ? ["pass", "One H1: " + short(h1[0].text, 120)] : h1.length ? ["warn", h1.length + " H1 headings. One H1 per page keeps the topic clear."] : ["fail", "No H1 heading in the HTML."]);
          checks.push(skips ? ["warn", skips + " place(s) where a heading level is skipped, for example an H2 followed by an H4."] : ["pass", "No skipped heading levels."]);
          var empty = hs.filter(function (h) { return !h.text; }).length;
          if (empty) checks.push(["warn", empty + " empty heading tag(s), usually wrapping an image or icon."]);
          if (hs.length && hs[0].level !== 1) checks.push(["info", "The first heading on the page is an H" + hs[0].level + ", not the H1."]);
          var counts = [1, 2, 3, 4, 5, 6].map(function (n) { return ["H" + n, hs.filter(function (h) { return h.level === n; }).length]; });
          return [
            { stats: [["Headings", hs.length]].concat(counts.filter(function (c) { return c[1]; })) },
            { title: "Checks", checks: checks },
            { title: "Outline", code: hs.map(function (h) { return new Array(h.level).join("  ") + "H" + h.level + "  " + (h.text || "(empty)"); }).join("\n") || "(no headings)", download: "headings.txt" },
          ];
        });
      },
      guideUpdated: "December 2026 against Google's SEO Starter Guide and title link documentation and the W3C WAI headings tutorial",
      guide: {
        about: [
          "The Heading Outline Extractor is a free Passive Array tool that fetches one live web page and prints its H1 to H6 headings in page order, indented by level, so the structure of the page is visible at a glance. The tool flags a missing H1, more than one H1, skipped heading levels and empty heading tags. It suits writers, editors and SEOs checking their own pages or studying how a competing page structures the same topic, and it needs no account.",
          "The Heading Outline Extractor reads the headings in the HTML the server returns, including headings in the site header, sidebar and footer, and headings hidden with CSS. Headings inserted by JavaScript after the page loads are not in that HTML, so they do not appear. Each heading's text is its full text content with spaces collapsed, and a heading that holds only an image or an icon shows as (empty).",
          "The results show the total number of headings, a count for each level the page uses, a list of checks, and the Outline, which downloads as headings.txt. Passive Array's server fetches the page when you run the check and stores nothing.",
        ],
        how: [
          "Enter the page address in Page URL, for example https://example.com/running-shoes/.",
          "Select Extract headings.",
          "Read the counts: Headings, then H1 to H6 for each level the page uses.",
          "Read the Checks for the H1 count, skipped levels, empty headings and whether the first heading is the H1.",
          "Read the Outline from top to bottom as the page's table of contents, and download headings.txt to compare it with another page's outline.",
        ],
        sections: [
          {
            h: "What do the Heading Outline Extractor's checks mean?",
            p: ["The Heading Outline Extractor runs four checks on the headings it finds. The H1 rule is a Passive Array rule of thumb; HTML allows more than one H1. The checks:"],
            list: ["H1 count: pass for exactly one H1, quoting its first 120 characters; warning for two or more; fail when the HTML has none.", "Skipped levels: a warning that counts each place where a heading is more than one level deeper than the heading before it, such as an H2 followed by an H4. Moving back up, such as an H4 followed by an H2, is not a skip.", "Empty headings: a warning that counts heading tags with no text, which usually wrap an image or an icon.", "First heading: info when the first heading on the page is not the H1, which is common when the site name in the header is marked up as a heading."],
          },
          {
            h: "What does the Heading Outline Extractor report for a sample page?",
            p: ["On a sample product guide at https://example.com/running-shoes/, the Heading Outline Extractor finds 8 headings: 1 H1, 4 H2s, 2 H3s and 1 H4. The H1 check passes with Running shoes for beginners, and three more results follow:", "In the Outline, each level is indented two spaces more than the one above it, so Cushioning sits visibly too deep under How to choose running shoes. Changing Cushioning to an H3 and giving the banner heading text, or removing the heading tag around the banner, clears both warnings."],
            list: ["Warning: 1 skipped level, where the H2 How to choose running shoes is followed by the H4 Cushioning.", "Warning: 1 empty heading tag, an H2 that wraps only a banner image.", "Info: the first heading on the page is an H2, the site name Example Shop in the header, not the H1."],
          },
          {
            h: "Do heading levels matter for Google and for accessibility?",
            p: ["Heading order matters more for accessibility than for Google rankings. Google's SEO Starter Guide says: \"Having your headings in semantic order is fantastic for screen readers, but from Google Search perspective, it doesn't matter if you're using them out of order.\" The same guide says there is \"no magical, ideal amount of headings a given page should have.\"", "The W3C Web Accessibility Initiative headings tutorial says that \"skipping heading ranks can be confusing and should be avoided where possible\", and that browsers, plug-ins and assistive technologies use headings to provide in-page navigation. Headings also feed Google's title links: Google's title link documentation lists heading elements such as the H1 among the sources it uses, and names no clear main title, when several large headings compete, as a reason a title link can be rewritten."],
          },
          {
            h: "What are the limits of the Heading Outline Extractor?",
            p: ["The Heading Outline Extractor shows the heading structure, not the quality of the headings. Other limits:"],
            list: ["Headings added by JavaScript after the page loads are not seen.", "Headings in the header, footer and sidebar, and headings hidden with CSS, are counted with the main content.", "Image alt text inside a heading is not read, so a heading that holds only an image with alt text still shows as (empty).", "Elements marked as headings only with role=heading and aria-level are not read.", "Wording, keywords and heading length are not judged.", "Each request waits up to 9 seconds, follows up to 8 redirects and reads the first 1,500 KB of HTML."],
          },
        ],
        faq: [
          ["Should a page have only one H1?", "One H1 is the clearest way to state the page's main topic, and the Heading Outline Extractor warns when a page has more. Several H1s are valid HTML, and Google says there is no ideal number of headings, but Google's title link documentation names a page with no clear main title as one reason it rewrites title links."],
          ["Do skipped heading levels hurt SEO?", "Skipped heading levels do not hurt Google rankings: Google's SEO Starter Guide says heading order does not matter from a Google Search perspective. The W3C accessibility tutorial says skipping heading ranks can be confusing and should be avoided, so fixing skips still helps people who navigate by headings."],
          ["Why are some headings missing from the outline?", "The Heading Outline Extractor reads the HTML the server sends. Headings inserted by JavaScript after the page loads are not in that HTML, so they do not appear in the outline."],
          ["Why does the outline start with an H2 instead of the H1?", "An outline that starts with an H2 usually means the site header marks up the site name or a menu title as a heading. The Heading Outline Extractor reports this as info, not as a problem. It only needs changing if the header heading competes with the page's real H1."],
          ["Can I export the heading outline?", "Yes. The Outline downloads as headings.txt, a plain text file with one heading per line, its level, and two spaces of indentation for each level below H1."],
        ],
      },
    },
    {
      slug: "image-alt-text-checker", name: "Image Alt Text Checker", kind: "F", button: "Check images",
      lead: "List every image on a page with its alt text and flag missing, empty, generic or overlong alt text.",
      fields: [{ id: "url", label: "Page URL", type: "url", placeholder: "https://example.com/page/" }],
      test: { url: TEST_URL },
      run: function (v, ctx) {
        return PA.getPage(ctx, v.url).then(function (pg) {
          var imgs = P.images(pg.doc, pg.url);
          var state = function (i) { return i.alt === null ? "Missing" : i.alt.trim() === "" ? "Empty (decorative)" : i.alt.length > 125 ? "Too long" : /^(image|img|photo|picture|logo|icon|banner)\d*$/i.test(i.alt.trim()) || /\.(jpe?g|png|webp|gif|svg)$/i.test(i.alt.trim()) ? "Generic" : "OK"; };
          var n = function (s) { return imgs.filter(function (i) { return state(i) === s; }).length; };
          var badge = { Missing: "bad", "Too long": "warn", Generic: "warn", OK: "ok", "Empty (decorative)": "warn" };
          return [
            { stats: [["Images", imgs.length], ["With alt text", n("OK")], ["Missing alt", n("Missing")], ["Empty alt", n("Empty (decorative)")], ["Generic or too long", n("Generic") + n("Too long")]] },
            { verdict: !imgs.length ? ["warn", "No images", "No <img> tags in the HTML. Images set as CSS backgrounds or loaded by JavaScript are not listed."] : n("Missing") ? ["bad", "Fix needed", n("Missing") + " image(s) have no alt attribute at all."] : ["ok", "Good", "Every image has an alt attribute."] },
            { title: "Images", csv: "image-alt-text.csv", empty: "No images found.", table: { head: ["Alt status", "Alt text", "Image"], rows: imgs.map(function (i) { var s = state(i); return [{ badge: badge[s], text: s }, i.alt || "", i.src ? { href: i.src, text: short(i.src.replace(/^https?:\/\//, ""), 70) } : "(no src)"]; }).sort(function (a, b) { return (a[0].text === "OK") - (b[0].text === "OK"); }) } },
          ];
        });
      },
      guideUpdated: "December 2026 against Google's image SEO best practices, Google's SEO Starter Guide and the W3C WAI images tutorial",
      guide: {
        about: [
          "The Image Alt Text Checker is a free Passive Array tool that fetches one live web page, lists every img element in its HTML with the image address and its alt text, and flags images whose alt text is missing, empty, generic or too long. Alt text is the text in an image's alt attribute that describes the image to people who cannot see it and to search engines. The tool suits site owners, content editors, developers and accessibility reviewers checking a page before or after it goes live, and it needs no account.",
          "Google's image SEO best practices call alt text the most important attribute for giving more information about an image, and say Google uses alt text together with computer vision and the content of the page to understand what an image shows. The same page says alt text improves accessibility for people who use screen readers or have low-bandwidth connections, and that alt text is useful as anchor text when an image is used as a link.",
          "The results show five counts (Images, With alt text, Missing alt, Empty alt, and Generic or too long), a verdict, and an Images table. With alt text counts only images whose alt text passes every test, so an image with a generic or overlong alt is counted under Generic or too long instead. The Images table lists each image's alt status, alt text and address, with problem images sorted to the top. The table downloads as image-alt-text.csv. Passive Array's server fetches the page when you run the check and stores nothing.",
        ],
        how: [
          "Enter the page address in Page URL, for example https://example.com/dalmatian-puppy-care/.",
          "Select Check images.",
          "Read the verdict: Fix needed means at least one image has no alt attribute at all, and Good means every image has one.",
          "Work down the Images table from the top, where Missing, Generic, Too long and Empty (decorative) rows are listed before OK rows.",
          "Download the CSV to share the list with whoever edits the page, then run the check again after the fixes.",
        ],
        sections: [
          {
            h: "What do the alt statuses in the Image Alt Text Checker mean?",
            p: ["The Image Alt Text Checker gives every image one of five statuses, tested in this order. The 125-character cut-off and the list of generic words are Passive Array rules of thumb, not limits set by Google or the W3C:"],
            list: ["Missing: the img element has no alt attribute. Any missing alt turns the verdict to Fix needed. The W3C WAI images tutorial warns that some screen readers announce the image's file name instead when alt is missing.", "Empty (decorative): the alt attribute is present but empty or only spaces, written alt=\"\". That is correct for decoration, because the W3C WAI images tutorial says a null alt lets assistive technologies ignore the image, and wrong for an image that carries meaning.", "Too long: the alt text is longer than 125 characters. Screen readers read alt text in full, so a chart or diagram is usually better explained in the page text next to it.", "Generic: the whole alt text is one of the words image, img, photo, picture, logo, icon or banner, optionally followed by digits such as photo2, or it ends in .jpg, .jpeg, .png, .webp, .gif or .svg, which usually means a file name was pasted in.", "OK: any other alt text of 1 to 125 characters. OK means the alt text exists and passes these tests, not that it describes the image well."],
          },
          {
            h: "What does the Image Alt Text Checker report for a sample page?",
            p: ["On a sample page at https://example.com/dalmatian-puppy-care/ with 7 images, the Image Alt Text Checker reports Images 7, With alt text 2, Missing alt 1, Empty alt 1, and Generic or too long 3, with the verdict Fix needed: 1 image(s) have no alt attribute at all.", "The two OK rows are Dalmatian puppy playing fetch on a lawn and Vet checking a Dalmatian puppy's ears. The vet photo is lazy-loaded from a data-src attribute and is still listed. The table lists the five problem rows first, in page order:"],
            list: ["Generic: logo, the alt text of the site logo in the header. The site name, such as Example Pets, describes a logo better.", "Empty (decorative): a divider image with alt=\"\".", "Missing: a feeding chart image with no alt attribute.", "Generic: IMG_2041.jpg, a camera file name used as alt text.", "Too long: a puppy food chart whose alt text is 142 characters long.", "After the fixes: describing the feeding chart, replacing the two generic alt texts and moving most of the long chart description into the page text turns the verdict to Good, with only the divider left as Empty (decorative), which is correct for a divider."],
          },
          {
            h: "How should alt text be written, according to Google and the W3C?",
            p: ["Google's image SEO best practices ask for useful, information-rich alt text that uses keywords appropriately and fits the context of the page. The same page warns that filling alt attributes with keywords is keyword stuffing, which results in a negative user experience and may cause a site to be seen as spam. Google's own example rates alt=\"puppy\" as better than no alt text, and alt=\"Dalmatian puppy playing fetch\" as best.", "The W3C Web Accessibility Initiative images tutorial says decorative images should have a null alt, alt=\"\", so assistive technologies can ignore them, and that text on decorative images would add audible clutter to screen reader output."],
          },
          {
            h: "What are the limits of the Image Alt Text Checker?",
            p: ["The Image Alt Text Checker tests whether alt text exists and passes simple rules. It cannot see the images, so it cannot judge whether a description is accurate. Other limits:"],
            list: ["Only img elements are listed. CSS background images, which Google says it does not index, and inline svg graphics are not listed.", "Images added by JavaScript after the page loads are not in the HTML the server sends, so they are not counted. Lazy-loaded img elements are listed, with the address read from src, data-src or data-lazy-src.", "Images in the header, footer and sidebar are counted together with the main content.", "The role=presentation and aria-hidden attributes are not read, so an image hidden that way but with no alt attribute still shows as Missing.", "Repeated alt text and alt text that copies the caption next to the image are not flagged.", "Each request waits up to 9 seconds, follows up to 8 redirects and reads the first 1,500 KB of HTML."],
          },
        ],
        faq: [
          ["How long should alt text be?", "There is no official limit. Google's image SEO best practices ask for useful, information-rich alt text in the context of the page, and Google's SEO Starter Guide calls alt text short but descriptive. The Image Alt Text Checker marks alt text over 125 characters as Too long, a Passive Array rule of thumb, because longer descriptions usually belong in the page text."],
          ["Is empty alt text bad?", "Empty alt text is correct for decorative images such as dividers, spacers and background flourishes: the W3C WAI images tutorial says a null alt lets assistive technologies ignore them. Images that carry meaning, such as products, charts and photos, need a real description. The Image Alt Text Checker lists empty alt as Empty (decorative) so you can confirm each one is decoration."],
          ["What is the difference between missing and empty alt text?", "Missing alt text means the img element has no alt attribute at all, while empty alt text means alt=\"\" is present with nothing inside. The W3C WAI images tutorial says some screen readers announce the file name when alt is missing, while a null alt tells them to skip the image. Missing alt is the only result that gives the Fix needed verdict."],
          ["Does alt text help SEO?", "Alt text helps Google understand images. Google says it uses alt text along with computer vision and the content of the page to understand the subject of an image, and that alt text is useful as anchor text when an image is used as a link. Google also warns that keyword-stuffed alt text may cause a site to be seen as spam."],
          ["Why does the Image Alt Text Checker find fewer images than I see?", "The Image Alt Text Checker reads img elements in the HTML the server returns. Images drawn as CSS backgrounds, inline svg graphics and images inserted by JavaScript after the page loads are not img elements in that HTML, so they are not counted. When the HTML has no img elements at all, the verdict reads No images."],
        ],
      },
    },
    {
      slug: "link-extractor", name: "Link Extractor", kind: "F", button: "Extract links",
      lead: "Export every link on a page with its anchor text, split into internal and external, with rel attributes shown.",
      fields: [{ id: "url", label: "Page URL", type: "url", placeholder: "https://example.com/page/" }, { id: "which", label: "Show", type: "select", half: true, value: "all", options: [["all", "All links"], ["internal", "Internal only"], ["external", "External only"]] }, { id: "dedupe", label: "Remove duplicate URLs", type: "checkbox", value: true }],
      test: { url: TEST_URL }, live: true,
      run: function (v, ctx) {
        return PA.getPage(ctx, v.url).then(function (pg) {
          var all = P.links(pg.doc, pg.url), list = all.filter(function (l) { return v.which === "all" || (v.which === "internal") === l.internal; });
          if (v.dedupe) { var seen = {}; list = list.filter(function (l) { if (seen[l.href]) return false; seen[l.href] = 1; return true; }); }
          var ext = all.filter(function (l) { return !l.internal; });
          return [
            { stats: [["Links on page", all.length], ["Internal", all.length - ext.length], ["External", ext.length], ["External domains", PA.uniq(ext.map(function (l) { return PA.host(l.href); })).length], ["Nofollow", all.filter(function (l) { return l.nofollow; }).length]] },
            { title: "Links", csv: "links.csv", empty: "No links matched.", table: { head: ["URL", "Anchor text", "Type", "Rel"], rows: list.map(function (l) { return [{ href: l.href, text: short(l.href, 80) }, l.text || "(no text)", l.internal ? "Internal" : "External", l.rel || ""]; }) } },
            { title: "Plain URL list", code: list.map(function (l) { return l.href; }).join("\n"), download: "urls.txt" },
          ];
        });
      },
      guideUpdated: "December 2026 against Google Search Central's crawlable links and outbound link qualification documentation",
      guide: {
        about: [
          "The Link Extractor is a free Passive Array tool that fetches one live web page and exports every http and https link in its HTML as a table: the full destination URL, the anchor text, whether the link is internal or external, and its rel attribute, such as nofollow, sponsored or ugc. The same links are also given as a plain list of URLs, one per line. The tool suits SEOs, site owners and developers who need a page's links as data: to audit where a page sends visitors, to collect URLs for a status code check, or to see how another site links between its pages. It needs no account.",
          "The Link Extractor reads the a elements that have an href attribute in the HTML the server returns, and turns relative addresses into full URLs. Links that only jump within the page, such as #top, and mailto, tel, sms, javascript and data links are skipped. A link counts as internal when it shares the page's registered domain, so a link from www.example.com to shop.example.com is internal. Google Search Central's crawlable links documentation says Google can generally crawl a link only when it is an a element with an href attribute, which is the same markup the Link Extractor reads.",
          "The results show five counts (Links on page, Internal, External, External domains and Nofollow), a Links table that downloads as links.csv, and a Plain URL list that downloads as urls.txt. The Show menu and the Remove duplicate URLs box filter the table and the URL list, while the five counts always cover every link on the page. Passive Array's server fetches the page when you run the check and stores nothing.",
        ],
        how: [
          "Enter the page address in Page URL, for example https://example.com/blog/raised-beds/.",
          "Choose All links, Internal only or External only in Show. Changing Show after the first result runs the extraction again.",
          "Leave Remove duplicate URLs ticked to list each destination once, or untick it to keep every occurrence, such as a Home link in both the menu and the footer.",
          "Select Extract links.",
          "Download links.csv for a spreadsheet, or copy the Plain URL list and paste up to 50 of the URLs into the HTTP Status Code Checker on Passive Array to find redirects and broken targets.",
        ],
        sections: [
          {
            h: "What does the Link Extractor report for a sample page?",
            p: ["On a sample blog post at https://example.com/blog/raised-beds/ with 13 links in its HTML, the Link Extractor counts 11, because the Back to top jump link and the mailto email link are skipped.", "With the default settings, All links and Remove duplicate URLs ticked, the Links table has 10 rows, because the Home link appears in both the menu and the footer. Internal only lists 6 rows and External only lists 4. The Instagram link in the footer wraps an image with no text, so its anchor text reads [image] Example on Instagram, taken from the image's alt text. The five counts, which stay the same whatever the settings:"],
            list: ["Links on page: 11.", "Internal: 7, including a link to shop.example.com, which shares the example.com domain.", "External: 4, to rhs.org.uk, tools.example.net, forum.gardeners.org and instagram.com.", "External domains: 4.", "Nofollow: 1, a paid link marked rel=\"sponsored nofollow\". A forum link marked rel=\"ugc\" shows ugc in the Rel column but is not counted as nofollow."],
          },
          {
            h: "What do nofollow, sponsored and ugc mean in the Link Extractor's Rel column?",
            p: ["The Rel column shows each link's rel attribute as written, in lower case, and the Link Extractor's Nofollow count includes only links whose rel contains nofollow. Google says several rel values can be combined in a space- or comma-separated list, that links marked with these values will generally not be followed, and that the linked pages may still be found through other means, such as sitemaps or links from other sites. To stop Google fetching a page on your own site, Google recommends a robots.txt disallow rule rather than nofollow on internal links.", "Google Search Central's guidance on qualifying outbound links defines the three values:"],
            list: ["sponsored: links that are advertisements or paid placements.", "ugc: links in user-generated content, such as comments and forum posts.", "nofollow: other links where you would rather Google not associate your site with, or crawl the linked page from, your site."],
          },
          {
            h: "When should I use the Link Extractor instead of the Anchor Text Extractor?",
            p: ["Use the Link Extractor when you need the destinations: every URL with its type and rel value, ready to export. Use the Anchor Text Extractor on Passive Array when you need the wording: how often each anchor phrase repeats and which links use generic text such as click here. The Link Extractor shows each link's anchor text but does not count phrases or flag generic anchors, and the Anchor Text Extractor does not show where links point.", "Typical Link Extractor jobs are listing every external domain a page links to before a content review, checking that paid links carry rel=\"sponsored\", collecting a page's internal links to test for redirects or 404 errors, and exporting a competing page's internal links to see which pages it treats as important. Google's crawlable links documentation says every page you care about should have a link from at least one other page on your site, and that linking to other sites, for example to cite sources, is nothing to be scared of."],
          },
          {
            h: "What are the limits of the Link Extractor?",
            p: ["The Link Extractor lists one page's links as they appear in its HTML. Other limits:"],
            list: ["Links added by JavaScript after the page loads are not in that HTML, so they are not listed, although Google says JavaScript-inserted links can be crawlable.", "Elements that act as links without an href attribute, such as an a element with only an onclick handler or a span with an href, are not listed. Google's crawlable links documentation says Google cannot reliably extract those either.", "Links are not tested: the Link Extractor does not report status codes, redirects or broken targets.", "Internal means the same registered domain, so links to other subdomains count as internal even when the site treats a subdomain as separate.", "Navigation, footer and body links are listed together, in page order.", "The table shows up to 500 rows on screen, and the CSV download has every row. Each request waits up to 9 seconds, follows up to 8 redirects and reads the first 1,500 KB of HTML."],
          },
        ],
        faq: [
          ["What counts as an internal link?", "The Link Extractor counts a link as internal when it points to the same registered domain as the page, including its subdomains. A link from blog.example.com to www.example.com is internal, and a link to example.net is external."],
          ["Why are some links missing from the Link Extractor?", "The Link Extractor reads the HTML the server sends. Links added by JavaScript after the page loads, links without an href attribute, in-page jump links such as #top, and mailto, tel, sms, javascript and data links are not listed."],
          ["Do the counts change when I filter the list?", "No. Links on page, Internal, External, External domains and Nofollow always count every link on the page, including duplicates. The Show menu and the Remove duplicate URLs box change only the Links table and the Plain URL list."],
          ["Does the Link Extractor count sponsored and ugc links as nofollow?", "Only when the rel attribute also contains nofollow. A link with rel=\"sponsored\" or rel=\"ugc\" alone appears in the Rel column but not in the Nofollow count. Google's outbound link guidance says links marked with any of the three values will generally not be followed."],
          ["Is there a limit on how many links the Link Extractor lists?", "The Link Extractor lists every link in the first 1,500 KB of a page's HTML, which covers thousands of links on most pages. The table shows the first 500 rows on screen, and the links.csv download holds all of them."],
        ],
      },
    },
    {
      slug: "nofollow-link-checker", name: "Nofollow Link Checker", kind: "F", button: "Check links",
      lead: "Check every link on a page for rel nofollow, sponsored and ugc, see which links are followed, and spot a page-level nofollow.",
      fields: [{ id: "url", label: "Page URL", type: "url", placeholder: "https://example.com/page/" }, { id: "ext", label: "External links only", type: "checkbox", value: false }],
      test: { url: TEST_URL },
      run: function (v, ctx) {
        return PA.getPage(ctx, v.url).then(function (pg) {
          var links = P.links(pg.doc, pg.url).filter(function (l) { return !v.ext || !l.internal; });
          var pageNofollow = P.robots(pg.doc, pg.headers).nofollow;
          var kind = function (l) { return l.sponsored ? "Sponsored" : l.ugc ? "UGC" : l.nofollow ? "Nofollow" : "Followed"; };
          var n = function (k) { return links.filter(function (l) { return kind(l) === k; }).length; };
          var badge = { Followed: "ok", Nofollow: "warn", Sponsored: "warn", UGC: "warn" };
          return [
            { stats: [["Links", links.length], ["Followed", n("Followed")], ["Nofollow", n("Nofollow")], ["Sponsored", n("Sponsored")], ["UGC", n("UGC")]] },
            pageNofollow ? { verdict: ["warn", "Page-level nofollow", "The page's robots tag sets nofollow, so every link below is treated as nofollow whatever its own rel says."] } : null,
            { title: "Links by type", csv: "nofollow-links.csv", empty: "No links found.", table: { head: ["Type", "URL", "Anchor text", "Rel", "Scope"], rows: links.map(function (l) { var k = kind(l); return [{ badge: badge[k], text: k }, { href: l.href, text: short(l.href, 70) }, l.text || "(no text)", l.rel || "", l.internal ? "Internal" : "External"]; }).sort(function (a, b) { return (a[0].text === "Followed") - (b[0].text === "Followed"); }) } },
          ];
        });
      },
      guideUpdated: "December 2026 against Google Search Central's outbound link and robots meta tag documentation and Google's September 2019 announcement on nofollow",
      guide: {
        about: [
          "The Nofollow Link Checker is a free Passive Array tool, with no sign-up, that fetches a web page, reads the rel attribute of every link on it and sorts the links into four types: Followed, Nofollow, Sponsored and UGC. The rel attribute describes how a page relates to the page it links to. Google asks sites to mark paid links with rel sponsored, links in user-generated content such as comments and forum posts with rel ugc, and other links they do not want to be associated with using rel nofollow.",
          "The Nofollow Link Checker reads the HTML that Passive Array's server receives, after following any redirects, and counts every http and https link, including navigation and footer links. Links to a spot on the same page (#), email, phone, JavaScript and data links are skipped. A link is Internal when it points to the same registrable domain as the page, so a link from www.example.com to blog.example.com is internal. A link with several rel values is counted once, in this order: Sponsored first, then UGC, then Nofollow, so rel sponsored nofollow counts as Sponsored.",
          "The result shows five counts, Links, Followed, Nofollow, Sponsored and UGC; a Page-level nofollow warning when the page's robots meta tag or X-Robots-Tag header sets nofollow; and a Links by type table with each link's type, URL, anchor text, rel value and scope. The table lists nofollow, sponsored and UGC links before followed links, and it can be copied or downloaded as nofollow-links.csv. Nothing is stored.",
        ],
        how: [
          "Enter the address of the page in Page URL, such as a page that links to your site or one of your own articles.",
          "Tick External links only to hide links to your own domain, which is useful when you review outbound links.",
          "Press Check links, or press Try an example to check the Passive Array home page.",
          "Read the five counts, and look for a Page-level nofollow warning above the table.",
          "In the Links by type table, find the link you care about and read its Type and Rel. Download the CSV file if you need a record.",
        ],
        sections: [
          {
            h: "What do the Nofollow Link Checker's link types mean?",
            p: ["The Nofollow Link Checker gives each link exactly one type, based on the words in its rel attribute, in any letter case. The types:"],
            list: [
              "Followed: the rel attribute has none of nofollow, sponsored or ugc. Values such as noopener and noreferrer control what the browser does, not how search engines treat the link, so those links are Followed too.",
              "Nofollow: rel contains nofollow but neither sponsored nor ugc. Google's documentation says to use nofollow when the other values do not apply.",
              "Sponsored: rel contains sponsored. Google asks for advertisements and paid placements to be marked sponsored, and still accepts nofollow for them, although sponsored is preferred.",
              "UGC: rel contains ugc and not sponsored. Google recommends ugc for links in user-generated content, such as comments and forum posts.",
              "Page-level nofollow: the robots, googlebot or bingbot meta tag, or the X-Robots-Tag header, contains nofollow or none. Search engines are then asked not to follow any link on the page, whatever its own rel says. The counts and the table still show each link's own rel.",
            ],
          },
          {
            h: "Example: what does the Nofollow Link Checker report for a page with mixed links?",
            p: ["Take a page at https://www.example.com/page/ with nine links: Pricing to /pricing/, Blog to https://blog.example.com/post/, Partner deal with rel sponsored nofollow, a forum link with rel ugc, a news source with rel nofollow, a documentation link with rel noopener noreferrer, a shop logo image linked to another site, an email link and a link to #top. The Nofollow Link Checker reports:"],
            list: [
              "Links: 7. The email link and the #top link are skipped.",
              "Followed: 4. Pricing and Blog are Internal, because blog.example.com shares the example.com domain; the documentation link and the image link are External. The image link's anchor text is shown as [image] Shop logo, taken from its alt text.",
              "Nofollow: 1, the news source.",
              "Sponsored: 1, Partner deal, counted once even though its rel also says nofollow.",
              "UGC: 1, the forum link.",
              "With External links only ticked: Links 5, Followed 2, Nofollow 1, Sponsored 1 and UGC 1.",
            ],
          },
          {
            h: "Do nofollow links help SEO?",
            p: ["Nofollow links can still count for something in Google, because Google treats nofollow, sponsored and ugc as hints rather than strict rules. Google's Search Central blog announced on September 10, 2019 that all three values work as hints for ranking, and that nofollow would also become a hint for crawling and indexing on March 1, 2020. Google's current documentation says links with these values will generally not be followed. A nofollow link can also bring visitors who click it. The Nofollow Link Checker shows how a link is marked, not how much credit a search engine gives it."],
          },
          {
            h: "How do I check whether a backlink is nofollow?",
            p: ["To check a backlink, enter the address of the page that links to your site in the Nofollow Link Checker and find your domain in the Links by type table. The Type column shows whether the link is Followed, Nofollow, Sponsored or UGC, and the Rel column shows the exact value. Check for the Page-level nofollow warning too, because a page-wide nofollow applies to your link even when its own rel is empty. To check up to 25 linking pages at once, use the Live Backlink Checker on Passive Array."],
          },
          {
            h: "Should internal links be nofollow?",
            p: ["Internal links rarely need nofollow. Google's documentation on qualifying outbound links says that to stop Google fetching a page on your own site, you should use a robots.txt disallow rule instead. To keep a page out of search results, use noindex, which the Meta Robots Tag Checker on Passive Array can confirm. To find internal links marked nofollow, such as login or account links, leave External links only unticked and look for Internal in the Scope column of the nofollow rows."],
          },
          {
            h: "What are the limits of the Nofollow Link Checker?",
            p: ["The Nofollow Link Checker reports how links are marked in the HTML of one page. Its limits:"],
            list: [
              "The raw HTML is read. Links that JavaScript adds after the page loads are not seen.",
              "Every link is listed, including navigation, footer and repeated links, so the counts are not unique URLs.",
              "Internal and External are based on the registrable domain, estimated from the last two parts of the host name, or the last three for endings such as co.uk.",
              "The rel values are hints to search engines. The checker cannot show whether a search engine followed or credited a link.",
              "The page is fetched once by Passive Array's server with its own user agent. Pages behind a login, or servers that block automated requests, cannot be checked, and only the first 1.5 MB of HTML is read.",
              "One page per run. To build a link with the right rel values, use the Link Rel Attribute Generator.",
            ],
          },
        ],
        faq: [
          ["What is the difference between nofollow, sponsored and ugc?", "Sponsored marks advertisements and paid placements, ugc marks links in user-generated content such as comments and forum posts, and nofollow is for other links a site does not want to be associated with. Google introduced sponsored and ugc on September 10, 2019. The Nofollow Link Checker counts each type separately."],
          ["Can a link have more than one rel value?", "Yes. Google's documentation says rel values can be combined as a space- or comma-separated list, such as rel sponsored nofollow. The Nofollow Link Checker counts a combined link once, as Sponsored if sponsored is present, otherwise as UGC, otherwise as Nofollow."],
          ["Does a page-level nofollow override the rel of each link?", "Yes. A nofollow or none in the robots meta tag or the X-Robots-Tag header asks search engines not to follow any link on the page, so even links with no rel value are treated as nofollow. The Nofollow Link Checker shows a Page-level nofollow warning above the table in that case."],
          ["Are links with target _blank or rel noopener nofollow?", "No. The target attribute and the rel values noopener and noreferrer control how the browser opens the link and what it passes on, not how search engines treat it. The Nofollow Link Checker counts such links as Followed unless rel also contains nofollow, sponsored or ugc."],
          ["Why does the Nofollow Link Checker find fewer links than I see?", "The Nofollow Link Checker skips email, phone, JavaScript and same-page # links, does not see links added by JavaScript, and hides internal links when External links only is ticked. A site can also send different HTML to Passive Array's server than to a signed-in browser."],
        ],
      },
    },
    {
      slug: "anchor-text-extractor", name: "Anchor Text Extractor", kind: "F", button: "Extract anchors",
      lead: "See the anchor text a page uses for its links, how often each phrase repeats, and which links have no descriptive text.",
      fields: [{ id: "url", label: "Page URL", type: "url", placeholder: "https://example.com/page/" }, { id: "which", label: "Links", type: "select", half: true, value: "all", options: [["all", "All links"], ["internal", "Internal only"], ["external", "External only"]] }],
      test: { url: TEST_URL },
      run: function (v, ctx) {
        return PA.getPage(ctx, v.url).then(function (pg) {
          var links = P.links(pg.doc, pg.url).filter(function (l) { return v.which === "all" || (v.which === "internal") === l.internal; });
          var generic = /^(click here|here|read more|learn more|more|this|link|website|view|see more|continue|details|go)$/i;
          var counts = PA.count(links.map(function (l) { return l.text.trim() || "(no text)"; }));
          var nGeneric = links.filter(function (l) { return generic.test(l.text.trim()); }).length, nEmpty = links.filter(function (l) { return !l.text.trim(); }).length, nImg = links.filter(function (l) { return /^\[image\]/.test(l.text); }).length;
          return [
            { stats: [["Links", links.length], ["Unique anchors", counts.length], ["Generic anchors", nGeneric], ["Image links", nImg], ["No text", nEmpty]] },
            { title: "Checks", checks: [
              nGeneric ? ["warn", nGeneric + " link(s) use generic text such as \"click here\" or \"read more\". Descriptive anchors tell readers and search engines what the target is about."] : ["pass", "No generic \"click here\" style anchors."],
              nEmpty ? ["warn", nEmpty + " link(s) have no text and no image alt text, so they are invisible to screen readers."] : ["pass", "Every link has text or an image description."],
            ] },
            { title: "Anchor text frequency", csv: "anchor-text.csv", empty: "No links found.", table: { head: ["Anchor text", "Count", "Share"], rows: counts.map(function (c) { return [c[0], c[1], PA.pct(c[1], links.length)]; }) } },
          ];
        });
      },
      guideUpdated: "December 2026 against Google Search Central's link best practices",
      guide: {
        about: [
          "The Anchor Text Extractor is a free Passive Array tool that fetches one live web page, lists the anchor text of every link on it, counts how often each phrase repeats, and flags links with generic or missing text. Anchor text is the visible, clickable wording of a link, and it tells readers and search engines what the linked page is about. The tool suits site owners checking internal links, editors reviewing a page before it goes live, and SEOs checking which words a linking page used. It needs no account.",
          "The Anchor Text Extractor reads every link with an http or https address in the HTML the server returns. Links that only jump within the page, such as #top, and mailto, tel, sms, javascript and data links are skipped. A linked image with no text uses the image's alt text as its anchor and is listed as [image] followed by the alt text, which matches how Google reads image links. The Links menu filters the list to All links, Internal only or External only. A link counts as internal when it shares the page's registered domain, so a link from example.com to shop.example.com is internal.",
          "The results show five counts (Links, Unique anchors, Generic anchors, Image links and No text), two checks, and an Anchor text frequency table that gives each anchor's count and its share of all links, sorted from most to least used. The table downloads as anchor-text.csv. Passive Array's server fetches the page when you run the check and stores nothing.",
        ],
        how: [
          "Enter the full address of the page in Page URL, for example https://example.com/blog/post/. An address typed without https:// is read as https.",
          "Choose All links, Internal only or External only in the Links menu.",
          "Select Extract anchors.",
          "Read the two checks first: one for generic anchors such as click here, and one for links with no text at all.",
          "Scan the Anchor text frequency table for phrases that repeat, and download it as CSV to work through the anchors in a spreadsheet.",
        ],
        sections: [
          {
            h: "What does the Anchor Text Extractor report for a sample page?",
            p: ["On a sample blog post with 12 links in its HTML, the Anchor Text Extractor counts 10 links, because the Back to top jump link and the mailto link are skipped. The 10 links give 9 unique anchors: Our pricing plans appears twice, once in the navigation and once in the footer, so it has a 20.0% share. The five counts for All links:", "With the Links menu set to Internal only, the same page has 7 links and the No text check passes, because the empty icon link pointed to another site. The Read more link to shop.example.com stays in the internal count because it shares the example.com domain."],
            list: ["Links: 10.", "Unique anchors: 9.", "Generic anchors: 2, click here and Read more.", "Image links: 2. The logo link reads [image] Example home from its alt text; a social icon image with no alt attribute reads [image] alone.", "No text: 1, a link that wraps an empty icon element, listed in the table as (no text)."],
          },
          {
            h: "What counts as a generic or empty anchor in the Anchor Text Extractor?",
            p: ["The Anchor Text Extractor counts an anchor as generic only when the whole anchor, ignoring capital letters and surrounding spaces, is one of 13 phrases: click here, here, read more, learn more, more, this, link, website, view, see more, continue, details or go. An anchor that adds words, such as Read more about pricing, is not counted as generic. A link counts under No text when it has no text and contains no image, which is typical of icon links drawn with CSS.", "Google Search Central's link best practices say that good anchor text is \"descriptive, reasonably concise, and relevant to the page that it's on\", label a Click here link as too generic, and suggest reading only the anchor text out of context to check that it makes sense by itself. The same page says that \"paying more attention to the anchor text used for internal links can help both people and Google\", and warns against cramming every related keyword into anchor text, because keyword stuffing is a violation of Google's spam policies."],
          },
          {
            h: "What are the limits of the Anchor Text Extractor?",
            p: ["The Anchor Text Extractor reads one page's own links, as they appear in the HTML the server sends. Other limits:"],
            list: ["Links added by JavaScript after the page loads are not in that HTML, so they are not counted.", "The aria-label and title attributes are not read, so an icon link with an aria-label still counts under No text.", "Navigation, footer and body links are counted together. A phrase repeated in a site-wide menu raises its share on every page.", "The frequency table shows anchor text, count and share, not the target address. To see where each link points, use the Link Extractor on Passive Array.", "The tool does not read backlinks from other sites. For those, load a backlink export into the Anchor Text Analyzer on Passive Array.", "Each request waits up to 9 seconds, follows up to 8 redirects and reads the first 1,500 KB of HTML. Sites that block unfamiliar crawlers may return an error."],
          },
        ],
        faq: [
          ["What is anchor text?", "Anchor text is the visible, clickable wording of a link, such as Our pricing plans in a link to a pricing page. For a linked image, Google uses the image's alt text as the anchor text. The Anchor Text Extractor lists the anchor text of every link on the page you enter."],
          ["What is good anchor text?", "Good anchor text is a few words that describe the linked page, written naturally. Google Search Central describes good anchor text as descriptive, reasonably concise and relevant, so Our pricing plans works better than click here, and better than a keyword phrase repeated on every page."],
          ["Can anchor text be over-optimised?", "Yes. Google's link best practices warn against cramming every related keyword into anchor text and call keyword stuffing a violation of Google's spam policies. For internal links, the same page says paying attention to anchor text can help both people and Google, so descriptive internal anchors are worth the effort."],
          ["How does the Anchor Text Extractor count image links?", "A linked image with no text counts as an image link, and its alt text becomes the anchor, shown as [image] followed by the alt text. A linked image without alt text shows as [image] alone. It counts as an image link, not under No text, so check the [image] rows for missing alt text."],
          ["Does the Anchor Text Extractor check backlinks?", "No. The Anchor Text Extractor reads the links on the one page you enter. To see the anchor text of links pointing to your site from other sites, export your backlinks from Google Search Console's Links report or a backlink tool, and load the file into the Anchor Text Analyzer on Passive Array."],
        ],
      },
    },
    {
      slug: "page-word-counter", name: "Web Page Word Counter", kind: "F", button: "Count words",
      lead: "Count the words on any live web page by its URL, with main content and whole page totals, characters, sentences, reading time and the 20 most used terms.",
      fields: [{ id: "url", label: "Page URL", type: "url", placeholder: "https://example.com/blog/post/" }],
      test: { url: TEST_URL },
      run: function (v, ctx) {
        return PA.getPage(ctx, v.url).then(function (pg) {
          var main = P.mainText(pg.doc), full = P.text(pg.doc), w = PA.words(main), wf = PA.words(full);
          var top = PA.count(w.map(function (x) { return x.toLowerCase(); }).filter(function (x) { return x.length > 2 && !PA.STOP[x] && !/^\d+$/.test(x); })).slice(0, 20);
          return [
            { stats: [["Words in main content", fmt(w.length)], ["Words on whole page", fmt(wf.length)], ["Characters", fmt(main.length)], ["Sentences", fmt(PA.sentences(main).length)], ["Reading time", Math.max(1, Math.round(w.length / 230)) + " min"]] },
            { verdict: w.length < 300 ? ["warn", "Thin", "Under 300 words of main content. If this page should rank for an informational search, it probably needs more depth."] : ["ok", "OK", fmt(w.length) + " words of main content."] },
            { title: "Most used terms", bars: top.map(function (t) { return [t[0], t[1]]; }) },
            { note: "Main content is the text inside the page's main or article element when one exists, without navigation, header, footer and forms. Text loaded by JavaScript is not counted." },
          ];
        });
      },
      guideUpdated: "December 2026 against Google Search Central's guidance on creating helpful content and its JavaScript SEO basics",
      guide: {
        about: [
          "The Web Page Word Counter is a free Passive Array tool that fetches a live web page by its URL and counts the words in it, with no sign-up. It reports five figures: Words in main content, Words on whole page, Characters, Sentences and Reading time. Under the figures are a verdict (OK, or Thin under 300 words of main content), a bar chart of the 20 most used terms and a note on what was counted. The tool suits writers, editors and SEOs who want to compare the length of a page with the pages already ranking for the same search.",
          "Passive Array's server fetches the page's HTML once, without running JavaScript, and the Web Page Word Counter reads the text in that HTML. Words on whole page counts the text of the whole body with script, style, noscript, template, svg and iframe elements removed, so menus, headers, footers and cookie banners are included. Words in main content counts only the main element, or the first article element when the page has no main element, or else the whole body, and removes navigation, header, footer, aside and form elements from it. When that leaves 80 characters or fewer, the tool counts the whole page text instead.",
          "A word is a run of letters or digits, and an apostrophe or hyphen between two runs keeps them together: state-of-the-art and don't each count as one word, while 3.5 counts as two words and passivearray.com as two. Characters is the length of the main content text with spaces included, after runs of spaces and line breaks are collapsed into one space. Reading time divides the main content word count by 230 words a minute and rounds to the nearest minute, with a minimum of 1 minute.",
        ],
        how: [
          "Paste the full address of the page into Page URL, for example https://example.com/blog/post/. The tool adds https:// when it is missing.",
          "Select Count words. Passive Array's server fetches the page live, and nothing is stored.",
          "Read Words in main content first. It is the figure to compare with other pages, because navigation and footer text repeat on every page of a site.",
          "Compare it with Words on whole page. A large gap between the two totals means a lot of menu, footer or sidebar text.",
          "Scan Most used terms to see which topics the text is weighted toward, then run the same check on the pages that rank for your search and compare what they cover.",
        ],
        sections: [
          {
            h: "What do the Web Page Word Counter's results mean?",
            p: ["The Web Page Word Counter shows five figures, a verdict, a term chart and a note. The verdict is Thin when the main content has fewer than 300 words and OK at 300 words or more. The 300 word line is Passive Array's working threshold for pages that should rank for an informational search, not a number Google publishes. The results:"],
            list: ["Words in main content: the words in the main element or the first article element, or in the whole page as a fallback, without navigation, header, footer, aside and form elements.", "Words on whole page: every word in the body, including menus, headers, footers and sidebars.", "Characters: the length of the main content text, spaces included.", "Sentences: the main content split at a full stop, question mark, exclamation mark or ellipsis that is followed by a space and then a capital letter, a digit, a quotation mark or a bracket.", "Reading time: main content words divided by 230 and rounded, with a minimum of 1 minute.", "Most used terms: the 20 most frequent words in the main content, in lower case, leaving out words of one or two letters, plain numbers and common English stop words such as the, with and your."],
          },
          {
            h: "What does the Web Page Word Counter report for a real page?",
            p: ["Run on the Passive Array home page, https://passivearray.com/, on December 23, 2026, the Web Page Word Counter reported 2,560 words in main content and 2,847 words on the whole page, so 287 words sat in the navigation, header and footer. The same run gave 17,038 characters, 73 sentences and a reading time of 11 minutes, because 2,560 divided by 230 is 11.1. The verdict was OK, and the top terms were youtube (59 times), channel (34), free (29), tools (19) and seo (17).", "The Passive Array home page is a directory of tool cards, and many card labels have no full stop, so its sentence count is low for its number of words. A home page or category page counts differently from an article, so compare an article with other articles."],
          },
          {
            h: "Does word count affect Google rankings?",
            p: ["Word count is not a Google ranking factor. Google Search Central's guidance on creating helpful content asks site owners whether they are writing to a particular word count because they have heard Google has a preferred word count, and answers that Google does not have one. The same guidance lists that habit among the signs of content made for search engines rather than for people.", "A word count is still useful as a comparison. If the pages ranking for a search all cover a topic in far more words than yours, the gap usually means missing subtopics, not missing words. Count the pages that rank, look at what they answer that your page does not, and add those answers rather than padding."],
          },
          {
            h: "What are the limits of the Web Page Word Counter?",
            p: ["The Web Page Word Counter counts the text in the HTML that Passive Array's server receives, so its totals can differ from what a visitor or Google sees. Limits:"],
            list: ["Text loaded by JavaScript is not counted. The server does not run scripts, while Google's JavaScript SEO basics say a headless Chromium renders the page and executes the JavaScript once Google's resources allow. A single-page app can therefore show a very low count. To test whether a phrase is in the raw HTML, use the Raw HTML Content Checker on Passive Array.", "Hidden text is counted. Text hidden with CSS or the hidden attribute, such as closed tabs, accordions, mobile menus and pop-ups, is in the HTML, so it is included.", "Image alt text, the title tag and the meta description are not counted, because they are not text inside the body.", "When a page has no main element, only the first article element is read, so a blog listing page with many article elements may report only its first post, unless that post has 80 characters or fewer.", "Words in neighbouring elements can merge. When the HTML has no space or line break between two tags, as in minified HTML, the last word of one element and the first word of the next count as one word, so the count can be slightly low.", "Some servers block automated requests or show a consent page instead of the content, and HTML over 1.5 MB is read only up to 1.5 MB.", "One page per run, and the stop word list is English only. To count words in text you paste, use the Word Counter on Passive Array, and to put your page beside a competitor's, use the SEO Page Comparison Tool."],
          },
        ],
        faq: [
          ["How many words should a web page have?", "There is no fixed number. Google Search Central's helpful content guidance says Google has no preferred word count. The Web Page Word Counter marks pages under 300 words of main content as Thin, which is Passive Array's working threshold. Beyond that, the right length is whatever fully answers the search, which you can judge by counting the pages that already rank for it."],
          ["Why is the word count lower than I expected?", "The Web Page Word Counter counts only the HTML the server receives, so text loaded by JavaScript after the page opens is missing, and single-page apps often show very low counts. Words in main content also leaves out navigation, header, footer, aside and form elements, and on a page with no main element it reads only the first article element."],
          ["Why is the word count higher than the article itself?", "Words on whole page includes menus, footers, sidebars and cookie banners. Words in main content can also include comments, related posts or author boxes placed inside the main element, and text hidden with CSS, such as closed tabs or accordions, is counted because it is in the HTML."],
          ["How does the Web Page Word Counter calculate reading time?", "Reading time is the main content word count divided by 230 words a minute, rounded to the nearest minute, with a minimum of 1 minute. A page with 2,560 words of main content shows 11 minutes. Real reading speed varies with the reader and the text, so treat the figure as an estimate."],
          ["Does the Web Page Word Counter count text in images or PDFs?", "No. The Web Page Word Counter counts text in the body of an HTML page only. Text inside images and videos is not counted, and neither is image alt text. A URL that returns a PDF or another file that is not HTML gives an error saying the address is not an HTML page."],
        ],
      },
    },
    {
      slug: "text-to-html-ratio-checker", name: "Text to HTML Ratio Checker", kind: "F", button: "Check ratio",
      lead: "Measure what share of a page's HTML is visible text, and how much is inline scripts, inline styles, comments, tags and attributes.",
      fields: [{ id: "url", label: "Page URL", type: "url", placeholder: "https://example.com/page/" }],
      test: { url: TEST_URL },
      run: function (v, ctx) {
        return PA.getPage(ctx, v.url).then(function (pg) {
          var html = pg.body, text = P.text(pg.doc), ratio = html.length ? (text.length / html.length) * 100 : 0;
          var sum = function (sel) { return P.all(pg.doc, sel).reduce(function (a, n) { return a + (n.textContent || "").length; }, 0); };
          var inlineJs = sum("script:not([src])"), inlineCss = sum("style"), comments = (html.match(/<!--[\s\S]*?-->/g) || []).join("").length;
          return [
            { stats: [["Text to HTML ratio", ratio.toFixed(1) + "%"], ["HTML size", PA.bytes(pg.bytes)], ["Visible text", PA.bytes(text.length)], ["Inline scripts", PA.bytes(inlineJs)], ["Inline styles", PA.bytes(inlineCss)]] },
            { verdict: ratio < 10 ? ["warn", "Low", "Under 10% of the HTML is visible text. That usually means heavy inline code or very little content."] : ratio > 70 ? ["warn", "Unusual", "Over 70% text. The page may be missing normal structure or styling."] : ["ok", "Normal", "Between 10% and 70% is typical for a content page."] },
            { title: "What the HTML is made of", bars: [["Visible text", text.length, PA.bytes(text.length)], ["Inline JavaScript", inlineJs, PA.bytes(inlineJs)], ["Inline CSS", inlineCss, PA.bytes(inlineCss)], ["HTML comments", comments, PA.bytes(comments)], ["Tags and attributes", Math.max(0, html.length - text.length - inlineJs - inlineCss - comments), PA.bytes(Math.max(0, html.length - text.length - inlineJs - inlineCss - comments))]] },
            pg.truncated ? { note: "This page is larger than 1.5 MB of HTML, so only the first 1.5 MB was measured." } : null,
          ];
        });
      },
      guideUpdated: "December 2026 against statements on text to code ratio by Google's John Mueller and Gary Illyes (February 2022) and John Mueller (August 2023)",
      guide: {
        about: [
          "The Text to HTML Ratio Checker is a free Passive Array tool that fetches a live web page and measures what percentage of its HTML is visible text, with no sign-up. The text to HTML ratio is the number of characters of visible text divided by the number of characters in the whole HTML document, multiplied by 100. The tool also splits the HTML into five parts, visible text, inline JavaScript, inline CSS, HTML comments, and tags and attributes, so you can see where the weight of a page sits. It suits developers and SEOs looking for bloated HTML.",
          "Passive Array's server fetches the page's HTML once, without running JavaScript. Visible text is the text of the body with script, style, noscript, template, svg and iframe elements removed and runs of spaces collapsed, so menus, footers and text hidden with CSS count as visible text. Inline JavaScript is the content of every script element without a src attribute, which includes JSON-LD structured data. Inline CSS is the content of every style element. HTML comments are the comment blocks in the source. Tags and attributes is what is left: the markup itself, whitespace, the title and meta tags in the head, and the content of noscript, svg and iframe elements.",
          "The results show five figures (Text to HTML ratio, HTML size, Visible text, Inline scripts and Inline styles), a verdict, and a bar chart titled What the HTML is made of. HTML size is the number of bytes of HTML received after any compression is removed. Images, external CSS files and external JavaScript files are not part of it.",
        ],
        how: [
          "Enter the full page address in Page URL, for example https://example.com/page/.",
          "Select Check ratio. Passive Array's server fetches the page live, and nothing is stored.",
          "Read the Text to HTML ratio and the verdict: Low under 10 percent, Normal from 10 to 70 percent, and Unusual over 70 percent.",
          "Find the largest part in the What the HTML is made of chart: inline JavaScript, inline CSS, HTML comments, or tags and attributes.",
          "If the page is Low, look for code you can move into external files or remove, then run the check again.",
        ],
        sections: [
          {
            h: "What do the Text to HTML Ratio Checker's results mean?",
            p: ["The Text to HTML Ratio Checker gives one of three verdicts, based on Passive Array's own thresholds rather than any search engine rule. Low means under 10 percent of the HTML is visible text, which usually comes from heavy inline code or very little content. Normal means 10 to 70 percent, which the tool treats as typical for a content page. Unusual means over 70 percent, which can mean the page is missing normal structure or styling.", "The ratio and the chart are counted in characters, while HTML size is in bytes, so on a page with many non-Latin characters the parts in the chart do not add up exactly to the HTML size. When a page's HTML is over 1.5 MB, only the first 1.5 MB is measured, and a note under the results says so."],
          },
          {
            h: "What does the Text to HTML Ratio Checker report for a real page?",
            p: ["Run on the Passive Array home page, https://passivearray.com/, on December 23, 2026, the Text to HTML Ratio Checker reported a ratio of 18.2 percent and the verdict Normal. The HTML size was 103.8 KB. Of that, visible text was 18.9 KB, inline JavaScript 47.6 KB, inline CSS 0 B, HTML comments 190 B, and tags and attributes 37.1 KB.", "Inline JavaScript was the largest part, larger than the visible text itself. On a page like that, the next step is to look at what the inline scripts are: JSON-LD structured data, which search engines read and which has a purpose, or code that could move into an external file the browser caches. The ratio alone cannot tell the two apart."],
          },
          {
            h: "Does text to HTML ratio affect SEO?",
            p: ["Text to HTML ratio is not a Google ranking factor. Google's John Mueller wrote on Reddit in February 2022 that the code to text ratio is not, and never has been, a factor in SEO, and Google's Gary Illyes replied in the same thread that it does not matter. In August 2023 Mueller told Reddit users to ignore any report that gives a text to HTML ratio, because it makes no sense for SEO. Search Engine Roundtable reported both statements.", "The ratio is still a quick diagnostic. A low ratio can point to bloated HTML, such as large inline scripts, page builder wrappers or leftover tracking code, which adds bytes to every page view. Check page weight and speed directly with the Page Size Checker and the PageSpeed Checker on Passive Array, rather than through the ratio."],
          },
          {
            h: "How do I improve a low text to HTML ratio?",
            p: ["A low text to HTML ratio rises when the HTML gets smaller or the content gets longer, but change a page for its readers and its speed, not to reach a percentage. Practical steps:"],
            list: ["Move large inline scripts and styles into external files, which browsers can cache between pages.", "Remove old tracking tags, unused page builder wrappers and commented-out code.", "Minify the HTML. The HTML Minifier on Passive Array removes comments and extra whitespace and shows the bytes saved.", "Keep JSON-LD structured data that your rich results depend on. It counts as inline JavaScript in this tool, but it is not wasted weight.", "Put the main content in the HTML itself instead of loading it with JavaScript after the page opens.", "Add text only where the page leaves a reader's question unanswered."],
          },
          {
            h: "What are the limits of the Text to HTML Ratio Checker?",
            p: ["The Text to HTML Ratio Checker measures one HTML document as Passive Array's server receives it. Limits:"],
            list: ["JavaScript is not run, so text added after the page loads is not counted as visible text, and a single-page app can show a very low ratio.", "Visible text means text in the HTML body, not text shown on screen. Hidden menus, tabs and pop-ups count as text, and image alt text does not.", "External files are not measured. A page with small HTML can still load megabytes of scripts, styles and images; use the PageSpeed Checker to see the full weight and loading speed.", "JSON-LD and other script blocks that are not JavaScript count as inline JavaScript.", "HTML over 1.5 MB is measured only up to 1.5 MB, and some servers block automated requests.", "No standard defines a good ratio. The 10 and 70 percent lines are Passive Array's working thresholds, and other tools count text and code differently, so ratios from different tools are not comparable."],
          },
        ],
        faq: [
          ["What is a good text to HTML ratio?", "No standard defines a good text to HTML ratio. The Text to HTML Ratio Checker calls 10 to 70 percent Normal, which is Passive Array's working range, and Google says the ratio is not a ranking factor. Use a low ratio as a prompt to look for code you can remove, not as a target."],
          ["Does Google use text to HTML ratio?", "No. Google's John Mueller wrote on Reddit in February 2022 that the code to text ratio is not, and never has been, a factor in SEO, and Gary Illyes said it does not matter. In August 2023 Mueller said to ignore any report that gives a text to HTML ratio."],
          ["How is the text to HTML ratio calculated?", "The Text to HTML Ratio Checker divides the number of characters of visible text in the body by the number of characters in the whole HTML document and multiplies by 100. Scripts, styles, noscript, template, svg and iframe elements are not counted as text. The Passive Array home page had 19,372 characters of visible text on December 23, 2026, a ratio of 18.2 percent."],
          ["Why is my text to HTML ratio low?", "A low ratio usually comes from large inline scripts or styles, deeply nested page builder markup, leftover tracking code, or content loaded by JavaScript that is not in the HTML. The What the HTML is made of chart in the Text to HTML Ratio Checker shows which part is largest."],
          ["Is text to HTML ratio the same as code to text ratio?", "Yes, in practice. Text to HTML ratio and code to text ratio name the same comparison: how much of a page's source is text and how much is code. Tools differ in what they count as text and as code, so the same page can give different ratios in different tools."],
        ],
      },
    },
    {
      slug: "keyword-placement-checker", name: "Keyword Placement Checker", kind: "F", button: "Check placement",
      lead: "Check whether a target keyword appears in the places that matter on a page: title, H1, URL, description, first paragraph, subheadings and image alt text.",
      fields: [{ id: "url", label: "Page URL", type: "url", placeholder: "https://example.com/page/" }, { id: "kw", label: "Target keyword", type: "text", placeholder: "e.g. youtube tools" }],
      test: { url: TEST_URL, kw: "creator tools" },
      run: function (v, ctx) {
        var kw = v.kw.trim().toLowerCase().replace(/\s+/g, " ");
        if (!kw) throw new Error("Enter the keyword you want this page to rank for.");
        return PA.getPage(ctx, v.url).then(function (pg) {
          var f = pageFacts(pg), parts = PA.words(kw).filter(function (w) { return !PA.STOP[w]; });
          var norm = function (s) { return " " + PA.words(String(s || "").toLowerCase()).join(" ") + " "; };
          var has = function (s) { var t = norm(s); if (t.indexOf(" " + PA.words(kw).join(" ") + " ") > -1) return 2; return parts.length && parts.every(function (w) { return t.indexOf(" " + w) > -1; }) ? 1 : 0; };
          var row = function (label, value, weight) { var h = has(value); return [h === 2 ? "pass" : h === 1 ? "warn" : weight === "must" ? "fail" : "warn", label + ": " + (h === 2 ? "exact phrase found." : h === 1 ? "all the words are there, but not as the exact phrase." : "not found.")]; };
          var first = f.text.slice(0, 700), slugText = decodeURIComponent(new URL(pg.url).pathname).replace(/[-_\/]+/g, " ");
          var body = norm(f.text), phrase = " " + PA.words(kw).join(" ") + " ", count = body.split(phrase).length - 1, total = PA.words(f.text).length;
          var checks = [
            row("Title tag", f.title, "must"), row("H1 heading", f.h1.join(" "), "must"), row("URL", slugText, "nice"), row("Meta description", f.description, "nice"), row("First 100 words", first, "must"),
            row("Subheadings (H2 and H3)", f.headings.filter(function (h) { return h.level === 2 || h.level === 3; }).map(function (h) { return h.text; }).join(" . "), "nice"),
            row("Image alt text", f.images.map(function (i) { return i.alt || ""; }).join(" . "), "nice"),
          ];
          var score = checks.reduce(function (a, c) { return a + (c[0] === "pass" ? 1 : c[0] === "warn" && /all the words/.test(c[1]) ? 0.5 : 0); }, 0);
          var density = total ? (count * PA.words(kw).length / total) * 100 : 0;
          return [
            { stats: [["Placements", score + " of " + checks.length], ["Exact phrase in body", count + " times"], ["Density", density.toFixed(2) + "%"], ["Words on page", fmt(total)]] },
            { title: "Where \"" + kw + "\" appears", checks: checks },
            density > 3 ? { verdict: ["warn", "High density", "The phrase makes up over 3% of the text. Vary the wording so it reads naturally."] } : null,
          ];
        });
      },
      guideUpdated: "December 2026 against Google's SEO Starter Guide",
      guide: {
        about: [
          "The Keyword Placement Checker is a free Passive Array tool that fetches one live web page and checks whether a target keyword appears in seven places: the title tag, the H1 heading, the URL, the meta description, the first 100 words, the H2 and H3 subheadings, and image alt text. For each place it reports an exact phrase match, a partial match where all the words appear but not together, or no match. The tool also counts how often the exact phrase appears in the main content and works out its density. It suits writers, editors and SEOs checking a page against the search it targets, and it needs no account.",
          "Google's SEO Starter Guide says the words inside the title element are one of the sources Google uses for a result's title link, and that keywords in a URL path alone have hardly any effect on ranking. The Keyword Placement Checker is built around a simple balance: name the topic clearly in the obvious places, then write naturally.",
          "The results show four counts (Placements, Exact phrase in body, Density and Words on page), a list headed Where followed by your keyword appears, with one check per place, and a High density warning when the phrase makes up more than 3% of the main content. Passive Array's server fetches the page when you run the check and stores nothing.",
        ],
        how: [
          "Enter the page address in Page URL, for example https://example.com/standing-desk-small-spaces/.",
          "Enter the search phrase the page should rank for in Target keyword, for example standing desk. Capital letters and extra spaces are ignored.",
          "Select Check placement.",
          "Read Placements, then each check: pass for the exact phrase, warning for a partial match or a missing optional place, and fail when a required place has no match.",
          "Check Density, and if the High density warning appears, replace some repeats in the body copy with natural variations.",
        ],
        sections: [
          {
            h: "How does the Keyword Placement Checker score each place?",
            p: ["The Keyword Placement Checker treats three places as required, the title tag, the H1 heading and the first 100 words, and four as optional: the URL, the meta description, the H2 and H3 subheadings, and image alt text. Each place scores 1 for the exact phrase, 0.5 for a partial match and 0 for no match, and Placements adds up the seven scores, so 7 of 7 is the maximum. Density is the number of exact-phrase uses multiplied by the number of words in the keyword, divided by the number of words in the main content, as a percentage.", "Matching ignores capital letters and punctuation. A partial match needs every word of the keyword except common stop words such as for, the and of, and each word only has to match the start of a word in the text, so desk also matches desks and desktop. The URL check reads the address path with hyphens, underscores and slashes turned into spaces. The result for each place:"],
            list: ["Exact phrase found: pass, in any place.", "All the words are there, but not as the exact phrase: warning, in any place.", "Not found in a required place (title tag, H1 heading or first 100 words): fail.", "Not found in an optional place (URL, meta description, subheadings or image alt text): warning."],
          },
          {
            h: "What does the Keyword Placement Checker report for a sample page?",
            p: ["On a sample page at https://example.com/standing-desk-small-spaces/ with the target keyword standing desk, the Keyword Placement Checker reports Placements 4.5 of 7, Exact phrase in body 4 times, Density 7.21% and Words on page 111. The density of 7.21% comes from 4 uses of a two-word phrase in 111 words of main content, so the High density warning appears. Headings count as main content, so on a short page the H1 and one subheading alone can push density past 3%.", "Changing the title tag to Best Standing Desk for Small Spaces | Northfield, and adding the phrase to a meta description and to the image alt text, raises Placements to 7 of 7. Density stays at 7.21%, because none of those three places is part of the main content, so the remaining fix is to vary the wording in the body copy. The seven checks before those changes:"],
            list: ["Title tag: warning, all the words are there, but not as the exact phrase, because the title Best Standing Desks for Small Spaces | Northfield uses the plural desks.", "H1 heading: pass, from The best standing desk for small spaces.", "URL: pass, from the path standing-desk-small-spaces.", "Meta description: warning, not found, because the page has no meta description.", "First 100 words: pass.", "Subheadings (H2 and H3): pass, from How wide should a standing desk be for a small room?", "Image alt text: warning, not found, because the only image is described as a compact white desk."],
          },
          {
            h: "What does Google say about keywords on a page?",
            p: ["Google's SEO Starter Guide advises thinking about the words a user might search for to find a piece of content, and notes that people who know a topic well may use different words, giving the example of charcuterie and cheese board. The guide says Google's language matching systems are sophisticated and can understand how a page relates to many queries, so varying the words while writing naturally gives a page more chances to show up in Search.", "On repetition, the same guide says that excessively repeating the same words over and over, even in variations, is tiring for users, and that keyword stuffing is against Google's spam policies."],
          },
          {
            h: "What are the limits of the Keyword Placement Checker?",
            p: ["The Keyword Placement Checker checks where one phrase appears. It does not measure relevance, quality or ranking chances. Other limits:"],
            list: ["First 100 words is the first 700 characters of the main content, which usually starts with the H1, so a keyword in the H1 often passes this check on its own.", "Main content is the text of the page's main or article element without navigation, header, footer, aside and forms, or the whole body when there is no such element. An H1 placed inside a header element is therefore left out of the main content, and when the main content is 80 characters or shorter the text of the whole page is used. Exact phrase in body, Density and Words on page all use that text, headings included.", "Synonyms and close variants do not count as the exact phrase: standing desks and stand-up desk are not standing desk. A hyphenated form such as standing-desk in the body text is read as a single word.", "Partial matches use word starts, so desk also matches desktop.", "Text added by JavaScript after the page loads is not read.", "One keyword and one page per run. For a wider audit of the same page, use the On-Page SEO Checker on Passive Array. Each request waits up to 9 seconds, follows up to 8 redirects and reads the first 1,500 KB of HTML."],
          },
        ],
        faq: [
          ["Where should a keyword appear on a page?", "The title tag, the H1 heading and the opening of the main content are the three places the Keyword Placement Checker treats as required. The URL, the meta description, a subheading and a relevant image alt text are optional extras. Google's SEO Starter Guide says the title element is one source of a result's title link, and that keywords in a URL path alone have hardly any effect on ranking."],
          ["Do I need the exact phrase everywhere?", "No. Google's SEO Starter Guide says Google's language matching systems can understand how a page relates to many queries, and that varying the words gives a page more chances to show up in Search. The Keyword Placement Checker reports a partial match as a warning, not a fail, and scores it as half a placement."],
          ["What keyword density should I aim for?", "Google's guidance sets no target density. The Keyword Placement Checker warns above 3%, a Passive Array rule of thumb for copy that probably reads as repetitive. Google's SEO Starter Guide says excessive repetition is tiring for users and that keyword stuffing is against Google's spam policies."],
          ["Why does the Keyword Placement Checker show only a partial match for my title?", "A partial match means every main word of the keyword appears, but not side by side in the same order. Plurals are a common cause: a title with standing desks is a partial match for standing desk, because the exact phrase check compares whole words."],
          ["Does the Keyword Placement Checker check the meta keywords tag?", "No. Google's SEO Starter Guide says Google Search does not use the keywords meta tag, so the Keyword Placement Checker leaves it out and checks the meta description instead."],
        ],
      },
    },
    {
      slug: "on-page-seo-checker", name: "On-Page SEO Checker", kind: "F", button: "Audit page",
      lead: "Free on-page SEO audit of any URL: up to 20 checks on indexing, title, headings, content, images, links, mobile and schema, scored out of 100 with fixes.",
      fields: [{ id: "url", label: "Page URL", type: "url", placeholder: "https://example.com/page/" }],
      test: { url: TEST_URL },
      run: function (v, ctx) {
        return PA.getPage(ctx, v.url).then(function (pg) {
          var f = pageFacts(pg), groups = {}, pts = 0, max = 0;
          var add = function (g, weight, status, text, fix) { (groups[g] = groups[g] || []).push([status, text, status === "pass" ? "" : fix || ""]); if (status !== "info") { max += weight; pts += status === "pass" ? weight : status === "warn" ? weight / 2 : 0; } };
          var tl = f.title.length, dl = f.description.length, px = Math.round(PA.pixelWidth(f.title, 20));
          add("Indexing", 3, pg.status === 200 ? "pass" : "fail", "Status code " + pg.status + ".", "Pages need to answer 200 OK to be indexed.");
          add("Indexing", 3, f.robots.noindex ? "fail" : "pass", f.robots.noindex ? "The page is set to noindex." : "No noindex directive.", "Remove noindex if this page should appear in search.");
          add("Indexing", 2, !f.canonicals.length ? "warn" : PA.uniq(f.canonicals).length > 1 ? "fail" : sameUrl(f.canonicals[0], pg.url) ? "pass" : "warn", !f.canonicals.length ? "No canonical tag." : sameUrl(f.canonicals[0], pg.url) ? "Self-referencing canonical." : "Canonical points to " + f.canonicals[0], "Add one canonical tag that points to this page's own clean URL.");
          add("Indexing", 1, pg.chain.length > 1 ? "warn" : "pass", pg.chain.length > 1 ? "The URL redirects " + (pg.chain.length - 1) + " time(s) before loading." : "No redirects.", "Link directly to the final address.");
          add("Indexing", 1, /^https:/.test(pg.url) ? "pass" : "fail", /^https:/.test(pg.url) ? "Served over HTTPS." : "Not served over HTTPS.", "Install a certificate and redirect http to https.");
          add("Title and description", 3, !tl ? "fail" : tl < 30 || px > 600 ? "warn" : "pass", tl ? "Title (" + tl + " characters, " + px + " px): " + short(f.title, 100) : "No title tag.", !tl ? "Add a unique title with the main topic first." : tl < 30 ? "Use more of the space: aim for 30 to 60 characters." : "Shorten it to under 600 px so it is not cut off.");
          add("Title and description", 2, !dl ? "warn" : dl < 70 || dl > 160 ? "warn" : "pass", dl ? "Meta description (" + dl + " characters)." : "No meta description.", !dl ? "Write a 120 to 160 character summary that earns the click." : "Aim for 70 to 160 characters.");
          add("Headings", 3, f.h1.length === 1 ? "pass" : f.h1.length ? "warn" : "fail", f.h1.length === 1 ? "One H1: " + short(f.h1[0], 100) : f.h1.length ? f.h1.length + " H1 headings." : "No H1 heading.", f.h1.length ? "Keep a single H1 and make the others H2." : "Add an H1 that states the page topic.");
          add("Headings", 1, f.headings.filter(function (h) { return h.level === 2; }).length ? "pass" : "warn", f.headings.filter(function (h) { return h.level === 2; }).length + " H2 subheadings.", "Break the content into sections with H2 headings.");
          add("Content", 2, f.words >= 300 ? "pass" : "warn", fmt(f.words) + " words of main content.", "Thin pages rarely rank for informational searches. Add depth, or check that the content is not loaded only by JavaScript.");
          add("Content", 1, f.lang ? "pass" : "warn", f.lang ? "Language declared: " + f.lang + "." : "No lang attribute on the html tag.", "Add lang to the <html> tag, for example lang=\"en\".");
          var noAlt = f.images.filter(function (i) { return i.alt === null; }).length;
          add("Images", 2, !f.images.length ? "info" : noAlt ? "warn" : "pass", f.images.length ? (f.images.length - noAlt) + " of " + f.images.length + " images have an alt attribute." : "No images in the HTML.", "Add alt text to " + noAlt + " image(s).");
          var noSize = f.images.filter(function (i) { return !i.width || !i.height; }).length;
          if (f.images.length) add("Images", 1, noSize ? "warn" : "pass", noSize ? noSize + " image(s) have no width and height attributes." : "All images declare width and height.", "Set width and height so the layout does not shift while images load.");
          var internal = f.links.filter(function (l) { return l.internal; }).length;
          add("Links", 2, internal >= 3 ? "pass" : "warn", internal + " internal and " + (f.links.length - internal) + " external links.", "Link to related pages on your site so visitors and crawlers can move on.");
          var emptyA = f.links.filter(function (l) { return !l.text.trim(); }).length;
          add("Links", 1, emptyA ? "warn" : "pass", emptyA ? emptyA + " link(s) have no anchor text." : "Every link has anchor text.", "Give each link descriptive text or an image alt.");
          add("Mobile", 2, f.viewport && /width\s*=\s*device-width/.test(f.viewport) ? "pass" : "fail", f.viewport ? "Viewport: " + f.viewport : "No viewport meta tag.", "Add <meta name=\"viewport\" content=\"width=device-width, initial-scale=1\">.");
          add("Social and schema", 1, f.og.title && f.og.image ? "pass" : "warn", f.og.title && f.og.image ? "Open Graph title and image are set." : "Open Graph tags are incomplete.", "Add og:title, og:description and og:image so shared links show a proper preview.");
          var types = PA.uniq([].concat.apply([], f.schema.items.map(P.types)));
          add("Social and schema", 2, f.schema.errors.length ? "fail" : types.length ? "pass" : "warn", f.schema.errors.length ? f.schema.errors.length + " JSON-LD block(s) do not parse." : types.length ? "Structured data: " + types.slice(0, 8).join(", ") + "." : "No structured data.", f.schema.errors.length ? "Fix the JSON syntax; broken blocks are ignored entirely." : "Add schema markup that matches the page type.");
          add("Speed", 1, pg.ms < 800 ? "pass" : pg.ms < 2000 ? "warn" : "fail", "Server answered in " + fmt(pg.ms) + " ms.", "Slow responses delay everything else. Look at hosting, caching and redirects.");
          add("Speed", 1, pg.bytes < 300000 ? "pass" : "warn", "HTML document is " + PA.bytes(pg.bytes) + ".", "Large HTML is usually inline code. Move scripts and styles to external files.");
          var score = Math.round((pts / max) * 100), out = [];
          var flat = [].concat.apply([], Object.keys(groups).map(function (g) { return groups[g]; }));
          out.push({ stats: [["Score", score + " / 100"], ["Passed", flat.filter(function (c) { return c[0] === "pass"; }).length], ["Warnings", flat.filter(function (c) { return c[0] === "warn"; }).length], ["Errors", flat.filter(function (c) { return c[0] === "fail"; }).length]] });
          out.push({ verdict: score >= 85 ? ["ok", "Strong", "The basics are in place. Work through any warnings below."] : score >= 60 ? ["warn", "Needs work", "Fix the errors first, then the warnings."] : ["bad", "Weak", "Several fundamentals are missing. Start with the errors."] });
          Object.keys(groups).forEach(function (g) { out.push({ title: g, checks: groups[g] }); });
          out.push({ note: "The score weights indexing and title problems most heavily. It reads the HTML the server sends and does not run JavaScript." });
          return out;
        });
      },
      guideUpdated: "December 2026 against Google Search Central documentation on title links, snippets, image SEO, crawlable links, noindex and canonicalization, and the Google SEO Starter Guide",
      guide: {
        about: [
          "The Passive Array On-Page SEO Checker is a free on-page SEO audit, with no sign-up, that downloads one page and runs up to 20 checks on the parts of it you control directly. The checks are grouped as Indexing, Title and description, Headings, Content, Images, Links, Mobile, Social and schema, and Speed. Each check is marked as passed, a warning or an error, and every warning or error comes with the change to make.",
          "The on-page SEO score out of 100 is the share of available points the page earns. Each check is worth 1, 2 or 3 points: a pass earns all of them, a warning earns half and an error earns none. The four 3-point checks are the ones that can keep a page out of search or leave its topic unclear: the status code, a noindex directive, the title tag and the H1 heading. A page with images can earn up to 35 points. A page with no img elements is scored out of 32, because the image checks do not apply.",
          "A score of 85 or more is labelled Strong, 60 to 84 Needs work, and below 60 Weak. For example, a page that passes every check except a missing meta description and only two internal links loses one point on each of those warnings, so it earns 33 of 35 points: a score of 94, Strong. The same page with a noindex directive as well earns 30 of 35, a score of 86. That is still Strong on points, yet the page is kept out of Google, so read the errors before the score.",
          "The audit reads the HTML the server returns and does not run JavaScript. If your site builds its content in the browser, a low word count or missing headings here may mean that content is absent from the initial HTML, which is worth knowing in itself.",
        ],
        how: [
          "Enter the full address of one page in the Page URL field, ideally the exact version you link to and want indexed.",
          "Press Audit page.",
          "Read the Score and the verdict (Strong, Needs work or Weak), then the counts of passed checks, warnings and errors.",
          "Go through the groups, fixing errors before warnings. Each failed line ends with the change to make.",
          "Publish your changes and audit the page again to confirm the score moved.",
        ],
        sections: [
          {
            h: "What does each group in the on-page SEO audit check?",
            p: ["The on-page SEO audit checks nine groups, and the Indexing group carries the most weight: 10 of the 35 points available. The points for each check are shown in brackets."],
            list: [
              "Indexing (10 points): the status code (3), a noindex in the meta robots tag or the X-Robots-Tag header (3), the canonical tag (2), any redirects before the page loads (1), and whether the page is served over https (1).",
              "Title and description (5 points): whether a title exists, with its length in characters and its width in pixels (3), and the length of the meta description (2).",
              "Headings (4 points): exactly one H1 (3), and at least one H2 to divide the content into sections (1).",
              "Content (3 points): the word count of the main content, measured with navigation, header, footer, sidebars and forms stripped out (2), and a lang attribute on the html element (1).",
              "Images (3 points): whether every img element has an alt attribute (2), and whether each one declares width and height (1).",
              "Links (3 points): at least three internal links (2), and no links with empty anchor text (1).",
              "Mobile (2 points): a viewport meta tag that includes width=device-width.",
              "Social and schema (3 points): Open Graph title and image tags (1), and JSON-LD structured data that parses, with the types it declares (2).",
              "Speed (2 points): how quickly the server answered (1) and how large the HTML document is (1).",
            ],
          },
          {
            h: "Which on-page SEO thresholds come from Google and which are rules of thumb?",
            p: ["Google publishes no length limit for titles or meta descriptions and no word count target, so several lines in this audit are the tool's own. Knowing which is which stops you rewriting good copy to hit an arbitrary number."],
            list: [
              "Title length: the audit warns under 30 characters or over 600 pixels. Google's title link documentation says there is no limit on how long a title element can be, but the title shown in results is truncated as needed, typically to fit the device width. It also asks for distinct text in the title of each page and lists H1 headings among the sources it may draw on.",
              "Meta description length: the audit suggests 70 to 160 characters. Google's snippet documentation says there is no length limit, that the snippet is cut to fit the device, and that Google only sometimes uses the meta description, when it describes the page more accurately than the page text.",
              "Word count: 300 words is this tool's line for a warning, not a Google figure. Google's SEO Starter Guide says the length of the content alone does not matter for ranking and that there is no magical word count target. A short page that fully answers its query can be fine.",
              "One H1: a convention this audit applies for a clear page outline. Google's SEO Starter Guide says there is no ideal number of headings and that heading order does not matter to Google Search, so several H1 headings earn a warning, not an error.",
              "Canonical tag: Google's canonicalization documentation calls rel=canonical a strong signal, not a command, and says Google picks the best version itself when no canonical is given. That is why a missing canonical is a warning, not an error.",
              "Alt text: Google's image documentation says it uses alt text along with computer vision and the page content to understand images, and warns against filling alt attributes with keywords. Describe what the image shows.",
              "Internal links and anchor text: three internal links is this tool's line. Google's link documentation says every page you care about should have a link from at least one other page on your site, and that for an image used as a link it takes the image's alt attribute as the anchor text.",
              "Server time and HTML size: 800 ms and about 300 KB are this tool's own lines, measured from our server. For real loading data, run a PageSpeed or Core Web Vitals check.",
            ],
          },
          {
            h: "When should you use another tool instead of the on-page SEO checker?",
            p: [
              "Use a narrower tool when one group fails, or when your question is about keywords or competitors. The On-Page SEO Checker covers about 20 page basics in one pass but checks each lightly, and it does not look at keywords at all.",
              "When the Indexing group shows a problem, the Indexability Checker goes deeper on that one question and also reads robots.txt for the crawler you choose. That matters because Google's noindex documentation says the page must not be blocked by robots.txt for a noindex to work, and the on-page audit does not read robots.txt.",
              "To see whether a target keyword sits in the title, the H1, the URL and the first 100 words, use the Keyword Placement Checker. When the audit passes but the page still ranks below a competitor, the SEO Page Comparison Tool puts your page beside theirs and lists the terms they use that you do not, along with their section headings. The audit tells you whether the basics are in place; the comparison helps you find what the content is missing.",
            ],
          },
        ],
        faq: [
          ["What is on-page SEO?", "On-page SEO is everything on the page itself that helps it rank: the title, headings, content, internal links, images and the technical tags that control indexing. Off-page SEO covers signals from elsewhere, such as links from other sites. On-page SEO is the part you fully control."],
          ["What is a good on-page SEO score?", "In this checker, 85 or more is Strong, 60 to 84 Needs work and below 60 Weak. A score of 100 means the page has no basic on-page faults, not that it will rank. Rankings also depend on how well the content answers the search, the site's authority and the competition."],
          ["Does the On-Page SEO Checker audit the whole site?", "No, it checks one page per run. Audit your most important templates, for example the homepage, a category page and an article, since faults usually repeat across every page built from the same template."],
          ["Why does the audit find almost no content on my page?", "The audit reads the HTML your server sends and does not run JavaScript. If a JavaScript framework builds the page in the browser, the downloaded HTML may hold little more than an empty container. The Text-Only Page Viewer shows that initial HTML as plain text, and the Raw HTML Content Checker tests whether your key phrases are in it."],
          ["Why is my canonical marked as a warning?", "Either the page has no canonical tag, or the tag points to a different address. With no tag, Google chooses the canonical itself. A canonical pointing elsewhere is right on a duplicate page, but on a page you want to rank it asks search engines to index the other address instead."],
        ],
      },
    },
    {
      slug: "seo-page-comparison", name: "SEO Page Comparison Tool", kind: "F", button: "Compare pages",
      lead: "Put your page beside a competitor's: compare titles, word counts, headings, links, images and schema, and see the terms they use that you don't.",
      fields: [{ id: "a", label: "Your page", type: "url", half: true, placeholder: "https://yoursite.com/page/" }, { id: "b", label: "Competitor page", type: "url", half: true, placeholder: "https://competitor.com/page/" }],
      test: { a: TEST_URL, b: "https://example.com/" },
      run: function (v, ctx) {
        return Promise.all([PA.getPage(ctx, v.a), PA.getPage(ctx, v.b)]).then(function (pgs) {
          var A = pageFacts(pgs[0]), B = pageFacts(pgs[1]);
          var n = function (f, lvl) { return f.headings.filter(function (h) { return h.level === lvl; }).length; };
          var types = function (f) { return PA.uniq([].concat.apply([], f.schema.items.map(P.types))).join(", ") || "None"; };
          var int = function (f) { return f.links.filter(function (l) { return l.internal; }).length; };
          var rows = [
            ["Title", A.title || "Missing", B.title || "Missing"], ["Title length", A.title.length, B.title.length], ["Meta description length", A.description.length, B.description.length],
            ["H1", A.h1.join(" | ") || "Missing", B.h1.join(" | ") || "Missing"], ["H2 headings", n(A, 2), n(B, 2)], ["H3 headings", n(A, 3), n(B, 3)],
            ["Words (main content)", fmt(A.words), fmt(B.words)], ["Images", A.images.length, B.images.length], ["Images without alt", A.images.filter(function (i) { return i.alt === null; }).length, B.images.filter(function (i) { return i.alt === null; }).length],
            ["Internal links", int(A), int(B)], ["External links", A.links.length - int(A), B.links.length - int(B)], ["Schema types", types(A), types(B)],
            ["Response time", fmt(pgs[0].ms) + " ms", fmt(pgs[1].ms) + " ms"], ["HTML size", PA.bytes(pgs[0].bytes), PA.bytes(pgs[1].bytes)],
          ];
          var terms = function (f) { var c = {}; PA.words(f.text.toLowerCase()).forEach(function (w) { if (w.length > 3 && !PA.STOP[w] && !/^\d+$/.test(w)) c[w] = (c[w] || 0) + 1; }); return c; };
          var ta = terms(A), tb = terms(B);
          var gap = Object.keys(tb).filter(function (w) { return tb[w] >= 3 && !ta[w]; }).sort(function (x, y) { return tb[y] - tb[x]; }).slice(0, 25);
          var h2b = B.headings.filter(function (h) { return h.level === 2; }).map(function (h) { return h.text; }).filter(Boolean);
          return [
            { title: "Side by side", csv: "page-comparison.csv", table: { head: ["Measure", PA.host(A.url), PA.host(B.url)], rows: rows } },
            { title: "Terms the other page uses that yours does not", table: { head: ["Term", "Times on their page"], rows: gap.map(function (w) { return [w, tb[w]]; }) }, empty: "No notable terms are missing from your page." },
            { title: "Their H2 sections", code: h2b.join("\n") || "(no H2 headings)" },
          ];
        });
      },
      guideUpdated: "December 2026 against Google Search Central's guidance on creating helpful, reliable, people-first content",
      guide: {
        about: [
          "The free SEO Page Comparison Tool fetches two URLs, your page and one competitor page, at the same time and puts 14 on-page SEO facts side by side: title, title length, meta description length, H1, H2 and H3 counts, main-content word count, images, images with no alt attribute, internal links, external links, schema types, response time and HTML size.",
          "Below the table, the SEO Page Comparison Tool lists up to 25 words the competitor repeats that your page never uses, and every H2 heading on the competitor page in order. Those two lists point to subtopics your page may be missing.",
          "Passive Array's server fetches both pages and reads the HTML each site sends, without running JavaScript. The tool is free, needs no account, and does not save the addresses or the results.",
        ],
        sections: [
          {
            h: "How do you compare your page with a competitor's page?",
            p: [
              "To compare your page with a competitor's page in the SEO Page Comparison Tool, paste both URLs, press Compare pages, and read the side-by-side table of titles, headings, word counts, links, images and schema, followed by the list of terms the competitor uses that your page does not.",
            ],
            list: [
              "Step 1: Search Google for the query you want to rank for. If your page ranks, choose a page that ranks above it; if your page does not rank for that query yet, choose the top result.",
              "Step 2: Paste the full address of your page into the Your page field and the competitor's address into the Competitor page field.",
              "Step 3: Press the Compare pages button. Both pages are fetched at once.",
              "Step 4: Read the side-by-side table row by row and note the largest differences.",
              "Step 5: Check the terms the competitor uses that your page does not, and the competitor's H2 sections.",
              "Step 6: Download the table as a CSV file or copy it, so you have a record before you change the page.",
            ],
          },
          {
            h: "What does the side-by-side table compare?",
            p: [
              "The side-by-side table in the SEO Page Comparison Tool compares 14 on-page measures, in the five groups listed below.",
              "The word count covers the main content only: the main or article element, or else the body without navigation, header, footer, sidebar and forms. Headings, images and links are counted across the whole HTML, so menus and footers add to those numbers on both pages.",
            ],
            list: [
              "Search snippet: title tag text, title length and meta description length, in characters.",
              "Structure: the H1 text and the number of H2 and H3 headings.",
              "Content and media: main-content words, images, and images whose img tag has no alt attribute (an empty alt is not counted as missing).",
              "Links and markup: internal links (same domain, subdomains included), external links, and the schema.org types found in JSON-LD.",
              "Delivery: response time and HTML size, measured once from Passive Array's server.",
            ],
          },
          {
            h: "How does the tool find the terms your page is missing?",
            p: [
              "The SEO Page Comparison Tool finds missing terms by keeping the words that appear 3 or more times in the competitor's main content and 0 times in yours. Words of 3 letters or fewer, common stop words such as about, which and their, and plain numbers are ignored, and the list shows up to 25 terms, most frequent first, with their counts.",
              "This term gap works on single words, not phrases, so a missing term is a prompt to check a subtopic, not a word to paste in. A word such as pricing or warranty that repeats on the competitor page usually marks a section your page lacks, and the competitor's H2 list shows how that section is framed.",
              "Reviewing the comparison tool Thruuu in \"How to Compare SEO of Competing URLs\" (Practical Ecommerce, 23 September 2024), Ann Smarty wrote: \"The comparisons of headings and unique terms were the most useful for me.\"",
            ],
          },
          {
            h: "Which competitor page should you compare against?",
            p: [
              "In the SEO Page Comparison Tool, compare your page against a page that ranks above yours in Google for the exact search you want to win, or against the top result if your page does not rank for that search yet. Both pages should serve the same search intent, so that the differences relate to that query. A homepage, or a page written for a different search, differs from yours in ways that have nothing to do with the query.",
              "One comparison shows one competitor's choices. Run the SEO Page Comparison Tool once for each of the top-ranking pages in the search results and look for differences that repeat, or use the Content Gap Finder, which checks your page's terms against up to four competing pages in one run.",
            ],
          },
          {
            h: "How do you turn the comparison into page updates?",
            p: [
              "Use the SEO Page Comparison Tool's results to add the subtopics your page is missing, fix a weak title or H1, add alt text and internal links, and add schema only for content visible on your page.",
              "Copying the competitor's outline is not the goal. Google Search Central's guidance on creating helpful, reliable, people-first content asks whether content that draws on other sources avoids simply copying or rewriting them, and instead provides substantial additional value and originality.",
              "Change only what makes the page more useful to the person searching:",
            ],
            list: [
              "Missing terms and competitor H2s: add the sections a searcher needs, in your own words and with your own examples.",
              "A large word-count gap: read it as a sign of missing subtopics, not a target.",
              "A missing or vague title or H1: rewrite both to name the topic the query asks about.",
              "Images with no alt attribute, or fewer internal links: add descriptive alt text and links to your related pages from the body text.",
              "Schema types the competitor has and you lack: add markup only for content visible on your page.",
            ],
          },
          {
            h: "Why do the word counts or headings look wrong?",
            p: [
              "Word counts and headings in the SEO Page Comparison Tool look wrong most often because the page builds its content with JavaScript, and the tool reads only the HTML the server sends. On such a page the downloaded HTML may hold little text, so words and headings come out near zero. The Text-Only Page Viewer shows that initial HTML as plain text.",
              "Counts also differ from an editor's because the word count leaves out navigation, header, footer, sidebar and forms, while headings, images and links are counted on the whole page; a competitor's footer H2s therefore appear in its H2 list. The tool reads at most 1,500 KB of HTML per page, so the end of a very large page can be cut off.",
            ],
          },
          {
            h: "What can the SEO Page Comparison Tool not tell you?",
            p: [
              "The SEO Page Comparison Tool compares what is on two pages; it cannot see backlinks, searcher behaviour, or how Google ranks either page.",
              "An on-page difference is a lead to check, not proof of why a page ranks. Testing Seobility for \"How to Compare SEO of Competing URLs\" (Practical Ecommerce, 23 September 2024), Ann Smarty wrote that its rating of each URL's on-page optimization \"didn't correlate with higher rankings\" in her testing.",
              "The SEO Page Comparison Tool also has these limits:",
            ],
            list: [
              "Only JSON-LD is read for schema types; microdata and RDFa are not listed.",
              "Response time is one measurement from Passive Array's server, not your visitors' loading experience.",
              "Pages behind a login cannot be read, and private or local network addresses are refused.",
              "Results are a snapshot of both pages at the moment you run the tool.",
            ],
          },
          {
            h: "How is it different from the Content Gap Finder and the On-Page SEO Checker?",
            p: [
              "Use the SEO Page Comparison Tool to compare one page against one competitor on 14 on-page facts plus missing terms, the Content Gap Finder to compare terms against up to four competing pages, and the On-Page SEO Checker to audit a single page on its own. The three Passive Array tools, and one for unpublished text, differ like this:",
            ],
            list: [
              "SEO Page Comparison Tool: one page against one competitor, with a side-by-side table, a missing-terms list and the competitor's H2s.",
              "Content Gap Finder: terms only, between your page and up to four competing pages.",
              "On-Page SEO Checker: one page, scored, with a fix for each issue and no competitor.",
              "Term Comparison Tool: pasted text, so it works for drafts that are not published yet.",
            ],
          },
        ],
        faq: [
          ["Does the SEO Page Comparison Tool compare backlinks?", "No, the SEO Page Comparison Tool does not compare backlinks; it compares only the on-page measures and terms of the two pages. Backlinks are links placed on other sites, so they do not appear in the HTML of either page."],
          ["Should I match the competitor's word count?", "No, you should not match a competitor's word count for its own sake, because Google's guidance on helpful content says Google has no preferred word count. Use the missing terms and the competitor's H2 headings to find subtopics searchers need, and add words only where they answer something."],
          ["Why did the page comparison fail with an error?", "The SEO Page Comparison Tool stops with an error when either page cannot be fetched as HTML: no answer within 9 seconds, a response that is not HTML, more than 8 redirects, a private or local address, or too many requests from your connection in an hour. A site that blocks bots may return an error page instead, which the tool compares like any page, so check that the Title row shows the page you expected."],
          ["Is the response time a page speed test?", "No, the response time in the SEO Page Comparison Tool is not a page speed test: it is one measurement of how long each site took to start answering Passive Array's server, redirects included. It does not measure how fast the page renders for visitors; use a PageSpeed or Core Web Vitals check for that."],
          ["Can I compare a page that is not published yet?", "No, the SEO Page Comparison Tool cannot compare an unpublished page: both pages must be live at a public address, because Passive Array's server fetches them. To compare unpublished text with a competitor's, paste both into the Term Comparison Tool."],
          ["Does the SEO Page Comparison Tool save the pages I compare?", "No, the SEO Page Comparison Tool does not save the pages you compare. It fetches the two addresses when you press Compare pages, shows the result in your browser, keeps neither the addresses nor the results, and needs no account."],
        ],
      },
    },
    {
      slug: "duplicate-title-finder", name: "Duplicate Title and Meta Description Finder", kind: "F", button: "Find duplicates",
      lead: "Check a list of URLs, or a sitemap, for pages that share the same title tag or meta description.",
      fields: [{ id: "urls", label: "Page URLs or one sitemap URL", hint: "up to 40 pages are checked", type: "textarea", rows: 6, placeholder: "https://example.com/sitemap.xml\n\nor a list of page URLs, one per line" }],
      test: { urls: "https://passivearray.com/\nhttps://passivearray.com/pricing/\nhttps://passivearray.com/about/" },
      run: function (v, ctx) {
        var list = PA.urlList(v.urls), capped = false;
        var getUrls = list.length === 1 && /\.xml(\.gz)?($|\?)|sitemap/i.test(list[0]) ? ctx.page(list[0]).then(function (pg) { var s = PA.sitemapUrls(pg.body); if (s.isIndex && !s.urls.length) throw new Error("That is a sitemap index. Paste one of the sitemaps it lists instead: " + s.sitemaps.slice(0, 3).join(", ")); if (!s.urls.length) throw new Error("No URLs found in that sitemap."); return s.urls.map(function (u) { return u.loc; }); }) : Promise.resolve(list);
        return getUrls.then(function (urls) {
          if (urls.length > 40) { capped = urls.length; urls = urls.slice(0, 40); }
          var done = 0;
          return PA.pool(urls, 4, function (u) { return PA.getPage(ctx, u).then(function (pg) { ctx.progress("Checked " + (++done) + " of " + urls.length); return { url: pg.url, title: P.title(pg.doc), desc: P.meta(pg.doc, "description") || "" }; }); }).then(function (rows) {
            var ok = rows.filter(function (r) { return !r.error; });
            var groupBy = function (key) { var m = {}; ok.forEach(function (r) { var k = r[key].trim().toLowerCase(); if (k) (m[k] = m[k] || []).push(r); }); return Object.keys(m).filter(function (k) { return m[k].length > 1; }).map(function (k) { return m[k]; }); };
            var dt = groupBy("title"), dd = groupBy("desc");
            var tbl = function (groups, key) { var out = []; groups.forEach(function (gp, i) { gp.forEach(function (r) { out.push(["Group " + (i + 1), r[key], { href: r.url }]); }); }); return out; };
            return [
              { stats: [["Pages checked", ok.length], ["Duplicate title groups", dt.length], ["Duplicate description groups", dd.length], ["Missing titles", ok.filter(function (r) { return !r.title; }).length], ["Missing descriptions", ok.filter(function (r) { return !r.desc; }).length]] },
              { verdict: dt.length || dd.length ? ["warn", "Duplicates found", "Pages that share a title or description compete with each other and look identical in results."] : ["ok", "All unique", "Every page checked has its own title and description."] },
              { title: "Duplicate titles", csv: "duplicate-titles.csv", table: { head: ["Group", "Title", "URL"], rows: tbl(dt, "title") }, empty: "No duplicate titles." },
              { title: "Duplicate meta descriptions", csv: "duplicate-descriptions.csv", table: { head: ["Group", "Description", "URL"], rows: tbl(dd, "desc") }, empty: "No duplicate descriptions." },
              capped ? { note: "The sitemap lists " + capped + " URLs. The first 40 were checked. Paste the rest as a list to continue." } : null,
              rows.length !== ok.length ? { note: (rows.length - ok.length) + " URL(s) could not be fetched and were skipped." } : null,
            ];
          });
        });
      },
      guideUpdated: "December 2026 against Google Search Central's title link, snippet and pagination documentation and its SEO Starter Guide",
      guide: {
        about: [
          "The Duplicate Title and Meta Description Finder is a free Passive Array tool that fetches up to 40 pages, from a list of URLs or from one XML sitemap, and groups the pages that share the same title tag or the same meta description. The tool suits site owners and SEOs checking templates, paginated lists and CMS defaults for repeated text. It needs no account, and both duplicate tables download as CSV.",
          "The Duplicate Title and Meta Description Finder treats two titles or two descriptions as duplicates when they match exactly after capital letters and leading or trailing spaces are ignored. Empty titles and descriptions are not grouped together; they appear in the Missing titles and Missing descriptions counts instead. Passive Array's server fetches four pages at a time and stores nothing after the run.",
          "Duplicates usually come from templates: category pages that all use the site name as the title, paginated lists, or a default description set once in the CMS and never replaced. Google Search Central advises against repeated or boilerplate text in title elements, and says that \"identical or similar descriptions on every page of a site aren't helpful when individual pages appear in search results.\"",
        ],
        how: [
          "Paste one sitemap address, such as https://example.com/sitemap.xml, or a list of page addresses, one per line. A single address that ends in .xml or contains the word sitemap is read as a sitemap.",
          "Select Find duplicates and wait for the progress line to reach the last page.",
          "Read the five counts: Pages checked, Duplicate title groups, Duplicate description groups, Missing titles and Missing descriptions.",
          "Open the Duplicate titles and Duplicate meta descriptions tables. Rows with the same Group number share the same text.",
          "Write a distinct title or description for each page in a group, then run the check again. Both tables download as CSV.",
        ],
        sections: [
          {
            h: "What does the Duplicate Title and Meta Description Finder report for a sample sitemap?",
            p: ["A sample sitemap with five pages on example.com returns Pages checked 5, Duplicate title groups 1, Duplicate description groups 2, Missing titles 0 and Missing descriptions 1, with the verdict Duplicates found. The groups:", "The contact page has a title of its own but no meta description, which is the one missing description. Under Google's pagination guidance, the blog pair may keep its shared title and description, so the change that matters here is a description for the About page that describes the About page."],
            list: ["Duplicate titles, Group 1: https://example.com/blog/ and https://example.com/blog/page/2/ both use Blog | Example Shoes.", "Duplicate descriptions, Group 1: the home page and https://example.com/about/ share the store's default description.", "Duplicate descriptions, Group 2: the two blog pages share Guides to choosing and caring for running shoes."],
          },
          {
            h: "Why do duplicate titles and meta descriptions matter?",
            p: ["Duplicate titles and descriptions make pages look alike in search results and give Google less text that sets each page apart. Google's SEO Starter Guide says a good title is \"unique to the page, clear and concise\" and a good meta description is \"short, unique to one particular page\". Google's title link documentation lists micro-boilerplate, repeated title text that hides what distinguishes pages in a set, among the reasons Google rewrites a title link.", "Paginated series are the exception. Google's pagination guidance says that pages in a paginated sequence do not need distinct titles, that \"you can use the same titles and descriptions for all pages in the sequence\", and that each page should have its own canonical URL rather than pointing to the first page. A duplicate group made only of page 1, page 2 and later pages of the same list can be left as it is."],
          },
          {
            h: "What are the limits of the Duplicate Title and Meta Description Finder?",
            p: ["The Duplicate Title and Meta Description Finder finds exact matches only. Other limits:"],
            list: ["Up to 40 pages per run. When a sitemap lists more, the first 40 are checked and a note gives the total.", "Near duplicates, such as titles that differ by one word, are not grouped.", "A sitemap index, a sitemap that lists other sitemaps, is not expanded. The tool names up to three of the sitemaps it lists so you can paste one of them.", "Pages are grouped by the address they land on. Two entered addresses that redirect to the same page appear as a duplicate pair, so remove one of them.", "Addresses that cannot be fetched are skipped, with a note giving how many.", "Titles and descriptions added by JavaScript after the page loads are not seen.", "H1s, canonicals and robots tags are not compared. The Bulk Meta Tag Checker on Passive Array shows those for up to 25 pages."],
          },
        ],
        faq: [
          ["Are duplicate titles a penalty?", "Duplicate titles are not described as a penalty in Google's documentation. The cost is practical: the pages look the same in results, and Google may rewrite title links that repeat boilerplate text. Each page with a title of its own has a better chance of matching the search it is meant for."],
          ["Do paginated pages need different titles?", "No. Google's pagination guidance says pages in a paginated sequence can use the same titles and descriptions, and that each page should have its own canonical URL. Adding the page number, for example Blog, page 2, is optional."],
          ["Can I check a whole site with the Duplicate Title and Meta Description Finder?", "Each run checks up to 40 pages. For a larger site, run it once per sitemap or once per template type, such as product pages, category pages and blog posts."],
          ["Does the tool find near-duplicate titles?", "No. The Duplicate Title and Meta Description Finder groups titles and descriptions only when they match exactly, ignoring capital letters and leading or trailing spaces. Titles that differ by a word or a number are treated as different."],
          ["Can I paste a sitemap index?", "No. The Duplicate Title and Meta Description Finder reads one sitemap of pages. When you paste a sitemap index, the tool lists up to three of the sitemaps it contains so you can paste one of them instead."],
        ],
      },
    },
    {
      slug: "meta-tag-generator", name: "Meta Tag Generator", kind: "C",
      lead: "Generate the essential HTML meta tags for a page: title, description, robots, canonical, viewport, charset, Open Graph and Twitter card.",
      fields: [
        { id: "title", label: "Page title", type: "text", value: "Handmade Leather Wallets | Northfield Goods", half: true },
        { id: "site", label: "Site name", type: "text", value: "Northfield Goods", half: true },
        { id: "desc", label: "Meta description", type: "textarea", rows: 2, value: "Slim leather wallets cut and stitched by hand in small batches. Free shipping and a ten year repair guarantee." },
        { id: "url", label: "Canonical URL", type: "url", value: "https://example.com/wallets/", half: true },
        { id: "image", label: "Share image URL", hint: "1200 x 630", type: "url", value: "https://example.com/img/wallets-share.jpg", half: true },
        { id: "robots", label: "Robots", type: "select", half: true, value: "index, follow", options: ["index, follow", "noindex, follow", "index, nofollow", "noindex, nofollow"] },
        { id: "lang", label: "Language code", type: "text", half: true, value: "en" },
        { id: "social", label: "Include Open Graph and Twitter card tags", type: "checkbox", value: true },
      ],
      run: function (v) {
        var e = PA.esc, t = v.title.trim(), d = v.desc.replace(/\s+/g, " ").trim(), u = PA.url(v.url), img = PA.url(v.image), L = [];
        L.push('<meta charset="utf-8">', '<meta name="viewport" content="width=device-width, initial-scale=1">');
        if (t) L.push("<title>" + e(t) + "</title>");
        if (d) L.push('<meta name="description" content="' + e(d) + '">');
        L.push('<meta name="robots" content="' + e(v.robots + (v.robots.indexOf("noindex") < 0 ? ", max-image-preview:large" : "")) + '">');
        if (u) L.push('<link rel="canonical" href="' + e(u.toString()) + '">');
        if (v.social) {
          L.push("", '<meta property="og:type" content="website">');
          if (t) L.push('<meta property="og:title" content="' + e(t) + '">');
          if (d) L.push('<meta property="og:description" content="' + e(d) + '">');
          if (u) L.push('<meta property="og:url" content="' + e(u.toString()) + '">');
          if (v.site.trim()) L.push('<meta property="og:site_name" content="' + e(v.site.trim()) + '">');
          if (img) L.push('<meta property="og:image" content="' + e(img.toString()) + '">');
          L.push('<meta name="twitter:card" content="' + (img ? "summary_large_image" : "summary") + '">');
        }
        return [
          { title: "Paste inside <head>", code: L.join("\n"), download: "meta-tags.html" },
          { title: "Checks", checks: [lenCheck("The title", t, 30, 60), lenCheck("The description", d, 70, 160), u ? ["pass", "Canonical URL is valid."] : ["warn", "No valid canonical URL, so the canonical and og:url tags were left out."], v.social && !img ? ["warn", "No share image, so links to this page will show without a large preview."] : ["pass", "Share image set."], /noindex/.test(v.robots) ? ["warn", "Robots is set to noindex. This page will be kept out of search results."] : ["pass", "The page is indexable."]] },
          { note: "Also set the language on the opening tag: <html lang=\"" + (v.lang.trim() || "en") + "\">." },
        ];
      },
      guideUpdated: "December 2026 against Google Search Central's meta tag, snippet, title link, canonical and robots meta tag documentation and the Open Graph protocol",
      guide: {
        about: [
          "The Meta Tag Generator is a free Passive Array tool, with no sign-up, that writes the HTML tags a web page needs in its head section: the character set, the viewport, the title tag, the meta description, the robots meta tag and the canonical link, plus optional Open Graph and Twitter card tags for link previews. Meta tags describe a page to browsers, search engines and social networks without appearing on the page itself.",
          "The Meta Tag Generator runs in your browser and rebuilds the code as you type, and nothing you type is sent anywhere. Every value is HTML-escaped, so an ampersand, a quote mark or an angle bracket in a title cannot break the tag. An address entered without https:// gets it added, and an address that is not valid is left out with a warning.",
          "The result has three parts: the code block, ready to paste inside the head of the page, with a Copy button and a download as meta-tags.html; five checks on the title, description, canonical URL, share image and robots choice; and a note with the lang attribute to set on the page's html element.",
        ],
        how: [
          "Type the Page title and the Site name. The title becomes the title tag and og:title, and the site name becomes og:site_name.",
          "Write the Meta description, ideally one or two sentences about this page only.",
          "Enter the Canonical URL, the address you want search engines to treat as the main version of the page, and the Share image URL, the picture used in link previews.",
          "Choose Robots: index, follow for a normal page, or one of the noindex or nofollow options. Set the Language code, such as en or en-GB.",
          "Untick Include Open Graph and Twitter card tags if the page needs no link preview tags.",
          "Read the checks, then copy the code block into the head of the page, before the closing head tag, and set the lang attribute shown in the note.",
        ],
        sections: [
          {
            h: "Which tags does the Meta Tag Generator write?",
            p: ["The Meta Tag Generator writes up to 13 tags, in this order. A tag whose field is empty or not valid is left out."],
            list: [
              "meta charset utf-8: the character set. Google's meta tag documentation recommends Unicode UTF-8 where possible.",
              "meta viewport with width=device-width, initial-scale=1: tells mobile browsers to fit the page to the screen width.",
              "title: the page title, one of the sources Google uses for the title link in search results.",
              "meta description: the summary Google may show as the snippet.",
              "meta robots: the Robots choice. For an indexable page the generator adds max-image-preview:large, which lets Google show large image previews, for example in Google Discover.",
              "link rel canonical: the Canonical URL, always written as a full address.",
              "og:type website, og:title, og:description, og:url, og:site_name and og:image: the Open Graph tags that Facebook, LinkedIn and other apps read to build a link preview.",
              "twitter:card: summary_large_image when a share image is set, and summary when it is not.",
            ],
          },
          {
            h: "What do the Meta Tag Generator's checks mean?",
            p: ["The Meta Tag Generator runs five checks every time the code is rebuilt. The title and description ranges are Passive Array's working ranges, the same ones the Title Tag Length Checker and the Meta Description Length Checker use. Google sets no length limit for either and cuts both to fit the device width. The checks:"],
            list: [
              "Title: pass at 30 to 60 characters, warning when shorter or longer, fail when the title is missing.",
              "Description: pass at 70 to 160 characters, warning when shorter or longer, fail when the description is missing.",
              "Canonical URL: pass when the address is valid, warning when it is not, because the canonical and og:url tags are then left out.",
              "Share image: warning when Open Graph tags are on and no valid image address is set, because links to the page will show without a large preview.",
              "Robots: warning when noindex is chosen, because the page will be kept out of search results, and pass otherwise.",
            ],
          },
          {
            h: "Example: what does the Meta Tag Generator produce for its sample page?",
            p: [
              "The sample values describe a product page for a wallet shop: the title Handmade Leather Wallets | Northfield Goods, the site name Northfield Goods, a 110-character description, the canonical URL https://example.com/wallets/, a share image and index, follow. The Meta Tag Generator writes all 13 tags, sets the robots tag to index, follow, max-image-preview:large and the card to summary_large_image, and passes all five checks, with the title at 43 characters and the description at 110 characters.",
              "Change the canonical URL to text that is not an address, clear the share image and choose noindex, follow, and the result changes: the canonical and og:url tags and og:image disappear, the robots tag becomes noindex, follow without max-image-preview, the card becomes summary, and three checks warn, for the canonical URL, the share image and noindex.",
            ],
          },
          {
            h: "Which meta tags matter for SEO?",
            p: [
              "The title tag, the meta description, the robots meta tag and the canonical link are the tags in this set that search engines use for indexing and for what they show in results. Google's meta tag documentation lists the description, robots, viewport and charset tags among the meta tags Google supports, and says Google ignores meta tags it does not support. The same page says the meta keywords tag has no effect on indexing or ranking, so the Meta Tag Generator does not write one.",
              "Google treats each of these tags as input, not as a command. Google's title link documentation lists the title tag first among the sources it uses for title links, followed by others such as the main visible title, headings and og:title. Google's snippet documentation says snippets are primarily created from the page content, with the meta description used when it gives a more accurate summary. Google's canonicalization guide calls rel canonical a strong signal and recommends absolute URLs.",
            ],
          },
          {
            h: "Do I need Open Graph and Twitter card tags?",
            p: ["Open Graph tags are needed for a reliable link preview, not for rankings. The Open Graph protocol names four required properties, og:title, og:type, og:image and og:url, and the Meta Tag Generator writes all four when the title, image and canonical URL are filled in. Without them, apps that build previews have to guess the title and image from the page. X's cards documentation lists Open Graph tags as fallbacks for a card's title, description and image, so the Meta Tag Generator adds only the twitter:card tag for X."],
          },
          {
            h: "What are the limits of the Meta Tag Generator?",
            p: ["The Meta Tag Generator writes a standard set of tags from the values you type. Its limits:"],
            list: [
              "It does not read an existing page. To see the tags a live page already has, use the Meta Tag Checker, or the Bulk Meta Tag Checker for up to 25 pages.",
              "Lengths are counted in characters only. For pixel widths, use the Title Tag Length Checker and the Meta Description Length Checker.",
              "og:type is always website. An article or product page that needs another Open Graph type, image size tags, image alt text, twitter:site or hreflang links has to have them added by hand.",
              "Robots offers four combinations of index, noindex, follow and nofollow. For nosnippet, max-snippet or unavailable_after, use the Robots Meta Tag Generator.",
              "The language code is copied into the note as typed, without a check that it is a valid code.",
              "With Open Graph and Twitter card tags unticked, the share image is not used, and the share image check passes whatever the field holds.",
              "No structured data is written. Schema markup, such as FAQPage or Product, needs its own JSON-LD block.",
            ],
          },
        ],
        faq: [
          ["Where do meta tags go?", "Meta tags go inside the head element of the HTML page, before the closing head tag. Google's meta tag documentation says the head must be valid HTML so the tags can be read. The Meta Tag Generator puts the charset tag first, because the HTML standard requires the character encoding declaration within the first 1024 bytes of the page."],
          ["Does the Meta Tag Generator write a meta keywords tag?", "No. Google's meta tag documentation says the meta keywords tag has no effect on indexing or ranking in Google Search, so the Meta Tag Generator leaves it out."],
          ["Why does the robots tag include max-image-preview:large?", "The Meta Tag Generator adds max-image-preview:large to every indexable page because Google's documentation says large image previews, for example in Google Discover, need that setting. Google Discover also asks for images at least 1200 pixels wide. For a noindex page the setting is left out, because the page will not be shown."],
          ["What size should the share image be?", "The Share image URL field suggests 1200 x 630 pixels, a wide image that suits large link previews. Google Discover asks for images at least 1200 pixels wide for large previews. Use a full https address for og:image, because apps fetch the image from that address."],
          ["How do I set the page language?", "Set the lang attribute on the page's html element, for example lang=\"en\" or lang=\"en-GB\". The Meta Tag Generator does not write it into the code block, because it belongs on the opening html tag, not in the head; the note under the checks shows the attribute with the Language code you typed."],
        ],
      },
    },
    {
      slug: "title-tag-generator", name: "Title Tag Generator", kind: "AI", button: "Generate titles",
      lead: "Generate title tag options from a page's keyword, brand and page type, with each title's character count, pixel width and a Fits label.",
      fields: [
        { id: "kw", label: "Main keyword or topic", type: "text", placeholder: "e.g. standing desk for small spaces", half: true },
        { id: "brand", label: "Brand name", hint: "optional", type: "text", half: true },
        { id: "type", label: "Page type", type: "select", half: true, value: "guide", options: [["guide", "Guide or article"], ["product", "Product page"], ["category", "Category or listing"], ["service", "Service page"], ["local", "Local business page"], ["tool", "Tool or calculator"]] },
        { id: "extra", label: "Benefit, number or place", hint: "optional", type: "text", half: true, placeholder: "e.g. free delivery, 12 tested, Leeds" },
      ],
      test: { kw: "standing desk for small spaces", brand: "Northfield", type: "guide", extra: "12 tested" },
      run: function (v, ctx) {
        var kw = v.kw.trim(), brand = v.brand.trim(), x = v.extra.trim(), year = new Date().getFullYear();
        if (!kw) throw new Error("Enter the main keyword or topic of the page.");
        var K = PA.titleCase(kw), T = {
          guide: ["{K}: The Complete Guide", "How to Choose a {K} ({Y})", "{K}: {X}", "The Best {K}, Tested and Ranked", "{K} Explained in Plain English", "{K}: What to Know Before You Buy", "{K} Guide for Beginners", "{K}: Common Mistakes to Avoid"],
          product: ["{K} | {B}", "Buy {K} Online: {X}", "{K}: {X} | {B}", "{K} with Free Returns | {B}", "Shop {K} | {B}"],
          category: ["{K}: Shop the Full Range | {B}", "{K} | {X} | {B}", "All {K} | {B}", "{K}: Compare Styles and Prices", "Best {K} for {Y} | {B}"],
          service: ["{K} Services | {B}", "{K}: {X} | {B}", "Professional {K} | Get a Free Quote", "{K} You Can Rely On | {B}", "{K} Pricing and Packages | {B}"],
          local: ["{K} in {X} | {B}", "{X} {K} | {B}", "{K} Near You in {X}", "Trusted {K} in {X} | {B}", "{K} {X}: Opening Hours and Prices"],
          tool: ["Free {K} (No Sign-Up)", "{K}: Free Online Tool | {B}", "{K} | Fast, Free and Accurate", "Free {K}: {X}", "{K} Online | {B}"],
        }[v.type] || [];
        var fill = function (s) { return s.replace(/\{K\}/g, K).replace(/\{B\}/g, brand).replace(/\{X\}/g, x).replace(/\{Y\}/g, year).replace(/\s*[:|]\s*$/, "").replace(/\s*\|\s*$/, "").replace(/:\s*\|/, " |").replace(/\s{2,}/g, " ").replace(/\(\s*\)/, "").trim(); };
        var local = PA.uniq(T.filter(function (s) { return (brand || s.indexOf("{B}") < 0) && (x || s.indexOf("{X}") < 0); }).map(fill));
        return ctx.ai("seo_titles", { keyword: kw, brand: brand, pageType: v.type, extra: x }).then(function (ai) {
          var titles = ai && Array.isArray(ai.titles) && ai.titles.length ? PA.uniq(ai.titles.map(String).concat(local)) : local;
          return [
            { title: "Title options", csv: "title-tags.csv", table: { head: ["Title", "Characters", "Pixels", "Fits"], rows: titles.map(function (t) { var px = Math.round(PA.pixelWidth(t, 20)); return [t, t.length, px, px <= 600 && t.length >= 30 ? { badge: "ok", text: "Yes" } : { badge: "warn", text: px > 600 ? "Too long" : "Short" }]; }) } },
            { note: (ai ? "Written by AI, plus proven templates." : "Built from proven title patterns.") + " Pick one, then edit it so it is true for your page and different from every other title on your site." },
          ];
        });
      },
      guideUpdated: "December 2026 against Google Search Central's title links documentation and its guidance on creating helpful content",
      guide: {
        about: [
          "The Title Tag Generator is a free Passive Array tool that writes title tag options for a web page from four inputs: the main keyword or topic, an optional brand name, the page type, and an optional benefit, number or place. A title tag is the HTML title element in a page's head, and Google uses it, among other sources, to create the title link of the page's search result. Each option is listed with its character count, its pixel width and a Fits label. The tool suits site owners, writers and SEOs naming new pages or replacing weak titles, and it needs no account.",
          "The Title Tag Generator builds options from built-in templates for six page types: Guide or article (8 templates), and Product page, Category or listing, Service page, Local business page, and Tool or calculator (5 templates each). A template that needs the brand is skipped when Brand name is empty, and a template that needs the benefit, number or place is skipped when that field is empty. The keyword is put into title case, the brand and the extra text are inserted exactly as typed, and templates with a year use the current year.",
          "AI writing is a Passive Array premium feature marked coming soon. When it is switched on, the Title Tag Generator also asks Passive Array's AI writing service for 8 titles of 30 to 60 characters with the main keyword in the first half, and lists them before the template options. As of December 2026 the feature is not open yet, so the options come from the templates and the note under the table says Built from proven title patterns.",
          "The results are a Title options table with four columns, Title, Characters, Pixels and Fits, which downloads as title-tags.csv. Pixels is the title's width in Arial at 20 pixels, measured by your browser or estimated from a built-in table of character widths. Fits reads Yes when a title is 600 pixels wide or less and at least 30 characters long, Too long when it is over 600 pixels, and Short when it is under 30 characters.",
        ],
        how: [
          "Enter the search phrase in Main keyword or topic, for example standing desk for small spaces.",
          "Add a Brand name if the brand should end some of the titles. Product, category, service and local templates need it for most options.",
          "Choose the Page type: Guide or article, Product page, Category or listing, Service page, Local business page, or Tool or calculator.",
          "Add a Benefit, number or place, for example free delivery, 12 tested or Leeds. A Local business page needs the place, because every local template uses it.",
          "Select Generate titles, pick an option marked Yes, and edit it so it is true for your page and different from every other title on your site.",
        ],
        sections: [
          {
            h: "How many title options does the Title Tag Generator give for each page type?",
            p: ["The Title Tag Generator's number of template options depends on the page type and on which optional fields are filled, because a template is skipped when it needs a field that is empty. When a combination leaves no template, the table shows Nothing to show; add the brand or the place and generate again. Without AI writing, the counts are:"],
            list: ["Guide or article: 7 options, or 8 with a benefit, number or place. Guide templates do not use the brand.", "Product page: 5 with both the brand and the benefit, 3 with the brand only, 1 with the benefit only, and none with neither.", "Category or listing: 5 with both, 4 with the brand only, and 1 with the benefit only or with neither.", "Service page: 5 with both, 4 with the brand only, and 1 with the benefit only or with neither.", "Local business page: 5 with both the brand and the place, 2 with the place only, and none without a place.", "Tool or calculator: 5 with both, 4 with the brand only, 3 with the benefit only, and 2 with neither."],
          },
          {
            h: "What does the Title Tag Generator write for a sample page?",
            p: ["With the keyword standing desk for small spaces, the brand Northfield, the page type Guide or article and the extra text 12 tested, the Title Tag Generator's templates return eight options of 41 to 59 characters and 384 to 573 pixels, all marked Yes. The year in the second option is the current year, 2026 when this guide was updated.", "The templates fill in words as typed, so some options need an edit. The keyword stays singular, as in The Best Standing Desk for Small Spaces, Tested and Ranked; the extra text keeps its lower case, as in Standing Desk for Small Spaces: 12 tested; and Tested and Ranked is only true if the desks were tested and ranked. The eight options, with pixel widths from the built-in table:"],
            list: ["Standing Desk for Small Spaces: The Complete Guide (50 characters, 483 pixels)", "How to Choose a Standing Desk for Small Spaces (2026) (53 characters, 513 pixels)", "Standing Desk for Small Spaces: 12 tested (41 characters, 384 pixels)", "The Best Standing Desk for Small Spaces, Tested and Ranked (58 characters, 562 pixels)", "Standing Desk for Small Spaces Explained in Plain English (57 characters, 528 pixels)", "Standing Desk for Small Spaces: What to Know Before You Buy (59 characters, 573 pixels)", "Standing Desk for Small Spaces Guide for Beginners (50 characters, 470 pixels)", "Standing Desk for Small Spaces: Common Mistakes to Avoid (56 characters, 548 pixels)"],
          },
          {
            h: "What makes a good title tag, according to Google?",
            p: ["Google Search Central's title links documentation asks for descriptive and concise text in every page's title element, and warns against vague descriptors such as Home, unnecessarily long or verbose titles, keyword stuffing, and repeated or boilerplate text across pages. The same documentation suggests branding titles concisely, for example with the site name at the beginning or end of each title, and writing the title in the same language and writing system as the page's main content.", "Google's title links documentation also lists the sources Google may use to create a title link: the title element, the main visual title on the page, heading elements such as the H1, og:title meta tags, other large and prominent text, other text on the page, anchor text on the page, text in links that point to the page, and WebSite structured data. Google Search Central's guidance on helpful content asks whether a page title gives a descriptive, helpful summary of the content and avoids exaggerating or being shocking, which is why every generated option needs checking against the page."],
          },
          {
            h: "What are the limits of the Title Tag Generator?",
            p: ["The Title Tag Generator writes from the words you enter. It does not read the page, so it cannot check that a title matches the content. Other limits:"],
            list: ["Title case lowers every letter after the first in each word of the keyword, so acronyms and brand spellings change: seo checklist and SEO checklist both become Seo Checklist, and iPhone cases becomes Iphone Cases. Fix those by hand.", "Some templates add fixed claims, such as Tested and Ranked, with Free Returns, Get a Free Quote, You Can Rely On, Trusted, Opening Hours and Prices, and Fast, Free and Accurate. Keep them only when they are true.", "Fits checks a 600 pixel width and a 30 character minimum, which are Passive Array's working thresholds; Google publishes no fixed title length and truncates title links to fit the device width. Fits has no upper character limit, so a 61 character option such as Standing Desk for Small Spaces with Free Returns | Northfield, at 558 pixels, is marked Yes, while the Title Tag Length Checker warns above 60 characters.", "Google may show a different title link from the title you write, built from the page's headings or other text.", "The generator does not check whether another page on your site already uses the same title. To find repeats across pages, use the Duplicate Title and Meta Description Finder on Passive Array, and for local pages covering many towns, use the Service Area Page Title Generator."],
          },
        ],
        faq: [
          ["Should the brand name go in the title tag?", "Google Search Central's title links documentation suggests branding titles concisely, for example with the site name at the beginning or end of each title. Most Title Tag Generator templates that use a brand put it at the end after a pipe separator, which keeps the keyword at the start of the title, the part least likely to be cut."],
          ["Should I add the year to a title tag?", "Add a year only when the page is updated for that year. Google's title links documentation names an obsolete title, one not updated to the latest date, among the reasons Google may show different text as the title link. The Title Tag Generator puts the current year in two templates: the guide template that starts How to Choose a, and the category template that starts Best."],
          ["Can two pages have the same title tag?", "Avoid it. Google's title links documentation warns against repeated or boilerplate text in title elements, because identical titles make it impossible for users to tell two pages apart. Write one title per page, and use the Duplicate Title and Meta Description Finder on Passive Array to catch repeats."],
          ["How long should a generated title tag be?", "Google sets no title length limit and truncates title links to fit the device width. The Title Tag Generator marks options Yes at 600 pixels or less and at least 30 characters, which are Passive Array's working thresholds, and asks its AI writing service for 30 to 60 characters. Check the final title with the Title Tag Length Checker on Passive Array."],
          ["Does the Title Tag Generator use AI?", "Only when AI writing, a Passive Array premium feature, is switched on. As of December 2026 the feature is marked coming soon, so the Title Tag Generator builds its options from built-in templates, and the note under the table says Built from proven title patterns. When AI writing is on, AI options are listed first and the note says Written by AI, plus proven templates."],
        ],
      },
    },
    {
      slug: "meta-description-generator", name: "Meta Description Generator", kind: "AI", button: "Generate descriptions",
      lead: "Write meta description options for a page from a few facts about it, each checked against a 70 to 160 character range.",
      fields: [
        { id: "kw", label: "Main keyword or topic", type: "text", placeholder: "e.g. standing desk for small spaces", half: true },
        { id: "brand", label: "Brand name", hint: "optional", type: "text", half: true },
        { id: "what", label: "What the page offers", type: "textarea", rows: 2, placeholder: "e.g. 12 compact desks tested for stability, noise and price" },
        { id: "cta", label: "Call to action", type: "select", half: true, value: "Read the guide", options: ["Read the guide", "Shop now", "Compare prices", "Get a free quote", "Book online", "Try it free", "Learn more"] },
      ],
      test: { kw: "standing desk for small spaces", brand: "Northfield", what: "12 compact desks tested for stability, noise and price", cta: "Read the guide" },
      run: function (v, ctx) {
        var kw = v.kw.trim(), what = v.what.replace(/\s+/g, " ").trim().replace(/[.!?]+$/, ""), brand = v.brand.trim(), cta = v.cta;
        if (!kw) throw new Error("Enter the main keyword or topic of the page.");
        var cap = function (s) { return s.charAt(0).toUpperCase() + s.slice(1); };
        var W = what ? cap(what) : "", list = [
          W ? "Looking for a " + kw + "? " + W + ". " + cta + "." : "",
          W ? W + ". Find the right " + kw + " without the guesswork. " + cta + "." : "",
          W ? cap(kw) + ": " + what + ". " + cta + (brand ? " at " + brand : "") + "." : "",
          "Everything you need to know about " + kw + ", in one place. " + (W ? W + ". " : "") + cta + ".",
          (brand ? brand + " explains " : "A clear guide to ") + kw + (W ? ": " + what : "") + ". " + cta + ".",
          "Compare your options for " + kw + (W ? ". " + W : "") + ". Clear, current and free to use. " + cta + ".",
        ].filter(Boolean);
        return ctx.ai("seo_descriptions", { keyword: kw, brand: brand, summary: what, cta: cta }).then(function (ai) {
          var all = ai && Array.isArray(ai.descriptions) && ai.descriptions.length ? PA.uniq(ai.descriptions.map(String).concat(list)) : PA.uniq(list);
          return [
            { title: "Description options", csv: "meta-descriptions.csv", table: { head: ["Description", "Characters", "Fits"], rows: all.map(function (d) { return [d, d.length, d.length > 160 ? { badge: "warn", text: "Too long" } : d.length < 70 ? { badge: "warn", text: "Short" } : { badge: "ok", text: "Yes" }]; }) } },
            { note: (ai ? "Written by AI, plus template versions." : "Built from templates using the facts you entered.") + " Only keep claims that are true for the page." },
          ];
        });
      },
      guideUpdated: "December 2026 against Google Search Central's snippet documentation, Google's SEO Starter Guide and Google's September 2009 statement on meta tags in ranking",
      guide: {
        about: [
          "The Meta Description Generator is a free Passive Array tool that writes meta description options for a web page from four inputs: the main keyword or topic, an optional brand name, a one-line summary of what the page offers, and a call to action. A meta description is the HTML meta tag that summarises a page, and Google sometimes shows it as the snippet under the page's search result. Each option is listed with its character count and a Fits label. The tool suits site owners, writers and SEOs writing descriptions for new pages or replacing weak ones, and it needs no account.",
          "The Meta Description Generator always builds options from six built-in templates, or from three when What the page offers is left empty. When Passive Array's AI writing service is available, AI-written options are listed first: the service is asked for six descriptions of 120 to 158 characters that contain the keyword once, state what the page offers using only the summary given, and end with the call to action. The note under the results says whether AI options are included.",
          "The results are a Description options table with three columns, Description, Characters and Fits, which downloads as meta-descriptions.csv, and a note reminding you to keep only claims that are true for the page. Fits reads Yes from 70 to 160 characters, Short under 70 characters and Too long over 160 characters.",
        ],
        how: [
          "Enter the search phrase in Main keyword or topic, for example standing desk for small spaces.",
          "Add a Brand name if you want it in some options. The brand is optional.",
          "Describe the page in What the page offers with specific facts, for example 12 compact desks tested for stability, noise and price. Numbers and named features give better options than adjectives.",
          "Choose a Call to action: Read the guide, Shop now, Compare prices, Get a free quote, Book online, Try it free or Learn more.",
          "Select Generate descriptions, pick an option marked Yes, and edit it so every claim is true for the page.",
        ],
        sections: [
          {
            h: "What does the Meta Description Generator write for a sample page?",
            p: ["With the keyword standing desk for small spaces, the brand Northfield, the summary 12 compact desks tested for stability, noise and price, and the call to action Read the guide, the Meta Description Generator's templates return six options of 117 to 160 characters, all marked Yes. With What the page offers left empty, the same keyword and brand give three options of 95, 67 and 104 characters, and the 67-character option, the one that starts Northfield explains, is marked Short.", "The templates insert the keyword exactly as typed, so some options need a light edit: Everything you need to know about standing desk for small spaces and Northfield explains standing desk for small spaces both read better with the plural standing desks. The option that starts Compare your options adds Clear, current and free to use, wording the template writes for every page, so delete it unless it is true. The six options and their character counts:"],
            list: ["Looking for a standing desk for small spaces? 12 compact desks tested for stability, noise and price. Read the guide. (117 characters)", "12 compact desks tested for stability, noise and price. Find the right standing desk for small spaces without the guesswork. Read the guide. (140 characters)", "Standing desk for small spaces: 12 compact desks tested for stability, noise and price. Read the guide at Northfield. (117 characters)", "Everything you need to know about standing desk for small spaces, in one place. 12 compact desks tested for stability, noise and price. Read the guide. (151 characters)", "Northfield explains standing desk for small spaces: 12 compact desks tested for stability, noise and price. Read the guide. (123 characters)", "Compare your options for standing desk for small spaces. 12 compact desks tested for stability, noise and price. Clear, current and free to use. Read the guide. (160 characters)"],
          },
          {
            h: "What makes a good meta description, according to Google?",
            p: ["Google's SEO Starter Guide says a good meta description is short, unique to one particular page and includes the most relevant points of the page, and describes it as typically a one- or two-sentence summary. Google Search Central's snippet documentation says snippets are primarily created from the page content itself, and that Google sometimes uses the meta description when it might give users a more accurate description of the page.", "The same snippet documentation says identical or similar descriptions on every page of a site are not helpful when individual pages appear in search results, and that descriptions made of long strings of keywords do not give users a clear idea of the page's content. Google says a product page's meta description can bring together key facts, such as price, age and manufacturer, that are scattered through the page, and that for large database-driven sites, where hand-written descriptions can be impossible, programmatic generation can be appropriate and is encouraged. Google said in September 2009 that it does not use the description meta tag in ranking, so a meta description earns its place through clicks, not rankings."],
          },
          {
            h: "What are the limits of the Meta Description Generator?",
            p: ["The Meta Description Generator writes from the facts you enter. It does not read the page, so it cannot check that a description matches the content. Other limits:"],
            list: ["Fits counts characters only, against a 70 to 160 character range that is a Passive Array rule of thumb. Google sets no length limit and truncates snippets as needed to fit the device width. To measure an option in pixels for desktop and mobile results, paste it into the Meta Description Length Checker on Passive Array.", "The templates insert the keyword and the summary as typed, so grammar, articles and capital letters need checking.", "Two templates add fixed wording, without the guesswork and Clear, current and free to use, that is not true of every page.", "AI-written options appear only when Passive Array's AI writing service is available, and they still need checking against the page.", "The generator does not check whether another page on your site already uses the same description. To find repeats across up to 40 pages, use the Duplicate Title and Meta Description Finder on Passive Array."],
          },
        ],
        faq: [
          ["What makes a meta description effective?", "An effective meta description is short, specific to one page and states the page's most relevant points, which is how Google's SEO Starter Guide describes a good one. Concrete facts, such as the number of products tested or a price, tell searchers more than adjectives. The Meta Description Generator builds its options from the facts you enter in What the page offers."],
          ["Should the keyword be in the meta description?", "Using the main keyword once, naturally, keeps the description clearly matched to the search. Google's snippet documentation warns that descriptions made of long strings of keywords do not give users a clear idea of the page's content. Each template option from the Meta Description Generator contains the keyword once."],
          ["Can I use the same meta description on several pages?", "No. Google Search Central's snippet documentation says identical or similar descriptions on every page of a site are not helpful when individual pages appear in search results. Write one description per page, and use the Duplicate Title and Meta Description Finder on Passive Array to catch repeats."],
          ["Will Google show the meta description I write?", "Not always. Google's snippet documentation says snippets are primarily created from the page content, and that Google sometimes uses the meta description when it might describe the page more accurately. A specific, accurate description gives Google a better candidate to show."],
          ["How long should a generated meta description be?", "Google sets no length limit and truncates snippets to fit the device width. The Meta Description Generator marks options from 70 to 160 characters as Yes, a Passive Array rule of thumb, and asks its AI writing service for 120 to 158 characters. Check the final choice in pixels with the Meta Description Length Checker on Passive Array."],
        ],
      },
    },
    {
      slug: "viewport-meta-tag-checker", name: "Viewport, Language and Charset Checker", kind: "F", button: "Check head tags",
      lead: "Check a page's viewport meta tag, html lang attribute and charset declaration: the head tags that set its mobile width, its language and its text encoding.",
      fields: [{ id: "url", label: "Page URL", type: "url", placeholder: "https://example.com/" }],
      test: { url: TEST_URL },
      run: function (v, ctx) {
        return PA.getPage(ctx, v.url).then(function (pg) {
          var d = pg.doc, vp = P.meta(d, "viewport"), lang = P.lang(d), cs = P.charset(d), hdrCs = ((pg.headers["content-type"] || "").match(/charset=([\w-]+)/i) || [])[1] || "";
          var checks = [];
          if (!vp) checks.push(["fail", "No viewport meta tag.", "Add <meta name=\"viewport\" content=\"width=device-width, initial-scale=1\"> so phones render the page at their own width."]);
          else {
            checks.push(/width\s*=\s*device-width/i.test(vp) ? ["pass", "Viewport sets width=device-width."] : ["fail", "The viewport does not set width=device-width.", "Fixed widths make phones show a zoomed-out desktop layout."]);
            checks.push(/initial-scale\s*=\s*1(\.0)?\b/i.test(vp) ? ["pass", "initial-scale is 1."] : ["warn", "initial-scale=1 is not set."]);
            if (/user-scalable\s*=\s*(no|0)|maximum-scale\s*=\s*1(\.0)?\b/i.test(vp)) checks.push(["warn", "Zooming is disabled.", "Remove user-scalable=no and maximum-scale=1. Blocking zoom is an accessibility failure."]);
          }
          checks.push(lang ? (/^[a-z]{2,3}(-[A-Za-z0-9]{2,8})*$/.test(lang) ? ["pass", "Language is declared as \"" + lang + "\"."] : ["warn", "The lang value \"" + lang + "\" is not a valid language code.", "Use a code such as en, en-GB or pt-BR."]) : ["warn", "No lang attribute on the <html> tag.", "Add lang=\"en\" (or your language) so browsers, screen readers and translators know the language."]);
          checks.push(cs || hdrCs ? (/^utf-?8$/i.test(cs || hdrCs) ? ["pass", "Character set is UTF-8" + (cs ? " (meta tag)" : " (HTTP header only)") + "."] : ["warn", "Character set is " + (cs || hdrCs) + ". UTF-8 is the standard."]) : ["fail", "No character set declared.", "Add <meta charset=\"utf-8\"> as the first tag inside <head>."]);
          if (cs && hdrCs && cs.toLowerCase().replace("-", "") !== hdrCs.toLowerCase().replace("-", "")) checks.push(["warn", "The meta tag says " + cs + " but the HTTP header says " + hdrCs + ". The header wins."]);
          var head = (pg.body.match(/<head[\s\S]*?<\/head>/i) || [""])[0], pos = head.search(/<meta[^>]+charset/i);
          if (pos > 1024) checks.push(["warn", "The charset tag is " + pos + " bytes into the head. Browsers only look in the first 1024 bytes."]);
          var bad = checks.filter(function (c) { return c[0] === "fail"; }).length;
          return [
            { stats: [["Viewport", vp ? "Present" : "Missing"], ["Language", lang || "Missing"], ["Charset", cs || hdrCs || "Missing"]] },
            { verdict: bad ? ["bad", "Fix needed", bad + " required tag(s) are missing or wrong."] : ["ok", "Good", "The head basics are in place."] },
            { title: "Checks", checks: checks },
            { title: "Viewport tag found", code: vp ? '<meta name="viewport" content="' + vp + '">' : "(none)" },
          ];
        });
      },
      guideUpdated: "December 2026 against MDN's viewport meta tag reference, web.dev, Lighthouse, WCAG 1.4.4 and the HTML standard",
      guide: {
        about: [
          "The Viewport, Language and Charset Checker is a free Passive Array tool, with no sign-up, that fetches one web page and checks three declarations in its HTML: the viewport meta tag, the lang attribute on the html element and the character set (charset) declaration. The viewport meta tag tells mobile browsers how wide to lay out the page. Without one, mobile browsers render the page at a desktop width, usually about 980 pixels according to web.dev, and shrink it to fit the screen. The lang attribute names the page's language for browsers, screen readers and translation tools. The charset declaration tells the browser how to turn the page's bytes into text.",
          "The checker reads the HTML that Passive Array's server receives. As of December 2026 that server is a Vercel Function in Vercel's iad1 region in Washington, D.C. It requests the page once with a user agent that names PassiveArraySEO/1.0, follows up to 8 redirects and reads the first 1,500 KB of the response. It does not run JavaScript, so a viewport tag or lang attribute that a script adds after the page loads is reported as missing.",
          "The result shows three figures (Viewport: Present or Missing; Language: the lang value or Missing; Charset: the declared character set or Missing), a verdict, a Checks list and the viewport tag exactly as found. The verdict is Good when no check fails and Fix needed when at least one does. Only three problems count as failures: no viewport tag, a viewport tag without width=device-width, and no character set declared anywhere. Every other problem is a warning.",
        ],
        how: [
          "Enter the full address of the page, such as https://example.com/. Each check covers one page, so test a template page, such as a blog post or product page, as well as the home page.",
          "Press Check head tags.",
          "Read the verdict. Fix needed means at least one line in the Checks list is a fail; fix those lines first.",
          "Read the Checks list from the top: the viewport lines, then the language line, then the character set lines.",
          "Compare the Viewport tag found box with the recommended tag, <meta name=\"viewport\" content=\"width=device-width, initial-scale=1\">, change the page, and run the check again.",
        ],
        sections: [
          {
            h: "What does the Viewport, Language and Charset Checker test?",
            p: ["The Viewport, Language and Charset Checker runs these checks, in this order, on the HTML of the page you enter:"],
            list: [
              "Viewport tag present. The checker looks for a meta tag named viewport, in any letter case. A missing tag, or one with empty content, is a fail.",
              "width=device-width. The content must contain width=device-width. A fixed width such as width=1024, or no width at all, is a fail, because phones then show a zoomed-out desktop layout.",
              "initial-scale=1. The content should contain initial-scale=1 or initial-scale=1.0. Any other value, or none, is a warning.",
              "Zoom blocked. user-scalable=no, user-scalable=0 or maximum-scale=1 (also written 1.0) gives the warning Zooming is disabled.",
              "Language. A lang attribute on the html element passes when it has the shape of a language code: 2 or 3 lowercase letters, optionally followed by subtags such as -GB or -Hant-TW. A missing attribute, or a value such as english or en_US, is a warning.",
              "Character set. The checker reads the meta charset tag first, then a meta http-equiv Content-Type tag, then the charset in the HTTP Content-Type header. UTF-8 passes. Another character set, such as ISO-8859-1, is a warning. No declaration anywhere is a fail.",
              "Conflict. When the meta tag and the HTTP header name different character sets, the checker warns that the header wins.",
              "Position. When the charset meta tag starts more than 1,024 characters after the opening of the head element, the checker warns that browsers may miss it.",
            ],
          },
          {
            h: "Which viewport values hurt accessibility?",
            p: [
              "Viewport values that block zooming, user-scalable=no and a low maximum-scale, fail Lighthouse's accessibility audit and work against WCAG success criterion 1.4.4, Resize text (Level AA), which asks that text can be resized up to 200 percent without assistive technology. Lighthouse, Google's page audit tool, fails a page when user-scalable=\"no\" is used or maximum-scale is less than 5. Deque's axe accessibility rules fail user-scalable=no and a maximum-scale below 2. MDN Web Docs says WCAG requires at least 2x scaling but that best practice is to allow 5x zoom.",
              "MDN Web Docs also notes that browser settings can override user-scalable, minimum-scale and maximum-scale, and that Safari on iOS 10 and later ignores them by default. Visitors on other browsers can still be blocked from zooming, so web.dev recommends leaving minimum-scale, maximum-scale and user-scalable out of the tag.",
              "The Viewport, Language and Charset Checker flags only user-scalable=no, user-scalable=0 and maximum-scale=1. A tag with maximum-scale=2 or maximum-scale=3 passes the checker's zoom check but still fails Lighthouse's limit of 5, so remove maximum-scale altogether or set it to 5 or higher.",
            ],
          },
          {
            h: "Does the viewport meta tag affect SEO and mobile-first indexing?",
            p: [
              "The viewport meta tag affects SEO through mobile-first indexing. Google Search Central says Google uses the mobile version of a site's content, crawled with the smartphone agent, for indexing and ranking. A page without a correct viewport tag still gets indexed, but on a phone it shows as a shrunken desktop layout with small text and small tap targets. Google recommends responsive web design for mobile sites, and web.dev says pages optimized for a variety of devices must include a meta viewport tag in the head of the document.",
              "Google's mobile-first indexing page does not mention the viewport tag itself; what the tag changes is how the page displays on phones. Lighthouse's viewport audit, part of its Optimize viewport for mobile insight since Lighthouse 13, passes only when the head contains a meta viewport tag whose content includes width=, and it also flags an initial-scale below 1, which can add a 300 millisecond delay to taps.",
            ],
          },
          {
            h: "What can the Viewport, Language and Charset Checker not see?",
            p: ["The Viewport, Language and Charset Checker reads one fetch of one page's HTML, which sets these limits:"],
            list: [
              "Scripts. Tags that JavaScript adds or changes after the page loads are not seen, because the page is not rendered.",
              "Other pages. Templates differ, so a blog post can lack a tag that the home page has.",
              "Duplicate tags. When a page has two viewport tags, only the first is checked and shown.",
              "Meaning of language codes. Codes are checked for shape only, so an unknown code such as xx passes, and an uppercase code such as EN gets a warning although language tags are not case sensitive.",
              "Byte order mark. A UTF-8 byte order mark (BOM) at the start of the file overrides both the HTTP header and the meta tag, according to the W3C, but the checker does not report it.",
              "Blocked or non-HTML pages. A site that blocks automated requests, or serves different HTML by country, can give a different result from what visitors see. An address that does not return HTML gets an error message instead of a result.",
            ],
          },
        ],
        faq: [
          ["What is the correct viewport meta tag?", "The correct viewport meta tag for a responsive page is <meta name=\"viewport\" content=\"width=device-width, initial-scale=1\">, placed inside the head element. web.dev and Lighthouse both give this tag. MDN Web Docs calls width=device-width on its own the recommended setting; the Viewport, Language and Charset Checker accepts that form but warns that initial-scale=1 is missing."],
          ["Should I use user-scalable=no or maximum-scale=1?", "No. Both stop visitors from zooming the page, which fails Lighthouse's accessibility audit and works against WCAG 1.4.4 Resize text. Remove them, and if you keep maximum-scale, set it to 5 or higher."],
          ["Does the lang attribute affect SEO?", "Not in Google Search. Google Search Central says Google uses the visible content of a page to determine its language and does not use code-level language information such as lang attributes. The lang attribute still matters for accessibility, because screen readers use it to choose pronunciation, and the W3C recommends always declaring the page's default language with lang on the html element."],
          ["Why does charset placement matter?", "The HTML standard says the element containing the character encoding declaration must be serialized completely within the first 1024 bytes of the document. A browser that does not find it there may decode the page with the wrong character set, which shows as garbled characters such as \u00c3\u00a9 in place of \u00e9. Put <meta charset=\"utf-8\"> as the first element inside the head."],
          ["Which wins when the HTTP header and the meta tag name different character sets?", "The HTTP Content-Type header wins over the meta tag, and a UTF-8 byte order mark wins over both, according to the W3C's guidance on character encoding declarations. The Viewport, Language and Charset Checker warns when the meta tag and the header disagree, so make both say UTF-8."],
        ],
      },
    },
  ]);
})(typeof module === "object" && module.exports ? require("../kit.js") : window.PA);
