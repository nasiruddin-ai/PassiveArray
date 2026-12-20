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
      lead: "Count the characters and pixel width of a title tag and see whether Google is likely to cut it off on desktop or mobile.",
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
      guide: {
        about: [
          "Google does not cut titles at a fixed number of characters. It cuts them at a pixel width, about 600 pixels on desktop, so a title full of wide letters such as W and M runs out of room sooner than one full of narrow letters such as i and l. This tool measures both: the character count most guides quote, and the pixel width that decides what searchers see.",
          "A title between 30 and 60 characters usually fits. Shorter titles waste space you could use for a benefit or a brand name. Longer titles are not penalised, but the words past the cut are invisible in results, so keep the main topic near the start.",
        ],
        faq: [
          ["How long should a title tag be?", "Aim for 30 to 60 characters and under 600 pixels. That range fits Google's desktop results for almost every mix of letters."],
          ["Does Google always show my title tag?", "No. Google rewrites titles it judges unhelpful, most often when they are very long, stuffed with keywords or do not match the page. A clear title inside the limits is rewritten far less often."],
          ["Is the pixel width exact?", "It is measured in Arial at 20 pixels, the font Google uses for desktop results, so it is close. Google changes its layout from time to time, so treat 600 pixels as a guide with a small margin."],
        ],
      },
    },
    {
      slug: "meta-description-length-checker", name: "Meta Description Length Checker", kind: "C",
      lead: "Check the length of a meta description in characters and pixels against Google's desktop and mobile limits.",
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
      guide: {
        about: [
          "A meta description is the short summary a page offers for its search result. Google shows roughly 920 pixels of it on desktop and about 680 pixels on mobile, which works out to around 155 to 160 characters on a computer and about 120 on a phone. This tool measures your text against both limits.",
          "The description is not a ranking factor, but it is your pitch for the click. Lead with what the reader gets, since the first 120 characters are the only part everyone sees.",
        ],
        faq: [
          ["How long should a meta description be?", "Between 70 and 160 characters. Keep the most important point inside the first 120 characters so it survives on mobile."],
          ["Will Google use my meta description?", "Often not. Google picks text from the page when it thinks that matches the search better. A specific description that reflects the page content is used more often than a generic one."],
          ["Do meta descriptions affect rankings?", "Not directly. They affect how many people click your result, which is what the description is for."],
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
      guide: {
        about: [
          "Checking meta tags one page at a time hides patterns. This tool fetches up to 25 pages together and lines up the title, meta description, first H1, canonical and robots directives, so missing tags, duplicates and accidental noindex rules are easy to spot. The table downloads as a CSV for a spreadsheet.",
          "It reads the HTML your server sends, the same thing a crawler receives first. Tags that are added later by JavaScript will not appear here.",
        ],
        faq: [
          ["Why is a title or description shown as empty?", "Either the tag is missing from the HTML, or it is added by JavaScript after the page loads. Search engines can run JavaScript, but tags in the original HTML are picked up faster and more reliably."],
          ["What does Self mean in the canonical column?", "The page's canonical tag points to its own address, which is the normal, healthy setup. Any other address means the page is telling search engines to index a different URL instead."],
          ["Can I check more than 25 pages?", "Run the list in batches of 25. The cap keeps each run fast and avoids hammering the site you are checking."],
        ],
      },
    },
    {
      slug: "meta-robots-checker", name: "Meta Robots Tag Checker", kind: "F", button: "Check robots tags",
      lead: "See every robots directive on a page, from the meta robots tag and the X-Robots-Tag header, and whether it blocks indexing.",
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
      guide: {
        about: [
          "Robots directives tell search engines what they may do with a page they have already fetched: index it, follow its links, show a snippet, keep a cached copy. They can sit in a meta tag in the HTML or in an X-Robots-Tag HTTP header, and the header is easy to miss because it never appears in the page source. This tool reads both.",
          "When several directives apply, the most restrictive one wins. A single noindex in either place keeps the page out of results, even if another tag says index.",
        ],
        faq: [
          ["What is the difference between robots.txt and a meta robots tag?", "Robots.txt controls whether a crawler may fetch a URL. The meta robots tag controls what happens after it is fetched. A page blocked in robots.txt can still be indexed from links, because the crawler never sees its noindex tag."],
          ["Why is my page not indexed if there is no noindex?", "Noindex is only one cause. Check the status code, the canonical tag and robots.txt as well, or use the indexability checker which tests them together."],
          ["What does X-Robots-Tag do?", "It is the same set of directives sent as an HTTP header. It is the only way to set noindex on files that have no HTML, such as PDFs and images."],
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
      guide: {
        about: [
          "A canonical tag names the one address that should be indexed when the same content can be reached at several URLs, for example with tracking parameters, with and without a trailing slash, or on both www and non-www. This tool fetches the page, reads every canonical in the HTML and in the Link header, and tests the target.",
          "The healthy default is a single canonical that points to the page's own clean address. Problems start when a page that should rank points somewhere else, when two tags disagree, or when the target redirects or returns an error.",
        ],
        faq: [
          ["Does every page need a canonical tag?", "It is good practice. A self-referencing canonical protects the page from being split into duplicates by tracking parameters and other URL variations."],
          ["Is a canonical tag a directive or a hint?", "A hint. Google usually follows it, but will choose a different canonical if your internal links, sitemap and redirects point the other way."],
          ["Can a canonical point to another domain?", "Yes. Cross-domain canonicals are used for syndicated content, so the original publisher gets the credit."],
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
      guide: {
        about: [
          "Headings are the outline of a page. Search engines and screen readers both use them to understand what each section covers, and AI answer engines lean on them to find the passage that answers a question. This tool fetches a live page and prints its headings in order, indented by level, so the structure is visible at a glance.",
          "Use it on your own pages to catch a missing H1 or a jumbled hierarchy, and on the pages that outrank you to see how they structure the same topic.",
        ],
        faq: [
          ["Should a page have only one H1?", "One H1 is the clearest signal of the page topic. Several H1s are valid HTML and will not cause a penalty, but they dilute that signal."],
          ["Do skipped heading levels hurt SEO?", "Not directly. They make the outline harder to follow for assistive technology and for machines extracting sections, so fixing them is worth a few minutes."],
          ["Why are some headings missing from the outline?", "The tool reads the HTML the server sends. Headings inserted by JavaScript after load are not in that HTML."],
        ],
      },
    },
    {
      slug: "image-alt-text-checker", name: "Image Alt Text Checker", kind: "F", button: "Check images",
      lead: "List every image on a page and flag the ones with missing, empty or overlong alt text.",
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
      guide: {
        about: [
          "Alt text describes an image to people who cannot see it and to search engines, which use it to understand the picture and to rank it in image search. This tool lists every image tag on a page with its alt text and sorts the problems to the top: images with no alt attribute, generic text such as a file name, and descriptions too long to be useful.",
          "An empty alt attribute is correct for purely decorative images, because it tells screen readers to skip them. A missing attribute is different: screen readers fall back to reading the file name aloud.",
        ],
        faq: [
          ["How long should alt text be?", "A short sentence, usually under 125 characters. Describe what the image shows in the context of the page; do not list keywords."],
          ["Is empty alt text bad?", "Not for decoration. Spacers, dividers and background flourishes should have alt=\"\". Images that carry meaning, such as products, charts and photos, need a real description."],
          ["Does alt text help rankings?", "It helps image search directly and gives the page a little more context. Its main job is accessibility."],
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
      checkedOn: "2026-12-20",
      guideUpdated: "December 2026 against Google Search Central's link best practices and its guide to qualifying outbound links",
      guideSources: [
        { name: "Google Search Central: SEO link best practices", url: "https://developers.google.com/search/docs/crawling-indexing/links-crawlable" },
        { name: "Google Search Central: Qualify outbound links", url: "https://developers.google.com/search/docs/crawling-indexing/qualify-outbound-links" },
      ],
      guide: {
        about: [
          "This tool fetches a page and lists every link in its HTML: the full address, the anchor text, whether it stays on the same site, and any rel attributes such as nofollow. Filter to internal or external links, remove duplicates, and download the result as a CSV or a plain list of URLs.",
          "It is useful for auditing where a page sends its visitors and its link value, for collecting URLs to feed into a status checker, and for studying how a competitor links between its pages.",
        ],
        how: [
          "Enter the full address of a page, including https://. The tool fetches its HTML from this site's server and follows any redirects.",
          "Choose what to Show: all links, internal only or external only. Leave Remove duplicate URLs ticked for a list of distinct addresses, or untick it to see every link, including repeats in menus and footers.",
          "Read the stats row, then the table of URL, anchor text, type and rel value.",
          "Download the CSV, or copy the plain URL list into a status code or broken link checker.",
        ],
        sections: [
          {
            h: "What does the extractor count as a link?",
            p: [
              "It reads every a element with an href attribute, which is what Google crawls. Google's [link best practices](https://developers.google.com/search/docs/crawling-indexing/links-crawlable) say that generally, Google can only crawl a link if it is an a HTML element with an href attribute, and that most links in other formats won't be parsed and extracted by its crawlers. Buttons and other elements that act as links through JavaScript are not listed, because they are not links in the HTML.",
              "Relative addresses are resolved against the page address, and only http and https links are kept. Links that start with a hash are left out, and so are javascript, mailto, tel, sms and data links. A link is internal when it points to the same registrable domain, so links between www.example.com and blog.example.com count as internal. When a link wraps an image and has no text, its anchor text is shown as [image] followed by the image's alt text.",
              "On the passivearray.com home page in December 2026, the extractor found:",
            ],
            table: {
              head: ["Measure", "passivearray.com home page"],
              rows: [
                ["Links on the page", "202"],
                ["Distinct URLs, with duplicates removed", "110"],
                ["Internal", "202"],
                ["External", "0"],
                ["Marked nofollow", "9 links to 4 distinct URLs"],
              ],
            },
            after: ["The nofollow links all lead to pages for signed in users: the dashboard, log in, sign up and account pages."],
          },
          {
            h: "How should you read anchor text?",
            p: [
              "Anchor text is the visible text of a link, and Google's guidance says it tells people and Google something about the page you're linking to. The same page asks for anchor text that is descriptive, reasonably concise, and relevant to the page that it's on and to the page it links to. Sort the CSV by anchor text to find links labelled click here or read more, bare URLs, and labels that say nothing about where they go.",
              "The extractor shows the text exactly as it stands in the HTML, which can expose markup problems the eye skips over. On the passivearray.com home page a banner link with a New badge reads NewComment Audit, because the badge and the link text sit in neighbouring elements with no space between them. The browser draws them apart, but the text in the HTML runs them together.",
              "Google also says it can use an image's alt text as anchor text when a link wraps an image. A row that shows [image] with nothing after it is a link with no text at all for readers or search engines to go on.",
            ],
          },
          {
            h: "What do the rel values mean?",
            p: [
              "The Rel column shows each link's rel attribute as written. Google's [guide to qualifying outbound links](https://developers.google.com/search/docs/crawling-indexing/qualify-outbound-links) recommends sponsored for paid and affiliate links and ugc for user generated content such as comments and forum posts, and says to use nofollow when other values don't apply and you'd rather Google not associate your site with, or crawl the linked page from, your site.",
              "The same guide says that for links within your own site you should use the robots.txt disallow rule instead. Nofollow on internal links, like the account links above, is therefore not the documented way to keep those pages from being crawled: robots.txt is, and noindex on the pages themselves is the way to keep them out of the index.",
              "The Nofollow figure in the stats counts links whose rel includes nofollow. It ignores a page wide nofollow set in the robots meta tag; the nofollow link checker reports that, along with separate counts of sponsored and ugc links.",
            ],
          },
        ],
        faq: [
          ["What counts as an internal link?", "A link to the same registrable domain, including its subdomains. A link from blog.example.com to www.example.com is counted as internal."],
          ["Why are some links missing?", "Links added by JavaScript after the page loads are not in the HTML the server sends, so they are not listed. Email, phone and in-page anchor links are left out on purpose."],
          ["Is there a limit on links?", "No. Very large pages are read up to 1.5 MB of HTML, which covers thousands of links."],
          ["Why do the stats show more links than the table?", "The stats count every link on the page, repeats included. With Remove duplicate URLs ticked the table lists each address once, which turned the 202 links on the passivearray.com home page into 110 rows. Untick the option to see every link."],
          ["Does the tool open the links it finds?", "No. It reads one page and lists its links without visiting them. To check that they work, paste the plain URL list into a status code or broken link checker."],
        ],
      },
    },
    {
      slug: "nofollow-link-checker", name: "Nofollow Link Checker", kind: "F", button: "Check links",
      lead: "Find which links on a page are nofollow, sponsored or UGC, and which pass value as normal followed links.",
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
      guide: {
        about: [
          "A link's rel attribute tells search engines how to treat it. nofollow asks them not to pass ranking credit, sponsored marks paid placements, and ugc marks links added by users in comments and forums. This tool reads every link on a page and groups them, so you can confirm a backlink you earned is followed, or that your own paid and affiliate links are labelled.",
          "It also checks for a page-wide nofollow in the robots meta tag or header, which overrides the individual links.",
        ],
        faq: [
          ["Do nofollow links have any SEO value?", "Google treats nofollow as a hint, so some may count, and they still send visitors. A natural link profile contains both kinds."],
          ["Should internal links ever be nofollow?", "Rarely. Nofollow on internal links wastes link value instead of redirecting it. Use robots.txt or noindex for pages you do not want crawled or indexed."],
          ["When must I use rel sponsored?", "On any link you were paid or compensated for, including affiliate links. Nofollow is still accepted for these, but sponsored is the precise label."],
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
      guide: {
        about: [
          "Anchor text is the clickable wording of a link. It is one of the clearest signals of what the linked page is about, for readers and for search engines. This tool collects the anchor text of every link on a page, counts how often each phrase appears and points out links that say nothing useful, such as \"click here\", or that have no text at all.",
          "Run it on your own pages to improve internal linking, and on a page that links to you to see exactly which words it used.",
        ],
        faq: [
          ["What is good anchor text?", "A few words that describe the page being linked to, written naturally. \"Our pricing plans\" is better than \"click here\", and better than a stuffed keyword phrase repeated on every page."],
          ["Can anchor text be over-optimised?", "For links from other sites, yes: a profile where most links use the same exact keyword looks manufactured. For internal links, clear and consistent descriptive text is fine."],
          ["How are image links counted?", "The image's alt text acts as the anchor text. Linked images without alt text are counted as having no text."],
        ],
      },
    },
    {
      slug: "page-word-counter", name: "Web Page Word Counter", kind: "F", button: "Count words",
      lead: "Count the words on any live web page, with reading time, main content versus full page totals and the most used terms.",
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
      guide: {
        about: [
          "This tool fetches a page and counts the words a visitor can read. It gives two totals: the main content, which leaves out menus, headers, footers and forms, and the whole page. The main content figure is the fair one for comparing an article with its competitors, because navigation text is the same on every page of a site.",
          "It also estimates reading time at 230 words a minute and lists the most frequent terms, which is a quick way to see what a page is really about.",
        ],
        faq: [
          ["How many words should a page have to rank?", "There is no minimum. The right length is whatever fully answers the search. Compare your count with the pages already ranking to see what depth searchers expect."],
          ["Why is the count lower than I expected?", "Content loaded by JavaScript after the page opens is not in the HTML that is fetched, so it is not counted. Many single-page apps show very low counts for this reason."],
          ["Does word count affect SEO?", "Not as a number. Very thin pages struggle because they rarely cover a topic, not because of a counter."],
        ],
      },
    },
    {
      slug: "text-to-html-ratio-checker", name: "Text to HTML Ratio Checker", kind: "F", button: "Check ratio",
      lead: "Measure how much of a page's HTML is visible text and how much is markup, scripts and styles.",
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
      guide: {
        about: [
          "The text to HTML ratio compares the visible words on a page with the total size of its HTML. A very low ratio means most of what the browser downloads is code: inline scripts, inline styles, deep nesting from page builders, or tracking snippets. This tool measures the ratio and breaks the HTML down so you can see where the weight is.",
          "The ratio is not a ranking factor. It is a symptom: bloated HTML is slower to download and parse, and a page with almost no text has little for a search engine to index.",
        ],
        faq: [
          ["What is a good text to HTML ratio?", "Most healthy content pages fall between 10% and 70%. Do not chase a number; use a low ratio as a prompt to look for removable code."],
          ["Does Google use text to HTML ratio?", "No. Google has said it is not a signal. Page weight and speed, which bloated HTML worsens, do matter."],
          ["How do I improve a low ratio?", "Move inline scripts and styles into external files, remove unused page builder wrappers and old tracking tags, and make sure real content is in the HTML instead of being injected later."],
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
      guide: {
        about: [
          "Search engines give extra weight to words in certain positions: the title tag, the main heading, the URL, and the opening paragraph. This tool fetches a page and checks each of those positions for your target keyword, separating an exact phrase match from a partial match where the words appear but not together.",
          "It also counts how often the phrase appears in the body and its density, so you can see both under-use and over-use. The goal is a page that mentions its topic clearly in the obvious places and then reads naturally.",
        ],
        faq: [
          ["Where should a keyword appear on a page?", "In the title tag, the H1 and the first paragraph at least. The URL, a subheading or two, the meta description and a relevant image alt text are worthwhile extras."],
          ["Do I need the exact phrase everywhere?", "No. Search engines understand variations and word order. An exact match in the title and H1 is useful; elsewhere, natural wording with the same words is enough."],
          ["What keyword density should I aim for?", "There is no target. If the phrase is over about 3% of the text, the copy probably reads as repetitive and should be loosened."],
        ],
      },
    },
    {
      slug: "on-page-seo-checker", name: "On-Page SEO Checker", kind: "F", button: "Audit page",
      lead: "Run a scored on-page SEO audit of any URL: tags, headings, content, links, images, mobile, social tags and structured data, with a fix for every issue.",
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
      guideUpdated: "December 2026 against Google Search Central documentation on title links, snippets, image SEO, crawlable links, noindex and canonicalization",
      guide: {
        about: [
          "An on-page SEO checker reviews the parts of a single page that you control directly. This audit downloads the page you enter and runs about twenty checks on it, grouped as Indexing, Title and description, Headings, Content, Images, Links, Mobile, Social and schema, and Speed. Each check is marked as passed, a warning or an error, and every warning or error comes with the change to make.",
          "The score out of 100 is weighted. A check that can keep the page out of search entirely, such as a status other than 200, a noindex directive or a missing title, carries three times the weight of a polish item like a missing lang attribute. A warning earns half its points and an error earns none. Use the score to decide what to fix first, not as a grade to chase.",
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
            h: "What each group checks",
            list: [
              "Indexing: the status code, a noindex in the meta robots tag or the X-Robots-Tag header, the canonical tag, any redirects before the page loads, and whether it is served over https.",
              "Title and description: whether a title exists, its length in characters and its width in pixels, and the length of the meta description.",
              "Headings: exactly one H1, and at least one H2 to divide the content into sections.",
              "Content: the word count of the main content, measured with navigation, header, footer, sidebars and forms stripped out, and a lang attribute on the html element.",
              "Images: whether every img element has an alt attribute, and whether each one declares width and height.",
              "Links: at least three internal links, and no links with empty anchor text.",
              "Mobile: a viewport meta tag that includes width=device-width.",
              "Social and schema: Open Graph title and image tags, and JSON-LD structured data that parses, with the types it declares.",
              "Speed: how quickly the server answered and how large the HTML document is.",
            ],
          },
          {
            h: "Which thresholds come from Google and which are rules of thumb",
            p: ["Several checks use lines this tool draws, not limits Google publishes. Knowing which is which stops you rewriting good copy to hit an arbitrary number."],
            list: [
              "Title length: the audit warns under 30 characters or over 600 pixels. Google's title link documentation says there is no limit on how long a title element can be, but the title shown in results is truncated as needed, typically to fit the device width. It also asks for distinct text in the title of each page and lists H1 headings among the sources it may draw on.",
              "Meta description length: the audit suggests 70 to 160 characters. Google's snippet documentation says there is no length limit, that the snippet is cut to fit the device, and that Google only sometimes uses the meta description, when it describes the page more accurately than the page text.",
              "Word count: 300 words is this tool's line for a warning, not a Google figure. A short page that fully answers its query can be fine.",
              "One H1: a convention this audit applies for a clear page outline. Several H1 headings earn a warning, not an error.",
              "Alt text: Google's image documentation says it uses alt text along with computer vision and the page content to understand images, and warns against filling alt attributes with keywords. Describe what the image shows.",
              "Internal links and anchor text: Google's link documentation says every page you care about should have a link from at least one other page on your site, and that for an image used as a link it takes the image's alt attribute as the anchor text.",
              "Server time and HTML size: 800 ms and about 300 KB are this tool's own lines, measured from our server. For real loading data, run a PageSpeed or Core Web Vitals check.",
            ],
          },
          {
            h: "On-page checker vs indexability checker and page comparison",
            p: [
              "This audit covers many page basics in one pass but checks each lightly. When the Indexing group shows a problem, the Indexability Checker goes deeper on that one question and also reads robots.txt for the crawler you choose. That matters because Google's noindex documentation says the page must not be blocked by robots.txt for a noindex to work, and this audit does not read robots.txt.",
              "When the audit passes but the page still ranks below a competitor, the SEO Page Comparison Tool puts your page beside theirs and lists the terms they use that you do not, along with their section headings. The audit tells you whether the basics are in place; the comparison helps you find what the content is missing.",
            ],
          },
        ],
        faq: [
          ["What is on-page SEO?", "Everything on the page itself that helps it rank: the title, headings, content, internal links, images and the technical tags that control indexing. It is the part of SEO you fully control."],
          ["Does a score of 100 mean the page will rank?", "No. It means the page has no basic on-page faults. Rankings also depend on how well the content answers the search, the site's authority and the competition."],
          ["Does this audit the whole site?", "It checks one page per run. Audit your most important templates, for example the homepage, a category page and an article, since faults usually repeat across a template."],
          ["Why does the audit find almost no content on my page?", "It reads the HTML your server sends and does not run JavaScript. If a JavaScript framework builds the page in the browser, the downloaded HTML may hold little more than an empty container. The Text-Only Page Viewer shows that initial HTML as plain text, and the Raw HTML Content Checker tests whether your key phrases are in it."],
          ["Why is my canonical marked as a warning?", "Either the page has no canonical tag, or the tag points to a different address. With no tag, Google chooses the canonical itself. A canonical pointing elsewhere is right on a duplicate page, but on a page you want to rank it asks search engines to index the other address instead."],
        ],
      },
    },
    {
      slug: "seo-page-comparison", name: "SEO Page Comparison Tool", kind: "F", button: "Compare pages",
      lead: "Put your page beside a competitor's and compare titles, word counts, headings, links, images and schema side by side.",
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
      guide: {
        about: [
          "When a competitor outranks you for a search, the fastest way to see why is to put the two pages next to each other. This tool fetches both and compares the on-page facts: title and description lengths, heading counts, word count, images, links, structured data, response time and page size.",
          "Below the table it lists terms the other page uses repeatedly that your page never mentions, and the competitor's section headings. Those two lists usually reveal subtopics you have not covered.",
        ],
        faq: [
          ["Which competitor should I compare against?", "The page that ranks in the top three for the exact search you want. Compare page to page for the same query; comparing against a homepage tells you little."],
          ["Should I match the competitor's word count?", "Only if the extra words cover things searchers want. Use the missing terms and their headings to find real gaps instead of padding."],
          ["Does this compare backlinks?", "No. It compares what is on the two pages. Authority from links is a separate factor that a page comparison cannot see."],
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
      guide: {
        about: [
          "Every page should have a title and meta description of its own. When several pages share them, search engines have a harder time telling the pages apart, and searchers see identical results with no reason to pick one. This tool fetches a list of pages, or the pages in a sitemap, and groups any that share a title or description.",
          "Duplicates usually come from templates: category pages that all use the site name as the title, paginated lists, or a default description set once in the CMS and never overridden.",
        ],
        faq: [
          ["Are duplicate titles a penalty?", "No, there is no penalty. They are a missed opportunity: each page loses its chance to target its own search, and Google is more likely to rewrite the titles for you."],
          ["How do I fix duplicate titles on paginated pages?", "Add the page number to the title, for example \"Blog, page 2\", or leave them and make sure each paginated page has a self-referencing canonical."],
          ["Can I check a whole site?", "Each run checks up to 40 pages. For a larger site, run it once per sitemap section or per template type."],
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
      guide: {
        about: [
          "Meta tags sit in the head of an HTML page and describe it to browsers, search engines and social networks. This generator builds the set every page needs: the character set and viewport that make it render correctly, the title and description shown in search results, the robots and canonical tags that control indexing, and the Open Graph and Twitter tags that create link previews.",
          "Fill in the fields and copy the block into your page's head. The checks underneath warn about lengths that will be cut off and choices, such as noindex, that keep a page out of search.",
        ],
        faq: [
          ["Which meta tags matter for SEO?", "The title tag, meta description, robots and canonical. The meta keywords tag is ignored by Google and Bing and is left out of this generator on purpose."],
          ["Where do meta tags go?", "Inside the <head> element of the page, before the closing </head> tag. The charset tag should come first."],
          ["Do I need Open Graph tags?", "They are not used for ranking, but without them Facebook, LinkedIn, WhatsApp and others guess the preview for your link, often badly."],
        ],
      },
    },
    {
      slug: "title-tag-generator", name: "Title Tag Generator", kind: "AI", button: "Generate titles",
      lead: "Generate title tag options for a page from its keyword and brand, each measured against Google's length limits.",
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
      guide: {
        about: [
          "A title tag has two jobs: tell search engines what the page is about, and persuade a person scanning results to click. This generator combines your keyword, brand and an optional benefit into title patterns that suit the page type, then measures each one in characters and pixels so you can see which will fit in Google without being cut.",
          "Treat the output as a starting point. The best title is specific to the page, puts the main topic first, and is not reused anywhere else on the site.",
        ],
        faq: [
          ["Should the brand name go in the title tag?", "Usually at the end, after a separator. Put it first only on the homepage or when the brand is the reason people click."],
          ["Should I add the year to a title?", "Only when the content is updated every year and searchers care about freshness, such as product roundups. A stale year in a title does more harm than no year."],
          ["Can two pages have the same title?", "Avoid it. Each page should target its own search, and a unique title is how you tell both search engines and searchers which is which."],
        ],
      },
    },
    {
      slug: "meta-description-generator", name: "Meta Description Generator", kind: "AI", button: "Generate descriptions",
      lead: "Write meta description options for a page from a few facts about it, each checked against the length Google shows.",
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
      checkedOn: "2026-12-20",
      guideUpdated: "December 2026 against Google Search Central documentation on meta descriptions and snippets",
      guideSources: [
        { name: "Google Search Central: How to write meta descriptions", url: "https://developers.google.com/search/docs/appearance/snippet" },
      ],
      guide: {
        about: [
          "A meta description is the short summary of a page written into its HTML head, and Google sometimes shows it as the snippet under the result. This generator takes the page's main keyword, an optional brand name, a one line summary of what the page offers and a call to action, then writes several descriptions to choose from, each with its length and a fit check.",
          "When the AI writer is available, it is asked for six descriptions of 120 to 158 characters that use the keyword once, state only what your summary says and end with your call to action. Template versions built from the same facts are always added: six when you describe the page, three when you leave that box empty. Duplicates are removed, so you see up to 12 options.",
          "The Fits column marks anything over 160 characters as Too long and anything under 70 as Short. Those are this tool's working thresholds, since Google sets no length limit of its own.",
        ],
        how: [
          "Enter the Main keyword or topic the way a searcher would type it, such as standing desk for small spaces.",
          "Describe the page in What the page offers with facts rather than adjectives: numbers, named features, what was tested or what is included.",
          "Add a Brand name if you want it in some versions, and pick the Call to action that matches what the page lets people do.",
          "Press Generate descriptions and read each option against the page. Drop any claim the page does not back up.",
          "Polish your favourite so it reads naturally, paste it into your CMS's meta description field, and download the CSV to keep the alternatives.",
        ],
        sections: [
          {
            h: "How long should a meta description be?",
            p: [
              "There is no required length. Google's documentation on [writing meta descriptions](https://developers.google.com/search/docs/appearance/snippet) says there is no limit on how long one can be, but the snippet is truncated in search results as needed, typically to fit the device width. In practice about 150 to 160 characters usually shows in full on a desktop result, and less on a narrow phone, which is why this tool marks anything over 160 as Too long.",
              "Use that as a reason to put the important words first, not as a target to fill. Place the facts that earn the click early, so a cut on mobile costs you only the call to action. The table shows template output for the tool's own example: keyword standing desk for small spaces, summary 12 compact desks tested for stability, noise and price, and call to action Read the guide.",
            ],
            table: {
              head: ["Description", "Characters", "Fits"],
              rows: [
                ["Looking for a standing desk for small spaces? 12 compact desks tested for stability, noise and price. Read the guide.", "117", "Yes"],
                ["12 compact desks tested for stability, noise and price. Find the right standing desk for small spaces without the guesswork. Read the guide.", "140", "Yes"],
                ["Compare your options for standing desk for small spaces. 12 compact desks tested for stability, noise and price. Clear, current and free to use. Read the guide.", "160", "Yes, at the limit"],
                ["Standing desks reviewed. Read the guide.", "40", "Short"],
              ],
            },
            after: [
              "The last line is a hand written example, not generator output. At 40 characters it says almost nothing about the page, which gives Google little reason to prefer it over a sentence taken from the page itself.",
            ],
          },
          {
            h: "Will Google use the meta description I write?",
            p: [
              "Not always. Google says snippets are primarily created from the page content itself, and that it uses the meta description when that gives searchers a more accurate summary than text taken from the page. Because snippets are chosen to suit each search, one page can show your description for one query and a sentence from its body for another.",
              "You improve the odds by describing the specific page accurately. Google asks for a unique description on each page, says identical or similar descriptions across a site are not helpful, and warns that descriptions made of long strings of keywords give users no clear idea of the page. For large database driven sites it encourages descriptions generated from page specific data, such as price, size or author, which is the approach this generator's templates take.",
              "The same Google page explains how to show less: the nosnippet and max-snippet robots meta tags, and the data-nosnippet attribute for keeping parts of a page out of snippets.",
            ],
          },
          {
            h: "Writing a description that earns the click",
            p: [
              "Lead with the answer to the search. For a comparison page, say how many options and what was compared; for a service page, say what, where and for whom. Use the keyword once so the searcher can see the page matches; repeating it adds nothing.",
              "Make every claim true for the page. A description that promises a free quote on a page with no quote form, or 12 desks on a page that reviews 10, sends people straight back to the results. The generator only works from the facts you type, and the AI is told to use only your summary, but read every option before you publish it.",
              "Edit for grammar. The templates drop your keyword into fixed sentences, so a keyword without an article can read awkwardly, as in Everything you need to know about standing desk for small spaces. Fix such lines by hand rather than bending the keyword to suit a template.",
            ],
          },
        ],
        faq: [
          ["Should the keyword be in the meta description?", "Yes, once and naturally, so a searcher can see the page matches what they typed. Repeating it does not help, and Google warns that strings of keywords give users no clear idea of what the page is about."],
          ["Can I use the same description on several pages?", "No. Google's guidance says identical or similar descriptions across a site are not helpful when pages appear in results. Write one for each page, and if time is short, start with the home page and your most visited URLs."],
          ["Why does Google show different text from my meta description?", "Google builds most snippets from the page content and picks the text that best fits each search. It uses your description when it judges that more accurate, so an accurate, page specific description is the main lever you have."],
          ["Is it fine to use AI written meta descriptions?", "Yes, if a person checks them. Google encourages generating descriptions programmatically where writing each by hand is impractical, as long as they are readable, varied and specific to the page. Check every claim before you publish."],
          ["What makes a meta description effective?", "It says what is on this particular page, includes a specific fact or number, matches what the searcher wants and ends with a clear next step. Vague text that could describe any page gives Google little reason to show it."],
        ],
      },
    },
    {
      slug: "viewport-meta-tag-checker", name: "Viewport, Language and Charset Checker", kind: "F", button: "Check head tags",
      lead: "Confirm a page has a correct viewport meta tag, language attribute and character set, the three head basics mobile indexing depends on.",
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
      guide: {
        about: [
          "Three small tags decide whether a page displays correctly before any content is considered. The viewport meta tag tells phones to use their real width instead of pretending to be a desktop screen. The lang attribute names the page's language. The charset declaration tells the browser how to decode the text. This tool fetches a page and checks all three.",
          "Google indexes the mobile version of pages, so a missing or wrong viewport tag affects how the whole page is evaluated, not only how it looks on a phone.",
        ],
        faq: [
          ["What is the correct viewport meta tag?", "<meta name=\"viewport\" content=\"width=device-width, initial-scale=1\">. That is all most sites need."],
          ["Does the lang attribute affect SEO?", "Google works out language from the content, so it is not a ranking signal there. Bing uses it, and screen readers depend on it to choose the right pronunciation."],
          ["Why does charset placement matter?", "Browsers decide how to decode a page from the first 1024 bytes. A charset tag after that point can be missed, which shows as garbled characters."],
        ],
      },
    },
  ]);
})(typeof module === "object" && module.exports ? require("../kit.js") : window.PA);
