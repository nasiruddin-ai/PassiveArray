/* SEO suite: AI search and international tools. Contract in seo-suite/README.md. */
(function (PA) {
  "use strict";
  var P = PA.P, fmt = PA.fmt, TEST_URL = "https://passivearray.com/";

  // token, operator, what it is for
  var BOTS = [
    ["GPTBot", "OpenAI", "Training"], ["OAI-SearchBot", "OpenAI", "Search index"], ["ChatGPT-User", "OpenAI", "User-triggered fetch"],
    ["ClaudeBot", "Anthropic", "Training"], ["Claude-SearchBot", "Anthropic", "Search index"], ["Claude-User", "Anthropic", "User-triggered fetch"],
    ["PerplexityBot", "Perplexity", "Search index"], ["Perplexity-User", "Perplexity", "User-triggered fetch"],
    ["Google-Extended", "Google", "Training (control token)"], ["Applebot-Extended", "Apple", "Training (control token)"],
    ["CCBot", "Common Crawl", "Open dataset, used for training"], ["Bytespider", "ByteDance", "Training"], ["Amazonbot", "Amazon", "Search and training"],
    ["Meta-ExternalAgent", "Meta", "Training and indexing"], ["DuckAssistBot", "DuckDuckGo", "User-triggered fetch"], ["MistralAI-User", "Mistral", "User-triggered fetch"], ["cohere-ai", "Cohere", "Training"],
  ];
  var SEARCH_BOTS = ["OAI-SearchBot", "Claude-SearchBot", "PerplexityBot"];
  function robotsFor(ctx, raw) {
    var u = PA.url(raw);
    if (!u) return Promise.reject(new Error(String(raw || "").trim() ? "That does not look like a web address." : "Enter a website address first, for example example.com."));
    return ctx.page(u.origin + "/robots.txt", { accept: "text/plain" }).then(function (pg) {
      var ok = pg.status === 200 && !/<html[\s>]/i.test(pg.body.slice(0, 600));
      return { origin: u.origin, path: u.pathname || "/", status: pg.status, text: ok ? pg.body : "", found: ok, error: pg.status >= 500 };
    });
  }

  var LANGS = "aa:Afar,ab:Abkhazian,af:Afrikaans,ak:Akan,am:Amharic,ar:Arabic,as:Assamese,az:Azerbaijani,be:Belarusian,bg:Bulgarian,bn:Bengali,bo:Tibetan,br:Breton,bs:Bosnian,ca:Catalan,cs:Czech,cy:Welsh,da:Danish,de:German,dz:Dzongkha,el:Greek,en:English,eo:Esperanto,es:Spanish,et:Estonian,eu:Basque,fa:Persian,fi:Finnish,fo:Faroese,fr:French,fy:Western Frisian,ga:Irish,gd:Scottish Gaelic,gl:Galician,gu:Gujarati,ha:Hausa,he:Hebrew,hi:Hindi,hr:Croatian,ht:Haitian Creole,hu:Hungarian,hy:Armenian,id:Indonesian,ig:Igbo,is:Icelandic,it:Italian,ja:Japanese,jv:Javanese,ka:Georgian,kk:Kazakh,km:Khmer,kn:Kannada,ko:Korean,ku:Kurdish,ky:Kyrgyz,la:Latin,lb:Luxembourgish,lo:Lao,lt:Lithuanian,lv:Latvian,mg:Malagasy,mi:Maori,mk:Macedonian,ml:Malayalam,mn:Mongolian,mr:Marathi,ms:Malay,mt:Maltese,my:Burmese,nb:Norwegian Bokmal,ne:Nepali,nl:Dutch,nn:Norwegian Nynorsk,no:Norwegian,or:Odia,pa:Punjabi,pl:Polish,ps:Pashto,pt:Portuguese,ro:Romanian,ru:Russian,rw:Kinyarwanda,sd:Sindhi,si:Sinhala,sk:Slovak,sl:Slovenian,so:Somali,sq:Albanian,sr:Serbian,sv:Swedish,sw:Swahili,ta:Tamil,te:Telugu,tg:Tajik,th:Thai,tk:Turkmen,tl:Tagalog,tr:Turkish,uk:Ukrainian,ur:Urdu,uz:Uzbek,vi:Vietnamese,xh:Xhosa,yi:Yiddish,yo:Yoruba,zh:Chinese,zu:Zulu".split(",").map(function (x) { return x.split(":"); });
  var COUNTRIES = "AD:Andorra,AE:United Arab Emirates,AF:Afghanistan,AG:Antigua and Barbuda,AL:Albania,AM:Armenia,AO:Angola,AR:Argentina,AT:Austria,AU:Australia,AZ:Azerbaijan,BA:Bosnia and Herzegovina,BB:Barbados,BD:Bangladesh,BE:Belgium,BF:Burkina Faso,BG:Bulgaria,BH:Bahrain,BI:Burundi,BJ:Benin,BN:Brunei,BO:Bolivia,BR:Brazil,BS:Bahamas,BT:Bhutan,BW:Botswana,BY:Belarus,BZ:Belize,CA:Canada,CD:DR Congo,CF:Central African Republic,CG:Congo,CH:Switzerland,CI:Ivory Coast,CL:Chile,CM:Cameroon,CN:China,CO:Colombia,CR:Costa Rica,CU:Cuba,CV:Cape Verde,CY:Cyprus,CZ:Czechia,DE:Germany,DJ:Djibouti,DK:Denmark,DM:Dominica,DO:Dominican Republic,DZ:Algeria,EC:Ecuador,EE:Estonia,EG:Egypt,ER:Eritrea,ES:Spain,ET:Ethiopia,FI:Finland,FJ:Fiji,FR:France,GA:Gabon,GB:United Kingdom,GD:Grenada,GE:Georgia,GH:Ghana,GM:Gambia,GN:Guinea,GQ:Equatorial Guinea,GR:Greece,GT:Guatemala,GW:Guinea-Bissau,GY:Guyana,HK:Hong Kong,HN:Honduras,HR:Croatia,HT:Haiti,HU:Hungary,ID:Indonesia,IE:Ireland,IL:Israel,IN:India,IQ:Iraq,IR:Iran,IS:Iceland,IT:Italy,JM:Jamaica,JO:Jordan,JP:Japan,KE:Kenya,KG:Kyrgyzstan,KH:Cambodia,KM:Comoros,KR:South Korea,KW:Kuwait,KZ:Kazakhstan,LA:Laos,LB:Lebanon,LI:Liechtenstein,LK:Sri Lanka,LR:Liberia,LS:Lesotho,LT:Lithuania,LU:Luxembourg,LV:Latvia,LY:Libya,MA:Morocco,MC:Monaco,MD:Moldova,ME:Montenegro,MG:Madagascar,MK:North Macedonia,ML:Mali,MM:Myanmar,MN:Mongolia,MO:Macao,MR:Mauritania,MT:Malta,MU:Mauritius,MV:Maldives,MW:Malawi,MX:Mexico,MY:Malaysia,MZ:Mozambique,NA:Namibia,NE:Niger,NG:Nigeria,NI:Nicaragua,NL:Netherlands,NO:Norway,NP:Nepal,NZ:New Zealand,OM:Oman,PA:Panama,PE:Peru,PG:Papua New Guinea,PH:Philippines,PK:Pakistan,PL:Poland,PR:Puerto Rico,PS:Palestine,PT:Portugal,PY:Paraguay,QA:Qatar,RO:Romania,RS:Serbia,RU:Russia,RW:Rwanda,SA:Saudi Arabia,SC:Seychelles,SD:Sudan,SE:Sweden,SG:Singapore,SI:Slovenia,SK:Slovakia,SL:Sierra Leone,SN:Senegal,SO:Somalia,SR:Suriname,SV:El Salvador,SY:Syria,SZ:Eswatini,TD:Chad,TG:Togo,TH:Thailand,TJ:Tajikistan,TM:Turkmenistan,TN:Tunisia,TR:Turkey,TT:Trinidad and Tobago,TW:Taiwan,TZ:Tanzania,UA:Ukraine,UG:Uganda,US:United States,UY:Uruguay,UZ:Uzbekistan,VE:Venezuela,VN:Vietnam,YE:Yemen,ZA:South Africa,ZM:Zambia,ZW:Zimbabwe".split(",").map(function (x) { return x.split(":"); });
  var langName = function (c) { var m = LANGS.filter(function (l) { return l[0] === c; })[0]; return m ? m[1] : ""; };
  var countryName = function (c) { var m = COUNTRIES.filter(function (l) { return l[0] === c; })[0]; return m ? m[1] : ""; };
  /* hreflang("en-GB") -> { ok, norm, problem } */
  function hreflang(raw) {
    var s = String(raw || "").trim();
    if (!s) return { ok: false, problem: "Empty value." };
    if (s.toLowerCase() === "x-default") return { ok: true, norm: "x-default", what: "Fallback for visitors whose language or country matches no other version." };
    if (s.indexOf("_") > -1) return { ok: false, problem: "Uses an underscore. hreflang needs a hyphen, for example " + s.replace(/_/g, "-") + "." };
    var p = s.split("-"), lang = p[0].toLowerCase(), script = p.length === 3 ? p[1] : "", region = (p.length === 3 ? p[2] : p[1] || "").toUpperCase();
    if (p.length > 3) return { ok: false, problem: "Too many parts. Use language, or language-COUNTRY." };
    if (!/^[a-z]{2}$/.test(lang)) return { ok: false, problem: (lang.length === 3 ? "Three-letter language codes are not accepted where a two-letter ISO 639-1 code exists." : "The language part must be a two-letter ISO 639-1 code.") };
    if (!langName(lang)) return { ok: false, problem: "\"" + lang + "\" is not in the ISO 639-1 language list used here." };
    if (script && !/^[A-Za-z]{4}$/.test(script)) return { ok: false, problem: "The middle part should be a four-letter script code such as Hant or Hans." };
    if (!region) return { ok: true, norm: lang, what: langName(lang) + ", any country." };
    if (region === "UK") return { ok: false, problem: "UK is not the ISO code for the United Kingdom. Use " + lang + "-GB." };
    if (region === "LA" && lang === "es") return { ok: false, problem: "es-LA means Spanish for Laos. There is no code for Latin America; use es-419 is not supported by Google either, so target countries one by one (es-MX, es-AR) or use plain es." };
    if (region === "EU") return { ok: false, problem: "EU is not a country code. Target each country, or use the language alone." };
    if (!/^[A-Z]{2}$/.test(region)) return { ok: false, problem: "The country part must be a two-letter ISO 3166-1 code." };
    if (!countryName(region)) return { ok: false, problem: "\"" + region + "\" is not in the ISO 3166-1 country list used here." };
    return { ok: true, norm: lang + (script ? "-" + script.charAt(0).toUpperCase() + script.slice(1).toLowerCase() : "") + "-" + region, what: langName(lang) + " for " + countryName(region) + "." };
  }

  var AI_SOURCES = [["chatgpt", "ChatGPT", "chatgpt\\.com|chat\\.openai\\.com"], ["perplexity", "Perplexity", "perplexity\\.ai"], ["gemini", "Gemini", "gemini\\.google\\.com"], ["copilot", "Microsoft Copilot", "copilot\\.microsoft\\.com"], ["claude", "Claude", "claude\\.ai"], ["meta", "Meta AI", "meta\\.ai"], ["grok", "Grok", "grok\\.com"], ["deepseek", "DeepSeek", "chat\\.deepseek\\.com"], ["mistral", "Mistral Le Chat", "chat\\.mistral\\.ai"], ["you", "You.com", "you\\.com"], ["phind", "Phind", "phind\\.com"], ["poe", "Poe", "poe\\.com"]];

  PA.add("ai", [
    {
      slug: "ai-crawler-access-checker", name: "AI Crawler Access Checker", kind: "F", button: "Check AI crawlers",
      lead: "See which AI crawlers a site's robots.txt allows or blocks: GPTBot, ClaudeBot, PerplexityBot, Google-Extended and more.",
      fields: [{ id: "url", label: "Website or page URL", hint: "the path is tested against the rules", type: "url", placeholder: "https://example.com/blog/post/" }],
      test: { url: TEST_URL },
      run: function (v, ctx) {
        return robotsFor(ctx, v.url).then(function (r) {
          var rows = BOTS.map(function (b) { if (r.error) return [b[0], b[1], b[2], { badge: "bad", text: "Blocked" }, "robots.txt answered " + r.status]; var a = PA.robotsAllowed(r.text, r.path, b[0]); return [b[0], b[1], b[2], a.allowed ? { badge: "ok", text: "Allowed" } : { badge: "bad", text: "Blocked" }, a.rule ? a.rule + " (group: " + a.group + ")" : a.group ? "No matching rule in group " + a.group : "No rule applies"]; });
          var blocked = rows.filter(function (x) { return x[3].text === "Blocked"; }), searchBlocked = blocked.filter(function (x) { return SEARCH_BOTS.indexOf(x[0]) > -1; });
          return [
            { stats: [["Crawlers checked", rows.length], ["Allowed", rows.length - blocked.length], ["Blocked", blocked.length], ["robots.txt", r.found ? "Found" : r.error ? "Error " + r.status : "Status " + r.status]] },
            { verdict: r.error ? ["bad", "robots.txt error", "robots.txt at " + r.origin + "/robots.txt answered " + r.status + ". RFC 9309 says a crawler that gets a server error must assume it may fetch nothing, so treat every crawler as blocked until the file returns 200 or 404."] : !r.found ? ["ok", "No robots.txt", "There is no readable robots.txt at " + r.origin + "/robots.txt, so every crawler is allowed by default."] : searchBlocked.length ? ["warn", "AI search blocked", "AI search crawlers are blocked (" + searchBlocked.map(function (x) { return x[0]; }).join(", ") + "), so those assistants cannot index this path for answers."] : blocked.length ? ["ok", "Partly blocked", blocked.length + " crawler(s) are blocked. AI search crawlers are allowed."] : ["ok", "All allowed", "No AI crawler is blocked for this path."] },
            { title: "Path tested: " + r.path, csv: "ai-crawlers.csv", table: { head: ["Crawler", "Operator", "Purpose", "Access", "Deciding rule"], rows: rows } },
            { note: "robots.txt is a voluntary standard: it shows what you asked for, not what a crawler did. Google-Extended and Applebot-Extended are control tokens, not separate crawlers; blocking Google-Extended does not remove a site from Google Search or AI Overviews." },
          ];
        });
      },
      guideUpdated: "December 2026 against OpenAI's crawler documentation, Anthropic's help article on its crawlers, Perplexity's crawler documentation, Google's crawler documentation and Google-Extended overview, Apple's Applebot documentation, Common Crawl's CCBot page and RFC 9309 (the Robots Exclusion Protocol)",
      guide: {
        about: [
          "An AI crawler checker answers one question: does this site's robots.txt let a given AI company's bot fetch a given address? Enter a site or a full page URL and press Check AI crawlers. The tool downloads robots.txt from the root of that host and tests 17 user-agent tokens from 12 operators against the path you entered, then marks each one Allowed or Blocked and names the rule that decided it.",
          "The big operators now split their bots by job, so the token you block decides which job stops. OpenAI documents GPTBot for making its generative AI foundation models more useful and safe, OAI-SearchBot for surfacing websites in ChatGPT's search features, and ChatGPT-User for certain actions users start in ChatGPT. Anthropic documents ClaudeBot for collecting content that could contribute to training, Claude-SearchBot for improving search result quality, and Claude-User for fetching pages when people ask Claude questions. Perplexity documents PerplexityBot for surfacing and linking websites in its search results, and Perplexity-User for fetches made to answer a user. The Purpose column carries that split for every row.",
          "Two rows are not crawlers at all. Google says Google-Extended has no separate HTTP user agent string: crawling is done by existing Google user agents and the token is used in a control capacity. Apple says Applebot-Extended does not crawl webpages; it only decides whether content that Applebot collects may be used to train Apple's foundation models.",
        ],
        how: [
          "Type the site into Website or page URL. A bare domain tests the home page path, a single slash. A full address such as https://example.com/blog/post/ tests that path, which matters when your rules differ by folder. Anything after a question mark is left out of the tested path.",
          "Press Check AI crawlers. The robots.txt file is requested from the root of the host you typed, with redirects followed, so if your site answers on both www and the bare domain, check the one your visitors end up on.",
          "Read the robots.txt figure in the summary first. Found means the request returned status 200 with a file that is not an HTML page. A server error shows as Error with its code, and any other answer shows as Status with its code.",
          "Scan the Access column, then read Deciding rule on every Blocked row to find the line in your file that is responsible.",
          "Edit robots.txt, upload it, and run the check again. Download the CSV if you want a before and after record.",
        ],
        sections: [
          {
            h: "How the checker decides, and how to read Deciding rule",
            p: [
              "For each token, the tool first collects the groups in your file that apply to it. A group applies when one of its User-agent values equals the token, case ignored, once anything from a slash onward is dropped, so GPTBot/1.1 counts as GPTBot. A name that only appears inside the token does not count: a group for Applebot says nothing about Applebot-Extended. If no group names the token, every asterisk group applies instead. The Allow and Disallow lines of all the groups that apply are pooled, the longest path that matches the tested path wins, and Allow wins a tie. The asterisk and dollar wildcards are understood.",
              "Deciding rule then reads, for example, Disallow: / (group: gptbot), which means a GPTBot group's block on everything applies; when several groups apply, the bracket names the first of them. No matching rule in group * means the asterisk groups were used but none of their lines covers this path, so the bot is allowed. No rule applies means there is no robots.txt to read, or the file has neither a group for the bot nor an asterisk group.",
              "These rules come from RFC 9309, the Robots Exclusion Protocol. It says crawlers must use case-insensitive matching to find the group for their product token, that the rules of every group matching a user agent must be combined into one group, and that a crawler with no matching group must obey the asterisk group if there is one. So a file that names GPTBot in two places is read here as one GPTBot group, as the RFC asks, and an Applebot-Extended row is decided only by a group that names Applebot-Extended or, failing that, by the asterisk groups.",
              "The no robots.txt verdict says every crawler is allowed, and that is what RFC 9309 says for a file that answers with a 4xx status. A 5xx status is different: the RFC says the crawler must then assume complete disallow, and the checker follows it. A status in the 500s gives the verdict robots.txt error, marks every row Blocked with the status as its deciding rule, and shows Error and the code in the summary. Fix the server error, then check again.",
            ],
          },
          {
            h: "What blocking each token does, in the operators' own words",
            p: ["Blocking a training token and blocking a search token have very different effects, and a broad User-agent: * group with Disallow: / does both at once for every bot without a group of its own. This is what each operator's documentation says about the tokens in the table:"],
            list: [
              "GPTBot: disallowing it indicates a site's content should not be used in training OpenAI's generative AI foundation models.",
              "OAI-SearchBot: OpenAI says sites opted out of it will not be shown in ChatGPT search answers, though they can still appear as navigational links, and recommends allowing it. OpenAI says robots.txt changes can take about 24 hours to reach its search systems.",
              "ChatGPT-User: OpenAI says it is not used for automatic crawling and, because its actions are started by a user, robots.txt rules may not apply.",
              "ClaudeBot, Claude-SearchBot and Claude-User: Anthropic says its bots honour robots.txt. Disallowing ClaudeBot excludes the site's future materials from its training data; blocking Claude-SearchBot may reduce the site's visibility in user search results; blocking Claude-User stops Claude fetching your pages for user queries. Rules have to be set on every subdomain.",
              "PerplexityBot and Perplexity-User: Perplexity says PerplexityBot is not used to crawl content for AI foundation models, and that Perplexity-User generally ignores robots.txt rules because a user asked for the fetch.",
              "Google-Extended: Google says it controls whether content Google crawls is used to train future generations of its foundation models and for grounding in its generative AI products, aside from Search. It does not affect inclusion in Google Search and is not a ranking signal.",
              "Applebot-Extended: Apple says it does not crawl webpages, that pages which disallow it can still be included in search results, and that site rules for it are not considered in ranking for Search.",
              "CCBot: Common Crawl's page tells sites to add a User-agent: CCBot group with Disallow: / to stop it crawling, and warns that some crawlers falsely identify themselves as CCBot.",
            ],
          },
        ],
        faq: [
          ["Does blocking GPTBot remove my site from ChatGPT answers?", "Not from ChatGPT's search answers. OpenAI documents GPTBot for training and OAI-SearchBot for showing sites in ChatGPT search, so a group that blocks only GPTBot leaves search alone. Block OAI-SearchBot only if you are willing to drop out of those answers."],
          ["Do AI crawlers obey robots.txt?", "It depends on the bot, and only the operator can say. Anthropic says its bots honour robots.txt; OpenAI says robots.txt rules may not apply to ChatGPT-User; Perplexity says Perplexity-User generally ignores them. RFC 9309 itself says the rules are not a form of access authorization, so this checker shows what your file asks for, not what any bot did. Your server logs show actual visits."],
          ["What does Google-Extended control?", "Google says it lets publishers manage whether content Google crawls is used to train its future foundation models and for grounding in its generative AI products, aside from Search. It does not affect inclusion or ranking in Google Search. For grounding in AI Overviews and AI Mode, Google points to a separate Search generative AI control in Search Console."],
          ["Why is a bot I never named shown as blocked?", "Under RFC 9309 a crawler with no group of its own follows the asterisk group, so a User-agent: * group with Disallow: / blocks it too. To let one bot in, give it its own group with Allow: /, since a crawler that finds its own group ignores the asterisk group."],
          ["Should I block AI crawlers by IP address instead?", "Anthropic advises against it: blocking its IP addresses can stop its bots reading your robots.txt at all, so an opt-out may not work reliably. Use robots.txt groups for the tokens you want to refuse, and keep firewall rules for traffic that ignores them."],
        ],
      },
    },
    {
      slug: "ai-bot-robots-txt-generator", name: "AI Bot Robots.txt Generator", kind: "C",
      lead: "Generate robots.txt rules that allow or block AI crawlers by purpose: training, AI search and user-triggered fetches.",
      fields: [
        { id: "training", label: "Training crawlers", hint: "GPTBot, ClaudeBot, Google-Extended, CCBot and others", type: "select", half: true, value: "block", options: [["block", "Block"], ["allow", "Allow"]] },
        { id: "search", label: "AI search crawlers", hint: "OAI-SearchBot, Claude-SearchBot, PerplexityBot", type: "select", half: true, value: "allow", options: [["allow", "Allow"], ["block", "Block"]] },
        { id: "user", label: "User-triggered fetchers", hint: "ChatGPT-User, Claude-User, Perplexity-User", type: "select", half: true, value: "allow", options: [["allow", "Allow"], ["block", "Block"]] },
        { id: "paths", label: "Paths to protect instead of the whole site", hint: "optional, one per line", type: "textarea", rows: 2, placeholder: "/members/\n/research/" },
      ],
      run: function (v) {
        var kind = function (b) { return /User-triggered/.test(b[2]) ? "user" : /Search index/.test(b[2]) ? "search" : "training"; };
        var paths = PA.lines(v.paths).map(function (p) { return p.charAt(0) === "/" ? p : "/" + p; }), out = [], n = { block: 0, allow: 0 };
        [["training", "Training"], ["search", "AI search"], ["user", "User-triggered fetchers"]].forEach(function (g) {
          var bots = BOTS.filter(function (b) { return kind(b) === g[0]; }), block = v[g[0]] === "block";
          n[block ? "block" : "allow"] += bots.length;
          out.push("# " + g[1] + ": " + (block ? "blocked" + (paths.length ? " from listed paths" : "") : "allowed"));
          out.push(bots.map(function (b) { return "User-agent: " + b[0]; }).join("\n"));
          out.push(block ? (paths.length ? paths.map(function (p) { return "Disallow: " + p; }).join("\n") : "Disallow: /") : "Allow: /");
          out.push("");
        });
        return [
          { stats: [["Crawlers blocked", n.block], ["Crawlers allowed", n.allow]] },
          { title: "Add to robots.txt", code: out.join("\n").trim() + "\n", download: "robots-ai.txt" },
          { note: "Add these groups to your existing robots.txt; do not replace your rules for Googlebot and other search engines. If a bot is named in more than one group, the rules are combined, so keep each bot in one group to make the result easy to read." },
        ];
      },
      guide: {
        about: [
          "This generator writes robots.txt groups for the documented AI crawlers, organised by what they do. Training crawlers gather content for building models. AI search crawlers index pages so an assistant can cite them. User-triggered fetchers load one page when a person asks about it. Choose allow or block for each group and copy the rules.",
          "A common choice is to block training while allowing search and user fetches, which keeps your pages eligible to be cited. You can also protect specific folders instead of the whole site.",
        ],
        faq: [
          ["Where do these rules go?", "In the robots.txt file at the root of your domain, alongside your existing rules. Keep one file; a second robots.txt elsewhere is ignored."],
          ["Is the list of AI bots complete?", "It covers the tokens the major operators document. New crawlers appear regularly and some bots do not identify themselves, so robots.txt cannot cover everything."],
          ["Should I block AI crawlers?", "It is a business decision. Blocking training protects your content from reuse; blocking search crawlers removes a source of referral visits. This tool lets you separate the two."],
        ],
      },
    },
    {
      slug: "llms-txt-generator", name: "llms.txt Generator", kind: "F", button: "Generate llms.txt",
      lead: "Build an llms.txt file for your site from a sitemap or a list of pages, in the proposed Markdown format.",
      fields: [
        { id: "name", label: "Site or project name", type: "text", half: true, placeholder: "Northfield Goods" },
        { id: "summary", label: "One sentence about the site", type: "text", half: true, placeholder: "Handmade leather wallets and care guides." },
        { id: "src", label: "Sitemap URL, or pages", hint: "one sitemap URL; or page URLs; or lines of URL | Title | Description. Up to 40 pages are fetched.", type: "textarea", rows: 5, placeholder: "https://example.com/sitemap.xml" },
      ],
      test: { name: "Passive Array", summary: "Free tools for creators and SEO.", src: "https://passivearray.com/ | Passive Array | Free creator and SEO tools\nhttps://passivearray.com/pricing/\nhttps://passivearray.com/about/" },
      run: function (v, ctx) {
        var lines = PA.lines(v.src);
        if (!lines.length) throw new Error("Paste a sitemap URL or a list of pages.");
        var given = {}, urls = [];
        lines.forEach(function (l) { var p = l.split(/\s*\|\s*/), u = PA.url(p[0]); if (!u) return; urls.push(u.toString()); if (p[1]) given[u.toString()] = { title: p[1], desc: p[2] || "" }; });
        if (!urls.length) throw new Error("No valid URLs found. Start each line with a full address.");
        var capped = 0, fromSitemap = urls.length === 1 && /sitemap|\.xml/i.test(urls[0]);
        var list = fromSitemap ? ctx.page(urls[0]).then(function (pg) { var s = PA.sitemapUrls(pg.body); if (s.isIndex && !s.urls.length) throw new Error("That is a sitemap index. Use one of the sitemaps it lists: " + s.sitemaps.slice(0, 3).join(", ")); if (!s.urls.length) throw new Error("No URLs found in that sitemap."); return s.urls.map(function (x) { return x.loc; }); }) : Promise.resolve(PA.uniq(urls));
        return list.then(function (all) {
          if (all.length > 40) { capped = all.length; all = all.slice(0, 40); }
          var done = 0;
          return PA.pool(all, 4, function (u) {
            if (given[u]) return { url: u, title: given[u].title, desc: given[u].desc };
            return PA.getPage(ctx, u).then(function (pg) { ctx.progress("Read " + (++done) + " pages"); if (pg.status !== 200) return { url: u, error: "status " + pg.status }; return { url: pg.url, title: P.title(pg.doc).replace(/\s+[|\-–]\s+[^|\-–]{2,40}$/, "") || pg.url, desc: P.meta(pg.doc, "description") || "" }; });
          }).then(function (pages) {
            var skipped = [];
            pages.forEach(function (p, i) { if (!p || p.error) skipped.push(all[i] + " (" + (p && p.error || "not read") + ")"); });
            var ok = pages.filter(function (p) { return p && !p.error; }), origin = new URL(ok.length ? ok[0].url : all[0]).origin, groups = {};
            ok.forEach(function (p) { var seg = new URL(p.url).pathname.split("/").filter(Boolean); var g = seg.length > 1 ? PA.titleCase(seg[0].replace(/[-_]+/g, " ")) : "Main pages"; (groups[g] = groups[g] || []).push(p); });
            var md = ["# " + (v.name.trim() || PA.host(origin)), "", "> " + (v.summary.trim() || "Add a one sentence summary of what this site offers."), ""];
            Object.keys(groups).sort(function (a, b) { return (b === "Main pages") - (a === "Main pages") || groups[b].length - groups[a].length; }).forEach(function (g) {
              md.push("## " + g, "");
              groups[g].forEach(function (p) { md.push("- [" + p.title.replace(/[\[\]]/g, "") + "](" + p.url + ")" + (p.desc ? ": " + p.desc.replace(/\s+/g, " ") : "")); });
              md.push("");
            });
            return [
              { stats: [["Pages listed", ok.length], ["Sections", Object.keys(groups).length], ["Skipped", pages.length - ok.length]] },
              { title: "llms.txt", code: md.join("\n").trim() + "\n", download: "llms.txt", mime: "text/markdown;charset=utf-8" },
              { note: "Upload it as " + origin + "/llms.txt. Edit the list down to the pages that best explain your site; it is meant to be a curated guide, not a second sitemap." + (capped ? (fromSitemap ? " The sitemap has " + capped + " URLs; the first 40 were used." : " You gave " + capped + " addresses; the first 40 were used.") : "") },
              skipped.length ? { note: "Skipped: " + skipped.slice(0, 10).join("; ") + (skipped.length > 10 ? "; and " + (skipped.length - 10) + " more" : "") + "." } : null,
              { note: "llms.txt is a community proposal. The major AI providers have not confirmed that their systems read it, so treat it as low-cost preparation, not a ranking lever." },
            ];
          });
        });
      },
      guideUpdated: "December 2026 against the llms.txt proposal at llmstxt.org and RFC 9309 (the Robots Exclusion Protocol)",
      guideSources: [
        { name: "The llms.txt proposal (llmstxt.org)", url: "https://llmstxt.org/" },
        { name: "RFC 9309: Robots Exclusion Protocol", url: "https://www.rfc-editor.org/rfc/rfc9309" },
      ],
      guide: {
        about: [
          "An llms.txt generator writes a short Markdown file that introduces a website to language models and points them to the pages worth reading. Give this one a sitemap or a list of addresses and press Generate llms.txt. It reads each page's title and meta description, groups the pages by the first folder in their path, and returns a file you can download and upload as /llms.txt.",
          "The format comes from a proposal Jeremy Howard published on llmstxt.org in September 2024. The file opens with an H1 heading naming the site or project, which the proposal calls the only required section. A blockquote with a short summary follows, then sections under H2 headings, each holding a list of links written as [name](url) with an optional colon and a note after it. The output here keeps that order: your name as the H1, your sentence as the blockquote, then one H2 per group of pages.",
          "It is a proposal, not a standard. The proposal itself names no search engine or AI assistant that has committed to reading the file, and we have not found documentation from Google, OpenAI, Anthropic or Perplexity saying they use it to decide what to crawl, cite or rank. Publish one as inexpensive groundwork for tools that do fetch it, and do not expect it to change your traffic.",
        ],
        how: [
          "Fill in Site or project name and One sentence about the site. Both are optional, but without them the heading falls back to your domain and the summary line holds a reminder to write one.",
          "In Sitemap URL, or pages, paste a single sitemap address or a list of page addresses, one per line. One address that contains the word sitemap or .xml is read as a sitemap. A sitemap index is refused, with up to three of the sitemaps it lists named so you can use one of those instead.",
          "To set a page's link text yourself, write its line as URL | Title | Description. Pages given this way are not fetched, which is also how to include pages that refuse automated requests.",
          "Press Generate llms.txt. Up to 40 pages are used and fetched four at a time; a page that cannot be fetched, does not return HTML or answers with any status other than 200 is left out and counted under Skipped.",
          "Edit the draft, download llms.txt and upload it to the root of your site so it answers at /llms.txt. Then run the llms.txt Validator on your domain.",
        ],
        sections: [
          {
            h: "How the draft is put together",
            p: [
              "Link text comes from each page's title tag. A trailing segment of 2 to 40 characters that follows a vertical bar, hyphen or en dash with a space on each side is trimmed, on the assumption that it is a brand name, so Oiling a wallet | Northfield becomes Oiling a wallet. Only the last segment goes, and it cannot itself hold a bar, hyphen or en dash, so Guide - Part 2 - Northfield becomes Guide - Part 2. A hyphen inside a word is left alone, and colons never count as separators, so a title such as Guide: oiling a wallet stays whole. Square brackets are removed so they cannot break the link syntax. The note after the colon is the page's meta description; a page without one gets a bare link. The address used is the one the page finally loaded from, after any redirects.",
              "Pages at least two folders deep, such as /guides/oiling/, are grouped under a heading made from their first folder, here Guides. The home page and single-level pages such as /about/ or /pricing/ go under Main pages, which always comes first; the other sections follow from largest to smallest. The summary counts the pages listed, the sections and the pages skipped. If a sitemap or list holds more than 40 addresses, only the first 40 are used and a note gives the full count.",
            ],
          },
          {
            h: "Edit the draft before you upload it",
            p: [
              "Treat the output as a first draft of a reading list, not a finished file. A page that answers with any status other than 200, such as a removed page that serves a not found page, is skipped, and a note under the file lists each skipped address with its reason. Scan the titles that remain and delete any line that does not belong, then run the llms.txt Validator, which checks the format and whether up to 15 of the linked addresses load.",
              "Cut the list down to the pages that explain what you do: core product or service pages, documentation, pricing, policies and contact details. Rewrite descriptions that are slogans into a plain statement of what each page contains, rename Main pages if a better heading fits, and reorder the sections so the most useful one comes first. Keep the summary to one specific sentence about who the site is for and what it offers.",
              "The proposal also suggests offering clean Markdown versions of key pages at the same address with .md added. That is optional and outside what this generator does.",
            ],
          },
          {
            h: "llms.txt, robots.txt and sitemap.xml",
            p: [
              "robots.txt, defined in RFC 9309, tells crawlers which paths they may fetch. llms.txt grants and blocks nothing; llmstxt.org says it can complement robots.txt by providing context for content that is allowed. Do not list pages in llms.txt that your robots.txt disallows, since the two files would then contradict each other.",
              "A sitemap lists every address you want indexed. The proposal says a sitemap is not a substitute for llms.txt, because sitemaps often leave out readable versions of pages and links to outside resources, and usually list far more than fits in a language model's context window. Keep your sitemap complete and your llms.txt selective.",
            ],
          },
        ],
        faq: [
          ["Do ChatGPT, Gemini or Claude use llms.txt?", "We have not found documentation from OpenAI, Google or Anthropic saying that their assistants or crawlers read llms.txt, and the proposal does not claim it either. Their published crawler controls are robots.txt user-agent tokens. Treat llms.txt as optional groundwork until a provider documents otherwise."],
          ["What is the difference between llms.txt and robots.txt?", "robots.txt tells crawlers what they may fetch. llms.txt is a suggested reading list. It grants and blocks nothing."],
          ["Which pages should be in it?", "The pages that best explain what you offer: key product or service pages, documentation, pricing and policies. Leave out tag pages, pagination and thin content."],
          ["Where does the file go, and in what format?", "At the root of the site, so it loads at /llms.txt. The proposal also allows files at deeper paths covering the pages beneath them, but this tool writes one for the root. Serve it as plain text or Markdown; the llms.txt Validator warns when it is served as anything else."],
          ["Why are some of my pages missing from the output?", "A page is left out when it cannot be fetched, does not return HTML or does not answer with status 200. The count shows under Skipped, and a note names each skipped address and the reason. Lines that do not start with a valid web address are ignored, and only the first 40 addresses are used. Add missing pages as URL | Title | Description lines and they are included without being fetched."],
        ],
      },
    },
    {
      slug: "llms-txt-validator", name: "llms.txt Validator", kind: "F", button: "Validate llms.txt",
      lead: "Fetch a site's llms.txt and check its format: title, summary, sections, link syntax and whether the linked pages load.",
      fields: [{ id: "url", label: "Website", type: "url", placeholder: "https://example.com" }],
      test: { url: TEST_URL },
      run: function (v, ctx) {
        var u = PA.url(v.url);
        if (!u) throw new Error("Enter a website address first, for example example.com.");
        var loc = u.origin + "/llms.txt";
        return ctx.page(loc, { accept: "text/plain, text/markdown" }).then(function (pg) {
          if (pg.status !== 200 || /<html[\s>]|<!doctype html/i.test(pg.body.slice(0, 600))) return [{ verdict: ["warn", "Not found", "No llms.txt at " + loc + " (status " + pg.status + (pg.status === 200 ? ", but it returned an HTML page" : "") + ")."] }, { note: "The file is optional. Build one with the llms.txt generator if you want it." }];
          var text = pg.body, lines = text.split(/\r?\n/), checks = [], h1 = lines.filter(function (l) { return /^#\s+\S/.test(l); }), h2 = lines.filter(function (l) { return /^##\s+\S/.test(l); });
          var first = lines.filter(function (l) { return l.trim(); })[0] || "", links = [], bad = [];
          lines.forEach(function (l) { if (!/^\s*[-*]\s+/.test(l)) return; var m = l.match(/^\s*[-*]\s+\[([^\]]+)\]\(([^)\s]+)\)(?::\s*(.*))?$/); if (m) links.push({ text: m[1], url: m[2], desc: m[3] || "" }); else if (/\]\(|https?:\/\//.test(l)) bad.push(l.trim()); });
          checks.push(/text\/(plain|markdown)/.test(pg.type) ? ["pass", "Served as " + pg.type.split(";")[0] + "."] : ["warn", "Served as " + (pg.type || "an unknown type") + ". text/plain or text/markdown is expected."]);
          checks.push(h1.length === 1 && /^#\s+\S/.test(first) ? ["pass", "Starts with one H1 title: " + h1[0].replace(/^#\s+/, "")] : h1.length ? ["warn", "There should be exactly one H1, on the first line. Found " + h1.length + "."] : ["fail", "No H1 title. The file must start with a line such as \"# Site name\"."]);
          checks.push(lines.some(function (l) { return /^>\s*\S/.test(l); }) ? ["pass", "Has a blockquote summary."] : ["warn", "No blockquote summary. Add a line starting with > under the title."]);
          checks.push(h2.length ? ["pass", h2.length + " H2 section(s)."] : ["warn", "No H2 sections. Links are normally grouped under \"## Section\" headings."]);
          checks.push(links.length ? ["pass", links.length + " link(s) in the expected \"- [Title](url): description\" form."] : ["fail", "No links in the expected list format."]);
          if (bad.length) checks.push(["warn", bad.length + " list line(s) contain a link that does not match the format, for example: " + bad[0].slice(0, 100)]);
          var noDesc = links.filter(function (l) { return !l.desc; }).length;
          if (links.length) checks.push(noDesc ? ["info", noDesc + " link(s) have no description after the colon. Descriptions are optional but help."] : ["pass", "Every link has a description."]);
          var sample = PA.uniq(links.map(function (l) { return PA.abs(l.url, loc); }).filter(Boolean)).slice(0, 15);
          return (sample.length ? ctx.statuses(sample) : Promise.resolve([])).then(function (st) {
            var broken = st.filter(function (s) { return s.error || s.status >= 400; });
            if (st.length) checks.push(broken.length ? ["fail", broken.length + " of " + st.length + " linked URLs checked do not load."] : ["pass", "All " + st.length + " linked URLs checked load."]);
            var fails = checks.filter(function (c) { return c[0] === "fail"; }).length;
            return [
              { stats: [["Links", links.length], ["Sections", h2.length], ["Size", PA.bytes(pg.bytes)], ["Links tested", st.length]] },
              { verdict: fails ? ["bad", "Problems", fails + " check(s) failed."] : ["ok", "Valid", "The file follows the proposed llms.txt format."] },
              { title: "Checks", checks: checks },
              st.length ? { title: "Linked URLs tested", table: { head: ["URL", "Status"], rows: st.map(function (s) { return [{ href: s.url }, s.error ? "Error: " + s.error : s.status + (s.hops ? " after " + s.hops + " redirect(s)" : "")]; }) } } : null,
              { note: "llms.txt is a community proposal, and major AI providers have not confirmed that they read it. This validates the format only." },
            ];
          });
        });
      },
      guide: {
        about: [
          "This tool fetches /llms.txt from a site and checks it against the proposed format: a single H1 title first, a blockquote summary, H2 sections, and list items written as a Markdown link followed by an optional description. It then loads up to 15 of the linked pages to confirm they work.",
          "Passing means the file is well formed. It does not mean any AI system reads it: llms.txt remains a proposal that the major providers have not confirmed using.",
        ],
        faq: [
          ["Where must llms.txt be placed?", "At the root of the domain, so it loads at https://yourdomain.com/llms.txt."],
          ["What content type should it use?", "Plain text or Markdown. A server that returns it as HTML usually means the address is falling through to a page template."],
          ["Is llms-full.txt required?", "No. It is an optional companion in the same proposal that holds the full text of the listed pages in one file."],
        ],
      },
    },
    {
      slug: "ai-traffic-regex-generator", name: "AI Traffic Regex Generator for GA4", kind: "C",
      lead: "Generate a regular expression that matches visits from ChatGPT, Perplexity, Gemini, Copilot, Claude and other AI assistants in GA4.",
      fields: AI_SOURCES.map(function (s) { return { id: s[0], label: s[1], type: "checkbox", value: true, half: true }; }),
      run: function (v) {
        var on = AI_SOURCES.filter(function (s) { return v[s[0]]; });
        if (!on.length) return { note: "Tick at least one assistant." };
        var re = on.map(function (s) { return s[2]; }).join("|");
        return [
          { title: "Regular expression", code: re },
          { title: "Use it in a GA4 exploration", text: ["Open Explore and create a free-form exploration.", "Add the dimension \"Session source\" and the metrics Sessions and Engaged sessions.", "Add a filter on Session source, choose \"matches regex\", and paste the expression. GA4 treats \"matches regex\" as a full match, so use the version below there.", "For a permanent view, go to Admin, Data display, Channel groups, create a group, and add a channel named AI assistants with the condition Source matches regex."] },
          { title: "Full-match version", code: ".*(" + re + ").*", note: "For GA4 filters and channel groups, which need the whole value to match." },
          { note: "Only visits that arrive with a referrer are counted. Assistant apps and some browsers send none, and those visits appear as Direct, so the real figure is higher than this shows." },
        ];
      },
      guide: {
        about: [
          "Visits from AI assistants arrive in Google Analytics as ordinary referrals, scattered among other sources. A regular expression that matches the assistants' domains lets you pull them into one view or channel. Tick the assistants you want and copy the expression; the dots are escaped so a domain such as claude.ai cannot match claudexai.",
          "This measures clicks from links inside AI answers. It cannot count every such visit, because desktop and mobile apps often pass no referrer, which analytics records as direct traffic.",
        ],
        faq: [
          ["Why is my AI traffic so low?", "Partly because most AI answers do not lead to a click, and partly because many visits lose their referrer and are counted as direct."],
          ["Can I see which prompts sent the visit?", "No. Assistants do not pass the conversation to the site. You can see the landing page, which hints at the topic."],
          ["Why are Google AI Overviews not in the list?", "Clicks from AI Overviews and AI Mode come from google.com and are reported as Google organic search. They cannot be separated by referrer."],
        ],
      },
    },
    {
      slug: "ai-citation-readiness-checker", name: "AI Citation Readiness Checker", kind: "F", button: "Check page",
      lead: "Check a page for the signals that make it easy for AI search to quote: clear answers, named author, dates, sources, structure and crawler access.",
      fields: [{ id: "url", label: "Page URL", type: "url", placeholder: "https://example.com/guide/" }],
      test: { url: TEST_URL },
      run: function (v, ctx) {
        return PA.getPage(ctx, v.url).then(function (pg) {
          return robotsFor(ctx, pg.url).then(function (r) { return [pg, r]; }, function () { return [pg, null]; });
        }).then(function (x) {
          var pg = x[0], rb = x[1], d = pg.doc, G = {}, add = function (g, s, t, fix) { (G[g] = G[g] || []).push([s, t, s === "pass" ? "" : fix || ""]); };
          var ld = P.jsonld(d), flat = JSON.stringify(ld.items), rob = P.robots(d, pg.headers), hs = P.headings(d), text = P.mainText(d), words = PA.words(text).length;
          var blocked = rb && rb.found ? SEARCH_BOTS.filter(function (b) { return !PA.robotsAllowed(rb.text, new URL(pg.url).pathname, b).allowed; }) : [];
          add("Access", pg.status === 200 ? "pass" : "fail", "Status " + pg.status + ".", "Pages must load with 200 to be used.");
          add("Access", rob.noindex ? "fail" : "pass", rob.noindex ? "The page is noindex." : "The page is indexable.", "Remove noindex.");
          add("Access", /nosnippet|max-snippet:\s*0\b/.test(rob.all) ? "fail" : "pass", /nosnippet|max-snippet:\s*0\b/.test(rob.all) ? "nosnippet or max-snippet:0 is set, which prevents quoting." : "Snippets are allowed.", "Remove nosnippet if you want to be quoted.");
          if (rb && rb.error) add("Access", "fail", "robots.txt answers " + rb.status + ", so crawlers must treat the whole site as blocked.", "Make /robots.txt return 200 or 404.");
          else add("Access", blocked.length ? "warn" : "pass", blocked.length ? "robots.txt blocks AI search crawlers: " + blocked.join(", ") + "." : "AI search crawlers are not blocked by robots.txt.", "Allow the search crawlers of assistants you want to be cited by.");
          add("Access", words >= 150 ? "pass" : "warn", fmt(words) + " words in the HTML the server sends.", "If the content is loaded by JavaScript, many AI crawlers will not see it. Render it on the server.");
          var author = P.meta(d, "author") || (/"author"\s*:/.test(flat) ? "in structured data" : "") || (d.querySelector('[rel~="author"], [itemprop~="author"], .author, .byline') ? "byline on page" : "");
          add("Trust", author ? "pass" : "warn", author ? "Author identified (" + author + ")." : "No author found in meta tags, structured data or a byline.", "Name the person or organisation responsible for the content.");
          var pub = /"datePublished"\s*:/.test(flat) || P.meta(d, "article:published_time") || d.querySelector("time[datetime]"), mod = /"dateModified"\s*:/.test(flat) || P.meta(d, "article:modified_time");
          add("Trust", pub ? "pass" : "warn", pub ? "A publication date is marked up." : "No machine-readable publication date.", "Add datePublished in Article schema or a <time datetime> element.");
          add("Trust", mod ? "pass" : "info", mod ? "A last-modified date is marked up." : "No machine-readable modified date.", "");
          var ext = P.links(d, pg.url).filter(function (l) { return !l.internal; });
          add("Trust", ext.length ? "pass" : "warn", ext.length + " outbound link(s) to other sites.", "Link to the sources behind your facts and figures.");
          add("Trust", ld.items.length ? "pass" : "warn", ld.items.length ? "Structured data present: " + PA.uniq([].concat.apply([], ld.items.map(P.types))).slice(0, 6).join(", ") + "." : "No structured data.", "Add Article, Organization or other markup that matches the page.");
          var h1 = hs.filter(function (h) { return h.level === 1; }), qs = hs.filter(function (h) { return /\?\s*$/.test(h.text) || /^(what|how|why|when|where|who|which|can|does|do|is|are|should)\b/i.test(h.text); });
          add("Structure", h1.length === 1 ? "pass" : "warn", h1.length + " H1 heading(s).", "Use one H1 that states the topic.");
          add("Structure", hs.filter(function (h) { return h.level === 2; }).length >= 2 ? "pass" : "warn", hs.filter(function (h) { return h.level === 2; }).length + " H2 sections.", "Split the page into sections that each cover one question.");
          add("Structure", qs.length ? "pass" : "info", qs.length + " heading(s) phrased as a question.", "");
          var firstP = P.all(d, "main p, article p, p").map(P.txt).filter(function (t) { return PA.words(t).length >= 8; })[0] || "", fw = PA.words(firstP).length;
          add("Structure", fw >= 20 && fw <= 80 ? "pass" : "warn", firstP ? "The first paragraph is " + fw + " words." : "No opening paragraph found.", "Open with a direct answer of two or three sentences before the detail.");
          var lists = P.all(d, "main ul, main ol, article ul, article ol").length || P.all(d, "ol").length, tables = P.all(d, "table").length;
          add("Structure", lists || tables ? "pass" : "info", lists + " list(s) and " + tables + " table(s).", "");
          var all = [].concat.apply([], Object.keys(G).map(function (k) { return G[k]; })), n = function (s) { return all.filter(function (c) { return c[0] === s; }).length; };
          var out = [{ stats: [["Signals present", n("pass") + " of " + (all.length - n("info"))], ["To improve", n("warn")], ["Blocking issues", n("fail")]] }, { verdict: n("fail") ? ["bad", "Blocked", "Something stops this page being used at all. Fix the failed checks first."] : n("warn") > 3 ? ["warn", "Gaps", "The page can be read, but several quotability signals are missing."] : ["ok", "Ready", "The page is accessible and clearly structured."] }];
          Object.keys(G).forEach(function (g) { out.push({ title: g, checks: G[g] }); });
          out.push({ note: "These are signals that make a page easier to retrieve and quote. They do not predict whether an AI system will cite it; that also depends on the question, the competition and each system's own index." });
          return out;
        });
      },
      guide: {
        about: [
          "AI search systems answer questions by retrieving pages and quoting passages from them. A page can only be used if the system's crawler may fetch it, if the content is in the HTML, and if a passage stands on its own as an answer. This tool checks those conditions on one page: crawler access and indexing rules, signs of authorship and sourcing, and whether the structure offers clear, self-contained answers.",
          "It reports signals, not a prediction. No tool can tell you whether a given assistant will cite a page, because that depends on the query and on the other pages available. What you can control is whether the page is reachable, credible and easy to extract from.",
        ],
        faq: [
          ["How do I get cited by AI search?", "Be retrievable and be the clearest answer: allow the search crawlers, put the answer near the top in plain sentences, support claims with sources, and show who wrote the page and when."],
          ["Do AI crawlers run JavaScript?", "Many do not. Content that only appears after scripts run may be invisible to them, so the important text should be in the server's HTML."],
          ["Is this different from normal SEO?", "Mostly it is the same work. Pages that rank well in search are the ones AI systems retrieve most often, so indexing, clarity and authority still come first."],
        ],
      },
    },
    {
      slug: "wikidata-entity-lookup", name: "Wikidata Entity Lookup and sameAs Builder", kind: "A", button: "Look up",
      lead: "Find the Wikidata ID for a company, person or thing and build a sameAs block for your schema markup.",
      fields: [{ id: "q", label: "Name", type: "text", placeholder: "e.g. Mozilla Foundation", half: true }, { id: "type", label: "Schema type", type: "select", half: true, value: "Organization", options: ["Organization", "Person", "Brand", "Place", "Thing"] }],
      test: { q: "Mozilla Foundation" },
      run: function (v, ctx) {
        var q = v.q.trim();
        if (!q) throw new Error("Type the name of an organisation, person or thing.");
        return ctx.up("wikidata", { q: q, lang: "en" }).then(function (d) {
          if (!d.results.length) return [{ verdict: ["warn", "No match", "Wikidata has no entity matching \"" + q + "\". Only notable entities with their own entry are listed."] }];
          var e = d.results[0], same = PA.uniq([e.url].concat(e.sameAs)), ld = { "@context": "https://schema.org", "@type": v.type, name: e.label || q };
          if (e.description) ld.description = e.description;
          if (e.website) ld.url = e.website;
          ld.sameAs = same;
          return [
            { title: "Matches", table: { head: ["ID", "Name", "Description", "Wikipedia", "Website"], rows: d.results.map(function (r) { return [{ href: r.url, text: r.id }, r.label, r.description, r.wikipedia ? { href: r.wikipedia, text: "Article" } : "", r.website ? { href: r.website, text: PA.host(r.website) } : ""]; }) } },
            { title: "JSON-LD for the first match (" + e.id + ")", code: '<script type="application/ld+json">\n' + JSON.stringify(ld, null, 2) + "\n</script>", download: "sameas.html" },
            { note: "Check the first match is the right entity before using the code. Data from Wikidata, available under CC0." },
          ];
        });
      },
      guide: {
        about: [
          "Wikidata is the open database behind Wikipedia's facts, and every entry has a stable ID such as Q9531. Search engines and knowledge graphs use these IDs to tell entities with similar names apart. Linking your organisation or author to its Wikidata entry through the sameAs property is the standard way to say: this page is about that exact entity.",
          "This tool searches Wikidata, lists the matches, and builds JSON-LD with sameAs links to the Wikidata entry, the Wikipedia article and any official social profiles recorded there.",
        ],
        faq: [
          ["What is sameAs used for?", "It lists other URLs that identify the same entity: its Wikipedia and Wikidata pages and official profiles. It helps machines connect your site to what they already know."],
          ["What if my business is not on Wikidata?", "Most small businesses are not, and that is normal. Use sameAs with your official social and directory profiles instead. Do not create a Wikidata entry that fails its notability rules."],
          ["Does sameAs improve rankings?", "It is not a ranking factor. It helps with entity recognition, which can affect knowledge panels and how reliably AI systems attribute information to you."],
        ],
      },
    },
    {
      slug: "token-counter", name: "Token Counter", kind: "C",
      lead: "Estimate how many tokens a piece of text uses in a language model, from its characters and words.",
      fields: [{ id: "text", label: "Text", type: "textarea", rows: 8, value: "Tokens are the units a language model reads. A token is often a whole short word, but longer or rarer words are split into several pieces, and punctuation counts too. As a rule of thumb for English, one token is about four characters, or three quarters of a word." }, { id: "price", label: "Price per million input tokens", hint: "optional", type: "number", value: "", half: true, min: 0 }],
      run: function (v) {
        var t = v.text;
        if (!t.trim()) return { note: "Paste text to estimate its tokens." };
        var chars = t.length, words = PA.words(t).length, byChars = chars / 4, byWords = words / 0.75, cjk = (t.match(/[぀-ヿ㐀-鿿가-힯]/g) || []).length;
        var est = cjk > chars * 0.2 ? cjk * 1.5 + (chars - cjk) / 4 : (byChars + byWords) / 2, lo = Math.round(est * 0.85), hi = Math.round(est * 1.15), price = PA.num(v.price);
        return [
          { stats: [["Estimated tokens", fmt(est)], ["Likely range", fmt(lo) + " to " + fmt(hi)], ["Characters", fmt(chars)], ["Words", fmt(words)], price > 0 ? ["Estimated cost", "$" + ((est / 1e6) * price).toFixed(est / 1e6 * price < 0.01 ? 5 : 3)] : null].filter(Boolean) },
          { title: "How the estimate is made", table: { head: ["Method", "Tokens"], rows: [["Characters divided by 4", fmt(byChars)], ["Words divided by 0.75", fmt(byWords)]].concat(cjk ? [["Chinese, Japanese or Korean characters at about 1.5 tokens each", fmt(cjk * 1.5)]] : []) } },
          { note: "This is an estimate. Each model family has its own tokenizer, so the true count differs by model, and code, URLs, numbers and non-English text use more tokens than plain English prose." },
        ];
      },
      guide: {
        about: [
          "Language models do not read words. They read tokens, which are word fragments produced by a tokenizer. Limits and prices are set in tokens, so it helps to know roughly how many a text will use. This counter applies the two common rules of thumb for English, about four characters per token and about three quarters of a word per token, and shows the average with a range.",
          "It is an approximation by design. The exact count depends on the model, since each family uses a different tokenizer. For billing or a hard context limit, use the tokenizer or token-counting endpoint the model's provider publishes.",
        ],
        faq: [
          ["How many tokens is 1,000 words?", "Roughly 1,300 to 1,400 tokens for ordinary English. Technical text, code and other languages come out higher."],
          ["Why does the count differ between models?", "Each model family splits text with its own vocabulary. The same sentence can be a different number of tokens in each."],
          ["Do spaces and punctuation count?", "Yes. Punctuation marks are usually their own tokens, and a space is normally attached to the word that follows it."],
        ],
      },
    },
    {
      slug: "google-search-by-country", name: "Google Search by Country URL Builder", kind: "C",
      lead: "Build a Google search link that shows results as seen from another country and in another language.",
      fields: [
        { id: "q", label: "Search", type: "text", value: "leather wallet" },
        { id: "gl", label: "Country", type: "select", half: true, value: "GB", options: ["US", "GB", "CA", "AU", "IN", "DE", "FR", "ES", "IT", "NL", "BR", "MX", "JP", "KR", "SG", "AE", "ZA", "NG", "PK", "BD", "ID", "PH", "TR", "PL", "SE", "IE", "NZ"].map(function (c) { return [c, countryName(c) + " (" + c.toLowerCase() + ")"]; }) },
        { id: "hl", label: "Interface language", type: "select", half: true, value: "en", options: ["en", "es", "fr", "de", "it", "pt", "nl", "pl", "sv", "tr", "ar", "hi", "bn", "ur", "id", "ja", "ko", "zh"].map(function (c) { return [c, langName(c) + " (" + c + ")"]; }) },
        { id: "site", label: "Limit to a site", hint: "optional", type: "text", half: true, placeholder: "example.com" },
        { id: "news", label: "Result type", type: "select", half: true, value: "", options: [["", "Web"], ["nws", "News"], ["isch", "Images"], ["vid", "Videos"]] },
      ],
      run: function (v) {
        var q = v.q.trim();
        if (!q) return { note: "Type a search." };
        var full = q + (v.site.trim() ? " site:" + PA.host(v.site) : ""), url = "https://www.google.com/search?q=" + encodeURIComponent(full).replace(/%20/g, "+") + "&gl=" + v.gl.toLowerCase() + "&hl=" + v.hl + "&pws=0" + (v.news ? "&tbm=" + v.news : "");
        return [
          { title: "Search link", code: url },
          { html: '<p><a class="btn" href="' + PA.esc(url) + '" target="_blank" rel="noopener">Open in Google</a></p>' },
          { title: "What the parameters do", table: { head: ["Parameter", "Meaning"], rows: [["gl=" + v.gl.toLowerCase(), "Country to show results for: " + countryName(v.gl)], ["hl=" + v.hl, "Language of the Google interface: " + langName(v.hl)], ["pws=0", "Asks Google not to personalise results"]] } },
          { note: "This is close to what a searcher in that country sees, not identical. Google also uses your real location for local results, which only a connection from that country reproduces. Open the link in a private window." },
        ];
      },
      guide: {
        about: [
          "Google tailors results to the searcher's country and language. To check rankings in another market without travelling, add two parameters to the search address: gl for the country and hl for the interface language. This builder assembles the link, adds pws=0 to ask for unpersonalised results, and can limit the search to one site.",
          "The result is a good approximation for national rankings. It is weaker for searches with local intent, such as \"plumber near me\", where Google relies on the device's actual location.",
        ],
        faq: [
          ["Is this the same as using a VPN?", "Not quite. The gl parameter tells Google which country's results to show, but map packs and local results still follow your real location. A VPN changes that too."],
          ["Why use a private window?", "It removes your sign-in and search history from the picture, which otherwise shifts results towards sites you visit."],
          ["Can I show more results per page?", "Google no longer reliably honours the old num parameter, so this builder leaves it out."],
        ],
      },
    },
    {
      slug: "hreflang-sitemap-generator", name: "Hreflang Sitemap Generator", kind: "C",
      lead: "Generate an XML sitemap with hreflang alternates for every language version of each page, including x-default.",
      fields: [{ id: "rows", label: "Pages", hint: "one page per line, versions separated by |, each as code=URL", type: "textarea", rows: 6, value: "en=https://example.com/ | de=https://example.com/de/ | fr=https://example.com/fr/ | x-default=https://example.com/\nen=https://example.com/pricing/ | de=https://example.com/de/preise/ | fr=https://example.com/fr/tarifs/" }],
      run: function (v) {
        var groups = [], checks = [], xe = function (s) { return String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;"); };
        PA.lines(v.rows).forEach(function (line, i) {
          var g = [];
          line.split(/\s*\|\s*/).forEach(function (part) {
            var m = part.match(/^([^=\s]+)\s*=\s*(\S+)$/);
            if (!m) { if (part.trim()) checks.push(["fail", "Line " + (i + 1) + ": \"" + part.slice(0, 60) + "\" is not in the form code=URL."]); return; }
            var h = hreflang(m[1]), u = PA.url(m[2]);
            if (!h.ok) checks.push(["fail", "Line " + (i + 1) + ": " + m[1] + ": " + h.problem]);
            if (!u) checks.push(["fail", "Line " + (i + 1) + ": " + m[2] + " is not a valid URL."]);
            if (h.ok && u) g.push({ lang: h.norm, url: u.toString() });
          });
          var dup = PA.count(g.map(function (x) { return x.lang; })).filter(function (c) { return c[1] > 1; });
          if (dup.length) checks.push(["fail", "Line " + (i + 1) + ": the code " + dup[0][0] + " is used more than once."]);
          if (g.length === 1) checks.push(["warn", "Line " + (i + 1) + " has only one version, so it needs no hreflang."]);
          if (g.length) groups.push(g);
        });
        if (!groups.length) return [{ note: "Add one line per page: en=https://example.com/ | de=https://example.com/de/" }].concat(checks.length ? [{ title: "Problems", checks: checks }] : []);
        if (!groups.some(function (g) { return g.some(function (x) { return x.lang === "x-default"; }); })) checks.push(["info", "No x-default. It is optional, and useful when you have a language selector or a global fallback page."]);
        var xml = ['<?xml version="1.0" encoding="UTF-8"?>', '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">'], n = 0;
        groups.forEach(function (g) {
          PA.uniq(g.filter(function (x) { return x.lang !== "x-default"; }).map(function (x) { return x.url; })).forEach(function (loc) {
            n++; xml.push("  <url>", "    <loc>" + xe(loc) + "</loc>");
            g.forEach(function (x) { xml.push('    <xhtml:link rel="alternate" hreflang="' + x.lang + '" href="' + xe(x.url) + '"/>'); });
            xml.push("  </url>");
          });
        });
        xml.push("</urlset>");
        if (!checks.some(function (c) { return c[0] === "fail"; })) checks.unshift(["pass", "Every URL lists all versions of its page, including itself, so the annotations are reciprocal."]);
        return [
          { stats: [["Page groups", groups.length], ["URLs in sitemap", n], ["Languages", PA.uniq([].concat.apply([], groups.map(function (g) { return g.map(function (x) { return x.lang; }); }))).length]] },
          { title: "Checks", checks: checks },
          { title: "sitemap.xml", code: xml.join("\n") + "\n", download: "hreflang-sitemap.xml", mime: "application/xml" },
        ];
      },
      guide: {
        about: [
          "Hreflang tells search engines which language or country version of a page to show each searcher. It can be declared in the HTML head, in HTTP headers, or in an XML sitemap. The sitemap method keeps the annotations in one file, which is easier to maintain on large sites and adds no weight to the pages. This generator writes that sitemap from a list of page groups.",
          "Each URL entry lists every version of the page, itself included. That reciprocity is the rule most hreflang setups break: if the German page names the English one but not the reverse, the pair is ignored.",
        ],
        faq: [
          ["Should I use sitemap hreflang or HTML tags?", "Either works; choose one method. Sitemaps suit large sites and non-HTML files. Tags are simpler for a handful of pages."],
          ["What is x-default?", "The version to show when no other language or country matches, typically a global page or a language selector."],
          ["Do all language versions need the same domain?", "No. Hreflang works across domains, for example example.com and example.de, as long as each version references the others."],
        ],
      },
    },
    {
      slug: "hreflang-language-codes", name: "Hreflang Language and Country Codes", kind: "C",
      lead: "Look up valid ISO language and country codes for hreflang, and check whether a value such as en-GB is correct.",
      fields: [{ id: "check", label: "Check an hreflang value", type: "text", value: "en-UK", half: true, placeholder: "en-GB" }, { id: "find", label: "Search the code lists", type: "text", value: "", half: true, placeholder: "e.g. Portuguese or Brazil" }],
      run: function (v) {
        var out = [], c = v.check.trim(), f = v.find.trim().toLowerCase();
        if (c) { var h = hreflang(c); out.push({ verdict: h.ok ? ["ok", "Valid", h.norm + ": " + h.what] : ["bad", "Not valid", h.problem] }); }
        var match = function (l) { return !f || l[0].toLowerCase() === f || l[1].toLowerCase().indexOf(f) > -1; };
        var L = LANGS.filter(match), C = COUNTRIES.filter(match);
        out.push({ title: "Language codes (ISO 639-1)", csv: "language-codes.csv", table: { head: ["Code", "Language"], rows: L.map(function (l) { return [l[0], l[1]]; }), max: 300 }, empty: "No language matches." });
        out.push({ title: "Country codes (ISO 3166-1 alpha-2)", csv: "country-codes.csv", table: { head: ["Code", "Country"], rows: C.map(function (l) { return [l[0], l[1]]; }), max: 300 }, empty: "No country matches." });
        out.push({ note: "Format: language alone (en), or language-COUNTRY (en-GB). The language comes first and is required; a country on its own is not valid. The lists cover the codes in common use." });
        return out;
      },
      guide: {
        about: [
          "An hreflang value is a language code, optionally followed by a hyphen and a country code. The language uses ISO 639-1, two lower-case letters. The country uses ISO 3166-1 alpha-2, two upper-case letters. This page lists both sets, lets you search them, and checks a value you type against the common mistakes.",
          "The most frequent errors are using UK instead of GB, writing a country without a language, using an underscore instead of a hyphen, and inventing regions such as EU or LA. Search engines ignore values they cannot parse.",
        ],
        faq: [
          ["Is it en-UK or en-GB?", "en-GB. The ISO country code for the United Kingdom is GB. UK is reserved but is not the assigned code, and Google does not accept it for hreflang."],
          ["Can I use a country code alone?", "No. The language is required. To target a country in any language you still need a language code for each version."],
          ["Does capitalisation matter?", "Search engines accept any case, but the convention is lower-case language and upper-case country, which makes mistakes easier to spot."],
        ],
      },
    },
    {
      slug: "query-fan-out-generator", name: "Query Fan-Out Generator", kind: "AI", button: "Generate sub-queries",
      lead: "See the related sub-queries an AI search engine is likely to run for a question, so you can cover them on your page.",
      fields: [{ id: "q", label: "Search or question", type: "text", placeholder: "e.g. best standing desk for a small home office" }],
      test: { q: "best standing desk for a small home office" },
      run: function (v, ctx) {
        var q = v.q.trim().replace(/\?+$/, "");
        if (!q) throw new Error("Type the search or question you want to rank for.");
        var core = q.replace(/^(what is|what are|how to|how do i|how does|why is|why do|best|top|the best)\s+/i, "").trim() || q, yr = new Date().getFullYear();
        var T = [["definition", "what is " + core], ["definition", core + " explained"], ["how-to", "how to choose " + core], ["how-to", "how does " + core + " work"], ["comparison", core + " vs alternatives"], ["comparison", "best " + core + " compared"], ["cost", core + " price"], ["cost", "is " + core + " worth it"], ["alternatives", "alternatives to " + core], ["problems", core + " problems"], ["problems", "common mistakes with " + core], ["reviews", core + " reviews"], ["reviews", core + " reddit"], ["specification", core + " features to look for"], ["recent", "best " + core + " " + yr]];
        return ctx.ai("seo_fanout", { query: q }).then(function (ai) {
          var list = ai && Array.isArray(ai.queries) && ai.queries.length ? ai.queries.map(function (x) { return [String(x.type || "related"), String(x.q || "")]; }).filter(function (x) { return x[1]; }) : T;
          return [
            { stats: [["Sub-queries", list.length], ["Types", PA.uniq(list.map(function (x) { return x[0]; })).length]] },
            { title: "Likely sub-queries for \"" + q + "\"", csv: "query-fan-out.csv", table: { head: ["Type", "Sub-query"], rows: list.sort(function (a, b) { return a[0] < b[0] ? -1 : a[0] > b[0] ? 1 : 0; }) } },
            { note: (ai ? "Written by AI." : "Built from common query patterns.") + " This is a plausible set, not a record of what any search engine ran. Use it as a checklist of angles your page or site should answer." },
          ];
        });
      },
      guide: {
        about: [
          "Query fan-out is the term Google uses for how its AI search features work: instead of running one search for a question, the system breaks it into several related searches, retrieves results for each, and writes an answer from the combined set. A page is more likely to be drawn on if it, or the site around it, answers those related searches as well as the main one.",
          "This tool suggests the sub-queries a question is likely to fan out into, grouped by type: definitions, comparisons, costs, problems and so on. The engines do not publish the queries they run, so the list is an informed guess to plan content with, not data.",
        ],
        faq: [
          ["Can I see the real fan-out queries Google uses?", "No. Google does not expose them. Any tool that lists them, including this one, is modelling likely queries."],
          ["How do I use the list?", "Check each sub-query against your content. Cover the important ones as sections on the page or as separate linked pages, and answer each directly."],
          ["Is this different from keyword research?", "It is the same idea viewed from one question outward: the cluster of related needs behind a search, which is what topical coverage has always meant."],
        ],
      },
    },
  ]);
})(typeof module === "object" && module.exports ? require("../kit.js") : window.PA);
