/* SEO suite: keyword research tools. Contract in seo-suite/README.md. */
(function (PA) {
  "use strict";
  var P = PA.P, fmt = PA.fmt;
  var GL = [["us", "United States"], ["gb", "United Kingdom"], ["ca", "Canada"], ["au", "Australia"], ["in", "India"], ["ie", "Ireland"], ["nz", "New Zealand"], ["za", "South Africa"], ["de", "Germany"], ["fr", "France"], ["es", "Spain"], ["it", "Italy"], ["nl", "Netherlands"], ["br", "Brazil"], ["mx", "Mexico"], ["jp", "Japan"], ["sg", "Singapore"], ["ae", "United Arab Emirates"], ["pk", "Pakistan"], ["bd", "Bangladesh"], ["ph", "Philippines"], ["ng", "Nigeria"]];
  var HL = [["en", "English"], ["es", "Spanish"], ["fr", "French"], ["de", "German"], ["it", "Italian"], ["pt", "Portuguese"], ["nl", "Dutch"], ["ja", "Japanese"], ["hi", "Hindi"], ["ar", "Arabic"], ["bn", "Bengali"], ["ur", "Urdu"]];
  var SEED = { id: "q", label: "Seed keyword", type: "text", placeholder: "e.g. standing desk", half: true };
  var F_GL = { id: "gl", label: "Country", type: "select", half: true, value: "us", options: GL }, F_HL = { id: "hl", label: "Language", type: "select", half: true, value: "en", options: HL };
  var NO_VOLUME = "Suggestions are real searches people type, in the order the search box offers them. They carry no search volume; no free source provides reliable volumes.";
  var words = function (s) { return String(s || "").toLowerCase().split(/\s+/).filter(Boolean); };
  var kwList = function (text) { return PA.uniq(PA.lines(text).map(function (l) { return l.replace(/\s+/g, " ").trim(); }).filter(Boolean)); };

  /* suggest(ctx, engine, qs, v) -> Promise<[{ q, suggestions }]> */
  function suggest(ctx, engine, qs, v) {
    return ctx.up("suggest", { engine: engine, hl: v.hl || "en", gl: v.gl || "us" }, { qs: qs.slice(0, 40) }).then(function (d) {
      if (!d || d.ok === false) throw new Error((d && d.error) || "The suggestion source did not answer. Try again in a moment.");
      return d.results || [];
    });
  }
  /* merged(results, seed) -> rows [[keyword, words, "from query"]] with duplicates and the seed itself removed */
  function merged(results, seed) {
    var seen = {}, rows = [];
    seen[String(seed).toLowerCase().trim()] = 1;
    results.forEach(function (r) { (r.suggestions || []).forEach(function (s) { var k = String(s).toLowerCase().trim(); if (!k || seen[k]) return; seen[k] = 1; rows.push([String(s).trim(), words(s).length, r.q]); }); });
    return rows;
  }
  function sugBlocks(rows, seed, label, file, extraNote) {
    if (!rows.length) return [{ verdict: ["warn", "No suggestions", label + " returned nothing for \"" + seed + "\". Try a shorter or more common phrase."] }];
    return [
      { stats: [["Suggestions", rows.length], ["Average words", (rows.reduce(function (a, r) { return a + r[1]; }, 0) / rows.length).toFixed(1)], ["Long-tail (4+ words)", rows.filter(function (r) { return r[1] >= 4; }).length]] },
      { title: label + " for \"" + seed + "\"", csv: file, table: { head: ["Keyword", "Words", "Found by typing"], rows: rows, max: 600 } },
      { title: "Plain list", code: rows.map(function (r) { return r[0]; }).join("\n"), download: file.replace(/\.csv$/, ".txt") },
      { note: (extraNote ? extraNote + " " : "") + NO_VOLUME },
    ];
  }
  /* A suggestion tool built from an engine and a function that turns the seed into the queries to send. */
  function sugTool(o) {
    return {
      slug: o.slug, name: o.name, kind: "A", button: o.button || "Get suggestions", lead: o.lead, guide: o.guide, guideUpdated: o.guideUpdated, guideSources: o.guideSources, checkedOn: o.checkedOn,
      fields: [Object.assign({}, SEED, o.seed || {})].concat(o.fields || [F_GL, F_HL]),
      test: { q: o.testQ || "standing desk" },
      run: function (v, ctx) {
        var seed = String(v.q || "").replace(/\s+/g, " ").trim();
        if (!seed) throw new Error("Type a seed keyword first.");
        return suggest(ctx, typeof o.engine === "function" ? o.engine(v) : o.engine, o.qs(seed, v), v).then(function (res) { return sugBlocks(merged(res, seed), seed, o.label, o.slug + ".csv", o.note); });
      },
    };
  }
  var AZ = "abcdefghijklmnopqrstuvwxyz".split("");

  /* gap(mine, others[]) -> { missing: [[term, docs, uses]], shared: [[term, yours, docs]] } */
  function terms(text) {
    var w = PA.words(String(text || "").toLowerCase()), c = {}, add = function (t) { c[t] = (c[t] || 0) + 1; };
    w.forEach(function (x, i) {
      if (x.length > 2 && !PA.STOP[x] && !/^\d+$/.test(x)) add(x);
      var y = w[i + 1];
      if (y && !PA.STOP[x] && !PA.STOP[y] && x.length > 1 && y.length > 1) add(x + " " + y);
    });
    return c;
  }
  function gap(mine, others) {
    var m = terms(mine), T = others.map(terms), all = {};
    T.forEach(function (t) { Object.keys(t).forEach(function (k) { all[k] = all[k] || { docs: 0, uses: 0 }; all[k].docs++; all[k].uses += t[k]; }); });
    var min = others.length >= 3 ? 2 : 1, missing = [], shared = [];
    Object.keys(all).forEach(function (k) {
      var a = all[k];
      if (a.docs < min || (others.length === 1 && a.uses < 2)) return;
      if (!m[k]) missing.push([k, a.docs, a.uses]); else shared.push([k, m[k], a.docs, Math.round(a.uses / a.docs * 10) / 10]);
    });
    var by = function (x, y) { return y[1] - x[1] || y[2] - x[2] || (y[0].indexOf(" ") > -1) - (x[0].indexOf(" ") > -1); };
    missing.sort(by);
    // drop single words already covered by a missing phrase with the same counts
    var phr = missing.filter(function (r) { return r[0].indexOf(" ") > -1; });
    missing = missing.filter(function (r) { return r[0].indexOf(" ") > -1 || !phr.some(function (p) { return p[1] === r[1] && p[2] === r[2] && (" " + p[0] + " ").indexOf(" " + r[0] + " ") > -1; }); });
    shared.sort(function (x, y) { return y[2] - x[2] || y[3] - x[3]; });
    return { missing: missing, shared: shared, yours: Object.keys(m).length };
  }
  function gapBlocks(g, n, names) {
    return [
      { stats: [["Terms you are missing", g.missing.length], ["Terms you share", g.shared.length], ["Competitor texts", n]] },
      { verdict: g.missing.length ? ["warn", "Gaps found", g.missing.length + " term(s) appear in " + (n >= 3 ? "at least two competitor texts" : "the competitor text") + " and not in yours."] : ["ok", "No gaps", "Your text already uses the terms the competitors share."] },
      { title: "Terms competitors use that you do not", csv: "missing-terms.csv", empty: "Nothing missing.", table: { head: ["Term", "Competitors using it", "Total uses"], rows: g.missing.slice(0, 150), max: 150 } },
      { title: "Terms you already cover", csv: "shared-terms.csv", empty: "No overlap.", table: { head: ["Term", "Your uses", "Competitors using it", "Their average uses"], rows: g.shared.slice(0, 80), max: 80 } },
      names ? { note: "Compared against: " + names.join(", ") + "." } : null,
      { note: "A missing term is a prompt to check whether your page leaves out a subtopic, not a word to insert. Add a term only where it helps you cover something readers need." },
    ];
  }

  var INTENT = [
    ["Transactional", /\b(buy|order|purchase|coupon|coupons|discount|deal|deals|price|prices|pricing|cost|cheap|cheapest|for sale|hire|book|booking|quote|quotes|near me|shop|store|subscription|free trial|download|delivery|shipping|rent|rental)\b/],
    ["Commercial", /\b(best|top|review|reviews|vs|versus|compare|comparison|alternative|alternatives|affordable|worth it|rated|recommended|pros and cons)\b/],
    ["Navigational", /\b(login|log in|sign in|signin|website|official|contact|phone number|address|customer service|support|app|account|dashboard|portal)\b|\.(com|org|net|io|co)\b/],
    ["Informational", /\b(how|what|why|when|where|who|which|guide|tutorial|tips|ideas|examples|example|meaning|definition|learn|can|does|do|is|are|should|ways|types|benefits|history|explained|template|checklist)\b/],
  ];
  var KEYS = { q: "wa", w: "qes", e: "wrd", r: "etf", t: "ryg", y: "tuh", u: "yij", i: "uok", o: "ipl", p: "o", a: "qsz", s: "awdx", d: "sefc", f: "drgv", g: "fthb", h: "gyjn", j: "hukm", k: "jil", l: "ko", z: "ax", x: "zsc", c: "xdv", v: "cfb", b: "vgn", n: "bhm", m: "nj" };
  var NEG = {
    "Jobs and careers": "job, jobs, career, careers, salary, salaries, hiring, vacancy, vacancies, recruitment, resume, cv, internship, apprenticeship, employment",
    "Free and cheap": "free, cheap, cheapest, torrent, crack, cracked, pirate, freebie, giveaway, sample, samples",
    "Do it yourself": "diy, how to, how do i, homemade, make your own, tutorial, instructions, manual, guide, template",
    "Education and research": "course, courses, class, classes, training, school, university, degree, certification, definition, meaning, what is, wiki, wikipedia, statistics, essay, pdf, book, books",
    "Second hand": "used, second hand, refurbished, ebay, craigslist, gumtree, marketplace, swap, resale",
    "Media and images": "image, images, picture, pictures, photo, photos, logo, icon, clipart, video, videos, youtube, wallpaper, gif, meme",
    "Complaints and legal": "complaint, complaints, scam, lawsuit, sue, refund, recall, problem, problems, fraud",
    "Competitor research": "review, reviews, rating, ratings, vs, versus, alternative, alternatives, compare, comparison",
  };

  PA.add("keywords", [
    sugTool({
      slug: "google-autocomplete-keyword-tool", name: "Google Autocomplete Keyword Tool", engine: "google", label: "Google suggestions",
      lead: "Get Google autocomplete keyword ideas for any seed keyword, by country and language, in one deduplicated list to copy or download. Free, no sign-up.",
      qs: function (s) { return [s, s + " ", s + " for", s + " with", s + " vs", "best " + s, "how to " + s, s + " near"]; },
      guideUpdated: "December 2026 against Google Search Help on how autocomplete predictions work, Google Trends Help on how Trends data is normalised, and Google Ads Help on Keyword Planner",
      guide: {
        about: [
          "The Google Autocomplete Keyword Tool from Passive Array is a free keyword research tool that collects the predictions Google's search box shows for a seed keyword and its variations, merges them into one deduplicated list, and lets you copy it or download it as CSV or text. Google autocomplete is the list of predictions that drops down as you type in the Google search box. Google Search Help says those predictions \"reflect real searches that have been done on Google\", so the list is a free view of the words people actually use.",
          "The Google Autocomplete Keyword Tool sends seven queries for each seed: the seed on its own, the seed followed by for, with, vs and near, and the seed with best and how to placed in front of it. Your Country and Language choices go with every query, and the Found by typing column records which query produced each keyword. In a test on 22 December 2026, Google returned 10 predictions for each query on the seed standing desk, so one run gives up to about 70 keywords before duplicates are removed.",
          "Google autocomplete returns wording, not numbers. Google Search Help names the language of the query, the location it comes from, trending interest in the query and a user's past searches as the factors behind predictions, and says autocomplete \"doesn't simply display the most common queries on a given topic.\" The list shows how people phrase a subject and says nothing about how many of them search for each phrase. Passive Array's server fetches the predictions live and stores nothing.",
        ],
        how: [
          "Type a Seed keyword: usually two or three words that name the topic, such as standing desk.",
          "Pick a Country and a Language for the market you are writing for.",
          "Press Get suggestions.",
          "Read the tiles: how many Suggestions were found, their Average words, and how many are Long-tail phrases of four words or more.",
          "Copy or download the table as CSV to keep the Found by typing column, or take the Plain list below it, one keyword per line, as a text file.",
        ],
        sections: [
          {
            h: "How do you read the Google autocomplete suggestion list?",
            p: [
              "Each row in the Google Autocomplete Keyword Tool's table is one Google prediction: Keyword is the phrase, Words counts its length, and Found by typing shows the query that produced it. The query hints at what the searcher wants: rows from how to tend to be tasks and questions, rows from best and vs come from people weighing options, and rows from near carry local intent.",
              "Duplicates are merged and the seed itself is dropped, so a keyword that several queries return is listed once, under the first query that found it. Within each query, rows keep the order Google sent them in. That order is Google's choice of what to show, and it should not be read as a ranking by search volume.",
              "Passive Array's server asks Google without being signed in to any account, so nobody's personal search history shapes the list. Language and location are separate factors, so changing Country or Language and running the same seed again is a quick way to see how phrasing differs between markets.",
            ],
          },
          {
            h: "How do you turn Google autocomplete predictions into a content plan?",
            p: ["A raw list of Google autocomplete predictions is a starting point. A content plan you can write from takes a few passes:"],
            list: [
              "Strike out rows that are off topic, brand names you cannot serve and places you do not cover.",
              "Group what remains by the need behind it. Predictions that differ by a word or two, such as small standing desk and standing desk for small spaces, usually belong on one page.",
              "Give each group one page, and use the most natural phrasing in the group for its title and main heading.",
              "Turn how to and question rows into subheadings, each with a direct answer in the first sentence beneath it.",
              "Check demand before you invest heavily. A prediction shows that people search for a phrase, not that many of them do.",
            ],
          },
          {
            h: "Does Google autocomplete show search volume, and what else can the Google Autocomplete Keyword Tool not do?",
            p: [
              "No. Google autocomplete carries no search volume, and neither the Google Autocomplete Keyword Tool nor any other page on Passive Array publishes estimated search volumes. Google Search Help says autocomplete \"differs from and shouldn't be compared against Google Trends\", the tool Google offers for researching how popular searches are over time. Google Trends divides each data point by the total searches of its place and time range and scales the result from 0 to 100, so it gives proportions rather than counts. The Google Trends Comparison Builder in this toolkit sets up a Trends comparison of up to five terms for you.",
              "For counts, Google's own source is Keyword Planner in Google Ads, which shows \"estimates on the number of searches a keyword gets each month\" and needs a Google Ads account with billing details entered. Third party tools sell estimates of their own. Whichever you use, treat the figure as an estimate and check it against the impressions your pages actually earn in Search Console.",
              "The Google Autocomplete Keyword Tool returns Google's predictions for seven fixed queries per seed, as Google shows them to a signed-out searcher at the moment you run it. It has these limits:",
            ],
            list: [
              "It shows no search volume, keyword difficulty or cost per click.",
              "It does not run through the alphabet. For the seed followed by each letter from a to z, use the Alphabet Soup Keyword Tool; for questions, use the Question Keyword Generator.",
              "Google removes predictions that break its autocomplete policies, such as dangerous, harassing, hateful, sexually explicit, violent or vulgar ones, and has extra rules for elections, health and named people. A sensitive topic can return a short or empty list whatever its real interest.",
              "Predictions follow trending interest, so the same seed can return a different list next month. Save the CSV if you want a record.",
              "Results are not personalised. Google can personalise predictions for signed-in users from their own activity, and your location plays a part, so the list can differ from what you see in your own signed-in browser.",
              "If one of the seven queries gets no answer from Google, its rows are simply missing; the tool reports an error only when every query fails.",
              "The Country menu offers 22 countries and the Language menu 12 languages.",
            ],
          },
        ],
        faq: [
          ["Where do the suggestions come from?", "From Google's suggestion endpoint at suggestqueries.google.com, which Passive Array's server queries once for each variation of your seed. Google says its predictions reflect real searches and are shaped by language, location and trending interest."],
          ["Is the Google Autocomplete Keyword Tool free?", "Yes. The Google Autocomplete Keyword Tool is free, needs no account or sign-up, and does not store your seed or the results."],
          ["Is Google autocomplete useful for keyword research?", "Yes, for wording and topic ideas. Google autocomplete predictions reflect real searches, so they show the phrases people type, including long-tail and question forms. They do not show demand, so pair the list with Keyword Planner or Search Console before you choose which phrases to target."],
          ["How do I get more keywords from one seed?", "Run the Alphabet Soup Keyword Tool, which adds each letter from a to z after your seed and can also query YouTube, Bing or DuckDuckGo. The Question Keyword Generator puts question words such as how, what, why and can in front of it. A more specific seed opens up a different set of predictions too."],
          ["Why does a seed return no suggestions?", "The phrase may be too long or too rare for Google to hold predictions for it, or it touches a topic where Google's policies remove them. Short of none, a rare or very long seed returns fewer keywords than the usual run of up to about 70. Shorten the seed to its core words and try again. If the tool says the suggestion source did not answer, wait a moment and retry."],
        ],
      },
    }),
    sugTool({
      slug: "bing-keyword-suggestions", name: "Bing Keyword Suggestions", engine: "bing", label: "Bing suggestions", fields: [],
      lead: "See the searches Bing suggests for a seed keyword in the US English market, for Microsoft Advertising and for ideas Google does not show. Free, no sign-up.",
      qs: function (s) { return [s, s + " ", s + " for", s + " with", s + " vs", "best " + s, "how to " + s]; },
      guideUpdated: "December 2026 against Microsoft Learn on web search in Microsoft Copilot and Microsoft Advertising's Keyword Planner page",
      guide: {
        about: [
          "Bing Keyword Suggestions from Passive Array is a free keyword research tool that collects the autocomplete suggestions Microsoft Bing shows for a seed keyword and five variations of it, and merges them into one deduplicated list to copy or download. Bing autocomplete is the list of predictions that drops down as you type in the Bing search box. Bing builds its own list, so its suggestions overlap with Google's but are not identical.",
          "Bing Keyword Suggestions sends six queries for each seed: the seed on its own, the seed followed by for, with and vs, and the seed with best and how to placed in front of it. Every query asks Bing's suggestion service for the en-US market (English, United States). Passive Array's server keeps at most 25 suggestions per query, removes duplicates and the seed itself, and stores nothing.",
          "Bing matters beyond its own results page. Microsoft's documentation for Microsoft Copilot says that, when web search is on, Copilot \"may fetch information from the Bing search service\" to ground a response, by sending Bing a short search query generated from the user's prompt. Pages that Bing can find are the pages those answers can draw on.",
        ],
        how: [
          "Type a Seed keyword, such as standing desk.",
          "Press Get suggestions, or Try an example to run standing desk.",
          "Read the tiles: Suggestions (unique phrases), Average words, and Long-tail (phrases of four words or more).",
          "Scan the table: Keyword is the suggested search, Words is its length, and Found by typing shows which of the six queries produced it.",
          "Download the CSV, or the Plain list as a text file with one keyword per line, to load into Microsoft Advertising or a keyword sheet.",
        ],
        sections: [
          {
            h: "What does Bing Keyword Suggestions return for standing desk?",
            p: [
              "In a test on 22 December 2026, Bing Keyword Suggestions' example seed standing desk returned 97 unique suggestions. Bing sent between 10 and 25 suggestions per query, with 25 for the seed alone, the most the tool keeps. Google returned 10 per query for the same seed in a Passive Array test the same day. The Bing phrases averaged 4.4 words, and 78 of them had four words or more.",
              "The seed's own list put retailer searches such as standing desk amazon, standing desk ikea and standing desk costco next to product terms such as converter, topper, riser and treadmill. Rows like these show where shoppers expect to buy, which is useful for ad copy and for comparison content.",
            ],
          },
          {
            h: "How do you use Bing keyword suggestions?",
            p: ["Bing keyword suggestions serve paid search and SEO in different ways:"],
            list: [
              "For Microsoft Advertising, use the list as a starting set of keywords, then check volume and bids in Keyword Planner. Microsoft says Keyword Planner is free once you have a Microsoft Advertising account and gives search volume data, trends and cost estimates.",
              "For SEO, compare the list with Google suggestions for the same seed. Phrases that appear only on Bing are extra ideas for headings and FAQ entries.",
              "Strike out retailer and brand rows you cannot serve, then group the rest by need with the Keyword Grouper in this toolkit, so one page covers one group.",
            ],
          },
          {
            h: "What are the limits of Bing Keyword Suggestions?",
            p: ["Bing Keyword Suggestions shows how people phrase searches on Bing, not how many people make them. It has these limits:"],
            list: [
              "No search volume, keyword difficulty or cost per click. Use Keyword Planner in Microsoft Advertising for estimates.",
              "One market only, en-US. For another country or language, run the Alphabet Soup Keyword Tool with Bing as the engine, which sends your Country and Language as the Bing market, or add the place to the seed.",
              "Six fixed queries. For a wider sweep, the Alphabet Soup Keyword Tool adds every letter from a to z after the seed.",
              "Rows keep the order Bing sent them in, which is not a ranking by popularity.",
              "Results are not personalised, because Passive Array's server asks without a Microsoft account.",
              "If one query gets no answer from Bing, its rows are simply missing; the tool reports an error only when every query fails.",
            ],
          },
        ],
        faq: [
          ["Is Bing keyword research worth doing?", "Yes, for two reasons: Bing's suggestions add phrases that Google's list does not include, and Bing is the search service Microsoft Copilot fetches from when it grounds an answer in web results."],
          ["Do Bing suggestions apply to Copilot?", "Indirectly. Microsoft says Copilot sends Bing a short query generated from the user's prompt when web results would improve an answer. Bing suggestions describe what people type into Bing, not those generated queries, but pages that Bing finds are the pages Copilot can draw on."],
          ["Can I choose a country?", "Not in Bing Keyword Suggestions, which always asks for the en-US market. The Alphabet Soup Keyword Tool with Bing as the engine sends your chosen Country and Language as the Bing market."],
          ["How many keywords does one run return?", "Up to 150 before duplicates are removed: six queries with at most 25 suggestions each. In a test on 22 December 2026, the seed standing desk returned 97 unique keywords."],
          ["Where can I get Bing search volumes?", "From Keyword Planner in Microsoft Advertising, which Microsoft describes as free once you have a Microsoft Advertising account. Keyword Planner shows search volume data, trends and cost estimates."],
        ],
      },
    }),
    sugTool({
      slug: "amazon-keyword-tool", name: "Amazon Keyword Tool", engine: "amazon", label: "Amazon suggestions", fields: [], testQ: "desk lamp",
      seed: { label: "Product keyword", placeholder: "e.g. desk lamp" },
      lead: "Find the product searches Amazon suggests for a keyword, for listings, ads and product research.",
      qs: function (s) { return [s, s + " ", s + " for", s + " with", s + " set", s + " small", s + " large", s + " a", s + " b", s + " c", s + " s", s + " m", s + " p", s + " w"]; },
      note: "Results are from Amazon.com in the United States.",
      checkedOn: "2026-12-20",
      guideUpdated: "December 2026 against Amazon's Sell on Amazon SEO guide and the Amazon Ads keyword targeting guide",
      guideSources: [
        { name: "Sell on Amazon: Amazon SEO, 7 ways to improve your product's search rankings", url: "https://sell.amazon.com/blog/amazon-seo" },
        { name: "Amazon Ads: What is keyword targeting?", url: "https://advertising.amazon.com/library/guides/keyword-targeting" },
      ],
      guide: {
        about: [
          "Shoppers on Amazon search differently from people on Google: the phrases are short, product led and close to a purchase. Amazon's search box suggests completions as shoppers type, so those suggestions show the words buyers actually use for a product.",
          "This tool sends your product keyword to Amazon's suggestion service 14 times: on its own, with a trailing space, with for, with, set, small and large added, and followed by the letters a, b, c, s, m, p and w. Each request returns up to 11 suggestions. Duplicates and your seed are removed, and the rest are listed with their word count and the query that found them.",
          "Results come from Amazon.com in the United States. They show what shoppers type, not how many of them type it, because the suggestion service returns phrases without search volumes.",
        ],
        how: [
          "Type a Product keyword of one to three words, such as desk lamp.",
          "Press Get suggestions.",
          "Read the stats row: how many suggestions came back, their average length, and how many are long tail phrases of four words or more.",
          "Scan the Found by typing column. Suggestions found through for describe buyers and uses, and those found through with describe features.",
          "Download the CSV, or copy the plain list into your listing notes or campaign plan.",
        ],
        sections: [
          {
            h: "What does Amazon suggest for desk lamp?",
            p: [
              "Run on 20 December 2026, the tool's test keyword desk lamp returned 112 unique suggestions, averaging 3.9 words, with 67 of them four words or longer. Grouped by the query that found them, they answer the questions a listing has to answer.",
            ],
            table: {
              head: ["Query", "Example suggestions", "What it tells you"],
              rows: [
                ["desk lamp for", "desk lamp for kids, desk lamp for nail tech, desk lamp for home office, desk lamp for dorm, desk lamp for reading", "Who buys it and where it goes"],
                ["desk lamp with", "desk lamp with wireless charger, desk lamp with magnifying glass, desk lamp with swing arm, desk lamp with remote", "Features shoppers look for"],
                ["desk lamp set", "desk lamp set of 2, desk lamp set of 3, desk lamp set of 2 gold", "Pack sizes and finishes"],
                ["desk lamp", "led desk lamp, rechargeable desk lamp, desk lamp with clamp", "The main product types"],
              ],
            },
            after: [
              "Suggestions shift with seasons and stock, so the same keyword returns a slightly different list next month. Rerun the tool before a listing refresh rather than reusing an old export.",
            ],
          },
          {
            h: "How to use Amazon suggestions in a product listing",
            p: [
              "Amazon's own [guide to Amazon SEO](https://sell.amazon.com/blog/amazon-seo) puts the product title character limit at 200 and recommends no more than 60, and names the product type, brand name and descriptive details such as colour or size as the things a title should highlight. Choose the one or two suggestions that best describe your product for the title, and keep the rest for the bullet points and description.",
              "Only use a suggestion that is true of your product. A lamp without a clamp gains nothing from desk lamp with clamp in its copy, and shoppers who searched for that feature leave without buying.",
              "Phrases found through for often make the best bullet point openers, because they name the buyer: one line saying a lamp suits a home office, a dorm and late night reading speaks to three audiences at once.",
            ],
          },
          {
            h: "Using the list for Sponsored Products campaigns",
            p: [
              "In Amazon's [keyword targeting guide](https://advertising.amazon.com/library/guides/keyword-targeting), broad match shows ads for searches related to your keyword in any order, including variations, synonyms and related terms, while negative keywords stop ads appearing for specific search terms. The suggestion list helps with both. Specific long tail phrases make good manual keywords, and suggestions for things you do not sell, such as nail desk lamp for an office lamp, belong in your negative list.",
              "The same guide suggests letting a campaign run for a couple of weeks, then using the search term report to learn which keywords perform best. Treat this list as the starting set and the search term report as the judge.",
            ],
          },
        ],
        faq: [
          ["How do I use these keywords in a listing?", "Put the most important phrase in the title, which Amazon caps at 200 characters and recommends keeping to about 60, then work others into the bullet points and description where they are true of the product."],
          ["Do the suggestions show search volume?", "No. Amazon's suggestion service returns phrases, not counts. For real figures, run a Sponsored Products campaign and read its search term report."],
          ["Are these keywords useful outside Amazon?", "Yes. They show buying language for any e-commerce page, and they work as ideas for Google Shopping and product page copy."],
          ["Which Amazon marketplace is used?", "Amazon.com in the United States. Wording differs between marketplaces, so adapt spellings and terms for other countries."],
          ["Why do I get only a few suggestions?", "Very specific or new product terms have few completions. Try a shorter, more common seed, such as lamp instead of a long product name, then combine the results with your own terms."],
        ],
      },
    }),
    sugTool({
      slug: "duckduckgo-keyword-suggestions", name: "DuckDuckGo Keyword Suggestions", engine: "ddg", label: "DuckDuckGo suggestions", fields: [],
      lead: "See the searches DuckDuckGo suggests for a seed keyword and five variations of it, from a search engine that keeps no search history. Free, no sign-up.",
      qs: function (s) { return [s, s + " ", s + " for", s + " with", s + " vs", "best " + s, "how to " + s]; },
      guideUpdated: "December 2026 against DuckDuckGo's privacy policy (updated 3 June 2026) and DuckDuckGo's help page on where its search results come from",
      guide: {
        about: [
          "DuckDuckGo Keyword Suggestions from Passive Array is a free keyword research tool that collects the autocomplete suggestions DuckDuckGo shows for a seed keyword and five variations of it, and merges them into one deduplicated list to copy or download. DuckDuckGo is a private search engine: its privacy policy, updated 3 June 2026, says \"We don't save or share your search, chat, or browsing history\" and \"We don't track you.\" DuckDuckGo suggestions are therefore not shaped by anyone's personal search history.",
          "DuckDuckGo Keyword Suggestions sends six queries for each seed: the seed on its own, the seed followed by for, with and vs, and the seed with best and how to placed in front of it. Passive Array's server sends DuckDuckGo no region or language setting, so DuckDuckGo decides the market itself. The server keeps at most 25 suggestions per query, removes duplicates and the seed itself, and stores nothing.",
          "DuckDuckGo builds much of its search on Microsoft Bing. DuckDuckGo's help page on result sources says that traditional links and images are what \"we largely source from Bing\", next to DuckDuckGo's own crawler, DuckDuckBot. In Passive Array's tests on 22 and 23 December 2026, nearly every DuckDuckGo suggestion also appeared in Bing's suggestions for the same queries, so DuckDuckGo Keyword Suggestions works best as a short, quick check of Bing-style wording rather than as a fully independent source.",
        ],
        how: [
          "Type a Seed keyword, such as standing desk.",
          "Press Get suggestions, or Try an example to run standing desk.",
          "Read the tiles: Suggestions (unique phrases), Average words, and Long-tail (phrases of four words or more).",
          "Scan the table: Keyword is the suggested search, Words is its length, and Found by typing shows which query produced it. A query that only repeats earlier phrases adds no rows.",
          "Copy the list, download the CSV, or download the Plain list as a text file with one keyword per line.",
        ],
        sections: [
          {
            h: "What does DuckDuckGo Keyword Suggestions return for standing desk?",
            p: [
              "In a test on Passive Array's live server on 23 December 2026, DuckDuckGo Keyword Suggestions' example seed standing desk returned 45 unique suggestions. DuckDuckGo sent exactly 8 suggestions for each of the six queries, while Bing sent 10 to 23 and Google 9 or 10 for the same queries at the same time. The DuckDuckGo phrases averaged 4.6 words, and 38 of them had four words or more.",
              "All 45 DuckDuckGo suggestions also appeared in Bing's suggestions for the same six queries, and 19 appeared in Google's. A second seed, leather wallet, showed the same pattern: 44 suggestions, all 44 also on Bing and 16 on Google. In an earlier test on 22 December 2026, all but one DuckDuckGo phrase per seed was also a Bing phrase.",
              "Two queries show how DuckDuckGo handles odd input. The query standing desk vs returned 2 real comparisons (sitting desk and sitting) and 6 rows ending in a city, such as standing desk vs in berlin, which are not comparisons and should be deleted. The query how to standing desk returned 4 rows about a basketball move, the standing dunk, next to useful tasks such as how to reset standing desk.",
            ],
          },
          {
            h: "When is DuckDuckGo keyword research worth running?",
            p: ["DuckDuckGo Keyword Suggestions earns its place in three situations:"],
            list: [
              "When you want a short list. Eight suggestions per query gave 45 and 44 unique phrases for the two seeds above, which is quicker to scan than the 94 Bing returned for standing desk in the same test.",
              "When you want to check a list built from Google. In the tests above, phrases that DuckDuckGo showed and Google did not were nearly all Bing phrases, so they point to wording people use outside Google.",
              "When a site's audience uses DuckDuckGo. DuckDuckGo says its traditional links come largely from Bing, so a page that Bing has not indexed has little chance of appearing in DuckDuckGo's links either. Bing Webmaster Tools shows how Bing sees a site.",
            ],
          },
          {
            h: "What are the limits of DuckDuckGo Keyword Suggestions?",
            p: ["DuckDuckGo Keyword Suggestions shows how searches are phrased, not how many people make them. It has these limits:"],
            list: [
              "No search volume, keyword difficulty or cost per click. The suggestions carry no counts.",
              "No Country or Language setting. Add a place name to the seed, or type the seed in the language you are targeting.",
              "Few rows: 8 suggestions per query in every test, so one run returns far fewer phrases than Bing Keyword Suggestions or the Google Autocomplete Keyword Tool. For a wider sweep, the Alphabet Soup Keyword Tool with DuckDuckGo as the engine adds every letter from a to z after the seed.",
              "Heavy overlap with Bing: in the tests above, every DuckDuckGo phrase, or all but one, was also a Bing suggestion.",
              "Filler rows, such as city names after vs or basketball rows after how to. Delete any row that nobody would type as a search on your topic.",
              "Suggestions change from day to day, so save the CSV if you need a record.",
              "Rows keep the order DuckDuckGo sent them in, which is not a ranking by popularity.",
              "If one query gets no answer, its rows are simply missing; the tool reports an error only when every query fails.",
            ],
          },
        ],
        faq: [
          ["Are DuckDuckGo suggestions personalised?", "No. DuckDuckGo's privacy policy, updated 3 June 2026, says DuckDuckGo does not save or share search history and does not track its users, so there is no personal history for suggestions to draw on. Passive Array's server also asks without an account or cookies."],
          ["How similar are DuckDuckGo and Bing suggestions?", "Very similar in Passive Array's tests: on 23 December 2026, all 45 DuckDuckGo suggestions for standing desk, and all 44 for leather wallet, also appeared in Bing's suggestions for the same queries. DuckDuckGo says its traditional links come largely from Bing, but it does not say where its suggestions come from."],
          ["Why does one run return so few keywords?", "DuckDuckGo sent 8 suggestions per query in every test, and the six queries overlap, so one run gave 45 unique phrases for standing desk and 44 for leather wallet on 23 December 2026, against 94 and 70 from Bing for the same queries. For more ideas, run Bing Keyword Suggestions, or the Alphabet Soup Keyword Tool with DuckDuckGo as the engine."],
          ["Can I choose a country or language?", "Not in DuckDuckGo Keyword Suggestions, which sends DuckDuckGo no region or language. Add a place name to the seed, or use the Google Autocomplete Keyword Tool, which has Country and Language fields."],
          ["Does ranking in Bing help on DuckDuckGo?", "Usually, for regular web links, because DuckDuckGo says it largely sources its traditional links and images from Bing. DuckDuckGo also runs its own crawler, DuckDuckBot, and uses other sources for features such as Instant Answers."],
        ],
      },
    }),
    sugTool({
      slug: "app-store-keyword-suggestions", name: "App Store Keyword Suggestions", engine: "appstore", label: "App Store results", fields: [F_GL], testQ: "habit tracker",
      seed: { label: "App keyword", placeholder: "e.g. habit tracker" }, button: "Search the App Store",
      lead: "See which app names the Apple App Store returns for a keyword in your country, to find the words competing apps put in their titles. Free, no sign-up.",
      qs: function (s) { return [s]; },
      note: "These are the names of apps the App Store returns for the search, in order, not typed-search suggestions.",
      guideUpdated: "December 2026 against Apple's guidance on creating a product page, Apple's iTunes Search API page and Play Console Help on store listings",
      guide: {
        about: [
          "App Store Keyword Suggestions from Passive Array is a free app store optimization (ASO) tool that searches Apple's App Store for a keyword and lists the names of the apps it returns, in order, for the country you choose. The list shows which words competing apps put in their names for that search. Apple does not offer a free public feed of App Store search suggestions, so the tool reads search results instead of typed-search completions.",
          "App Store Keyword Suggestions sends one query to Apple's iTunes Search API with the software entity, a limit of 25 results and your Country. Apple's Search API page lists software separately from iPadSoftware and desktopSoftware, so Mac-only apps are not included. Each row is one app's name, the trackName field. An app whose name matches your keyword exactly is dropped, because the tool removes the seed from every list. Passive Array stores nothing you type.",
          "App names matter in App Store search. Apple's guidance on creating a product page says an app name can be up to 30 characters, a subtitle up to 30 characters and the keywords field 100 characters in total, and that the name \"plays a critical role in how users discover\" an app. Apple also says keywords \"help determine where your app displays in search results\". The names of apps that already rank show which words competitors spend their 30 characters on.",
        ],
        how: [
          "Type an App keyword that describes what the app does, such as habit tracker.",
          "Pick the Country of the App Store storefront you publish in.",
          "Press Search the App Store, or Try an example to run habit tracker.",
          "Read the table from the top: Keyword is the app name, in the order the App Store returned it, and Words counts its space-separated parts.",
          "Note the words that repeat across names, then download the CSV or the Plain list.",
        ],
        sections: [
          {
            h: "What does App Store Keyword Suggestions show for habit tracker?",
            p: [
              "In a test on 22 December 2026, App Store Keyword Suggestions' example keyword habit tracker returned 23 app names from the United States App Store. One app was named exactly Habit Tracker and was dropped as a match for the seed, leaving 22 rows. The first results included \"Habit Tracker - HabitKit\", \"Finch: Self-Care Pet\", \"Onrise: Habit Tracker & Focus\", \"Routine Planner, Habit Tracker\" and \"Productive - Habit Tracker\".",
              "Most names follow one pattern: a brand word, a colon or dash, then the keyword. Seven of the first 10 names contain habit tracker word for word. Finch and My Juno rank without the phrase in their names, which fits Apple's statement that the keywords field also affects search results.",
              "The Suggestions, Average words and Long-tail tiles count app names here, so they describe title length rather than search phrases. In the test, the 22 names averaged 4.0 words and 18 had four words or more.",
            ],
          },
          {
            h: "How do you choose App Store keywords from the results?",
            p: ["Turn the list of app names into keyword choices in five steps:"],
            list: [
              "Pick terms that describe what the app does and that a person would type, such as habit tracker rather than a slogan.",
              "Count how many of the top names repeat a word. A word in most names is the category term you need to compete for; a word in none may be an open angle.",
              "Put the strongest term in the app name and a second one in the subtitle, within Apple's 30 character limits.",
              "Use the 100 character keywords field for further terms, separated by commas with no spaces, as Apple's guidance describes.",
              "Run the same keyword for every country you publish in, because each storefront has its own apps and order.",
            ],
          },
          {
            h: "What are the limits of App Store Keyword Suggestions?",
            p: ["App Store Keyword Suggestions shows app names, not what people type into the App Store. It has these limits:"],
            list: [
              "No search volume, popularity score or ranking difficulty.",
              "The tool reads Apple's public iTunes Search API. Apple does not say that its order matches the App Store app on a device, so treat the order as a guide.",
              "Up to 25 apps per search; the tool does not page further.",
              "Mac-only apps are left out, and Google Play is not covered.",
              "Words counts space-separated parts, so a dash or ampersand between words counts as a word.",
            ],
          },
        ],
        faq: [
          ["How do I choose App Store keywords?", "Pick terms that describe what the app does, that people would type, and where the top results are not all dominant brands. Put the strongest in the app name and subtitle, each up to 30 characters, and the rest in the 100 character keywords field."],
          ["Does App Store Keyword Suggestions cover Google Play?", "No. It queries Apple's App Store only. Google Play has no separate keywords field: Play Console Help gives a 30 character title, an 80 character short description and a 4,000 character full description, and asks developers to avoid keyword lists and repeated words."],
          ["Why do results differ by country?", "Each country has its own App Store storefront with its own apps and order. The Country menu offers 22 storefronts, so check every market you publish in."],
          ["Why is an app named exactly like my keyword missing?", "The tool removes the seed keyword from every list, so an app whose whole name equals your keyword, such as Habit Tracker for the keyword habit tracker, is dropped. Search the App Store directly to see it."],
          ["Are these real search suggestions?", "No. They are the names of the apps the App Store returns for your search, in order. Apple offers no free public feed of typed App Store search suggestions."],
        ],
      },
    }),
    sugTool({
      slug: "question-keyword-generator", name: "Question Keyword Generator", engine: "google", label: "Question keywords", button: "Find questions",
      lead: "Find the questions people type into Google about a topic: 18 how, what, why, who, can and is patterns, by country and language, in one list. Free, no sign-up.",
      qs: function (s) { return ["how " + s, "how to " + s, "what " + s, "what is " + s, "why " + s, "when " + s, "where " + s, "who " + s, "which " + s, "can " + s, "does " + s, "is " + s, "are " + s, "should " + s, "will " + s, s + " how", s + " what", s + " why"]; },
      guideUpdated: "December 2026 against Google Search Help on how autocomplete predictions work",
      guide: {
        about: [
          "The Question Keyword Generator from Passive Array is a free keyword research tool, with no sign-up, that finds the questions people type into Google about a topic. You enter one seed keyword, the tool sends it to Google's autocomplete service inside 18 question patterns, and it gathers every suggestion into one deduplicated list you can copy or download. Autocomplete is the list of predictions that drops down as you type in a search box.",
          "The 18 patterns put a question word in front of the seed or after it. Fifteen go in front: how, how to, what, what is, why, when, where, who, which, can, does, is, are, should and will. Three go after: the seed followed by how, what or why. For the seed standing desk, the Question Keyword Generator asks Google for how standing desk, how to standing desk, what is standing desk and so on, through to standing desk why.",
          "Your Country and Language choices go with every request. Google decides how many predictions to return for each pattern, and Passive Array's server keeps at most 25 per pattern, so one run lists at most 450 phrases, fewer once duplicates and the seed itself are removed. Duplicates are matched without regard to capital letters. Passive Array stores nothing you type; the seed is sent to Google only to fetch suggestions.",
          "Google Search Help says autocomplete predictions \"reflect real searches that have been done on Google\", shaped by the language of the query, where it comes from, trending interest and a signed-in user's past searches. A row in the list is therefore wording that real searchers use. It is not a count of how many people search it: the Question Keyword Generator makes no search volume lookups.",
        ],
        how: [
          "Type a Seed keyword of one to three words, such as standing desk. A bare topic works better than a question you have already written.",
          "Pick the Country and Language of the readers you write for.",
          "Press Find questions, or Try an example to fill in standing desk and run it.",
          "Read the tiles: Suggestions (unique phrases), Average words, and Long-tail (phrases of four words or more).",
          "Scan the table. Keyword is the suggested search, Words is its length, and Found by typing shows the pattern that produced it, such as why standing desk.",
          "Download the CSV to keep all three columns, or download the Plain list as a text file with one phrase per line.",
        ],
        sections: [
          {
            h: "What does the Question Keyword Generator return for a real seed?",
            p: ["One run of the Question Keyword Generator returned 136 unique phrases for the seed standing desk in a test on 23 December 2026, with Country United States and Language English. The details:"],
            list: [
              "Google returned 10 predictions for 15 of the 18 patterns, 8 each for standing desk what and standing desk why, and 3 for where: 349 predictions in all. Many patterns returned the same phrases, so only 136 were left after duplicates were removed, and should and which added only 3 and 4 new rows.",
              "The phrases averaged 5.2 words, and 124 of the 136 were long-tail phrases of four words or more.",
              "Typical questions: how to reset standing desk, what standing desk height do i need, which standing desk is best, why standing desks are good for you.",
              "34 rows did not start with a question word. Most came from the three patterns that put the question word after the seed, such as standing desk how long per day, and from when, where and who, which returned phrases such as standing desk problems, standing desk near me and standing desk brands.",
              "Lists change as search trends change and differ by country, so rerun the tool rather than relying on these counts.",
            ],
          },
          {
            h: "Why does the Question Keyword Generator return some lines that are not questions?",
            p: [
              "Google autocomplete predicts searches, not grammar, so a question pattern can return a statement. When Google holds few searches that begin with a pattern such as when standing desk, it offers close searches without the question word, such as standing desk problems. The Question Keyword Generator keeps every row Google sends, so the list shows the full picture rather than a filtered one.",
              "Statement rows are still useful. Standing desk near me from the where pattern is a local buying search, and standing desk brands from the who pattern is a comparison search. Move such rows to a separate list for product or comparison pages, and keep the true questions for headings and answers.",
            ],
          },
          {
            h: "How do you turn question keywords into headings and an FAQ?",
            p: ["The rows from the Question Keyword Generator become a content outline in four passes:"],
            list: [
              "Strike out rows that are off topic, rows for brands you do not cover and statement rows you will not use. The Keyword List Cleaner in this toolkit removes duplicates and filters a pasted list.",
              "Group questions that ask the same thing in different words, such as how high should a standing desk be and what standing desk height do i need. The Keyword Grouper clusters a long list by shared words.",
              "Make the most important group of questions the page's main topic, and turn each other group into a heading phrased as the question.",
              "Answer each heading in its first one or two sentences, then add the detail. Put short questions that need only a sentence or two in an FAQ section at the end of the page.",
            ],
          },
          {
            h: "Is the Question Keyword Generator the same as People Also Ask?",
            p: [
              "No. The Question Keyword Generator reads Google autocomplete, which shows what people start to type. People Also Ask is a box of related questions that Google shows on some results pages, with an answer taken from a web page under each one. The two sources often overlap, but autocomplete gives more raw phrasings and People Also Ask shows questions Google already answers on the results page.",
              "Other free question tools draw on further sources. AnswerThePublic and AlsoAsked are separate services that arrange questions as maps or trees; some question tools read forums such as Reddit and Quora. Use the Question Keyword Generator for a fast, unfiltered list from Google, then check the results page for your main question to see which People Also Ask questions sit beside it.",
            ],
          },
          {
            h: "What can the Question Keyword Generator not do?",
            p: ["The Question Keyword Generator shows how people word their questions, not how many people ask them. Google Search Help says autocomplete \"doesn't simply display the most common queries on a given topic\". The tool's other limits:"],
            list: [
              "No search volume, keyword difficulty or cost per click. For volume estimates, Google's own source is Keyword Planner in Google Ads.",
              "The question words are English. Choosing another Language changes Google's market, not the patterns, so for a Spanish or German audience type the seed in that language and expect fewer rows.",
              "Patterns such as do, how much, how many and is it are not in the 18. Add the word yourself in the Google Autocomplete Keyword Tool, or run the Alphabet Soup Keyword Tool for a wider sweep.",
              "Google removes predictions that break its autocomplete policies, so sensitive topics return short lists.",
              "Passive Array's server asks Google without being signed in, so your own browser can show different predictions. If one pattern gets no answer, its rows are simply missing; the tool reports an error only when every pattern fails.",
            ],
          },
        ],
        faq: [
          ["How many questions does the Question Keyword Generator find?", "Up to 450 phrases in theory, 18 patterns with at most 25 each, but Google usually returns 10 or fewer per pattern. In a test on 23 December 2026 the seed standing desk gave 136 unique phrases, of which 102 started with a question word. Rare seeds return far fewer."],
          ["Should I add an FAQ section with these questions?", "Add one when readers have short questions the main sections do not answer, because an FAQ helps readers. Do not add it for rich results: Google Search Central reports that FAQ rich results stopped showing in Google Search on 7 May 2026."],
          ["Does the Question Keyword Generator show search volume?", "No. Google autocomplete carries no search counts, and the Question Keyword Generator makes no volume lookups. A row proves that people type the phrase, not how many do. Check volume estimates in Keyword Planner in Google Ads and real impressions in Google Search Console."],
          ["Can I find questions for YouTube with this tool?", "The Question Keyword Generator reads Google web search only. For YouTube questions, choose YouTube in the Alphabet Soup Keyword Tool and type the question word yourself, such as how to standing desk, as the seed."],
          ["Why do I get different questions from someone else?", "Google shapes predictions by language, location and trending interest, and for signed-in users by past searches. Two people in different countries, or a person signed in to Google, can see different lists. Passive Array's server asks without being signed in."],
        ],
      },
    }),
    sugTool({
      slug: "alphabet-soup-keyword-tool", name: "Alphabet Soup Keyword Tool", label: "A to Z suggestions", button: "Run A to Z",
      fields: [{ id: "engine", label: "Search engine", type: "select", half: true, value: "google", options: [["google", "Google"], ["youtube", "YouTube"], ["bing", "Bing"], ["ddg", "DuckDuckGo"]] }, F_GL, F_HL],
      engine: function (v) { return v.engine || "google"; },
      lead: "Add every letter from a to z to a seed keyword and collect the Google, YouTube, Bing or DuckDuckGo autocomplete suggestions in one list. Free, no sign-up.",
      qs: function (s) { return [s].concat(AZ.map(function (l) { return s + " " + l; })); },
      guideUpdated: "December 2026 against Google Search Help on how autocomplete predictions work and YouTube Help on search predictions",
      guide: {
        about: [
          "The Alphabet Soup Keyword Tool from Passive Array is a free keyword research tool that types a seed keyword followed by each letter from a to z into a search engine's autocomplete and gathers every suggestion into one deduplicated list. Autocomplete is the list of predictions that drops down as you type in a search box. The seed alone shows one short list; adding a letter after it unlocks a different set of completions for each letter, which is why the method is called alphabet soup.",
          "The Alphabet Soup Keyword Tool sends 27 queries for each seed: the seed on its own, then the seed followed by a space and each of the 26 letters (standing desk a, standing desk b, and so on to standing desk z). You choose the engine: Google, YouTube, Bing or DuckDuckGo. Passive Array's server keeps at most 25 suggestions per query, removes duplicates and the seed itself, and stores nothing.",
          "Each engine builds suggestions from its own searchers. Google Search Help says Google's predictions \"reflect real searches that have been done on Google\". YouTube Help says YouTube's predictions draw on factors like popularity or similarity and on \"what other people are searching for, including trending searches\". Google rows therefore suit web pages, and YouTube rows suit video titles and topics.",
          "Country and Language go with every query to Google and YouTube. For Bing they set the market, so English and United States becomes en-US. DuckDuckGo ignores both menus, so its list is the same whichever country you pick.",
        ],
        how: [
          "Type a Seed keyword of one to three words, such as standing desk.",
          "Pick a Search engine: Google for web pages, YouTube for videos, Bing or DuckDuckGo for a second opinion.",
          "Pick a Country and a Language for your market, then press Run A to Z.",
          "Read the tiles: Suggestions (unique phrases), Average words, and Long-tail (phrases of four words or more).",
          "Download the CSV to keep the Found by typing column, which shows the letter query behind each row, or download the Plain list as a text file.",
        ],
        sections: [
          {
            h: "How many keywords does the Alphabet Soup Keyword Tool return?",
            p: ["One run of the Alphabet Soup Keyword Tool returned between about 190 and 360 unique keywords for a common seed in Passive Array's tests, depending on the engine. In a test on 22 December 2026 with the seed standing desk, Country United States and Language English, the four engines gave these results:"],
            list: [
              "Google: 10 suggestions for each of the 27 queries, 261 unique keywords, 3.9 words on average, 130 long-tail.",
              "YouTube: 236 unique keywords, 3.8 words on average, 134 long-tail. Late letters returned fewer: q gave 1, x gave 7, y gave 5 and z gave 4.",
              "Bing: 10 to 25 suggestions per query, 362 unique keywords, 3.8 words on average, 198 long-tail.",
              "DuckDuckGo: 8 suggestions for each query, 191 unique keywords, 3.6 words on average, 85 long-tail.",
              "Rare or long seeds return far fewer, and lists change as search trends change, so rerun the tool rather than relying on these counts.",
            ],
          },
          {
            h: "How do you read and use an alphabet soup keyword list?",
            p: ["Each row of the Alphabet Soup Keyword Tool's table is one suggestion: Keyword is the phrase, Words counts its length, and Found by typing shows the query that produced it, such as standing desk m. A keyword that several letters return is listed once, under the first query that found it, and rows keep the order the engine sent them in. That order is the engine's choice and is not a ranking by search volume. To turn the list into a plan:"],
            list: [
              "Strike out off-topic rows, brands you cannot serve and places you do not cover. The Keyword List Cleaner in this toolkit removes duplicates and filters a pasted list.",
              "Group what is left by the need behind it with the Keyword Grouper, so small variations of one need share a page.",
              "Tag each group with the Keyword Intent Classifier to separate how-to questions from buying searches.",
              "Give each group one page, and turn question rows into subheadings with a direct answer underneath.",
            ],
          },
          {
            h: "What can the Alphabet Soup Keyword Tool not do?",
            p: ["The Alphabet Soup Keyword Tool shows wording, not demand. Google Search Help says autocomplete \"doesn't simply display the most common queries on a given topic\", so the list proves that people type a phrase, not how many do. It has these limits:"],
            list: [
              "No search volume, keyword difficulty or cost per click. For volume estimates, Google's source is Keyword Planner in Google Ads, and Microsoft's is Keyword Planner in Microsoft Advertising.",
              "It adds letters after the seed only. For question words in front of the seed, use the Question Keyword Generator.",
              "Search engines remove predictions that break their policies, so sensitive topics can return short lists.",
              "Passive Array's server asks without being signed in, so the lists are not personalised and can differ from your own browser.",
              "If one of the 27 queries gets no answer, its rows are simply missing; the tool reports an error only when every query fails.",
            ],
          },
        ],
        faq: [
          ["How many keywords will I get from one seed?", "Usually about 190 to 360 unique phrases for a common seed. In a test on 22 December 2026, the seed standing desk returned 261 on Google, 236 on YouTube, 362 on Bing and 191 on DuckDuckGo. Rare seeds return fewer."],
          ["Can I use the Alphabet Soup Keyword Tool for YouTube?", "Yes. Choose YouTube as the Search engine to collect what people type into YouTube's search box, which suits video titles, topics and descriptions."],
          ["Why does DuckDuckGo give the same list in every country?", "Passive Array sends DuckDuckGo the seed only, without Country or Language, so the menus have no effect on that engine. Type the seed in the language you target instead."],
          ["Is the alphabet soup method still worth using?", "Yes, for breadth of wording. Each letter shows a different set of completions, so 27 queries surface many long-tail phrases that the seed alone hides. Pair the list with a volume source before choosing which phrases to target."],
          ["What should I do with such a long list?", "Remove the irrelevant lines, group what remains by topic, and map each group to one page. One page should target one group of keywords, not one keyword."],
        ],
      },
    }),
    sugTool({
      slug: "comparison-keyword-finder", name: "Comparison Keyword Finder", engine: "google", label: "Comparison keywords", button: "Find comparisons", testQ: "notion",
      seed: { label: "Product, brand or topic", placeholder: "e.g. notion" },
      lead: "Find the vs, alternatives and competitor searches Google suggests for any product or brand, by country and language. Free, with no sign-up.",
      qs: function (s) { return [s + " vs", s + " vs ", s + " versus", s + " or", s + " alternative", s + " alternatives", "alternatives to " + s, s + " like", "apps like " + s, s + " without", s + " compared to", s + " better than", "is " + s + " better than", s + " competitors"]; },
      guideUpdated: "December 2026 against Google Search Help on how autocomplete predictions work and Google Search Central's guidance on writing high quality reviews",
      guide: {
        about: [
          "The Comparison Keyword Finder is a free keyword research tool, with no sign-up, that lists the comparison searches Google suggests for a product, brand or topic: \"vs\" pairings, \"alternatives to\" searches, \"or\" choices and competitor lookups. You type one name, the tool sends it inside 13 fixed comparison patterns to Google's autocomplete service, and it gathers every suggestion into one deduplicated list you can copy or download. Passive Array stores nothing you type; the seed is sent to Google only to fetch suggestions.",
          "The 13 patterns add a comparison word after your seed (vs, versus, or, alternative, alternatives, like, without, compared to, better than and competitors), put a phrase before it (alternatives to, apps like), or wrap it (is ... better than). For the seed notion, the Comparison Keyword Finder asks Google for: notion vs, notion versus, notion or, notion alternative, notion alternatives, alternatives to notion, notion like, apps like notion, notion without, notion compared to, notion better than, is notion better than, and notion competitors.",
          "Your Country and Language choices go with every request. Google decides how many predictions to return for each pattern, and the server keeps at most 25 per pattern, so one run lists at most 325 phrases, fewer once duplicates and the seed itself are removed.",
          "Google's help page on autocomplete says predictions \"reflect real searches that have been done on Google\", shaped by the language of the query, its location, trending interest and a signed-in user's past searches. The list therefore shows which rivals searchers name next to yours and the words they use. It does not show how many people search each phrase.",
          "The result is a table of comparison keywords with three columns: Keyword, Words and Found by typing.",
        ],
        how: [
          "Type a Product, brand or topic, such as notion. The bare name works best.",
          "Pick the Country and Language of the market you sell to.",
          "Press Find comparisons, or Try an example to fill in notion and run it.",
          "Read the tiles: Suggestions (unique phrases), Average words, and Long-tail (phrases of four words or more).",
          "Scan the table. Keyword is the suggested search, Words is its length, and Found by typing shows which pattern produced it.",
          "Download the CSV to keep the Keyword, Words and Found by typing columns, or download the Plain list as a text file with one keyword per line.",
        ],
        sections: [
          {
            h: "What do comparison keywords tell you about buyers?",
            p: [
              "Comparison keywords show how far a buyer has got and which rivals they weigh. Search Engine Journal's guide to comparison keyword strategy (Dan Taylor, November 2021) describes \"alternatives\" searches as coming from people who know one product but have not settled on a replacement. The same guide describes \"versus\" searches as coming from people who have shortlisted options and are close to converting, and it recommends serving the two kinds on separate pages.",
              "To find \"alternatives to\" keywords for a brand, type the brand into the Comparison Keyword Finder: its alternative, alternatives, alternatives to and competitors patterns return the replacement searches Google suggests, and the Found by typing column marks which rows they are.",
              "The completions also reveal competitors you may not have listed: a rival that keeps appearing after vs, or and compared to is one searchers treat as a real substitute. Read the pattern as a hint about intent, not proof of a purchase. A \"vs\" search can also come from a student, a journalist or an existing customer.",
            ],
          },
          {
            h: "What does each comparison pattern find?",
            p: ["The Comparison Keyword Finder searches 13 patterns in six groups, and each group asks Google a different comparison question:"],
            list: [
              "vs, versus and compared to: head-to-head pairings that name the products searchers set beside your seed.",
              "alternative, alternatives, alternatives to and competitors: replacement searches. A qualifier such as free or open source shows what the replacement must do better.",
              "or: either-or choices between two named options.",
              "like and apps like: lookalike searches. Apps like fits software and returns little for physical products or services.",
              "without: searches for a version of the product that avoids a feature, cost or drawback.",
              "better than and is ... better than: a judgment the searcher wants confirmed or refuted.",
            ],
          },
          {
            h: "What does a \"without\" search mean?",
            p: ["A \"without\" search names the thing people want to avoid. A suggestion such as crm without contract tells you that searchers see contracts as a drawback of CRM software. If your product avoids that drawback, use the phrase as the angle for a page or a section, and state plainly how your product avoids it."],
          },
          {
            h: "How do you turn comparison keywords into pages?",
            p: ["The rows from the Comparison Keyword Finder become a page plan in five passes. Do not write a page for every vs keyword: write only the comparisons that matter to your buyers and that you can make fair and specific."],
            list: [
              "Strike out rows that are not comparisons. Autocomplete completes whatever is typed, so or and like can return phrases where those letters start a longer word.",
              "Group the rest by rival. Every row naming the same competitor belongs on one \"A vs B\" page. The Keyword Grouper in this toolkit clusters a long list by shared words.",
              "Keep intents apart: one alternatives page reviewing several replacements, and head-to-head pages only for the rivals that matter most.",
              "Write from first-hand testing. Google Search Central's guidance on writing reviews asks reviewers to \"explain what sets something apart from its competitors\" and to \"discuss the benefits and drawbacks of something, based on your own original research\". A comparison page that reviews products can follow the same points.",
              "Put the comparison in a plain HTML table, which Search Engine Journal's guide recommends so search engines can read every cell.",
            ],
          },
          {
            h: "Why does the Comparison Keyword Finder show no search volume?",
            p: [
              "Comparison keywords can have real search demand, but the Comparison Keyword Finder cannot show it, because Google autocomplete carries no search counts. Google says autocomplete \"doesn't simply display the most common queries on a given topic\" and \"shouldn't be compared against Google Trends\". A suggestion proves that people search a phrase, not how many do.",
              "For estimated monthly searches, Google's own source is Keyword Planner in Google Ads. Every volume source is an estimate, and Keyword Planner may show broad ranges rather than exact figures. To compare interest between your brand and a rival over time, the Google Trends Comparison Builder in this toolkit sets up a Google Trends comparison of up to five terms. Check any estimate against the impressions your pages earn in Google Search Console.",
            ],
          },
          {
            h: "What are the limits of the Comparison Keyword Finder?",
            p: ["New, niche or misspelled brands return few rows or none in the Comparison Keyword Finder, because Google holds no predictions for a phrase too rare for it. The tool also reads Google's suggestions only, so the list is a sample of phrasing in one search engine, not every comparison search:"],
            list: [
              "No search volume: Google autocomplete carries no counts. Use Keyword Planner in Google Ads for volume estimates, or Google Trends for relative interest.",
              "Google removes predictions that break its autocomplete policies, so some topics return short lists.",
              "Rows keep the order Google sent them in, which is not a ranking by popularity.",
              "Our server asks Google without being signed in, so your own browser can show different predictions.",
              "One run lists at most 325 phrases (13 patterns, up to 25 each), and the table and both downloads show every row.",
            ],
          },
        ],
        faq: [
          ["Can I target a competitor's brand name?", "Yes. Comparison and alternatives pages that name competitors are a common page type. Keep every claim accurate and current, and do not imply an affiliation with the competitor. Trademark and advertising rules differ by country, so check them before running ads on a rival's name."],
          ["How do I find a competitor's comparison keywords?", "Type the competitor's name into the Comparison Keyword Finder instead of your own. If you sell a note-taking app and your rival is Notion, enter notion: the vs rows show who searchers compare Notion with, and the alternatives rows are the searches an alternatives page for people leaving Notion would target."],
          ["Should I write a page for every comparison?", "No. Write pages for the comparisons that matter to your buyers and where you can be fair and specific. A thin page for every pairing helps nobody; one alternatives page can cover many smaller rivals."],
          ["How is this different from the Google Autocomplete Keyword Tool?", "The Comparison Keyword Finder sends only comparison patterns, while Passive Array's Google Autocomplete Keyword Tool, another free tool in this toolkit, sends a seed with general patterns: for, with, vs, near, best and how to. Comparison Keyword Finder rows are aimed at comparison and alternatives pages, though some rows from or and like may not be comparisons and need striking out. Passive Array's Alphabet Soup Keyword Tool adds every letter from a to z for a wider sweep."],
          ["Why does my brand return no comparison keywords?", "Google holds no predictions for phrases that too few people type, so a new or niche brand often returns an empty list. Run the tool on your product category or your best-known competitor to see the rivals and wording your market uses."],
        ],
      },
    }),
    {
      slug: "wikipedia-topic-finder", name: "Wikipedia Topic Finder", kind: "A", button: "Find topics",
      lead: "Map the subtopics, related articles and categories of any subject from its Wikipedia article, in 12 Wikipedia language editions.",
      fields: [{ id: "q", label: "Topic", type: "text", placeholder: "e.g. Search engine optimization", half: true }, { id: "lang", label: "Wikipedia language", type: "select", half: true, value: "en", options: HL.map(function (l) { return l; }) }],
      test: { q: "Search engine optimization" },
      run: function (v, ctx) {
        var q = v.q.trim();
        if (!q) throw new Error("Type a topic first.");
        return ctx.up("wikipedia", { mode: "topic", q: q, lang: v.lang || "en" }).then(function (d) {
          if (!d.found) return ctx.up("wikipedia", { mode: "search", q: q, lang: v.lang || "en" }).then(function (s) {
            if (!s.results || !s.results.length) return [{ verdict: ["warn", "No article", "Wikipedia has no article matching \"" + q + "\"."] }];
            return [{ verdict: ["warn", "No exact article", "There is no article titled \"" + q + "\". Run the tool again with one of these titles."] }, { title: "Closest articles", table: { head: ["Title", "Words", "Summary"], rows: s.results.map(function (r) { return [r.title, fmt(r.words), r.snippet]; }) } }];
          });
          var skip = /^(see also|references|notes|external links|further reading|bibliography|citations|sources|footnotes)$/i, secs = d.sections.filter(function (s) { return !skip.test(s.title); });
          return [
            { stats: [["Sections", secs.length], ["Related articles", d.links.length], ["Categories", d.categories.length]] },
            { title: d.title, text: d.extract ? d.extract.split(/\n+/).slice(0, 2) : "No summary available." },
            { title: "Subtopics (article sections)", csv: "subtopics.csv", empty: "This article has no sections.", table: { head: ["Level", "Subtopic"], rows: secs.map(function (s) { return [s.level, (s.level > 1 ? "— ".replace("—", "-").repeat(s.level - 1) : "") + s.title]; }) } },
            { title: "Related entities (articles it links to)", csv: "related-entities.csv", table: { head: ["Entity"], rows: d.links.map(function (l) { return [l]; }), max: 300 } },
            d.categories.length ? { title: "Categories", text: d.categories.join(", ") } : null,
            { note: "Source: " + d.url + ". Wikipedia content is available under CC BY-SA. Use the sections as a checklist of subtopics a thorough page covers, and the entities as related concepts to mention where relevant." },
          ];
        });
      },
      guideUpdated: "December 2026 against the MediaWiki Action API (parse, query and search modules) and live Wikipedia responses (checked December 23, 2026)",
      guide: {
        about: [
          "The Wikipedia Topic Finder is a free Passive Array tool, with no sign-up, that reads the Wikipedia article on a subject and lists its sections as subtopics, the articles it links to as related entities, and its categories. A Wikipedia article is an outline of a subject written by many editors, so its structure works as a checklist of what a complete treatment of the subject covers.",
          "Passive Array's server calls the MediaWiki Action API of the chosen Wikipedia language edition, such as en.wikipedia.org/w/api.php for English. The parse module returns the article's sections, links and categories and follows redirects, so SEO opens the article Search engine optimization. A second call, to the query module with prop=extracts, fetches the introduction as plain text for the summary. When no article or redirect has that title, the tool runs the search module (list=search) and lists the 20 closest articles instead.",
          "Every request carries a descriptive User-Agent naming Passive Array, as the Wikimedia Foundation User-Agent Policy asks of automated clients. Nothing you type is stored, and the Wikipedia text shown in the results is available under the CC BY-SA licence.",
        ],
        how: [
          "Type a topic, such as Search engine optimization. Abbreviations and spellings that redirect on Wikipedia also work: SEO and Search engine optimisation both open the article Search engine optimization.",
          "Choose the Wikipedia language: English, Spanish, French, German, Italian, Portuguese, Dutch, Japanese, Hindi, Arabic, Bengali or Urdu, and type the topic as it is written in that language.",
          "Press Find topics.",
          "If the result says No exact article, pick a title from the Closest articles table and run the tool again with it.",
          "Download subtopics.csv and related-entities.csv to plan the page outline and the supporting pages.",
        ],
        sections: [
          {
            h: "What does the Wikipedia Topic Finder show?",
            p: ["The Wikipedia Topic Finder returns three counts and up to five result blocks for an article it finds:"],
            list: [
              "Sections, Related articles and Categories: the number of subtopics after reference sections are removed, the number of linked articles (up to 300) and the number of visible categories (up to 40).",
              "Summary: the first two paragraphs of the article's introduction, taken from its first 1,200 characters.",
              "Subtopics (article sections): every section heading with its level. Level 1 is a main section of the article, and level 2 and deeper are subsections, shown with a dash. The tool reads the first 80 headings and drops See also, References, Notes, External links, Further reading, Bibliography, Citations, Sources and Footnotes.",
              "Related entities (articles it links to): every link from the article to another existing Wikipedia article, up to 300, in the order the API returns them.",
              "Categories: the article's visible categories; hidden maintenance categories are left out.",
              "Source: a link to the article on Wikipedia, with the CC BY-SA licence note.",
            ],
          },
          {
            h: "Example: what does the Wikipedia Topic Finder return for Search engine optimization?",
            p: [
              "Run on December 23, 2026 on English Wikipedia, the Wikipedia Topic Finder found 11 sections, 191 related articles and 6 categories for Search engine optimization. The main sections were History, Relationship between Google and SEO industry, Methods, As marketing strategy, International markets and SEO, and Legal cases. History has a subsection on the relationship between SEO and large language models, and Methods has four: Getting indexed, Preventing crawling, Increasing prominence, and White hat versus black hat techniques.",
              "The 191 related entities mixed concepts such as Backlink, 301 redirect and Robots exclusion standard, people such as Matt Cutts, and publications such as Search Engine Land with citation identifiers such as Doi (identifier) and ArXiv (identifier), which need striking out. The six categories were Search engine optimization, Digital marketing, Web analytics, Internet terminology, Online advertising, and Promotion and marketing communications.",
            ],
          },
          {
            h: "How do you use Wikipedia sections and entities for SEO content?",
            p: ["Use the Wikipedia Topic Finder results as a coverage checklist, not as a page outline to copy. Wikipedia writes reference articles for a general reader, while your page answers a particular searcher's question:"],
            list: [
              "Compare the subtopics with your draft. A main section your page does not touch may be a gap, or may not matter to your readers; decide for each one.",
              "Strike out related entities that come from citations or navigation, such as identifiers, publishers and articles from the navigation boxes at the foot of the article.",
              "Mention the remaining entities by their full names where they help explain the topic, so readers and search engines can tell which thing you mean.",
              "Turn large subtopics into supporting pages of a topic cluster and link them from the main page. The Keyword Grouper in this toolkit groups a long keyword list by shared words.",
              "For entities that name a company, person or place, the Wikidata Entity Lookup and sameAs Builder in this toolkit finds the matching Wikidata item for schema markup.",
            ],
          },
          {
            h: "What is an entity in SEO?",
            p: [
              "An entity is a distinct, identifiable thing, such as a person, company, place, product or concept, as opposed to a string of words. Google describes its Knowledge Graph as a database of billions of facts about people, places and things, and each Wikipedia article describes one such thing. Naming a topic's related entities in full, and linking to them where useful, makes clear which thing a page is about.",
              "The Wikipedia Topic Finder lists the entities that Wikipedia editors linked from the article. A link means an editor judged the other article useful to a reader; it does not show that a search engine treats the two entities as related.",
            ],
          },
          {
            h: "What are the limits of the Wikipedia Topic Finder?",
            p: ["The Wikipedia Topic Finder shows how one Wikipedia article is organised, which is one view of a topic, not a measure of what searchers want:"],
            list: [
              "No search data. Sections and links carry no search volume. For demand, use Keyword Planner in Google Ads or Google Search Console, and the Wikipedia Pageviews Trend for reader interest over time.",
              "Exact titles. A topic must match an article title or a redirect, and capital letters after the first letter matter: Electric Bicycle with a capital B finds no article, so the tool falls back to search.",
              "Notable subjects only. Wikipedia covers subjects that meet its notability guidelines, so niche products and new brands often have no article.",
              "Links are not ranked. Related entities come in the order the API returns them, and they include links from citation templates and navigation boxes.",
              "Caps: the first 80 headings, 300 links, 40 categories and the first 1,200 characters of the introduction.",
              "One language at a time. Each language edition is written separately, so the same topic can have different sections in English and in German.",
              "Short articles give short lists. A stub may have no sections, and the Subtopics table then says the article has no sections.",
            ],
          },
        ],
        faq: [
          ["Should I copy Wikipedia's article structure?", "No. Use the Wikipedia Topic Finder to check coverage, then organise the page around what your readers need. Wikipedia writes for reference, and copying its text also brings the CC BY-SA licence duties of attribution and share-alike."],
          ["Why does my topic have no Wikipedia article?", "Wikipedia covers notable subjects only, and a title must match an article or a redirect. Try the broader concept or another spelling; when no title matches, the Wikipedia Topic Finder lists the 20 closest articles with their word counts and a snippet."],
          ["Does the Wikipedia Topic Finder work in other languages?", "Yes, in 12 Wikipedia language editions: English, Spanish, French, German, Italian, Portuguese, Dutch, Japanese, Hindi, Arabic, Bengali and Urdu. Type the topic as it is written in that language's Wikipedia."],
          ["Why do the related entities include Doi (identifier) and ISBN (identifier)?", "The Wikipedia Topic Finder lists every link to an existing article, including links that citation templates add, such as Doi (identifier) and ISBN (identifier), and links in navigation boxes. Strike those out before using the list."],
          ["How is the Wikipedia Topic Finder different from the Wikipedia Pageviews Trend?", "The Wikipedia Topic Finder shows what a topic contains: its subtopics, related entities and categories. The Wikipedia Pageviews Trend shows how many people read an English Wikipedia article each month. Use the topic finder to plan coverage and find the exact article title, then the pageviews trend to see whether interest is growing."],
        ],
      },
    },
    {
      slug: "wikipedia-pageviews-trend", name: "Wikipedia Pageviews Trend", kind: "A", button: "Show trend",
      lead: "See monthly human views of any English Wikipedia article, a free proxy for how interest in a topic rises, falls and peaks by season.",
      fields: [{ id: "q", label: "Wikipedia article title", type: "text", placeholder: "e.g. Electric bicycle", half: true }, { id: "months", label: "Period", type: "select", half: true, value: "24", options: [["12", "12 months"], ["24", "24 months"], ["36", "3 years"], ["60", "5 years"]] }],
      test: { q: "Electric bicycle" },
      run: function (v, ctx) {
        var q = v.q.trim();
        if (!q) throw new Error("Type the title of a Wikipedia article.");
        return ctx.up("pageviews", { article: q, lang: "en", months: v.months || "24" }).then(function (d) {
          if (!d.found || !d.months || !d.months.length) return [{ verdict: ["warn", "No data", "No pageview data for an article titled \"" + q + "\". The title must match the article exactly, including capital letters. The topic finder tool lists matching titles."] }];
          var m = d.months, views = m.map(function (x) { return x.views; }), total = views.reduce(function (a, b) { return a + b; }, 0), avg = total / m.length, peak = m.reduce(function (a, b) { return b.views > a.views ? b : a; });
          var half = Math.min(6, Math.floor(m.length / 2)), recent = views.slice(-half).reduce(function (a, b) { return a + b; }, 0) / half, early = views.slice(0, half).reduce(function (a, b) { return a + b; }, 0) / half, change = early ? (recent - early) / early * 100 : 0;
          var yoy = m.length >= 13 ? (views[m.length - 1] - views[m.length - 13]) / (views[m.length - 13] || 1) * 100 : null;
          var byMonth = {}; m.forEach(function (x) { var k = x.month.slice(5); (byMonth[k] = byMonth[k] || []).push(x.views); });
          var names = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"], season = Object.keys(byMonth).sort().map(function (k) { var a = byMonth[k]; return [names[+k - 1], Math.round(a.reduce(function (x, y) { return x + y; }, 0) / a.length)]; });
          var best = season.slice().sort(function (a, b) { return b[1] - a[1]; })[0];
          return [
            { stats: [["Average per month", fmt(avg)], ["Peak month", peak.month, fmt(peak.views) + " views"], ["Recent vs early", (change >= 0 ? "+" : "") + change.toFixed(0) + "%", "last " + half + " months against the first " + half], yoy === null ? null : ["Same month last year", (yoy >= 0 ? "+" : "") + yoy.toFixed(0) + "%"]].filter(Boolean) },
            { verdict: Math.abs(change) < 10 ? ["ok", "Steady", "Interest in this topic has been broadly flat over the period."] : change > 0 ? ["ok", "Rising", "Views are up about " + change.toFixed(0) + "% from the start of the period."] : ["warn", "Falling", "Views are down about " + Math.abs(change).toFixed(0) + "% from the start of the period."] },
            { title: "Monthly views of \"" + d.article.replace(/_/g, " ") + "\"", bars: m.map(function (x) { return [x.month, x.views, fmt(x.views)]; }) },
            m.length >= 24 ? { title: "Average by calendar month", bars: season.map(function (s) { return [s[0], s[1], fmt(s[1])]; }) } : null,
            m.length >= 24 && best ? { note: "The strongest calendar month on average is " + best[0] + "." } : null,
            { title: "Data", csv: "wikipedia-pageviews.csv", table: { head: ["Month", "Views"], rows: m.map(function (x) { return [x.month, x.views]; }), max: 60 } },
            { note: "Human views of the English Wikipedia article, from the Wikimedia pageviews service. This measures interest in the topic, not Google searches for a keyword; use it to compare topics and to spot trends and seasons." },
          ];
        });
      },
      guideUpdated: "December 2026 against the Wikimedia Analytics API page views documentation and live API responses (checked December 23, 2026)",
      guide: {
        about: [
          "The Wikipedia Pageviews Trend is a free Passive Array tool, with no sign-up, that charts how many people read an English Wikipedia article each month and turns those counts into a trend, a peak month and a seasonal pattern. Wikipedia page views are a proxy for public interest in a topic, not search volume: the tool counts readers of one article, not searches for a keyword in Google or any other search engine.",
          "The data comes from the Wikimedia Pageviews REST API, the per-article endpoint run by the Wikimedia Foundation. Passive Array's server asks it for monthly totals on English Wikipedia, for all access methods (desktop, mobile web and the Wikipedia apps) and for the agent type user. The user type leaves out spiders, which name themselves as bots in their user agent, and automated traffic, which Wikimedia has flagged with heuristics since April 29, 2020.",
          "The Wikimedia API serves data from July 1, 2015, and daily counts appear about a day later: on December 23, 2026, the latest daily figure available was for December 22. Every request goes out with a descriptive User-Agent that names Passive Array and links to its SEO tools page, as the Wikimedia Foundation User-Agent Policy asks of automated clients. Nothing you type is stored.",
        ],
        how: [
          "Type the title of an English Wikipedia article exactly as it appears at the top of the article, such as E-bike. Capital letters after the first letter matter.",
          "If you are not sure of the exact title, run the Wikipedia Topic Finder first: when a topic does not match an article, it lists the closest article titles.",
          "Choose the Period: 12 months, 24 months (the default), 3 years or 5 years.",
          "Press Show trend and read the figures, the verdict and the monthly bar chart.",
          "Download wikipedia-pageviews.csv to keep the monthly counts, or to compare several articles side by side in a spreadsheet.",
        ],
        sections: [
          {
            h: "What do the Wikipedia Pageviews Trend results mean?",
            p: ["The Wikipedia Pageviews Trend shows four figures, a verdict and one or two charts, all worked out from the monthly human views the Wikimedia API returns for the period:"],
            list: [
              "Average per month: all views in the period divided by the number of months shown.",
              "Peak month: the month with the most views, and its count.",
              "Recent vs early: the average of the last six months shown against the average of the first six, as a percentage change.",
              "Same month last year: the latest month shown against the same month twelve months earlier.",
              "Verdict: Steady when Recent vs early is less than 10% up or down, Rising when it is 10% or more up, and Falling when it is 10% or more down.",
              "Average by calendar month: shown for periods of 24 months or more, with a note naming the strongest calendar month. With two or more years of data, this chart shows seasonality, such as a topic that peaks every spring.",
              "Current month: the last bar is the month in progress, so it is always low. It pulls down Same month last year and Recent vs early, so judge the trend from the complete months.",
              "Data: a table of every month and its views, up to 60 rows on screen; the CSV download holds every row.",
            ],
          },
          {
            h: "Example: why did the Wikipedia Pageviews Trend show Electric bicycle falling?",
            p: [
              "Run on December 23, 2026 for the title Electric bicycle over 24 months, the Wikipedia Pageviews Trend gave the verdict Falling, with Recent vs early at minus 57%. The monthly bars show why: human views held between about 5,000 and 8,700 a month for most of 2025 and 2026, with a peak of 14,808 in March 2025, then fell to 2,226 in October and 1,678 in November 2026.",
              "The fall is not lost interest. The English Wikipedia article was renamed E-bike around October 2026, and Electric bicycle became a redirect. Wikimedia does not count views of a redirect as views of the article it points to, so readers moved to the new title: E-bike had 4,712 human views in October and 3,490 in November 2026. Added together, the two titles had 6,938 views in October and 5,168 in November, within the range of earlier months. When a series drops sharply, open the live article; if the title at the top has changed, run the tool again with the new title and add the two series together.",
            ],
          },
          {
            h: "Are Wikipedia page views the same as search volume?",
            p: [
              "No. Wikipedia page views count readers of one Wikipedia article, while search volume counts searches for a phrase in a search engine. Page views are a proxy for interest in a topic: they rise and fall with public attention, but they include readers who arrive from links, apps and other sites, and they miss searchers who never open Wikipedia.",
              "Use the Wikipedia Pageviews Trend for direction and timing: whether a topic is growing or fading, which month it peaks, and how two topics compare in real counts. For monthly search estimates for a keyword, Google's own source is Keyword Planner in Google Ads, and Google Search Console shows the impressions your own pages earn.",
            ],
          },
          {
            h: "How is the Wikipedia Pageviews Trend different from Google Trends?",
            p: [
              "Google Trends shows relative search interest, not counts: Google's Trends help page says each data point is divided by the total searches for its region and time range and then placed on a 0 to 100 scale, from a sample of Google searches. The Wikipedia Pageviews Trend shows actual monthly counts of human views of one article.",
              "The two tools answer different questions, so they work well together. Google Trends shows how searching for a term changes by country and region; Wikipedia page views show how many people read about a topic, so you can say that one article had 14,808 views in a month and another had 3,490. The Google Trends Comparison Builder in this toolkit sets up a Google Trends comparison of up to five terms.",
            ],
          },
          {
            h: "What are the limits of the Wikipedia Pageviews Trend?",
            p: ["The Wikipedia Pageviews Trend reads one title on one wiki, so its counts are only as good as the title you enter:"],
            list: [
              "English Wikipedia only. Readers of the same topic in other language editions of Wikipedia are not counted.",
              "Exact titles only. The Wikimedia API counts each title separately and does not follow redirects. A redirect, or a title with the wrong capital letters such as electric bicycle in lower case, returns tiny counts or No data instead of the article's views.",
              "Renamed articles split the series. After a rename, new views go to the new title, so check the title at the top of the live article.",
              "The current month is unfinished. The last bar is always low and pulls down Same month last year and Recent vs early.",
              "Bots can slip through. The user agent type leaves out self-identified spiders and traffic flagged as automated, but no filter is perfect, so a one-month spike with no news behind it may be automated traffic.",
              "Monthly totals only. A spike from a news event on one day is spread over its whole month.",
              "At most 5 years. The Wikimedia API starts in July 2015, and the tool asks for up to 60 months.",
            ],
          },
        ],
        faq: [
          ["Is Wikipedia page view data free to use?", "Yes. The Wikimedia Foundation publishes page view counts through its free Pageviews REST API, which needs no key. The API asks automated clients to send a descriptive User-Agent, which Passive Array's server does on every request the Wikipedia Pageviews Trend makes."],
          ["Why is there a sudden spike in Wikipedia page views?", "News events, deaths, anniversaries, film or TV releases and viral posts send bursts of readers to a Wikipedia article. Look at the months either side to see the normal level, and check the news for the spike month. A spike with no news behind it may be automated traffic that Wikimedia's filters missed."],
          ["Why does the Wikipedia Pageviews Trend show No data?", "No data means the Wikimedia API holds no counts for that exact title on English Wikipedia. Check the spelling and capital letters, use the title shown at the top of the live article, or run the Wikipedia Topic Finder to list matching titles."],
          ["Can I compare two topics with the Wikipedia Pageviews Trend?", "Yes, one article at a time. Run each article over the same period, download each CSV and put the columns side by side. Because the counts are real numbers rather than an index, figures from separate runs can be compared directly, which is not true of Google Trends values from separate searches."],
          ["How far back does Wikipedia page view data go?", "The Wikimedia Pageviews REST API serves data from July 1, 2015. The Wikipedia Pageviews Trend asks for up to 5 years; for older months, use Wikimedia's own Pageviews Analysis tool at pageviews.wmcloud.org."],
        ],
      },
    },
    {
      slug: "keyword-combiner", name: "Keyword Combiner", kind: "C",
      lead: "Mix two or three word lists into every keyword combination, up to 5,000 per run, for ad groups and product or location variations. Free, no sign-up.",
      fields: [{ id: "a", label: "List 1", type: "textarea", rows: 4, value: "buy\nbest\ncheap", half: true }, { id: "b", label: "List 2", type: "textarea", rows: 4, value: "leather wallet\ncard holder", half: true }, { id: "c", label: "List 3", hint: "optional", type: "textarea", rows: 3, value: "online\nuk", half: true }, { id: "opt", label: "Also include combinations without list 1 or list 3", type: "checkbox", value: false, half: true }],
      run: function (v) {
        var A = kwList(v.a), B = kwList(v.b), C = kwList(v.c);
        if (!B.length || (!A.length && !C.length)) return { note: "Fill in list 2 and at least one other list." };
        var a = A.length ? A : [""], c = C.length ? C : [""];
        if (v.opt) { if (A.length) a = a.concat([""]); if (C.length) c = c.concat([""]); }
        if (a.length * B.length * c.length > 5000) return { verdict: ["bad", "Too many", "That makes " + fmt(a.length * B.length * c.length) + " combinations. Keep it to 5,000 or fewer."] };
        var out = [];
        a.forEach(function (x) { B.forEach(function (y) { c.forEach(function (z) { var k = [x, y, z].filter(Boolean).join(" "); if (k !== y || v.opt) out.push(k); }); }); });
        out = PA.uniq(out).filter(function (k) { return k.indexOf(" ") > -1 || !v.opt || true; });
        return [{ stats: [["Combinations", fmt(out.length)], ["List sizes", [A.length, B.length, C.length].filter(Boolean).join(" x ")]] }, { title: "Keywords", code: out.join("\n"), download: "combined-keywords.txt" }, { note: "Combining lists produces every pairing, including ones nobody searches. Check the results before bidding on them or building pages." }];
      },
      guideUpdated: "December 2026 against Google Search Central's spam policies on doorway abuse",
      guide: {
        about: [
          "The Keyword Combiner from Passive Array is a free keyword tool that joins every entry in one list with every entry in the next, in order, and returns the combined keywords as a list to copy or download. A keyword combiner, also called a keyword mixer, turns short lists of modifiers, products and places into long-tail phrases: 3 modifiers, 2 products and 2 places make 12 keywords. The Keyword Combiner runs in your browser, so the lists are not sent anywhere.",
          "The Keyword Combiner takes List 1 (for example buy, best and cheap), List 2 (the core products or services, required) and an optional List 3 (for example online and uk). Each keyword is built as a List 1 entry, then a List 2 entry, then a List 3 entry, separated by single spaces. Blank lines and extra spaces are removed, an entry repeated within a list counts once, and duplicate results are dropped. Results update as you type.",
          "The checkbox Also include combinations without list 1 or list 3 adds a blank option to List 1 and to List 3, whichever of them has entries. The output then also holds the shorter forms: List 2 with List 3 only, List 1 with List 2 only, and each List 2 entry on its own.",
        ],
        how: [
          "Type the modifiers in List 1, one per line, such as buy, best and cheap.",
          "Type the core products or services in List 2, one per line. List 2 must have at least one entry.",
          "Optionally type places or other qualifiers in List 3, such as online and uk. List 1 or List 3 must have at least one entry.",
          "Tick Also include combinations without list 1 or list 3 to add the shorter forms.",
          "Read the Combinations and List sizes tiles, then copy the Keywords block or download combined-keywords.txt.",
        ],
        sections: [
          {
            h: "What does the Keyword Combiner make from the default lists?",
            p: [
              "The default lists are buy, best and cheap in List 1, leather wallet and card holder in List 2, and online and uk in List 3. The Keyword Combiner returns 12 combinations (List sizes 3 x 2 x 2), starting with buy leather wallet online, buy leather wallet uk, buy card holder online and buy card holder uk, and ending with cheap card holder uk.",
              "Ticking Also include combinations without list 1 or list 3 raises the count to 24, because List 1 and List 3 each gain a blank option: 4 x 2 x 3 (the List sizes tile still reads 3 x 2 x 2). The extra rows include buy leather wallet, leather wallet online and leather wallet on its own. Clearing List 3 instead gives 6 combinations, from buy leather wallet to cheap card holder.",
            ],
          },
          {
            h: "How many combinations can the Keyword Combiner make?",
            p: [
              "The Keyword Combiner makes up to 5,000 combinations per run. The count is the sizes of the lists multiplied together, with the blank options included when the checkbox is ticked. Above 5,000 the tool shows Too many and makes nothing: 50 modifiers, 11 products and 10 places would make 5,500. Split a long list across two runs instead.",
            ],
          },
          {
            h: "How should you use combined keywords?",
            p: ["Combined keywords are a draft list, not a list of real searches. The Keyword Combiner pairs every entry with every other, including phrases nobody types, and shows no search volume. Use the output in these ways:"],
            list: [
              "For Google Ads or Microsoft Advertising, paste the list into the Keyword Match Type Tool in this toolkit to add phrase or exact match syntax, and check volumes in the ad platform's keyword planner before bidding.",
              "Tidy the output with the Keyword List Cleaner, for example to lowercase it or drop phrases with too many words.",
              "For SEO, group the combinations rather than building a page for each. Google's spam policies define doorway abuse as sites or pages \"created to rank for specific, similar search queries\", and give pages \"targeted at specific regions or cities that funnel users to one page\" as an example.",
            ],
          },
          {
            h: "What are the limits of the Keyword Combiner?",
            p: ["The Keyword Combiner is a mechanical mixer. It has these limits:"],
            list: [
              "No search volume, and no check that a combination is a real search.",
              "The order is fixed: List 1, then List 2, then List 3. To put a place first, as in uk leather wallet, put the places in List 1.",
              "Duplicates are matched exactly, including case, so Leather wallet and leather wallet both stay. Lowercase the lists first, or clean the output with the Keyword List Cleaner.",
              "Words are joined with a single space only, with no other separator and no match type symbols.",
              "At most 5,000 combinations per run, counted before duplicates are removed.",
            ],
          },
        ],
        faq: [
          ["What is a keyword combiner used for?", "Building keyword lists for Google Ads and Microsoft Advertising ad groups, listing product and location variations, and expanding a seed list for research. The Keyword Combiner from Passive Array does this free in the browser."],
          ["How many keywords will my lists make?", "Multiply the list sizes: 3 modifiers, 2 products and 2 places make 12. With Also include combinations without list 1 or list 3 ticked, add one to List 1 and one to List 3 before multiplying, if they have entries. The Keyword Combiner stops at 5,000."],
          ["Should I create a page for each combination?", "No. Pages that differ only by a swapped word are thin, and Google's spam policies give \"creating substantially similar pages that are closer to search results than a clearly defined, browseable hierarchy\" as an example of doorway abuse. Group close variations onto one useful page."],
          ["Can I put the place before the product?", "Yes. Put the places in List 1 and the products in List 2. The Keyword Combiner always joins the lists in the order List 1, List 2, List 3."],
          ["Does the Keyword Combiner add match types for Google Ads?", "No. The Keyword Combiner outputs plain keywords. Paste them into Passive Array's Keyword Match Type Tool to wrap them in broad, phrase or exact match syntax, or to turn them into negatives."],
        ],
      },
    },
    {
      slug: "keyword-match-type-tool", name: "Keyword Match Type Tool", kind: "C",
      lead: "Wrap a keyword list in broad, phrase and exact match syntax for Google Ads and Microsoft Advertising, ready to paste, with an option for negative lists. Free.",
      fields: [{ id: "kw", label: "Keywords", hint: "one per line", type: "textarea", rows: 5, value: "leather wallet\nslim card holder\nmens bifold wallet" }, { id: "broad", label: "Broad", type: "checkbox", value: true, half: true }, { id: "phrase", label: "Phrase", type: "checkbox", value: true, half: true }, { id: "exact", label: "Exact", type: "checkbox", value: true, half: true }, { id: "neg", label: "As negative keywords", type: "checkbox", value: false, half: true }],
      run: function (v) {
        var K = kwList(v.kw).map(function (k) { return k.replace(/^[-+"\[]+|["\]]+$/g, "").replace(/\s+/g, " ").trim().toLowerCase(); }).filter(Boolean);
        if (!K.length) return { note: "Add keywords, one per line." };
        var pre = v.neg ? "-" : "", out = [], T = [];
        if (v.broad) T.push(["Broad", function (k) { return pre + k; }]);
        if (v.phrase) T.push(["Phrase", function (k) { return pre + '"' + k + '"'; }]);
        if (v.exact) T.push(["Exact", function (k) { return pre + "[" + k + "]"; }]);
        if (!T.length) return { note: "Tick at least one match type." };
        K.forEach(function (k) { T.forEach(function (t) { out.push(t[1](k)); }); });
        var bad = K.filter(function (k) { return /[!@%^*()={};~`<>?\\|,]/.test(k); });
        return [
          { stats: [["Keywords in", K.length], ["Lines out", out.length]] },
          bad.length ? { verdict: ["warn", "Symbols", bad.length + " keyword(s) contain symbols that Google Ads does not accept, for example: " + bad[0]] } : null,
          { title: "Paste into your ads account", code: out.join("\n"), download: "match-types.txt" },
          { title: "By match type", csv: "match-types.csv", table: { head: ["Keyword"].concat(T.map(function (t) { return t[0]; })), rows: K.map(function (k) { return [k].concat(T.map(function (t) { return t[1](k); })); }), max: 500 } },
          { note: "Broad match needs no symbols. The old modified broad match with plus signs was retired in 2021 and merged into phrase match." },
        ];
      },
      guideUpdated: "December 2026 against Google Ads Help and Microsoft Advertising Help on keyword match types and negative keywords",
      guide: {
        about: [
          "The Keyword Match Type Tool from Passive Array is a free PPC keyword tool that wraps every keyword in a list in match type syntax: no symbols for broad match, quotation marks for phrase match, as in \"leather wallet\", and square brackets for exact match, as in [leather wallet]. The output is one keyword per line, ready to paste into a Google Ads or Microsoft Advertising ad group, plus a table with one column per match type. The Keyword Match Type Tool runs in your browser and updates as you type.",
          "Match types set how closely a search must match a keyword before an ad can show. Google Ads Help defines them this way, as of December 2026: with broad match, ads may show on searches that are related to the keyword; with phrase match, on searches that include the meaning of the keyword; and with exact match, on searches that have the same meaning or same intent as the keyword. Microsoft Advertising uses the same three match types, Broad, Phrase and Exact.",
          "Before wrapping, the Keyword Match Type Tool tidies each line. Extra spaces are collapsed, the keyword is lowercased, and match type symbols left from an earlier export are stripped from the ends: minus signs, plus signs, quotation marks and opening brackets at the start, and quotation marks and closing brackets at the end. So \"Slim Card Holder\" and [mens bifold wallet] are read as slim card holder and mens bifold wallet. Each keyword is then written once for each ticked match type, in the order broad, phrase, exact.",
        ],
        how: [
          "Paste the keywords in Keywords, one per line.",
          "Tick the match types you need. Broad, Phrase and Exact are all ticked by default.",
          "Tick As negative keywords only if the place you paste into expects a minus sign before each negative keyword.",
          "Read the tiles Keywords in and Lines out, and fix any keyword named in the Symbols warning.",
          "Copy the Paste into your ads account block or download match-types.txt. The By match type table downloads as match-types.csv.",
        ],
        sections: [
          {
            h: "What does the Keyword Match Type Tool make from the default list?",
            p: [
              "The default list holds 3 keywords: leather wallet, slim card holder and mens bifold wallet. With all three match types ticked, the Keyword Match Type Tool returns 9 lines (Keywords in 3, Lines out 9): leather wallet, \"leather wallet\" and [leather wallet], then the same three forms for slim card holder and for mens bifold wallet. Unticking Broad leaves 6 lines. Ticking As negative keywords puts a minus sign before every line, such as -\"leather wallet\" and -[leather wallet].",
            ],
          },
          {
            h: "How do negative keywords work with match types?",
            p: ["Negative keywords stop ads from showing on searches that contain them, and Google Ads and Microsoft Advertising both use match types to set their reach. As of December 2026, their help pages say:"],
            list: [
              "Google Ads has negative broad match, the default, which blocks searches that contain all the negative keyword's terms in any order; negative phrase match, which blocks searches with the terms in the same order, even with extra words around them; and negative exact match, which blocks only searches made of exactly those terms.",
              "Google Ads negative keywords do not match close variants, so synonyms and singular or plural forms must be added separately. Google Ads Help says casing and misspellings are accounted for automatically.",
              "Microsoft Advertising has only negative phrase match and negative exact match, with no negative broad match. Microsoft Advertising filters only the precise negative keyword, so plurals, synonyms and common misspellings must each be added as a separate negative keyword.",
              "In a negative keyword box or list, the match type symbols are enough. Microsoft Advertising Help says not to use a hyphen to mark a keyword as negative, and Google Ads Help says a word with a minus in front of it is ignored for negative keyword matching. Leave As negative keywords unticked for those boxes, and use the minus sign output only where a spreadsheet or another tool expects it.",
            ],
          },
          {
            h: "What happened to broad match modifier?",
            p: [
              "Google Ads stopped accepting new broad match modifier keywords, written with plus signs such as +leather +wallet, in late July 2021, and existing ones keep serving with phrase match behaviour, according to a Google Ads Help notice dated June 29, 2021. The Keyword Match Type Tool strips a plus sign only at the start of a keyword, so +leather +wallet becomes leather +wallet. Remove the remaining plus signs by hand or with the Keyword List Cleaner; Google Ads Help says plus signs are generally ignored in matching.",
            ],
          },
          {
            h: "What are the limits of the Keyword Match Type Tool?",
            p: ["The Keyword Match Type Tool formats keywords; it does not research or validate them. It has these limits:"],
            list: [
              "The Symbols warning flags keywords containing ! @ % ^ * ( ) = { } ; ~ ` < > ? \\ | or a comma, close to the list of characters Google Ads Help gives as invalid in keywords. It names only the first such keyword, and the keyword stays in the output. It also flags asterisks with As negative keywords ticked, although Google Ads accepts asterisks in negative keywords.",
              "Duplicates that differ only in capitals are not removed: Leather Wallet and leather wallet both become leather wallet and appear twice. Run the list through the Keyword List Cleaner first.",
              "Only symbols at the start and end of a keyword are stripped. Plus signs, quotation marks or brackets inside a keyword stay.",
              "Every keyword is lowercased, and nothing checks length: Microsoft Advertising's bulk file documentation allows up to 100 characters of keyword text.",
              "No search volume, bids or match type advice. Check the search terms report after launch, whichever match type you choose.",
              "The By match type table shows the first 500 keywords; the download and the paste block hold all of them.",
            ],
          },
        ],
        faq: [
          ["What do the match types mean?", "In Google Ads, broad match can show ads on searches related to the keyword, phrase match on searches that include the keyword's meaning, and exact match on searches with the same meaning or intent. Broad match needs no symbols, phrase match uses quotation marks and exact match uses square brackets."],
          ["What happened to broad match modifier?", "Google Ads stopped accepting new broad match modifier keywords, the plus sign syntax, in late July 2021. Existing ones serve with phrase match behaviour, so the Keyword Match Type Tool offers only broad, phrase and exact."],
          ["Do negative keywords use the same symbols?", "Yes. Quotation marks mark negative phrase match and square brackets mark negative exact match. In Google Ads a negative keyword with no symbols is negative broad match, while Microsoft Advertising has no negative broad match. Negative keywords do not match close variants, so add plurals and synonyms yourself."],
          ["Should I tick As negative keywords?", "Only when the place you paste into expects a minus sign before each negative keyword. Microsoft Advertising Help says not to use a hyphen to mark negatives, and Google Ads Help says a word with a minus in front is ignored for negative matching, so paste negatives into their negative keyword boxes without it."],
          ["Can I use the output in Microsoft Advertising?", "Yes. Microsoft Advertising uses the same Broad, Phrase and Exact match types, and its help uses quotation marks for phrase match and brackets for exact match negative keywords. Keyword text can be up to 100 characters."],
        ],
      },
    },
    {
      slug: "keyword-list-cleaner", name: "Keyword List Cleaner", kind: "C",
      lead: "Tidy a messy keyword list in one pass: remove duplicates, extra spaces and symbols, lowercase and sort it, and filter by word count or unwanted words. Free.",
      fields: [{ id: "kw", label: "Keywords", hint: "one per line", type: "textarea", rows: 7, value: "Leather Wallet \nleather   wallet\nBEST leather wallet!!\nwallet\nmens wallet (slim)\nleather wallet\nbuy leather wallet online uk" },
        { id: "lower", label: "Lower case", type: "checkbox", value: true, half: true }, { id: "sym", label: "Remove symbols", type: "checkbox", value: true, half: true }, { id: "dedupe", label: "Remove duplicates", type: "checkbox", value: true, half: true }, { id: "sort", label: "Sort A to Z", type: "checkbox", value: false, half: true },
        { id: "min", label: "Minimum words", type: "number", value: "1", half: true, min: 1 }, { id: "max", label: "Maximum words", type: "number", value: "10", half: true, min: 1 }, { id: "without", label: "Remove keywords containing", hint: "optional words, comma separated", type: "text", value: "" }],
      run: function (v) {
        var raw = PA.lines(v.kw);
        if (!raw.length) return { note: "Paste a keyword list, one per line." };
        var min = Math.max(1, parseInt(v.min, 10) || 1), max = Math.max(min, parseInt(v.max, 10) || 99), ban = v.without.toLowerCase().split(",").map(function (x) { return x.trim(); }).filter(Boolean), n = { dup: 0, len: 0, ban: 0, empty: 0 }, seen = {}, out = [];
        raw.forEach(function (k) {
          if (v.sym) k = k.replace(/[^\p{L}\p{N}\s'&.-]+/gu, " ").replace(/(^|\s)[.'&-]+|[.'&-]+(\s|$)/g, " ");
          k = k.replace(/\s+/g, " ").trim();
          if (v.lower) k = k.toLowerCase();
          if (!k) { n.empty++; return; }
          var w = k.split(" ").length, low = k.toLowerCase();
          if (w < min || w > max) { n.len++; return; }
          if (ban.some(function (b) { return (" " + low + " ").indexOf(" " + b + " ") > -1; })) { n.ban++; return; }
          if (v.dedupe) { if (seen[low]) { n.dup++; return; } seen[low] = 1; }
          out.push(k);
        });
        if (v.sort) out.sort(function (a, b) { return a.toLowerCase() < b.toLowerCase() ? -1 : 1; });
        return [{ stats: [["Before", fmt(raw.length)], ["After", fmt(out.length)], ["Duplicates removed", fmt(n.dup)], ["Filtered out", fmt(n.len + n.ban + n.empty)]] }, { title: "Clean list", code: out.join("\n"), download: "clean-keywords.txt" }];
      },
      guideUpdated: "December 2026",
      guide: {
        about: [
          "The Keyword List Cleaner from Passive Array is a free tool that tidies a keyword list in one pass: it removes duplicate keywords, extra spaces and stray symbols, lowercases the list, drops keywords by word count or by words you do not want, and can sort the result A to Z. Keyword lists exported from several keyword tools, search terms reports or spreadsheets usually need this before they are grouped, classified or uploaded to an ads account. The Keyword List Cleaner runs in your browser and updates as you type; the list is not sent anywhere.",
          "The Keyword List Cleaner treats each line as one keyword and skips blank lines. With Remove symbols ticked, every character other than a letter, a number, a space, an apostrophe, an ampersand, a full stop or a hyphen becomes a space, and apostrophes, ampersands, full stops and hyphens are also removed where they stand at the start or end of a word. Runs of spaces then become one space, the ends are trimmed, and with Lower case ticked the keyword is lowercased. A line left empty is dropped.",
          "Each keyword is then filtered in a fixed order. A keyword with fewer words than Minimum words or more than Maximum words is dropped first, then a keyword containing a word or phrase from Remove keywords containing. With Remove duplicates ticked, a keyword already seen, ignoring capitals, is dropped last and counted as a duplicate; the first copy keeps its place. Sort A to Z then orders the clean list, ignoring capitals.",
        ],
        how: [
          "Paste the keyword list in Keywords, one per line.",
          "Choose the clean-up options. Lower case, Remove symbols and Remove duplicates are ticked by default; tick Sort A to Z to order the result.",
          "Set Minimum words and Maximum words (1 and 10 by default) to drop keywords that are too short or too long.",
          "Optionally type unwanted words in Remove keywords containing, comma separated, such as free, jobs.",
          "Read the tiles Before, After, Duplicates removed and Filtered out, then copy the Clean list or download clean-keywords.txt.",
        ],
        sections: [
          {
            h: "What does the Keyword List Cleaner do to the default list?",
            p: ["The default list has 7 lines with typical problems: Leather Wallet with a trailing space, leather wallet with three spaces between the words, BEST leather wallet!!, wallet, mens wallet (slim), leather wallet again and buy leather wallet online uk. With the default settings the Keyword List Cleaner returns 5 keywords: leather wallet, best leather wallet, wallet, mens wallet slim and buy leather wallet online uk. The tiles read Before 7, After 5, Duplicates removed 2 and Filtered out 0, because the three versions of leather wallet become one. Changing one setting at a time gives these results:"],
            list: [
              "Minimum words set to 2 drops wallet: After 4, Filtered out 1.",
              "Maximum words set to 3 drops buy leather wallet online uk, which has 5 words: After 4, Filtered out 1.",
              "Remove keywords containing set to buy, mens drops two keywords: After 3, Filtered out 2.",
              "Lower case unticked keeps the capitals: the list starts with Leather Wallet, the first of the three duplicates, then BEST leather wallet. Duplicates are still found, because the duplicate check ignores capitals.",
              "Remove symbols unticked keeps best leather wallet!! and mens wallet (slim) as typed.",
            ],
          },
          {
            h: "Which symbols does the Keyword List Cleaner remove?",
            p: [
              "With Remove symbols ticked, the Keyword List Cleaner keeps letters and numbers in any language, including accented letters such as é, plus apostrophes, ampersands, full stops and hyphens inside a word. Everything else, including commas, brackets, quotation marks, plus signs, curly apostrophes and emoji, is replaced by a space. Google Ads Help lists symbols such as @, commas, brackets, exclamation marks and percent signs as invalid in keywords and allows ampersands and accent marks, so a cleaned list passes that check.",
            ],
            list: [
              "mens wallet (slim) becomes mens wallet slim.",
              "wi-fi router, AT&T login and O'Neil boots keep their hyphen, ampersand and straight apostrophe, while O’Neil boots, with a curly apostrophe, becomes o neil boots.",
              "rock & roll becomes rock roll, because an ampersand standing alone is removed, while rock&roll stays as it is.",
              "-cheap becomes cheap, so a minus sign used to mark a negative keyword is lost.",
              "c++ tutorial becomes c tutorial. Untick Remove symbols for lists with names such as C++.",
            ],
          },
          {
            h: "What are the limits of the Keyword List Cleaner?",
            p: ["The Keyword List Cleaner compares text, not meaning. It has these limits:"],
            list: [
              "Duplicates must match apart from capitals, spaces and removed symbols. Word order, plurals and spelling variants are not merged, so leather wallets, wallet leather and wallets leather all stay.",
              "The word count and unwanted-word filters run before the duplicate check, so Duplicates removed counts only keywords that passed both filters.",
              "Remove keywords containing matches whole words and phrases, ignoring capitals: free removes free leather wallet but not freedom wallet, and men does not remove mens wallet.",
              "Each line is one keyword. A spreadsheet row such as leather wallet, 1200 becomes leather wallet 1200 with Remove symbols ticked, so paste only the keyword column.",
              "A word is anything between spaces, so wi-fi counts as one word.",
              "Sort A to Z compares characters by code, so a word starting with an accented letter, such as éclair, sorts after z.",
              "No search volume is added, and nothing checks that a keyword is a real search.",
            ],
          },
        ],
        faq: [
          ["Does the Keyword List Cleaner treat different capitals as duplicates?", "Yes. The duplicate check ignores capitals, so Leather Wallet and leather wallet count as one keyword, and the first copy in the list is kept. With Lower case ticked, the kept copy is also lowercased."],
          ["Which symbols does the Keyword List Cleaner keep?", "Letters and numbers in any language, plus straight apostrophes, ampersands, hyphens and full stops inside words. Other punctuation, brackets, quotation marks, plus signs and emoji are replaced by a space, and the extra spaces are then removed."],
          ["Should I remove single-word keywords?", "Often, yes. A single word such as wallet is vague: the searcher could want to buy, compare or learn. Set Minimum words to 2 to drop single words, or keep them and check what ranks for them by hand."],
          ["Is my keyword list uploaded?", "No. The Keyword List Cleaner runs in your browser, so nothing you paste is sent to a server. The clean list stays on the page until you copy or download it."],
          ["What should I do with the cleaned list?", "Clean a list before grouping or classifying it, because duplicates and case differences distort the counts. Then group it with the Keyword Grouper, label each keyword with the Keyword Intent Classifier, or add broad, phrase and exact match syntax with the Keyword Match Type Tool."],
        ],
      },
    },
    {
      slug: "keyword-grouper", name: "Keyword Grouper", kind: "C",
      lead: "Cluster up to 5,000 keywords into groups by the words they share, with plurals merged, so each group can map to one page. Free, runs in your browser.",
      fields: [{ id: "kw", label: "Keywords", hint: "one per line, up to 5,000", type: "textarea", rows: 8, value: "leather wallet\nmens leather wallet\nslim leather wallet\nleather card holder\nslim card holder\ncard holder with zip\nleather wallet care\nhow to clean leather wallet\nwallet gift box\npersonalised leather wallet\npersonalised card holder\nleather wallet repair" }, { id: "min", label: "Smallest group", type: "number", value: "2", half: true, min: 2 }],
      run: function (v) {
        var K = kwList(v.kw).slice(0, 5000);
        if (K.length < 3) return { note: "Add at least three keywords, one per line." };
        var stem = function (w) { return w.length > 4 && /ies$/.test(w) ? w.slice(0, -3) + "y" : w.length > 3 && /s$/.test(w) && !/ss$/.test(w) ? w.slice(0, -1) : w; };
        var toks = K.map(function (k) { return PA.uniq(PA.words(k.toLowerCase()).filter(function (w) { return !PA.STOP[w] && w.length > 1; }).map(stem)); }), df = {};
        toks.forEach(function (t) { t.forEach(function (w) { df[w] = (df[w] || 0) + 1; }); });
        var min = Math.max(2, parseInt(v.min, 10) || 2), common = Object.keys(df).filter(function (w) { return K.length >= 5 && df[w] >= K.length * 0.6; });
        var groups = {}, left = [];
        K.forEach(function (k, i) {
          var cand = toks[i].filter(function (w) { return common.indexOf(w) < 0 && df[w] >= min; }).sort(function (a, b) { return df[b] - df[a] || (a < b ? -1 : 1); });
          // prefer the most specific shared word: the rarest one that still forms a group
          var pick = cand.length ? cand[cand.length - 1] : null;
          if (pick) (groups[pick] = groups[pick] || []).push(k); else left.push(k);
        });
        var names = Object.keys(groups).sort(function (a, b) { return groups[b].length - groups[a].length || (a < b ? -1 : 1); }), rows = [];
        names.forEach(function (g) { groups[g].forEach(function (k) { rows.push([g, k]); }); });
        left.forEach(function (k) { rows.push(["(ungrouped)", k]); });
        var out = [{ stats: [["Keywords", K.length], ["Groups", names.length], ["Ungrouped", left.length]] }];
        if (common.length) out.push({ note: "Ignored as too common to group by: " + common.join(", ") + "." });
        out.push({ title: "Groups", bars: names.slice(0, 30).map(function (g) { return [g, groups[g].length, groups[g].length + " keywords"]; }) });
        out.push({ title: "Keywords by group", csv: "keyword-groups.csv", table: { head: ["Group", "Keyword"], rows: rows, max: 5000 } });
        out.push({ note: "Grouping is by shared words, with plurals merged. It cannot tell that two differently worded phrases mean the same thing; that needs a comparison of the search results for each. Review the groups before building pages." });
        return out;
      },
      guideUpdated: "December 2026",
      guide: {
        about: [
          "The Keyword Grouper from Passive Array is a free keyword clustering tool that sorts a keyword list into groups by the meaningful words the keywords share, so each group can become one page that targets all of its phrases. Keyword grouping, or clustering, keeps several pages on one site from chasing the same searches. The Keyword Grouper runs in your browser and updates as you type; the list is not sent anywhere.",
          "The Keyword Grouper reads the words of each keyword, drops filler words (stop words such as how, to and with) and one-letter words, and merges plurals with a simple rule. A word of five letters or more ending in ies ends in y instead (accessories becomes accessory), and a word of four letters or more ending in a single s loses the s (wallets becomes wallet, while glass stays glass).",
          "In a list of five keywords or more, words used by at least 60% of the keywords, usually the seed term, are set aside as too common, because they would put everything in one group. Each keyword then joins the group named after its rarest remaining word that is shared by at least Smallest group keywords (2 by default). On a tie, the word later in the alphabet names the group. A keyword with no such word is listed as ungrouped.",
        ],
        how: [
          "Paste the keywords in Keywords, one per line, up to 5,000.",
          "Set Smallest group: how many keywords must contain a word before that word can name a group (2 by default).",
          "Read the tiles Keywords, Groups and Ungrouped, and the note that names any words ignored as too common.",
          "Check the Groups bars for the size of each group; the 30 largest are drawn.",
          "Work through the table Keywords by group and download keyword-groups.csv.",
        ],
        sections: [
          {
            h: "How does the Keyword Grouper group the default list?",
            p: ["The default list holds 12 keywords about leather wallets and card holders. The Keyword Grouper sets aside leather and wallet as too common, since each appears in 8 of the 12 keywords (60% would be 7.2), and returns 3 groups and 6 ungrouped keywords:"],
            list: [
              "holder: leather card holder and card holder with zip. Card and holder both appear in 4 keywords, so the tie goes to holder, the word later in the alphabet.",
              "personalised: personalised leather wallet and personalised card holder.",
              "slim: slim leather wallet and slim card holder. Slim card holder also contains card and holder, but slim is rarer, in 2 keywords against 4, so the more specific group wins.",
              "Ungrouped: leather wallet, mens leather wallet, leather wallet care, how to clean leather wallet, wallet gift box and leather wallet repair. Leather wallet has no word left once leather and wallet are set aside, and the remaining words of the others, such as mens, care, clean, gift or repair, each appear in only one keyword.",
              "With Smallest group set to 3, only holder is left, with 4 keywords, and 8 keywords are ungrouped.",
            ],
          },
          {
            h: "How do you turn keyword groups into pages?",
            p: ["Treat each group as a candidate page and check it before writing:"],
            list: [
              "Pick one main keyword per group, usually the clearest phrase, and use the others as variations in headings and copy.",
              "Merge groups that mean the same thing by hand. In the default list, leather wallet care and how to clean leather wallet share a need without sharing a word.",
              "Split a group that mixes intents. The Keyword Intent Classifier in this toolkit labels each keyword informational, commercial, transactional or navigational.",
              "Map each group to an existing or new page with the Keyword to URL Mapping Builder, so no two pages target the same group.",
              "For close calls, search both phrases: if the same pages rank for both, one page can usually serve them.",
            ],
          },
          {
            h: "What are the limits of the Keyword Grouper?",
            p: ["The Keyword Grouper compares words, not meaning. It has these limits:"],
            list: [
              "Synonyms and related words, such as sofa and couch or care and clean, are never grouped together.",
              "Each keyword joins one group only, so leather card holder appears under holder and not under card.",
              "A group can end up smaller than Smallest group. The setting counts how many keywords contain a word, not how many end up in its group, so a group can hold a single keyword when the others picked rarer words.",
              "The plural rule is simple: irregular plurals such as children, and es plurals such as boxes (which becomes boxe, not box), are not merged.",
              "A word in 60% or more of a list of five or more keywords never names a group.",
              "Duplicates are removed only when two lines match exactly, including capitals, so Leather wallet and leather wallet are both kept and both counted. Run the list through the Keyword List Cleaner first.",
              "At least 3 keywords are needed, and at most 5,000 are read per run: lines after the 5,000th are dropped without a warning. The Groups bars show only the 30 largest groups.",
            ],
          },
        ],
        faq: [
          ["How is the Keyword Grouper different from SERP clustering?", "SERP clustering groups keywords whose search results overlap, which captures meaning but needs result data for every keyword, usually from a paid tool. The Keyword Grouper's word-based grouping is free and instant, and works as a first pass."],
          ["What should I do with ungrouped keywords?", "Ungrouped keywords share no distinctive word with the rest of the list. Assign them to a group by hand, or treat them as standalone topics if they matter."],
          ["How many keywords should one page target?", "One main keyword and the close variations in its group. If a group contains two different intents, split it into two pages."],
          ["Why is my seed keyword missing from the group names?", "Because it appears in 60% or more of the list. The Keyword Grouper sets such words aside as too common and names them in a note above the groups, since grouping by them would put every keyword in one group."],
          ["What does Smallest group change?", "Smallest group sets how many keywords must contain a word before that word can name a group. Raising it makes fewer groups and more ungrouped keywords: the default list goes from 3 groups at 2 to 1 group at 3."],
        ],
      },
    },
    {
      slug: "keyword-intent-classifier", name: "Keyword Intent Classifier", kind: "C",
      lead: "Label each keyword as informational, commercial, transactional or navigational from the words it contains, and see which word decided it. Free, no sign-up.",
      fields: [{ id: "kw", label: "Keywords", hint: "one per line", type: "textarea", rows: 7, value: "how to clean a leather wallet\nbest leather wallets for men\nbuy leather wallet online\nnorthfield leather login\nleather wallet\nleather vs vegan leather wallet\nwallet repair near me\nwhat is full grain leather" }, { id: "brand", label: "Brand names", hint: "optional, comma separated; keywords containing them are navigational", type: "text", value: "northfield" }],
      run: function (v) {
        var K = kwList(v.kw), brands = v.brand.toLowerCase().split(",").map(function (x) { return x.trim(); }).filter(Boolean);
        if (!K.length) return { note: "Add keywords, one per line." };
        var tally = { Informational: 0, Commercial: 0, Transactional: 0, Navigational: 0, Unclear: 0 };
        var rows = K.map(function (k) {
          var low = " " + k.toLowerCase() + " ", hit = null, why = "";
          if (brands.some(function (b) { return low.indexOf(b) > -1; })) { hit = "Navigational"; why = "contains a brand name"; }
          for (var i = 0; !hit && i < INTENT.length; i++) { var m = INTENT[i][1].exec(low); if (m) { hit = INTENT[i][0]; why = "contains \"" + m[0].trim() + "\""; } }
          if (!hit) { hit = "Unclear"; why = "no signal word; check the search results"; }
          tally[hit]++;
          return [k, { badge: hit === "Transactional" || hit === "Commercial" ? "ok" : hit === "Unclear" ? "warn" : "ok", text: hit }, why];
        });
        return [
          { stats: Object.keys(tally).filter(function (t) { return tally[t]; }).map(function (t) { return [t, tally[t]]; }) },
          { title: "Mix", bars: Object.keys(tally).filter(function (t) { return tally[t]; }).map(function (t) { return [t, tally[t], PA.pct ? Math.round(tally[t] / K.length * 100) + "%" : String(tally[t])]; }) },
          { title: "Keywords", csv: "keyword-intent.csv", table: { head: ["Keyword", "Intent", "Why"], rows: rows, max: 2000 } },
          { note: "Classification is by signal words, in this order: brand, transactional, commercial, navigational, informational. Short head terms often carry mixed intent that only the search results reveal, so they are marked unclear." },
        ];
      },
      guideUpdated: "December 2026 against Google's Search Quality Rater Guidelines (version of 10 December 2026) and Andrei Broder's 2002 paper A taxonomy of web search",
      guide: {
        about: [
          "The Keyword Intent Classifier from Passive Array is a free SEO tool that labels each keyword in a list with a search intent, informational, commercial, transactional or navigational, and shows the word that decided the label. Search intent is the reason behind a query, and it tells you what kind of page a keyword needs: a guide, a comparison, a product page, or a home or login page. The Keyword Intent Classifier runs in your browser and updates as you type.",
          "The labels come from search research and SEO practice. Andrei Broder's 2002 paper A taxonomy of web search, published in SIGIR Forum, sorted web queries into navigational, informational and transactional. Many SEO tools add a fourth label, commercial, for searches that compare options before buying. Google's Search Quality Rater Guidelines (version of 10 December 2026) use four other names: Know (learn about a topic), Do (complete an action, make a purchase or find entertainment), Website (find a specific site or page) and Visit-in-person (find a local business or place to visit).",
          "The Keyword Intent Classifier checks each keyword in a fixed order and stops at the first match: a brand name you entered (navigational), then transactional words such as buy, price, cost, near me or download, then commercial words such as best, review, vs or alternative, then navigational words such as login, official, app or a .com ending, then informational words such as how, what, guide or is. A keyword with none of these is marked Unclear.",
        ],
        how: [
          "Paste the keywords in Keywords, one per line.",
          "Type your brand names in Brand names, comma separated, so that keywords containing them are labelled navigational.",
          "Read the tiles, one for each label found, and the Mix bars with each label's share of the list.",
          "Check the Why column in the Keywords table: it names the word that decided each label.",
          "Review every Unclear row by searching it, then download keyword-intent.csv.",
        ],
        sections: [
          {
            h: "How does the Keyword Intent Classifier label the default list?",
            p: ["The default list holds 8 keywords about leather wallets, with northfield as the brand. The result is 2 informational, 2 commercial, 2 transactional, 1 navigational and 1 unclear keyword. The Mix bars read 25%, 25%, 25%, 13% and 13%, because each share is rounded to a whole percent:"],
            list: [
              "Informational: how to clean a leather wallet (contains how) and what is full grain leather (contains what).",
              "Commercial: best leather wallets for men (contains best) and leather vs vegan leather wallet (contains vs).",
              "Transactional: buy leather wallet online (contains buy) and wallet repair near me (contains near me).",
              "Navigational: northfield leather login, because it contains the brand name. The brand check runs first, before login is looked at.",
              "Unclear: leather wallet, which has no signal word.",
            ],
          },
          {
            h: "How do Google's intent types compare with the classifier's labels?",
            p: ["Google's rater guidelines and the Keyword Intent Classifier overlap, but not one to one:"],
            list: [
              "Know intent matches Informational. Google also names Know Simple, a query for a quick, specific fact such as a height, which the classifier does not separate.",
              "Do intent covers Transactional and more. Google's examples include paying a parking ticket, watching a music video and taking an online personality test.",
              "Website intent matches Navigational, including searches that type a web address, such as walmart.com.",
              "Visit-in-person intent has no label of its own. The classifier marks near me as Transactional, while Google lists queries such as car repair shop and library near me as Visit-in-person.",
              "Commercial has no Google equivalent. Google lists searches for personal reviews and opinions as Know queries, and says Do and Know intents can overlap.",
            ],
          },
          {
            h: "What are the limits of the Keyword Intent Classifier?",
            p: ["The Keyword Intent Classifier reads words, not search results. It has these limits:"],
            list: [
              "The first match wins. how much does a leather wallet cost is labelled Transactional (cost), and best way to clean leather is labelled Commercial (best), although both are questions.",
              "Bare head terms such as leather wallet or leather wallets have no signal word and are marked Unclear. Search them and look at what ranks: shop pages point to transactional intent, guides to informational.",
              "Brand names match anywhere inside a keyword, so a short brand such as app also matches apple and happy. Enter full brand names.",
              "The navigational word list includes app, account and support, so leather wallet app is labelled Navigational even when no brand is meant.",
              "The signal words are English only.",
              "Each keyword gets one label, although many searches are mixed.",
            ],
          },
        ],
        faq: [
          ["How accurate is rule-based intent classification?", "Accurate for keywords with a clear signal word, such as how, best or buy, and unable to judge bare terms such as leather wallet. For those, look at what currently ranks: shop pages mean transactional, guides mean informational."],
          ["What page type suits each intent?", "Informational: guides and how-tos. Commercial: comparisons, reviews and best-of lists. Transactional: product, service and pricing pages. Navigational: your home and login pages."],
          ["Can a keyword have more than one intent?", "Yes. Many searches are mixed, and Google's rater guidelines say Do and Know intents can overlap. The Keyword Intent Classifier shows the first signal it finds, in the order brand, transactional, commercial, navigational, informational."],
          ["Why is near me labelled transactional?", "Because near me is in the classifier's transactional word list, which is checked before the others. Google's rater guidelines give searches for a place to visit, such as library near me, their own Visit-in-person intent, so treat these keywords as local and serve them with a location page."],
          ["What is commercial intent?", "Commercial intent describes searches that compare options before a purchase, such as best leather wallets for men or leather vs vegan leather wallet. The Keyword Intent Classifier detects it from words such as best, top, review, vs, compare, alternative and worth it. Google's rater guidelines have no separate commercial type."],
        ],
      },
    },
    {
      slug: "ngram-analyzer", name: "N-Gram Analyzer", kind: "C",
      lead: "Find the most common one, two and three word phrases in a keyword list or search terms report.",
      fields: [{ id: "kw", label: "Keywords or search terms", hint: "one per line", type: "textarea", rows: 8, value: "leather wallet for men\nslim leather wallet\nleather wallet with coin pocket\nmens slim wallet\nleather card holder\nslim card holder for men\nwallet with coin pocket\nbest slim wallet" }, { id: "stop", label: "Ignore filler words in single-word counts", type: "checkbox", value: true, half: true }, { id: "min", label: "Minimum count", type: "number", value: "2", half: true, min: 1 }],
      run: function (v) {
        var K = PA.lines(v.kw);
        if (!K.length) return { note: "Paste keywords or search terms, one per line." };
        var min = Math.max(1, parseInt(v.min, 10) || 1), out = [{ stats: [["Lines", fmt(K.length)], ["Words", fmt(K.reduce(function (a, k) { return a + PA.words(k).length; }, 0))]] }];
        [1, 2, 3].forEach(function (n) {
          var all = [];
          K.forEach(function (k) { var w = PA.words(k.toLowerCase()); PA.uniq(PA.ngrams(w, n)).forEach(function (g) { if (n === 1 && v.stop && PA.STOP[g]) return; all.push(g); }); });
          var rows = PA.count(all).filter(function (c) { return c[1] >= min; }).slice(0, 100).map(function (c) { return [c[0], c[1], Math.round(c[1] / K.length * 100) + "%"]; });
          out.push({ title: ["Single words", "Two word phrases", "Three word phrases"][n - 1], csv: n + "-grams.csv", empty: "Nothing appears " + min + " or more times.", table: { head: ["Phrase", "Lines containing it", "Share of lines"], rows: rows, max: 100 } });
        });
        out.push({ note: "Each phrase is counted once per line. In a paid search terms report, frequent phrases you do not want are candidates for negative keywords." });
        return out;
      },
      guideUpdated: "December 2026 against Google Ads Help on the search terms report and on negative keywords",
      guide: {
        about: [
          "The N-Gram Analyzer from Passive Array is a free keyword tool that counts the one, two and three word phrases in a keyword list or a search terms report and shows how many lines contain each one. An n-gram is a run of n words in a row: in slim leather wallet, the 1-grams are slim, leather and wallet, the 2-grams are slim leather and leather wallet, and the 3-gram is the whole phrase. Counting n-grams is the quickest way to see the themes in hundreds or thousands of searches. The N-Gram Analyzer runs in your browser and updates as you type, so the list is not sent anywhere.",
          "The N-Gram Analyzer lowercases each line and splits it into words. A word is a run of letters or digits, and a hyphen or apostrophe inside a word keeps it whole, so leather-wallet and men's each count as one word. Each phrase is counted once per line, even when it repeats within the line, so the count shows how many separate searches include the phrase.",
          "Paid search managers use n-grams to find wasted spend in search terms reports. SEOs use them to find the modifiers and subtopics in a keyword list, such as sizes, materials and audiences, that deserve their own section or page.",
        ],
        how: [
          "Paste keywords or search terms in the box, one per line. Paste only the search term column, because numbers such as clicks or cost would be counted as words.",
          "Leave Ignore filler words in single-word counts ticked to drop words such as for, with and the from the Single words table.",
          "Set the Minimum count, 2 by default, to hide phrases found in fewer lines.",
          "Read the Lines and Words tiles, then the Single words, Two word phrases and Three word phrases tables.",
          "Download 1-grams.csv, 2-grams.csv or 3-grams.csv to sort or share a table.",
        ],
        sections: [
          {
            h: "What do the N-Gram Analyzer's results mean?",
            p: [
              "Each N-Gram Analyzer table has three columns: Phrase, Lines containing it, and Share of lines, which is the count divided by the number of lines and rounded to a whole percent. The tables are sorted by count, highest first, with ties in alphabetical order, and each shows up to 100 phrases. A table with no phrase at or above the Minimum count says, for example, Nothing appears 2 or more times.",
              "The Lines tile counts the non-blank lines, including repeated lines, and the Words tile counts every word in them. The filler word filter applies only to the Single words table. Two and three word phrases keep their filler words, so phrases such as for men and wallet with appear in those tables.",
            ],
          },
          {
            h: "Example: what does the N-Gram Analyzer find in the default list?",
            p: [
              "The default list has 8 searches about wallets and card holders, with 30 words in all. In the Single words table, wallet appears in 6 lines (75%), leather and slim in 4 lines each (50%), and card, coin, holder, men and pocket in 2 lines each (25%).",
              "The top two word phrase is leather wallet, in 3 lines (38%), followed by card holder, coin pocket, for men, slim wallet, wallet with and with coin in 2 lines each. The only three word phrases found in 2 or more lines are wallet with coin and with coin pocket. Read as a theme map, the default list has three themes, leather wallets, slim wallets and coin pockets, with men as the main audience modifier.",
            ],
          },
          {
            h: "How do you use n-grams to find negative keywords?",
            p: [
              "In a Google Ads or Microsoft Advertising search terms report, a word that keeps appearing in searches that never convert is a candidate negative keyword. Paste the search terms into the N-Gram Analyzer, look for unwanted words such as free, jobs or diy in the Single words table, and check the matching searches in the report before adding any word as a negative keyword.",
              "Google Ads shows the search terms report under Campaigns, Insights and reports, Search terms. Google Ads Help (December 2026) says search terms without enough query activity are omitted from the report for privacy, so low-volume searches are missing from the export. Negative keywords do not match close variants, so add singular and plural forms separately, as the Negative Keyword List Builder in this toolkit does.",
            ],
          },
          {
            h: "What are the limits of the N-Gram Analyzer?",
            p: ["The N-Gram Analyzer counts words in lines of text. It has these limits:"],
            list: [
              "Counts only. Clicks, impressions, cost and conversions are not read, so a phrase in many cheap searches ranks above a phrase in one expensive search.",
              "No stemming or synonyms. Men and mens, and wallet and wallets, are counted as different words.",
              "The filler word list is English only.",
              "Repeated lines are all counted. Remove duplicates first, for example with the Keyword List Cleaner in this toolkit, if each search should count once.",
              "Phrases stop at three words, and each table and its CSV file hold the top 100 phrases.",
            ],
          },
        ],
        faq: [
          ["What is an n-gram analysis used for?", "An n-gram analysis finds the recurring words and phrases in a list of searches. Typical uses are spotting negative keyword candidates in paid search terms, finding common modifiers such as sizes, materials and audiences, and sorting a large keyword list into themes."],
          ["Why count lines instead of occurrences?", "Because a phrase repeated within one keyword would otherwise be counted twice. Counting lines shows how many separate searches include the phrase, which is what matters when judging a theme or a negative keyword."],
          ["Can I include clicks or cost?", "Not in this version. The N-Gram Analyzer counts phrases only. For a weighted view, find the phrases here, then filter your search terms export by each phrase in a spreadsheet and add up its clicks, cost and conversions."],
          ["What is the difference between a 2-gram and a 3-gram?", "A 2-gram, or bigram, is a run of two words in a row, such as leather wallet. A 3-gram, or trigram, is a run of three words, such as slim leather wallet. Longer n-grams appear in fewer lines but are more specific."],
          ["What minimum count should I use?", "Start with 2, the default, and raise the Minimum count for long lists so each table shows only the phrases that recur. A minimum of 1 lists every phrase, which is useful only for short lists."],
        ],
      },
    },
    {
      slug: "local-keyword-generator", name: "Local Keyword Generator", kind: "C",
      lead: "Combine your services with towns and local modifiers to build a list of local search keywords.",
      fields: [{ id: "services", label: "Services", hint: "one per line", type: "textarea", rows: 3, value: "plumber\nboiler repair", half: true }, { id: "places", label: "Towns or areas", hint: "one per line", type: "textarea", rows: 3, value: "Leeds\nBradford", half: true }, { id: "mods", label: "Modifiers", hint: "one per line, placed before the service", type: "textarea", rows: 3, value: "emergency\n24 hour\nbest", half: true }, { id: "nearme", label: "Add near me versions", type: "checkbox", value: true, half: true }],
      run: function (v) {
        var S = kwList(v.services), C = kwList(v.places), M = kwList(v.mods);
        if (!S.length || !C.length) return { note: "Add at least one service and one town." };
        if (S.length * C.length * (M.length + 1) * 4 > 8000) return { verdict: ["bad", "Too many", "Shorten the lists; this would produce more than 8,000 keywords."] };
        var rows = [];
        S.forEach(function (s) {
          C.forEach(function (c) {
            rows.push([s + " " + c, s, c, "service + town"]); rows.push([s + " in " + c, s, c, "service in town"]); rows.push([c + " " + s, s, c, "town + service"]);
            M.forEach(function (m) { rows.push([m + " " + s + " " + c, s, c, "modifier"]); rows.push([m + " " + s + " in " + c, s, c, "modifier"]); });
          });
          if (v.nearme) { rows.push([s + " near me", s, "", "near me"]); M.forEach(function (m) { rows.push([m + " " + s + " near me", s, "", "near me"]); }); }
        });
        rows = rows.map(function (r) { r[0] = r[0].toLowerCase(); return r; });
        return [{ stats: [["Keywords", fmt(rows.length)], ["Services", S.length], ["Towns", C.length]] }, { title: "Local keywords", csv: "local-keywords.csv", table: { head: ["Keyword", "Service", "Town", "Pattern"], rows: rows, max: 8000 } }, { title: "Plain list", code: rows.map(function (r) { return r[0]; }).join("\n"), download: "local-keywords.txt" }, { note: "You cannot optimise a page for \"near me\" by writing those words. Google matches near me searches to businesses close to the searcher, using your Business Profile location." }];
      },
      guideUpdated: "December 2026 against Google Business Profile Help on how Google determines local ranking and Google Search Central's spam policies on doorway abuse",
      guide: {
        about: [
          "The Local Keyword Generator from Passive Array is a free local SEO tool that combines your services with towns and local modifiers into the common local search patterns, such as plumber leeds, plumber in leeds and leeds plumber. The output is a table and a plain list for rank tracking, ad groups and page planning. The Local Keyword Generator runs in your browser and updates as you type, so the lists are not sent anywhere.",
          "For each service and town pair, the Local Keyword Generator writes three base keywords: service + town (plumber leeds), service in town (plumber in leeds) and town + service (leeds plumber). Each modifier, such as emergency, 24 hour or best, is placed before the service in two more keywords per pair, such as emergency plumber leeds and emergency plumber in leeds.",
          "With Add near me versions ticked, each service also gets a near me keyword, such as plumber near me, plus one near me keyword per modifier, such as emergency plumber near me, with no town. Every keyword is lowercased, blank lines and extra spaces are removed, and a line repeated exactly within a list counts once.",
        ],
        how: [
          "Type your services in the Services box, one per line, such as plumber and boiler repair.",
          "Type the towns or areas you serve in the Towns or areas box, one per line.",
          "Optionally type modifiers in the Modifiers box, one per line, such as emergency, 24 hour or best. Modifiers are placed before the service.",
          "Tick or untick Add near me versions.",
          "Read the Keywords, Services and Towns tiles, then download local-keywords.csv for the table or local-keywords.txt for the plain list.",
        ],
        sections: [
          {
            h: "What does the Local Keyword Generator make from the default lists?",
            p: [
              "The default lists are 2 services (plumber and boiler repair), 2 towns (Leeds and Bradford) and 3 modifiers (emergency, 24 hour and best), with near me versions on. The Local Keyword Generator returns 44 keywords: 9 for each of the 4 service and town pairs, which makes 36, plus 4 near me keywords for each of the 2 services, which makes 8.",
              "The first rows are plumber leeds, plumber in leeds, leeds plumber, emergency plumber leeds and emergency plumber in leeds. The near me rows for plumber are plumber near me, emergency plumber near me, 24 hour plumber near me and best plumber near me. The Local keywords table labels each row with its Service, its Town and its Pattern: service + town, service in town, town + service, modifier or near me.",
            ],
          },
          {
            h: "How many keywords can the Local Keyword Generator make?",
            p: [
              "The Local Keyword Generator makes services times towns times (3 plus 2 per modifier) keywords, plus services times (1 plus the number of modifiers) near me keywords when that option is ticked. One service and one town with no modifiers and no near me versions give 3 keywords.",
              "Before building the list, the Local Keyword Generator multiplies the number of services, the number of towns, the number of modifiers plus one, and 4. When the result is above 8,000 it shows Too many and makes nothing. That check is stricter than the real count: 10 services, 60 towns and 3 modifiers would make 5,440 keywords, but the check gives 9,600, so the lists must be split across two runs.",
            ],
          },
          {
            h: "Should you build a page for every local keyword?",
            p: [
              "No. Most lines in the Local Keyword Generator's output are word-order variants of the same search, and one page should target all of them: plumber leeds, plumber in leeds and leeds plumber belong on one Leeds plumbing page. Google's spam policies define doorway abuse as sites or pages created to rank for specific, similar search queries, and give pages targeted at specific regions or cities that funnel users to one page as an example.",
              "Build a separate town page only when the page can carry details specific to that town, such as the area served, local projects, prices or reviews. Use the full keyword list to track rankings and to build ad groups.",
            ],
          },
          {
            h: "How do near me searches work?",
            p: [
              "Google ranks local results mainly on relevance, distance and prominence, according to Google Business Profile Help (December 2026). Distance is how far each business is from the person searching, and when the searcher does not share a location, Google uses what it knows about where they are. Writing near me on a page does not move a business closer, so near me searches are won through an accurate Google Business Profile, with the right categories, address or service area, and reviews.",
              "The same Google help page says there is no way to request or pay for a better local ranking. The near me keywords from the Local Keyword Generator are still useful for tracking rankings from different locations and as Google Ads keywords.",
            ],
          },
          {
            h: "What are the limits of the Local Keyword Generator?",
            p: ["The Local Keyword Generator is a pattern builder. It has these limits:"],
            list: [
              "No search volume, and no check that a keyword is a real search. Check volumes in Google Ads Keyword Planner or a similar tool before bidding.",
              "The patterns are fixed. Plurals such as plumbers leeds, postcodes, counties and state names are not added; type them into the lists as extra services or towns.",
              "Modifiers always go before the service, so phrases such as plumber leeds open now are not made.",
              "Duplicates are removed only within each list and only when they match exactly, including case. Plumber and plumber in the Services box both stay, so every keyword for that service appears twice.",
              "Near me keywords have no town and are made once per service, not once per town.",
            ],
          },
        ],
        faq: [
          ["What is a local keyword?", "A local keyword is a search that names a place or has local intent, such as plumber leeds, boiler repair in bradford or emergency plumber near me. Local keywords show which service people need and where, and Google can answer them with local results from Google Business Profiles as well as with web pages."],
          ["How do I rank for near me searches?", "Near me rankings come from Google's local ranking factors: relevance, distance and prominence. Keep the Google Business Profile accurate, with the right categories and an address or service area, and earn reviews. The words near me on a page have little effect, because Google measures the distance from the searcher."],
          ["Do I need a separate page for each town?", "Only for towns where you can make the page specific and useful, with details such as local projects, the service area, prices or reviews. One strong page per service plus pages for the main towns usually beats dozens of near-identical copies, which Google's spam policies treat as doorway abuse."],
          ["Should the town go before or after the service?", "Target both orders on one page. Plumber leeds and leeds plumber describe the same need, so one page should cover both, and the Local Keyword Generator lists both so you can track each one."],
          ["Can I use the list for Google Ads?", "Yes. Paste the plain list into the Keyword Match Type Tool in this toolkit to add phrase or exact match syntax, and check search volumes in the ad platform's keyword planner before bidding."],
        ],
      },
    },
    {
      slug: "negative-keyword-list-builder", name: "Negative Keyword List Builder", kind: "C",
      lead: "Build a starter negative keyword list for Google Ads or Microsoft Advertising by ticking the kinds of searches you do not want to pay for.",
      fields: Object.keys(NEG).map(function (g, i) { return { id: "g" + i, label: g, type: "checkbox", value: i < 4, half: true }; }).concat([{ id: "extra", label: "Your own negatives", hint: "optional, one per line", type: "textarea", rows: 2, value: "" }, { id: "match", label: "Match type", type: "select", half: true, value: "phrase", options: [["broad", "Broad"], ["phrase", "Phrase"], ["exact", "Exact"]] }]),
      run: function (v) {
        var list = [], rows = [];
        Object.keys(NEG).forEach(function (g, i) { if (v["g" + i]) NEG[g].split(/,\s*/).forEach(function (k) { list.push(k); rows.push([k, g]); }); });
        kwList(v.extra).forEach(function (k) { list.push(k.toLowerCase()); rows.push([k.toLowerCase(), "Yours"]); });
        list = PA.uniq(list);
        if (!list.length) return { note: "Tick at least one category." };
        var wrap = function (k) { return v.match === "phrase" ? '"' + k + '"' : v.match === "exact" ? "[" + k + "]" : k; };
        return [{ stats: [["Negative keywords", list.length], ["Categories", PA.uniq(rows.map(function (r) { return r[1]; })).length]] }, { title: "Paste into a negative keyword list", code: list.map(wrap).join("\n"), download: "negative-keywords.txt" }, { title: "By category", csv: "negative-keywords.csv", table: { head: ["Negative keyword", "Category"], rows: rows, max: 400 } }, { note: "Read every line before uploading. A term that wastes money for one business is a customer for another: a training company wants \"course\", and a reseller wants \"used\". Negative keywords do not match close variants, so singular and plural are listed separately." }];
      },
      guideUpdated: "December 2026 against Google Ads Help and Microsoft Advertising Help on negative keywords and negative keyword lists",
      guide: {
        about: [
          "The Negative Keyword List Builder from Passive Array is a free PPC tool that assembles a starter negative keyword list from 8 categories of searches that rarely lead to a sale, such as job seekers and people looking for free versions. A negative keyword stops an ad from showing on searches that contain it, so a sensible list on the first day of a campaign saves budget that would otherwise go on obviously unwanted clicks. The Negative Keyword List Builder runs in your browser and updates as you type, so nothing is sent anywhere.",
          "The 8 categories hold 99 negative keywords: Jobs and careers (15), Free and cheap (11), Do it yourself (10), Education and research (19), Second hand (9), Media and images (15), Complaints and legal (10) and Competitor research (10). The first four are ticked by default, and many terms are listed in both singular and plural form, such as job and jobs.",
          "The Negative Keyword List Builder writes every term in the chosen match type: in quotation marks for phrase match, the default, as in \"job\", in square brackets for exact match, as in [job], or with no symbols for broad match. Terms typed in Your own negatives are lowercased and added under the category Yours, and a term listed twice appears once in the paste-ready list. No minus signs are added, because Google Ads and Microsoft Advertising negative keyword boxes do not use them.",
        ],
        how: [
          "Tick the categories of searches you do not want to pay for. Jobs and careers, Free and cheap, Do it yourself and Education and research are ticked by default.",
          "Optionally type your own negatives in the Your own negatives box, one per line.",
          "Choose the Match type: Phrase, Broad or Exact.",
          "Read the Negative keywords and Categories tiles, then read every line of the By category table and remove any term your customers use.",
          "Copy the Paste into a negative keyword list block or download negative-keywords.txt, and paste it into a negative keyword list in Google Ads or Microsoft Advertising.",
        ],
        sections: [
          {
            h: "What does the Negative Keyword List Builder make with the default settings?",
            p: [
              "With the four default categories ticked and Phrase match chosen, the Negative Keyword List Builder returns 55 negative keywords from 4 categories, starting with \"job\", \"jobs\", \"career\" and \"careers\". The By category table lists each term with its category, and negative-keywords.csv downloads the same table. Ticking all 8 categories gives 99 negative keywords.",
            ],
          },
          {
            h: "Which match type should negative keywords use?",
            p: [
              "Phrase match is the usual choice for a starter list and the default in the Negative Keyword List Builder. For a one-word negative such as job, negative phrase match and negative broad match block the same searches, every search containing job; the two differ only for terms of two or more words, such as how to. Exact match blocks only a search made of the negative keyword alone, so an exact match list of single words such as [job] blocks very little.",
              "Microsoft Advertising has only two negative match types, negative phrase match and negative exact match, so choose Phrase or Exact for a Microsoft Advertising list. Google Ads Help (December 2026) describes its three negative match types this way:",
            ],
            list: [
              "Negative broad match, written with no symbols: the ad does not show when the search contains all the negative keyword's terms, in any order.",
              "Negative phrase match, written in quotation marks: the ad does not show when the search contains the terms in the same order, even with other words around them.",
              "Negative exact match, written in square brackets: the ad does not show when the search is exactly those terms, in the same order, with no extra words.",
            ],
          },
          {
            h: "Do negative keywords match plurals and close variants?",
            p: [
              "No. Google Ads Help (December 2026) says negative keywords won't match to close variants or other expansions, so synonyms and singular or plural forms must be added separately, although Google says negative keywords account for casing and misspellings automatically. Microsoft Advertising Help says only the precise negative keyword is filtered, so plurals, synonyms and common misspellings each need their own entry. The Negative Keyword List Builder lists terms such as vacancy and vacancies separately for that reason.",
            ],
          },
          {
            h: "Where do you add the list in Google Ads and Microsoft Advertising?",
            p: [
              "In Google Ads, open a campaign's negative keyword box with Edit exclusions, enter one negative keyword per line, and tick Save to new or existing list to save the terms as a negative keyword list that other campaigns can use. Google Ads Help (December 2026) allows up to 20 negative keyword lists per account, each with up to 5,000 negative keywords, and one list can be applied to up to 1,000 campaigns at a time.",
              "In Microsoft Advertising, select Tools, then Negative keyword lists, then Create negative keyword list, and enter one negative keyword per line, up to 5,000 per list. Microsoft Advertising Help (December 2026) allows up to 100 characters per negative keyword. Google Ads and Microsoft Advertising also each offer one account-level negative keyword list of up to 1,000 terms that applies across eligible campaigns.",
            ],
          },
          {
            h: "What are the limits of the Negative Keyword List Builder?",
            p: ["The Negative Keyword List Builder makes a generic starter list. It has these limits:"],
            list: [
              "A term that wastes money for one business is a customer for another: a training company wants course, a refurbished phone shop wants refurbished, and a software reseller may want review. Read every line before uploading.",
              "Free is a risky negative keyword, because it also blocks buyer searches such as free delivery or free quote.",
              "The terms are English only and mix UK and US words, such as cv and resume, and gumtree and craigslist.",
              "The real negatives for an account come from its search terms report, which lists the searches that triggered the ads. Google Ads omits search terms without enough query activity from the report. Review the report regularly, and use the N-Gram Analyzer in this toolkit to find recurring unwanted words in it.",
              "Google Ads Display and Video campaigns add all negative keywords as broad match and consider at most 1,000 of them.",
            ],
          },
        ],
        faq: [
          ["What is a negative keyword list?", "A negative keyword list is a saved set of negative keywords that can be applied to several campaigns at once, so one edit updates every campaign that uses the list. Google Ads and Microsoft Advertising both offer shared negative keyword lists of up to 5,000 terms each, as of December 2026."],
          ["Should negative keywords have a minus sign?", "No, not in Google Ads or Microsoft Advertising negative keyword boxes. Microsoft Advertising Help says not to use a hyphen to mark a keyword as negative, and Google Ads Help says a word with a minus in front of it is ignored for negative keyword matching. Use quotation marks for phrase match and square brackets for exact match."],
          ["Can negative keywords hurt a campaign?", "Yes, when they are too broad. A negative keyword such as free also blocks free delivery and free quote, and Google Ads Help warns that negatives overlapping your own keywords can stop your ads from showing. Check each term against the searches you want."],
          ["Why does the list include both job and jobs?", "Because negative keywords do not match close variants. Google Ads and Microsoft Advertising both need singular and plural forms added separately, so the Negative Keyword List Builder lists both, as with job and jobs, and image and images."],
          ["How often should I add negative keywords?", "Check the search terms report every week or two in the first weeks of a campaign, then monthly once the obvious waste is blocked, and add recurring unwanted searches as negative keywords. A starter list only covers the predictable categories."],
        ],
      },
    },
    {
      slug: "typo-keyword-generator", name: "Typo Keyword Generator", kind: "C",
      lead: "Generate the common misspellings of a keyword or brand name: missed, doubled and swapped letters, nearby keyboard keys and missing or extra spaces. Free, no sign-up.",
      fields: [{ id: "kw", label: "Keyword or brand", type: "text", value: "northfield" }, { id: "skip", label: "Missed letters", type: "checkbox", value: true, half: true }, { id: "dbl", label: "Doubled letters", type: "checkbox", value: true, half: true }, { id: "swap", label: "Swapped letters", type: "checkbox", value: true, half: true }, { id: "near", label: "Nearby keys", type: "checkbox", value: true, half: true }, { id: "space", label: "Missing and extra spaces", type: "checkbox", value: true, half: true }],
      run: function (v) {
        var k = v.kw.toLowerCase().replace(/\s+/g, " ").trim();
        if (k.length < 3) return { note: "Type a keyword of at least three letters." };
        if (k.length > 60) return { verdict: ["bad", "Too long", "Use a keyword of 60 characters or fewer."] };
        var rows = [], seen = {}, add = function (t, kind) { t = t.replace(/\s+/g, " ").trim(); if (t && t !== k && !seen[t]) { seen[t] = 1; rows.push([t, kind]); } };
        for (var i = 0; i < k.length; i++) {
          var ch = k.charAt(i);
          if (ch === " ") continue;
          if (v.skip && i > 0) add(k.slice(0, i) + k.slice(i + 1), "Missed letter");
          if (v.dbl) add(k.slice(0, i) + ch + k.slice(i), "Doubled letter");
          if (v.swap && i < k.length - 1 && k.charAt(i + 1) !== " " && k.charAt(i + 1) !== ch) add(k.slice(0, i) + k.charAt(i + 1) + ch + k.slice(i + 2), "Swapped letters");
          if (v.near && i > 0 && KEYS[ch]) KEYS[ch].split("").forEach(function (n) { add(k.slice(0, i) + n + k.slice(i + 1), "Nearby key"); });
        }
        if (v.space) { if (k.indexOf(" ") > -1) add(k.replace(/ /g, ""), "Missing space"); else for (var j = 3; j < k.length - 2; j++) if (j === Math.round(k.length / 2)) add(k.slice(0, j) + " " + k.slice(j), "Extra space"); }
        return [{ stats: [["Misspellings", rows.length]].concat(PA.count(rows.map(function (r) { return r[1]; })).map(function (c) { return [c[0], c[1]]; })) }, { title: "Misspellings of \"" + k + "\"", csv: "typos.csv", table: { head: ["Misspelling", "Type"], rows: rows, max: 1000 } }, { title: "Plain list", code: rows.map(function (r) { return r[0]; }).join("\n"), download: "typos.txt" }, { note: "Nearby keys are based on a QWERTY keyboard, and the first letter is left alone because people rarely mistype it. Search engines correct most misspellings, so do not write misspelt words into your pages." }];
      },
      guideUpdated: "December 2026 against Google Ads Help on close variants and the Google Ads policies on trademarks and unacceptable business practices",
      guide: {
        about: [
          "The Typo Keyword Generator from Passive Array is a free tool, with no sign-up, that lists the likely misspellings of a keyword or brand name. People mistype in predictable ways: they miss a letter, hit one twice, swap two neighbouring letters, strike the key beside the one they meant, or join or split words. The Typo Keyword Generator applies each of those mistakes to every letter of your keyword and lists every unique result.",
          "The Typo Keyword Generator lowercases the keyword, removes extra spaces and then builds five kinds of misspelling, each with its own checkbox. Missed letters drops one letter at a time. Doubled letters types one letter twice. Swapped letters swaps two neighbouring letters that differ. Nearby keys replaces a letter with each key next to it on a QWERTY keyboard. Missing and extra spaces joins a two-word keyword into one word, or splits a one-word keyword once near its middle. Missed letters and Nearby keys leave the first letter alone; Doubled letters and Swapped letters can change it.",
          "The list updates as you type. The tiles show the total number of misspellings and the count of each kind, and the table lists every misspelling with its type, up to 1,000 rows. The Typo Keyword Generator runs in your browser, sends nothing anywhere and makes no search volume lookups, so the list shows possible typos, not how often anyone types them.",
        ],
        how: [
          "Type a Keyword or brand of 3 to 60 characters, such as northfield.",
          "Untick any kinds of misspelling you do not want: Missed letters, Doubled letters, Swapped letters, Nearby keys, or Missing and extra spaces.",
          "Read the tiles: Misspellings (the total) and a count for each kind.",
          "Scan the Misspellings table, where each row shows a Misspelling and its Type.",
          "Download the CSV to keep both columns, or download the Plain list as a text file with one misspelling per line.",
        ],
        sections: [
          {
            h: "How many misspellings does the Typo Keyword Generator create?",
            p: ["The Typo Keyword Generator creates about four to six misspellings per letter with every box ticked, most of them from nearby keys. Counts from the tool's own code for three examples:"],
            list: [
              "northfield (10 letters): 58 misspellings. 29 nearby keys such as nirthfield, 10 doubled letters such as nnorthfield, 9 missed letters such as nothfield, 9 swapped letters such as onrthfield, and 1 extra space, north field.",
              "google (6 letters): 29 misspellings, including 15 nearby keys and 1 extra space.",
              "passive array (two words): 63 misspellings, including 35 nearby keys and 1 missing space, passivearray. A two-word keyword gets a missing space but no extra space.",
              "Repeated letters produce fewer unique results, because dropping either s in passive gives the same word, and each misspelling is listed once under the first kind that produced it.",
            ],
          },
          {
            h: "What are typo keywords used for?",
            p: ["Typo keywords from the Typo Keyword Generator are most useful for protecting and measuring a brand, not for writing pages. The main uses:"],
            list: [
              "Typosquatting checks: look up whether misspelt versions of your domain, such as nothfield.com, are registered by someone else, and consider registering the most likely ones yourself.",
              "Brand monitoring: add the common misspellings of your brand to social listening and mention alerts, so you see posts that spell the name wrongly.",
              "Site search: add misspellings as synonyms in your own site's search box, so a shopper who types nortfield still finds your products.",
              "Reports: recognise misspelt searches in Google Search Console and in your site search logs, and count them with the correct spelling.",
            ],
          },
          {
            h: "Should you put misspellings in page copy?",
            p: [
              "No. Google and Bing usually show results for the corrected spelling of a misspelt search, often with a Showing results for or Did you mean line, so a page does not need the typo to be found. Misspelt words in headings and text make a page look careless to readers.",
              "Use the correct spelling on the page, and use the misspellings from the Typo Keyword Generator only behind the scenes: site search synonyms, monitoring lists and domain checks.",
            ],
          },
          {
            h: "Are typo keywords useful in Google Ads?",
            p: [
              "Rarely, because Google Ads already matches many misspellings to correctly spelt keywords. Google Ads Help says that by default all keyword match types are eligible to match close variants, and that for exact match and phrase match the close variants of a keyword \"may include misspellings\".",
              "Check the search terms report in Google Ads before adding typo keywords: if misspelt searches already reach your ads through close variants, extra typo keywords add work without reach. Add a typo as its own keyword only when the report shows that a common misspelling is not matched.",
            ],
          },
          {
            h: "Can you bid on misspellings of a competitor's brand?",
            p: [
              "Bidding on misspellings of another company's trademark can break Google Ads policies, and the risk is highest when the misspelling appears in the ad. Google's trademarks policy, as of December 2026, says Google does not restrict the use of trademarks as keywords, but after a trademark owner's complaint Google may restrict a trademark in ad text, including ads from a direct competitor and ads that use the trademark in a confusing, deceptive or misleading way.",
              "Google's policy on unacceptable business practices goes further for misspellings. It says advertisers should not misspell another brand's name in ad text, giving G00gle as the example, and it prohibits impersonating other brands. Trademark law also differs by country, and Google says it abides by local trademark laws, so a keyword that Google's tools accept can still lead to a legal claim. Use the Typo Keyword Generator on your own brand, not to target a rival's.",
            ],
          },
          {
            h: "What can the Typo Keyword Generator not do?",
            p: ["The Typo Keyword Generator makes one mechanical mistake at a time; it does not know which typos people really make. Its limits:"],
            list: [
              "No search volume or real search data. A misspelling in the list may never be typed.",
              "One mistake per misspelling. Two mistakes together, such as a missed letter plus a swapped pair, are not generated.",
              "No spelling-by-sound mistakes, such as nite for night, and no look-alike characters, such as a zero for the letter o.",
              "Nearby keys follow a QWERTY keyboard only, and only for the letters a to z; digits and punctuation get no nearby-key typos. AZERTY and QWERTZ layouts give different typos.",
              "One extra space at most, placed near the middle of a one-word keyword, and no domain availability check: look up each domain with a registrar or WHOIS lookup.",
            ],
          },
        ],
        faq: [
          ["What is typosquatting?", "Typosquatting is registering misspelt versions of a brand's domain, such as nothfield.com for a brand at northfield.com, to catch visitors who mistype the address. Brand owners use lists from the Typo Keyword Generator to find such domains, register the most likely ones, and use dispute procedures such as ICANN's Uniform Domain-Name Dispute-Resolution Policy (UDRP) against domains registered in bad faith."],
          ["Does the Typo Keyword Generator check whether the domains are taken?", "No. The Typo Keyword Generator only lists misspellings. Add the domain ending yourself, such as .com, and check each one with a domain registrar or the WHOIS Lookup in this toolkit."],
          ["Why does the Typo Keyword Generator not change the first letter?", "Missed letters and Nearby keys skip the first letter, because people rarely get the first letter of a word wrong. Doubled letters and Swapped letters still include the first letter, such as nnorthfield and onrthfield, because those mistakes happen while typing quickly."],
          ["Should I optimise pages for misspellings?", "No. Google and Bing usually show results for the correct spelling of a misspelt search, so a page does not need the typo to be found. Keep the correct spelling on the page and use misspellings only for site search synonyms, monitoring and domain checks."],
          ["Does the Typo Keyword Generator work for brand names with numbers?", "Partly. Digits and punctuation can be doubled, swapped or dropped like letters, but Nearby keys covers only the letters a to z, so a name such as 7eleven gets no nearby-key typo for the 7. Spaces are joined or split once."],
        ],
      },
    },
    {
      slug: "keyword-to-url-mapping-builder", name: "Keyword to URL Mapping Builder", kind: "C",
      lead: "Assign each keyword to the best matching page on your site and export a keyword map, with gaps flagged as new pages.",
      fields: [{ id: "kw", label: "Keywords", hint: "one per line", type: "textarea", rows: 6, value: "leather wallet\nmens leather wallet\nslim card holder\nleather card holder\nhow to clean leather\nleather care guide\npersonalised wallet gift\nwallet repair service", half: true }, { id: "pages", label: "Your pages", hint: "one per line: URL, then optionally | and the page title", type: "textarea", rows: 6, value: "https://example.com/wallets/ | Leather Wallets\nhttps://example.com/card-holders/ | Leather Card Holders\nhttps://example.com/blog/leather-care/ | How to Care for Leather", half: true }],
      run: function (v) {
        var K = kwList(v.kw), pages = PA.lines(v.pages).map(function (l) { var p = l.split(/\s*\|\s*/), u = PA.url(p[0]); return u ? { url: u.toString(), title: p[1] || "", u: u } : null; }).filter(Boolean);
        if (!K.length || !pages.length) return { note: "Add your keywords and at least one page URL." };
        var stem = function (w) { return w.length > 4 && /ies$/.test(w) ? w.slice(0, -3) + "y" : w.length > 3 && /s$/.test(w) && !/ss$/.test(w) ? w.slice(0, -1) : w; };
        var tok = function (s) { return PA.uniq(PA.words(String(s).toLowerCase().replace(/[-_/.]+/g, " ")).filter(function (w) { return !PA.STOP[w] && w.length > 1; }).map(stem)); };
        pages.forEach(function (p) { p.slug = tok(p.u.pathname); p.tt = tok(p.title); p.kws = []; });
        var gaps = [], rows = [];
        K.forEach(function (k) {
          var t = tok(k), best = null, bs = 0;
          pages.forEach(function (p) { var s = 0; t.forEach(function (w) { if (p.slug.indexOf(w) > -1) s += 2; if (p.tt.indexOf(w) > -1) s += 1; }); s = t.length ? s / (t.length * 3) : 0; if (s > bs) { bs = s; best = p; } });
          if (best && bs >= 0.34) { best.kws.push(k); rows.push([k, { href: best.url, text: best.u.pathname }, best.kws.length === 1 ? "Primary" : "Secondary", Math.round(bs * 100) + "%", "Existing page"]); }
          else { gaps.push(k); rows.push([k, "/" + PA.slugify(k) + "/", "Primary", "", "New page needed"]); }
        });
        var empty = pages.filter(function (p) { return !p.kws.length; });
        return [
          { stats: [["Keywords", K.length], ["Mapped to pages", K.length - gaps.length], ["Need a new page", gaps.length], ["Pages with no keyword", empty.length]] },
          { title: "Keyword map", csv: "keyword-map.csv", table: { head: ["Keyword", "Page", "Role", "Match", "Action"], rows: rows, max: 3000 } },
          { title: "Pages and their keywords", table: { head: ["Page", "Keywords"], rows: pages.map(function (p) { return [{ href: p.url, text: p.title || p.u.pathname }, p.kws.join(", ") || "(none)"]; }) } },
          { note: "Matching compares the words in each keyword with the page's URL and title. It is a first draft: check that each page really satisfies the keywords assigned to it, and that no keyword is the primary target of two pages." },
        ];
      },
      guideUpdated: "December 2026 against Search Console Help on the Performance report",
      guide: {
        about: [
          "The Keyword to URL Mapping Builder from Passive Array is a free SEO tool that assigns each keyword in a list to the page on your site whose URL and title share the most words with it, and returns a draft keyword map. A keyword map, also called a keyword-to-URL map, records which page targets which keywords. It stops two pages from competing for the same search, shows where content is missing and tells writers what each page is for. The Keyword to URL Mapping Builder runs in your browser and updates as you type, so the keywords and URLs are not sent anywhere.",
          "The Keyword to URL Mapping Builder breaks each keyword, each URL path and each page title into words. It lowercases them, treats hyphens, underscores, slashes and dots as spaces, drops common filler words such as how, to, for and the, drops single letters, and trims simple plurals, so wallets counts as wallet and accessories as accessory. The domain name is ignored; only the path after it counts.",
          "Each keyword word found in a page's URL path scores 2 points, and each one found in the page title scores 1 point. The total is divided by the most the keyword could score, 3 points per word, to give the Match percentage, and the keyword goes to the page with the highest Match. When two pages tie, the page listed first wins. A keyword whose best Match is below 34% is marked New page needed, with a suggested URL made from the keyword, such as /wallet-repair-service/.",
        ],
        how: [
          "Paste your keywords in the Keywords box, one per line, in priority order, because the first keyword mapped to a page becomes its Primary keyword.",
          "Paste your pages in the Your pages box, one per line: the URL, then optionally a | and the page title, as in https://example.com/wallets/ | Leather Wallets. A URL typed without https:// is read as https.",
          "Read the four tiles: Keywords, Mapped to pages, Need a new page and Pages with no keyword.",
          "Check the Keyword map table and download keyword-map.csv.",
          "Review the Pages and their keywords table for pages with no keyword.",
        ],
        sections: [
          {
            h: "What does the keyword map show?",
            p: [
              "The Keyword map table from the Keyword to URL Mapping Builder has one row per keyword, and keyword-map.csv holds every row. Below it, the Pages and their keywords table lists each page with its keywords, or (none). A page with no keyword may need a clearer purpose, a merge into a stronger page or a redirect.",
              "The Keyword map table has five columns:",
            ],
            list: [
              "Keyword: the keyword as you typed it.",
              "Page: the path of the matched page, linked to the full URL, or the suggested URL for a new page.",
              "Role: Primary for the first keyword mapped to a page, in the order of your list, and Secondary for every later one. A keyword flagged for a new page is always Primary.",
              "Match: the share of the possible points the keyword scored against its page, from 34% to 100%, left blank for a new page.",
              "Action: Existing page or New page needed.",
            ],
          },
          {
            h: "Example: how does the Keyword to URL Mapping Builder map the default keywords?",
            p: [
              "The default input has 8 keywords and 3 pages: /wallets/ titled Leather Wallets, /card-holders/ titled Leather Card Holders and /blog/leather-care/ titled How to Care for Leather. The Keyword to URL Mapping Builder maps 6 keywords to existing pages, flags 2 for new pages and leaves no page without a keyword.",
              "Leather wallet maps to /wallets/ at 67%: wallet is in the URL and the title (3 points) and leather only in the title (1 point), which is 4 of 6 points. Mens leather wallet follows as Secondary at 44%. Slim card holder (67%) is Primary for /card-holders/ and leather card holder (78%) is Secondary, although its Match is higher, because slim card holder comes first in the list. How to clean leather maps to /blog/leather-care/ at 50%, because how and to are filler words and clean appears in neither the URL nor the title.",
              "Personalised wallet gift and wallet repair service score below 34% against every page and are flagged New page needed, with the suggested URLs /personalised-wallet-gift/ and /wallet-repair-service/.",
            ],
          },
          {
            h: "How do you turn the draft into a working keyword map?",
            p: ["The Keyword to URL Mapping Builder makes a first draft from words alone. A working keyword map needs these checks:"],
            list: [
              "Confirm that each page really answers the searches mapped to it, by reading the page and the results that rank for the keyword.",
              "Give each keyword one target page. If two pages could both target it, choose one, make the other clearly about something different, or merge them and redirect the weaker page.",
              "Check every New page needed row before writing anything. A keyword that is a close variant of a mapped keyword belongs on that page, not on a new one.",
              "Compare the map with Google Search Console. In the Performance report, filter by a query and open the Pages tab to see which page Google shows for it, or use the Keyword Cannibalization Checker in this toolkit on a Search Console export.",
              "For a long list, group the keywords first with the Keyword Grouper in this toolkit, then map one keyword per group.",
            ],
          },
          {
            h: "What are the limits of the Keyword to URL Mapping Builder?",
            p: ["The Keyword to URL Mapping Builder compares words, not meaning. It has these limits:"],
            list: [
              "Only the URL path and the title are compared. Page content, headings, search intent and rankings are not read, and nothing is fetched.",
              "Synonyms and spelling variants do not match: billfold does not match wallet, and personalised does not match personalized.",
              "Plural trimming is simple: a final s is dropped and a final ies becomes y, so a few words are cut wrongly, such as news to new.",
              "A two-word keyword with one word in the URL path and none in the title scores 33% and is flagged New page needed, as wallet care is against a page /wallets/ with no title.",
              "Duplicate keywords are removed only when they match exactly, including case, so Leather and leather both stay. Lines in Your pages that are not valid web addresses are skipped without a warning.",
              "The Keyword map table shows up to 3,000 keywords on the page.",
            ],
          },
        ],
        faq: [
          ["What is keyword mapping?", "Keyword mapping is assigning each target keyword to one page on a site, usually one primary keyword per page plus a few close secondary keywords. The finished keyword map shows which page targets which searches, which keywords still need a page and which pages have no target."],
          ["What is the difference between a primary and a secondary keyword?", "A primary keyword is the main search a page targets, usually reflected in its title, H1 and URL. Secondary keywords are close variants and subtopics the same page also covers. In the Keyword to URL Mapping Builder, the first keyword mapped to a page in your list is Primary and the rest are Secondary."],
          ["What if two pages match the same keyword?", "Choose one page as the target. Make the other page clearly about something different, or merge the two pages and redirect the weaker one to the stronger one. The Keyword to URL Mapping Builder shows only each keyword's single best match, so check for real competition with Search Console data."],
          ["How often should a keyword map be updated?", "Update the keyword map whenever pages are added, removed or merged, and at each content review. A keyword map that no longer matches the live site sends writers to the wrong pages."],
          ["Is a keyword map the same as a redirect map?", "No. A keyword-to-URL map assigns search keywords to pages. A redirect map, used in site migrations, pairs old URLs with new ones for 301 redirects. The Keyword to URL Mapping Builder makes the first kind only."],
        ],
      },
    },
    {
      slug: "search-operator-query-builder", name: "Search Operator Query Builder", kind: "C",
      lead: "Build advanced Google and Bing searches from a form: site:, intitle:, inurl:, exact phrases, OR, exclusions, file types and dates, plus recipes for SEO tasks.",
      fields: [{ id: "all", label: "Words to find", type: "text", value: "leather care", half: true }, { id: "exact", label: "Exact phrase", type: "text", value: "", half: true }, { id: "any", label: "Any of these words", hint: "space separated", type: "text", value: "", half: true }, { id: "none", label: "Exclude words", hint: "space separated", type: "text", value: "", half: true }, { id: "site", label: "On this site", type: "text", value: "", half: true, placeholder: "example.com" }, { id: "xsite", label: "Not on this site", type: "text", value: "", half: true, placeholder: "pinterest.com" }, { id: "intitle", label: "In the title", type: "text", value: "write for us", half: true }, { id: "inurl", label: "In the URL", type: "text", value: "", half: true }, { id: "filetype", label: "File type", type: "select", half: true, value: "", options: [["", "Any"], "pdf", "doc", "xls", "ppt", "txt", "csv"] }, { id: "after", label: "Published after", hint: "YYYY-MM-DD", type: "text", value: "", half: true }],
      run: function (v) {
        var q = [], t = function (s) { return String(s || "").trim(); }, host = function (s) { return t(s).replace(/^https?:\/\//i, "").replace(/\/+$/, ""); }, quote = function (s) { return /\s/.test(s) ? '"' + s + '"' : s; };
        if (t(v.all)) q.push(t(v.all));
        if (t(v.exact)) q.push('"' + t(v.exact).replace(/"/g, "") + '"');
        var any = t(v.any).split(/\s+/).filter(Boolean); if (any.length) q.push(any.length > 1 ? "(" + any.join(" OR ") + ")" : any[0]);
        t(v.none).split(/\s+/).filter(Boolean).forEach(function (w) { q.push("-" + w); });
        if (t(v.site)) q.push("site:" + host(v.site));
        if (t(v.xsite)) q.push("-site:" + host(v.xsite));
        if (t(v.intitle)) q.push("intitle:" + quote(t(v.intitle)));
        if (t(v.inurl)) q.push("inurl:" + t(v.inurl).replace(/\s+/g, "-"));
        if (v.filetype) q.push("filetype:" + v.filetype);
        if (/^\d{4}-\d{2}-\d{2}$/.test(t(v.after))) q.push("after:" + t(v.after));
        if (!q.length) return { note: "Fill in at least one box." };
        var query = q.join(" "), url = "https://www.google.com/search?q=" + encodeURIComponent(query), topic = t(v.all) || t(v.exact) || "your topic", s = host(v.site) || "example.com";
        return [
          { title: "Search query", code: query },
          { html: '<p><a class="btn" href="' + PA.esc(url) + '" target="_blank" rel="noopener">Search Google</a> <a class="btn ghost" href="' + PA.esc("https://www.bing.com/search?q=" + encodeURIComponent(query)) + '" target="_blank" rel="noopener">Search Bing</a></p>' },
          { title: "Useful recipes", table: { head: ["Task", "Query"], rows: [["See which pages of a site are indexed", "site:" + s], ["Find indexed pages that should not be", "site:" + s + " inurl:staging OR inurl:test OR inurl:dev"], ["Find a site's pages about a topic", "site:" + s + " " + quote(topic)], ["Find guest post opportunities", quote(topic) + ' intitle:"write for us"'], ["Find resource pages for link building", quote(topic) + " intitle:resources OR inurl:links"], ["Find competitors' PDFs", "site:" + s + " filetype:pdf"], ["Find mentions of a brand off its own site", '"' + (host(v.site).split(".")[0] || "brand") + '" -site:' + s], ["Find pages with the keyword in the title", "intitle:" + quote(topic)]] } },
          { note: "Google treats operators as hints and can ignore them, and the result counts it reports are rough estimates. site: shows a sample of indexed pages, not a complete list; use Search Console for exact indexing data. The after: operator and filetype: also work in Bing with small differences." },
        ];
      },
      guideUpdated: "December 2026 against Google Search Help on refining searches, Google Search Central's overview of search operators and Microsoft's Bing advanced search help",
      guide: {
        about: [
          "The Search Operator Query Builder from Passive Array is a free tool, with no sign-up, that writes an advanced search query from a form, so you do not have to remember operator syntax. Search operators are short commands typed into a search box that narrow the results: site: limits results to one website, a minus sign excludes a word, and quotation marks ask for an exact phrase. You fill in the boxes you need, and the Search Operator Query Builder joins them into one query you can copy or open in Google or Bing.",
          "The Search Operator Query Builder has ten boxes, and each one adds one part to the query in a fixed order. Words to find are added as typed. Exact phrase is wrapped in quotation marks. Any of these words are joined with OR inside parentheses, such as (wallet OR purse). Each word in Exclude words gets a minus sign. On this site becomes site:, Not on this site becomes -site:, In the title becomes intitle: (in quotation marks when it has a space), In the URL becomes inurl: (spaces turn into hyphens), File type becomes filetype: and Published after becomes after: with the date.",
          "The query updates as you type. Under it, Search Google and Search Bing buttons open the query in a new tab, and a Useful recipes table gives eight ready-made queries for common SEO tasks, filled in with your site and topic. The Search Operator Query Builder runs in your browser: nothing you type is sent to Passive Array, and the query reaches Google or Bing only when you press one of the buttons.",
        ],
        how: [
          "Type the main words in Words to find, such as leather care. Use Exact phrase for words that must appear together and in order.",
          "Add Any of these words (space separated) for alternatives, and Exclude words for words the results must not contain.",
          "Limit the source with On this site, such as example.com, or leave out one site with Not on this site, such as pinterest.com.",
          "Add In the title, In the URL, a File type or a Published after date in the form YYYY-MM-DD, such as 2026-01-31. A date in any other form is left out.",
          "Copy the Search query, or press Search Google or Search Bing to run it.",
          "Check the Useful recipes table for ready-made queries built from your site and topic.",
        ],
        sections: [
          {
            h: "Which operators does the Search Operator Query Builder use, and does Google document them?",
            p: ["Google documents only some of the operators the Search Operator Query Builder writes. Google Search Help's page on refining searches, checked in December 2026, documents quotation marks, the minus sign, site:, before:, after: and filetype:, and Google Search Central's overview of search operators documents site: and filetype: with imagesize: and src: for Google Images. Operator by operator, as of December 2026:"],
            list: [
              "Quotation marks, minus sign and site: (including -site:): documented by Google, and also documented by Microsoft for Bing.",
              "filetype: documented by Google and by Bing. Google Search Central says Google matches it on the file's content type or its file extension.",
              "after: documented by Google Search Help, with dates such as after:2019-03-01. Microsoft's Bing help does not document after:.",
              "intitle: not on Google's documented lists, though SEO guides still use it widely. Microsoft documents intitle: for Bing.",
              "inurl: not on Google's documented lists and not documented for Bing.",
              "OR and parentheses: not on Google's current help pages. Microsoft documents OR, which must be in capitals, and parentheses for Bing.",
            ],
          },
          {
            h: "Which Google search operators no longer work?",
            p: ["The Search Operator Query Builder writes none of the Google operators that have been retired. The main ones, so you can recognise them in older guides:"],
            list: [
              "cache: Google removed the cached page link from results in early 2024, and the cache: operator stopped working later that year. Google's own message reads: the cache: search operator no longer works in Google Search.",
              "related: dropped by Google in July 2023 and removed from Google Search Central's overview of search operators.",
              "info: stopped working in March 2019; the URL Inspection tool in Google Search Console shows the canonical URL Google chose instead.",
              "link: no longer supported for finding backlinks since about 2017. Use the Links report in Google Search Console for links to your own site.",
              "The plus sign for a required word (removed in 2011) and the tilde for synonyms (removed in 2013). Use quotation marks around a word to require it.",
              "AROUND(n), which asks for two words within n words of each other, has never been documented by Google, so results are unpredictable.",
            ],
          },
          {
            h: "Does the Search Operator Query Builder work in Bing?",
            p: [
              "Yes, with two gaps. Microsoft's Bing help documents quotation marks, the minus sign (or NOT), OR, parentheses, site:, intitle: and filetype:, so most queries from the Search Operator Query Builder run in Bing as written. Bing's help does not document inurl: or after:, so leave those boxes empty for a Bing search, or check the results by hand.",
              "Bing reads OR with the lowest priority of all operators, and Microsoft's help says to put OR terms in parentheses when they are combined with other operators. The Search Operator Query Builder does this for Any of these words. Microsoft also says Bing uses only the first 10 terms of a query, so a long query can lose its last parts in Bing.",
            ],
          },
          {
            h: "What do the Useful recipes in the Search Operator Query Builder find?",
            p: ["The Useful recipes table fills eight queries with the site from On this site (or example.com) and the topic from Words to find or Exact phrase:"],
            list: [
              "See which pages of a site are indexed: site:example.com.",
              "Find indexed pages that should not be: site:example.com inurl:staging OR inurl:test OR inurl:dev.",
              "Find a site's pages about a topic: site:example.com with the topic in quotation marks.",
              "Find guest post opportunities: the topic with intitle:\"write for us\".",
              "Find resource pages for link building: the topic with intitle:resources OR inurl:links.",
              "Find competitors' PDFs: site:example.com filetype:pdf.",
              "Find mentions of a brand off its own site: the first part of the domain in quotation marks with -site:example.com.",
              "Find pages with the keyword in the title: intitle: with the topic.",
            ],
          },
          {
            h: "Is a site: search an accurate count of indexed pages?",
            p: [
              "No. A site: search lists a sample of a site's pages that Google has indexed, and the result count Google shows is an estimate. Google Search Central's overview of search operators says operators \"are bound by indexing and retrieval limits\" and that the URL Inspection tool in Search Console is more reliable for debugging.",
              "For a site you own, use the Page indexing report in Google Search Console to count indexed pages, and the URL Inspection tool to check one URL. Use site: searches from the Search Operator Query Builder for sites you do not own, such as competitors, and for quick spot checks.",
            ],
          },
          {
            h: "What can the Search Operator Query Builder not do?",
            p: ["The Search Operator Query Builder writes queries; it does not run them, count results or check how a search engine reads them. Its limits:"],
            list: [
              "There is no box for before:. Type before: and a date into Words to find, such as before:2025-01-01, because that box is added to the query as typed.",
              "File type offers pdf, doc, xls, ppt, txt and csv only. Type filetype:docx or another type into Words to find for other formats.",
              "Words in Any of these words and Exclude words are split on spaces, so each box takes single words, not phrases.",
              "There are no Google Images operators such as imagesize: or src:.",
              "Search engines can ignore an undocumented operator or return near matches, so check a few results before relying on a query.",
            ],
          },
        ],
        faq: [
          ["Can I combine several search operators in one query?", "Yes. Separate operators with spaces, and put no space after the colon. Google Search Help gives the example that site:nytimes.com works but site: nytimes.com does not. The Search Operator Query Builder writes the spacing for you."],
          ["How do I search between two dates?", "Use after: and before: together, such as after:2019-03-01 before:2019-03-05, the example on Google Search Help. Enter the first date in Published after and type the before: part into Words to find."],
          ["What is the difference between site: and inurl:?", "site: limits results to one domain, URL or URL prefix, and Google documents it. inurl: asks for a word anywhere in the URL, on any site, and Google does not document it. Use site:example.com to see one site and inurl:resources to find resource pages across many sites."],
          ["Does OR need to be in capital letters?", "Yes in Bing, where Microsoft's help says lowercase or and not are ignored as ordinary words. Google does not document OR, but capitals are the form SEO guides use, and the Search Operator Query Builder always writes OR in capitals."],
          ["Is the query I build sent to Passive Array?", "No. The Search Operator Query Builder runs in your browser and sends nothing to Passive Array. The query goes to Google or Bing only when you press Search Google or Search Bing, which opens the search in a new tab."],
        ],
      },
    },
    {
      slug: "term-comparison-tool", name: "Term Comparison Tool", kind: "C",
      lead: "Compare your text with pasted competitor texts and list the words and two-word phrases they share that your text never uses. Free, no sign-up.",
      fields: [{ id: "mine", label: "Your text", type: "textarea", rows: 5, value: "Our leather wallets are cut and stitched by hand. Each wallet has six card slots and a slim profile that fits a front pocket." }, { id: "others", label: "Competitor texts", hint: "separate each text with a line containing only ---", type: "textarea", rows: 8, value: "Full grain leather wallets develop a patina over time. Our bifold wallet has RFID blocking, six card slots and a coin pocket. Full grain leather is the most durable grade.\n---\nA full grain leather bifold wallet with RFID blocking lining. The patina deepens with use. Comes with a lifetime guarantee and free returns.\n---\nChoose a bifold wallet in vegetable tanned full grain leather. RFID blocking keeps cards safe, and every wallet has a lifetime guarantee." }],
      run: function (v) {
        var others = v.others.split(/^\s*-{3,}\s*$/m).map(function (x) { return x.trim(); }).filter(Boolean);
        if (!v.mine.trim() || !others.length) return { note: "Paste your text and at least one competitor text." };
        return gapBlocks(gap(v.mine, others), others.length);
      },
      guideUpdated: "December 2026 against Google Search Central's spam policies and its guidance on creating helpful, reliable, people-first content",
      guide: {
        about: [
          "The Term Comparison Tool from Passive Array is a free content gap tool that compares your text with one or more competitor texts and lists the words and two-word phrases the competitors use that your text never mentions. A content gap is a subtopic that competing pages cover and yours does not. When several pages that rank for a search all use a term your page leaves out, the term often points to something readers expect. The Term Comparison Tool runs in your browser, so the texts you paste are not sent anywhere.",
          "The Term Comparison Tool lowercases every text and splits it into words. A single word counts as a term when it has three or more characters, is not an English stop word such as the, and or with, and is not a plain number. Two neighbouring words count as a two-word phrase when neither is a stop word. Punctuation is ignored, so a phrase can join the last word of one sentence to the first word of the next.",
          "How many competitor texts must use a term depends on how many you paste: at least two when you paste three or more, one when you paste two, and with a single competitor text the term must appear in it at least twice. A term that passes this rule and is absent from your text is listed as missing; one that passes and is in your text is listed as shared. Results update as you type, so there is no button to press.",
        ],
        how: [
          "Paste the main copy of your page under Your text, without the menu, sidebar and footer.",
          "Paste the main copy of each competitor page under Competitor texts, with a line containing only --- between two texts.",
          "Read the tiles Terms you are missing, Terms you share and Competitor texts, then the verdict: Gaps found or No gaps.",
          "Work down the table Terms competitors use that you do not. It shows each term, how many competitor texts use it and its total uses, most widely used first.",
          "Check the table Terms you already cover, and press Download CSV under either table to save missing-terms.csv or shared-terms.csv.",
        ],
        sections: [
          {
            h: "What does the Term Comparison Tool show for the sample texts?",
            p: [
              "The Term Comparison Tool opens with a sample. Your text describes hand-stitched leather wallets with six card slots and a slim profile, and three short competitor texts describe full grain leather bifold wallets. With three competitor texts, a term needs at least two of them. The result is 6 missing terms and 2 shared terms, with the verdict Gaps found:",
            ],
            list: [
              "full grain and grain leather: used by all 3 competitor texts, 4 times each.",
              "bifold wallet and rfid blocking: used by all 3 competitor texts, 3 times each.",
              "lifetime guarantee and patina: used by 2 competitor texts, twice each.",
              "Shared: leather and wallet, each used once in your text and by all 3 competitor texts, 1.3 times per text on average.",
              "card slots is not listed, although your text and one competitor use it, because only one competitor text has it.",
              "Single words such as bifold, rfid and guarantee are not listed on their own, because the tool hides a single word when a missing phrase that contains it has the same counts.",
            ],
          },
          {
            h: "How do you choose competitor texts for the Term Comparison Tool?",
            p: [
              "Paste three or more texts from pages that rank for your target search and are the same kind of page as yours: product pages against product pages, guides against guides. With three or more texts, a term must appear in at least two of them, which filters out one site's brand names, offers and habits. With one or two texts, terms that only one competitor uses can show up, so the list is noisier.",
              "Copy only the main copy of each page. Menus, cookie banners, footers and related-post lists repeat on every page of a site and turn into terms. If you have addresses rather than text, Passive Array's Content Gap Finder fetches your page and up to four competitor pages and runs the same comparison on their main text.",
            ],
          },
          {
            h: "Should you add every missing term to your page?",
            p: [
              "No. A missing term in the Term Comparison Tool is a prompt to check whether your page leaves out a subtopic, not a word to insert. Google Search Central's spam policies describe keyword stuffing as filling a web page with keywords or numbers, including \"repeating the same words or phrases so often that it sounds unnatural.\" Google's guidance on helpful content asks whether a page provides \"substantial value when compared to other pages in search results\", and answers its own question about a preferred word count with \"No, we don't.\" Matching the competitors' terms makes a page more like theirs; first-hand detail they lack is what makes it better.",
              "To work through the missing terms:",
            ],
            list: [
              "Start with the terms every competitor text uses. Those are the subtopics readers most likely expect.",
              "Group related terms, such as rfid blocking and lifetime guarantee, and ask which question each group answers.",
              "Add a section or a sentence only where readers would want the information, and write it in your own words.",
              "Skip terms that belong to a competitor's brand, location, price or offer.",
              "Paste the edited text again. Terms you now cover move to the table Terms you already cover.",
            ],
          },
          {
            h: "Is the Term Comparison Tool a TF-IDF tool?",
            p: [
              "No. The Term Comparison Tool counts how many competitor texts use each term and how often, with no weighting and no score. TF-IDF, short for term frequency-inverse document frequency, \"measures the importance of a word to a specific document\", in the words of a Semrush guide from February 2024: a word scores higher the more often it appears in one document and the fewer documents in the set contain it. Many TF-IDF tools fetch the top search results themselves and score your page against them.",
              "The Term Comparison Tool trades that weighting for rules you can check by hand. The threshold, the stop word filter and the sort order are all stated on this page, and every count in the tables can be recounted in the pasted texts.",
            ],
          },
          {
            h: "Does the Term Comparison Tool compare search terms like Google Trends?",
            p: [
              "No. The Term Comparison Tool compares the words used in texts, not how often people search for them. To compare how popular several search terms are over time, use Google Trends; the Google Trends Comparison Builder in this toolkit sets up a Trends comparison for you. To find the vs, alternatives and competitor searches people make about a product or brand, use the Comparison Keyword Finder.",
            ],
          },
          {
            h: "What are the limits of the Term Comparison Tool?",
            p: ["The Term Comparison Tool compares words, not meaning, and only in the text you paste. It has these limits:"],
            list: [
              "No plurals or synonyms: wallet and wallets, or sofa and couch, count as different terms.",
              "A hyphenated word counts as one word, so full-grain and full grain are different terms.",
              "The stop word list is English. Texts in other languages are compared, but their common words are not filtered out and can fill the tables.",
              "Phrases can cross sentence breaks, because punctuation is ignored.",
              "No search volume, ranking data or quality check: a term counts as covered when the word appears, however well or badly the point is made.",
              "The missing table shows the top 150 terms and the shared table the top 80.",
              "Menus and footers pasted with the main copy become terms.",
              "A line holding only three or more hyphens always starts a new competitor text, so remove such lines from inside a text.",
            ],
          },
        ],
        faq: [
          ["Why does a term that one competitor uses not appear?", "With three or more competitor texts, the Term Comparison Tool lists a term only when at least two texts use it. With a single competitor text, the term must appear in it at least twice. With two texts, one use in one text is enough."],
          ["How do I get the competitor text?", "Open each competing page, select the main article or product description, and copy it without the menu, sidebar and footer. Or use Passive Array's Content Gap Finder, which fetches up to four competitor pages by address and extracts their main text."],
          ["Is my text sent anywhere?", "No. The Term Comparison Tool runs in your browser. The texts you paste are compared on your device and are not sent to Passive Array's server or stored."],
          ["How many competitor texts can I paste?", "The Term Comparison Tool sets no fixed number; put a line containing only --- between texts. Three or more texts switch on the rule that a term needs at least two of them, which filters out terms only one site uses."],
          ["Does the Term Comparison Tool work in other languages?", "Yes, for counting: words in any alphabet are split and compared. The stop word filter is English only, so in other languages common words such as articles and prepositions also show up as terms."],
          ["How is the Term Comparison Tool different from the Content Gap Finder?", "Both tools use the same comparison. The Term Comparison Tool works on text you paste, which suits drafts, pages behind a login and pages that build their text with JavaScript. The Content Gap Finder fetches your page and up to four competitor pages by address and adds a word count bar for each."],
        ],
      },
    },
    {
      slug: "content-gap-finder", name: "Content Gap Finder", kind: "F", button: "Find gaps",
      lead: "Compare your page with up to four competing pages by URL and list the words and phrases they share that your page never uses. Free, no sign-up.",
      fields: [{ id: "mine", label: "Your page URL", type: "url", placeholder: "https://example.com/your-page/" }, { id: "others", label: "Competitor page URLs", hint: "one per line, up to four", type: "textarea", rows: 4, placeholder: "https://competitor-one.com/page/\nhttps://competitor-two.com/page/" }],
      test: { mine: "https://passivearray.com/", others: "https://passivearray.com/pricing/\nhttps://passivearray.com/about/" },
      run: function (v, ctx) {
        var list = PA.lines(v.others).slice(0, 4);
        if (!String(v.mine || "").trim() || !list.length) throw new Error("Enter your page and at least one competitor page.");
        return PA.getPage(ctx, v.mine).then(function (me) {
          return PA.pool(list, 4, function (u) { return PA.getPage(ctx, u).then(function (pg) { return { url: pg.url, text: P.mainText(pg.doc) }; }, function (e) { return { url: u, error: e.message }; }); }).then(function (res) {
            var ok = res.filter(function (r) { return !r.error && PA.words(r.text).length >= 50; }), failed = res.filter(function (r) { return r.error || PA.words(r.text || "").length < 50; });
            if (!ok.length) return [{ verdict: ["bad", "Nothing to compare", "None of the competitor pages could be read, or they contain too little text in their HTML."] }];
            var mine = P.mainText(me.doc), out = gapBlocks(gap(mine, ok.map(function (r) { return r.text; })), ok.length, ok.map(function (r) { return PA.host(r.url); }));
            out.splice(1, 0, { title: "Word counts", bars: [["Your page", PA.words(mine).length, fmt(PA.words(mine).length) + " words"]].concat(ok.map(function (r) { return [PA.host(r.url), PA.words(r.text).length, fmt(PA.words(r.text).length) + " words"]; })) });
            if (failed.length) out.push({ note: "Skipped (could not be read, or under 50 words in the HTML): " + failed.map(function (r) { return r.url; }).join(", ") + "." });
            return out;
          });
        });
      },
      guideUpdated: "December 2026 against Google Search Central's guidance on creating helpful, reliable, people-first content",
      guide: {
        about: [
          "The Content Gap Finder from Passive Array is a free SEO tool that fetches your page and up to four competing pages, extracts the main text of each, and lists the words and two-word phrases the competitors use that your page never mentions. A content gap is a subtopic that competing pages cover and yours does not. The tool also draws a word count bar for every page, so you can see whether a gap comes from missing subtopics or simply from length.",
          "The Content Gap Finder reads the main text the way a simple crawler would: the main or article element when the page has one, otherwise the body without its navigation, header, footer, sidebar and form elements. Scripts and styles are removed. Passive Array's server fetches the raw HTML and runs no JavaScript, so text that a page adds with JavaScript after it loads is not seen. Nothing is stored.",
          "A term is a lowercased word of three or more characters that is not a stop word or a plain number, or a pair of neighbouring words where neither is a stop word. How many competitors must use a term depends on how many pages could be read: at least two when there are three or four competitor pages, one when there are two, and with a single competitor the term must appear there at least twice.",
        ],
        how: [
          "Paste Your page URL, the page you want to improve.",
          "Paste up to four Competitor page URLs, one per line: pages that rank for your target search and are the same kind of page as yours. Lines after the fourth are ignored.",
          "Press Find gaps.",
          "Read the tiles (Terms you are missing, Terms you share, Competitor texts), the verdict and the Word counts bars.",
          "Work through the table Terms competitors use that you do not from the top, and download missing-terms.csv or shared-terms.csv to keep the tables.",
        ],
        sections: [
          {
            h: "How does the Content Gap Finder rank missing terms?",
            p: [
              "The Content Gap Finder sorts missing terms by how many competitors use them, then by total uses, and puts phrases before single words on a tie. A single word is dropped when a missing phrase that contains it has the same counts, so a dual motor frame shows up as the phrases dual motor and motor frame rather than as three separate words.",
              "Here is the counting run on four short texts. Your text: \"A standing desk lets you switch between sitting and standing while you work. This guide compares desk frames and desktop sizes.\" Three competitor texts of about 21 words each mention a dual motor frame, the height range, the weight capacity and memory presets. With three competitors, a term needs at least two of them. The result is 6 missing terms and 1 shared term:",
            ],
            list: [
              "height: 3 competitors, 4 uses.",
              "dual motor, motor frame and height range: 3 competitors, 3 uses each.",
              "weight capacity and memory presets: 2 competitors, 2 uses each.",
              "Shared: standing, used twice in your text and by 2 competitors, once each on average.",
              "Your text says frames, so motor frame still counts as missing: the tool does not match singular and plural forms. The phrase standing desk is not in the shared table, because only one competitor uses it.",
            ],
          },
          {
            h: "How do you act on a content gap report?",
            p: ["Treat each missing term as a question, not a word to insert: does my page cover this subtopic, and would readers miss it? Google's guidance on helpful content asks whether a page provides \"a substantial, complete, or comprehensive description of the topic\" and whether it avoids \"simply copying or rewriting\" other sources. The same guidance says Google has no preferred word count. To work through the report:"],
            list: [
              "Start at the top of the table. Terms that every competitor uses are the subtopics readers most likely expect.",
              "Group related terms, such as height range, memory presets and weight capacity, into one section that answers the question behind them.",
              "Skip terms that belong to a competitor's brand, location or offer.",
              "Use the word count bars as context only. A longer competitor page is not a target length.",
              "Run the tool again after editing; the terms you added move to the table Terms you already cover.",
            ],
          },
          {
            h: "What are the limits of the Content Gap Finder?",
            p: ["The Content Gap Finder compares words, not meaning, and only on text it can fetch. It has these limits:"],
            list: [
              "No synonyms or word forms: frame and frames, or sofa and couch, count as different terms.",
              "A competitor page that cannot be fetched, or that has under 50 words of main text in its HTML, is skipped and listed in a note under the results. Pages that build their text with JavaScript often fall into this group.",
              "If your own page cannot be fetched, the run stops with an error.",
              "Check that every competitor URL opens a real page: a blocked or missing page can return an error page, which is read as text if it has 50 words or more.",
              "Up to four competitors. The missing table shows the top 150 terms and the shared table the top 80.",
              "With two competitors, a term used by just one of them counts, so results are noisier than with three or four.",
            ],
          },
        ],
        faq: [
          ["Which competitors should I compare against?", "The top organic results for your main keyword that are the same kind of page as yours, leaving out marketplaces, forums and pages of a different type. Three or four competitors give cleaner results than one or two, because a term then needs at least two of them."],
          ["Why is a competitor page skipped?", "The site blocked the request, the address failed, or the page has fewer than 50 words of main text in its HTML, usually because the text is added by JavaScript after the page loads. Skipped addresses are listed in a note under the results."],
          ["Should I add every missing term?", "No. Treat each missing term as a prompt to check a subtopic. Add a section only where readers would want it; inserting words without substance does not make a page more complete."],
          ["How is the Content Gap Finder different from the Term Comparison Tool?", "The Content Gap Finder fetches pages by URL. Passive Array's Term Comparison Tool runs the same term comparison on text you paste, which suits drafts, pages behind a login and pages that build their text with JavaScript."],
          ["Does closing content gaps guarantee better rankings?", "No. Covering the subtopics readers expect is one factor among many. Use the gaps to make the page more complete, then add first-hand detail the competing pages lack."],
        ],
      },
    },
    {
      slug: "keyword-cannibalization-checker", name: "Keyword Cannibalization Checker", kind: "C", button: "Check for cannibalization",
      lead: "Find searches where two or more of your pages compete, from Search Console rows of queries and pages, with a severity rating for each. Free, no sign-up.",
      fields: [{ id: "file", label: "CSV with query and page columns", type: "file", accept: ".csv,.tsv,.txt" }, { id: "paste", label: "Or paste the rows", hint: "columns: query, page, clicks, impressions, position", type: "textarea", rows: 6, value: "query,page,clicks,impressions,position\nleather wallet,https://example.com/wallets/,120,3400,6.2\nleather wallet,https://example.com/blog/best-leather-wallets/,45,2900,9.8\nslim card holder,https://example.com/card-holders/,80,1500,4.1\nleather care,https://example.com/blog/leather-care/,60,900,3.3\nleather care,https://example.com/blog/clean-leather/,12,700,14.5\nleather care,https://example.com/care-kit/,3,150,22.0" }, { id: "min", label: "Ignore pages with fewer impressions than", type: "number", value: "10", half: true, min: 0 }],
      run: function (v) {
        var text = (v.file && v.file.text) || v.paste || "";
        if (!text.trim()) throw new Error("Upload a CSV or paste rows with query and page columns.");
        var o = PA.csvObjects(text), kq = PA.col(o.head, ["query", "top queries", "queries", "keyword"]), kp = PA.col(o.head, ["page", "top pages", "pages", "url", "landing page", "address"]), kc = PA.col(o.head, ["clicks"]), ki = PA.col(o.head, ["impressions"]), ks = PA.col(o.head, ["position", "avg position", "average position"]);
        if (!kq || !kp) throw new Error("The data needs a query column and a page column. The standard Search Console export has them in separate files; see the note below the tool for how to get both together.");
        var n = function (x) { var y = parseFloat(String(x || "").replace(/[,%]/g, "")); return isNaN(y) ? 0 : y; }, min = n(v.min), by = {};
        o.rows.forEach(function (r) { var q = String(r[kq] || "").trim().toLowerCase(), p = String(r[kp] || "").trim(); if (!q || !p) return; var impr = ki ? n(r[ki]) : 0; if (ki && impr < min) return; (by[q] = by[q] || []).push({ page: p, clicks: kc ? n(r[kc]) : 0, impr: impr, pos: ks ? n(r[ks]) : 0 }); });
        var total = Object.keys(by).length, hits = Object.keys(by).filter(function (q) { return PA.uniq(by[q].map(function (x) { return x.page; })).length > 1; });
        if (!total) throw new Error("No rows could be read. Check that the columns are query, page, clicks, impressions and position.");
        var items = hits.map(function (q) {
          var pages = by[q].sort(function (a, b) { return b.clicks - a.clicks || b.impr - a.impr; }), clicks = pages.reduce(function (a, x) { return a + x.clicks; }, 0), impr = pages.reduce(function (a, x) { return a + x.impr; }, 0), top = pages[0], share = clicks ? top.clicks / clicks : 0;
          var sev = share >= 0.9 ? "Low" : share >= 0.65 ? "Medium" : "High";
          return { q: q, pages: pages, clicks: clicks, impr: impr, sev: sev, share: share };
        }).sort(function (a, b) { return ({ High: 0, Medium: 1, Low: 2 })[a.sev] - ({ High: 0, Medium: 1, Low: 2 })[b.sev] || b.impr - a.impr; });
        var rows = [];
        items.slice(0, 300).forEach(function (it) { it.pages.forEach(function (p, i) { rows.push([i ? "" : it.q, i ? "" : { badge: it.sev === "High" ? "bad" : it.sev === "Medium" ? "warn" : "ok", text: it.sev }, p.page, p.clicks, p.impr, p.pos ? p.pos.toFixed(1) : ""]); }); });
        return [
          { stats: [["Queries checked", fmt(total)], ["With 2+ pages", fmt(items.length)], ["High severity", items.filter(function (x) { return x.sev === "High"; }).length]] },
          { verdict: !items.length ? ["ok", "None found", "No query in this data has more than one page receiving impressions."] : items.some(function (x) { return x.sev === "High"; }) ? ["warn", "Competing pages", items.filter(function (x) { return x.sev === "High"; }).length + " query(ies) have clicks split between pages with no clear winner."] : ["ok", "Minor overlap", "Some queries show more than one page, but one page clearly leads in each case."] },
          items.length ? { title: "Queries with more than one page", csv: "cannibalization.csv", table: { head: ["Query", "Severity", "Page", "Clicks", "Impressions", "Position"], rows: rows, max: 1200 } } : null,
          { note: "Severity is high when the leading page gets under 65% of the query's clicks, medium under 90%, and low otherwise. Two pages showing for one query is not always a problem: a product page and a guide can both deserve to rank." },
          { note: "The Search Console interface exports queries and pages in separate files. To get them together, use the Search Console API, the Looker Studio connector or the Search Analytics for Sheets add-on with both dimensions, or open one page in the Performance report and export its queries." },
        ];
      },
      guideUpdated: "December 2026 against the Search Console API reference for searchanalytics.query, Search Console Help on bulk data export tables and Google Search Central's page on redirects",
      guide: {
        about: [
          "The Keyword Cannibalization Checker from Passive Array is a free SEO tool that reads Google Search Console rows pairing each search query with the page that appeared for it, and lists every query for which two or more of your URLs received impressions. Keyword cannibalization is the SEO term for several pages on one site competing for the same search. The usual signs are pages that swap places for a query, clicks split between them, and neither ranking as well as one combined page might. The checker runs in your browser, so the file or pasted rows are not sent anywhere.",
          "The Keyword Cannibalization Checker needs a query column and a page column; clicks, impressions and position are optional. Queries are lowercased before grouping, rows below the impressions minimum (10 by default) are dropped, and a query is flagged when two or more different page addresses remain. Under each query, pages are sorted by clicks, then by impressions.",
          "The Keyword Cannibalization Checker rates each flagged query by the share of its clicks that the leading page receives: High under 65%, Medium from 65% to under 90%, and Low at 90% or more. A Low rating means one page clearly wins and the others appear now and then; a High rating means clicks are split with no clear winner. Flagged queries are listed High first, then by total impressions.",
        ],
        how: [
          "Export query and page data together from Search Console (see the next section), or keep the sample rows already in the box.",
          "Upload the file under CSV with query and page columns, or paste the rows under Or paste the rows. Commas, tabs and semicolons all work as separators.",
          "Set Ignore pages with fewer impressions than (10 by default) to drop rows with almost no impressions.",
          "Press Check for cannibalization and read the tiles Queries checked, With 2+ pages and High severity, then the verdict.",
          "Work through the table Queries with more than one page from the top, and download cannibalization.csv to keep it.",
        ],
        sections: [
          {
            h: "How do you get query and page data together from Search Console?",
            p: [
              "A Performance report export from the Search Console interface puts Queries, Pages and the other tabs in separate sheets or CSV files, so it does not say which page appeared for which query. Four routes give both in the same rows:",
            ],
            list: [
              "The Search Console API: call searchanalytics.query with the dimensions query and page. Google's API reference says rowLimit runs from 1 to 25,000 rows per request (1,000 by default) and that the API does not guarantee to return all rows, only the top ones.",
              "A tool built on the API, such as the Search Console connector in Looker Studio or a spreadsheet add-on, with query and page chosen as dimensions.",
              "Search Console bulk data export to BigQuery: its searchdata_url_impression table holds the query and the URL in the same rows. Anonymized queries are blank there, and the checker skips rows with no query.",
              "One page at a time: in the Performance report, filter by a page, export its queries, add a page column, and repeat for each page you want to compare before combining the rows.",
            ],
          },
          {
            h: "What does the Keyword Cannibalization Checker find in the sample data?",
            p: ["The sample rows hold 6 rows for 3 queries on example.com. Pressing Check for cannibalization gives Queries checked 3, With 2+ pages 2 and High severity 0, with the verdict Minor overlap:"],
            list: [
              "leather wallet: the /wallets/ page has 120 of the query's 165 clicks (72.7%) and the guide /blog/best-leather-wallets/ has 45, so severity is Medium. The two pages have 6,300 impressions between them, at average positions 6.2 and 9.8.",
              "leather care: /blog/leather-care/ has 60 of 75 clicks (80%), /blog/clean-leather/ has 12 and /care-kit/ has 3, so severity is also Medium. leather care is listed second because it has fewer impressions (1,750).",
              "slim card holder appears with one page only, so it is not flagged.",
              "In both flagged queries, pages other than the leader take 20% or more of the clicks, which is worth a look even without a High rating.",
            ],
          },
          {
            h: "How do you fix keyword cannibalization?",
            p: ["Start by deciding which page should rank for the query, then choose one of these fixes:"],
            list: [
              "Merge: if the pages answer the same question, move the useful content of the weaker page into the stronger one and add a permanent (301) redirect. Google Search Central's page on redirects says the indexing pipeline uses a permanent redirect as a signal that the redirect target should be canonical.",
              "Differentiate: if the pages serve different intents, such as a product page and a guide, rewrite each one for its own intent and change titles and headings so they stop chasing the same wording.",
              "Point internal links that use the query as anchor text at the chosen page.",
              "Leave it: a product page and a guide that both rank can be a good result. A Low rating, or two pages that hold steady positions on page one, often needs no change.",
            ],
          },
          {
            h: "What are the limits of the Keyword Cannibalization Checker?",
            p: ["The Keyword Cannibalization Checker works only from the rows you give it. It has these limits:"],
            list: [
              "Page addresses must match exactly. http and https, a missing trailing slash or a #fragment turn one page into two entries, which can show up as a High conflict. Clean the addresses first if the export mixes forms.",
              "A query with no clicks on any page is rated High, because the leading page's share of clicks counts as 0. Judge zero-click queries by impressions and position instead.",
              "Without an impressions column the minimum impressions filter is skipped, and without a clicks column every flagged query is rated High.",
              "Search Console data is incomplete by design: the API returns top rows rather than every row, so rare queries can be missing.",
              "Queries are grouped by exact text after lowercasing, so leather wallet and leather wallets are separate queries.",
              "The table shows at most 300 flagged queries and 1,200 page rows.",
            ],
          },
        ],
        faq: [
          ["Is it bad when two of my pages rank for one query?", "Not necessarily. Holding two positions can be a good result. It is a problem when the pages swap places, both sit low, or the wrong page outranks the right one."],
          ["What do the High, Medium and Low ratings mean?", "They describe how a query's clicks are split between your pages. High: the leading page gets under 65% of the clicks. Medium: 65% to under 90%. Low: 90% or more, so one page clearly wins."],
          ["Where do I get query and page data together?", "From the Search Console API with query and page as dimensions, or from a tool built on it, such as Looker Studio's Search Console connector. The Performance report export in the Search Console interface lists queries and pages in separate tables."],
          ["Does my Search Console data leave my computer?", "No. The Keyword Cannibalization Checker runs in your browser, and the uploaded file or pasted rows are not sent to Passive Array's server."],
          ["How is this different from the Search Console Export Analyzer?", "The Search Console Export Analyzer reads the standard Queries.csv export to find striking-distance keywords and low click-through queries. The Keyword Cannibalization Checker needs query and page in the same rows, which the standard export does not have, and answers a different question: which queries more than one of your pages compete for."],
        ],
      },
    },
    {
      slug: "seed-keyword-generator", name: "Seed Keyword Generator", kind: "AI", button: "Generate seed keywords",
      lead: "Get seed keywords for any niche in topic groups, such as buying, comparing, learning and problems, to start keyword research. No search volumes. Free, no sign-up.",
      fields: [{ id: "niche", label: "Niche, product or business", type: "text", placeholder: "e.g. handmade leather wallets", half: true }, { id: "audience", label: "Audience", hint: "optional", type: "text", placeholder: "e.g. men buying gifts", half: true }],
      test: { niche: "handmade leather wallets" },
      run: function (v, ctx) {
        var niche = v.niche.replace(/\s+/g, " ").trim().toLowerCase();
        if (!niche) throw new Error("Describe your niche, product or business.");
        var T = [["Core terms", [niche, niche + " online", niche + " shop", niche + " brands", "custom " + niche, niche + " for sale"]], ["Buying", ["buy " + niche, niche + " price", "cheap " + niche, niche + " deals", niche + " near me", "where to buy " + niche]], ["Comparing", ["best " + niche, niche + " reviews", "top rated " + niche, niche + " vs", niche + " alternatives", "is " + niche + " worth it"]], ["Learning", ["what is " + niche, "how to choose " + niche, "types of " + niche, niche + " guide", niche + " for beginners", "how to use " + niche]], ["Problems and care", [niche + " problems", "how to fix " + niche, "how to clean " + niche, niche + " maintenance", "how long do " + niche + " last", niche + " mistakes"]], ["Ideas and audiences", [niche + " ideas", niche + " gift", niche + " for men", niche + " for women", niche + " for small business", niche + " trends"]]];
        return ctx.ai("seo_seed_keywords", { niche: niche, audience: v.audience.trim() }).then(function (ai) {
          var groups = ai && Array.isArray(ai.groups) && ai.groups.length ? ai.groups.map(function (g) { return [String(g.topic || "Topic"), (g.keywords || []).map(String).filter(Boolean)]; }).filter(function (g) { return g[1].length; }) : T, rows = [];
          groups.forEach(function (g) { g[1].forEach(function (k) { rows.push([g[0], k]); }); });
          return [
            { stats: [["Topic groups", groups.length], ["Seed keywords", rows.length]] },
            { title: "Seed keywords for " + niche, csv: "seed-keywords.csv", table: { head: ["Topic", "Seed keyword"], rows: rows } },
            { title: "Plain list", code: rows.map(function (r) { return r[1]; }).join("\n"), download: "seed-keywords.txt" },
            { note: (ai ? "Suggested by AI." : "Built from common search patterns, so some lines will read awkwardly for your niche; drop those.") + " These are starting points, not validated keywords. Run the promising ones through the autocomplete and alphabet soup tools to see what people really type." },
          ];
        });
      },
      guideUpdated: "December 2026 against the tool's built-in templates and AI instructions, and Google Ads Help on Keyword Planner",
      guide: {
        about: [
          "The Seed Keyword Generator from Passive Array is a free tool, with no sign-up, that turns a niche, product or business into a list of seed keywords grouped by topic. Seed keywords are the short, broad phrases that keyword research starts from: you expand each seed in a suggestion or volume tool to find the longer phrases people search. The Seed Keyword Generator gives you a wide first set, so your research does not start from one angle only.",
          "The Seed Keyword Generator works in two ways. When Passive Array's AI service is available, an Anthropic Claude model writes 6 to 8 topic groups for your niche and audience, each with 6 to 8 phrases of 2 to 5 words that mix informational, commercial and comparison searches. Otherwise the tool fills built-in templates: 6 groups (Core terms, Buying, Comparing, Learning, Problems and care, Ideas and audiences) with 6 phrases each, 36 seed keywords in all. The note under the results says which way was used: Suggested by AI, or Built from common search patterns.",
          "The Seed Keyword Generator makes no search volume lookups. Every phrase is a suggestion of what people might type, not a measured search, and the AI is told not to include volumes or any numbers. Check each seed in a suggestion tool or a volume source before you build pages around it.",
        ],
        how: [
          "Describe your Niche, product or business in two to five words, such as handmade leather wallets.",
          "Optionally add an Audience, such as men buying gifts. Only the AI version uses the Audience box; the templates ignore it.",
          "Press Generate seed keywords, or Try an example to fill in handmade leather wallets and run it.",
          "Read the tiles: Topic groups and Seed keywords (the number of phrases).",
          "Scan the table, where each row shows a Topic and a Seed keyword, and strike out phrases that do not fit what you sell or write about.",
          "Download the CSV to keep the topic of each phrase, or download the Plain list as a text file with one seed keyword per line.",
        ],
        sections: [
          {
            h: "What is a seed keyword?",
            p: [
              "A seed keyword is a short, broad search phrase, usually one to three words, that names a product, topic or problem without extra modifiers, such as leather wallet. Keyword research tools expand a seed into longer phrases by adding words, so leather wallet leads to slim leather wallet for men or how to clean a leather wallet.",
              "A good seed uses the words a customer would type, not internal jargon or product codes. Seeds matter because every expansion tool can only return phrases that contain or relate to the seed you give it: a narrow set of seeds gives a narrow keyword list, however good the tool is.",
            ],
          },
          {
            h: "What does the Seed Keyword Generator return without AI?",
            p: ["Without AI, the Seed Keyword Generator puts your niche, in lowercase, into 36 fixed patterns in six groups. For the niche handmade leather wallets, the groups contain:"],
            list: [
              "Core terms: the niche itself, plus online, shop, brands, for sale, and custom in front.",
              "Buying: buy, price, cheap, deals, near me and where to buy, such as buy handmade leather wallets.",
              "Comparing: best, reviews, top rated, vs, alternatives and is it worth it, such as best handmade leather wallets.",
              "Learning: what is, how to choose, types of, guide, for beginners and how to use.",
              "Problems and care: problems, how to fix, how to clean, maintenance, how long do they last and mistakes.",
              "Ideas and audiences: ideas, gift, for men, for women, for small business and trends.",
              "Some template lines read awkwardly for some niches, such as handmade leather wallets vs, which ends at vs, or near me for a business that sells only online. The note under the results says to drop those.",
            ],
          },
          {
            h: "How do you turn seed keywords into a keyword list?",
            p: ["Seed keywords from the Seed Keyword Generator are guesses until they are checked. Expand and check them in four passes:"],
            list: [
              "Run the strongest seeds through the Google Autocomplete Keyword Tool and the Alphabet Soup Keyword Tool to collect the longer phrases people really type, and through the Question Keyword Generator to collect questions.",
              "Clean the combined list with the Keyword List Cleaner, which removes duplicates and filters lines you do not want.",
              "Group the phrases by the need behind them with the Keyword Grouper, so one page serves one group.",
              "Check demand for the groups you plan to write with a volume source, such as Keyword Planner in Google Ads, and with the impressions your pages already earn in Google Search Console.",
            ],
          },
          {
            h: "Does the Seed Keyword Generator show search volume?",
            p: [
              "No. The Seed Keyword Generator makes no search volume lookups, in the AI version or the template version, and shows no keyword difficulty or cost per click. A phrase in the list is a starting point, not proof that anyone searches it.",
              "For volume estimates, Google's own source is Keyword Planner in Google Ads. Google Ads Help says Keyword Planner shows \"estimates on the number of searches a keyword gets each month\" and finds ideas from \"words related to your products or services\" or from a website. Google Ads Help also says you must complete account setup, including billing information, to use Get ideas for new keywords.",
            ],
          },
          {
            h: "What can the Seed Keyword Generator not do?",
            p: ["The Seed Keyword Generator produces candidate phrases from patterns or from an AI model; it does not read search data. Its limits:"],
            list: [
              "No search volumes, trends or rankings, and no proof that a phrase is searched.",
              "AI results change from run to run and can include phrases nobody types. The templates always give the same 36 patterns.",
              "The templates ignore the Audience box and treat the niche as one block of text, so a long or unusual niche gives clumsy phrases.",
              "The template words are English, and the AI instructions name no language or country, so for other markets check that the phrases match the words your customers use.",
              "The niche and audience are sent to Passive Array's server, and to Anthropic when the AI version runs, to write the list. Do not type confidential product names.",
            ],
          },
        ],
        faq: [
          ["What makes a good seed keyword?", "A good seed keyword is short, usually one to three words, and names a product, problem or topic in the words a customer would use, such as leather wallet rather than an internal product code. It should be broad enough for expansion tools to return many longer phrases."],
          ["How many seed keywords do I need?", "Ten to thirty seed keywords cover most niches, as long as they spread across different angles, such as buying, comparing, learning and problems. Twenty seeds on the same angle return many of the same suggestions."],
          ["Where else can I find seed keywords?", "Look at the queries in your Google Search Console Performance report, competitors' menus and page titles, customer emails and reviews, and the questions your sales or support team hears. Add them to the list from the Seed Keyword Generator."],
          ["Does the Audience box change the results?", "Only in the AI version, where the Audience, such as men buying gifts, is sent with the niche so the model can write phrases for that group. The built-in templates ignore the Audience box and always use the same 36 patterns."],
          ["Are the seed keywords from the Seed Keyword Generator real searches?", "Not necessarily. The template phrases are fixed patterns and the AI phrases are the model's suggestions; neither is checked against search data. Run the seeds through an autocomplete tool to see which phrases people really type."],
        ],
      },
    },
    {
      slug: "google-trends-comparison", name: "Google Trends Comparison Builder", kind: "C",
      lead: "Build a Google Trends comparison link for up to five search terms, with the country, time range and search type set. Free, runs in your browser.",
      fields: [{ id: "terms", label: "Search terms", hint: "one per line, up to five", type: "textarea", rows: 4, value: "leather wallet\ncard holder\nmoney clip" }, { id: "geo", label: "Country", type: "select", half: true, value: "", options: [["", "Worldwide"]].concat(GL.map(function (g) { return [g[0].toUpperCase(), g[1]]; })) }, { id: "date", label: "Time range", type: "select", half: true, value: "today 12-m", options: [["now 7-d", "Past 7 days"], ["today 1-m", "Past 30 days"], ["today 3-m", "Past 90 days"], ["today 12-m", "Past 12 months"], ["today 5-y", "Past 5 years"], ["all", "2004 to now"]] }, { id: "prop", label: "Search type", type: "select", half: true, value: "", options: [["", "Web search"], ["images", "Image search"], ["news", "News search"], ["froogle", "Google Shopping"], ["youtube", "YouTube search"]] }],
      run: function (v) {
        var T = kwList(v.terms);
        if (!T.length) return { note: "Add at least one search term." };
        var over = T.length > 5; T = T.slice(0, 5);
        var build = function (list) { return "https://trends.google.com/trends/explore?q=" + list.map(encodeURIComponent).join(",") + (v.geo ? "&geo=" + v.geo : "") + "&date=" + encodeURIComponent(v.date) + (v.prop ? "&gprop=" + v.prop : ""); }, url = build(T);
        return [
          over ? { verdict: ["warn", "Five at most", "Google Trends compares up to five terms. The first five are used."] } : null,
          { title: "Comparison link", code: url },
          { html: '<p><a class="btn" href="' + PA.esc(url) + '" target="_blank" rel="noopener">Open in Google Trends</a></p>' },
          { title: "Each term on its own", table: { head: ["Term", "Link"], rows: T.map(function (t) { return [t, { href: build([t]), text: "Open" }]; }) } },
          { note: "Google Trends shows relative interest on a scale of 0 to 100, where 100 is the peak for the terms and period chosen. It does not show search volumes. To put the chart on your own site, open the link and use the embed option on the chart." },
        ];
      },
      guideUpdated: "December 2026 against Google Trends Help on comparing search terms, the Google Trends data FAQ and Google Trends Help on embedding charts",
      guide: {
        about: [
          "The Google Trends Comparison Builder is a free tool, with no sign-up, that turns up to five search terms into one Google Trends Explore link, with the country, time range and search type already set. The builder writes the link as you type and shows a Comparison link to copy, an Open in Google Trends button, and an Each term on its own table with a separate link for every term. The chart itself opens on Google Trends.",
          "The Google Trends Comparison Builder runs in your browser, so Passive Array's server receives nothing you type. Your terms reach Google only when you open one of the links.",
          "The Google Trends Comparison Builder makes a Google Trends link with your country, time range and search type already set, by writing each setting into the address: the terms go into q, separated by commas, the country code into geo, the time range into date and the search type into gprop. Worldwide leaves geo out of the address, and Web search leaves gprop out. For leather wallet and card holder in the United States over the past 5 years on YouTube search, the builder writes https://trends.google.com/trends/explore?q=leather%20wallet,card%20holder&geo=US&date=today%205-y&gprop=youtube. The builder offers Worldwide plus 22 countries, six time ranges from Past 7 days to 2004 to now, and five search types: Web search, Image search, News search, Google Shopping and YouTube search. Extra spaces inside a term are collapsed, an exact repeat of a term is dropped, and only the first five terms are used.",
        ],
        how: [
          "Type up to five search terms, one per line, in the Search terms box of the Google Trends Comparison Builder. The box opens with leather wallet, card holder and money clip as an example.",
          "Pick a Country, or leave it on Worldwide.",
          "Pick a Time range. Past 12 months is the default.",
          "Pick a Search type: Web search, Image search, News search, Google Shopping or YouTube search.",
          "Copy the Comparison link, or press Open in Google Trends to see the chart in a new tab.",
          "Use the Each term on its own table to open a separate chart for any single term.",
        ],
        sections: [
          {
            h: "How do you read a Google Trends comparison chart?",
            p: [
              "A Google Trends comparison chart shows relative search interest on a scale of 0 to 100, where 100 is the highest point reached by any of the compared terms in the chosen country and time range. Google's Trends data FAQ (checked December 2026) says each data point is divided by the total searches of the geography and time range it represents, and the results are then scaled from 0 to 100. A value of 50 therefore means half the peak interest in that chart, not 50 searches.",
              "The shared scale means a popular term can flatten a smaller one into a line near zero. The Each term on its own links in the Google Trends Comparison Builder open one chart per term, scaled to that term's own peak, so you can see the shape of a small term's demand, such as a yearly season, even when a bigger term dominates the comparison. Compare heights only inside one chart: values from two different charts sit on different scales.",
            ],
          },
          {
            h: "Should you compare search terms or topics in Google Trends?",
            p: [
              "Compare topics in Google Trends when Trends offers one for every item, and compare search terms only with other search terms. A search term matches the words typed, in your chosen language; a topic, in Google's words, is \"a group of terms that share the same concept in any language\". Google News Initiative's Trends lesson says topics \"are generally considered to be more reliable\" and advises comparing topics with topics and search terms with search terms.",
              "The Google Trends Comparison Builder sends plain search terms, so its link opens a search term comparison. To switch an item to a topic, pick the topic from the drop-down under the search box on Google Trends after the chart opens. Google's help page on comparing terms adds that a term in quotation marks matches that exact phrase, while a term without quotes matches searches containing each word in any order.",
            ],
          },
          {
            h: "Which time range and search type should you choose?",
            p: [
              "In the Google Trends Comparison Builder, choose Past 5 years or 2004 to now to see yearly seasons, and pick Web search, Image search, News search, Google Shopping or YouTube search in the Search type menu to compare interest inside that Google service. Each search type is its own chart: a YouTube search comparison shows interest in YouTube searches, not web searches, so keep every term in one comparison on the same search type.",
            ],
            list: [
              "Past 7 days: the latest spikes, such as news or a launch. Google's Trends data FAQ says charts of 7 days or shorter use your local time zone, typically with hourly data.",
              "Past 30 days, Past 90 days and Past 12 months: current demand. The FAQ says charts of 30 days or longer use Coordinated Universal Time (UTC), which applies when the data has a granularity of one day, one week or one month.",
              "Past 5 years and 2004 to now: yearly seasons and long-term growth or decline. One year of data cannot tell a season from a one-off spike.",
              "Image search, News search and YouTube search: interest inside those Google services instead of general web search, for visual products, news topics and video ideas.",
              "Google Shopping: product searches, for comparing product names before writing a listing.",
            ],
          },
          {
            h: "How many terms can Google Trends compare?",
            p: [
              "Google Trends can compare up to 8 groups of terms at once, with up to 50 terms in each group: the Google Trends Help page on comparing search terms (support.google.com/trends/answer/4359550, checked December 2026) says \"Compare up to 8 groups of terms at once and up to 50 terms in each group.\" Terms combined with the + key count as one group, as in Google's example that joins the Japanese and English words for cat. The Google Trends Comparison Builder puts up to five terms in one link and uses only the first five if you enter more. The Google News Initiative's Trends lesson gives a different figure, \"up to five topics or terms\", so check the current help page when the two disagree.",
              "To compare more than five keywords in Google Trends, open the Google Trends Comparison Builder link and add terms in the Compare box on Google Trends (Google's help page also calls it the Composer box), which the help page says takes up to 8 groups, or run several comparisons that share one reference term. For the reference-term method, compare terms A, B, C, D and a reference term R in one chart, and terms E, F, G, H and R in a second chart, with the same country, time range and search type. Divide each term's value by R's value at the same point in the same chart: the ratios from both charts then sit on one shared scale. Each chart is sampled separately, so ratios linked through a reference term are approximate, and a reference term with steady, mid-sized interest works better than one near 0 or one that spikes.",
            ],
          },
          {
            h: "What are the limits of the Google Trends Comparison Builder?",
            p: [
              "The main limits of the Google Trends Comparison Builder are Google Trends' own: no search volume, zeros for small terms, sampled and noisy data, and one country with six preset time ranges per link. The builder only writes the link, and every number comes from Google Trends (limits from Google's Trends data FAQ, checked December 2026, unless another source is named):",
            ],
            list: [
              "No search volume: Trends shows relative interest, not search counts. For volumes, Google Ads Help says Keyword Planner shows \"estimates on the number of searches a keyword gets each month\".",
              "Zeros and filtered searches: low-volume terms appear as 0, repeated searches from the same person over a short period are removed, and queries with apostrophes or other special characters are filtered out, so type a term without its apostrophe.",
              "Sampling and noise: Trends uses a sample of Google searches and adds small random noise to protect privacy. The noise is most visible on terms with little interest, so a one-off spike on a small term may not be real.",
              "Searches by Google products: the FAQ filters out \"Searches made by Google products and services: This includes internal searches made by AI Mode and AI Overviews.\" The same FAQ says Trends data reflects searches people make on Google every day.",
              "Not a poll: Google says Trends \"is not a scientific poll\"; treat a comparison as one data point among others.",
              "Preset settings: the builder sets one country for all terms and offers six preset time ranges, with no custom dates. Change these with the filters on Google Trends after the link opens.",
              "Address format: the link follows the current Google Trends Explore address. If Google changes that format, check that the filters on the opened page match your settings.",
            ],
          },
        ],
        faq: [
          ["Does Google Trends show search volume?", "No. Google Trends shows an index from 0 to 100, relative to the highest point in the chart for the country and time range chosen, not absolute search counts. Use it to compare terms and spot seasons. For estimates of how often a keyword is searched, use Keyword Planner in Google Ads: Google Ads Help says it shows \"estimates on the number of searches a keyword gets each month\", so treat its figures as estimates, not exact counts. Keyword Planner needs a Google Ads account with billing information entered."],
          ["Why does my term show 0 in Google Trends?", "Google Trends shows 0 for a term with too little search volume, because it only shows data for popular terms. Widen the time range, switch the country to Worldwide, try a more common wording, or remove any apostrophe, because Trends filters out queries with apostrophes and other special characters."],
          ["Can I compare one term across two countries?", "Yes, on Google Trends itself, but not inside one Google Trends Comparison Builder link, because the builder sets one country for every term. Open the link, then use Change filters next to each term on Google Trends to give it a different country or region, as Google's help page on comparing terms describes."],
          ["How do I embed a Google Trends chart on my website?", "To embed a Google Trends chart on your website, open the comparison in Google Trends, click the Embed icon in the top right of the chart, copy the HTML code, and paste it into the body of your webpage. Google's help page on exporting, embedding and citing Trends data (checked December 2026) gives these steps and notes that the embed feature is not available for all charts. The same page shows how to download a chart as a CSV file with the Download button, and asks you to credit reused data, for example \"Data source: Google Trends\". The Google Trends Comparison Builder has no embed code of its own; it builds the link that opens the chart."],
          ["How is Google Trends different from Google autocomplete?", "Google Trends measures relative search interest over time, while Google autocomplete predicts a search as you type it. Google's Trends data FAQ says autocomplete is subject to Google's removal policies and algorithmic filtering, so it should not be taken as always reflecting the most popular searches. Find wording with an autocomplete tool, such as Passive Array's Google Autocomplete Keyword Tool or Comparison Keyword Finder, then compare the best phrases in the Google Trends Comparison Builder."],
        ],
      },
    },
  ]);
})(typeof module === "object" && module.exports ? require("../kit.js") : window.PA);
