/* SEO suite: calculators and Search Console export tools. Contract in seo-suite/README.md. */
(function (PA) {
  "use strict";
  var fmt = PA.fmt, num = PA.num;
  var money = function (n, cur) { return (cur || "$") + fmt(n, Math.abs(n) < 100 ? 2 : 0); };
  var safe = function (a, b) { return b ? a / b : 0; };
  var CURVE = "28, 15, 10, 7, 5, 4, 3, 2.5, 2, 1.8";
  var CURVE_HINT = "illustrative assumption, positions 1 to 10, replace with your own";
  function curve(text) { var c = String(text || "").split(/[\s,;]+/).map(function (x) { return num(x, NaN); }).filter(function (x) { return !isNaN(x) && x >= 0; }); return c.length ? c : CURVE.split(",").map(Number); }
  function ctrAt(c, pos) { pos = Math.round(pos); return pos >= 1 && pos <= c.length ? c[pos - 1] : pos > c.length ? Math.max(0.2, c[c.length - 1] * Math.pow(0.8, pos - c.length)) : 0; }

  var GSC_SAMPLE = "Top queries,Clicks,Impressions,CTR,Position\nnorthfield wallets,420,610,68.85%,1.1\nleather wallet,95,9800,0.97%,8.4\nslim leather wallet,130,4100,3.17%,5.2\nhandmade leather wallet,88,1500,5.87%,3.3\nbest leather wallets for men,22,7400,0.3%,11.6\nminimalist wallet,41,12500,0.33%,13.8\nnorthfield goods,210,300,70%,1\ncard holder wallet,36,5200,0.69%,9.7\nfull grain leather wallet,57,1900,3%,4.8\nwallet repair,12,2600,0.46%,15.2\nleather wallet care,18,880,2.05%,6.1\nrfid wallet,9,6900,0.13%,18.4\nbifold wallet leather,44,3300,1.33%,7.5\nhow to clean a leather wallet,31,2100,1.48%,6.9\nnorthfeild wallets,14,22,63.64%,1\nvegetable tanned leather,7,4800,0.15%,22.5\nwallet gift for him,16,3900,0.41%,12.1\nmoney clip wallet,11,2700,0.41%,10.3\nleather wallet uk,64,1400,4.57%,3.9\npersonalised leather wallet,26,3100,0.84%,9.1\nslim wallet,19,8800,0.22%,16.7\nwhat is full grain leather,8,5600,0.14%,19.9";
  var GSC_FIELDS = [
    { id: "file", label: "Queries.csv from a Search Console export", type: "file", accept: ".csv,.tsv,.txt" },
    { id: "paste", label: "Or paste the rows", hint: "query, clicks, impressions, CTR, position", type: "textarea", rows: 5, placeholder: "Top queries,Clicks,Impressions,CTR,Position\nleather wallet,95,9800,0.97%,8.4" },
  ];
  /* "8,4" -> 8.4, "1.234,5" -> 1234.5, "1,234" -> 1234: a comma followed by one or two final digits is a decimal mark. */
  function gscNum(s) {
    s = String(s == null ? "" : s).replace(/[\s%$€£]/g, "");
    s = /^-?[\d.]*\d,\d{1,2}$/.test(s) ? s.replace(/\./g, "").replace(",", ".") : s.replace(/,/g, "");
    var n = parseFloat(s);
    return isNaN(n) ? 0 : n;
  }
  /* Clicks and impressions are whole numbers, so "20.000" or "1.234.567" is a thousands-grouped integer. */
  function gscCount(s) { var t = String(s == null ? "" : s).replace(/\s/g, ""); return /^\d{1,3}(\.\d{3})+$/.test(t) ? Number(t.replace(/\./g, "")) : gscNum(t); }
  /* Reads a Search Console queries export into [{ q, clicks, impr, ctr (0..100), pos (null when the file has no Position column) }].
     Falls back to column order when headers are localised, and keeps the first line as data when it has no header. */
  function gsc(v) {
    var text = (v.file && v.file.text) || v.paste || "";
    if (!text.trim()) throw new Error("Upload Queries.csv from a Search Console performance export, or paste its rows.");
    var all = PA.csvParse(text), head = (all[0] || []).map(function (x) { return String(x).trim(); }), low = head.map(function (x) { return x.toLowerCase(); });
    var at = function (names) { var k = PA.col(head, names); return k === null ? -1 : low.indexOf(k); };
    var isNum = function (s) { return /^-?[\d.,\s]*\d[\d.,\s]*$/.test(String(s == null ? "" : s).trim()); };
    var iq = at(["top queries", "query", "queries", "keyword"]), ic = at(["clicks"]), ii = at(["impressions"]), ip = at(["position"]), body = all.slice(1);
    if (ic < 0 || ii < 0) { iq = 0; ic = 1; ii = 2; ip = head.length < 5 ? -1 : 4; if (isNum(head[1]) && isNum(head[2])) body = all; }
    if (iq < 0) iq = 0;
    var rows = body.map(function (r) { var c = gscCount(r[ic]), i = gscCount(r[ii]); return { q: String(r[iq] || "").trim(), clicks: c, impr: i, ctr: i ? (c / i) * 100 : 0, pos: ip < 0 ? null : gscNum(r[ip]) }; }).filter(function (r) { return r.q && r.impr > 0; });
    if (!rows.length) throw new Error("No rows with impressions were found. The file needs a query column followed by clicks, impressions, CTR and position.");
    return rows;
  }
  var GSC_NOTE = "In Search Console open Performance, set the date range, choose Export, then Download CSV. The zip contains Queries.csv. Exports hold up to 1,000 rows.";

  function checklist(groups) {
    var fields = [], n = 0;
    groups.forEach(function (g) { g[1].forEach(function (item) { fields.push({ id: "c" + (++n), label: g[0] + ": " + item, type: "checkbox", value: false }); }); });
    return fields;
  }
  function checklistRun(fields, file) {
    return function (v) {
      var done = fields.filter(function (f) { return v[f.id]; }), left = fields.filter(function (f) { return !v[f.id]; });
      var byGroup = {};
      fields.forEach(function (f) { var g = f.label.split(": ")[0]; byGroup[g] = byGroup[g] || [0, 0]; byGroup[g][1]++; if (v[f.id]) byGroup[g][0]++; });
      return [
        { stats: [["Done", done.length + " of " + fields.length], ["Progress", PA.pct(done.length, fields.length, 0)], ["Remaining", left.length]] },
        { title: "Progress by section", bars: Object.keys(byGroup).map(function (g) { return [g, byGroup[g][0], byGroup[g][0] + " of " + byGroup[g][1]]; }) },
        { title: "Still to do", code: left.length ? left.map(function (f) { return "[ ] " + f.label; }).join("\n") : "Everything is ticked.", download: file },
        { note: "Ticks are not saved. Download the remaining list before you close the page." },
      ];
    };
  }
  var AUDIT = checklist([
    ["Crawling", ["robots.txt loads with status 200 and does not block pages that should rank", "The XML sitemap is listed in robots.txt and submitted in Search Console", "The sitemap contains only indexable URLs that answer 200", "No important page is more than three or four clicks from the homepage", "Internal links point straight to final URLs with no redirect hops", "No broken internal links (4xx or 5xx)"]],
    ["Indexing", ["Search Console page indexing report reviewed for excluded pages that should be indexed", "No accidental noindex tags or X-Robots-Tag headers", "Each page has one self-referencing canonical tag", "Only one of http/https and www/non-www resolves; the rest redirect with a 301", "Missing pages return a real 404 or 410 status, not a 200", "Parameter and filter URLs are canonicalised or kept out of the index"]],
    ["On-page", ["Every page has a unique title tag that fits in results", "Every page has a unique meta description", "Each page has one H1 that states its topic", "Headings follow a logical order", "Images have descriptive alt text", "URLs are short, lower-case and readable"]],
    ["Content", ["Each page targets one main search intent", "No two pages compete for the same query", "Thin or duplicated pages are improved, merged or removed", "Author, dates and sources are shown where they matter", "Key pages have been reviewed and updated in the last year"]],
    ["Speed and mobile", ["Core Web Vitals pass for most URLs in Search Console", "The viewport meta tag is set and the layout works on a phone", "Images are compressed, sized and lazy-loaded below the fold", "Text is compressed with gzip or Brotli", "Unused scripts and third-party tags are removed"]],
    ["Structured data and security", ["Structured data matches visible content and passes the Rich Results Test", "Organization or LocalBusiness markup is on the homepage", "Breadcrumb markup is on deep pages", "The whole site is served over HTTPS with a valid certificate", "No mixed content warnings"]],
    ["Links and local", ["Backlink profile reviewed in Search Console links report", "Lost pages with backlinks are redirected to the closest live page", "Business name, address and phone match across the site and listings", "Google Business Profile is claimed and complete (local businesses)"]],
  ]);
  var MIGRATION = checklist([
    ["Before launch", ["Crawl the old site and save the full list of URLs", "Export top pages and queries from Search Console and analytics as a baseline", "Export the list of pages with backlinks", "Map every old URL to its closest new URL, one to one", "Write the redirects as single-hop 301s and test them on staging", "Keep titles, descriptions, headings and body copy unless there is a reason to change them", "Check canonical tags, hreflang and structured data on the new templates", "Block the staging site from indexing with a password, not only robots.txt", "Prepare the new XML sitemap", "Lower DNS TTL a day or two before a host or domain change"]],
    ["Launch day", ["Remove the staging password and any noindex tags", "Check robots.txt on the live site does not disallow everything", "Put the redirects live and test a sample from every section", "Confirm the homepage and key pages answer 200 over HTTPS", "Submit the new sitemap in Search Console", "For a domain change, use the Change of Address tool in Search Console", "Confirm analytics and tag tracking fire on the new site", "Update internal links so they do not rely on redirects"]],
    ["After launch", ["Crawl the old URL list and confirm each ends on a 200 page in one hop", "Watch Search Console for 404s and server errors daily for two weeks", "Compare indexed page counts and clicks against the baseline weekly", "Ask the most valuable linking sites to update their links", "Update the URL in Google Business Profile, social profiles and ads", "Keep the redirects in place for at least a year, ideally permanently", "Keep the old domain registered"]],
  ]);

  PA.add("calc", [
    {
      slug: "search-console-export-analyzer", name: "Search Console Export Analyzer", kind: "C", button: "Analyze export",
      lead: "Upload a Search Console Queries.csv export to find striking-distance keywords, low click-through page-one queries and totals. Free, runs in your browser.",
      fields: GSC_FIELDS.concat([{ id: "from", label: "Striking distance from position", type: "number", value: 8, half: true, min: 1 }, { id: "to", label: "to position", type: "number", value: 20, half: true, min: 1 }]),
      test: { file: { name: "Queries.csv", text: GSC_SAMPLE } },
      example: { paste: GSC_SAMPLE },
      privacy: "Runs in your browser. Your export is not uploaded anywhere.",
      run: function (v) {
        var rows = gsc(v), from = num(v.from, 8), to = Math.max(from, num(v.to, 20));
        var clicks = rows.reduce(function (a, r) { return a + r.clicks; }, 0), impr = rows.reduce(function (a, r) { return a + r.impr; }, 0);
        var noPos = rows[0].pos === null, wpos = safe(rows.reduce(function (a, r) { return a + r.pos * r.impr; }, 0), impr);
        var totals = { stats: [["Queries", fmt(rows.length)], ["Clicks", fmt(clicks)], ["Impressions", fmt(impr)], ["Overall CTR", PA.pct(clicks, impr, 2)], ["Average position", noPos ? "n/a" : wpos.toFixed(1), "weighted by impressions"]] };
        if (noPos) return [totals, { note: "This file has no Position column, so striking distance and page-one click-through cannot be worked out. Export the Queries table from the Performance report with Average position switched on." }, { note: GSC_NOTE }];
        var strike = rows.filter(function (r) { return r.pos >= from && r.pos <= to; }).sort(function (a, b) { return b.impr - a.impr; });
        var median = function (a) { a = a.slice().sort(function (x, y) { return x - y; }); return a.length % 2 ? a[(a.length - 1) / 2] : (a[a.length / 2 - 1] + a[a.length / 2]) / 2; };
        var top10 = rows.filter(function (r) { return r.pos <= 10; }), med = top10.length ? median(top10.map(function (r) { return r.ctr; })) : 0;
        var low = top10.filter(function (r) { return r.impr >= 100 && r.ctr < med / 2; }).sort(function (a, b) { return b.impr - a.impr; });
        var row = function (r) { return [r.q, fmt(r.clicks), fmt(r.impr), r.ctr.toFixed(2) + "%", r.pos.toFixed(1)]; };
        var head = ["Query", "Clicks", "Impressions", "CTR", "Position"];
        return [
          totals,
          { title: "Striking distance: positions " + from + " to " + to, csv: "striking-distance.csv", table: { head: head, rows: strike.map(row) }, empty: "No queries in that position range.", note: "These already rank just off the top spots. Improving the page that ranks is usually faster than starting a new one." },
          { title: "Low click-through on page one", csv: "low-ctr.csv", table: { head: head, rows: low.map(row) }, empty: "No page-one queries with unusually low click-through.", note: "Page-one queries with at least 100 impressions and a CTR under half your own page-one median (" + med.toFixed(2) + "%). Review the title and description for these." },
          { note: GSC_NOTE },
        ];
      },
      guideUpdated: "December 2026 against Google Search Console Help (the Performance report, its dimensions and data groupings, exporting report data, and how clicks, impressions and position are counted), the Search Central blog post on performance data filtering and limits (October 2022) and the Search Central post introducing the branded queries filter (November 2025)",
      guide: {
        about: [
          "The Search Console Export Analyzer is a free Passive Array tool, with no sign-up, that turns the Queries.csv file from a Google Search Console performance export into two work lists. The first lists striking-distance queries, whose average position falls between 8 and 20 by default. The second lists page-one queries whose click-through rate is under half your own page-one median. Above the lists, the tool totals queries, clicks, impressions, overall click-through rate and an impression-weighted average position. The file is read in your browser and is not uploaded anywhere.",
          "Search Console Help defines the numbers in the file. A click is counted when someone clicks through from Google Search to a page outside Google, and an impression when your site appears in the results. Click-through rate (CTR) is clicks divided by impressions. Position is the topmost position held by a link to your site, where 1 is the top, averaged over all the searches in the date range.",
          "The low click-through threshold in the Search Console Export Analyzer is relative to your own data: half the median CTR of your page-one queries. It is not an industry benchmark, because click-through varies widely with the type of search and with what else appears on the results page, so the fairest comparison is with your own rows.",
        ],
        how: [
          "In Google Search Console, open the Performance report for web search, set the date range and any filters you want, then choose Export and Download CSV. Search Console Help says an export keeps the filters and grouping you applied and is truncated to 1,000 rows of representative examples. Unzip the download and keep Queries.csv.",
          "Choose that file under Queries.csv from a Search Console export, or paste rows into Or paste the rows. Keep the header line if you have it. Rows pasted without one are recognised too: when the second and third cells of the first line are numbers, that line is read as data, with the columns taken in the order query, clicks, impressions, CTR, position. Rows copied from Google Sheets or Excel work, because commas, tabs and semicolons are all recognised as separators.",
          "Change Striking distance from position and to position if 8 to 20 does not suit your site. Both ends of the range are included.",
          "Press Analyze export, or press Try an example first to load a 22-row sample export. Read the five figures at the top, then the striking-distance table and the low click-through table.",
          "Download each table with its CSV button and work through it page by page, starting from the rows with the most impressions.",
        ],
        sections: [
          {
            h: "What do the striking-distance and low click-through lists show?",
            p: [
              "The striking-distance list shows every query whose average position falls inside your range, 8 to 20 unless you change it, sorted with the most impressions first. The low click-through list shows queries at position 10 or better with at least 100 impressions and a CTR below half the median of all page-one rows in your file; that median is printed in the note under the second table. A query at position 8 to 10 meets both tests, so it can appear in both lists.",
              "The built-in example, a made-up leather goods shop with 22 queries, shows what the output looks like. The totals are 1,378 clicks from 89,412 impressions, an overall CTR of 1.54% and an average position of 12.5. Eleven queries fall in striking distance, led by minimalist wallet with 12,500 impressions at position 13.8. The page-one median CTR is 3.00%, so the low click-through threshold is 1.50%, and five queries fall under it, led by leather wallet with 9,800 impressions and a 0.97% CTR at position 8.4. Leather wallet is in both lists.",
              "For a striking-distance query, improving the page that already ranks is usually quicker than writing a new one. Queries.csv has no page column, so filter the Search Console report by the query and open the Pages tab to find that page. Then check that the page answers the query directly, covers what people searching it need, and has internal links from related pages.",
              "For a low click-through query, search it yourself and look at your result as a searcher would: is the title the one you wrote, does the description answer the question, and what else on the results page is drawing the clicks? Rewriting the title and meta description is the usual fix.",
              "Branded queries often sit at position 1 with very high click-through and pull the median up. To judge non-brand queries on their own, run the file through the Brand vs Non-Brand Traffic Splitter first and analyze its non-brand list here, or apply the branded queries filter that Google added to the Search Console Performance report on November 20, 2025 before you export. Google says that filter is decided by an AI-assisted system and is offered only to top-level properties with enough queries and impressions.",
            ],
          },
          {
            h: "Why do the totals not match Search Console?",
            p: [
              "The totals in the Search Console Export Analyzer are lower than the Search Console chart because the export holds at most 1,000 rows. Search Console Help calls those rows representative examples of your data and notes that the totals shown in the report include the truncated rows. Anonymised queries widen the gap: a Search Central post from October 19, 2022 explains that queries not issued by more than a few dozen users over a two to three month period never appear as rows, and Search Console Help says they are still counted in chart totals unless a query filter is applied.",
              "Search Console Help also says chart totals can differ from table totals because of differences in aggregation, by property or by page. And the Average position figure here is weighted by impressions across the rows in your file, so it will not equal the average on the Search Console chart.",
              "If you need more than 1,000 queries, the same October 2022 post says the Search Console API can return up to 50,000 rows per day per site per search type, and Search Console Help says the most complete list of queries comes from bulk data exports.",
            ],
          },
          {
            h: "What can the Search Console Export Analyzer not do?",
            p: [
              "The Search Console Export Analyzer sorts one export with fixed, visible rules and adds no data of its own. Use the Search Console interface to investigate a single query, and this analyzer to triage the whole export into CSV files you can hand to a colleague instead of a set of filter instructions. The analyzer has these limits:",
            ],
            list: [
              "It reads one file at a time, so it cannot compare two date ranges. Run it again on a fresh export a few weeks after you change a page, with the same length of date range, to see whether the queries you worked on have left the striking-distance list.",
              "It sees queries, not pages, because Queries.csv has no page column. Use the Search Console interface to see which page ranks for a query, or to filter by country or device.",
              "It recalculates CTR from clicks and impressions, so the CTR column in your file is not read.",
              "It needs the Position column for both lists. An export without one gets totals only: the five figures, with Average position shown as n/a, and a note where the two tables would be.",
              "It can only analyze what the export contains. Rows with no impressions are dropped, and queries Search Console left out of the 1,000 rows, anonymised queries included, cannot be analyzed.",
            ],
          },
        ],
        faq: [
          ["Where do I get the file?", GSC_NOTE],
          ["What is a striking-distance keyword?", "A striking-distance keyword is a query where your page ranks close to the top results but not in them, commonly taken as average positions 8 to 20. The range is a convention, not a Google term; adjust it in the two fields. Both ends of the range are included."],
          ["Is average position reliable?", "Average position is a guide, not an exact rank. Each row's position averages the topmost spot your site held across many searches in the date range, mixing countries, devices and days. A query at 9.6 may have ranked 4 for some searches and 20 for others."],
          ["Can I use an export with headings in another language or decimal commas?", "Yes. Headings the tool does not recognise fall back to column order: query, clicks, impressions, CTR, position. Decimal commas are understood too: a comma followed by one or two final digits is read as the decimal mark, so a position written 8,4 is read as 8.4 and 1.234,5 as 1234.5, while 1,234 is still read as a thousands separator."],
          ["Why is the low click-through table empty?", "The low click-through table is empty when no page-one query has 100 impressions or more, or when none falls below half your page-one median, which is common on small or very branded sites. If the table is missing altogether rather than empty, the file has no Position column, and the tool shows totals instead of guessing positions."],
        ],
      },
    },
    {
      slug: "brand-vs-non-brand-traffic-splitter", name: "Brand vs Non-Brand Traffic Splitter", kind: "C", button: "Split traffic",
      lead: "Split a Search Console queries export into branded and non-branded clicks, impressions and CTR using your own brand terms, and download each list as CSV.",
      fields: GSC_FIELDS.concat([{ id: "brand", label: "Brand terms", hint: "comma separated, include misspellings", type: "text", placeholder: "northfield, northfeild" }]),
      test: { file: { name: "Queries.csv", text: GSC_SAMPLE }, brand: "northfield, northfeild" },
      example: { paste: GSC_SAMPLE, brand: "northfield, northfeild" },
      privacy: "Runs in your browser. Your export is not uploaded anywhere.",
      run: function (v) {
        var terms = v.brand.toLowerCase().split(",").map(function (x) { return x.trim(); }).filter(Boolean);
        if (!terms.length) throw new Error("Enter at least one brand term, for example your company name.");
        var rows = gsc(v), B = [], N = [];
        rows.forEach(function (r) { var q = r.q.toLowerCase(), q2 = q.replace(/\s+/g, ""); (terms.some(function (t) { return q.indexOf(t) > -1 || q2.indexOf(t.replace(/\s+/g, "")) > -1; }) ? B : N).push(r); });
        var sum = function (a, k) { return a.reduce(function (s, r) { return s + r[k]; }, 0); };
        var bc = sum(B, "clicks"), nc = sum(N, "clicks"), bi = sum(B, "impr"), ni = sum(N, "impr");
        var row = function (r) { return [r.q, fmt(r.clicks), fmt(r.impr), r.ctr.toFixed(2) + "%", r.pos === null ? "n/a" : r.pos.toFixed(1)]; }, head = ["Query", "Clicks", "Impressions", "CTR", "Position"];
        var byClicks = function (a, b) { return b.clicks - a.clicks; };
        return [
          { stats: [["Brand clicks", fmt(bc), PA.pct(bc, bc + nc) + " of clicks"], ["Non-brand clicks", fmt(nc), PA.pct(nc, bc + nc) + " of clicks"], ["Brand CTR", PA.pct(bc, bi, 2)], ["Non-brand CTR", PA.pct(nc, ni, 2)], ["Brand queries", B.length + " of " + rows.length]] },
          { title: "Share of clicks", bars: [["Brand", bc, fmt(bc)], ["Non-brand", nc, fmt(nc)]] },
          { title: "Non-brand queries", csv: "non-brand-queries.csv", table: { head: head, rows: N.sort(byClicks).map(row) }, empty: "No non-brand queries." },
          { title: "Brand queries", csv: "brand-queries.csv", table: { head: head, rows: B.sort(byClicks).map(row) }, empty: "No queries matched your brand terms." },
        ];
      },
      guideUpdated: "December 2026 against the Google Search Central blog (branded queries filter, November 20, 2025, updated March 11, 2026; performance data filtering and limits, October 2022)",
      guide: {
        about: [
          "The Brand vs Non-Brand Traffic Splitter is a free Passive Array tool that divides a Google Search Console queries export into branded queries, which contain your brand name, and non-branded queries, which do not. It totals clicks, impressions and click-through rate (CTR) for each side and lists every query on each side.",
          "Branded and non-branded search measure different things. Branded searches come from people who already know the business, so a campaign, a press mention or word of mouth can lift branded clicks while non-branded traffic, the part SEO work wins from new visitors, stands still. Splitting the two shows which side moved.",
          "A query counts as branded when it contains any of your brand terms, compared in lower case and also with all spaces removed, so the term \"northfield\" matches \"north field wallets\". The results show brand and non-brand clicks with each side's share of clicks, brand CTR and non-brand CTR (clicks / impressions), the number of brand queries, a share-of-clicks chart, and two tables, Non-brand queries and Brand queries, sorted by clicks, each with a CSV download.",
        ],
        how: [
          "To use the Brand vs Non-Brand Traffic Splitter, open the Performance report in Google Search Console, set the date range, choose Export, then Download CSV. The zip contains Queries.csv.",
          "Upload Queries.csv, or paste its rows: query, clicks, impressions, CTR and position.",
          "Enter your Brand terms, separated by commas: the business name, product names only you sell, and common misspellings.",
          "Click Split traffic and read the brand and non-brand totals.",
          "Scan the Non-brand queries table for any brand variant you missed, add it to Brand terms and split again. Download each list as a CSV file to keep it.",
        ],
        sections: [
          {
            h: "What does the sample Search Console export show?",
            p: ["The tool's sample export holds 22 queries with 1,378 clicks for a leather wallet shop. With the brand terms \"northfield, northfeild\", the Brand vs Non-Brand Traffic Splitter finds 3 brand queries with 644 clicks (46.7% of clicks) and 19 non-brand queries with 734 clicks (53.3%). Brand CTR is 69.10% and non-brand CTR is 0.83%.", "Brand queries earned almost half the clicks from 932 of the export's 89,412 impressions, about 1%. The non-brand list shows how new visitors find the shop, led by \"slim leather wallet\" (130 clicks) and \"leather wallet\" (95 clicks). Leaving out the misspelling shows why it belongs in the brand terms:"],
            list: ["Terms \"northfield, northfeild\": 644 brand clicks from 3 of 22 queries, non-brand CTR 0.83%.", "Term \"northfield\" only: 630 brand clicks from 2 of 22 queries. The 14 clicks from \"northfeild wallets\" count as non-brand, and non-brand CTR rises to 0.85%."],
          },
          {
            h: "How do you use a brand and non-brand split in SEO reporting?",
            p: ["Report the two sides separately and judge SEO work mainly on the non-branded side. Branded queries usually rank first because the searcher wants that business, so mixing them in lifts the average CTR and hides weak titles and descriptions: in the sample, branded CTR is 69.10% against 0.83% for non-branded. Track how each side changes from one period to the next:"],
            list: ["Compare like-for-like date ranges, for example this month against the same month last year, to remove seasonality.", "Use the Non-brand queries list to pick pages to improve: high impressions with a low CTR point to titles and descriptions worth rewriting.", "Build a CTR by position curve without brand queries in the CTR Curve Builder on Passive Array: enter the same brand terms in its Brand terms to exclude field."],
          },
          {
            h: "Does Search Console have its own branded queries filter?",
            p: ["Yes. Google announced a branded queries filter for the Search Console Performance report on November 20, 2025, and on March 11, 2026 said it was available to all eligible sites. Google classifies queries with \"an internal, AI-assisted system\", not with a regular expression, and says some queries may occasionally be misidentified. The filter works only for top-level properties with enough queries and impressions, and the Insights report shows the branded and non-branded split of clicks.", "The Brand vs Non-Brand Traffic Splitter is the alternative when the filter is not available, for a URL path or subdomain property or a small site, and when you want to decide exactly which terms count as brand and get both query lists in one place."],
          },
          {
            h: "What are the limits of the Brand vs Non-Brand Traffic Splitter?",
            p: ["The Brand vs Non-Brand Traffic Splitter only sees the rows in your export, and it matches text, not meaning:"],
            list: ["Anonymized queries are missing. Search Console leaves rare queries out of the query table to protect user privacy, so the totals of an export fall short of the chart totals in Search Console.", "1,000 rows at most. An export from the Search Console interface holds up to 1,000 queries, so the long tail of a large site is cut off.", "Substring matching. A term matches anywhere inside a query, so the term \"north\" would also match \"northern\". Use full brand names.", "Generic product names. A product named with an ordinary word marks ordinary queries as branded; leave such names out, or check the Brand queries list."],
          },
        ],
        faq: [
          ["What is the difference between branded and non-branded keywords?", "A branded keyword contains the name of a business or of its own products, such as \"northfield wallets\"; a non-branded keyword does not, such as \"slim leather wallet\". Branded searchers already know the business, while non-branded searchers are still choosing, which is why SEO progress is judged mainly on non-branded traffic."],
          ["What is a healthy brand to non-brand ratio?", "There is no correct brand to non-brand ratio. A well-known brand will be mostly branded and a new site mostly non-branded. Track how each side changes over time with the Brand vs Non-Brand Traffic Splitter instead of aiming for a target split."],
          ["Why is branded click-through rate so much higher?", "People searching for a brand by name want that brand, and its site usually ranks first, so branded CTR is far higher: 69.10% against 0.83% in the tool's sample export. That is why branded queries should be left out when you judge titles and descriptions."],
          ["Can Search Console split brand and non-brand traffic itself?", "Yes, on eligible sites. Since November 2025 Search Console has a branded queries filter based on AI-assisted classification, for top-level properties with enough data. Search Console can also filter queries with a regular expression, one side at a time, and the Search Console Regex Generator on Passive Array writes a brand regex for that. The Brand vs Non-Brand Traffic Splitter shows both sides together, from terms you choose, and exports each list."],
          ["Which brand terms should I enter?", "Enter the business name, any short form people use, product names that only you sell, and common misspellings, separated by commas. The Brand vs Non-Brand Traffic Splitter ignores capitals and spaces when it matches, so \"northfield\" also covers \"North Field\". Avoid terms that are ordinary words, because each term matches anywhere inside a query."],
        ],
      },
    },
    {
      slug: "ctr-curve-builder", name: "CTR Curve Builder", kind: "C", button: "Build curve",
      lead: "Build your own click-through rate by position curve from a Google Search Console queries export, with brand terms left out, instead of an industry average.",
      fields: GSC_FIELDS.concat([{ id: "brand", label: "Brand terms to exclude", hint: "optional, comma separated", type: "text" }, { id: "min", label: "Ignore queries under this many impressions", type: "number", value: 10, min: 0 }]),
      test: { file: { name: "Queries.csv", text: GSC_SAMPLE }, brand: "northfield, northfeild" },
      example: { paste: GSC_SAMPLE, brand: "northfield, northfeild" },
      privacy: "Runs in your browser. Your export is not uploaded anywhere.",
      run: function (v) {
        var terms = v.brand.toLowerCase().split(",").map(function (x) { return x.trim(); }).filter(Boolean), min = num(v.min, 0), read = gsc(v);
        if (read[0].pos === null) throw new Error("This file has no Position column, so a click-through curve cannot be built. Export the Queries table from the Performance report with Average position switched on.");
        var rows = read.filter(function (r) { return r.impr >= min && !terms.some(function (t) { return r.q.toLowerCase().indexOf(t) > -1; }); });
        if (!rows.length) throw new Error("No queries left after the filters. Lower the impression threshold.");
        var b = {};
        rows.forEach(function (r) { var p = Math.round(r.pos); if (p < 1 || p > 20) return; b[p] = b[p] || { c: 0, i: 0, n: 0 }; b[p].c += r.clicks; b[p].i += r.impr; b[p].n++; });
        var pos = Object.keys(b).map(Number).sort(function (x, y) { return x - y; });
        if (!pos.length) throw new Error("No queries with an average position between 1 and 20.");
        var list = [];
        for (var p = 1; p <= 10; p++) list.push(b[p] ? ((b[p].c / b[p].i) * 100).toFixed(1) : "0");
        return [
          { title: "Click-through rate by position", bars: pos.map(function (p) { var c = (b[p].c / b[p].i) * 100; return ["Position " + p, c, c.toFixed(2) + "%"]; }) },
          { title: "The numbers", csv: "ctr-curve.csv", table: { head: ["Position", "Queries", "Impressions", "Clicks", "CTR"], rows: pos.map(function (p) { return [p, b[p].n, fmt(b[p].i), fmt(b[p].c), ((b[p].c / b[p].i) * 100).toFixed(2) + "%"]; }) } },
          { title: "Curve for positions 1 to 10", code: list.join(", "), note: "Paste this into the traffic estimator, traffic value and share of voice calculators. Positions with no data show as 0: fill those by eye from the positions either side." },
          rows.length < 100 ? { note: "Only " + rows.length + " queries were used, so single queries can swing a position. A longer date range gives a steadier curve." } : null,
        ];
      },
      guideUpdated: "December 2026 against Google Search Console Help (Performance report metrics)",
      guide: {
        about: [
          "The CTR Curve Builder is a free Passive Array tool that turns a Google Search Console queries export into a click-through rate (CTR) by position curve for your own site: the share of searchers who click your result at each ranking position from 1 to 20. Published CTR curves average other sites and other searches; a curve built from your own export reflects your results pages, your titles and your mix of queries.",
          "The CTR Curve Builder reads the query, clicks, impressions and position columns, drops queries that contain a brand term you list and queries under the impression threshold (10 by default), and rounds each query's average position to the nearest whole number. For each position from 1 to 20 it adds up the clicks and the impressions of its queries and divides: CTR = total clicks / total impressions x 100. Queries whose rounded position is above 20 are left out of the curve.",
          "The results show a bar chart of CTR by position, a table of queries, impressions, clicks and CTR for each position (downloadable as ctr-curve.csv), and a line of ten CTR values for positions 1 to 10, ready to paste into the CTR % by position field of the Organic Traffic Estimator or the Share of Voice Calculator.",
        ],
        how: [
          "To use the CTR Curve Builder, open the Performance report in Google Search Console, set a date range of at least three months, choose Export, then Download CSV.",
          "Upload Queries.csv from the downloaded zip file, or paste its rows: query, clicks, impressions, CTR, position.",
          "Enter Brand terms to exclude, separated by commas, including common misspellings of the brand name.",
          "Set Ignore queries under this many impressions. The default of 10 drops queries seen too rarely to give a stable rate.",
          "Select Build curve, then copy the Curve for positions 1 to 10 line into the Organic Traffic Estimator or the Share of Voice Calculator.",
        ],
        sections: [
          {
            h: "What does the sample Search Console export show?",
            p: ["The CTR Curve Builder's sample export has 22 queries for a leather wallet shop. With the brand terms northfield and northfeild excluded, 19 queries remain, 18 of them at positions 1 to 20, and the curve for positions 1 to 10 reads: 0, 0, 5.9, 4.6, 3.1, 2.0, 1.5, 1.1, 0.8, 0.6. The sample is example data, not a benchmark. Some of the figures behind that line:"],
            list: ["Position 3: 1 query, 88 clicks from 1,500 impressions, 5.87%.", "Position 5: 2 queries, 187 clicks from 6,000 impressions, 3.12%. Slim leather wallet at 5.2 and full grain leather wallet at 4.8 both round to 5.", "Position 8: 2 queries, 139 clicks from 13,100 impressions, 1.06%. Averaging the two queries' own CTRs (0.97% and 1.33%) would give 1.15% and give the query seen 3,300 times the same weight as the one seen 9,800 times.", "Positions 1 and 2 show 0, because no non-brand query ranks there in the sample.", "Without the brand exclusion, position 1 holds 3 branded queries with 644 clicks from 932 impressions, a 69.10% CTR, which would inflate the top of the curve.", "The result notes that only 19 queries were used, so single queries can swing a position."],
          },
          {
            h: "How do you read and use a CTR curve?",
            p: ["A CTR curve shows how click-through rate falls as ranking position drops on your own site. Its main use is forecasting: multiply a keyword's monthly searches by the CTR at the position you expect to reach to estimate clicks, which is what the Organic Traffic Estimator does with a pasted curve.", "Google Search Console reports an average position. Google Search Console Help defines it as the topmost position occupied by a link to your property, averaged across all queries in which the property appeared, so a query at 4.6 may have ranked 3 on some searches and 6 on others. The CTR Curve Builder groups queries by that rounded average, not by a fixed rank.", "Fill the zeros before you paste the curve. Positions with no data show as 0 in the ten-value line, and a 0 tells the Organic Traffic Estimator that a keyword at that position gets no clicks. Replace each 0 with a value between its neighbours, or, for positions 1 and 2 when no non-brand query ranks there, with a figure from a published curve."],
          },
          {
            h: "What are the limits of the CTR Curve Builder?",
            p: ["The CTR Curve Builder describes your past results; it does not predict what a new page will get. Other limits:"],
            list: ["Small exports give uneven curves. When fewer than 100 queries pass the filters, the result notes that single queries can swing a position; use a longer date range or a property with more queries.", "Brand terms match anywhere inside a query and ignore capitals, so a brand term that is also an ordinary word removes unrelated queries.", "Positions 1 to 20 only, after rounding to the nearest whole number.", "A Position column is required. Without one, the tool asks for a Queries export with average position switched on.", "One curve for every query type. Informational, commercial and local queries have different click patterns; to forecast one type, build its curve from an export filtered to those queries.", "Google Search only. A Search Console export does not cover Bing or AI assistants."],
          },
        ],
        faq: [
          ["What is a CTR curve?", "A CTR curve is a list of click-through rates by ranking position, usually for positions 1 to 10. The CTR Curve Builder builds one from your own Google Search Console export: in the sample export, non-brand queries at position 3 get a 5.87% CTR and those at position 4 get 4.57%."],
          ["Why is the CTR calculated from totals?", "The CTR Curve Builder divides total clicks by total impressions at each position, which weights each query by how often it was seen. Averaging the CTR column would give a query with ten impressions the same weight as one with ten thousand."],
          ["Why should brand queries be left out of a CTR curve?", "Branded queries get far higher click-through than other queries, because people who search a brand name want that brand: in the sample export, the branded queries at position 1 have a 69.10% CTR. Left in, they inflate the top of the curve and every forecast built on it."],
          ["Why does my CTR curve look uneven?", "Each position in the CTR Curve Builder is built from the queries that happen to rank there. With few queries, one unusual query can lift or sink a position. Use a longer date range, or raise the impression threshold."],
          ["What date range should I export from Search Console?", "Export a longer range, such as three to twelve months, so each position has more queries behind it. Avoid a range that spans a site redesign or a large change in rankings, which mixes two different click patterns in one CTR curve."],
        ],
      },
    },
    {
      slug: "ctr-calculator", name: "CTR Calculator", kind: "C",
      lead: "Calculate click-through rate from clicks and impressions, clicks per 1,000 impressions and impressions per click, and the clicks needed to reach a target CTR.",
      fields: [{ id: "clicks", label: "Clicks", type: "number", value: 320, half: true, min: 0 }, { id: "impr", label: "Impressions", type: "number", value: 12500, half: true, min: 0 }, { id: "target", label: "Target CTR %", hint: "optional", type: "number", value: 4, half: true, min: 0 }],
      run: function (v) {
        var c = num(v.clicks), i = num(v.impr), t = num(v.target);
        if (i <= 0) return { note: "Enter impressions above zero." };
        if (c > i) return { verdict: ["warn", "Check the numbers", "Clicks cannot be higher than impressions."] };
        var ctr = (c / i) * 100, out = [{ stats: [["Click-through rate", ctr.toFixed(2) + "%"], ["Clicks per 1,000 impressions", fmt(ctr * 10, 1)], ["Impressions per click", c ? fmt(i / c, 1) : "No clicks"]] }];
        if (t > 0) out.push({ title: "To reach " + t + "% CTR", stats: [["Clicks needed at these impressions", fmt(Math.ceil((i * t) / 100))], ["Extra clicks", fmt(Math.max(0, Math.ceil((i * t) / 100) - c))], ["Change in CTR", (t - ctr >= 0 ? "+" : "") + (t - ctr).toFixed(2) + " points"]] });
        out.push({ note: "Formula: clicks divided by impressions, times 100." });
        return out;
      },
      guideUpdated: "December 2026 against Google Search Console Help (Performance report metrics)",
      guide: {
        about: [
          "The CTR Calculator is a free Passive Array tool that works out click-through rate (CTR), the share of people who saw a link and clicked it, from two numbers: clicks and impressions. The same formula applies to Google search results, ads and emails. Add a target CTR and the calculator also shows how many clicks that target needs at the same number of impressions.",
          "The CTR Calculator uses the standard formula: CTR = clicks / impressions x 100. Google Search Console Help defines CTR the same way, as \"the click count divided by the impression count\". Clicks per 1,000 impressions is CTR x 10, and impressions per click is impressions / clicks.",
          "With a target CTR above 0, a second panel shows the clicks needed at these impressions (impressions x target / 100, rounded up to a whole click), the extra clicks (clicks needed minus current clicks, never below 0) and the change in CTR in percentage points (target minus current CTR).",
        ],
        how: [
          "To use the CTR Calculator, enter Clicks for a date range, for example from the Performance report in Google Search Console.",
          "Enter Impressions for the same date range and the same page, query or ad.",
          "Optionally, enter a Target CTR % to see how many clicks that rate would need.",
          "Read the click-through rate first, then the target panel. Clear the target field, or set it to 0, to hide the target panel.",
        ],
        sections: [
          {
            h: "What does the default CTR example show?",
            p: ["The CTR Calculator's default example gives a 2.56% click-through rate from 320 clicks and 12,500 impressions. The defaults are example inputs, not benchmarks. The arithmetic:"],
            list: ["Click-through rate: 320 / 12,500 x 100 = 2.56%.", "Clicks per 1,000 impressions: 2.56 x 10 = 25.6.", "Impressions per click: 12,500 / 320 = 39.1.", "At a 4% target: 12,500 x 4 / 100 = 500 clicks needed, 180 more than now.", "Change in CTR: 4 - 2.56 = +1.44 percentage points. As a relative change that is a 56.25% rise, which the CTR Calculator does not show; the Percentage Change Calculator does.", "With a 2% target, below the current rate, the panel shows 250 clicks needed, 0 extra clicks and -0.56 points."],
          },
          {
            h: "How do you read a click-through rate?",
            p: ["A click-through rate means something only against a comparison: the same page in an earlier period, or other pages at a similar ranking position. No single good CTR exists. In Google search, CTR depends mostly on the ranking position and on what else the results page shows, such as ads, AI Overviews, maps or videos; in ads, it depends on the format and the audience.", "Take clicks and impressions from the same table and the same row. Google Search Console Help says Performance report data grouped by queries, countries, devices or dates is aggregated by property, while data grouped by pages or search appearance is aggregated by page, so totals from two different tables do not match.", "The CTR Calculator shows the change to a target in percentage points. A move from 2.56% to 4% is 1.44 percentage points, which is a 56% relative rise; say which of the two a report means. To compare a page with the CTR typical for its position on your own site, build a curve with the CTR Curve Builder."],
          },
          {
            h: "What are the limits of the CTR Calculator?",
            p: ["The CTR Calculator divides the numbers you enter, so the rate is only as accurate as the report they come from. Other limits:"],
            list: ["Fixed impressions. The target panel keeps impressions the same and works out the clicks needed; it does not work out how many impressions a target would need.", "Rounded up. Clicks needed are rounded up to the next whole click, so the target is always met or passed.", "Impressions are not people. Google Search Console Help says an impression means a user has seen, or potentially seen, a link to your site, and one person can produce several impressions.", "A falling CTR is not always bad news. When a page starts to rank for many more queries lower down the results, impressions grow faster than clicks, so CTR falls while clicks rise.", "Clicks cannot be higher than impressions; the calculator shows \"Check the numbers\" if they are, and asks for impressions above zero.", "With 0 clicks, impressions per click shows \"No clicks\"."],
          },
        ],
        faq: [
          ["How is CTR calculated?", "Divide clicks by impressions and multiply by 100: 320 clicks from 12,500 impressions is a 2.56% click-through rate. The CTR Calculator does this and also shows clicks per 1,000 impressions and impressions per click."],
          ["What is a good CTR for organic search?", "No universal good organic CTR exists, because click-through rate in Google search depends mostly on ranking position and on the other features on the results page. Compare a page with its own history and with your other pages at a similar position, and build a benchmark for your own site with the CTR Curve Builder from a Google Search Console export."],
          ["How many clicks do I need to reach a target CTR?", "Multiply impressions by the target CTR and divide by 100. At 12,500 impressions, a 4% CTR needs 500 clicks, 180 more than the 320 in the CTR Calculator's default example. The calculator rounds the figure up to a whole click."],
          ["What is the difference between a CTR change in percent and in percentage points?", "A percentage point change is the simple difference between two rates; a percent change is that difference divided by the starting rate. A CTR that moves from 2.56% to 4% rose by 1.44 percentage points, which is a 56% relative increase. The CTR Calculator shows the change in percentage points."],
          ["How do I improve CTR in Google search?", "Write a specific title that matches the query, a meta description that states what the page offers, and structured data where Google supports a rich result for the content. Then compare the page's CTR before and after the change in the CTR Calculator, using date ranges of the same length."],
        ],
      },
    },
    {
      slug: "organic-traffic-estimator", name: "Organic Traffic Estimator", kind: "C",
      lead: "Estimate monthly and yearly organic clicks for a list of keywords from their search volume, the position you expect to rank and a CTR by position curve you can replace.",
      fields: [{ id: "rows", label: "Keywords", hint: "keyword, monthly searches, expected position", type: "textarea", rows: 6, value: "leather wallet, 9000, 5\nslim leather wallet, 2400, 3\nwallet repair, 1300, 8\nminimalist wallet, 6600, 12" }, { id: "curve", label: "CTR % by position", hint: CURVE_HINT, type: "text", value: CURVE }],
      run: function (v) {
        var c = curve(v.curve), rows = PA.lines(v.rows).map(function (l) { var p = l.split(/\s*[,\t|]\s*/); return { k: p[0], vol: num(p[1]), pos: num(p[2], 1) }; }).filter(function (r) { return r.k && r.vol > 0; });
        if (!rows.length) return { note: "Add keywords as: keyword, monthly searches, expected position." };
        rows.forEach(function (r) { r.ctr = ctrAt(c, r.pos); r.clicks = (r.vol * r.ctr) / 100; });
        var total = rows.reduce(function (a, r) { return a + r.clicks; }, 0), vol = rows.reduce(function (a, r) { return a + r.vol; }, 0);
        return [
          { stats: [["Estimated clicks per month", fmt(total)], ["Per year", fmt(total * 12)], ["Total searches", fmt(vol)], ["Share captured", PA.pct(total, vol)]] },
          { title: "By keyword", csv: "traffic-estimate.csv", table: { head: ["Keyword", "Monthly searches", "Position", "Assumed CTR", "Clicks per month"], rows: rows.map(function (r) { return [r.k, fmt(r.vol), r.pos, r.ctr.toFixed(1) + "%", fmt(r.clicks)]; }) } },
          { note: "The CTR curve is an assumption, not a measurement. Replace it with your own from the CTR curve builder for a forecast that fits your site." },
        ];
      },
      guideUpdated: "December 2026 against Google Ads Help (Keyword Planner metrics)",
      guide: {
        about: [
          "The Organic Traffic Estimator is a free Passive Array tool that forecasts monthly organic clicks for a list of keywords. For each keyword you enter the monthly searches and the position you expect to rank; the estimator multiplies the searches by the click-through rate (CTR) assumed at that position, then adds the keywords up.",
          "The formula for each keyword is: clicks per month = monthly searches x CTR at the position / 100. The CTR comes from the CTR % by position field, ten comma-separated values for positions 1 to 10. The default curve, 28, 15, 10, 7, 5, 4, 3, 2.5, 2, 1.8, is an illustrative assumption, not a measurement. Positions are rounded to the nearest whole number. Below position 10, the estimator multiplies the position 10 value by 0.8 for each extra position, with a floor of 0.2%. Position 0 counts as not ranking, and a missing position counts as position 1.",
          "The results show estimated clicks per month and per year (monthly x 12), total searches, the share captured (estimated clicks / total searches) and a table with the assumed CTR and clicks for each keyword, downloadable as traffic-estimate.csv.",
        ],
        how: [
          "To use the Organic Traffic Estimator, list one keyword per line as: keyword, monthly searches, expected position. Commas, tabs or a vertical bar separate the values.",
          "Take monthly searches from a keyword tool, such as Avg. monthly searches in Google Ads Keyword Planner.",
          "Enter a realistic expected position for each keyword, based on the positions that sites similar to yours hold.",
          "Replace the CTR % by position curve with your own from the CTR Curve Builder, or keep the default for a rough first pass.",
          "Read Estimated clicks per month and the table, then download the CSV to share the forecast.",
        ],
        sections: [
          {
            h: "What does the default traffic estimate show?",
            p: ["The Organic Traffic Estimator's default example forecasts 799 clicks a month, 9,582 a year, from four wallet keywords with 19,300 monthly searches between them, a 4.1% share captured. The keywords and the curve are example inputs. For each keyword:"],
            list: ["leather wallet: 9,000 searches at position 5, x 5% = 450 clicks.", "slim leather wallet: 2,400 searches at position 3, x 10% = 240 clicks.", "wallet repair: 1,300 searches at position 8, x 2.5% = 32.5, shown as 33 clicks.", "minimalist wallet: 6,600 searches at position 12. The CTR is 1.8 x 0.8 x 0.8 = 1.152%, shown as 1.2%, for 76 clicks.", "Total: 450 + 240 + 32.5 + 76.0 = 798.5, shown as 799. Per year: 798.5 x 12 = 9,582.", "Moving minimalist wallet from position 12 to position 1 raises that keyword alone to 1,848 clicks (6,600 x 28%), which shows how strongly the forecast depends on the assumed position."],
          },
          {
            h: "How do you read an organic traffic estimate?",
            p: ["An organic traffic estimate is a planning range, not a promise. Use it to compare keyword opportunities and to decide which pages to build or improve first. The share captured shows how much of the total search demand the forecast expects to win: 4.1% in the default example, because 15,600 of the 19,300 searches sit on keywords at positions 5 and 12.", "Search volume is itself an estimate. Google Ads Help defines Keyword Planner's Avg. monthly searches as \"the average number of times people have searched for a keyword and its close variants based on the month range\", so seasonal keywords need a month range that matches the forecast period.", "The CTR curve is the weakest input. Real click-through varies with ads, AI Overviews, maps and other features on the results page, and with how well known the ranking site is. A curve built with the CTR Curve Builder from your own Google Search Console export fits your site better than the default."],
          },
          {
            h: "What are the limits of the Organic Traffic Estimator?",
            p: ["The Organic Traffic Estimator multiplies the numbers you enter. It holds no search volume or ranking data. Other limits:"],
            list: ["Main keywords only. A page also ranks for many related searches, so a forecast from a keyword list usually undercounts that long tail.", "One position per keyword. Rankings move during a month; the estimator uses one fixed position.", "Extrapolated below position 10. The CTR past position 10 is the position 10 value x 0.8 for each extra position, never below 0.2%, not a measured figure.", "Keywords with 0 searches or no name are skipped.", "Clicks, not visits or conversions. Search clicks and analytics sessions are counted differently.", "One curve for every keyword. Branded, local and question keywords have different click patterns."],
          },
        ],
        faq: [
          ["How do you estimate organic traffic for a keyword?", "Multiply the keyword's monthly searches by the click-through rate at the position you expect to rank: 9,000 searches at a 5% CTR for position 5 is 450 clicks a month. The Organic Traffic Estimator does this for a whole keyword list and totals the result."],
          ["How accurate is an organic traffic estimate?", "Treat an organic traffic estimate as a rough range. Search volumes are themselves estimates, positions move, and click-through differs by query. The Organic Traffic Estimator is good for comparing opportunities, not for promising a number."],
          ["Why does a page get more traffic than the estimate predicts?", "A page ranks for many related searches beyond its main keyword. An estimate built from a keyword list, as in the Organic Traffic Estimator, undercounts that long tail."],
          ["What position should I assume in a traffic estimate?", "Be conservative. Use the positions that sites similar in strength to yours hold for the keyword, not position 1. In the Organic Traffic Estimator's default curve, position 1 assumes a 28% CTR and position 5 assumes 5%, so an optimistic position can multiply the forecast several times over."],
          ["Where do I get monthly search volume?", "Google Ads Keyword Planner shows Avg. monthly searches for each keyword, and other keyword tools publish their own estimates. Use one source for the whole list, because tools estimate volume differently, and enter the monthly figure in the Organic Traffic Estimator."],
        ],
      },
    },
    {
      slug: "organic-traffic-value-calculator", name: "Organic Traffic Value Calculator", kind: "C",
      lead: "Work out what your organic clicks would cost if you bought them as search ads, keyword by keyword, with the monthly and yearly traffic value and the value per click.",
      fields: [{ id: "rows", label: "Keywords", hint: "keyword, organic clicks per month, cost per click", type: "textarea", rows: 6, value: "leather wallet, 450, 1.20\nslim leather wallet, 240, 1.65\nwallet repair, 40, 0.80\nminimalist wallet, 130, 1.35" }, { id: "cur", label: "Currency symbol", type: "text", value: "$", half: true }],
      run: function (v) {
        var rows = PA.lines(v.rows).map(function (l) { var p = l.split(/\s*[,\t|]\s*/); return { k: p[0], clicks: num(p[1]), cpc: num(p[2]) }; }).filter(function (r) { return r.k && r.clicks > 0; });
        if (!rows.length) return { note: "Add rows as: keyword, organic clicks per month, cost per click." };
        var cur = v.cur || "$", total = rows.reduce(function (a, r) { return a + r.clicks * r.cpc; }, 0), clicks = rows.reduce(function (a, r) { return a + r.clicks; }, 0);
        return [
          { stats: [["Traffic value per month", money(total, cur)], ["Per year", money(total * 12, cur)], ["Organic clicks", fmt(clicks)], ["Average value per click", money(safe(total, clicks), cur)]] },
          { title: "By keyword", csv: "traffic-value.csv", table: { head: ["Keyword", "Clicks", "CPC", "Value per month"], rows: rows.sort(function (a, b) { return b.clicks * b.cpc - a.clicks * a.cpc; }).map(function (r) { return [r.k, fmt(r.clicks), money(r.cpc, cur), money(r.clicks * r.cpc, cur)]; }) } },
          { note: "Formula: organic clicks times the cost per click an advertiser pays for the same keyword. Take clicks from Search Console and CPC from Google Ads Keyword Planner." },
        ];
      },
      guideUpdated: "December 2026 against Google Ads Help (Keyword Planner top of page bid ranges)",
      guide: {
        about: [
          "The Organic Traffic Value Calculator is a free Passive Array tool that puts a price on organic search traffic: what the same clicks would cost if you had to buy them as search ads. For each keyword it multiplies your organic clicks per month by the cost per click (CPC) advertisers pay for that keyword, then adds the keywords up. Traffic value is a common way to report SEO results to people who think in ad budgets.",
          "The formula for each keyword is: value per month = organic clicks x CPC. Traffic value per year is the monthly value x 12, and the average value per click is the total value / total organic clicks. The Currency symbol field changes the label on the results; there is no currency conversion.",
          "The results show traffic value per month and per year, organic clicks, the average value per click and a table for each keyword, sorted from the highest value to the lowest and downloadable as traffic-value.csv. Amounts under 100 are shown to 2 decimals and larger amounts in whole units.",
        ],
        how: [
          "To use the Organic Traffic Value Calculator, list one keyword per line as: keyword, organic clicks per month, cost per click.",
          "Take organic clicks for each query from the Performance report in Google Search Console, for one month or as a monthly average.",
          "Take the cost per click from Google Ads Keyword Planner. Its Top of page bid (low range) gives a cautious figure.",
          "Enter the Currency symbol that matches your CPC figures, such as $, £ or €.",
          "Read Traffic value per month, then the table to see which keywords carry most of the value.",
        ],
        sections: [
          {
            h: "What does the default traffic value example show?",
            p: ["The Organic Traffic Value Calculator's default example values 860 organic clicks a month at $1,144, or $13,722 a year, an average of $1.33 per click. The keywords, clicks and CPCs are example inputs. For each keyword, in the order the table sorts them:"],
            list: ["leather wallet: 450 clicks x $1.20 = $540.", "slim leather wallet: 240 clicks x $1.65 = $396.", "minimalist wallet: 130 clicks x $1.35 = $175.50, shown as $176.", "wallet repair: 40 clicks x $0.80 = $32.00.", "Total: $1,143.50 a month, shown as $1,144. Per year: $1,143.50 x 12 = $13,722. Average per click: $1,143.50 / 860 = $1.33."],
          },
          {
            h: "How do you read organic traffic value?",
            p: ["Organic traffic value is the replacement cost of organic clicks, not revenue and not return on investment. A click that costs an advertiser $1.20 may earn you more or less than that, depending on your conversion rate and margin. Use traffic value to compare periods, to weigh SEO spend against ad spend and to see which keywords carry the most value; for revenue, use your own conversion data, for example in the Conversion Rate Calculator.", "CPC is the input that moves the figure most. Google Ads Help describes Keyword Planner's Top of page bid (low range) as \"an approximation of the 20th percentile\" of what advertisers have historically paid for a keyword's top of page bid, and Top of page bid (high range) as \"an approximation of the 80th percentile\". The low range gives a cautious traffic value; the high range gives a larger value for the same clicks. State which one a report uses.", "Informational keywords usually attract fewer advertisers and lower CPCs than commercial keywords, so a site with mostly how-to traffic can have many clicks and a low traffic value."],
          },
          {
            h: "What are the limits of the Organic Traffic Value Calculator?",
            p: ["The Organic Traffic Value Calculator multiplies the numbers you enter; it holds no click or CPC data. Other limits:"],
            list: ["Bids are not prices paid. Keyword Planner's ranges describe historical top of page bids, not the CPC a particular advertiser would pay.", "Rows with 0 clicks are skipped. A row with a CPC of 0 still counts its clicks, which lowers the average value per click.", "No currency conversion. The symbol only labels the results.", "Per year assumes every month matches the one you entered.", "Branded clicks. People who search your brand name would often find you anyway, so value branded keywords separately or leave them out."],
          },
        ],
        faq: [
          ["What is organic traffic value?", "Organic traffic value is what your organic search clicks would cost if you bought the same clicks as search ads: organic clicks x cost per click, added up over your keywords. In the Organic Traffic Value Calculator's default example, 860 clicks a month are worth $1,144."],
          ["Where do I find cost per click for traffic value?", "Google Ads Keyword Planner shows a Top of page bid (low range) and a Top of page bid (high range) for each keyword. Google Ads Help describes the low range as an approximation of the 20th percentile of historical bids, so use it in the Organic Traffic Value Calculator for a cautious figure."],
          ["Is traffic value the same as ROI?", "No. Return on investment (ROI) compares profit earned with money spent. Organic traffic value is the replacement cost of the clicks, so it says nothing about profit until you add conversion and margin data."],
          ["Why is my traffic value low when traffic is high?", "Informational searches attract few advertisers, so their cost per click is low, and the Organic Traffic Value Calculator multiplies clicks by that low CPC. Commercial searches are worth more per click."],
          ["Should branded keywords be included in traffic value?", "Report branded keywords separately. Branded clicks often come from people who already know the business, so their value reflects brand demand more than SEO work. The Brand vs Non-Brand Traffic Splitter on Passive Array separates the two in a Google Search Console export."],
        ],
      },
    },
    {
      slug: "traffic-forecast-calculator", name: "Traffic Forecast Calculator", kind: "C",
      lead: "Project website traffic month by month from current visits and a compound monthly growth rate, and see when a traffic goal is reached.",
      fields: [{ id: "start", label: "Visits this month", type: "number", value: 5000, half: true, min: 0 }, { id: "rate", label: "Monthly growth %", type: "number", value: 6, half: true }, { id: "months", label: "Months to project", type: "number", value: 12, half: true, min: 1, max: 60 }, { id: "goal", label: "Goal visits per month", hint: "optional", type: "number", value: 12000, half: true, min: 0 }],
      run: function (v) {
        var s = num(v.start), r = num(v.rate) / 100, m = PA.clamp(Math.round(num(v.months, 12)), 1, 60), goal = num(v.goal);
        if (s <= 0) return { note: "Enter this month's visits." };
        var rows = [], cur = s, total = 0, hit = 0, now = new Date();
        for (var i = 1; i <= m; i++) { cur = cur * (1 + r); total += cur; if (goal && !hit && cur >= goal) hit = i; var d = new Date(now.getFullYear(), now.getMonth() + i, 1); rows.push([d.toLocaleString("en-US", { month: "short", year: "numeric" }), cur]); }
        var need = goal > s && r > 0 ? Math.ceil(Math.log(goal / s) / Math.log(1 + r)) : 0;
        return [
          { stats: [["Visits in month " + m, fmt(cur)], ["Total over " + m + " months", fmt(total)], ["Growth over the period", PA.pct(cur - s, s, 0)], ["Annual equivalent", fmt((Math.pow(1 + r, 12) - 1) * 100, 0) + "%"]] },
          goal ? { verdict: goal <= s ? ["ok", "Already there", "Current visits meet the goal."] : r <= 0 ? ["bad", "Not reached", "With zero or negative growth the goal is never reached."] : hit ? ["ok", "Month " + hit, "The goal of " + fmt(goal) + " visits is reached in month " + hit + "."] : ["warn", "Month " + need, "At this rate the goal is reached in month " + need + ", after the projection ends."] } : null,
          { title: "Projection", bars: rows.map(function (x) { return [x[0], x[1], fmt(x[1])]; }) },
          { note: "Compound growth: each month is the previous month times (1 + rate). Real traffic is seasonal and rarely grows at a constant rate, so use this for planning ranges." },
        ];
      },
      guideUpdated: "December 2026",
      guide: {
        about: [
          "The Traffic Forecast Calculator is a free Passive Array tool that projects website traffic forward month by month with compound growth. Enter this month's visits, a monthly growth rate and the number of months, and it returns the visits in the final month, the total over the period, the growth over the period, the annual equivalent of the monthly rate and, with a goal, the month the goal is reached.",
          "The Traffic Forecast Calculator applies compound growth: each month's visits are the previous month's visits x (1 + rate / 100). The total adds up the projected months, not the current one. The annual equivalent is ((1 + rate / 100) to the power of 12, minus 1) x 100, so 6% a month is about 101% a year, which roughly doubles traffic in 12 months.",
          "With a goal, the calculator finds the first projected month whose visits reach it. When the goal falls after the projection ends, it works out the month as log(goal / visits) / log(1 + rate), rounded up. A goal at or below this month's visits shows Already there, and a growth rate of 0 or below shows Not reached.",
        ],
        how: [
          "To use the Traffic Forecast Calculator, enter Visits this month: sessions or users from your analytics for the latest full month.",
          "Enter Monthly growth %: your own average monthly change over the last six to twelve months. A negative rate projects a decline.",
          "Enter Months to project, from 1 to 60.",
          "Optionally, enter Goal visits per month to see when the goal is reached.",
          "Read the visits in the final month and the goal verdict, then the Projection bars, which label each month from next calendar month onward.",
        ],
        sections: [
          {
            h: "What does the default traffic forecast show?",
            p: ["The Traffic Forecast Calculator's default example starts at 5,000 visits this month, grows 6% a month for 12 months and has a goal of 12,000 visits a month. The defaults are example inputs, not benchmarks. The arithmetic:"],
            list: ["Month 1: 5,000 x 1.06 = 5,300 visits; month 2: 5,618; month 3: 5,955.", "Month 12: 5,000 x 1.06 to the power of 12 = 10,061 visits.", "Total over 12 months: 89,411 visits.", "Growth over the period: (10,061 - 5,000) / 5,000 = 101%, the same as the annual equivalent because the projection is exactly 12 months.", "Goal: 12,000 visits is not reached within 12 months. log(12,000 / 5,000) / log(1.06) = 15.02, rounded up to month 16, after the projection ends.", "At 3% a month instead, month 12 reaches 7,129 visits (43% growth) and the 12,000 goal moves to month 30.", "At 0% the goal is never reached; at -2% a month, traffic falls to 3,924 visits by month 12."],
          },
          {
            h: "How do you choose a monthly growth rate for a traffic forecast?",
            p: ["The monthly growth rate is the assumption that decides the whole Traffic Forecast Calculator result, so base it on the site's own history. Take the last six to twelve full months from analytics, work out the average monthly growth, and plan with a slightly lower figure.", "The average monthly growth rate between two months is ((later / earlier) to the power of 1 / months, minus 1) x 100. The Percentage Change Calculator works it out when you enter the number of months between the two figures. Averaging simple month over month percentages overstates growth when the monthly changes vary.", "Compare like with like. A site with seasonal demand should compare each month with the same month a year earlier before choosing a rate, or the forecast will treat a seasonal peak as growth.", "Run three scenarios, such as a cautious, an expected and an ambitious rate, and plan against the range rather than one line. In the default example, 3% and 6% a month give 7,129 and 10,061 visits in month 12."],
          },
          {
            h: "What are the limits of the Traffic Forecast Calculator?",
            p: ["The Traffic Forecast Calculator multiplies by a constant rate, so it shows what that rate implies, not what will happen. Other limits:"],
            list: ["Constant growth. Real traffic is seasonal and rarely grows at the same rate every month, and growth usually slows as a site covers more of its market, so long projections overstate the result.", "No outside events. Algorithm updates, site migrations, new competitors and changes to search results pages, such as AI Overviews, are not modelled.", "Up to 60 months. Longer periods are capped at 60. At 6% a month, month 60 reaches 164,938 visits, about 33 times this month's 5,000, a reminder that constant growth stops being realistic.", "Month labels follow today's date: month 1 is the next calendar month.", "Visits only. For conversions or revenue, use the projected visits in the Conversion Rate Calculator or the Organic Traffic Value Calculator.", "This month's visits must be above 0."],
          },
        ],
        faq: [
          ["How do you forecast website traffic?", "Multiply this month's visits by (1 + monthly growth rate) once for each month ahead. At 6% a month, 5,000 visits become 10,061 in 12 months. The Traffic Forecast Calculator does the compounding and shows the month by month projection."],
          ["What monthly growth rate is realistic for website traffic?", "No single realistic rate exists, because growth depends on a site's age, size, competition and investment: a new site can grow fast from a low base, while a large site grows slowly. Use your own average from the last six to twelve months, and test a lower rate in the Traffic Forecast Calculator as a cautious case."],
          ["How long will it take to reach my traffic goal?", "Divide the log of (goal / current visits) by the log of (1 + monthly rate) and round up. From 5,000 to 12,000 visits at 6% a month takes 16 months. The Traffic Forecast Calculator gives the month even when it falls after the projection ends."],
          ["How much does 6% monthly growth add up to in a year?", "6% a month compounds to about 101% a year, because each month builds on the last: (1.06 to the power of 12, minus 1) x 100 = 101.2%. The Traffic Forecast Calculator shows this figure as the Annual equivalent."],
          ["How do I calculate my past monthly traffic growth rate?", "For one month, divide this month's visits by last month's, subtract 1 and multiply by 100. For an average over several months, use ((later / earlier) to the power of 1 / months, minus 1) x 100, which the Percentage Change Calculator works out."],
        ],
      },
    },
    {
      slug: "conversion-rate-calculator", name: "Conversion Rate Calculator", kind: "C",
      lead: "Calculate conversion rate, visitors per conversion, revenue per visitor and what a higher target conversion rate would add in conversions and revenue.",
      fields: [{ id: "visits", label: "Visitors", type: "number", value: 8000, half: true, min: 0 }, { id: "conv", label: "Conversions", type: "number", value: 184, half: true, min: 0 }, { id: "value", label: "Average value per conversion", hint: "optional", type: "number", value: 62, half: true, min: 0 }, { id: "target", label: "Target conversion rate %", hint: "optional", type: "number", value: 3, half: true, min: 0 }],
      run: function (v) {
        var n = num(v.visits), c = num(v.conv), val = num(v.value), t = num(v.target);
        if (n <= 0) return { note: "Enter visitors above zero." };
        if (c > n) return { verdict: ["warn", "Check the numbers", "Conversions cannot be higher than visitors."] };
        var rate = (c / n) * 100, out = [{ stats: [["Conversion rate", rate.toFixed(2) + "%"], ["Visitors per conversion", c ? fmt(n / c, 1) : "No conversions"], val ? ["Revenue", money(c * val)] : null, val ? ["Revenue per visitor", money(safe(c * val, n))] : null].filter(Boolean) }];
        if (t > 0) { var c2 = (n * t) / 100; out.push({ title: "At a " + t + "% conversion rate", stats: [["Conversions", fmt(c2)], ["Extra conversions", fmt(c2 - c)], val ? ["Extra revenue", money((c2 - c) * val)] : null, ["Relative lift needed", rate ? fmt(((t - rate) / rate) * 100, 0) + "%" : "From zero"]].filter(Boolean) }); }
        out.push({ note: "Formula: conversions divided by visitors, times 100." });
        return out;
      },
      guideUpdated: "December 2026 against Google Analytics Help (key events)",
      guide: {
        about: [
          "The Conversion Rate Calculator is a free Passive Array tool that works out a website's conversion rate, the share of visitors who complete a goal such as a purchase, a sign-up or an enquiry, from two numbers: visitors and conversions. Add an average value per conversion and a target rate, and it also shows revenue, revenue per visitor and what reaching the target would add.",
          "The calculator uses the standard formula: conversion rate = conversions / visitors x 100. Visitors per conversion is visitors / conversions, revenue is conversions x average value, and revenue per visitor is revenue / visitors.",
          "With a target conversion rate, a second panel shows the conversions at that rate (visitors x target / 100), the extra conversions, the extra revenue (extra conversions x average value) and the relative lift needed ((target - current rate) / current rate x 100). Traffic stays the same in that panel, so it measures what improving the pages you already have is worth before you chase more visitors.",
        ],
        how: [
          "To use the Conversion Rate Calculator, enter Visitors for a date range, from your analytics.",
          "Enter Conversions for the same date range and the same goal.",
          "Optionally, enter the Average value per conversion: the average order value for a shop, or an estimated value per lead.",
          "Optionally, enter a Target conversion rate % to see what reaching it would add.",
          "Read the conversion rate first, then the target panel. Clear the value or the target field to hide the revenue lines or the target panel.",
        ],
        sections: [
          {
            h: "What does the default conversion rate example show?",
            p: ["The Conversion Rate Calculator's default example gives a 2.30% conversion rate from 8,000 visitors and 184 conversions. The defaults are example inputs, not benchmarks. The arithmetic:"],
            list: ["Conversion rate: 184 / 8,000 x 100 = 2.30%.", "Visitors per conversion: 8,000 / 184 = 43.5.", "Revenue at $62 per conversion: 184 x $62 = $11,408.", "Revenue per visitor: $11,408 / 8,000 = $1.43.", "At a 3% target: 8,000 x 3 / 100 = 240 conversions, 56 more than now, worth $3,472 (56 x $62).", "Relative lift needed: (3 - 2.3) / 2.3 x 100 = 30.4%, shown rounded as 30%."],
          },
          {
            h: "How do you read conversion rate and revenue per visitor?",
            p: ["Conversion rate shows how well pages turn visits into results, and revenue per visitor shows what a visit is worth. Revenue per visitor is the better figure for comparing traffic sources and pages, because it combines how often visitors convert with how much each conversion is worth: in the default example, each visitor is worth $1.43.", "Compare a conversion rate with your own past periods, channels and landing page types rather than with one industry figure, which varies too much by industry, price and traffic source to be useful. Organic visitors from a search for a specific product behave differently from visitors reading a how-to article, so measure conversion by landing page type.", "The relative lift needed shows how ambitious a target is. Moving from 2.30% to 3% is a 30% relative lift; the A/B Test Sample Size Calculator shows how many visitors a test needs to detect a change of that size."],
          },
          {
            h: "What are the limits of the Conversion Rate Calculator?",
            p: ["The Conversion Rate Calculator divides the numbers you enter, so the rate is only as accurate as your tracking. Other limits:"],
            list: ["Visitors or sessions: either works if you use the same one every time. Sessions give a lower rate, because one person can visit several times before converting.", "Google Analytics 4 now calls the events that measure important actions \"key events\". Count the key event that matches your goal, not every key event.", "One goal at a time. Mixing purchases and newsletter sign-ups in one conversion count gives a rate that describes neither.", "Average value is an average. Revenue and revenue per visitor treat every conversion as worth the same.", "The target panel keeps traffic fixed. It shows the effect of a higher rate, not of more visitors.", "Conversions cannot be higher than visitors; the calculator shows \"Check the numbers\" if they are."],
          },
        ],
        faq: [
          ["How do you calculate conversion rate?", "Divide conversions by visitors and multiply by 100: 184 conversions from 8,000 visitors is a 2.30% conversion rate. The Conversion Rate Calculator does this and also shows visitors per conversion, revenue and revenue per visitor."],
          ["What is a good conversion rate?", "No single good conversion rate applies to every site, because conversion rates vary with industry, price, goal and traffic source. Compare against your own past periods and between your own channels, and use the Conversion Rate Calculator's target field to see what a realistic improvement would be worth."],
          ["Should I use visitors or sessions to calculate conversion rate?", "Either, as long as you are consistent. Sessions give a lower conversion rate than visitors, because one person can visit several times before converting."],
          ["What is revenue per visitor?", "Revenue per visitor is total revenue divided by visitors: $11,408 from 8,000 visitors is $1.43 per visitor. Revenue per visitor combines conversion rate and average value in one figure, so it is the number to use when you work out what extra traffic or a better page is worth."],
          ["How much would a higher conversion rate be worth?", "Multiply the extra conversions by the average value per conversion. In the Conversion Rate Calculator's default example, raising the rate from 2.30% to 3% on the same 8,000 visitors adds 56 conversions, worth $3,472 at $62 each. Enter your own target conversion rate to see the figure for your site."],
        ],
      },
    },
    {
      slug: "ab-test-significance-calculator", name: "A/B Test Significance Calculator", kind: "C",
      lead: "Check whether the difference between two A/B test variants is statistically significant, with the p-value, z-score and confidence interval for the difference.",
      fields: [{ id: "na", label: "Visitors: A (control)", type: "number", value: 5000, half: true, min: 0 }, { id: "ca", label: "Conversions: A", type: "number", value: 250, half: true, min: 0 }, { id: "nb", label: "Visitors: B (variant)", type: "number", value: 5000, half: true, min: 0 }, { id: "cb", label: "Conversions: B", type: "number", value: 300, half: true, min: 0 }, { id: "conf", label: "Confidence level", type: "select", half: true, value: "95", options: [["90", "90%"], ["95", "95%"], ["99", "99%"]] }],
      run: function (v) {
        var na = num(v.na), ca = num(v.ca), nb = num(v.nb), cb = num(v.cb), conf = num(v.conf, 95);
        if (na <= 0 || nb <= 0) return { note: "Enter visitors for both variants." };
        if (ca > na || cb > nb) return { verdict: ["warn", "Check the numbers", "Conversions cannot be higher than visitors."] };
        var pa = ca / na, pb = cb / nb, pool = (ca + cb) / (na + nb), se = Math.sqrt(pool * (1 - pool) * (1 / na + 1 / nb));
        if (!se) return { verdict: ["warn", "No variation", "Both variants have the same all-or-nothing result, so there is nothing to test."] };
        var z = (pb - pa) / se, p = 2 * (1 - cdf(Math.abs(z))), zc = { 90: 1.6449, 95: 1.96, 99: 2.5758 }[conf] || 1.96;
        var seD = Math.sqrt((pa * (1 - pa)) / na + (pb * (1 - pb)) / nb), lo = (pb - pa - zc * seD) * 100, hi = (pb - pa + zc * seD) * 100, sig = p < 1 - conf / 100;
        return [
          { stats: [["Rate A", (pa * 100).toFixed(2) + "%"], ["Rate B", (pb * 100).toFixed(2) + "%"], ["Relative change", pa ? (((pb - pa) / pa) * 100 >= 0 ? "+" : "") + (((pb - pa) / pa) * 100).toFixed(1) + "%" : "From zero"], ["p-value", p < 0.0001 ? "< 0.0001" : p.toFixed(4)], ["z-score", z.toFixed(2)]] },
          { verdict: sig ? ["ok", "Significant", "At " + conf + "% confidence, " + (pb > pa ? "B converts better than A." : "A converts better than B.")] : ["warn", "Not significant", "At " + conf + "% confidence the difference could be chance. Keep the test running or treat the variants as equal."] },
          { title: conf + "% confidence interval for the difference (B minus A)", text: lo.toFixed(2) + " to " + hi.toFixed(2) + " percentage points." + (lo < 0 && hi > 0 ? " The interval includes zero, which is another way of saying the result is not significant." : "") },
          { note: "Two-sided two-proportion z-test with a pooled standard error. Decide the sample size before the test and do not stop the first time it shows significance: checking repeatedly inflates false positives." },
        ];
      },
      guideUpdated: "December 2026 against the American Statistical Association statement on p-values (Wasserstein and Lazar, The American Statistician, 2016)",
      guide: {
        about: [
          "The A/B Test Significance Calculator is a free Passive Array tool that checks whether the gap in conversion rate between two versions of a page, a control (A) and a variant (B), is larger than chance alone would be likely to produce. You enter the visitors and conversions for each variant and pick a confidence level of 90%, 95% or 99%.",
          "The calculator uses a two-sided two-proportion z-test with a pooled standard error, the standard test for conversion data. It works out each rate (conversions / visitors), pools both variants into one rate, then divides the difference between the two rates by the pooled standard error to get the z-score. The p-value is the probability of a z-score at least that far from zero if the two variants truly converted at the same rate.",
          "The results show Rate A, Rate B, the relative change ((B - A) / A), the p-value and the z-score, then a verdict and the confidence interval for the difference in percentage points. The verdict reads \"Significant\" when the p-value is below 1 minus the confidence level: below 0.10 at 90%, 0.05 at 95% and 0.01 at 99%.",
        ],
        how: [
          "To use the A/B Test Significance Calculator, enter Visitors: A (control) and Conversions: A from your testing tool or analytics.",
          "Enter Visitors: B (variant) and Conversions: B for the same date range.",
          "Choose the Confidence level you set before the test started. 95% is the common default.",
          "Read the verdict, then the confidence interval, which shows how large the true difference could plausibly be.",
          "Act on the result only once each variant has reached the sample size you fixed in advance with the A/B Test Sample Size Calculator.",
        ],
        sections: [
          {
            h: "What does the default A/B test example show?",
            p: ["The A/B Test Significance Calculator's default example compares two variants with 5,000 visitors each: A converts 250 (5.00%) and B converts 300 (6.00%), a relative change of +20.0%. The z-score is 2.19 and the p-value is 0.0283, so at 95% confidence the verdict is \"Significant\": B converts better than A. The 95% confidence interval for the difference runs from 0.11 to 1.89 percentage points. The defaults are example inputs.", "The same conversion rates give different verdicts when the confidence level or the sample size changes:"],
            list: ["At 90% confidence: significant, with an interval of 0.25 to 1.75 percentage points.", "At 99% confidence: not significant, because 0.0283 is above 0.01. The interval, -0.17 to 2.17 percentage points, includes zero.", "With half the traffic (2,500 visitors per variant, 125 against 150 conversions): p-value 0.1209, not significant at 95%, interval -0.26 to 2.26 percentage points.", "With B at 270 conversions (5.40%, +8.0%): p-value 0.3677, not significant at 95%."],
          },
          {
            h: "How do you read the p-value and confidence interval of an A/B test?",
            p: ["A p-value below the threshold says the observed gap would be unlikely if A and B truly converted at the same rate. A p-value is not the probability that B is better. The American Statistical Association's statement on p-values (Wasserstein and Lazar, The American Statistician, 2016) says: \"P-values do not measure the probability that the studied hypothesis is true, or the probability that the data were produced by random chance alone.\" The same statement says a p-value \"does not measure the size of an effect or the importance of a result.\"", "The confidence interval answers the size question. In the default example, B's true advantage could plausibly be as small as 0.11 percentage points or as large as 1.89. If the smallest plausible gain would not pay for the change, a significant result has still not settled the decision. When the interval includes zero, the result is not significant, and the A/B Test Significance Calculator says so under the interval."],
          },
          {
            h: "What are the limits of the A/B Test Significance Calculator?",
            p: ["The A/B Test Significance Calculator gives a sound answer only for a test that was run the way the z-test assumes:"],
            list: ["Check once, at the planned sample size. Reading the result every day and stopping at the first significant reading inflates false positives.", "Two variants only. Comparing several variants with the control one pair at a time raises the chance that one of them looks significant by luck.", "Conversion rates only. The test is for yes-or-no outcomes, not for revenue per visitor or average order value.", "Enough conversions. The z-test relies on a normal approximation, which is poor when a variant has only a handful of conversions.", "Clean data. Bot traffic, visitors counted twice and a broken variant all bias the rates, so check that the split between A and B is close to the one you set.", "No variation. When both variants have no conversions, or every visitor converted, the calculator returns \"No variation\": there is nothing to test."],
          },
        ],
        faq: [
          ["How do I know if my A/B test is statistically significant?", "An A/B test is statistically significant when its p-value is below 1 minus the chosen confidence level, so below 0.05 at 95% confidence. Enter each variant's visitors and conversions in the A/B Test Significance Calculator: 250 conversions from 5,000 visitors against 300 from 5,000 gives a p-value of 0.0283, significant at 95% but not at 99%."],
          ["What does 95% confidence mean in an A/B test?", "95% confidence means that if the two variants were truly identical, a difference this large would appear by chance less than 5% of the time. It does not mean there is a 95% chance that B is better than A."],
          ["How long should an A/B test run?", "An A/B test should run until each variant reaches the sample size calculated before the test started, and for at least one full week so weekday and weekend behaviour are both included. The A/B Test Sample Size Calculator works out that sample from your conversion rate and the smallest lift worth detecting."],
          ["Can I stop an A/B test when it turns significant?", "No. Results swing early on, and stopping an A/B test at the first significant reading produces many false winners. Fix the sample size in advance and read the A/B Test Significance Calculator once, when the test reaches it."],
          ["What if variant B is significantly worse than A?", "The A/B Test Significance Calculator runs a two-sided test, so it also detects a variant that converts worse. With 250 conversions from 5,000 visitors for A and 200 from 5,000 for B, the verdict is \"Significant\": A converts better than B, with a p-value of 0.0159 and an interval of -1.81 to -0.19 percentage points. Keep the control in that case."],
        ],
      },
    },
    {
      slug: "ab-test-sample-size-calculator", name: "A/B Test Sample Size Calculator", kind: "C",
      lead: "Find how many visitors each variant of an A/B test needs, and how many days the test will run, from your conversion rate and the smallest lift worth detecting.",
      fields: [{ id: "base", label: "Current conversion rate %", type: "number", value: 5, half: true, min: 0 }, { id: "mde", label: "Smallest lift worth detecting %", hint: "relative", type: "number", value: 20, half: true, min: 0 }, { id: "conf", label: "Confidence level", type: "select", half: true, value: "95", options: [["90", "90%"], ["95", "95%"], ["99", "99%"]] }, { id: "power", label: "Power", type: "select", half: true, value: "80", options: [["80", "80%"], ["90", "90%"]] }, { id: "daily", label: "Visitors per day to the test", hint: "optional", type: "number", value: 1200, half: true, min: 0 }],
      run: function (v) {
        var p1 = num(v.base) / 100, mde = num(v.mde) / 100, daily = num(v.daily);
        if (p1 <= 0 || p1 >= 1) return { note: "Enter a current conversion rate between 0 and 100." };
        if (mde <= 0) return { note: "Enter the smallest relative lift you want to be able to detect." };
        var p2 = p1 * (1 + mde);
        if (p2 >= 1) return { verdict: ["warn", "Too large", "That lift would take the rate past 100%."] };
        var za = { 90: 1.6449, 95: 1.96, 99: 2.5758 }[num(v.conf, 95)] || 1.96, zb = { 80: 0.8416, 90: 1.2816 }[num(v.power, 80)] || 0.8416, pb = (p1 + p2) / 2;
        var n = Math.ceil(Math.pow(za * Math.sqrt(2 * pb * (1 - pb)) + zb * Math.sqrt(p1 * (1 - p1) + p2 * (1 - p2)), 2) / Math.pow(p2 - p1, 2));
        var days = daily > 0 ? Math.ceil((n * 2) / daily) : 0;
        return [
          { stats: [["Visitors per variant", fmt(n)], ["Total for two variants", fmt(n * 2)], ["Rate to detect", (p2 * 100).toFixed(2) + "%"], days ? ["Days to run", fmt(days), days < 7 ? "run at least 7" : ""] : null].filter(Boolean) },
          days > 60 ? { verdict: ["warn", "Long test", "This would take about " + days + " days. Test a bolder change, or a page with more traffic."] } : null,
          { note: "n = (z_alpha x sqrt(2 x p x (1 - p)) + z_beta x sqrt(p1(1 - p1) + p2(1 - p2)))^2 / (p2 - p1)^2, where p is the average of the two rates. Two-sided test." },
        ];
      },
      guideUpdated: "December 2026",
      guide: {
        about: [
          "The A/B Test Sample Size Calculator is a free Passive Array tool that works out how many visitors each version of a page needs before an A/B test can reliably detect a given improvement in conversion rate. It takes five inputs: the current conversion rate, the smallest relative lift worth detecting, the confidence level (90%, 95% or 99%), the statistical power (80% or 90%) and, optionally, the visitors per day that enter the test.",
          "The calculator uses the standard sample size formula for a two-sided test that compares two proportions: n = (z_alpha x sqrt(2 x p x (1 - p)) + z_beta x sqrt(p1 x (1 - p1) + p2 x (1 - p2)))^2 / (p2 - p1)^2. Here p1 is the current rate, p2 is the rate after the lift (p1 x (1 + lift)), p is the average of the two, z_alpha is 1.6449, 1.96 or 2.5758 for 90%, 95% or 99% confidence, and z_beta is 0.8416 for 80% power or 1.2816 for 90% power. The result is rounded up to the next whole visitor.",
          "The results show visitors per variant, the total for two variants, the rate to detect and, when you enter daily traffic, the days to run: the total for two variants divided by visitors per day, rounded up.",
        ],
        how: [
          "To use the A/B Test Sample Size Calculator, enter the Current conversion rate % of the page you will test, taken from your analytics for a recent, normal period.",
          "Enter the Smallest lift worth detecting % as a relative change: 20 means a move from 5% to 6%, not to 25%.",
          "Choose the Confidence level. 95% is the common default; 99% lowers the risk of a false winner but needs more visitors.",
          "Choose the Power. 80% is the usual choice; 90% misses fewer real effects but needs more visitors.",
          "Enter Visitors per day to the test, counting only the traffic that will be split between the variants, to see how many days the test needs.",
          "Run the test until each variant has reached the Visitors per variant figure, without stopping early.",
        ],
        sections: [
          {
            h: "How many visitors does the default A/B test example need?",
            p: ["With its default inputs, the A/B Test Sample Size Calculator says each variant needs 8,158 visitors, 16,316 in total, to detect a lift from a 5% conversion rate to 6% at 95% confidence and 80% power. At 1,200 visitors a day to the test, that takes 14 days. The defaults are example inputs, not recommended values.", "Every input changes the answer, and the lift changes it most: halving the lift from 20% to 10% multiplies the sample by about 3.8. That is why low-traffic sites should test bold changes rather than small tweaks. Keeping the other defaults and changing one input at a time gives:"],
            list: ["Smallest lift 10% (5% to 5.5%): 31,234 visitors per variant, 53 days.", "Smallest lift 30% (5% to 6.5%): 3,780 visitors per variant, 7 days.", "Power 90%: 10,921 visitors per variant, 19 days.", "Confidence 99%: 12,139 visitors per variant, 21 days.", "Current rate 2% (2% to 2.4%): 21,109 visitors per variant, 36 days."],
          },
          {
            h: "How do you read the A/B test sample size result?",
            p: ["Visitors per variant is the minimum number of visitors each version must receive before you check the result with the A/B Test Significance Calculator. Checking and stopping earlier raises the chance of a false winner, because results swing widely while samples are small. Three messages in the result change the plan:"],
            list: ["\"run at least 7\" appears next to Days to run when the sample would be reached in under 7 days. Run a full week anyway, to include weekday and weekend visitors.", "\"Long test\" appears when the test would take more than 60 days. Test a bolder change, or a page with more traffic: a test that runs for months is exposed to seasonality, campaigns and site changes.", "\"Too large\" appears when the lift would take the rate past 100%, for example a 70% lift on a 60% rate."],
          },
          {
            h: "What are the limits of the A/B Test Sample Size Calculator?",
            p: ["The A/B Test Sample Size Calculator sizes one standard test, and its answer holds only when the test matches the formula's assumptions:"],
            list: ["Two variants only. The formula compares one control with one variant. With three or more variants, each comparison needs its own sample, and several comparisons raise the chance of a false winner.", "Conversion rates only. The formula is for yes-or-no outcomes such as a sale or a sign-up, not for averages such as revenue per visitor or time on page.", "An even split. The calculation assumes traffic is split 50/50 between the two variants.", "One check at the end. The sample is meant to be read once, when the test finishes. Sequential testing methods, which allow checks during the test, size tests differently."],
          },
        ],
        faq: [
          ["How many visitors do I need for an A/B test?", "The number of visitors an A/B test needs depends on the current conversion rate, the smallest lift worth detecting, the confidence level and the power. With a 5% conversion rate, a 20% relative lift, 95% confidence and 80% power, the A/B Test Sample Size Calculator gives 8,158 visitors per variant, or 16,316 in total. Smaller lifts and lower conversion rates need many more visitors."],
          ["What is minimum detectable effect?", "Minimum detectable effect (MDE) is the smallest relative improvement an A/B test is sized to detect. In the A/B Test Sample Size Calculator it is the Smallest lift worth detecting field: with a 5% rate and a 20% effect, the test is sized to detect a move to 6%. Choose the smallest lift that would be worth acting on, not the lift you hope for."],
          ["What is statistical power in an A/B test?", "Statistical power is the probability that an A/B test detects an effect of the chosen size if it is real. 80% power, the usual choice, means one such real effect in five would be missed. The A/B Test Sample Size Calculator offers 80% and 90%; at the default inputs, 90% power raises the sample from 8,158 to 10,921 visitors per variant."],
          ["Why should an A/B test run for at least seven days?", "An A/B test should run for at least seven days because visitor behaviour differs by day of the week. The A/B Test Sample Size Calculator flags any test that would finish sooner with \"run at least 7\"."],
          ["Can I stop an A/B test early if it already looks significant?", "No. Stopping an A/B test the first time it shows significance produces many false winners, because checking repeatedly gives chance more opportunities to cross the threshold. Fix the sample size with the A/B Test Sample Size Calculator before the test, then check significance once each variant has reached it."],
        ],
      },
    },
    {
      slug: "roas-calculator", name: "ROAS, CPC, CPM and CPA Calculator", kind: "C",
      lead: "Calculate return on ad spend (ROAS), CPC, CPM, CPA, CTR and conversion rate from one campaign's totals, plus break-even ROAS at your margin.",
      fields: [{ id: "spend", label: "Ad spend", type: "number", value: 2400, half: true, min: 0 }, { id: "revenue", label: "Revenue from ads", type: "number", value: 9100, half: true, min: 0 }, { id: "impr", label: "Impressions", type: "number", value: 310000, half: true, min: 0 }, { id: "clicks", label: "Clicks", type: "number", value: 4200, half: true, min: 0 }, { id: "conv", label: "Conversions", type: "number", value: 126, half: true, min: 0 }, { id: "margin", label: "Profit margin %", hint: "optional", type: "number", value: 40, half: true, min: 0 }],
      run: function (v) {
        var s = num(v.spend), r = num(v.revenue), i = num(v.impr), c = num(v.clicks), k = num(v.conv), m = num(v.margin);
        if (s <= 0) return { note: "Enter ad spend above zero." };
        var na = "Enter data", st = [["ROAS", r ? (r / s).toFixed(2) + "x" : na, r ? fmt((r / s) * 100, 0) + "%" : ""], ["CPC", c ? money(s / c) : na], ["CPM", i ? money((s / i) * 1000) : na], ["CPA", k ? money(s / k) : na], ["CTR", i && c ? PA.pct(c, i, 2) : na], ["Conversion rate", c && k ? PA.pct(k, c, 2) : na]];
        var out = [{ stats: st }];
        if (m > 0 && r > 0) { var profit = (r * m) / 100 - s, be = 100 / m; out.push({ verdict: profit >= 0 ? ["ok", "Profitable", "After a " + m + "% margin the campaign makes " + money(profit) + ". Break-even ROAS is " + be.toFixed(2) + "x."] : ["bad", "Losing money", "After a " + m + "% margin the campaign loses " + money(-profit) + ". Break-even ROAS is " + be.toFixed(2) + "x."] }); }
        out.push({ note: "ROAS = revenue / spend. CPC = spend / clicks. CPM = spend / impressions x 1,000. CPA = spend / conversions. Break-even ROAS = 1 / margin." });
        return out;
      },
      guideUpdated: "December 2026 against Google Ads Help (About Target ROAS bidding)",
      guide: {
        about: [
          "The ROAS, CPC, CPM and CPA Calculator is a free Passive Array tool that turns one paid campaign's totals (ad spend, revenue, impressions, clicks and conversions) into the six ratios paid media is judged on: return on ad spend (ROAS), cost per click (CPC), cost per thousand impressions (CPM), cost per acquisition (CPA), click-through rate (CTR) and conversion rate. Add a profit margin and the calculator also shows the break-even ROAS and whether the campaign made or lost money.",
          "The calculator uses the standard formulas: ROAS = revenue / spend, shown as a multiple and as a percentage; CPC = spend / clicks; CPM = spend / impressions x 1,000; CPA = spend / conversions; CTR = clicks / impressions x 100; conversion rate = conversions / clicks x 100. Google Ads Help describes target ROAS the same way, as the average conversion value you get for each dollar spent on ads, and gives $5 in sales from $1 in ad spend as a 500% ROAS.",
          "With a profit margin above 0, the calculator works out profit as revenue x margin / 100 minus ad spend, and break-even ROAS as 100 / margin. A campaign whose ROAS is above the break-even figure covers its ad spend from its margin; a campaign below it loses money on the sales it drives.",
        ],
        how: [
          "To use the ROAS, CPC, CPM and CPA Calculator, enter Ad spend for one campaign and one date range, from the ad platform's report.",
          "Enter Revenue from ads for the same campaign and dates: the conversion value the platform reports, or the revenue your shop attributes to the campaign.",
          "Enter Impressions, Clicks and Conversions from the same report. Leave a field at 0 and the ratios that need it show \"Enter data\".",
          "Optionally, enter your Profit margin % to see the break-even ROAS and the profit or loss.",
          "Read ROAS against the break-even figure first, then CPA, then the traffic ratios (CPC, CPM and CTR) to see where the campaign is strong or weak.",
        ],
        sections: [
          {
            h: "What does the default ROAS example show?",
            p: ["The ROAS, CPC, CPM and CPA Calculator's default example is a campaign that spent $2,400 and earned $9,100 from 310,000 impressions, 4,200 clicks and 126 conversions, at a 40% profit margin. The defaults are example inputs, not benchmarks. The arithmetic:"],
            list: ["ROAS: 9,100 / 2,400 = 3.79x, or 379%.", "CPC: 2,400 / 4,200 = $0.57.", "CPM: 2,400 / 310,000 x 1,000 = $7.74.", "CPA: 2,400 / 126 = $19.05.", "CTR: 4,200 / 310,000 x 100 = 1.35%.", "Conversion rate: 126 / 4,200 x 100 = 3.00%.", "Profit at a 40% margin: 9,100 x 40 / 100 - 2,400 = $1,240, so the verdict is Profitable. Break-even ROAS: 100 / 40 = 2.50x.", "At a 20% margin the same campaign loses $580 (9,100 x 20 / 100 = 1,820, minus 2,400), because break-even ROAS rises to 5.00x."],
          },
          {
            h: "How do you read ROAS against break-even ROAS?",
            p: ["ROAS shows revenue per unit of ad spend, not profit. A ROAS is good only when it is above the campaign's break-even ROAS, which depends on the profit margin: 2.50x at a 40% margin, 5.00x at a 20% margin and 2.00x at a 50% margin. The same 3.79x ROAS is profitable for the first business and loses money for the second.", "Enter the margin left after the cost of goods, delivery and payment fees but before ad spend, because the calculator subtracts ad spend itself. A margin that already includes ad spend counts the ad spend twice.", "CPA and conversion rate explain a weak ROAS. When CPC is normal for the account but conversion rate is low, the landing page or the offer is the problem; when conversion rate is normal but CPC or CPM is high, look at bidding, targeting and ad relevance. The calculator's conversion rate is conversions per click, so it is not the same figure as a site-wide rate per visitor from the Conversion Rate Calculator."],
          },
          {
            h: "What are the limits of the ROAS, CPC, CPM and CPA Calculator?",
            p: ["The ROAS, CPC, CPM and CPA Calculator divides the totals you enter, so every ratio is only as accurate as the platform's tracking and attribution. Other limits:"],
            list: ["Revenue is not profit. ROAS ignores product costs until you enter a margin, and the profit figure ignores fixed costs such as agency fees, creative and software.", "Attribution decides revenue. Ad platforms credit conversions with their own attribution model and window, so the same campaign can show different revenue in the ad platform and in analytics.", "One margin for everything. The break-even figure assumes every sale has the same margin; a mix of high and low margin products needs a weighted average margin.", "First purchase only. ROAS counts revenue inside the date range, not the lifetime value of the customers a campaign brings in, so subscription and repeat purchase businesses may accept a first-order ROAS below break-even.", "Currency. Results show a $ sign, but the formulas work in any currency when every money field uses the same one.", "Ad spend must be above 0. A ratio that needs a missing figure shows \"Enter data\" instead of a guess."],
          },
        ],
        faq: [
          ["How do you calculate ROAS?", "Divide revenue from ads by ad spend: $9,100 from $2,400 is a ROAS of 3.79x, or 379%. The ROAS, CPC, CPM and CPA Calculator shows both forms, and CPC, CPM, CPA, CTR and conversion rate from the same totals."],
          ["What is a good ROAS?", "A good ROAS is one above your break-even ROAS, which is 100 divided by your profit margin: 2.5x at a 40% margin and 5x at a 20% margin. No universal ROAS target exists, because margins differ by business; enter your margin in the ROAS, CPC, CPM and CPA Calculator to see your break-even figure."],
          ["What is the difference between ROAS and ROI?", "ROAS compares revenue with ad spend; return on investment (ROI) compares profit with all costs. A campaign can have a high ROAS and a negative ROI when margins are thin or other costs, such as agency fees, creative and software, are large."],
          ["How are CPM and CPC related?", "CPM is the cost of 1,000 impressions and CPC is the cost of one click, and CTR links them: CPC = CPM / (CTR x 10), with CTR in percent. In the ROAS, CPC, CPM and CPA Calculator's default example, a $7.74 CPM at a 1.35% CTR gives a $0.57 CPC."],
          ["How does ROAS relate to SEO?", "CPC is the price an advertiser pays for a click, so it is also the usual way to value organic clicks: the Organic Traffic Value Calculator multiplies organic clicks by CPC. CPA from paid campaigns gives a reference point for what an organic conversion is worth."],
        ],
      },
    },
    {
      slug: "share-of-voice-calculator", name: "Share of Voice Calculator", kind: "C",
      lead: "Estimate your share of search clicks against named competitors across a set of keywords, from monthly searches, ranking positions and a CTR curve.",
      fields: [{ id: "names", label: "Sites", hint: "comma separated, yours first", type: "text", value: "You, Rival A, Rival B" }, { id: "rows", label: "Keywords", hint: "keyword, monthly searches, then one position per site (0 if not ranking)", type: "textarea", rows: 6, value: "leather wallet, 9000, 5, 2, 9\nslim leather wallet, 2400, 3, 1, 0\nwallet repair, 1300, 8, 0, 2\nminimalist wallet, 6600, 12, 4, 1" }, { id: "curve", label: "CTR % by position", hint: CURVE_HINT, type: "text", value: CURVE }],
      run: function (v) {
        var names = v.names.split(",").map(function (x) { return x.trim(); }).filter(Boolean), c = curve(v.curve);
        var rows = PA.lines(v.rows).map(function (l) { return l.split(/\s*[,\t|]\s*/); }).filter(function (p) { return p[0] && num(p[1]) > 0; });
        if (!names.length || !rows.length) return { note: "List the sites, then keywords as: keyword, monthly searches, position for each site." };
        var totals = names.map(function () { return 0; }), vol = 0;
        rows.forEach(function (p) { var s = num(p[1]); vol += s; names.forEach(function (_, i) { var pos = num(p[i + 2]); if (pos >= 1) totals[i] += (s * ctrAt(c, pos)) / 100; }); });
        var all = totals.reduce(function (a, b) { return a + b; }, 0);
        return [
          { stats: names.map(function (n, i) { return [n, PA.pct(totals[i], vol), fmt(totals[i]) + " clicks"]; }) },
          { title: "Share of all searches", bars: names.map(function (n, i) { return [n, totals[i], PA.pct(totals[i], vol)]; }).concat([["Everyone else", Math.max(0, vol - all), PA.pct(Math.max(0, vol - all), vol)]]) },
          { title: "By keyword", csv: "share-of-voice.csv", table: { head: ["Keyword", "Searches"].concat(names), rows: rows.map(function (p) { return [p[0], fmt(num(p[1]))].concat(names.map(function (_, i) { var pos = num(p[i + 2]); return pos >= 1 ? "#" + pos + " (" + fmt((num(p[1]) * ctrAt(c, pos)) / 100) + ")" : "Not ranking"; })); }) } },
          { note: "Share of voice here is estimated clicks divided by total searches. It depends on the assumed CTR curve, so read it as a comparison between sites, not as a traffic count." },
        ];
      },
      guideUpdated: "December 2026 against Google Ads Help (About impression share)",
      guide: {
        about: [
          "The Share of Voice Calculator is a free Passive Array tool that estimates what share of the search clicks for a set of keywords goes to your site and to each named competitor. Share of voice (SOV) in SEO is that share: a site's estimated clicks divided by the total monthly searches for the keywords tracked. Enter the sites, the keywords with their monthly searches and each site's ranking position, and the calculator returns a share and an estimated click count for each site.",
          "For each keyword, the Share of Voice Calculator multiplies monthly searches by the click-through rate (CTR) at each site's position, taken from a CTR curve, and divides by 100. It adds the estimated clicks for each site across all keywords, then divides each total by the sum of monthly searches. A position of 0 means not ranking and adds no clicks, and positions are rounded to whole numbers.",
          "The default CTR curve is 28, 15, 10, 7, 5, 4, 3, 2.5, 2 and 1.8 percent for positions 1 to 10, an illustrative assumption rather than measured data. Beyond the last position in the curve, the calculator multiplies the last CTR (1.8% in the default curve) by 0.8 for each extra position, never going below 0.2%. Replace the curve with your own, for example one built by the CTR Curve Builder from a Google Search Console export.",
        ],
        how: [
          "To use the Share of Voice Calculator, list the Sites, comma separated, with your own site first.",
          "List the Keywords, one per line: the keyword, its monthly searches, then one ranking position for each site, in the same order as the sites. Enter 0 where a site does not rank.",
          "Optionally, replace the CTR % by position with your own curve: comma-separated percentages for positions 1, 2, 3 and onward.",
          "Read the share and estimated clicks for each site, then the Share of all searches bars, including Everyone else, and the By keyword table, which downloads as share-of-voice.csv.",
        ],
        sections: [
          {
            h: "What does the default share of voice example show?",
            p: ["The Share of Voice Calculator's default example compares You, Rival A and Rival B on four wallet keywords with 19,300 monthly searches in total. The defaults are example inputs, not benchmarks. The arithmetic, with the default CTR curve:"],
            list: ["leather wallet (9,000 searches): You at #5 get 9,000 x 5% = 450 clicks, Rival A at #2 gets 1,350 and Rival B at #9 gets 180.", "slim leather wallet (2,400 searches): You at #3 get 240, Rival A at #1 gets 672, and Rival B does not rank.", "wallet repair (1,300 searches): You at #8 get 33 (32.5 rounded), Rival A does not rank, and Rival B at #2 gets 195.", "minimalist wallet (6,600 searches): You at #12 get 76 (a CTR of 1.8% x 0.8 x 0.8 = 1.152%), Rival A at #4 gets 462 and Rival B at #1 gets 1,848.", "Totals: You 799 clicks, a 4.1% share of voice; Rival A 2,484 clicks, 12.9%; Rival B 2,223 clicks, 11.5%; Everyone else 71.5%.", "Rival B's single #1 on minimalist wallet (1,848 clicks) is worth more than twice your total from four rankings."],
          },
          {
            h: "How do you read share of voice?",
            p: ["Share of voice is a comparison between sites, not a traffic count. Every site is measured with the same CTR curve, so the order between You, Rival A and Rival B holds up even when the absolute click numbers are off. Track the same keyword set with the same curve each month, and read the change in share rather than the level.", "Weighting by monthly searches means a top position on a large keyword counts for more than several top positions on small ones. A rank tracker's average position treats every keyword equally; share of voice does not.", "The shares do not add up to 100%. The Everyone else bar holds clicks to sites not listed, clicks on ads and other results page features, and searches that end without a click. In the default example, the three named sites take 28.5% of searches between them.", "Paid search has its own measure: Google Ads Help defines impression share as impressions divided by the total eligible impressions, which Google estimates. The Share of Voice Calculator measures estimated organic clicks instead, so the two figures are not comparable."],
          },
          {
            h: "What are the limits of the Share of Voice Calculator?",
            p: ["The Share of Voice Calculator estimates clicks from an assumed curve, so every share is an estimate. Other limits:"],
            list: ["One curve for every keyword. Real CTR at a position varies by query type and by what else the results page shows, such as ads, AI Overviews, maps or videos.", "Searches are estimates. Keyword tools give rounded or banded monthly search volumes, and those figures set the weight of each keyword.", "Positions are snapshots. Rankings change by day, device and location, so record them the same way each time.", "One position per site per keyword. A site with two URLs on the same results page counts once, at the position you enter.", "Beyond the end of the curve, CTR is extrapolated (the last CTR x 0.8 per extra position, minimum 0.2%), so deep positions add small, rough figures.", "Rows need a keyword and monthly searches above 0; other rows are skipped."],
          },
        ],
        faq: [
          ["How do you calculate SEO share of voice?", "For each keyword, multiply monthly searches by the CTR at each site's ranking position, add up the estimated clicks for each site, and divide by total searches. In the Share of Voice Calculator's default example, 799 estimated clicks out of 19,300 searches is a 4.1% share of voice."],
          ["Where do I get ranking positions for share of voice?", "Use one rank tracker for every site, or check each keyword in a private browser window on the same day. Google Search Console gives average position only for your own site, so it cannot supply competitor positions. Enter 0 in the Share of Voice Calculator where a site does not rank."],
          ["Which keywords should a share of voice report include?", "Include the keywords that bring customers, commercial and product searches first, and keep the same keyword set every month so that changes in share reflect rankings, not a different list. Run the Share of Voice Calculator once per keyword group to get a share for each product line."],
          ["Why does share of voice not add up to 100%?", "Clicks also go to sites you did not list, to ads and other results page features, and many searches end without any click. The Share of Voice Calculator shows that remainder as Everyone else: 71.5% in the default example."],
          ["Is SEO share of voice the same as impression share in Google Ads?", "No. Google Ads impression share is the impressions your ads received divided by the total impressions they were eligible for, as estimated by Google. SEO share of voice in the Share of Voice Calculator is estimated organic clicks divided by total searches across a keyword set."],
        ],
      },
    },
    {
      slug: "adsense-revenue-calculator", name: "AdSense Revenue Calculator", kind: "C",
      lead: "Estimate Google AdSense earnings per day, month and year from page views and either ad CTR and CPC or your page RPM, with earnings at other traffic levels.",
      fields: [{ id: "views", label: "Page views per month", type: "number", value: 60000, half: true, min: 0 }, { id: "ctr", label: "Ad CTR %", type: "number", value: 1.2, half: true, min: 0 }, { id: "cpc", label: "Average CPC", type: "number", value: 0.35, half: true, min: 0 }, { id: "rpm", label: "Or enter page RPM directly", hint: "overrides CTR and CPC", type: "number", value: "", half: true, min: 0 }],
      run: function (v) {
        var views = num(v.views), ctr = num(v.ctr), cpc = num(v.cpc), rpmIn = num(v.rpm);
        if (views <= 0) return { note: "Enter monthly page views." };
        var month = rpmIn > 0 ? (views / 1000) * rpmIn : (views * ctr * cpc) / 100, rpm = (month / views) * 1000, clicks = rpmIn > 0 ? 0 : (views * ctr) / 100;
        return [
          { stats: [["Per month", money(month)], ["Per day", money(month / 30)], ["Per year", money(month * 12)], ["Page RPM", money(rpm)], clicks ? ["Ad clicks per month", fmt(clicks)] : null].filter(Boolean) },
          { title: "What different traffic levels would earn at this RPM", table: { head: ["Page views per month", "Monthly earnings"], rows: [0.5, 1, 2, 5, 10].map(function (x) { return [fmt(views * x), money(((views * x) / 1000) * rpm)]; }) } },
          { note: "Earnings = page views x ad CTR x CPC. Page RPM = earnings / page views x 1,000. Your real CTR and CPC are in your AdSense reports; the defaults here are placeholders, not typical values." },
        ];
      },
      guideUpdated: "December 2026 against Google AdSense Help (page RPM and revenue share) and the AdSense announcement of November 2, 2023",
      guide: {
        about: [
          "The AdSense Revenue Calculator is a free Passive Array tool that estimates what a website could earn from Google AdSense display ads per day, per month and per year. It takes monthly page views plus either the ad click-through rate (CTR) and average cost per click (CPC), or a page RPM (revenue per 1,000 page views) from your own AdSense reports. The calculator runs in your browser and sends nothing you type to a server.",
          "The calculator uses two formulas. With CTR and CPC: monthly earnings = page views x ad CTR / 100 x CPC. With a page RPM entered, the RPM overrides CTR and CPC: monthly earnings = page views / 1,000 x page RPM. Earnings per day are monthly earnings / 30, earnings per year are monthly earnings x 12, and the page RPM shown is monthly earnings / page views x 1,000.",
          "The results show earnings per month, per day and per year, the page RPM and, when CTR and CPC are used, ad clicks per month. A table titled \"What different traffic levels would earn at this RPM\" repeats the estimate at half, the same, double, five times and ten times your page views.",
        ],
        how: [
          "To use the AdSense Revenue Calculator, enter Page views per month from your analytics or from the page views in your AdSense reports.",
          "If you have AdSense reports, enter your page RPM in Or enter page RPM directly. Page RPM is the most direct input and overrides CTR and CPC.",
          "Without AdSense data, enter an Ad CTR % and an Average CPC instead. The default CTR and CPC are placeholders, not typical values.",
          "Read Per month, Per day and Per year, and check the page RPM the estimate implies.",
          "Use the traffic table to see what more page views would earn at the same page RPM.",
        ],
        sections: [
          {
            h: "How much does the default AdSense example earn?",
            p: ["The AdSense Revenue Calculator's default example estimates $252 a month from 60,000 page views, a 1.2% ad CTR and a $0.35 average CPC. The defaults are placeholders, not typical AdSense figures. The arithmetic:"],
            list: ["Ad clicks: 60,000 x 1.2 / 100 = 720 clicks a month.", "Monthly earnings: 720 x $0.35 = $252.", "Per day: $252 / 30 = $8.40. Per year: $252 x 12 = $3,024.", "Page RPM: $252 / 60,000 x 1,000 = $4.20.", "At the same $4.20 page RPM, 30,000 page views earn $126 a month, 120,000 earn $504, 300,000 earn $1,260 and 600,000 earn $2,520.", "With a page RPM of $8 entered instead: 60,000 / 1,000 x $8 = $480 a month, $16.00 a day and $5,760 a year."],
          },
          {
            h: "What is page RPM in AdSense, and why is it the better input?",
            p: ["Page RPM is AdSense's estimated earnings per 1,000 page views. Google's AdSense Help calculates it as estimated earnings divided by the number of page views, multiplied by 1,000, and notes that RPM \"doesn't represent how much you've actually earned\": it is a way to compare revenue across pages, sites and months.", "Page RPM is the better input for the AdSense Revenue Calculator because AdSense no longer pays publishers mainly per click. Google announced on November 2, 2023 that AdSense would move from \"primarily paying publishers per click\" to \"the display industry standard of paying per impression\", and AdSense Help now says AdSense pays publishers an effective cost per mille (eCPM) for advertiser bids. The CTR x CPC formula is therefore an approximation, while a page RPM from your own reports already reflects everything your pages earned."],
          },
          {
            h: "What are the limits of the AdSense Revenue Calculator?",
            p: ["The AdSense Revenue Calculator multiplies the numbers you enter. It holds no AdSense data and does not know what your pages earn. Other limits:"],
            list: ["Revenue share. AdSense Help says publishers receive 80% of the revenue after the advertiser platform takes its fee, and keep about 68% when advertisers buy through Google Ads. Earnings and RPM in your AdSense reports are already after that share; a CPC taken from Google Ads keyword data is not.", "Page RPM changes with topic, audience country, season and ad placement, so one month's RPM is not a forecast for every month.", "A 30-day month. Per day divides the monthly figure by 30.", "Dollars only, with no currency conversion, payment threshold or tax.", "Estimates, not payments. Google describes RPM as an estimate that does not represent what you have actually earned, so treat every figure here as an estimate too."],
          },
        ],
        faq: [
          ["How much does AdSense pay per 1,000 page views?", "AdSense pays per 1,000 page views whatever your page RPM is, and page RPM ranges widely by topic, audience country, season and ad placement, so no single figure applies to every site. Your own page RPM is in your AdSense reports. Enter it in the AdSense Revenue Calculator to turn it into a monthly, daily and yearly estimate: at a $4.20 page RPM, 60,000 page views earn $252 a month."],
          ["What is the difference between RPM and CPM?", "CPM is what an advertiser pays per 1,000 ad impressions. Page RPM is what the publisher earns per 1,000 page views, after all ads on the page and the ad network's revenue share."],
          ["How do I calculate AdSense earnings?", "Multiply page views by ad CTR and by CPC: 60,000 page views x 1.2% CTR x $0.35 CPC = $252 a month. If you know your page RPM, use page views / 1,000 x page RPM instead. The AdSense Revenue Calculator does both and shows the daily and yearly figures."],
          ["How many page views do I need to earn $100 a month with AdSense?", "At the default example's $4.20 page RPM, about 23,810 page views a month earn $100 ($100 / $4.20 x 1,000). For your own site, divide the monthly target by your page RPM and multiply by 1,000; the higher the page RPM, the fewer page views you need."],
          ["How can I increase AdSense RPM?", "Topics with commercial intent, visitors from high-spending countries, and fewer but better placed ad units tend to raise page RPM, while more ads per page often lowers it. Also check that your ads.txt file lists your AdSense publisher ID; the Ads.txt Checker on Passive Array validates every line of the file."],
        ],
      },
    },
    {
      slug: "seo-pricing-calculator", name: "SEO Pricing Calculator", kind: "C",
      lead: "Price an SEO retainer or project from task hours, your hourly rate, tool costs and markup. Shows the monthly fee, effective rate and six-month total.",
      fields: [
        { id: "rate", label: "Hourly rate", type: "number", value: 60, half: true, min: 0 }, { id: "cur", label: "Currency symbol", type: "text", value: "$", half: true },
        { id: "tech", label: "Technical fixes and monitoring: hours per month", type: "number", value: 4, half: true, min: 0 }, { id: "kw", label: "Keyword research and planning: hours per month", type: "number", value: 3, half: true, min: 0 },
        { id: "content", label: "Content pieces per month", type: "number", value: 4, half: true, min: 0 }, { id: "per", label: "Hours per content piece", type: "number", value: 5, half: true, min: 0 },
        { id: "links", label: "Outreach and links: hours per month", type: "number", value: 6, half: true, min: 0 }, { id: "report", label: "Reporting and calls: hours per month", type: "number", value: 3, half: true, min: 0 },
        { id: "costs", label: "Tools and other costs per month", type: "number", value: 150, half: true, min: 0 }, { id: "margin", label: "Markup %", type: "number", value: 20, half: true, min: 0 },
      ],
      run: function (v) {
        var rate = num(v.rate), cur = v.cur || "$", parts = [["Technical", num(v.tech)], ["Keyword research", num(v.kw)], ["Content", num(v.content) * num(v.per)], ["Outreach and links", num(v.links)], ["Reporting", num(v.report)]];
        var hours = parts.reduce(function (a, p) { return a + p[1]; }, 0);
        if (!hours || !rate) return { note: "Enter an hourly rate and some hours." };
        var labour = hours * rate, costs = num(v.costs), price = (labour + costs) * (1 + num(v.margin) / 100);
        return [
          { stats: [["Monthly retainer", money(price, cur)], ["Hours per month", fmt(hours, 1)], ["Labour", money(labour, cur)], ["Effective hourly rate", money(safe(price - costs, hours), cur)], ["Six-month total", money(price * 6, cur)]] },
          { title: "Where the hours go", bars: parts.filter(function (p) { return p[1] > 0; }).map(function (p) { return [p[0], p[1], fmt(p[1], 1) + " h (" + money(p[1] * rate, cur) + ")"]; }) },
          { note: "This is arithmetic on your own numbers: (hours x rate + costs) x (1 + markup). It contains no market pricing data." },
        ];
      },
      guideUpdated: "December 2026 against the Ahrefs SEO pricing survey (updated August 15, 2024) and the SE Ranking agency pricing survey (December 13, 2024)",
      guide: {
        about: [
          "The SEO Pricing Calculator is a free tool that prices a monthly SEO retainer from the hours each task takes, your hourly rate, your monthly tool costs and a markup percentage. It suits freelancers, consultants and agencies who need a price they can explain line by line in a proposal. The calculator runs in your browser, recalculates as you type, and sends nothing you enter to a server.",
          "The SEO Pricing Calculator uses one formula: (total hours x hourly rate + monthly costs) x (1 + markup / 100). Total hours are the sum of five task lines: technical fixes and monitoring, keyword research and planning, content (content pieces per month x hours per content piece), outreach and links, and reporting and calls.",
          "The results show five figures: the monthly retainer, hours per month, labour (hours x hourly rate), the effective hourly rate and the six-month total (the monthly retainer x 6). A chart titled \"Where the hours go\" lists each task's hours and their labour value.",
          "The SEO Pricing Calculator contains no market pricing data. Every figure it shows is arithmetic on the numbers you enter, so the price is only as sound as your hour estimates and your hourly rate.",
        ],
        how: [
          "To use the SEO Pricing Calculator, enter your Hourly rate and the Currency symbol to show on the results, such as $, £ or €.",
          "Enter the hours per month for technical fixes and monitoring, keyword research and planning, outreach and links, and reporting and calls.",
          "Enter Content pieces per month and Hours per content piece. The calculator multiplies the two to get the content hours.",
          "Enter Tools and other costs per month: software subscriptions and any other monthly cost of doing the work.",
          "Enter a Markup % to cover the time you cannot bill.",
          "Read the Monthly retainer and the breakdown under it. Set a task to 0 hours to leave it out of the price and the chart.",
        ],
        sections: [
          {
            h: "What does the default SEO retainer example come to?",
            p: ["The SEO Pricing Calculator's default example prices an SEO retainer at $2,772 per month for 36 hours of work. The defaults are example inputs, not recommended or typical rates: an hourly rate of $60, 4 hours of technical work, 3 hours of keyword research, 4 content pieces at 5 hours each, 6 hours of outreach and links, 3 hours of reporting, $150 of tools and a 20% markup.", "The labour splits by task as the calculator's \"Where the hours go\" chart shows it: technical 4 hours ($240), keyword research 3 hours ($180), content 20 hours ($1,200), outreach and links 6 hours ($360) and reporting 3 hours ($180). Every hour is charged at the same rate whatever the task, so each extra hour on any line adds $72 to the default retainer ($60 plus the 20% markup). Content moves the default price most only because it has the most hours: 20 of the 36. The arithmetic runs in four lines:"],
            list: ["Labour: 36 hours x $60 = $2,160.", "Monthly retainer: ($2,160 + $150) x 1.20 = $2,772.", "Effective hourly rate: ($2,772 − $150) / 36 = $72.83.", "Six-month total: $2,772 x 6 = $16,632."],
          },
          {
            h: "What is the effective hourly rate, and why is it higher than the rate you enter?",
            p: ["In SEO pricing, the effective hourly rate is what a retainer pays per billed hour once tool and other costs are taken out: (monthly retainer − costs) / billed hours. The SEO Pricing Calculator shows it as Effective hourly rate, and it is higher than the hourly rate you enter whenever the markup is above 0%. Most of the uplift comes from the markup on labour. In the default example, the 20% markup on the $60 rate adds $12.00 per billed hour. The markup on $150 of tools adds another $30 a month, or $0.83 per billed hour over 36 hours, for an effective hourly rate of $72.83. With the markup set to 0%, the effective hourly rate equals the hourly rate you entered. The figure is per billed hour, not per hour worked: hours you cannot bill, such as sales and admin, are not in the 36, so what you earn per hour worked is lower."],
          },
          {
            h: "What hourly rates do SEO providers charge?",
            p: ["Two SEO pricing surveys dated 2024 report different hourly rate figures, and neither is a single market rate. Use them to sense-check the hourly rate you enter in the SEO Pricing Calculator, not to set it.", "Both surveys are polls of providers, not records of invoices. SE Ranking says its sample skews toward agencies with fewer than 10 people, and Ahrefs does not state when its poll ran. Location changes rates sharply: Ahrefs reports that \"SEOs in India, Central, and South America charge the least.\" The two surveys' hourly figures:"],
            list: ["Ahrefs polled 439 SEO service providers (article updated August 15, 2024): $75 to $100 per hour is the most popular hourly rate for SEOs, charged by 24% of respondents.", "SE Ranking surveyed 260 agencies (published December 13, 2024): 45% of agencies set their hourly rates between $50 and $100, the range SE Ranking names as its most popular hourly range, and 40% of agencies in the US and Canada charged over $125 per hour, against 6% of European agencies."],
          },
          {
            h: "How much does a monthly SEO retainer cost?",
            p: ["The most common monthly SEO retainer band in Ahrefs' poll of 439 SEO service providers (article updated August 15, 2024) was $501 to $1,000 a month, charged by 20.4% of respondents, and 68.8% charged $2,000 a month or less. Figures differ by who does the work and who the survey asked.", "To compare a quote with these figures, build it in the SEO Pricing Calculator from your own hours and rate first, then see where the monthly retainer falls. A survey average describes other providers' prices, not the hours a particular site needs. The survey figures by provider type:"],
            list: ["Ahrefs averages: $2,917 a month overall, $3,209 for agencies and $1,348 for freelancers. Ahrefs worked out its agency and freelancer averages by assuming every respondent charges the top of their price band, so those two lean high. Ahrefs does not say how it worked out the $2,917 overall figure, so it may lean high too.", "SE Ranking (260 agencies, published December 13, 2024): 64% of agencies charged below $1,000 a month. Most agencies in that sample serve small or local businesses."],
          },
          {
            h: "Should you charge hourly, monthly or per project?",
            p: ["Monthly retainers suit ongoing SEO work such as content and link building, fixed project prices suit audits and migrations with a clear end, and hourly billing suits consulting. Many providers offer more than one model: in Ahrefs' poll (updated August 15, 2024), 78.2% charged monthly retainers, 48.9% charged per project and 34.8% charged hourly, so the shares add up to more than 100%.", "To price a one-off project with the SEO Pricing Calculator:"],
            list: ["Enter the project's total hours in the task lines, as if the whole project took one month.", "Enter the project's tool and other costs in Tools and other costs per month.", "Read the Monthly retainer figure as the project price, and ignore the Six-month total."],
          },
          {
            h: "What are the limits of the SEO Pricing Calculator?",
            p: ["The SEO Pricing Calculator does not estimate how many hours a site needs: you supply every hour figure, and the price is only as accurate as those estimates. Other limits:"],
            list: ["No market rates. The calculator does not suggest an hourly rate or compare your price with other providers.", "No currency conversion. The currency symbol only changes the label on the results.", "The markup also applies to tool costs. To pass costs through at cost, leave Tools and other costs at 0 and add the costs to the retainer yourself.", "The six-month total assumes the same hours every month. If the first month includes extra setup work, price that month separately.", "No taxes are added.", "Nothing is saved. Reloading the page brings back the default example, so copy the figures into your proposal first.", "No return on investment. To estimate what the retainer could earn a client, enter it as the SEO cost in the SEO ROI Calculator on Passive Array."],
          },
        ],
        faq: [
          ["How do I calculate a price for SEO services?", "Add the hours each SEO task takes in a month, multiply by your hourly rate, add your monthly tool costs, then add a markup: (hours x hourly rate + costs) x (1 + markup / 100). The SEO Pricing Calculator does this arithmetic and shows the result as a monthly retainer with a breakdown by task."],
          ["How many hours does SEO take per month?", "The hours SEO takes per month are the sum of the hours its tasks need, so estimate each task and add them up: technical fixes and monitoring, keyword research and planning, content, outreach and links, and reporting and calls. The SEO Pricing Calculator's default example adds up to 36 hours a month, 20 of them for 4 content pieces at 5 hours each, but that is an example input, not a benchmark. The right total depends on the site's size, its competition and the goal, and neither survey cited on this page measured hours. As a rough cross-check only, Ahrefs' most common retainer band ($501 to $1,000 a month) divided by its most common hourly band ($75 to $100) gives an upper bound of about 5 to 13 hours a month, because a retainer also pays for tools and markup, so the labour hours inside it are fewer. That is arithmetic on two separate survey figures (article updated August 15, 2024), not a measured number of hours, and it sits far below the 36-hour default because the default is an example scope with 4 content pieces a month, not a typical retainer."],
          ["Why add a markup to an SEO price?", "A markup on an SEO price pays for hours you cannot bill, such as sales, admin, training and revisions. Without a markup, those hours are unpaid, so your earnings per hour worked fall below the rate you set. To size the markup, estimate the share of your working hours that you cannot bill; the markup that brings earnings per hour worked back to your rate is 1 / (1 − that share) − 1. For example, if 1 hour in 4 is unbillable (25%), a markup of about 33% restores the rate: 36 billed hours at $60 with a one-third (33.3%) markup earn $2,880, which is $60 for each of the 48 hours worked. In the SEO Pricing Calculator, the markup applies to tool costs as well as labour."],
          ["What costs should I include in an SEO quote?", "An SEO quote should include every monthly cost of doing the client's work: SEO software subscriptions, rank tracking, outreach tools, stock images, and outside work you pay for, such as freelance writing or developer time. In the SEO Pricing Calculator these go in Tools and other costs per month as one total; the default example uses $150, which is an example input, not a typical figure. Leave out costs you would pay without this client, such as your own website, which belong in your hourly rate or markup. The calculator's markup applies to these costs as well as to labour."],
          ["Can I use the SEO Pricing Calculator in pounds, euros or other currencies?", "Yes, the SEO Pricing Calculator works in any currency: type a symbol such as £ or € in the Currency symbol field, and enter the hourly rate and costs in that currency. The calculator does not convert between currencies; the symbol only labels the results."],
          ["Does the SEO Pricing Calculator save my numbers?", "No, the SEO Pricing Calculator does not save your numbers. The calculator runs in your browser, sends nothing you type to a server and stores nothing, so reloading the page brings back the default example."],
        ],
      },
    },
    {
      slug: "percentage-change-calculator", name: "Percentage Change Calculator", kind: "C",
      lead: "Calculate the percentage change between two numbers, for month over month and year over year traffic, clicks or revenue.",
      fields: [{ id: "old", label: "Earlier value", type: "number", value: 8200, half: true }, { id: "now", label: "Later value", type: "number", value: 9750, half: true }, { id: "periods", label: "Periods between them", hint: "optional, for the average rate per period", type: "number", value: 12, half: true, min: 1 }],
      run: function (v) {
        var a = num(v.old, NaN), b = num(v.now, NaN), n = num(v.periods, 1);
        if (isNaN(a) || isNaN(b)) return { note: "Enter both values." };
        if (a === 0) return { verdict: ["warn", "No percentage", "Percentage change from zero is undefined. The absolute change is " + fmt(b, 2) + "."] };
        var ch = ((b - a) / Math.abs(a)) * 100, st = [["Change", (ch >= 0 ? "+" : "") + ch.toFixed(2) + "%"], ["Absolute change", (b - a >= 0 ? "+" : "") + fmt(b - a, 2)]];
        /* A multiple only means something when both values are zero or above: -200 to 100 is not "-0.5 times". */
        if (a > 0 && b >= 0) st.push(["Multiple", (b / a).toFixed(2) + "x"]);
        if (n > 1 && a > 0 && b > 0) st.push(["Average per period", ((Math.pow(b / a, 1 / n) - 1) * 100 >= 0 ? "+" : "") + ((Math.pow(b / a, 1 / n) - 1) * 100).toFixed(2) + "%", "compound, over " + n + " periods"]);
        var back = ((a - b) / Math.abs(b || 1)) * 100;
        return [{ stats: st }, { verdict: ch >= 0 ? ["ok", "Increase", "Up " + ch.toFixed(2) + "% from " + fmt(a, 2) + " to " + fmt(b, 2) + "."] : ["bad", "Decrease", "Down " + Math.abs(ch).toFixed(2) + "% from " + fmt(a, 2) + " to " + fmt(b, 2) + "."] }, b ? { note: "Formula: (later - earlier) / earlier x 100. To get back from " + fmt(b, 2) + " to " + fmt(a, 2) + " would take a " + (back >= 0 ? "+" : "") + back.toFixed(2) + "% change, which is why a 50% drop needs a 100% rise to recover." } : null];
      },
      checkedOn: "2026-12-20",
      guideUpdated: "December 2026 against Search Console Help on comparing date ranges in the Performance report and this calculator's own formulas",
      guideSources: [
        { name: "Search Console Help: Performance report, advanced filtering and comparison", url: "https://support.google.com/webmasters/answer/17011165" },
      ],
      guide: {
        about: [
          "Percentage change is the difference between two values divided by the earlier one, times 100. It is the figure behind every month over month and year over year line in an SEO report. Enter the two numbers; add the number of periods between them and the calculator also gives the average compound change per period.",
          "Compare like with like. Search traffic is seasonal, so year over year, the same month against the same month, is usually a fairer comparison than month over month.",
        ],
        how: [
          "Enter the earlier value and the later value, such as clicks last March and clicks this March. The sample compares 8,200 with 9,750.",
          "Optionally enter the number of periods between them, such as 12 for twelve months, to get the average compound change per period.",
          "Read the change, the absolute change and the multiple, then the note, which shows the change needed to get back to the earlier value.",
          "Copy the figures into your report together with both raw numbers, so readers can check them.",
        ],
        sections: [
          {
            h: "How is percentage change calculated?",
            p: [
              "Subtract the earlier value from the later one, divide by the earlier value, and multiply by 100. For the sample, 9,750 minus 8,200 is 1,550, and 1,550 divided by 8,200 is 0.189, so the change is plus 18.90 percent and the later value is 1.19 times the earlier one. These are the results for five inputs:",
            ],
            table: {
              head: ["Earlier", "Later", "Periods", "Change", "Average per period"],
              rows: [
                ["8,200", "9,750", "12", "+18.90%", "+1.45%, compound"],
                ["1,200", "900", "3", "-25.00%", "-9.14%, compound"],
                ["100", "50", "1", "-50.00%", ""],
                ["50", "100", "1", "+100.00%", ""],
                ["0", "40", "1", "No percentage", ""],
              ],
            },
            after: ["The average per period is the steady rate that, applied every period, turns the earlier value into the later one. For the sample, 1.45 percent a month for 12 months gives 18.90 percent. Dividing 18.90 by 12 would give 1.58 percent, which overstates the monthly rate because it ignores compounding."],
          },
          {
            h: "Why does a fall need a bigger rise to recover?",
            p: [
              "Each percentage is taken from its own starting point. From 100, a 50 percent fall leaves 50, and getting from 50 back to 100 needs a 100 percent rise. The note under every result shows this return figure: going from 9,750 back to 8,200 would be a 15.90 percent fall, smaller than the 18.90 percent rise because the base is larger.",
              "Rates need extra care. If a click through rate goes from 2 percent to 3 percent, it rose by one percentage point, which is a 50 percent increase. Both statements are true, so say which one you mean: calling it a 50 percent rise when readers expect points makes a small change sound large.",
              "When the earlier value is negative, such as a loss of 200 that becomes a profit of 100, the calculator divides by the size of the earlier value and reports plus 150 percent. That follows a common convention, but percentages across zero are easy to misread, so report the absolute change alongside them. The multiple is hidden in that case because it has no sensible meaning.",
            ],
          },
          {
            h: "How should SEO reports compare periods?",
            p: [
              "Search demand is seasonal, so compare like with like: this month against the same month last year, unless you are watching a short term change such as a site migration. Google's Search Console help on [advanced filtering and comparison](https://support.google.com/webmasters/answer/17011165) describes comparing different time periods, such as this week versus last week, and when comparing two date ranges suggests the weekly or monthly granularity option, because aggregating by week or month neutralizes the day of the week effect.",
              "In a Performance report comparison the results table shows a Difference column. Use this calculator when you need the percentage for a summary, a slide or a client email, or the compound monthly rate across a longer span.",
              "Small numbers swing wildly in percentage terms. A page that goes from 4 clicks to 10 is up 150 percent, yet six extra clicks can be chance. Quote the raw numbers with every percentage, and treat large percentages on small bases with caution.",
            ],
          },
        ],
        faq: [
          ["How do I calculate year over year growth?", "Subtract last year's value from this year's, divide by last year's, and multiply by 100."],
          ["Why is a 50% drop not undone by a 50% rise?", "Because the second percentage is taken from a smaller base. From 100 down 50% is 50; up 50% from there is only 75."],
          ["What is the difference between percent and percentage points?", "A rate going from 2% to 3% rose by one percentage point, which is a 50% increase. Say which you mean."],
          ["What is the compound average per period?", "The single rate that, repeated every period, takes the earlier value to the later one. It is shown when you enter more than one period and both values are above zero."],
          ["Why is there no result when the earlier value is zero?", "A change from zero cannot be expressed as a percentage, because any increase from nothing is infinitely large in relative terms. The calculator shows the absolute change instead."],
        ],
      },
    },
    {
      slug: "seo-audit-checklist", name: "SEO Audit Checklist", kind: "C",
      lead: "Work through a 37-item SEO audit checklist in seven sections, from crawling and indexing to links and local, with progress by section and a to-do list.",
      fields: AUDIT, run: checklistRun(AUDIT, "seo-audit-todo.txt"),
      guideUpdated: "December 2026 against Google Search Central (SEO Starter Guide, robots.txt introduction)",
      guide: {
        about: [
          "The SEO Audit Checklist is a free Passive Array tool that lists 37 checks a website should pass to be crawled, indexed and understood by search engines, in seven sections: Crawling, Indexing, On-page, Content, Speed and mobile, Structured data and security, and Links and local. Tick each item once it is confirmed, and the checklist shows how many are done, the progress in each section and the list still to do.",
          "The SEO Audit Checklist orders its sections the way problems should be fixed. Crawling and Indexing come first, because a page that search engines cannot reach or index gains nothing from better titles, content or speed. On-page and Content follow, then Speed and mobile, Structured data and security, and Links and local.",
          "The items follow current Google guidance and leave out retired advice. Google's SEO Starter Guide says Google Search does not use the keywords meta tag, and that you usually do not need to submit a site, because Google finds most pages through links from pages it has already crawled.",
        ],
        how: [
          "To use the SEO Audit Checklist, open Google Search Console for the site and have the site's robots.txt, XML sitemap and a list of its key pages to hand.",
          "Work through the sections in order, starting with Crawling and Indexing, and tick each item only once you have confirmed it.",
          "Use a checker for each item where one exists, for example the HTTP Status Code Checker, Canonical Tag Checker or Schema Markup Validator on Passive Array.",
          "Read Done, Progress and Remaining, and the bar for each section, to see where the gaps are.",
          "Download the Still to do list as seo-audit-todo.txt before you close the page, because ticks are not saved.",
        ],
        sections: [
          {
            h: "What does the SEO Audit Checklist cover?",
            p: ["The SEO Audit Checklist has 37 items. Each section, with its number of items and what it checks:"],
            list: ["Crawling (6): robots.txt answers 200 and blocks nothing that should rank; the XML sitemap is listed, submitted and holds only indexable 200 URLs; key pages are within three or four clicks of the homepage; internal links skip redirects; no internal link is broken.", "Indexing (6): the Search Console page indexing report; no accidental noindex tags or X-Robots-Tag headers; one self-referencing canonical per page; one version of http/https and www/non-www; a real 404 or 410 status for missing pages; parameter URLs kept out of the index.", "On-page (6): unique title tags and meta descriptions, one H1, a logical heading order, descriptive alt text and readable URLs.", "Content (5): one main search intent per page; no two pages competing for the same query; thin or duplicate pages improved, merged or removed; author, dates and sources shown; key pages reviewed in the last year.", "Speed and mobile (5): Core Web Vitals, the viewport meta tag, image compression and lazy loading, gzip or Brotli compression, and unused scripts removed.", "Structured data and security (5): structured data that matches the page and passes the Rich Results Test, Organization or LocalBusiness markup, breadcrumb markup, HTTPS with a valid certificate, and no mixed content.", "Links and local (4): the Search Console links report, redirects for lost pages with backlinks, a consistent business name, address and phone, and a complete Google Business Profile for local businesses."],
          },
          {
            h: "Which SEO audit problems should you fix first?",
            p: ["Fix crawling and indexing problems first, because they decide whether a page can appear in Google at all. In the SEO Audit Checklist those are the first 12 items: ticking them gives 12 of 37 done and 32% progress, with the Crawling and Indexing bars full.", "Blocking and noindex do different jobs. Google Search Central's robots.txt guide says robots.txt is not a mechanism for keeping a web page out of Google; use a noindex rule or password protection instead. Google's noindex documentation adds that a crawler blocked by robots.txt never sees the noindex rule, so the page can still appear in search results.", "Then sort the remaining items by reach. A template problem, such as a missing title tag pattern or a slow shared script, affects every page built from that template, while a single broken image affects one page.", "Duplicate content is a cleanup task, not an emergency. Google's SEO Starter Guide says content reachable under several URLs is inefficient but does not cause a manual action; the canonical and Content items deal with it."],
          },
          {
            h: "What are the limits of the SEO Audit Checklist?",
            p: ["The SEO Audit Checklist records what you have confirmed; it does not crawl the site or test anything itself. Other limits:"],
            list: ["Ticks are not saved. Reloading the page clears them, so download the remaining list as you go.", "Every item counts the same. Progress is items ticked divided by 37, so a minor item counts as much as a site-wide noindex.", "Sample checks. Large sites need a crawler to confirm items such as broken links or click depth across every URL.", "Not every item applies. Google Business Profile and LocalBusiness markup matter only for businesses with a location or service area; tick items that do not apply so the remaining list stays useful.", "No ranking promise. Passing every check removes technical barriers; it does not make a page rank, which still depends on content that answers the search and on links.", "Results take time. Google's SEO Starter Guide says some changes take effect in a few hours and others can take several months."],
          },
        ],
        faq: [
          ["What does an SEO audit check?", "An SEO audit checks that search engines can crawl and index a site's pages and understand what each page is about, then reviews content, speed, structured data and links. The SEO Audit Checklist covers this in 37 items across seven sections, starting with Crawling and Indexing."],
          ["How often should I run an SEO audit?", "Run a full SEO audit once or twice a year, and a shorter check of the Crawling and Indexing items after any redesign, migration or platform change. For a migration, the Site Migration SEO Checklist covers the steps before, during and after launch."],
          ["What should I fix first in an SEO audit?", "Fix anything in the Crawling and Indexing sections first. A page that search engines cannot crawl or index gains nothing from better titles, content or speed, so these 12 items come before the other 25 in the SEO Audit Checklist."],
          ["What tools do I need for an SEO audit?", "Google Search Console covers most items: the page indexing report, the Core Web Vitals report and the links report. Free Passive Array checkers cover single items, such as the HTTP Status Code Checker, Redirect Chain Checker, Canonical Tag Checker, Meta Robots Tag Checker, Core Web Vitals Checker and Schema Markup Validator."],
          ["Does the meta keywords tag still matter for SEO?", "Not for Google. Google's SEO Starter Guide says Google Search does not use the keywords meta tag, so the SEO Audit Checklist leaves it out."],
        ],
      },
    },
    {
      slug: "site-migration-checklist", name: "Site Migration SEO Checklist", kind: "C",
      lead: "Follow a 25-step SEO checklist for a redesign, platform change or domain move: 10 steps before launch, 8 on launch day and 7 after.",
      fields: MIGRATION, run: checklistRun(MIGRATION, "site-migration-todo.txt"),
      guideUpdated: "December 2026 against Google Search Central (site moves with URL changes, redirects, robots.txt introduction)",
      guide: {
        about: [
          "The Site Migration SEO Checklist is a free Passive Array tool that lists 25 steps for keeping search traffic through a site migration: 10 before launch, 8 on launch day and 7 after launch. A site migration is any change to a site's URLs, structure, platform, host or domain. Tick each step when it is done, and the checklist shows progress in each phase and the steps still to do.",
          "The core of every migration with URL changes is the redirect map: each old URL sent to its closest new URL with a single permanent redirect. Google Search Central recommends HTTP permanent redirects, such as 301 and 308, for site moves. The other steps on the Site Migration SEO Checklist confirm that the map is complete and that nothing blocks search engines from the new site.",
          "The common causes of lasting traffic loss after a migration are old URLs that stop working, redirects to the wrong page, content removed in the move and a new site left blocked from crawling. Each of these has a step on the checklist.",
        ],
        how: [
          "To use the Site Migration SEO Checklist, start the Before launch phase well before the launch date, because crawling the old site and mapping every URL take the longest.",
          "Tick each step as it is completed, phase by phase: Before launch, then Launch day, then After launch.",
          "Use a checker for steps that can be tested, such as the Redirect Map Builder for the URL map, the Redirect Chain Checker for single-hop redirects and the Sitemap Status Checker for the new sitemap.",
          "Read Done, Progress and Remaining, and the bar for each phase, to see what is left.",
          "Download the Still to do list as site-migration-todo.txt before you close the page, because ticks are not saved.",
        ],
        sections: [
          {
            h: "What does the Site Migration SEO Checklist cover?",
            p: ["The Site Migration SEO Checklist has 25 steps in three phases:"],
            list: ["Before launch (10): crawl the old site and save every URL; export a Search Console and analytics baseline and the list of pages with backlinks; map every old URL one to one; write single-hop 301 redirects and test them on staging; keep titles, descriptions, headings and copy unless there is a reason to change them; check canonicals, hreflang and structured data; password-protect staging; prepare the new XML sitemap; lower DNS TTL a day or two before a host or domain change.", "Launch day (8): remove the staging password and noindex tags; check that robots.txt does not disallow everything; put the redirects live and test a sample from every section; confirm key pages answer 200 over HTTPS; submit the new sitemap; use the Change of Address tool for a domain change; confirm analytics fires; update internal links.", "After launch (7): crawl the old URL list and confirm each URL ends on a 200 page in one hop; watch Search Console daily for two weeks; compare against the baseline weekly; ask key linking sites to update their links; update Google Business Profile, social profiles and ads; keep the redirects for at least a year; keep the old domain registered."],
          },
          {
            h: "What does Google recommend for a site move with URL changes?",
            p: ["Google Search Central's guide to site moves with URL changes recommends HTTP permanent redirects, such as 301 and 308, from each old URL to its new URL, and says to keep the redirects for as long as possible, generally at least 1 year. The Site Migration SEO Checklist asks for at least a year, ideally permanently, because links to the old addresses keep arriving.", "The Change of Address tool in Google Search Console is needed only when moving from one domain or subdomain to another, according to the same guide; a move from HTTP to HTTPS or between www and non-www does not need it.", "Google says the visibility of content in Search may fluctuate temporarily during a move, and that a small to medium-sized website can take a few weeks for most pages to move, larger sites longer. Compare against the baseline weekly rather than reacting to the first few days.", "Staging needs a password, not only robots.txt. Google's robots.txt guide says robots.txt is not a mechanism for keeping a web page out of Google, so a staging site blocked only by robots.txt can still appear in results. The launch day steps then remove the password, the noindex tags and any robots.txt blocks used during the build."],
          },
          {
            h: "What are the limits of the Site Migration SEO Checklist?",
            p: ["The Site Migration SEO Checklist records what you have done; it does not test redirects or crawl either site. Other limits:"],
            list: ["Ticks are not saved. Reloading the page clears them, so download the remaining list after each work session.", "Every step counts the same. Progress is steps ticked divided by 25, although the redirect map matters far more than updating social profiles.", "Not every step applies. The Change of Address tool and keeping the old domain apply to domain moves, and lowering DNS TTL applies to host or domain changes; a redesign on the same URLs needs none of them.", "One change at a time is safer. Changing design, URLs and platform together makes a traffic drop hard to trace to a cause, and the checklist does not split a combined migration into stages.", "Large sites need more. Sites with many thousands of URLs need a crawler and server logs to confirm the redirect map, beyond the sample checks on the list."],
          },
        ],
        faq: [
          ["Will a site migration hurt my rankings?", "A temporary dip is common: Google Search Central says visibility in Search may fluctuate during a site move, and a small to medium-sized site can take a few weeks for most pages to move. Lasting losses usually trace back to missing or wrong redirects, removed content or a blocked new site, which the Site Migration SEO Checklist covers."],
          ["How long should redirects stay in place after a migration?", "At least a year, and permanently if possible. Google Search Central recommends keeping redirects for as long as possible, generally at least 1 year, and links to the old URLs keep arriving long after the move."],
          ["Should I use 301 or 302 redirects for a site migration?", "Use permanent redirects, such as 301 or 308. Google Search Central recommends permanent redirects for a site move, and its redirects documentation says temporary redirects (302, 303 and 307) keep showing the old source page in search results."],
          ["Do I need the Change of Address tool for a site migration?", "Only for a move from one domain or subdomain to another. Google Search Central says the Change of Address tool in Search Console is not needed for an HTTP to HTTPS move or a switch between www and non-www."],
          ["Should I change design and URLs at the same time?", "Avoid it if you can. Changing one thing at a time makes it possible to tell what caused a change in traffic; when design, URLs and platform change together, a drop is hard to trace. If they must change together, follow every step in the Site Migration SEO Checklist and keep the baseline exports."],
        ],
      },
    },
  ]);

  /* Standard normal cumulative distribution (Abramowitz and Stegun 7.1.26 for erf). */
  function cdf(x) {
    var t = 1 / (1 + 0.3275911 * Math.abs(x) / Math.SQRT2), y = 1 - (((((1.061405429 * t - 1.453152027) * t) + 1.421413741) * t - 0.284496736) * t + 0.254829592) * t * Math.exp(-(x * x) / 2);
    return 0.5 * (1 + (x >= 0 ? y : -y));
  }
})(typeof module === "object" && module.exports ? require("../kit.js") : window.PA);
