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
      lead: "Free AI crawler checker: test robots.txt against 17 AI bots, including GPTBot, ClaudeBot, PerplexityBot and Google-Extended, and see which are blocked and why.",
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
      guideUpdated: "December 2026 against OpenAI's crawler documentation, Anthropic's help article on its crawlers, Perplexity's crawler documentation, Google's crawler documentation and Google-Extended overview, Google's June 2026 announcement of the Search Console control for generative AI Search features, Apple's Applebot documentation, Common Crawl's CCBot page and RFC 9309 (the Robots Exclusion Protocol)",
      guide: {
        about: [
          "The Passive Array AI Crawler Access Checker is a free tool, with no sign-up, that answers one question: does a site's robots.txt let a given AI company's bot fetch a given address? Enter a site or a full page URL and press Check AI crawlers. The checker downloads robots.txt from the root of that host and tests 17 user-agent tokens from 12 operators against the path you entered, then marks each one Allowed or Blocked and names the rule that decided it.",
          "OpenAI and Anthropic each run separate bots for training, search indexing and user-triggered fetches, and Perplexity runs separate bots for search indexing and user fetches, so the token you block decides which job stops. OpenAI documents GPTBot for crawling content that may be used in training its generative AI foundation models, OAI-SearchBot for search, and ChatGPT-User for visiting a page when someone asks ChatGPT or a custom GPT a question. Anthropic documents ClaudeBot for enhancing the utility and safety of its generative AI models, with blocked sites left out of future training datasets, Claude-SearchBot for improving search result quality, and Claude-User for fetching pages when people ask Claude questions. Perplexity documents PerplexityBot for surfacing and linking websites in its search results, and Perplexity-User for fetches made to answer a user. The Purpose column carries that split for every row.",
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
            h: "Which AI crawlers does the checker test, and what do its verdicts mean?",
            p: [
              "The AI Crawler Access Checker tests 17 user-agent tokens from 12 operators, sorted by the purpose shown in the Purpose column. The training crawlers are GPTBot (OpenAI), ClaudeBot (Anthropic), Bytespider (ByteDance) and cohere-ai (Cohere), plus CCBot (Common Crawl), whose open dataset is used for training. Google-Extended (Google) and Applebot-Extended (Apple) are training control tokens: neither is a separate crawler; each tells an existing crawler what the content may be used for.",
              "The AI search indexing crawlers are OAI-SearchBot (OpenAI), Claude-SearchBot (Anthropic) and PerplexityBot (Perplexity), and these three decide the AI search blocked verdict. The user-triggered fetchers are ChatGPT-User (OpenAI), Claude-User (Anthropic), Perplexity-User (Perplexity), DuckAssistBot (DuckDuckGo) and MistralAI-User (Mistral). Amazonbot (Amazon), for search and training, and Meta-ExternalAgent (Meta), for training and indexing, have a mixed purpose. Any other bot is not listed in the table, and under RFC 9309 it follows your asterisk group unless your file names it.",
              "The AI Crawler Access Checker gives one of five verdicts for the path you entered, chosen in this order:",
            ],
            list: [
              "robots.txt error: robots.txt answered with a server error in the 500s, so every row is marked Blocked, as RFC 9309 requires, until the file returns 200 or 404.",
              "No robots.txt: there is no readable file, because the request returned a status other than 200 or returned an HTML page instead of a text file. Every crawler is allowed by default.",
              "AI search blocked: at least one of OAI-SearchBot, Claude-SearchBot or PerplexityBot is blocked, so that assistant cannot index the path for its answers. The verdict names the blocked tokens.",
              "Partly blocked: some crawlers are blocked, but all three AI search crawlers are allowed. This is the usual result for a site that refuses training and stays in AI search.",
              "All allowed: no AI crawler in the list is blocked for this path.",
            ],
          },
          {
            h: "How does the checker decide whether an AI crawler is allowed, and what happens when you block each token?",
            p: [
              "The AI Crawler Access Checker applies the matching rules of RFC 9309 to each token. For each token, the checker first collects the groups in your file that apply to it. A group applies when one of its User-agent values equals the token, case ignored, once anything from a slash onward is dropped, so GPTBot/1.1 counts as GPTBot. A name that only appears inside the token does not count: a group for Applebot says nothing about Applebot-Extended. If no group names the token, every asterisk group applies instead. The Allow and Disallow lines of all the groups that apply are pooled, the longest path that matches the tested path wins, and Allow wins a tie. The asterisk and dollar wildcards are understood.",
              "Deciding rule then reads, for example, Disallow: / (group: gptbot), which means a GPTBot group's block on everything applies; when several groups apply, the bracket names the first of them. No matching rule in group * means the asterisk groups were used but none of their lines covers this path, so the bot is allowed. No rule applies means there is no robots.txt to read, or the file has neither a group for the bot nor an asterisk group.",
              "These rules come from RFC 9309, the Robots Exclusion Protocol. It says crawlers must use case-insensitive matching to find the group for their product token, that the rules of every group matching a user agent must be combined into one group, and that a crawler with no matching group must obey the asterisk group if there is one. So a file that names GPTBot in two places is read here as one GPTBot group, as the RFC asks, and an Applebot-Extended row is decided only by a group that names Applebot-Extended or, failing that, by the asterisk groups.",
              "The no robots.txt verdict says every crawler is allowed, and that is what RFC 9309 says for a file that answers with a 4xx status. A 5xx status is different: the RFC says the crawler must then assume complete disallow, and the checker follows it. A status in the 500s gives the verdict robots.txt error, marks every row Blocked with the status as its deciding rule, and shows Error and the code in the summary. Fix the server error, then check again.",
              "Blocking a training token such as GPTBot or ClaudeBot keeps a site's future content out of that company's model training, while blocking a search token such as OAI-SearchBot, Claude-SearchBot or PerplexityBot takes the site out of that assistant's search answers. A broad User-agent: * group with Disallow: / does both at once for every bot without a group of its own. This is what each operator's documentation says about the tokens in the table:",
            ],
            list: [
              "GPTBot: OpenAI says disallowing it indicates a site's content should not be used in training generative AI foundation models.",
              "OAI-SearchBot: OpenAI says sites opted out of it will not be shown in ChatGPT search answers, though they can still appear as navigational links, and recommends allowing it. OpenAI says robots.txt changes can take about 24 hours to reach its search systems.",
              "ChatGPT-User: OpenAI says it is not used to decide whether content may appear in Search and, because its actions are started by a user, robots.txt rules may not apply.",
              "ClaudeBot, Claude-SearchBot and Claude-User: Anthropic says its bots honour robots.txt and also support the non-standard Crawl-delay line. Disallowing ClaudeBot excludes the site's future materials from its training data; blocking Claude-SearchBot may reduce the site's visibility in user search results; blocking Claude-User stops Claude fetching your pages for user queries. Rules have to be set on every subdomain.",
              "PerplexityBot and Perplexity-User: Perplexity says PerplexityBot is not used to crawl content for AI foundation models, that Perplexity-User generally ignores robots.txt rules because a user asked for the fetch, and that changes may take up to 24 hours to take effect.",
              "Google-Extended: Google says it controls whether content Google crawls is used to train future generations of its foundation models and for grounding in its generative AI products, aside from Search. It does not affect inclusion in Google Search and is not a ranking signal.",
              "Applebot-Extended: Apple says it does not crawl webpages, that pages which disallow it can still be included in search results, and that site rules for it are not considered in ranking for Search.",
              "CCBot: Common Crawl's page tells sites to add a User-agent: CCBot group with Disallow: / to stop it crawling, and warns that some crawlers falsely identify themselves as CCBot.",
            ],
          },
          {
            h: "Which AI crawlers should you allow, and what are the limits of the AI Crawler Access Checker?",
            p: [
              "Allow the AI search crawlers and user-triggered fetchers if you want ChatGPT search, Claude and Perplexity to find and cite your pages, and decide on the training crawlers separately. The jobs use separate tokens: OpenAI documents GPTBot for training and OAI-SearchBot for ChatGPT search, Anthropic separates ClaudeBot for training from Claude-SearchBot for search, and Perplexity says PerplexityBot is not used to crawl content for AI foundation models. One setup refuses training and allows search; another allows everything. Either choice is legitimate, but make it per token, not with one asterisk rule.",
              "An easy mistake is a User-agent: * group with Disallow: /, added to keep out scrapers, that also blocks OAI-SearchBot, Claude-SearchBot and PerplexityBot because they have no group of their own. The AI search blocked verdict catches it. To fix it, give each search crawler its own group with Allow: /, since a crawler that finds its own group ignores the asterisk group. The AI Bot Robots.txt Generator on Passive Array writes the groups for each purpose, and this checker confirms the result after you upload it.",
              "The AI Crawler Access Checker reads one robots.txt file and reports what it asks for. It does not cover:",
            ],
            list: [
              "Firewalls and bot protection. A CDN, firewall or hosting rule that answers AI bots with 403 or a challenge page blocks them even when robots.txt allows them. Check your bot-protection settings and server logs.",
              "Page-level controls. Robots meta tags and X-Robots-Tag headers such as noindex or nosnippet are not read.",
              "Compliance. robots.txt shows what you asked for, not what a crawler did, and some operators say their user-triggered fetchers may not follow it.",
              "Other bots and other hosts. Only the 17 listed tokens are tested, and only the host you typed: each subdomain serves its own robots.txt.",
              "Non-standard lines. Crawl-delay, Sitemap and other lines outside User-agent, Allow and Disallow are ignored.",
              "A robots.txt that varies by visitor. The file is fetched with Passive Array's own user agent. If your server returns a different file to real AI bots, or answers this request with 403, the result describes what Passive Array received; a 403 is reported as No robots.txt, which RFC 9309 treats as allow all.",
              "Changes in the last minute. Fetched files are cached for up to 60 seconds, so check again a minute after uploading. The check then confirms what you published, not when each operator picks it up: OpenAI says its search systems can take about 24 hours to adjust, and Perplexity says its systems may take up to 24 hours to reflect changes.",
              "Future tokens. Google says it intends to support a shared training preference token, __usage_ai-training, in early 2027. The checker does not test it yet.",
            ],
          },
        ],
        faq: [
          ["Does blocking GPTBot remove my site from ChatGPT answers?", "Blocking GPTBot does not remove a site from ChatGPT's search answers. OpenAI documents GPTBot for training and OAI-SearchBot for showing sites in ChatGPT search, so a group that blocks only GPTBot leaves search alone. Block OAI-SearchBot only if you are willing to drop out of those answers."],
          ["Do AI crawlers obey robots.txt?", "Whether an AI crawler obeys robots.txt depends on the bot, and only its operator can say. Anthropic says its bots honour robots.txt; OpenAI says robots.txt rules may not apply to ChatGPT-User; Perplexity says Perplexity-User generally ignores them. RFC 9309 itself says the rules are not a form of access authorization, so this checker shows what your file asks for, not what any bot did. Your server logs show actual visits."],
          ["What does Google-Extended control?", "Google-Extended is a robots.txt token that, in Google's words, lets publishers manage whether content Google crawls is used to train its future foundation models and for grounding in its generative AI products, aside from Search. It does not affect inclusion or ranking in Google Search. To keep a site out of AI Overviews, AI Mode and AI Overviews in Discover, Google added a separate toggle in Search Console, announced on June 3, 2026 and rolled out to all websites worldwide by August 31, 2026; Google says that setting is not used as a ranking signal outside those features."],
          ["Should I block AI crawlers by IP address instead?", "Anthropic advises against it: blocking its IP addresses can stop its bots reading your robots.txt at all, so an opt-out may not work reliably. Use robots.txt groups for the tokens you want to refuse, and keep firewall rules for traffic that ignores them."],
          ["How do I block AI training but stay in AI search answers?", "Give the training tokens a group with Disallow: / and the search tokens a group with Allow: /. For example, one group lists User-agent: GPTBot, User-agent: ClaudeBot, User-agent: Google-Extended and User-agent: CCBot with Disallow: /, and another lists User-agent: OAI-SearchBot, User-agent: Claude-SearchBot and User-agent: PerplexityBot with Allow: /. Run the AI Crawler Access Checker afterwards: the verdict should read Partly blocked, not AI search blocked."],
        ],
      },
    },
    {
      slug: "ai-bot-robots-txt-generator", name: "AI Bot Robots.txt Generator", kind: "C",
      lead: "Generate robots.txt groups that block or allow 17 AI crawlers by purpose: training, AI search and user-triggered fetches, for the whole site or chosen folders.",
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
      guideUpdated: "December 2026 against RFC 9309 (the Robots Exclusion Protocol) and the crawler documentation of OpenAI, Anthropic, Perplexity and Google",
      guide: {
        about: [
          "The AI Bot Robots.txt Generator is a free Passive Array tool that writes robots.txt groups for 17 AI crawler tokens from 12 operators, sorted by purpose into three groups: 9 training crawlers, 3 AI search crawlers and 5 user-triggered fetchers. You choose Block or Allow for each group, optionally list folders to protect, and copy the rules or download them as robots-ai.txt. The generator runs in your browser and sends nothing you type to a server.",
          "The training group holds GPTBot, ClaudeBot, Google-Extended, Applebot-Extended, CCBot, Bytespider, Amazonbot, Meta-ExternalAgent and cohere-ai. The AI search group holds OAI-SearchBot, Claude-SearchBot and PerplexityBot. The user-triggered group holds ChatGPT-User, Claude-User, Perplexity-User, DuckAssistBot and MistralAI-User. Passive Array's crawler list gives Amazonbot a mixed purpose (search and training) and Meta-ExternalAgent another (training and indexing); the generator puts both in the training group, so blocking training blocks them completely.",
        ],
        how: [
          "Set Training crawlers to Block or Allow. The default is Block.",
          "Set AI search crawlers and User-triggered fetchers. Both default to Allow, which keeps your pages available to ChatGPT search, Claude and Perplexity answers.",
          "To block folders instead of the whole site, type one path per line in Paths to protect instead of the whole site, for example /members/. A path without a leading slash gets one added. The paths apply to every group set to Block; an allowed group keeps Allow: /.",
          "Copy the rules or download robots-ai.txt, and add the groups to the robots.txt file at the root of your site, next to your existing rules for Googlebot and other search engines.",
          "Check the live file with the AI Crawler Access Checker on Passive Array to confirm that each token is allowed or blocked as you meant.",
        ],
        sections: [
          {
            h: "What does the default AI bot robots.txt look like?",
            p: ["With the defaults (training blocked, AI search and user-triggered fetchers allowed, no paths), the AI Bot Robots.txt Generator reports 9 crawlers blocked and 8 allowed and writes three groups. Listing folders changes only the blocked groups:"],
            list: [
              "# Training: blocked, then nine User-agent lines (GPTBot, ClaudeBot, Google-Extended, Applebot-Extended, CCBot, Bytespider, Amazonbot, Meta-ExternalAgent and cohere-ai) and Disallow: /.",
              "# AI search: allowed, then User-agent lines for OAI-SearchBot, Claude-SearchBot and PerplexityBot, and Allow: /.",
              "# User-triggered fetchers: allowed, then User-agent lines for ChatGPT-User, Claude-User, Perplexity-User, DuckAssistBot and MistralAI-User, and Allow: /.",
              "With /members/ and research/ in the paths box, the training group ends in Disallow: /members/ and Disallow: /research/ instead of Disallow: /, and its comment reads # Training: blocked from listed paths. The counts stay 9 blocked and 8 allowed, because they count tokens, not paths.",
            ],
          },
          {
            h: "How do the generated groups interact with your existing robots.txt?",
            p: [
              "Under RFC 9309, the Robots Exclusion Protocol, a crawler obeys the group that names its token, and the User-agent: * group applies only when no group names the crawler. Once the generated groups are in your file, each of the 17 tokens follows its own group alone. An allowed group with Allow: / therefore lets those crawlers fetch paths that your asterisk group disallows, such as /cart/ or /admin/. Copy any Disallow lines you still want into each allowed group.",
              "RFC 9309 also says that the rules of every group matching a crawler are combined into one group. If a token such as GPTBot already has a group in your file, the old and new rules merge, the longest matching path decides, and Allow wins a tie. Delete the old group so that each token appears once.",
              "A blocked group with folder paths blocks only those folders. The rest of the site stays open to those crawlers, again without your asterisk rules.",
            ],
          },
          {
            h: "What can robots.txt not control for AI bots?",
            p: ["robots.txt is a request, not access control: RFC 9309 says its rules are not a form of access authorization. Each operator decides how its bots treat the file, and the user-triggered group is where they differ most. What the operators say, as of December 2026:"],
            list: [
              "OpenAI says that because ChatGPT-User actions are started by a user, robots.txt rules may not apply, and that it can take about 24 hours after a robots.txt update for its search systems to adjust.",
              "Perplexity says Perplexity-User generally ignores robots.txt rules, since a user requested the fetch, and that PerplexityBot is not used to crawl content for AI foundation models.",
              "Anthropic says its bots honour robots.txt, that blocking Claude-User prevents Claude retrieving your content in response to a user query, and that the rules have to be set on every subdomain you want to opt out.",
              "Google says Google-Extended has no separate user agent string, controls use in training and in grounding for Google products other than Search, does not affect a site's inclusion in Google Search and is not used as a ranking signal there.",
              "Bots that do not identify themselves, or ignore the file, can only be stopped with firewall or bot-protection rules.",
            ],
          },
        ],
        faq: [
          ["Where do the AI bot robots.txt rules go?", "In the single robots.txt file at the root of each host, for example https://example.com/robots.txt, added to your existing rules rather than replacing them. A robots.txt file in a subfolder is not read, and each subdomain needs its own file."],
          ["Will blocking training crawlers remove my site from ChatGPT or Google Search?", "No, as long as the AI search tokens stay allowed. OpenAI documents GPTBot for its foundation models and OAI-SearchBot for ChatGPT search, and the generator keeps them in separate groups. Google says Google-Extended does not affect inclusion in Google Search, and Googlebot is not in any of the generated groups."],
          ["Is the list of AI crawlers complete?", "No. The AI Bot Robots.txt Generator covers the 17 tokens in Passive Array's crawler list as of December 2026. New crawlers appear, operators rename tokens, and some bots do not identify themselves, so check your server logs for AI user agents the list misses and add a group for them by hand."],
          ["Why does blocking training also block Amazonbot completely?", "Amazonbot is listed for search and training, and the generator places it in the training group. A User-agent group blocks a token for every purpose, so the block covers Amazonbot's search crawling too. To keep Amazonbot crawling, delete its User-agent line from the training group before you publish the file. The same applies to Meta-ExternalAgent."],
          ["Should I block AI crawlers at all?", "It is a business decision with a trade-off. Blocking training tokens asks operators not to train on your future content; blocking AI search tokens takes the site out of those assistants' answers and the referral clicks they send. The AI Bot Robots.txt Generator keeps the two choices separate, so you can block one and allow the other."],
        ],
      },
    },
    {
      slug: "llms-txt-generator", name: "llms.txt Generator", kind: "F", button: "Generate llms.txt",
      lead: "Free llms.txt generator: paste a sitemap or up to 40 page URLs and get a draft llms.txt file in the llmstxt.org Markdown format, grouped by section.",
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
          "The Passive Array llms.txt Generator is a free tool, with no sign-up, that writes a draft llms.txt file from a sitemap or a list of page addresses. An llms.txt file is a short Markdown file at the root of a website that introduces the site to large language models and points them to the pages worth reading. The generator reads each page's title and meta description, groups the pages by the first folder in their path, and returns a file you can download and upload as /llms.txt.",
          "The llms.txt format comes from a proposal Jeremy Howard published on llmstxt.org on September 3, 2024. The file opens with an H1 heading naming the site or project, which the proposal calls the only required section. A blockquote with a short summary follows, then zero or more sections under H2 headings, each holding a list of links written as [name](url) with an optional colon and a note after it. The generator's output keeps that order: your name as the H1, your sentence as the blockquote, then one H2 per group of pages.",
          "llms.txt is a proposal, not a standard, and as of December 2026 no major search engine or AI assistant has documented that it reads the file on other people's sites. Google's John Mueller wrote on Reddit that Google does not use llms.txt, as Search Engine Journal reported on July 6, 2026. llmstxt.org notes that AI labs publish llms.txt files for their own developer documentation, but publishing a file is not the same as reading yours. Publish one as inexpensive groundwork for tools that do fetch it, and do not expect it to change your rankings or traffic.",
        ],
        how: [
          "Fill in Site or project name and One sentence about the site. Both are optional, but without them the heading falls back to your domain and the summary line holds a reminder to write one.",
          "In Sitemap URL, or pages, paste a single sitemap address or a list of page addresses, one per line. One address that contains the word sitemap or .xml is read as a sitemap. A sitemap index is refused, with up to three of the sitemaps it lists named so you can use one of those instead.",
          "To set a page's link text yourself, write its line as URL | Title | Description. Pages given this way are not fetched, which is also how to include pages that refuse automated requests.",
          "Press Generate llms.txt. Up to 40 pages are used and fetched four at a time. A page that cannot be fetched, does not return HTML or answers with any status other than 200 is left out and counted under Skipped.",
          "Edit the draft, download llms.txt and upload it to the root of your site so it answers at /llms.txt. Then run the llms.txt Validator on your domain.",
        ],
        sections: [
          {
            h: "How does the generator build the llms.txt draft?",
            p: [
              "The llms.txt Generator takes each link's text from the page's title tag and each note from the page's meta description. A trailing segment of 2 to 40 characters that follows a vertical bar, hyphen or en dash with a space on each side is trimmed, on the assumption that it is a brand name, so Oiling a wallet | Northfield becomes Oiling a wallet. Only the last segment goes, and it cannot itself hold a bar, hyphen or en dash, so Guide - Part 2 - Northfield becomes Guide - Part 2. A hyphen inside a word is left alone, and colons never count as separators, so a title such as Guide: oiling a wallet stays whole. Square brackets are removed so they cannot break the link syntax. A page without a meta description gets a bare link. The address used is the one the page finally loaded from, after any redirects.",
              "The generator sorts pages into sections by the first folder in their address. Pages at least two folders deep, such as /guides/oiling/, are grouped under a heading made from that folder, here Guides. The home page and single-level pages such as /about/ or /pricing/ go under Main pages, which always comes first; the other sections follow from largest to smallest. The summary counts the pages listed, the sections and the pages skipped. If a sitemap or list holds more than 40 addresses, only the first 40 are used and a note gives the full count.",
            ],
          },
          {
            h: "What should you edit before you upload llms.txt?",
            p: [
              "Edit the generated llms.txt as a first draft of a reading list, not a finished file: cut weak pages, rewrite slogans and check the links. A page that answers with any status other than 200, such as a removed page that serves a not found page, is skipped, and a note under the file lists each skipped address with its reason. Scan the titles that remain and delete any line that does not belong, then run the llms.txt Validator, which checks the format and whether up to 15 of the linked addresses load.",
              "Cut the list down to the pages that explain what you do: core product or service pages, documentation, pricing, policies and contact details. Rewrite descriptions that are slogans into a plain statement of what each page contains, rename Main pages if a better heading fits, and reorder the sections so the most useful one comes first. Keep the summary to one specific sentence about who the site is for and what it offers.",
              "The proposal also suggests offering clean Markdown versions of key pages at the same address with .md added. That is optional and outside what this generator does.",
            ],
          },
          {
            h: "How is llms.txt different from robots.txt and sitemap.xml?",
            p: [
              "llms.txt is a curated reading list, robots.txt is a set of access rules, and sitemap.xml is a complete list of addresses to index. robots.txt, defined in RFC 9309, tells crawlers which paths they may fetch. llms.txt grants and blocks nothing; llmstxt.org says it can complement robots.txt by providing context for allowed content. Do not list pages in llms.txt that your robots.txt disallows, since the two files would then contradict each other.",
              "A sitemap lists every address you want indexed. The proposal says a sitemap is not a substitute for llms.txt, because sitemaps often leave out readable versions of pages and links to outside resources, and usually list far more than fits in a language model's context window. Keep your sitemap complete and your llms.txt selective.",
            ],
          },
        ],
        faq: [
          ["Do ChatGPT, Gemini or Claude use llms.txt?", "No major AI provider has documented, as of December 2026, that ChatGPT, Gemini or Claude reads the llms.txt file on other websites. Google's John Mueller wrote on Reddit that Google does not use llms.txt, as Search Engine Journal reported on July 6, 2026, and we have not found documentation from OpenAI or Anthropic saying their crawlers read it. Their published crawler controls are robots.txt user-agent tokens. Treat llms.txt as optional groundwork until a provider documents otherwise."],
          ["Do I need an llms.txt file?", "No. An llms.txt file is optional: no search engine requires one, and none has documented a benefit from having one. A draft from the generator takes a few minutes to edit, so publishing one is a low-cost choice if you want a curated summary of your site ready for any tool that fetches it. Get robots.txt and your sitemap right first, because those are the files crawlers are documented to read."],
          ["Which pages should be in an llms.txt file?", "An llms.txt file should list the pages that best explain what you offer: key product or service pages, documentation, pricing and policies. Leave out tag pages, pagination, internal search results and thin content."],
          ["Where does the llms.txt file go, and in what format?", "The llms.txt file goes at the root of the site, so it loads at /llms.txt. The proposal also allows files at deeper paths covering the pages beneath them, but this tool writes one for the root. Serve it as plain text or Markdown; the llms.txt Validator warns when it is served as anything else."],
          ["Why are some of my pages missing from the output?", "The llms.txt Generator leaves a page out when it cannot be fetched, does not return HTML or does not answer with status 200. The count shows under Skipped, and a note names each skipped address and the reason. Lines that do not start with a valid web address are ignored, and only the first 40 addresses are used. Add missing pages as URL | Title | Description lines and they are included without being fetched."],
        ],
      },
    },
    {
      slug: "llms-txt-validator", name: "llms.txt Validator", kind: "F", button: "Validate llms.txt",
      lead: "Fetch a site's /llms.txt and check it against the llmstxt.org format: content type, H1 title, summary, sections, link syntax and up to 15 linked pages.",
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
      guideUpdated: "December 2026 against the llms.txt proposal v2.1 at llmstxt.org and Google Search Central's guide to AI features",
      guide: {
        about: [
          "The llms.txt Validator is a free Passive Array tool that fetches the llms.txt file at the root of a website and checks it against the format proposed at llmstxt.org. Type any address on the site: the validator always reads the site's origin plus /llms.txt, so https://example.com/blog/ checks https://example.com/llms.txt. Passive Array's server fetches the file, follows up to 8 redirects and stores nothing.",
          "An llms.txt file is a Markdown file that gives language models a short guide to a site. The llmstxt.org proposal, at version 2.1 as of December 2026, names an H1 with the name of the site or project as its only required section. An optional blockquote summary and optional detail follow, then zero or more sections under H2 headings that list links as [name](url), optionally followed by a colon and notes. The validator turns that format into 5 to 8 checks.",
          "The verdict is Valid when no check fails and Problems when at least one does; warnings and notes do not change it. The summary shows Links (link lines in the expected form), Sections (H2 headings), Size and Links tested. A file that is missing, answers with any status other than 200, or returns an HTML page gets the verdict Not found instead.",
        ],
        how: [
          "Type the website address into Website, or press Try an example to check passivearray.com.",
          "Press Validate llms.txt. The validator fetches /llms.txt from the site's root, runs the format checks and then tests the first 15 distinct linked addresses.",
          "Read the verdict, then each line under Checks, marked pass, warn, fail or info. Fix every fail first, because a single fail turns the verdict to Problems.",
          "Open Linked URLs tested to see the status of each address checked, with the number of redirects it went through, and remove or update any link that does not load.",
          "Upload the corrected file and run the check again. To write a new file from a sitemap or a list of pages, use the llms.txt Generator on Passive Array.",
        ],
        sections: [
          {
            h: "What does each llms.txt check mean, and how do you fix it?",
            p: ["The llms.txt Validator runs its checks in a fixed order. Each item gives the result levels and the fix:"],
            list: [
              "Content type: pass for text/plain or text/markdown, warn for anything else. A text/html type usually means the request reached a page template instead of the file.",
              "H1 title: pass when the first non-empty line is the only H1, such as # Site name; warn when there are several H1 lines or the H1 is not first; fail when there is none, because the H1 is the one section the proposal requires.",
              "Summary: pass when any line starts with the greater-than sign of a Markdown blockquote; warn when none does. Put one sentence about the site directly under the title.",
              "Sections: pass with at least one H2 heading, written ## Section name; warn with none.",
              "Links: pass when at least one list line, starting with a hyphen or an asterisk, has the form - [Title](url): description; fail when none does. A list line that holds a link or an address in any other form is counted in a warn line, which quotes up to 100 characters of the first one.",
              "Descriptions: info when some links have no text after the colon. The proposal makes those notes optional.",
              "Linked URLs: fail when any tested address returns an error or a status of 400 or higher; pass when all of them load.",
            ],
          },
          {
            h: "What did the validator report for passivearray.com?",
            p: ["On 22 December 2026, Try an example ran the llms.txt Validator on passivearray.com and returned Valid. The warning in the list did not change the verdict, because only a fail does, and the figures change whenever the file changes:"],
            list: [
              "Summary: 459 links, 14 sections, a size of 96.9 KB and 15 links tested.",
              "Pass: served as text/plain, one H1 title (Passive Array), a blockquote summary, 14 H2 sections and 459 links in the expected form.",
              "Warn: 2 list lines contain a link that does not match the format. The first is a plain sentence with an address inside it, the privacy policy at https://passivearray.com/privacy/, rather than a [Title](url) link.",
              "Info: 7 links have no description after the colon.",
              "Pass: all 15 linked URLs checked load, each with status 200.",
            ],
          },
          {
            h: "What does the llms.txt Validator not check?",
            p: ["The llms.txt Validator checks the form of one file. Its limits, compared with the llmstxt.org proposal v2.1:"],
            list: [
              "Root file only. The proposal allows llms.txt files at deeper paths, such as /docs/llms.txt, each covering the addresses beneath it; the validator reads only the file at the root.",
              "Stricter than the proposal on links. The proposal allows zero H2 sections, but a file without any link line fails here.",
              "Base URL lines are ignored. Version 2.1 of the proposal allows a Base URL line for resolving relative links; the validator resolves relative links against the address of the llms.txt file itself.",
              "Order is checked only for the H1. A blockquote summary anywhere in the file passes, and the content inside each section is not checked.",
              "A sample, not a crawl. Only the first 15 distinct linked addresses are tested, and only the first 1,500 KB of the file is read.",
              "No reading test. A Valid verdict means the file is well formed, not that any AI system reads it. Google's guide to AI features says you don't need to create new machine readable files, AI text files, markup or Markdown to appear in Google Search.",
            ],
          },
        ],
        faq: [
          ["Why does the llms.txt Validator say Not found when my file exists?", "The validator shows Not found when /llms.txt at the root of the site answers with a status other than 200, or when its first 600 characters look like an HTML page. The usual causes are a file uploaded to a subfolder, a server or content management system that serves its not found page with status 200, or a redirect that ends on an HTML page. Open the address in a browser and check that you see plain text."],
          ["Does a Valid result mean AI search will use my llms.txt?", "No. Valid means the file follows the llmstxt.org format. Google's guide to AI features says no AI text files are needed to appear in Google Search, and the note under every result says that the major AI providers have not confirmed that they read llms.txt files."],
          ["Which content type should llms.txt be served with?", "text/plain or text/markdown. The llms.txt Validator passes either one and warns on any other type. A text/html type usually means the request reached a page template instead of the file, which also tends to trigger Not found."],
          ["Is llms-full.txt part of the llms.txt proposal?", "No. Version 2.1 of the proposal at llmstxt.org does not define an llms-full.txt file, although some sites publish one with the full text of their pages. The llms.txt Validator does not fetch or check it."],
          ["Do relative links work in llms.txt?", "The llmstxt.org proposal v2.1 allows them, resolved against a Base URL line or against the file's own address. The llms.txt Validator resolves them against the file's own address only, so with a Base URL line that points elsewhere it may test different addresses from the ones you meant. Absolute links avoid the difference."],
        ],
      },
    },
    {
      slug: "ai-traffic-regex-generator", name: "AI Traffic Regex Generator for GA4", kind: "C",
      lead: "Generate a regex that matches visits from 12 AI assistants, including ChatGPT, Perplexity, Gemini, Copilot and Claude, for GA4 explorations and channel groups.",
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
      guideUpdated: "December 2026 against Google Analytics Help on regular expressions and on custom channel groups",
      guide: {
        about: [
          "The AI Traffic Regex Generator for GA4 is a free Passive Array tool that writes a regular expression matching the referral domains of up to 12 AI assistants, for filters and custom channel groups in Google Analytics 4 (GA4). Tick the assistants you want and the expression updates at once, with every dot escaped. The tool also gives a full-match version for GA4 and the steps to use it. It runs in your browser and sends nothing anywhere.",
          "The 12 assistants and the domains matched are: ChatGPT (chatgpt.com and chat.openai.com), Perplexity (perplexity.ai), Gemini (gemini.google.com), Microsoft Copilot (copilot.microsoft.com), Claude (claude.ai), Meta AI (meta.ai), Grok (grok.com), DeepSeek (chat.deepseek.com), Mistral Le Chat (chat.mistral.ai), You.com (you.com), Phind (phind.com) and Poe (poe.com). All 12 are ticked by default.",
          "The tool gives two versions because of how GA4 matches. Google Analytics Help says its regular expressions are full regex and case sensitive by default, so an expression without metacharacters only returns exactly matching values, and a partial match needs metacharacters such as .* added. The plain expression matches the source perplexity.ai but not www.perplexity.ai. The full-match version wraps the plain expression in .*( and ).*, so it matches any session source that contains one of the domains.",
        ],
        how: [
          "Tick the assistants to include and untick the rest. With none ticked, the tool asks you to tick at least one.",
          "Copy the Full-match version for GA4. Use the plain expression only in tools that look for a match anywhere in a value.",
          "For a one-off report, open Explore in GA4, create a free-form exploration, add the dimension Session source and the metrics Sessions and Engaged sessions, then filter Session source with matches regex and paste the full-match version.",
          "For a permanent report, go to Admin, then Data display, then Channel groups, create a custom channel group, and add a channel named AI assistants with the condition Source matches regex and the full-match version.",
          "Move the AI assistants channel above Referrals in the channel list and save. Google's help on custom channel groups says traffic goes into the first channel whose definition it matches.",
        ],
        sections: [
          {
            h: "What regex does the AI Traffic Regex Generator produce?",
            p: ["With all 12 assistants ticked, the AI Traffic Regex Generator for GA4 produces a plain expression of 186 characters. The full-match version is the same expression inside .*( and ).*. Tested against sample session sources, the full-match version behaves like this:"],
            list: [
              "Plain expression: chatgpt\\.com|chat\\.openai\\.com|perplexity\\.ai|gemini\\.google\\.com|copilot\\.microsoft\\.com|claude\\.ai|meta\\.ai|grok\\.com|chat\\.deepseek\\.com|chat\\.mistral\\.ai|you\\.com|phind\\.com|poe\\.com",
              "With only ChatGPT ticked, the full-match version is .*(chatgpt\\.com|chat\\.openai\\.com).*",
              "Matches: chatgpt.com, chat.openai.com, www.perplexity.ai, gemini.google.com and copilot.microsoft.com.",
              "Does not match: google, bing, youtube.com or m.youtube.com.",
              "Does not match claudexai, because the escaped dot in claude\\.ai only matches a real dot.",
            ],
          },
          {
            h: "Why does GA4 undercount AI assistant traffic?",
            p: ["The AI Traffic Regex Generator can only count visits that reach GA4 with a referrer from an assistant's website. A visit from a link in an assistant's desktop or mobile app, or from a browser that strips the referrer, can arrive with no referrer and be reported as Direct, so the real number of AI assistant visits is higher than the channel shows. Other gaps:"],
            list: [
              "Google AI Overviews and AI Mode: clicks come through google.com, so GA4 reports them with Google organic search, and no referral regex can separate them.",
              "Answers without a click: an assistant that cites a page the reader never opens sends no visit, so the citation leaves no trace in GA4.",
              "Channel order: a visit is counted in the first channel it matches, which is why Google tells you to place an AI assistants channel above Referrals.",
              "Upper-case sources: the expression is all lower case and GA4 regex is case sensitive, so a source written with capitals, for example by a hand-made utm_source tag, does not match.",
            ],
          },
          {
            h: "How is this regex different from Google's own AI assistants example?",
            p: ["Google's help page on custom channel groups gives its own example regex for an AI assistants channel. That example uses wide patterns such as .*gpt.*, .*copilot.* and .*gemini.*, which match any source containing those letters, including sources that are not AI assistants. The AI Traffic Regex Generator matches full domain names with escaped dots instead. It makes fewer false matches, but it misses an assistant until that assistant's domain is added. Other limits:"],
            list: [
              "Unanchored domains: a domain can match inside a longer one, so you\\.com also matches bayou.com and poe\\.com matches apoe.com. Untick You.com and Poe if such sources appear in your reports.",
              "A fixed list of 12 assistants. To add another, type its domain after a vertical bar, with each dot written as a backslash and a dot.",
              "No prompts: assistants do not pass the conversation to the site, so GA4 shows the landing page, not the question that was asked.",
            ],
          },
        ],
        faq: [
          ["How do I see ChatGPT traffic in GA4?", "Create a free-form exploration with the dimension Session source, add a filter on Session source with matches regex, and paste the full-match version from the AI Traffic Regex Generator with ChatGPT ticked: .*(chatgpt\\.com|chat\\.openai\\.com).* For a permanent report, put the same condition on an AI assistants channel in a custom channel group."],
          ["Why use the full-match version in GA4?", "Google Analytics regex is full match by default, so an expression without metacharacters only matches values that equal it exactly. Wrapping the expression in .*( and ).* lets it match a source that contains one of the domains, such as www.perplexity.ai."],
          ["Why is my AI assistant traffic lower than expected?", "Two reasons. An AI answer the reader does not click through sends no visit, and visits from assistant apps or from browsers that strip the referrer often reach GA4 without one and are counted as Direct. The regex counts only the visits that keep an assistant's domain as their source."],
          ["Are Google AI Overviews included?", "No. Clicks from AI Overviews and AI Mode come through google.com and are reported with Google organic search, so a referral regex cannot pick them out. The AI Traffic Regex Generator covers assistants that send visitors from their own domains."],
          ["Does an AI assistants channel apply to past data?", "Yes. Google Analytics Help says custom channel groups can be applied to your reports retroactively. A standard GA4 property can have two custom channel groups besides the predefined one, and an Analytics 360 property can have five."],
        ],
      },
    },
    {
      slug: "ai-citation-readiness-checker", name: "AI Citation Readiness Checker", kind: "F", button: "Check page",
      lead: "Check one page for 15 signals AI search needs before it can quote it: crawler access, indexing and snippet rules, author, dates, sources and structure.",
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
      guideUpdated: "December 2026 against Google's guide to AI features and its robots meta tag documentation, RFC 9309 (the Robots Exclusion Protocol) and Vercel's AI crawler study (December 17, 2024)",
      guide: {
        about: [
          "The AI Citation Readiness Checker is a free Passive Array tool that fetches one page and its site's robots.txt and runs 15 checks in three groups: Access, Trust and Structure. Each check is marked pass, warn, fail or info. The summary shows Signals present (passes out of every check that is not info), To improve (warnings) and Blocking issues (failures). Passive Array's server fetches the address when you press Check page, and nothing is stored.",
          "The verdict follows three rules in the checker's code. Any failed check gives Blocked. No failures but more than 3 warnings gives Gaps. Anything else is Ready, so a page with 3 warnings is still Ready and a fourth warning turns it to Gaps. Info items never change the verdict or the Signals present total.",
          "The AI Citation Readiness Checker reads the HTML the server sends and does not run JavaScript, so it sees a page the way an AI crawler that does not render scripts sees it.",
        ],
        how: [
          "Paste the full address of one page into Page URL, for example a guide or a service page, and press Check page.",
          "Read the verdict and the three counts first. Blocked means at least one check failed; fix the failures before anything else, because they can stop the page being used at all.",
          "Go through the Access, Trust and Structure lists. Every warning and failure has a one-line fix under it.",
          "Fix the page, publish the change, and check the page again until no warning you can act on is left.",
          "For the robots.txt rules of all 17 AI crawler tokens, not only the three AI search crawlers tested here, run the AI Crawler Access Checker on Passive Array.",
        ],
        sections: [
          {
            h: "What do the 15 AI citation readiness checks test?",
            p: ["The 15 checks, and what each one needs to pass, come straight from the AI Citation Readiness Checker's code:"],
            list: [
              "Access, status: the page finally answers with status 200. Any other status fails.",
              "Access, indexing: no noindex or none in a robots, googlebot or bingbot meta tag or in the X-Robots-Tag header. A noindex fails.",
              "Access, snippets: no nosnippet and no max-snippet:0. Either one fails, because Google's robots meta tag documentation says nosnippet also stops content being used as a direct input for AI Overviews and AI Mode, and max-snippet:0 is equivalent.",
              "Access, robots.txt: OAI-SearchBot, Claude-SearchBot and PerplexityBot are allowed on the page's path. A block warns. A robots.txt that answers with a 5xx status fails, because RFC 9309 tells crawlers to assume complete disallow in that case.",
              "Access, text in the HTML: at least 150 words of main content in the HTML the server sends. Fewer warns.",
              "Trust, author: an author meta tag, an author property in structured data, or a byline element. None warns.",
              "Trust, publication date: datePublished in structured data, an article:published_time meta tag, or a time element with a datetime attribute. None warns.",
              "Trust, modified date: dateModified or article:modified_time. None is info only.",
              "Trust, sources: at least one link to another site. None warns.",
              "Trust, structured data: at least one JSON-LD item, with up to six types named. None warns.",
              "Structure, H1: exactly one H1 heading. None or several warns.",
              "Structure, sections: at least two H2 headings. Fewer warns.",
              "Structure, question headings: headings that end in a question mark or start with a word such as what, how, why or can. None is info only.",
              "Structure, opening: the first paragraph of 8 words or more is 20 to 80 words long. Shorter, longer or missing warns.",
              "Structure, lists and tables: at least one list or table. None is info only.",
            ],
          },
          {
            h: "What does an AI citation readiness result look like?",
            p: [
              "Passive Array ran the AI Citation Readiness Checker on two of its own pages on 22 December 2026. The home page, https://passivearray.com/, scored Signals present 10 of 13, with 3 warnings and no failures, so the verdict was Ready, one warning short of Gaps. The three warnings were no author found, no machine-readable publication date and 0 outbound links. The modified date and question heading checks came back as info, which is why the total was 13 and not 15.",
              "The blog post at https://passivearray.com/blog/how-much-does-youtube-pay-per-view/ scored 15 of 15 on the same day: author and both dates in its BlogPosting structured data, 6 outbound links, 1,107 words in the server's HTML, 1 H1, 13 H2 sections, 5 question headings and a first paragraph of 22 words. The difference shows what the Trust checks reward: a named author, dates and links to sources, which an article template provides and a home page often does not.",
            ],
          },
          {
            h: "What can the AI Citation Readiness Checker not tell you?",
            p: ["The AI Citation Readiness Checker reports signals, not a prediction of citations. Whether an assistant quotes a page also depends on the question asked, the competing pages and each system's own index. Google says a page needs to be indexed and eligible to be shown in Google Search with a snippet to appear as a supporting link in its AI features, and that no AI text files, special markup or schema.org types are required. A Ready verdict means nothing the checker tests is in the way. Other limits:"],
            list: [
              "One page per check. Other pages on the same site can score differently.",
              "No JavaScript. Content that appears only after scripts run counts as missing, on purpose.",
              "Three crawlers in the robots.txt check. Training crawlers and user-triggered fetchers are not tested here.",
              "If the robots.txt request itself errors, rather than answering with a status, the robots.txt check is reported as passed.",
              "Presence, not quality. The checks see that an author, a date or an outbound link exists, not whether it is accurate or backs up the claim beside it.",
              "No firewall test. A bot that a firewall or bot-protection service refuses is still refused, even when robots.txt allows it.",
            ],
          },
        ],
        faq: [
          ["How do I get a page cited by AI search?", "Make the page reachable and make it the clearest answer: allow the AI search crawlers in robots.txt, keep the page indexable with snippets allowed, put the main content in the server's HTML, open each section with a direct answer, and show who wrote it, when, and which sources back it. The AI Citation Readiness Checker tests each of those on one page. No tool can guarantee a citation."],
          ["Why is my verdict Ready when the checker shows warnings?", "The verdict turns to Gaps only when a page has more than 3 warnings, so a page with 1 to 3 warnings and no failures is Ready. Info items never count against the page."],
          ["Does nosnippet stop AI Overviews from quoting my page?", "Yes, for Google. Google's robots meta tag documentation says nosnippet also prevents the content from being used as a direct input for AI Overviews and AI Mode, and max-snippet:0 has the same effect. That is why the checker fails a page with either rule. To keep only part of a page out of snippets, Google supports the data-nosnippet attribute."],
          ["Do AI crawlers run JavaScript?", "Most major AI crawlers did not in Vercel's measurement published December 17, 2024: GPTBot, ClaudeBot and PerplexityBot fetched pages without rendering JavaScript, while Google's Gemini uses Googlebot's infrastructure, which renders it. The checker counts only the words in the server's HTML and warns below 150, so text that depends on scripts shows up as missing."],
          ["Is AI citation readiness different from normal SEO?", "Mostly it is the same work. Google's guide to AI features says you do not need new machine-readable files, AI text files, markup or Markdown to appear in Google Search, and points to standard SEO practice instead. The checker adds the checks that matter most for quoting: AI search crawlers in robots.txt, snippet rules and answer-first structure."],
        ],
      },
    },
    {
      slug: "wikidata-entity-lookup", name: "Wikidata Entity Lookup and sameAs Builder", kind: "A", button: "Look up",
      lead: "Search Wikidata for a company, person or thing, see up to 8 matches with their Q IDs, and copy JSON-LD with sameAs links for the first match.",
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
      guideUpdated: "December 2026 against schema.org's sameAs definition, Google Search Central's Organization structured data guide and Wikidata's notability policy",
      guide: {
        about: [
          "The Wikidata Entity Lookup and sameAs Builder is a free Passive Array tool that finds an entity's Wikidata ID and writes schema.org JSON-LD that links to it. Wikidata is the free knowledge base of the Wikimedia projects, and every item in it has a permanent ID made of the letter Q and a number, such as Q55672 for the Mozilla Foundation. The tool asks Wikidata's public API for up to 8 matches in English and stores nothing.",
          "schema.org defines sameAs as the URL of a reference web page that unambiguously indicates the item's identity, for example the item's Wikipedia page, Wikidata entry or official website. Google's Organization structured data guide lists sameAs as a recommended property, a page on another website with more information about the organization, and says some Organization properties are used behind the scenes to disambiguate an organization from others.",
          "For the first match, the tool builds a JSON-LD block with the schema type you choose, the Wikidata label as name, the Wikidata description, the official website (Wikidata property P856) as url, and a sameAs list. The list holds the Wikidata entry, the English Wikipedia article, and any X, Facebook, Instagram, LinkedIn company or YouTube channel account and Google Knowledge Graph ID recorded on the item.",
        ],
        how: [
          "Type the name into Name, or press Try an example to look up Mozilla Foundation.",
          "Choose a Schema type: Organization, Person, Brand, Place or Thing. The choice sets the @type of the JSON-LD only; it does not filter the matches.",
          "Press Look up and read the Matches table: each row gives the Wikidata ID, the name, the description, and links to the Wikipedia article and the official website where Wikidata records them.",
          "Confirm that the first row is the right entity. The JSON-LD is always built from the first row, so if the right entity is lower down, search again with a more specific name.",
          "Check every sameAs link, delete any that belong to a different entity, then add the block to your page or merge its sameAs list into your existing Organization or Person markup. Test the page with the Schema Markup Validator on Passive Array.",
        ],
        sections: [
          {
            h: "What does the lookup return for Mozilla Foundation?",
            p: ["On 22 December 2026, the example lookup for Mozilla Foundation returned 3 matches. The first is Q55672, Mozilla Foundation, described as an American non-profit organization that manages the Mozilla community, with an English Wikipedia article and the website foundation.mozilla.org. The other two are Wikinews articles whose titles start with the same name. The JSON-LD built from Q55672 contains:"],
            list: [
              "@type Organization, name Mozilla Foundation, the Wikidata description, and url https://foundation.mozilla.org/.",
              "A sameAs list of 6 links: the Wikidata entry, the English Wikipedia article, and the X, Facebook, Instagram and LinkedIn accounts recorded on the item.",
              "A LinkedIn link to the company page mozilla-corporation, whose address names the Mozilla Corporation, a separate Mozilla organization, rather than the Foundation. The tool copies what Wikidata records, and an item can hold an account that belongs to a related entity, which is why step 5 asks you to check every link.",
            ],
          },
          {
            h: "Should a business without a Wikidata item create one?",
            p: [
              "Only if the business meets Wikidata's notability policy. An item is acceptable when it has at least one valid sitelink to a Wikimedia page such as a Wikipedia article, when it refers to a clearly identifiable entity that can be described using serious and publicly available references, or when it fulfils a structural need, such as making statements in other items more useful. Many small businesses meet none of the three, and an item that fails the policy can be deleted.",
              "A business without a Wikidata item can still use sameAs. Google's Organization guide gives a profile page on a social media or review site as an example and allows multiple sameAs URLs, so list the official profiles you control, such as LinkedIn, YouTube or a directory listing. The Organization Schema Generator on Passive Array writes the full Organization block.",
              "Wikidata releases the structured data in its main namespace under Creative Commons Zero (CC0), a public domain dedication, so the IDs, labels and descriptions the tool copies can be reused freely.",
            ],
          },
          {
            h: "What are the limits of the Wikidata Entity Lookup?",
            p: ["The Wikidata Entity Lookup and sameAs Builder copies what Wikidata records, so its output is only as accurate as the item. Its limits:"],
            list: [
              "First match only. Wikidata's search decides the order, and the JSON-LD always uses the first row, so a better-known namesake can come first.",
              "English only. The tool searches English labels and links the English Wikipedia article.",
              "Six kinds of account. Only X, Facebook, Instagram, LinkedIn company, YouTube channel and Google Knowledge Graph IDs become links, and only the first value of each; other profiles on the item are left out.",
              "No type check. The Schema type menu sets @type without checking what the entity is, so a person looked up as Organization gets Organization markup.",
              "No guaranteed effect. Google's Organization guide says Google does not guarantee that features using structured data will show up in search results.",
            ],
          },
        ],
        faq: [
          ["What is a Wikidata Q ID?", "A Q ID is the permanent identifier of an item in Wikidata: the letter Q followed by a number, such as Q55672 for the Mozilla Foundation. The ID stays the same when the item's label changes, so it identifies the entity without depending on its name."],
          ["What is sameAs used for in schema markup?", "sameAs lists the URLs of reference pages that unambiguously identify the same entity, such as its Wikipedia page, Wikidata entry or official website, as schema.org defines it. Adding them to Organization or Person markup connects the entity on your page to records about it elsewhere, which Google's Organization guide describes as part of disambiguating an organization."],
          ["What if my business is not on Wikidata?", "Leave the Wikidata link out and list your official profiles in sameAs instead, such as social media and review site pages, which Google's Organization guide gives as examples. Create a Wikidata item only if the business meets Wikidata's notability policy."],
          ["Does sameAs improve rankings?", "Google does not describe sameAs as a ranking factor. Its Organization guide says some Organization properties are used to disambiguate an organization and others influence visual elements such as the logo in a knowledge panel, and that Google does not guarantee structured data features will appear."],
          ["Why does the result include a Google search link?", "When the Wikidata item records a Google Knowledge Graph ID (property P2671), the tool adds it to sameAs as a Google search address with the kgmid parameter. That address shows Google's result for the entity rather than a profile page, so keep it only if you want it in your sameAs list."],
        ],
      },
    },
    {
      slug: "token-counter", name: "Token Counter", kind: "C",
      lead: "Estimate how many tokens a text uses in a language model, from its characters and words, with a likely range and an optional cost at your price per million.",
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
      guideUpdated: "December 2026 against OpenAI's help article on tokens and Anthropic's token counting documentation",
      guide: {
        about: [
          "The Token Counter is a free Passive Array tool that estimates how many tokens a piece of text will use in a large language model. A token is the unit a model reads and is billed by: often a whole short word, while longer or rarer words split into several tokens. Context limits and API prices are set in tokens, so the count decides whether a prompt fits and what it costs. The Token Counter runs in your browser, updates as you type and sends nothing anywhere.",
          "The estimate uses the two rules of thumb OpenAI gives for English text: 1 token is approximately 4 characters, and 1 token is approximately three-quarters of a word, so 100 tokens are about 75 words. The Token Counter divides the character count by 4 and the word count by 0.75, averages the two, and shows a likely range 15 percent either side of that average. When more than 20 percent of the characters are Chinese, Japanese or Korean, it counts each of those characters as about 1.5 tokens and the rest at 4 characters per token instead.",
          "Enter a price per million input tokens to see an estimated cost. A cost under one cent is shown to 5 decimal places, and a larger cost to 3.",
        ],
        how: [
          "Paste your text into Text. The box starts with a 49-word sample about tokens.",
          "Read Estimated tokens and Likely range. The range is the estimate minus 15 percent and plus 15 percent, rounded to whole tokens.",
          "Optionally enter Price per million input tokens, taken from your provider's price list, to see Estimated cost.",
          "Compare the two rows under How the estimate is made. A large gap between the characters rule and the words rule means the text is unusual, such as code or a list of URLs.",
          "For an exact count before billing or a hard context limit, use the tokenizer of the model you will call, such as OpenAI's tiktoken library or Anthropic's token counting endpoint.",
        ],
        sections: [
          {
            h: "How does the Token Counter estimate the sample text?",
            p: ["The starting sample has 263 characters and 49 words. The Token Counter works it out in five steps:"],
            list: [
              "Characters divided by 4: 263 / 4 = 65.75, shown as 66.",
              "Words divided by 0.75: 49 / 0.75 = 65.33, shown as 65.",
              "Estimated tokens: the average of the two, 65.54, shown as 66.",
              "Likely range: 65.54 times 0.85 and times 1.15, rounded to 56 to 75.",
              "Estimated cost at an example price of $5 per million input tokens: 65.54 / 1,000,000 times 5 = $0.00033. The $5 only shows the arithmetic; it is not the price of any particular model.",
            ],
          },
          {
            h: "Why do token counts differ between models?",
            p: [
              "Each model family splits text with its own tokenizer, so the same text gives different token counts in different models. Anthropic's token counting documentation gives an example: Claude Opus 4.7 and later models use a newer tokenizer that produces approximately 30 percent more tokens for the same text than earlier Claude models, and Anthropic advises recounting prompts against the model you plan to use.",
              "OpenAI notes that other languages can have different relationships between characters, words and tokens, so the English rules of thumb do not carry over to them. The Token Counter's own note adds that code, URLs and numbers use more tokens than plain English prose.",
              "For billing, use the provider's own count. Anthropic's token counting endpoint, /v1/messages/count_tokens, is free to use within rate limits, and Anthropic still calls its result an estimate that can differ from the final count by a small amount. OpenAI publishes a Tokenizer web page and the open-source tiktoken library.",
            ],
          },
          {
            h: "What are the limits of the Token Counter?",
            p: ["The Token Counter gives one estimate based on English rules of thumb, not a tokenizer count. Its limits:"],
            list: [
              "One answer for every model. The estimate cannot reflect differences between tokenizers, such as the 30 percent gap Anthropic documents between older and newer Claude models.",
              "URLs and code. Averaging the two rules pulls the estimate down for text with many characters and few words. The address https://passivearray.com/hreflang-sitemap-generator/?utm_source=x has 65 characters and 7 words, and the Token Counter estimates 13 tokens, between the characters rule (16) and the words rule (9). For that kind of text, treat the characters rule as the safer figure.",
              "Other languages. Only Chinese, Japanese and Korean get their own rule, and only when they make up more than 20 percent of the characters. Other non-English text is measured with the English rules.",
              "Input price only. The cost uses one price per million input tokens; output tokens, cached input and other fees are not included.",
              "Characters are counted as JavaScript string length, so most emoji count as 2 characters.",
            ],
          },
        ],
        faq: [
          ["How many tokens is 1,000 words?", "About 1,333 tokens by the words rule (1,000 divided by 0.75) for ordinary English. The Token Counter also applies the characters rule, so its estimate depends on word length: 1,000 four-letter words separated by spaces, 4,999 characters in all, come to 1,292 tokens. Technical text, code and other languages come out higher."],
          ["Is the Token Counter accurate enough for billing?", "No. The Token Counter gives an estimate with a range of 15 percent either side, and the true count depends on the model's tokenizer. For billing or a hard context limit, count with the provider's tool for the exact model you will call, such as Anthropic's free token counting endpoint or OpenAI's tiktoken library."],
          ["Do spaces and punctuation count?", "Yes. Spaces and punctuation are part of the text a tokenizer splits, and punctuation marks often become tokens of their own. The Token Counter includes both in its character count, so they raise the characters estimate, while the word count ignores them."],
          ["How does the Token Counter handle Chinese, Japanese or Korean text?", "When those characters make up more than 20 percent of the text, the Token Counter counts each one as about 1.5 tokens and the remaining characters at 4 per token. The 24-character Japanese sentence 東京は日本の首都です。人口は約1400万人です。 has 18 such characters, so it comes to 18 times 1.5 plus 6 divided by 4, which is 28.5, shown as 29, with a likely range of 24 to 33. The word count means little for these languages, because they are not written with spaces between words."],
          ["Does the Token Counter send my text anywhere?", "No. The Token Counter runs entirely in your browser, so the text you paste is not sent to Passive Array or to any model provider."],
        ],
      },
    },
    {
      slug: "google-search-by-country", name: "Google Search by Country URL Builder", kind: "C",
      lead: "Build a Google search link for 27 countries and 18 interface languages with gl, hl and pws=0, to see results as searchers in another market see them.",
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
      guideUpdated: "December 2026 against Google's Custom Search JSON API reference, Google Search Help on why results differ, Search Engine Roundtable (December 5, 2024) and Search Engine Journal (September 15, 2025)",
      guide: {
        about: [
          "The Google Search by Country URL Builder is a free Passive Array tool that builds a google.com search address showing results for another country and interface language. It adds three parameters to your search: gl for the country, hl for the interface language and pws=0 to ask for results without personalisation. It can also limit the search to one site or switch to News, Images or Videos results. The link updates as you type, and the tool runs in your browser.",
          "Google documents gl and hl for its Custom Search JSON API, where gl boosts search results whose country of origin matches the parameter value and hl sets the user interface language. The builder uses the same parameter names in an ordinary google.com search address. Google does not document pws=0, but Search Engine Roundtable reported on December 5, 2024 that Google's own Try without personalization link in the results footer works by adding it.",
          "The Country list holds 27 markets: the United States, United Kingdom, Canada, Australia, India, Germany, France, Spain, Italy, the Netherlands, Brazil, Mexico, Japan, South Korea, Singapore, the United Arab Emirates, South Africa, Nigeria, Pakistan, Bangladesh, Indonesia, the Philippines, Turkey, Poland, Sweden, Ireland and New Zealand. The Interface language list holds 18 languages: English, Spanish, French, German, Italian, Portuguese, Dutch, Polish, Swedish, Turkish, Arabic, Hindi, Bengali, Urdu, Indonesian, Japanese, Korean and Chinese.",
        ],
        how: [
          "Type the search into Search, worded exactly as a searcher in that market would type it.",
          "Pick the Country and the Interface language. Match the language to the market, for example Germany with German, unless you want to see the results page an English-speaking visitor gets there.",
          "Optionally type a domain into Limit to a site to add site: to the search, and choose a Result type: Web, News, Images or Videos.",
          "Copy the search link or press Open in Google. Open it in a private window, so your sign-in and search history do not shift the results.",
          "To compare markets, change only the Country and open each new link.",
        ],
        sections: [
          {
            h: "What link does the default example build?",
            p: ["The Google Search by Country URL Builder's default example searches leather wallet as seen from the United Kingdom with an English interface, and builds https://www.google.com/search?q=leather+wallet&gl=gb&hl=en&pws=0. Spaces in the search become plus signs and other special characters are percent-encoded. Changing the inputs changes the link like this:"],
            list: [
              "Country Germany and Interface language German give gl=de&hl=de.",
              "Limit to a site with https://www.example.com/shop/ adds site:example.com to the search, written as q=leather+wallet+site%3Aexample.com. The builder keeps only the host name and drops www. and the folder.",
              "Result type News adds tbm=nws, Images adds tbm=isch and Videos adds tbm=vid.",
              "All three changes together give https://www.google.com/search?q=leather+wallet+site%3Aexample.com&gl=de&hl=de&pws=0&tbm=nws.",
            ],
          },
          {
            h: "How close is a gl link to what searchers in that country see?",
            p: [
              "A gl link is close to national results, not identical to them. Google Search Help explains that even when results are not personalised, Search still uses the context of your query, such as the area you are searching from, your language and your device type, and that the location used for your search is shown in the results footer. gl changes the country Google targets, but your real location still shapes local results such as map packs and searches like plumber near me.",
              "Use gl links for spot checks: where a page ranks for a national query in another market, and what that market's results page looks like. For positions over time, the Performance report in Google Search Console can be filtered by country and shows the average position that real searchers saw.",
            ],
          },
          {
            h: "What are the limits of the Google Search by Country URL Builder?",
            p: ["The Google Search by Country URL Builder makes a link and nothing more. Its limits:"],
            list: [
              "27 countries and 18 interface languages. For another market, edit gl and hl in the copied link by hand, using the country's two-letter code.",
              "Country level only. gl does not target a city or region.",
              "No 100 results per page. Google's num parameter stopped reliably showing up to 100 results in September 2025, as Search Engine Journal reported on September 15, 2025, so the builder leaves it out.",
              "No rank tracking. The builder does not fetch, store or compare results.",
              "Personalisation from your account only. pws=0 asks Google not to use your Google Account history; location, language and device still count.",
            ],
          },
        ],
        faq: [
          ["How do I see Google results for another country?", "Add gl with the country's two-letter code and hl with the interface language to a Google search address, for example https://www.google.com/search?q=leather+wallet&gl=gb&hl=en for the United Kingdom in English. The Google Search by Country URL Builder writes that link for 27 countries, adds pws=0, and can limit the search to one site."],
          ["Is a gl link the same as using a VPN?", "Not quite. gl tells Google which country to target, but Google still uses the area you search from for local results such as map packs. A VPN or a device in that country changes the location too, so it comes closer for searches with local intent."],
          ["What does pws=0 do?", "pws=0 asks Google for results without personalisation from your Google Account, such as your search history. Google does not document the parameter, but its Try without personalization footer link adds it, as Search Engine Roundtable reported on December 5, 2024. Location, language and device type are still used."],
          ["Why open the link in a private window?", "A private window leaves out your sign-in and your search history, which otherwise shift results towards sites you visit. Together with pws=0, it gives the closest view of unpersonalised results that a link can give."],
          ["Can I show 100 results per page?", "Not reliably. Google's num parameter stopped reliably returning up to 100 results in September 2025, as Search Engine Journal reported on September 15, 2025, so the Google Search by Country URL Builder leaves it out. Use the page links at the bottom of the results instead."],
        ],
      },
    },
    {
      slug: "hreflang-sitemap-generator", name: "Hreflang Sitemap Generator", kind: "C",
      lead: "Turn a list of page groups into an XML sitemap with hreflang links for every language version, x-default included, after checking each code and URL.",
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
      guideUpdated: "December 2026 against Google Search Central's guides to localized versions of your pages and to building a sitemap",
      guide: {
        about: [
          "The Hreflang Sitemap Generator is a free Passive Array tool that writes an XML sitemap with hreflang annotations from a list of page groups. A page group is one page in all its language or country versions, written on one line as code=URL pairs separated by a vertical bar, such as en=https://example.com/ | de=https://example.com/de/. For every version, the generator writes one url entry whose loc is that version's address, followed by one xhtml:link element for each version in the group, itself included. The generator runs in your browser and updates the result as you type.",
          "Google's guide to localized versions describes three ways to declare hreflang: link elements in the HTML head, HTTP headers and an XML sitemap. Google calls the three methods equivalent and says using them together brings no benefit in Search. The sitemap method keeps every annotation in one file and adds nothing to the pages themselves. Google requires each url entry to list every alternate version of the page, including itself, and to declare the xhtml namespace, http://www.w3.org/1999/xhtml. The generated file follows both rules.",
          "Before it writes the file, the Hreflang Sitemap Generator checks every code with the same rules as the Hreflang Language and Country Codes tool on Passive Array: a two-letter ISO 639-1 language, an optional ISO 3166-1 country, or the reserved value x-default. It also checks every URL and flags a code used twice in one group. The summary shows three numbers: Page groups, URLs in sitemap and Languages.",
        ],
        how: [
          "In Pages, type one line per page group. Separate the versions with a vertical bar and write each one as code=URL, for example en=https://example.com/pricing/ | de=https://example.com/de/preise/. The box starts with a two-group example you can overwrite.",
          "Use full addresses. A relative path such as /de/ is rejected as not a valid URL, and an address typed without a scheme, such as example.com/de/, gets https:// added. Google's guide says alternate URLs must be fully qualified, including http or https.",
          "Add x-default=URL to a group when you have a language selector or a global page for visitors who match no other version. x-default is optional, and the generator adds an info line when no group has one.",
          "Read Checks and fix every fail line. The sitemap is still written without the versions that failed, so a file produced alongside a fail line is incomplete. A warn line means a group has only one version and needs no hreflang.",
          "Copy the sitemap or download hreflang-sitemap.xml, upload it to your site and submit it in Google Search Console.",
        ],
        sections: [
          {
            h: "What does the default hreflang sitemap contain?",
            p: ["With the starting example, two page groups for a home page and a pricing page in English, German and French, the Hreflang Sitemap Generator reports 2 page groups, 6 URLs in sitemap and 4 languages. The check passes with the message: Every URL lists all versions of its page, including itself, so the annotations are reciprocal. The file breaks down as follows:"],
            list: [
              "The home page group has four versions, en, de, fr and x-default, and x-default points to the same address as en. That address gets one url entry, not two, so the group produces 3 url entries, each with 4 xhtml:link elements.",
              "The pricing group has three versions, en, de and fr, with no x-default. It produces 3 url entries, each with 3 xhtml:link elements.",
              "Languages counts the distinct codes across all groups, x-default included, so en, de, fr and x-default make 4.",
              "Every address is escaped for XML, so an ampersand in a query string is written as &amp; in the file.",
            ],
          },
          {
            h: "Which hreflang mistakes does the sitemap check catch?",
            p: ["The Hreflang Sitemap Generator checks each line before it writes the file, and names the line number in every message. Each example below is what the tool returns for that input:"],
            list: [
              "en-UK=URL: fail. UK is not the ISO code for the United Kingdom; use en-GB.",
              "de_DE=URL: fail. hreflang needs a hyphen, for example de-DE.",
              "en=URL | en=another URL: fail. The code en is used more than once. The sitemap is still written with both addresses, so remove the duplicate before you publish.",
              "en=/de/: fail. /de/ is not a valid URL.",
              "en https://example.com/, without an equals sign: fail. The part is not in the form code=URL.",
              "A line with only one version: warn. That page needs no hreflang.",
              "No x-default in any group: info. x-default is optional, and useful for a language selector or a global fallback page.",
            ],
          },
          {
            h: "What are the limits of the Hreflang Sitemap Generator?",
            p: ["The Hreflang Sitemap Generator writes and checks a file from what you type; it never visits your pages. Its limits:"],
            list: [
              "The reciprocity check covers the file only. The generator writes every version into every entry of its group, so the file is reciprocal by construction, but it does not check that the pages exist, return status 200 or carry conflicting hreflang tags in their HTML. Run the Hreflang Checker on Passive Array against the live pages for that.",
              "A separate x-default page gets no url entry. When x-default points to an address that no language version uses, such as a /choose/ language selector, that address appears in the xhtml:link elements of the group but not as a loc of its own. Add a url entry for it by hand if you want that page to carry the same annotations.",
              "No lastmod and no splitting. The file holds only loc and xhtml:link elements. Google's sitemap guide limits one sitemap to 50,000 URLs or 50 MB uncompressed, and the generator does not split a larger list, so divide a big site into several files.",
              "Codes are checked against Passive Array's lists of 107 language codes and 180 country codes, so a real code that is missing from them, such as GL for Greenland, is reported as a problem. Script codes pass only in the three-part form, such as zh-Hant-TW.",
            ],
          },
        ],
        faq: [
          ["Should I use a sitemap or HTML tags for hreflang?", "Either, but pick one. Google's guide to localized versions says HTML link elements, HTTP headers and sitemaps are equivalent from Google's point of view, and that combining them brings no benefit in Search. A sitemap keeps every annotation in one file, which is easier to maintain on a large site; tags in the HTML head are simpler for a handful of pages."],
          ["Does every URL need to list itself in an hreflang sitemap?", "Yes. Google's guide says each url element must have an xhtml:link child for every alternate version of the page, including itself. With three versions of a page, each of the three entries holds the same three links. The Hreflang Sitemap Generator writes them that way automatically."],
          ["Can hreflang versions be on different domains?", "Yes. Google's guide says alternate URLs do not need to be in the same domain, so a line such as en=https://example.com/ | de=https://example.de/ is valid. The Hreflang Sitemap Generator accepts any mix of domains in one group."],
          ["What is x-default in an hreflang sitemap?", "x-default is the reserved hreflang value that Google uses when no other language or region matches the user's browser setting, and Google recommends it especially for language selector pages. In the generator, add it to a group as x-default=URL. It is optional, and the generator notes when no group has one."],
          ["Why does the generator say my URL is not valid?", "The address could not be read as a web address. A relative path such as /de/ is rejected, and Google requires fully qualified alternate URLs, including http or https. An address typed without a scheme, such as example.com/de/, is accepted and written as https://example.com/de/, so check that https is right for your site."],
        ],
      },
    },
    {
      slug: "hreflang-language-codes", name: "Hreflang Language and Country Codes", kind: "C",
      lead: "Check an hreflang value such as en-GB against Google's rules, and search 107 ISO 639-1 language codes and 180 ISO 3166-1 country codes.",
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
      guideUpdated: "December 2026 against Google Search Central's guide to localized versions of your pages",
      guide: {
        about: [
          "Hreflang Language and Country Codes is a free Passive Array tool that checks one hreflang value and lists the language and country codes it accepts. An hreflang value is a language code, optionally followed by a hyphen and a country code: en means English in any country, and en-GB means English for the United Kingdom. Google's guide to localized versions asks for the language in ISO 639-1 format and the optional region in ISO 3166-1 Alpha 2 format, and says you can't specify the country code by itself. The tool runs in your browser.",
          "The check returns Valid with the normalised value and its meaning, such as en-GB: English for United Kingdom, or Not valid with the reason. Below it, two tables list 107 language codes and 180 country codes. Type a name or a code into Search the code lists to filter both tables, and download either table as a CSV file.",
          "Google says the hreflang value is case-insensitive and that it accepts lowercase and uppercase codes. The tool accepts any case too and returns the conventional form, a lower-case language and an upper-case country, so EN-gb comes back as en-GB.",
        ],
        how: [
          "Type the value into Check an hreflang value, exactly as it appears in your link elements, HTTP headers or sitemap. The default, en-UK, shows a common mistake.",
          "Read the verdict. Valid gives the normalised value to use; Not valid names the problem and, where one exists, the correct code.",
          "To find a code, type a language or country name, or a code, into Search the code lists, for example Portuguese or Brazil. A name matches on any part of it; a code matches only exactly.",
          "Download language-codes.csv or country-codes.csv to check a long list of values in a spreadsheet.",
          "To write the annotations for a whole site, use the Hreflang Sitemap Generator on Passive Array, which runs the same check on every code you give it.",
        ],
        sections: [
          {
            h: "Which hreflang values does the checker reject, and why?",
            p: ["Hreflang Language and Country Codes runs its rules in order and stops at the first problem. Each example below is what the tool returns for that value:"],
            list: [
              "en-UK: Not valid. UK is not the ISO code for the United Kingdom; use en-GB. Google says using EU, UN or UK in hreflang annotations doesn't have an effect on Google Search.",
              "en_GB: Not valid. hreflang needs a hyphen, not an underscore.",
              "eng-US: Not valid. Three-letter language codes are refused; use the two-letter ISO 639-1 code, here en-US.",
              "de-EU: Not valid. EU is not a country code; target each country, or use the language alone.",
              "es-LA: Not valid. LA is the code for Laos, not Latin America. es-419 is refused as well, because the region must be a two-letter ISO 3166-1 code; target countries one by one, such as es-MX and es-AR, or use plain es.",
              "en-gb-x: Not valid. A three-part value needs a four-letter script code in the middle, as in zh-Hant-TW.",
              "x-default: Valid. Google says the reserved x-default value is used when no other language or region matches the user's browser setting.",
              "pt-BR: Valid, Portuguese for Brazil. fr: Valid, French for any country.",
            ],
          },
          {
            h: "When should an hreflang value include a country code?",
            p: [
              "Use the language code alone when one version serves every speaker of that language, and add a country code only when versions differ by market, for example prices in pounds on an en-GB page and in dollars on an en-US page. A site can list en-GB and en-US for two markets, en for English speakers elsewhere, and x-default for everyone else. Google's guide adds that each version must list itself and every other version: if two pages do not both point to each other, Google ignores the annotations.",
              "Script codes, from ISO 15924, sit between the language and the country for languages written in more than one script. Google gives zh-Hant for Chinese in Traditional script and zh-Hans for Simplified, and accepts a script with a region, such as zh-Hans-US. Hreflang Language and Country Codes accepts the three-part form, such as zh-Hant-TW, but rejects the two-part form zh-Hant, so check two-part script values against Google's guide instead.",
              "The code must describe the page's real language. Google says it does not use hreflang or the HTML lang attribute to detect a page's language and uses its own algorithms instead, so give each version the code of the language it is actually written in.",
            ],
          },
          {
            h: "What are the limits of the hreflang code lists?",
            p: ["Hreflang Language and Country Codes checks the form of one value against its own lists. Its limits:"],
            list: [
              "Not the full ISO lists. The tool holds 107 ISO 639-1 language codes and 180 ISO 3166-1 country codes in common use. A real code that is missing, such as GL for Greenland, is reported as not in the list used here, so check it against the ISO standard before you change it.",
              "Language and script without a country, such as zh-Hant, are rejected even though Google accepts them.",
              "Three-letter language codes are always refused. That follows Google's ISO 639-1 rule, but a language that has no two-letter code cannot be checked here.",
              "One value at a time. The tool does not check return links between pages; the Hreflang Sitemap Generator checks a whole set of page groups.",
            ],
          },
        ],
        faq: [
          ["Is it en-UK or en-GB?", "en-GB. The ISO 3166-1 code for the United Kingdom is GB, and Google says UK, like EU and UN, has no effect on Google Search when it is used in hreflang annotations."],
          ["Can I use a country code alone in hreflang?", "No. Google says you can't specify the country code by itself: the first part must be an ISO 639-1 language code. To reach every language in one country, list one version per language, such as fr-CA and en-CA for Canada."],
          ["Does capitalisation matter in hreflang?", "No. Google says the hreflang value is case-insensitive. The convention is a lower-case language and an upper-case country, such as en-GB, which makes mistakes easier to spot, and Hreflang Language and Country Codes returns values in that form."],
          ["Is there an hreflang code for Latin America or Europe?", "Not one that passes this checker. es-419 uses a three-digit region number instead of a two-letter ISO 3166-1 code, and EU is not a country code. List each country instead, such as es-MX, es-AR and es-CO, or use the language alone, such as es."],
          ["What is x-default in hreflang?", "x-default is the reserved hreflang value that Google uses when no other language or region matches the user's browser setting. It usually points to a language selector or a global page, and it takes no language code."],
        ],
      },
    },
    {
      slug: "query-fan-out-generator", name: "Query Fan-Out Generator", kind: "AI", button: "Generate sub-queries",
      lead: "Turn a question into the related sub-queries AI search may run, grouped by type such as definition, cost and comparison, with a CSV download.",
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
      guideUpdated: "December 2026 against Google Search Central's guide to AI features and your website",
      guide: {
        about: [
          "The Query Fan-Out Generator is a free Passive Array tool that lists the related searches an AI search system is likely to run for one question, grouped by type, so you can check which of them your page or site answers. Google's guide to AI features defines query fan-out as a set of concurrent, related queries generated by the model to request more information. Google's own example: for how to fix a lawn that's full of weeds, the fan-out queries might include best herbicides for lawns, remove weeds without chemicals and how to prevent weeds in lawn.",
          "The Query Fan-Out Generator works in two modes. With AI writing switched off, which the page shows as a premium card above the button, it builds 15 sub-queries in 9 types from fixed patterns: definition, how-to, comparison, cost, alternatives, problems, reviews, specification and recent. With AI writing on, the question is sent to Anthropic's Claude, which is asked for 12 to 16 sub-queries, each tagged with one of 10 types: the same 9 plus local. The note under the result says which mode made the list: Written by AI, or Built from common query patterns.",
          "No search engine publishes the queries it runs, so every list from the generator is a plausible set to plan content with, not a record of real fan-out queries. The table is sorted by type and downloads as query-fan-out.csv.",
        ],
        how: [
          "Type the search or question into Search or question, or press Try an example to use best standing desk for a small home office.",
          "Press Generate sub-queries. A trailing question mark is removed, and in pattern mode one leading phrase, such as what is, how to, best or the best, is removed to find the core topic.",
          "Read the table type by type and mark each sub-query that your page already answers in a section of its own.",
          "For each important gap, add a section whose heading states the question and whose first sentence answers it, or link to the page on your site that already answers it.",
          "Download query-fan-out.csv to keep the checklist next to your content brief.",
        ],
        sections: [
          {
            h: "What does the generator return for the example question?",
            p: ["With best standing desk for a small home office and AI writing off, the Query Fan-Out Generator removes best, uses standing desk for a small home office as the core topic, and reports 15 sub-queries in 9 types:"],
            list: [
              "Definition: what is standing desk for a small home office; standing desk for a small home office explained.",
              "How-to: how to choose standing desk for a small home office; how does standing desk for a small home office work.",
              "Comparison: standing desk for a small home office vs alternatives; best standing desk for a small home office compared.",
              "Cost: standing desk for a small home office price; is standing desk for a small home office worth it.",
              "Alternatives: alternatives to standing desk for a small home office.",
              "Problems: standing desk for a small home office problems; common mistakes with standing desk for a small home office.",
              "Reviews: standing desk for a small home office reviews; standing desk for a small home office reddit.",
              "Specification: standing desk for a small home office features to look for.",
              "Recent: best standing desk for a small home office 2026. The year comes from your device's clock, so it moves on each 1 January.",
            ],
          },
          {
            h: "How do you turn fan-out sub-queries into page sections?",
            p: [
              "Use the sub-queries as a coverage checklist for one page, not as a list of pages to publish. Google's guide to AI features warns that creating separate content for every variation of a search, fan-out queries included, primarily to manipulate rankings or generative AI responses violates its scaled content abuse spam policy, and that a high quantity of pages does not make a website higher quality or more relevant to users.",
              "Decide type by type which angles belong on the page. A buying guide for standing desks usually needs the cost, comparison, specification and problems angles as sections, while a definition sub-query may need only one opening sentence. Write each heading as the question and answer it in the first sentence, so the passage still makes sense when an AI system quotes it alone.",
              "Google's guide also says its generative AI features rely on its core Search ranking systems to retrieve relevant pages, so a section helps only on a page that can be found for that related search. To see how people phrase each angle, pair the list with the Question Keyword Generator and the Google Autocomplete Keyword Tool on Passive Array.",
            ],
          },
          {
            h: "What are the limits of the Query Fan-Out Generator?",
            p: ["The Query Fan-Out Generator models likely sub-queries; it does not observe them. Its limits:"],
            list: [
              "Not real data. Google does not show the fan-out queries it runs, and the generator neither calls a search engine nor reads AI answers.",
              "Pattern mode is mechanical. The 15 patterns place the core topic into fixed phrases without changing its grammar, so some lines read awkwardly, such as what is standing desk for a small home office. Read each line as an angle to cover, not as an exact keyword.",
              "Only one leading phrase is removed. A question such as how much does a standing desk cost keeps its full wording inside every pattern.",
              "No volumes or rankings. The list carries no search volume, difficulty or position data.",
              "No local angle in pattern mode. The local type appears only when AI writing is on.",
            ],
          },
        ],
        faq: [
          ["Can I see the real fan-out queries Google runs?", "No. Google does not publish them. Its guide to AI features describes the technique and gives example fan-out queries, but any tool that lists them, the Query Fan-Out Generator included, is modelling likely queries."],
          ["How many sub-queries does the Query Fan-Out Generator return?", "15 sub-queries in 9 types when AI writing is off, built from fixed patterns. With AI writing on, the model is asked for 12 to 16 sub-queries, so the count can change from one run to the next."],
          ["Should I create a page for every sub-query?", "No. Cover the important sub-queries as sections of one page and link to existing pages for the rest. Google's guide to AI features says that making separate content for every variation, fan-out queries included, primarily to manipulate rankings or generative AI responses violates its scaled content abuse spam policy."],
          ["Is query fan-out different from keyword research?", "Yes, in its starting point. Keyword research starts from many phrases and their search demand; query fan-out starts from one question and lists the related needs an AI system checks before it answers. Both end in the same place, a page that covers its topic completely, so use the fan-out list to decide which angles one page must answer."],
          ["Does the Query Fan-Out Generator send my question anywhere?", "With AI writing off, no: the list is built from patterns in your browser. With AI writing on, the question is sent through Passive Array's server to Anthropic's Claude to write the list."],
        ],
      },
    },
  ]);
})(typeof module === "object" && module.exports ? require("../kit.js") : window.PA);
