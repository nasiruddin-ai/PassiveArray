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
      lead: "Upload a Search Console queries export and get your striking-distance keywords, low click-through queries and totals in seconds.",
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
      guideUpdated: "December 2026 against Google Search Console Help (the Performance report, its dimensions and data groupings, exporting report data, and how clicks, impressions and position are counted) and the Search Central blog post on performance data filtering and limits (October 2022)",
      guide: {
        about: [
          "A Search Console export analyzer turns the queries file from Google Search Console into a short list of pages to work on. Upload Queries.csv or paste its rows, press Analyze export, and the tool totals your clicks and impressions, then pulls out two lists: striking-distance queries that rank just below the top spots, and page-one queries that earn far fewer clicks than your other page-one results. The file is read in your browser and is not uploaded anywhere.",
          "Search Console Help defines the numbers in the file. A click is counted when someone clicks through from Google Search to a page outside Google, and an impression when your site appears in the results. Click-through rate is clicks divided by impressions. Position is the topmost position held by a link to your site, where 1 is the top, averaged across queries.",
          "The low click-through threshold is relative to your own data: half the median click-through rate of your page-one queries. It is not an industry benchmark, because click-through varies widely with the type of search and with what else appears on the results page, so the only fair comparison is with your own rows.",
        ],
        how: [
          "In Search Console, open the Performance report for web search, set the date range and any filters you want, then use the export button and download the CSV. Search Console Help says an export keeps the filters and grouping you applied and is truncated to 1,000 rows. Unzip the download and keep Queries.csv.",
          "Choose that file under Queries.csv from a Search Console export, or paste rows into Or paste the rows. Keep the header line if you have it. Rows pasted without one are recognised too: when the second and third cells of the first line are numbers, that line is read as data, with the columns taken in the order query, clicks, impressions, CTR, position. Rows copied from Google Sheets or Excel work, because commas, tabs and semicolons are all recognised as separators.",
          "Change Striking distance from position and to position if 8 to 20 does not suit your site. Both ends of the range are included.",
          "Press Analyze export. Read the five figures at the top, then the striking-distance table and the low click-through table.",
          "Download each table with its CSV button and work through it page by page, starting from the rows with the most impressions.",
        ],
        sections: [
          {
            h: "How to read the two lists",
            p: [
              "Striking distance lists every query whose average position falls inside your range, sorted so the query with the most impressions comes first. These already rank just off the top spots, so improving the page that ranks is usually quicker than writing a new one. Queries.csv has no page column, so to find that page, filter the Search Console report by the query and look at the pages dimension. Then check that the page answers the query directly, covers what people searching it need, and has internal links from related pages.",
              "Low click-through on page one lists queries at position 10 or better with at least 100 impressions and a click-through rate below half the median for all page-one rows in your file; the median itself is printed in the note under the table. For these, search the query yourself and look at your result as a searcher would: is the title the one you wrote, does the description answer the question, and what else on the page is drawing the clicks? Rewriting the title and meta description is the usual fix.",
              "Click-through rate is recalculated here from clicks and impressions, so the CTR column in your file is not read. Branded queries often sit at position 1 with very high click-through and pull the median up. To judge non-brand queries on their own, run the file through the Brand vs Non-Brand Traffic Splitter first, download its non-brand list and analyze that file here.",
              "Both lists are built from the Position column. An export without a Position column gets totals only: the five figures, with Average position shown as n/a, and a note where the two tables would be.",
            ],
          },
          {
            h: "Why the totals do not match Search Console",
            p: [
              "The export holds at most 1,000 rows, which Search Console Help calls representative examples of your data, and it notes that the totals shown in the report still include the rows that were cut. On top of that, a Search Central post from October 2022 explains anonymised queries: queries not issued by more than a few dozen users over a two to three month period are never shown as rows, though they are counted in the chart totals unless you filter by query. Adding up the rows of Queries.csv therefore gives lower clicks and impressions than the chart.",
              "Search Console Help also says chart totals can differ from table totals because queries are aggregated by property while pages are aggregated by page. And the Average position figure here is weighted by impressions across the rows in your file, so it will not equal the average on the Search Console chart.",
              "If you need more than 1,000 queries, the same October 2022 post says the Search Console API can return up to 50,000 rows per day per site per search type, and Search Console Help says the most complete list of queries comes from bulk data exports.",
            ],
          },
          {
            h: "This analyzer or the Search Console interface?",
            p: [
              "Search Console is where the data lives. It lets you compare date ranges, filter by query, page, country or device, and see which page ranks for a query. This tool adds no data. It sorts an export into two lists with fixed, visible rules and a page-one median calculated from your own rows, so you can hand a colleague a ready-made CSV of queries to work on instead of a set of filter instructions.",
              "Use the interface to investigate a single query and the analyzer to triage the whole export. Run it again on a fresh export a few weeks after you change a page, with the same date length, to see whether the queries you worked on have moved out of the striking-distance list.",
            ],
          },
        ],
        faq: [
          ["Where do I get the file?", GSC_NOTE],
          ["What is a striking-distance keyword?", "A query where you rank close to the top results but not in them, commonly taken as positions 8 to 20. The range is a convention; adjust it in the two fields."],
          ["Is average position reliable?", "Use it as a guide. Each row's position averages the topmost spot your site held across many searches in the date range, mixing countries, devices and days. A query at 9.6 may have ranked 4 for some searches and 20 for others."],
          ["Can I use an export with headings in another language or decimal commas?", "Headings the tool does not recognise fall back to column order: query, clicks, impressions, CTR, position. Decimal commas are understood too: a comma followed by one or two final digits is read as the decimal mark, so a position written 8,4 is read as 8.4 and 1.234,5 as 1234.5, while 1,234 is still read as a thousands separator."],
          ["Why is the low click-through table empty?", "Either no page-one query has 100 impressions or more, or none falls below half your page-one median, which is common on small or very branded sites. If the table is missing altogether rather than empty, the file has no Position column, and the tool shows totals instead of guessing positions."],
        ],
      },
    },
    {
      slug: "brand-vs-non-brand-traffic-splitter", name: "Brand vs Non-Brand Traffic Splitter", kind: "C", button: "Split traffic",
      lead: "Split a Search Console queries export into branded and non-branded clicks and impressions using your own brand terms.",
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
      guide: {
        about: [
          "Branded searches come from people who already know you. Non-branded searches are how new people find you. Mixing the two hides what SEO work is achieving, because a marketing campaign or a mention in the news can lift branded clicks while non-branded traffic stands still. This tool splits a Search Console export by the brand terms you enter and totals each side.",
          "A query counts as branded when it contains any of your terms, with or without spaces, so \"north field wallets\" matches \"northfield\". Add common misspellings to catch the rest.",
        ],
        faq: [
          ["What is a healthy brand to non-brand ratio?", "There is no correct ratio. A well-known brand will be mostly branded; a new site mostly non-branded. Track how each side changes over time instead of the split itself."],
          ["Why is branded click-through so much higher?", "People searching for a brand by name want that brand, and it usually ranks first. That is why branded queries should be excluded when you judge titles and descriptions."],
          ["Can Search Console do this itself?", "It can filter queries with a regular expression, but only one side at a time. This tool shows both sides together and exports each list."],
        ],
      },
    },
    {
      slug: "ctr-curve-builder", name: "CTR Curve Builder", kind: "C", button: "Build curve",
      lead: "Build your own click-through rate by position curve from a Search Console export, instead of relying on an industry average.",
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
      guide: {
        about: [
          "A click-through curve says what share of searchers click a result at each ranking position. Published curves are averages over other people's sites and searches, and they differ a great deal from one industry and results page to another. Your own Search Console data gives the curve that applies to you. This tool groups your queries by rounded average position and divides clicks by impressions for each group.",
          "Exclude brand terms before building the curve. Branded queries have very high click-through at position one and would inflate the top of the curve for every other use.",
        ],
        faq: [
          ["Why does my curve look uneven?", "Each position is built from the queries that happen to rank there. With few queries, one unusual query can lift or sink a position. Use a longer date range, or raise the impression threshold."],
          ["Why is the CTR calculated from totals?", "Dividing total clicks by total impressions weights each query by how often it was seen. Averaging the CTR column would give a one-impression query the same weight as a ten-thousand-impression one."],
          ["What is the curve used for?", "Forecasting. Multiply a keyword's monthly searches by the CTR at the position you expect to reach to estimate clicks."],
        ],
      },
    },
    {
      slug: "ctr-calculator", name: "CTR Calculator", kind: "C",
      lead: "Calculate click-through rate from clicks and impressions, or work out the clicks or impressions needed to hit a target CTR.",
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
      guide: {
        about: [
          "Click-through rate is the share of people who saw a link and clicked it: clicks divided by impressions, multiplied by 100. It applies equally to search results, ads and emails. Enter the two numbers and the calculator returns the rate, and if you add a target it shows how many more clicks that target needs.",
          "There is no single good CTR. In search it depends mostly on ranking position and on what else appears on the results page; in ads it depends on the format and audience. Compare a page with its own history and with your other pages at a similar position.",
        ],
        faq: [
          ["How is CTR calculated?", "Clicks divided by impressions, times 100. 320 clicks from 12,500 impressions is 2.56%."],
          ["What is a good CTR for organic search?", "It depends on position, so there is no universal figure. Build your own curve from Search Console with the CTR curve builder and compare against that."],
          ["How do I improve CTR?", "For search results: a clearer, more specific title, a description that states the benefit, and structured data where a rich result is available."],
        ],
      },
    },
    {
      slug: "organic-traffic-estimator", name: "Organic Traffic Estimator", kind: "C",
      lead: "Estimate monthly organic clicks for a list of keywords from their search volume and the position you expect to rank.",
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
      guide: {
        about: [
          "The standard way to forecast SEO traffic is to multiply each keyword's monthly searches by the click-through rate expected at the position you think you can reach. This calculator does that for a list of keywords and totals the result. You supply the search volumes from whichever keyword tool you use.",
          "The weak point of any such forecast is the click-through curve. The default here is an illustrative assumption. Real click-through varies with ads, AI answers, maps and other features on the results page, so replace the curve with one built from your own Search Console data.",
        ],
        faq: [
          ["How accurate is a traffic estimate?", "Treat it as a rough range. Search volumes are themselves estimates, positions move, and click-through differs by query. It is good for comparing opportunities, not for promising a number."],
          ["Why does a page get more traffic than this predicts?", "A page ranks for many related searches beyond its main keyword. Estimates based on a keyword list undercount that long tail."],
          ["What position should I assume?", "Be conservative. Use the position of sites similar in strength to yours, not position one."],
        ],
      },
    },
    {
      slug: "organic-traffic-value-calculator", name: "Organic Traffic Value Calculator", kind: "C",
      lead: "Work out what your organic clicks would cost if you had to buy them as ads, keyword by keyword.",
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
      guide: {
        about: [
          "Traffic value puts a price on organic search: what you would pay to get the same clicks from ads. For each keyword it multiplies your organic clicks by the cost per click advertisers pay. It is a useful way to explain SEO results to people who think in budgets.",
          "It is not revenue. A click worth two dollars to an advertiser may earn you more or less than that. Use it to compare periods and to weigh SEO spend against ad spend, and use your own conversion data for profit.",
        ],
        faq: [
          ["Where do I find cost per click?", "Google Ads Keyword Planner shows a top-of-page bid range for each keyword. Use the low end for a cautious figure."],
          ["Is traffic value the same as ROI?", "No. ROI compares profit earned with money spent. Traffic value is the replacement cost of the clicks."],
          ["Why is my traffic value low when traffic is high?", "Informational searches attract few advertisers, so their cost per click is low. Commercial searches are worth more per click."],
        ],
      },
    },
    {
      slug: "traffic-forecast-calculator", name: "Traffic Forecast Calculator", kind: "C",
      lead: "Project website traffic forward month by month from a starting figure and a monthly growth rate.",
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
      guide: {
        about: [
          "This calculator applies compound growth: each month's traffic is the month before multiplied by one plus the growth rate. Small monthly rates add up quickly, since 6% a month roughly doubles traffic in a year. Enter where you are, the rate you expect, and optionally a goal to see when you would reach it.",
          "Base the rate on your own history. Take the last six to twelve months from analytics, work out the average month over month change, and use something a little lower. A forecast is only as good as that assumption.",
        ],
        faq: [
          ["What monthly growth rate is realistic?", "It depends entirely on the site's age, size and investment. Small new sites can grow fast from a low base; large sites grow slowly. Use your own recent average."],
          ["Why does growth look exponential?", "Because each month builds on the last. In practice growth usually slows as a site covers its market, so long projections overstate the result."],
          ["How do I calculate my past growth rate?", "Divide this month's visits by last month's, subtract one and multiply by 100. The percentage change calculator does this for you."],
        ],
      },
    },
    {
      slug: "conversion-rate-calculator", name: "Conversion Rate Calculator", kind: "C",
      lead: "Calculate conversion rate, revenue per visitor and what a higher conversion rate would be worth.",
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
      guide: {
        about: [
          "Conversion rate is the share of visitors who do the thing you want: buy, sign up, enquire. It is conversions divided by visitors, multiplied by 100. Add an average value and the calculator also shows revenue and revenue per visitor, which is the number that tells you what a visit is worth.",
          "The target field shows the payoff of improving the rate with the same traffic. That comparison is often the strongest argument for working on pages you already have before chasing more visitors.",
        ],
        faq: [
          ["What is a good conversion rate?", "It varies too much by industry, price and traffic source for one figure to be useful. Compare against your own past periods and between your own channels."],
          ["Should I use visitors or sessions?", "Either, as long as you are consistent. Sessions give a lower rate because one person can visit several times before converting."],
          ["Does organic traffic convert differently?", "Usually, yes. Visitors from a search for a specific product behave differently from visitors reading a how-to article. Measure conversion by landing page type."],
        ],
      },
    },
    {
      slug: "ab-test-significance-calculator", name: "A/B Test Significance Calculator", kind: "C",
      lead: "Check whether the difference between two variants in an A/B test is statistically significant, with p-value and confidence interval.",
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
      guide: {
        about: [
          "When two versions of a page convert at different rates, some of that difference is always luck. A significance test estimates how likely it is to see a gap this large if the two versions were really the same. That probability is the p-value. This calculator uses the two-sided two-proportion z-test, the standard method for conversion data.",
          "A result is called significant when the p-value is below one minus the confidence level, so below 0.05 at 95%. The confidence interval shows the plausible range for the true difference, which is more useful than a yes or no.",
        ],
        faq: [
          ["What does 95% confidence mean?", "If the variants were truly identical, a difference this large would appear by chance less than 5% of the time. It does not mean there is a 95% chance that B is better."],
          ["How long should an A/B test run?", "Until it reaches the sample size you calculated before starting, and for at least one full week so weekday and weekend behaviour are both included."],
          ["Can I stop when it turns significant?", "No. Results swing early on, and stopping at the first significant reading produces many false winners. Fix the sample size in advance."],
        ],
      },
    },
    {
      slug: "ab-test-sample-size-calculator", name: "A/B Test Sample Size Calculator", kind: "C",
      lead: "Find how many visitors each variant needs before an A/B test can detect the improvement you care about.",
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
      guide: {
        about: [
          "A test with too few visitors cannot tell a real improvement from noise. Sample size depends on four things: your current conversion rate, the smallest lift you want to be able to detect, the confidence level, and the power, which is the chance of detecting that lift if it truly exists. This calculator uses the standard formula for comparing two proportions.",
          "The smaller the lift, the more visitors you need, and the relationship is steep: halving the lift roughly quadruples the sample. That is why low-traffic sites should test large changes instead of button colours.",
        ],
        faq: [
          ["What is minimum detectable effect?", "The smallest relative improvement the test is designed to detect. With a 5% rate and a 20% effect, the test is sized to detect a move to 6%."],
          ["What is statistical power?", "The probability that the test finds the effect if it is real. 80% is the usual choice, meaning one real effect in five would be missed."],
          ["Why at least seven days?", "Behaviour differs by day of the week. A test that covers only part of a week can be skewed by that pattern."],
        ],
      },
    },
    {
      slug: "roas-calculator", name: "ROAS, CPC, CPM and CPA Calculator", kind: "C",
      lead: "Calculate return on ad spend, cost per click, cost per thousand impressions, cost per acquisition and CTR from one set of campaign numbers.",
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
      guide: {
        about: [
          "Paid media runs on a handful of ratios. ROAS is revenue divided by spend. CPC is what each click cost. CPM is the cost of a thousand impressions. CPA is the cost of each conversion. Enter one campaign's totals and this calculator returns all of them together, so you can see where a campaign is strong or weak.",
          "ROAS alone can mislead, because revenue is not profit. Add your profit margin and the calculator shows the break-even ROAS, which is one divided by the margin, and whether the campaign clears it.",
        ],
        faq: [
          ["What is a good ROAS?", "One above your break-even point. At a 40% margin, break-even is 2.5x; at 20% it is 5x. A universal target does not exist."],
          ["What is the difference between ROAS and ROI?", "ROAS compares revenue with ad spend. ROI compares profit with all costs. A campaign can have a high ROAS and a negative ROI."],
          ["How do these relate to SEO?", "CPC is what organic clicks would cost to buy, which is how traffic value is calculated. CPA from ads is a benchmark for what an organic conversion is worth."],
        ],
      },
    },
    {
      slug: "share-of-voice-calculator", name: "Share of Voice Calculator", kind: "C",
      lead: "Estimate your share of clicks against named competitors across a set of keywords, from search volume and ranking positions.",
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
      guide: {
        about: [
          "Share of voice in SEO is the portion of available search clicks that goes to you, compared with competitors, for a chosen set of keywords. For each keyword the calculator multiplies searches by the click-through rate at each site's position, then adds up the estimated clicks per site and divides by total searches.",
          "Because every site is measured with the same curve, the comparison between sites holds up even though the absolute numbers are estimates. Weighting by search volume also means a top position on a big keyword counts for more than several top positions on tiny ones.",
        ],
        faq: [
          ["Where do I get the positions?", "Search for each keyword in a private window, or use the rank data from any SEO tool you have. Enter 0 where a site does not appear on the first two pages."],
          ["Which keywords should I include?", "The ones that matter commercially, and the same set each time, so you can track the share month to month."],
          ["Why does the total not reach 100%?", "Clicks also go to sites you did not list, to ads, and many searches end without any click."],
        ],
      },
    },
    {
      slug: "adsense-revenue-calculator", name: "AdSense Revenue Calculator", kind: "C",
      lead: "Estimate display ad earnings from page views, ad click-through rate and cost per click, with the equivalent page RPM.",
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
      guide: {
        about: [
          "Display ad income comes down to three numbers: how many pages are viewed, what share of views lead to an ad click, and what each click pays. Multiply them and you have earnings. Publishers usually summarise this as page RPM, the revenue per thousand page views, which lets you compare sites and months regardless of traffic.",
          "CPC and CTR vary enormously with the topic, the visitor's country, the season and ad placement. The defaults are placeholders. Use the figures from your own AdSense reports, or enter your RPM directly.",
        ],
        faq: [
          ["How much does AdSense pay per 1,000 views?", "It ranges widely by topic and audience country. Only your own reports can tell you; this calculator turns your figures into a forecast."],
          ["What is the difference between RPM and CPM?", "CPM is what an advertiser pays per thousand ad impressions. RPM is what the publisher earns per thousand page views, after all ads on the page and the network's share."],
          ["How can I increase RPM?", "Topics with commercial intent, visitors from high-spending countries, and fewer but better placed ad units tend to raise it. More ads per page often lowers it."],
        ],
      },
    },
    {
      slug: "seo-pricing-calculator", name: "SEO Pricing Calculator", kind: "C",
      lead: "Build an SEO retainer or project quote from the hours each task takes and your hourly rate.",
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
      guide: {
        about: [
          "An SEO price is easier to defend when it is built from the work. This calculator adds up the hours for each kind of task, multiplies by your hourly rate, adds tool costs and a markup, and shows the monthly retainer with a breakdown you can put in a proposal.",
          "It does not contain market rates. SEO pricing varies by country, experience and scope, and a figure copied from a survey says little about your costs. Start from the hours a result needs and the rate you need to earn.",
        ],
        faq: [
          ["Should I charge hourly, monthly or per project?", "Monthly retainers suit ongoing work such as content and links. Fixed project prices suit audits and migrations with a clear end. Hourly billing suits consulting."],
          ["How many hours does SEO take per month?", "It depends on the size of the site and how competitive the market is. List the tasks needed for the goal and estimate each; that is what this calculator is for."],
          ["Why add a markup?", "To cover time that is not billable: sales, admin, training and revisions. Without it the effective rate is lower than the rate you set."],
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
      lead: "Work through an interactive SEO audit checklist covering crawling, indexing, on-page, content, speed, structured data and links.",
      fields: AUDIT, run: checklistRun(AUDIT, "seo-audit-todo.txt"),
      guide: {
        about: [
          "An SEO audit is a structured check that nothing is stopping a site from being crawled, indexed and understood. This checklist groups the checks in the order problems should be fixed: first whether search engines can reach and index the pages, then what is on them, then speed, structured data and links. Tick items as you confirm them and the remaining list updates underneath.",
          "The items reflect current practice. Retired advice, such as the meta keywords tag or submitting a site to search engines by hand, is left out.",
        ],
        faq: [
          ["How often should I run an SEO audit?", "A full audit once or twice a year, and a lighter check after any redesign, migration or platform change."],
          ["What should I fix first?", "Anything in the crawling and indexing sections. A page that cannot be indexed gains nothing from better content."],
          ["What tools do I need?", "Google Search Console covers most of it. The checkers on this site handle individual items: status codes, redirects, canonicals, robots rules, structured data and speed."],
        ],
      },
    },
    {
      slug: "site-migration-checklist", name: "Site Migration SEO Checklist", kind: "C",
      lead: "Follow a step by step SEO checklist for a redesign, platform change or domain move: before launch, launch day and after.",
      fields: MIGRATION, run: checklistRun(MIGRATION, "site-migration-todo.txt"),
      guide: {
        about: [
          "A migration is any change that alters a site's URLs, structure, platform or domain. It is the most common way sites lose search traffic, almost always because old addresses stop working or are redirected to the wrong place. This checklist covers the three phases: preparation, launch day, and the weeks after.",
          "The core of every migration is the redirect map: each old URL sent to its closest equivalent with a single 301. Everything else on the list exists to check that the map is complete and that nothing blocks search engines from the new site.",
        ],
        faq: [
          ["Will a migration hurt my rankings?", "A short dip is common while search engines process the change. Lasting loss usually traces back to missing redirects, removed content or a blocked site."],
          ["How long should redirects stay in place?", "At least a year, and permanently if you can. Links to the old addresses keep arriving for years."],
          ["Should I change design and URLs at the same time?", "If you can avoid it, change one thing at a time. When everything changes at once it is hard to tell what caused a drop."],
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
