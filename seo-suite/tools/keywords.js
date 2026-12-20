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
      lead: "Find the searches Google suggests for a seed keyword, by country and language. Free, with no sign-up.",
      qs: function (s) { return [s, s + " ", s + " for", s + " with", s + " vs", "best " + s, "how to " + s, s + " near"]; },
      guideUpdated: "December 2026 against Google Search Help on how autocomplete predictions work, Google Trends Help on how Trends data is normalised, and Google Ads Help on Keyword Planner",
      guide: {
        about: [
          "Google autocomplete is the list of predictions that drops down as you type in the search box. Google's own help page says those predictions reflect real searches that have been done on Google, which makes them a direct, free view of the words people actually use. This tool takes your seed keyword, sends it and a set of variations to Google's suggestion endpoint, and gathers every prediction into one deduplicated list you can copy or download.",
          "The variations are fixed. Alongside the seed on its own, the tool asks for the seed followed by for, with, vs and near, and for the seed with best and how to placed in front of it. Your Country and Language choices are sent with every request, and the table records which variation produced each keyword.",
          "What comes back is wording, not numbers. Google names the language of the query, the location it comes from, trending interest and, for signed-in users, their past searches as the factors behind predictions, and says autocomplete does not simply display the most common queries on a topic. The list tells you how people phrase a subject, and nothing about how many of them search for each phrase.",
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
            h: "How to read the suggestion list",
            p: [
              "Each row is one prediction. Words counts its length, and Found by typing shows the variation that produced it, which hints at what the searcher wants: rows from how to tend to be tasks and questions, rows from best and vs come from people weighing options, and rows from near carry local intent.",
              "Duplicates are merged and the seed itself is dropped, so a keyword that several variations return is listed once, under the first variation that found it. Within each variation, rows keep the order Google sent them in. That order is Google's choice of what to show, and it should not be read as a ranking by search volume.",
              "Our server asks Google without being signed in to any account, so nobody's personal search history shapes the list. Language and location are separate factors, so changing Country or Language and running the same seed again is a quick way to see how phrasing differs between markets.",
            ],
          },
          {
            h: "Turning predictions into a content plan",
            p: ["A raw list of predictions is a starting point. A plan you can write from takes a few passes:"],
            list: [
              "Strike out rows that are off topic, brand names you cannot serve and places you do not cover.",
              "Group what remains by the need behind it. Predictions that differ by a word or two, such as small standing desk and standing desk for small spaces, usually belong on one page.",
              "Give each group one page, and use the most natural phrasing in the group for its title and main heading.",
              "Turn how to and question rows into subheadings, each with a direct answer in the first sentence beneath it.",
              "Check demand before you invest heavily. A prediction shows that people search for a phrase, not that many of them do.",
            ],
          },
          {
            h: "Autocomplete suggestions are not search volumes",
            p: [
              "Nothing on this page, or anywhere on this site, publishes estimated search volumes. Google's help page goes further and says autocomplete should not be compared with Google Trends, the tool Google offers for researching how popular searches are over time. Trends itself scales its data from 0 to 100 relative to all searches, so it gives proportions rather than counts. The Google Trends Comparison Builder in this toolkit sets up a Trends comparison of up to five terms for you.",
              "Google Ads' Keyword Planner shows estimates of monthly searches for keywords. Third party tools sell estimates of their own. Whichever you use, treat the figure as an estimate and check it against the impressions your pages actually earn in Search Console. Google also removes predictions that break its autocomplete policies, such as violent, hateful or sexually explicit ones, so a sensitive topic can return a short or empty list whatever its real interest.",
            ],
          },
        ],
        faq: [
          ["Where do the suggestions come from?", "From Google's suggestion endpoint at suggestqueries.google.com, which our server queries once for each variation of your seed. Google says its predictions reflect real searches and are shaped by language, location and trending interest."],
          ["Why is there no search volume?", "Autocomplete carries none, and Google says it does not simply show the most common queries. Use this list for ideas and phrasing. For volume estimates, Google's own source is Keyword Planner in Google Ads."],
          ["How do I get more keywords from one seed?", "Run the Alphabet Soup Keyword Tool, which adds each letter from a to z after your seed and can also query YouTube, Bing or DuckDuckGo. The Question Keyword Generator puts question words such as how, what, why and can in front of it. A more specific seed opens up a different set of predictions too."],
          ["Why do I see different predictions in my own browser?", "Google can personalise predictions for signed-in users from their own activity, and your location plays a part. Our server asks without an account and with the country you chose, so the two lists can differ."],
          ["Why does a seed return no suggestions?", "The phrase may be too long or too rare for Google to hold predictions for it, or it touches a topic where Google's policies remove them. Shorten the seed to its core words and try again. If the tool says the suggestion source did not answer, wait a moment and retry."],
        ],
      },
    }),
    sugTool({
      slug: "bing-keyword-suggestions", name: "Bing Keyword Suggestions", engine: "bing", label: "Bing suggestions", fields: [],
      lead: "See the searches Bing suggests for a seed keyword. Useful for Microsoft Ads and for ideas Google does not show.",
      qs: function (s) { return [s, s + " ", s + " for", s + " with", s + " vs", "best " + s, "how to " + s]; },
      guide: {
        about: [
          "Bing has its own autocomplete, built from searches made on Bing, in Windows and in Microsoft's other products. Its users skew towards desktop and work computers, so its suggestions often differ from Google's and surface phrases you would otherwise miss. This tool collects Bing's suggestions for your seed and a few variations.",
          "The ideas are worth having even if you only care about Google. They are also the natural starting list for a Microsoft Advertising campaign.",
        ],
        faq: [
          ["Is Bing keyword research worth doing?", "Yes, for two reasons: Bing sends real traffic in many markets, and its suggestions add ideas that Google's list does not include."],
          ["Do Bing suggestions apply to Copilot?", "Copilot's search answers are grounded in Bing's index, so pages that do well in Bing are the ones it can draw on. The suggestions themselves describe typed searches."],
          ["Can I choose a country?", "Bing's suggestion service follows its default market here. For market-specific ideas, add the country or city to the seed."],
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
      lead: "See the searches DuckDuckGo suggests for a seed keyword, as another source of keyword ideas.",
      qs: function (s) { return [s, s + " ", s + " for", s + " with", s + " vs", "best " + s, "how to " + s]; },
      guide: {
        about: [
          "DuckDuckGo does not personalise results or track its users, and its autocomplete reflects that: the suggestions are the same for everyone. That makes them a neutral second opinion beside Google's list, free from the influence of your own search history and location.",
          "This tool collects DuckDuckGo's suggestions for your seed keyword and a few variations into a single list you can copy or download.",
        ],
        faq: [
          ["Why check DuckDuckGo as well as Google?", "Each engine builds suggestions from its own users, so the lists overlap but are not identical. A second source adds phrases and confirms the common ones."],
          ["Where do DuckDuckGo results come from?", "It combines its own crawler with results from partners, mainly Bing. Ranking well in Bing generally helps visibility in DuckDuckGo."],
          ["Are the suggestions the same in every country?", "They are not personalised. Wording still varies by language, so type the seed in the language you are targeting."],
        ],
      },
    }),
    sugTool({
      slug: "app-store-keyword-suggestions", name: "App Store Keyword Suggestions", engine: "appstore", label: "App Store results", fields: [F_GL], testQ: "habit tracker",
      seed: { label: "App keyword", placeholder: "e.g. habit tracker" }, button: "Search the App Store",
      lead: "See which app names the App Store returns for a keyword, to find the terms competing apps use in their titles.",
      qs: function (s) { return [s]; },
      note: "These are the names of apps the App Store returns for the search, in order, not typed-search suggestions.",
      guide: {
        about: [
          "In the App Store, the words in an app's name and subtitle weigh heavily in search. Looking at the names of the apps that already rank for a keyword shows which terms competitors consider worth their limited title space. This tool runs your keyword through Apple's public search and lists the app names it returns, for the country you choose.",
          "Apple does not offer a free feed of typed-search suggestions, so this is a view of the competition for a term instead: who ranks, and what words they lead with.",
        ],
        faq: [
          ["How do I choose App Store keywords?", "Pick terms that describe what the app does, that people would type, and where the top results are not all dominant brands. Put the strongest in the name and subtitle."],
          ["Does this cover Google Play?", "No. It queries Apple's App Store. Google Play indexes the full description as well, so keyword work there is closer to web SEO."],
          ["Why do results differ by country?", "Each country has its own storefront with its own apps and rankings. Check every market you publish in."],
        ],
      },
    }),
    sugTool({
      slug: "question-keyword-generator", name: "Question Keyword Generator", engine: "google", label: "Question keywords", button: "Find questions",
      lead: "Find the questions people ask about a topic, from Google's suggestions for who, what, why, how, can and more.",
      qs: function (s) { return ["how " + s, "how to " + s, "what " + s, "what is " + s, "why " + s, "when " + s, "where " + s, "who " + s, "which " + s, "can " + s, "does " + s, "is " + s, "are " + s, "should " + s, "will " + s, s + " how", s + " what", s + " why"]; },
      guide: {
        about: [
          "Questions are some of the most useful keywords to find. They tell you exactly what a searcher wants to know, they make natural headings, and a clear answer placed under one can be quoted in featured snippets and AI answers. This tool puts question words in front of your topic and collects the completions Google suggests for each.",
          "Use the output as an outline. Group related questions, answer each in the first sentence or two under its heading, and then give the detail.",
        ],
        faq: [
          ["How should I use question keywords?", "Turn the important ones into headings and answer each directly beneath. Collect the smaller ones into a FAQ section at the end of the page."],
          ["Is this the same as People Also Ask?", "No. These come from autocomplete, which shows what people type. People Also Ask boxes are generated by Google for a results page. The two overlap heavily."],
          ["Why are some results not questions?", "Autocomplete completes whatever is typed, so a prefix such as \"is\" sometimes returns statements. Skip those lines."],
        ],
      },
    }),
    sugTool({
      slug: "alphabet-soup-keyword-tool", name: "Alphabet Soup Keyword Tool", label: "A to Z suggestions", button: "Run A to Z",
      fields: [{ id: "engine", label: "Search engine", type: "select", half: true, value: "google", options: [["google", "Google"], ["youtube", "YouTube"], ["bing", "Bing"], ["ddg", "DuckDuckGo"]] }, F_GL, F_HL],
      engine: function (v) { return v.engine || "google"; },
      lead: "Expand a seed keyword with every letter from a to z and collect all the autocomplete suggestions in one list.",
      qs: function (s) { return [s].concat(AZ.map(function (l) { return s + " " + l; })); },
      guide: {
        about: [
          "The alphabet soup method is the oldest trick in keyword research: type your keyword followed by a, then b, then c, and note what the search box suggests each time. It reaches far more suggestions than the seed alone, because each letter unlocks a different set of completions. This tool does all 26 letters in one run.",
          "A single seed typically returns a few hundred phrases. Download the list, then narrow it with the cleaner, grouper and intent classifier in this toolkit.",
        ],
        faq: [
          ["How many keywords will I get?", "Up to about ten per letter, so often 150 to 250 unique phrases for a common seed. Rare seeds return fewer."],
          ["Can I use it for YouTube?", "Yes. Choose YouTube as the engine to see what people type into YouTube's search box, which is useful for video titles and topics."],
          ["What should I do with such a long list?", "Remove the irrelevant lines, group what remains by topic, and map each group to one page. One page should target one group, not one keyword."],
        ],
      },
    }),
    sugTool({
      slug: "comparison-keyword-finder", name: "Comparison Keyword Finder", engine: "google", label: "Comparison keywords", button: "Find comparisons", testQ: "notion",
      seed: { label: "Product, brand or topic", placeholder: "e.g. notion" },
      lead: "Find the vs, alternative and or searches people make about a product or brand.",
      qs: function (s) { return [s + " vs", s + " vs ", s + " versus", s + " or", s + " alternative", s + " alternatives", "alternatives to " + s, s + " like", "apps like " + s, s + " without", s + " compared to", s + " better than", "is " + s + " better than", s + " competitors"]; },
      guide: {
        about: [
          "Someone who searches for one product against another is close to a decision. Comparison keywords, such as \"A vs B\", \"alternatives to A\" and \"A or B\", reveal which rivals buyers weigh you against and which products they consider substitutes. This tool asks Google's autocomplete for each of those patterns and lists what it suggests.",
          "The results are a ready plan for comparison pages. They also show who your real competitors are in searchers' minds, which is not always who you expect.",
        ],
        faq: [
          ["Should I write a page for every comparison?", "Write pages for the comparisons that matter to your buyers and where you can be fair and specific. A thin page for every pairing helps nobody."],
          ["Can I target a competitor's brand name?", "Yes, comparison and alternative pages are legitimate and common. Keep claims accurate and current, and do not imply an affiliation."],
          ["What does a \"without\" search tell me?", "It shows a feature or drawback people want to avoid, for example \"crm without contract\". That is often a strong angle for your own page."],
        ],
      },
    }),
    {
      slug: "wikipedia-topic-finder", name: "Wikipedia Topic Finder", kind: "A", button: "Find topics",
      lead: "Map the subtopics and related entities for any subject, using the structure of its Wikipedia article.",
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
      guide: {
        about: [
          "A Wikipedia article is a map of a subject made by many editors: its sections are the subtopics, and its links are the related people, things and concepts. Search engines model topics in much the same way, as entities and the relationships between them. This tool pulls that map for any topic so you can see what a complete treatment includes.",
          "Use it when planning content. The section list shows the angles to cover, and the linked articles suggest related terms and supporting pages for a topic cluster.",
        ],
        faq: [
          ["What is an entity in SEO?", "A distinct thing a search engine can identify: a person, company, place, product or concept. Pages that clearly connect related entities are easier for search engines to understand."],
          ["Should I copy Wikipedia's structure?", "No. Use it to check your coverage, then organise the page around what your readers need. Wikipedia writes for reference, not for your audience."],
          ["Why does my topic have no article?", "Wikipedia covers notable subjects only. Try the broader concept, and the tool will list the closest article titles."],
        ],
      },
    },
    {
      slug: "wikipedia-pageviews-trend", name: "Wikipedia Pageviews Trend", kind: "A", button: "Show trend",
      lead: "See monthly views of any Wikipedia article as a free measure of how interest in a topic rises and falls.",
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
      guide: {
        about: [
          "Search volume data is locked inside paid tools, but Wikipedia publishes exactly how many people read each of its articles every month. Because so many searches for a topic end on Wikipedia, those numbers follow public interest closely. This tool charts the monthly views of any article and works out the trend, the peak and the seasonal pattern.",
          "It is a proxy, and an honest one. It will not tell you how many people search a specific phrase, but it reliably shows whether a topic is growing or fading and which months it peaks, at no cost.",
        ],
        faq: [
          ["Is this the same as search volume?", "No. It counts readers of one Wikipedia article. It moves with search interest in the topic, which makes it good for trends and comparisons, not for absolute keyword volumes."],
          ["How is it different from Google Trends?", "Google Trends shows relative interest on a 0 to 100 scale. Wikipedia gives actual counts, so you can compare two topics in real numbers."],
          ["Why is there a sudden spike?", "News events, anniversaries, films and viral posts send bursts of readers to an article. Look at the months either side to see the normal level."],
        ],
      },
    },
    {
      slug: "keyword-combiner", name: "Keyword Combiner", kind: "C",
      lead: "Mix two or three lists of words into every possible keyword combination, for ad groups and long-tail research.",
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
      guide: {
        about: [
          "A keyword combiner, also called a mixer or merge tool, joins each word in one list with each word in the next. Three short lists of modifiers, products and places can produce hundreds of long-tail phrases in a second. It is a standard step when building paid search ad groups and when listing location or product variations.",
          "The output is mechanical. It includes combinations that read oddly or that no one types, so review the list before using it.",
        ],
        faq: [
          ["What is this used for?", "Building keyword lists for Google Ads and Microsoft Ads, generating product and location variations, and expanding a seed list for research."],
          ["How many combinations can it make?", "Up to 5,000 per run. The count is the sizes of the lists multiplied together."],
          ["Should I create a page for each combination?", "No. Pages that differ only by a swapped word are thin and can be treated as doorway pages. Group similar phrases onto one useful page."],
        ],
      },
    },
    {
      slug: "keyword-match-type-tool", name: "Keyword Match Type Tool", kind: "C",
      lead: "Wrap a keyword list in broad, phrase and exact match syntax for Google Ads and Microsoft Ads, including negatives.",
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
      guide: {
        about: [
          "Paid search platforms use punctuation to set how closely a search must match your keyword. No symbols means broad match, quotation marks mean phrase match, and square brackets mean exact match. This tool applies the right syntax to a whole list at once, ready to paste into Google Ads or Microsoft Ads, and can prefix each line with a minus sign for negative keyword lists.",
          "Match types have loosened over the years. Exact match now includes close variants with the same meaning, and phrase match covers searches that include the meaning of your keyword, so review the search terms report whichever type you choose.",
        ],
        faq: [
          ["What do the match types mean?", "Broad matches related searches, phrase matches searches that include your keyword's meaning, and exact matches searches with the same meaning or intent."],
          ["What happened to broad match modifier?", "Google retired the plus sign syntax in 2021. Its behaviour was folded into phrase match."],
          ["Do negative keywords use the same symbols?", "Yes, with a difference: negatives do not match close variants. Add plurals and misspellings yourself."],
        ],
      },
    },
    {
      slug: "keyword-list-cleaner", name: "Keyword List Cleaner", kind: "C",
      lead: "Tidy a messy keyword list: remove duplicates, extra spaces and symbols, fix case, and filter by word count.",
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
      guide: {
        about: [
          "Keyword lists gathered from several tools come with duplicates, stray capitals, double spaces and leftover punctuation. This cleaner fixes all of that in one pass and can drop keywords that are too short, too long, or that contain words you do not want.",
          "Everything runs in your browser, so the list is not uploaded anywhere. Clean a list before grouping or classifying it, since duplicates and case differences distort the counts.",
        ],
        faq: [
          ["Does it treat different capitals as duplicates?", "Yes. Duplicate checking ignores case, so Leather Wallet and leather wallet count as one."],
          ["Which symbols are kept?", "Letters and numbers in any language, plus apostrophes, ampersands, hyphens and full stops inside words. Other punctuation is replaced by a space."],
          ["Should I remove single-word keywords?", "Often, yes. Single words are vague and hard to rank for. Set the minimum to two words to drop them."],
        ],
      },
    },
    {
      slug: "keyword-grouper", name: "Keyword Grouper", kind: "C",
      lead: "Cluster a keyword list into groups by the words they share, so each group can map to one page.",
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
      guide: {
        about: [
          "Keyword grouping, or clustering, turns a flat list into topics. Each group should end up as one page that targets all the phrases in it, which avoids writing several pages that compete for the same searches. This tool groups keywords by the meaningful words they have in common, ignoring filler words and treating singular and plural as the same.",
          "Words that appear in most of the list, usually your seed term, are set aside, since they would put everything in one group. Each keyword then joins the group for its most specific shared word.",
        ],
        faq: [
          ["How is this different from SERP clustering?", "SERP clustering groups keywords whose search results overlap, which captures meaning but needs paid data. Word-based grouping is free and instant, and works well as a first pass."],
          ["What should I do with ungrouped keywords?", "They share no distinctive word with the rest. Assign them by hand, or treat them as standalone topics if they matter."],
          ["How many keywords should one page target?", "One main keyword and the close variations in its group. If a group contains two different intents, split it into two pages."],
        ],
      },
    },
    {
      slug: "keyword-intent-classifier", name: "Keyword Intent Classifier", kind: "C",
      lead: "Label each keyword as informational, commercial, transactional or navigational, using the words it contains.",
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
      guide: {
        about: [
          "Search intent is the reason behind a query. Informational searches want to learn, commercial searches compare options before buying, transactional searches are ready to act, and navigational searches look for a specific site. A page ranks when it matches the intent, so knowing it tells you what kind of page to build: a guide, a comparison, a product page.",
          "This classifier reads the signal words in each keyword, such as how, best, buy or login, and labels it. It is fast and transparent, and it marks a keyword as unclear when there is nothing to go on.",
        ],
        faq: [
          ["How accurate is rule-based intent?", "Good for keywords with a clear signal word, and unable to judge bare terms such as \"leather wallet\". For those, look at what currently ranks: shop pages mean transactional, guides mean informational."],
          ["What page type suits each intent?", "Informational: guides and how-tos. Commercial: comparisons, reviews and best-of lists. Transactional: product, service and pricing pages. Navigational: your home and login pages."],
          ["Can a keyword have more than one intent?", "Yes. Many searches are mixed, and results pages show a blend of page types. The label here is the strongest signal in the wording."],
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
      guide: {
        about: [
          "An n-gram is a run of n words. Counting the n-grams in a keyword list shows which words and phrases keep recurring, which is the quickest way to see the themes in hundreds of lines. Paid search managers use it on search terms reports to find wasted spend; SEOs use it to find modifiers and subtopics worth their own section or page.",
          "This tool counts one, two and three word phrases and shows how many lines contain each. Filler words such as for and with can be left out of the single-word table so the meaningful terms stand out.",
        ],
        faq: [
          ["What is an n-gram analysis used for?", "Finding recurring themes in keyword lists, spotting negative keyword candidates in ad search terms, and discovering common modifiers such as sizes, materials and audiences."],
          ["Why count lines instead of occurrences?", "A phrase repeated within one keyword would be double counted. Counting lines shows how many separate searches include it."],
          ["Can I include clicks or cost?", "This version counts phrases only. For weighted analysis, sort your export by the phrase in a spreadsheet after finding the phrases here."],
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
      guide: {
        about: [
          "Local searches follow a few patterns: the service and the town, the town and the service, and either one with a modifier such as emergency or best. This generator builds every version from your lists, so you have the complete set for rank tracking, ad groups and page planning.",
          "Use the list to decide which service and town pairs deserve a page, and to track rankings. Do not build a page for each line; phrases that differ only in word order belong on the same page.",
        ],
        faq: [
          ["How do I rank for near me searches?", "Through proximity and your Google Business Profile: correct categories, an accurate address or service area, and reviews. The words near me on a page have little effect."],
          ["Do I need a separate page for each town?", "Only if you can make each one specific and useful. One strong page per service, plus pages for your main towns, usually beats dozens of copies."],
          ["Should the town go before or after the service?", "Target both on one page. Search engines treat \"plumber leeds\" and \"leeds plumber\" as the same need."],
        ],
      },
    },
    {
      slug: "negative-keyword-list-builder", name: "Negative Keyword List Builder", kind: "C",
      lead: "Build a starter negative keyword list for paid search by ticking the kinds of searches you do not want to pay for.",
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
      guide: {
        about: [
          "Negative keywords stop your ads showing for searches that will never convert: people looking for jobs, free versions, instructions or images. Adding a sensible list on the first day of a campaign saves budget that would otherwise be spent learning the obvious. This tool assembles a starter list from common categories of unwanted searches.",
          "A starter list is where you begin. The real negatives for your account come from the search terms report, which shows what people typed before clicking. Review it weekly at first and add what you find.",
        ],
        faq: [
          ["Which match type should negatives use?", "Phrase match is the usual choice: it blocks any search containing the phrase in that order. Broad blocks searches containing all the words in any order. Exact blocks only that search."],
          ["Can negative keywords hurt a campaign?", "Yes, if they are too broad. A negative such as \"free\" also blocks \"free delivery\". Check each term against the searches you do want."],
          ["Where do I add the list?", "In Google Ads, under Shared library, Exclusion lists, create a negative keyword list and apply it to your campaigns. Microsoft Ads has the same feature."],
        ],
      },
    },
    {
      slug: "typo-keyword-generator", name: "Typo Keyword Generator", kind: "C",
      lead: "Generate the common misspellings of a keyword or brand name: missed letters, doubled letters, swapped letters and nearby keys.",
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
      guide: {
        about: [
          "People mistype in predictable ways: they miss a letter, hit one twice, swap two neighbours or strike the key beside the one they meant. This generator produces those variations for any keyword or brand name.",
          "The uses are practical. Check whether misspelt versions of your brand domain are registered by someone else, monitor mentions of your brand under common misspellings, and understand typo traffic in your reports. Targeting misspellings in page copy is no longer useful, because search engines correct them automatically.",
        ],
        faq: [
          ["Should I optimise pages for misspellings?", "No. Google and Bing correct typos and show results for the right spelling. Misspelt copy only makes a page look careless."],
          ["Are typo keywords useful in paid search?", "Rarely now. Ad platforms match close variants, including misspellings, to your correctly spelt keywords automatically."],
          ["What is typosquatting?", "Registering misspelt versions of a brand's domain to catch mistyped visits. Use the list to check whether such domains exist for your brand, and consider registering the most likely ones."],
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
      guide: {
        about: [
          "A keyword map records which page targets which keywords. It is the document that prevents two pages competing for the same search, shows where content is missing, and tells writers what each page is for. This tool drafts one by matching each keyword to the page whose URL and title share the most words with it.",
          "Keywords with no good match are flagged as needing a new page, with a suggested URL. Pages with no keyword at all are listed too; they may need a purpose, a merge or a redirect.",
        ],
        faq: [
          ["What is keyword mapping?", "Assigning each target keyword to exactly one page, with one primary keyword per page and a handful of close secondary ones."],
          ["What if two pages match the same keyword?", "Choose one as the target. Make the other clearly about something different, or merge them and redirect the weaker one."],
          ["How often should the map be updated?", "Whenever you add or remove pages, and as part of any content review. It only works if it reflects the live site."],
        ],
      },
    },
    {
      slug: "search-operator-query-builder", name: "Search Operator Query Builder", kind: "C",
      lead: "Build advanced Google searches with site:, intitle:, inurl:, exact phrases, exclusions and file types, without memorising the syntax.",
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
      guide: {
        about: [
          "Search operators are short commands that narrow a Google search: site: limits results to one website, intitle: requires words in the page title, a minus sign excludes a word, and quotation marks demand an exact phrase. Combined, they answer SEO questions quickly, such as which of a site's pages are indexed or who links to resources on a topic.",
          "This builder writes the query from a form, so you do not need to remember the syntax, and lists ready-made recipes for common tasks.",
        ],
        faq: [
          ["Is site: an accurate count of indexed pages?", "No. It returns a sample, and the number shown is an estimate. For exact figures use the Pages report in Google Search Console."],
          ["Which operators no longer work?", "Google has retired several, including link:, info:, the tilde for synonyms and the plus sign. cache: was removed in 2024."],
          ["Can I combine several operators?", "Yes. Put a space between them, with no space after each colon. Use OR in capitals between alternatives."],
        ],
      },
    },
    {
      slug: "term-comparison-tool", name: "Term Comparison Tool", kind: "C",
      lead: "Paste your text and your competitors' texts to see the terms they share that your content does not mention.",
      fields: [{ id: "mine", label: "Your text", type: "textarea", rows: 5, value: "Our leather wallets are cut and stitched by hand. Each wallet has six card slots and a slim profile that fits a front pocket." }, { id: "others", label: "Competitor texts", hint: "separate each text with a line containing only ---", type: "textarea", rows: 8, value: "Full grain leather wallets develop a patina over time. Our bifold wallet has RFID blocking, six card slots and a coin pocket. Full grain leather is the most durable grade.\n---\nA full grain leather bifold wallet with RFID blocking lining. The patina deepens with use. Comes with a lifetime guarantee and free returns.\n---\nChoose a bifold wallet in vegetable tanned full grain leather. RFID blocking keeps cards safe, and every wallet has a lifetime guarantee." }],
      run: function (v) {
        var others = v.others.split(/^\s*-{3,}\s*$/m).map(function (x) { return x.trim(); }).filter(Boolean);
        if (!v.mine.trim() || !others.length) return { note: "Paste your text and at least one competitor text." };
        return gapBlocks(gap(v.mine, others), others.length);
      },
      guide: {
        about: [
          "When several pages that rank for a search all mention something your page leaves out, that is usually a subtopic readers expect. This tool compares your text with competitor texts and lists the words and two word phrases they have in common that you never use, ranked by how many competitors use them.",
          "Paste the main copy of each page, without menus and footers. With three or more competitor texts, a term must appear in at least two of them to count, which filters out one site's quirks.",
        ],
        faq: [
          ["Should I add every missing term?", "No. Treat each as a question: does my page cover this point? If not, and readers would want it, add a section. Dropping words in without substance does not help."],
          ["Is this the same as TF-IDF or content scoring tools?", "It is the same idea in a simple, transparent form: terms common among ranking pages and absent from yours. Paid tools add weighting and scores."],
          ["How do I get the competitor text?", "Copy the main article from each page, or use the content gap finder in this toolkit, which fetches the pages for you."],
        ],
      },
    },
    {
      slug: "content-gap-finder", name: "Content Gap Finder", kind: "F", button: "Find gaps",
      lead: "Compare your page with up to four competing pages and list the terms they cover that your page does not.",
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
      guide: {
        about: [
          "A content gap is something competing pages cover and yours does not. This tool fetches your page and up to four competitors, extracts the main text of each, and lists the words and phrases the competitors share that are missing from yours. It also shows the word count of every page for context.",
          "Choose competitors that rank for the search you are targeting and that are the same kind of page as yours. Comparing a product page with a long guide will show differences that do not matter.",
        ],
        faq: [
          ["Which competitors should I compare against?", "The top few organic results for your main keyword, leaving out marketplaces, forums and pages of a different type from yours."],
          ["Why is a page skipped?", "Either the site blocked the request or the text is added by JavaScript after the page loads, so it is not in the HTML this tool reads."],
          ["Does matching competitors' terms guarantee rankings?", "No. Covering the expected subtopics is one factor among many. Use the gaps to make the page more complete, then add what the others lack."],
        ],
      },
    },
    {
      slug: "keyword-cannibalization-checker", name: "Keyword Cannibalization Checker", kind: "C", button: "Check for cannibalization",
      lead: "Upload a Search Console export of queries and pages to find searches where two or more of your URLs compete.",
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
      guide: {
        about: [
          "Keyword cannibalization is when two or more of your own pages compete for the same search. Google has to choose between them, may switch from one to the other, and can rank both lower than a single strong page would. This checker reads Search Console data that pairs each query with the page shown and lists every query served by more than one URL.",
          "Not every overlap needs fixing. The tool rates severity by how the clicks are split: if one page takes nearly all of them, the other is merely appearing now and then. An even split is the sign of a real conflict.",
        ],
        faq: [
          ["How do I fix keyword cannibalization?", "Decide which page should rank. Merge the other into it with a 301 redirect, or rewrite it to target a different intent, and point internal links for that keyword at the chosen page."],
          ["Is it bad when two of my pages rank for one query?", "Not necessarily. Holding two positions can be a good result. It is a problem when the pages swap places, both sit low, or the wrong one outranks the right one."],
          ["Where do I get query and page data together?", "From the Search Console API or a connector such as Looker Studio, with query and page chosen as dimensions. The standard export gives them in separate tabs."],
        ],
      },
    },
    {
      slug: "seed-keyword-generator", name: "Seed Keyword Generator", kind: "AI", button: "Generate seed keywords",
      lead: "Get starting topics and seed keywords for a niche, grouped by theme, to begin your keyword research.",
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
      guide: {
        about: [
          "Seed keywords are the short, broad phrases that keyword research starts from. Every tool, free or paid, needs a seed to expand, and the quality of your research depends on starting with a wide enough set. This generator gives you seeds for a niche, organised into themes such as buying, comparing, learning and solving problems.",
          "Seeds are guesses until they are checked. Feed them into autocomplete tools to find the phrases people really use, then group and prioritise what comes back.",
        ],
        faq: [
          ["What makes a good seed keyword?", "It is short, usually one to three words, and describes a product, problem or topic in the words a customer would use, not your internal jargon."],
          ["How many seeds do I need?", "Ten to thirty covers most niches. Aim for variety across themes; twenty seeds on the same angle return the same suggestions."],
          ["Where else can I find seeds?", "Your Search Console queries, competitors' menus and page titles, customer emails and reviews, and the questions your sales or support team hears."],
        ],
      },
    },
    {
      slug: "google-trends-comparison", name: "Google Trends Comparison Builder", kind: "C",
      lead: "Build a Google Trends comparison for up to five search terms, with the country and time range set, and open it in one click.",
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
      guide: {
        about: [
          "Google Trends shows how interest in a search term changes over time and how terms compare with each other. It is the only free data on search demand that comes straight from Google. This builder assembles a comparison link for up to five terms with the country, time range and search type already set, which saves re-entering them every time.",
          "The chart opens on Google Trends itself. Remember the scale is relative: a value of 50 means half the peak interest in that chart, not a number of searches.",
        ],
        faq: [
          ["Does Google Trends show search volume?", "No. It shows an index from 0 to 100 relative to the highest point in the chart. It is for comparing terms and spotting trends and seasons."],
          ["How do I compare more than five terms?", "Keep one term in every comparison as a common reference, and run several comparisons. The shared term lets you relate the charts to each other."],
          ["What is the difference between a term and a topic?", "A term matches the words typed. A topic, offered in Trends' own search box, groups all the searches about a concept in any language. Topics are usually the better comparison."],
        ],
      },
    },
  ]);
})(typeof module === "object" && module.exports ? require("../kit.js") : window.PA);
