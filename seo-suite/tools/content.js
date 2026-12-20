/* SEO suite: content and writing tools. Contract in seo-suite/README.md. */
(function (PA) {
  "use strict";
  var P = PA.P, fmt = PA.fmt, esc = PA.esc;
  var TEST_URL = "https://passivearray.com/";

  var SAMPLE = "Good content starts with a clear question. Before you write a single line, decide who the page is for and what they want to know. The answer should be given in the first paragraph, because most readers scan before they commit.\n\nLong introductions are often skipped. However, a short summary at the top helps both people and search engines understand the page. For example, a recipe page can open with the cooking time and the number of servings.\n\nStructure matters as well. Headings were invented to break a topic into parts, so use them to label each section honestly. In addition, keep paragraphs short, because a wall of text is hard to read on a phone. Finally, check every fact before you publish. A page that was written carefully will still be useful a year from now.";

  /* ---------------------------------------------------------------- shared helpers */
  function short(s, n) { s = String(s || ""); n = n || 90; return s.length > n ? s.slice(0, n - 1) + "…" : s; }
  function paras(text) { return String(text || "").split(/\r?\n/).map(function (x) { return x.trim(); }).filter(Boolean); }
  function chars(s) { return Array.from(String(s || "")).length; }
  function dur(seconds) {
    seconds = Math.max(0, Math.round(seconds));
    if (seconds < 60) return seconds + " sec";
    var m = Math.floor(seconds / 60), s = seconds % 60;
    if (m >= 60) { var h = Math.floor(m / 60); return h + " h " + (m % 60) + " min"; }
    return m + " min" + (s ? " " + s + " sec" : "");
  }
  function utf8Bytes(s) { var n = 0; Array.from(String(s || "")).forEach(function (c) { var p = c.codePointAt(0); n += p < 0x80 ? 1 : p < 0x800 ? 2 : p < 0x10000 ? 3 : 4; }); return n; }
  function round1(n) { return Math.round(n * 10) / 10; }
  function lc(s) { return String(s || "").toLowerCase(); }
  function setOf(str) { var o = {}; str.split(/\s+/).forEach(function (w) { if (w) o[w] = 1; }); return o; }

  /* ---------------------------------------------------------------- passive voice and transitions */
  var BE = setOf("am is are was were be been being isn't aren't wasn't weren't");
  var IRREG = setOf("arisen awoken beaten become begun bent bet bitten blown bought bound bred broken brought built burnt caught chosen cut dealt done drawn driven drunk dug eaten fallen fed felt found forbidden forgiven forgotten fought frozen given gone gotten grown heard held hidden hit hung hurt kept known laid led left lent lit lost made meant met mistaken overcome overtaken paid proven put read ridden risen run rung said sent set sewn shaken shed shot shown shut slept sold sought spent split spoken spread stolen struck stuck sung sunk swept sworn swum taken taught thought thrown told torn understood undertaken withdrawn withheld woken won worn written seen born borne built bought brought");
  var NOT_PART = setOf("need indeed hundred red bed speed feed seed breed bleed weed greed exceed proceed succeed shed sacred naked wicked rugged tired excited interested bored worried pleased delighted scared married ashamed aged talented gifted beloved");
  var FILLER = setOf("not never also always often usually already just still really very quite rarely sometimes now then even only ever yet being been");
  /* Irregular participles with a prefix, such as rebuilt, rewritten, misled and overpaid. Un- and out- are left out
     because they mostly make adjectives: unknown, unwritten, outspoken. */
  function irregular(c) { var m = /^(re|mis|over|under)(.+)$/.exec(c); return !!(IRREG[c] || (m && IRREG[m[2]])); }
  function passiveIn(sentence) {
    var w = PA.words(sentence), hits = [];
    for (var i = 0; i < w.length; i++) {
      var a = lc(w[i]).replace(/’/g, "'");
      var isBe = BE[a] || /^(?:it|he|she|that|there|what|who)'s$/.test(a) || /^(?:they|we|you)'re$/.test(a);
      if (!isBe) continue;
      var j = i + 1, skipped = 0;
      while (j < w.length && skipped < 2 && (FILLER[lc(w[j])] || /ly$/.test(lc(w[j])))) { j++; skipped++; }
      if (j >= w.length) continue;
      var c = lc(w[j]);
      if (irregular(c) || (/ed$/.test(c) && c.length > 3 && !NOT_PART[c])) { hits.push(w.slice(i, j + 1).join(" ")); i = j; }
    }
    return hits;
  }
  var TRANSITIONS = ("accordingly|additionally|afterwards|all in all|also|although|as a result|as long as|as soon as|as well as|at first|at last|at the same time|because|before long|besides|but|by contrast|consequently|conversely|despite|due to|especially|even if|even so|even though|eventually|finally|first of all|firstly|for example|for instance|for this reason|furthermore|hence|however|if|in addition|in brief|in conclusion|in contrast|in fact|in general|in other words|in particular|in short|in summary|in the end|in the meantime|indeed|instead|lastly|likewise|meanwhile|moreover|namely|nevertheless|nonetheless|on the contrary|on the other hand|on the whole|otherwise|overall|secondly|similarly|since|so|specifically|subsequently|such as|that is|then|therefore|thirdly|though|thus|to begin with|to conclude|to sum up|to summarise|to summarize|ultimately|unless|until|whereas|while|yet").split("|").sort(function (a, b) { return b.length - a.length; });
  var TRANS_RE = new RegExp("(?:^|[^\\p{L}\\p{N}'’])(" + TRANSITIONS.map(function (t) { return t.replace(/ /g, "\\s+"); }).join("|") + ")(?![\\p{L}\\p{N}'’])", "iu");
  function transitionIn(sentence) { var m = String(sentence).match(TRANS_RE); return m ? m[1].toLowerCase().replace(/\s+/g, " ") : ""; }

  PA.add("content", [
    {
      slug: "word-counter", name: "Word Counter", kind: "C",
      lead: "Count words, characters, sentences and paragraphs as you type, with reading time and the most used words.",
      fields: [{ id: "text", label: "Your text", type: "textarea", rows: 10, value: SAMPLE, placeholder: "Paste or type your text" }],
      run: function (v) {
        var t = v.text;
        if (!t.trim()) return { note: "Paste or type some text to count it." };
        var w = PA.words(t), s = PA.sentences(t), p = paras(t), low = w.map(lc);
        var top = PA.count(low.filter(function (x) { return x.length > 2 && !PA.STOP[x] && !/^\d+$/.test(x); })).slice(0, 12);
        var longest = PA.uniq(low).sort(function (a, b) { return b.length - a.length; }).slice(0, 5);
        return [
          { stats: [["Words", fmt(w.length)], ["Characters", fmt(chars(t))], ["Characters without spaces", fmt(chars(t.replace(/\s/g, "")))], ["Sentences", fmt(s.length)], ["Paragraphs", fmt(p.length)]] },
          { stats: [["Unique words", fmt(PA.uniq(low).length)], ["Words per sentence", s.length ? round1(w.length / s.length) : 0], ["Average word length", w.length ? round1(w.join("").length / w.length) : 0, "characters"], ["Reading time", dur(w.length / 230 * 60), "at 230 words a minute"], ["Speaking time", dur(w.length / 130 * 60), "at 130 words a minute"]] },
          top.length ? { title: "Most used words", bars: top.map(function (x) { return [x[0], x[1]]; }) } : null,
          { note: "Longest words: " + longest.join(", ") + ". Common words such as \"the\" and \"and\" are left out of the most used list. A paragraph is any block of text separated by a line break." },
        ];
      },
      guideUpdated: "December 2026 against Google Search Central documentation on creating helpful, reliable, people-first content",
      guideSources: [
        { name: "Google Search Central: Creating helpful, reliable, people-first content", url: "https://developers.google.com/search/docs/fundamentals/creating-helpful-content" },
      ],
      guide: {
        about: [
          "A word counter tells you how long a piece of writing is. Paste or type into the box and this tool counts words, characters with and without spaces, sentences and paragraphs, and the totals update as you type, with no button to press.",
          "A second row adds unique words, average words per sentence, average word length, and estimates of reading time at 230 words a minute and speaking time at 130 words a minute. Under that, a bar chart ranks up to 12 of your most used words, leaving out everyday words like the, and or of, words of one or two letters, and plain numbers. A closing note names the five longest words in the text.",
          "Counting happens in your browser, so drafts, client copy and anything under embargo never leave your device.",
        ],
        how: [
          "Paste your text into the Your text box or type straight into it. The box opens with sample text so you can see the results; select it all and delete it first.",
          "Read the first row for the totals most briefs ask for: Words, Characters, Characters without spaces, Sentences and Paragraphs.",
          "Use the second row for pace and rhythm. A high Words per sentence figure suggests some sentences need splitting, and the reading and speaking times tell you whether a script fits its slot.",
          "Scan Most used words for terms you have leaned on too often, or for a key term you meant to use and did not.",
          "Edit in the box, watch the counts change, then copy the text back to your editor once it is the length you need.",
        ],
        sections: [
          {
            h: "How this tool counts words, sentences and paragraphs",
            p: [
              "A word is an unbroken run of letters or digits. Hyphenated words and contractions count once, so well-known and don't are one word each. Numbers count as words too, but a decimal such as 3.5 splits at the point and counts as two, and a web address such as example.com/page counts as three. Letters in any script are recognised, because the tool matches Unicode letters rather than only A to Z. Languages written without spaces between words, such as Chinese and Japanese, are not split into words, though: each unbroken run of characters counts as one.",
              "Characters are counted by Unicode code point, so spaces, line breaks and punctuation all add to the total. Characters without spaces drops every kind of white space, tabs and line breaks included. Most letters and symbols are a single code point, but some emoji, such as flags, are built from several and add more than one each.",
              "A new sentence starts after a full stop, question mark, exclamation mark or ellipsis when the next word begins with a capital letter, a digit, a quotation mark or a bracket. An abbreviation such as e.g. followed by a lower-case word therefore does not split a sentence, while Dr. followed by a name does, so the sentence count can run slightly high in text full of titles.",
              "A paragraph is any line that contains text. Blank lines are ignored, but a single line break starts a new paragraph, so text pasted from a PDF with a break at the end of every line shows far more paragraphs than it really has. Join those lines first if the paragraph count matters.",
            ],
          },
          {
            h: "Word count targets and SEO",
            p: [
              "No number of words earns a page a better position in search. Google's guidance on creating helpful content lists writing to a particular word count, because you have heard Google prefers one, among its warning signs, and says plainly that it has no preferred word count. Write until the reader's question is answered, then stop.",
              "Word limits still matter in plenty of places: essays and coursework, journal abstracts, grant applications, press releases, ad copy and form fields. Check which count a brief means, since some limits are set in characters, with or without spaces, which is why both figures are shown here.",
              "On your own site, treat the count as a check rather than a goal. A page much shorter than others covering the same topic may be missing something readers need; one much longer may be padded. To compare live pages across a site, the thin content checker counts the main-content words on up to 30 URLs and flags those under a threshold you choose.",
            ],
          },
          {
            h: "Word counter vs character counter and reading time calculator",
            p: [
              "Use this tool when you want the overall shape of a text: how long it is, how it divides into sentences and paragraphs, and which words dominate. The character counter suits short text that has to fit a limit, since it compares your count with limits for title tags, meta descriptions, ads, social posts and SMS.",
              "The reading time calculator is the one to use when 230 and 130 words a minute do not suit your audience. It lets you set both speeds yourself and shows the same text timed at slower and faster paces, from careful reading to fast speech.",
            ],
          },
        ],
        faq: [
          ["Do spaces count as characters?", "It depends on who is asking. Both figures are shown: Characters includes spaces and line breaks, and Characters without spaces leaves all white space out."],
          ["How is reading time worked out?", "The word count is divided by 230 words a minute, a common average for silent reading of plain English. Speaking time uses 130 words a minute. Both are estimates, and the reading time calculator lets you change the speeds."],
          ["Is there a best word count for SEO?", "No. Google's Search Central guidance on helpful content says Google does not have a preferred word count. The right length is whatever answers the question fully without padding."],
          ["Why is my count different from my word processor?", "Every program decides for itself what a word is, and the differences usually come from hyphens, slashes, numbers, web addresses and symbols. This tool counts hyphenated words and contractions as one and splits at any other character that is not a letter or digit. When a limit is strict, check with the program the person setting it will use."],
          ["Why are some words missing from Most used words?", "The list skips common words such as the, and, of and is, words shorter than three letters, and numbers on their own. It shows at most 12 words and counts them in lower case, so Search and search are treated as the same word."],
        ],
      },
    },
    {
      slug: "character-counter", name: "Character Counter", kind: "C",
      lead: "Count characters live and check your text against the limits for title tags, meta descriptions, social posts, ads and SMS.",
      fields: [{ id: "text", label: "Your text", type: "textarea", rows: 5, value: "Count characters as you type and see at a glance whether your text fits a title tag, a meta description, a social post or an ad headline.", placeholder: "Paste or type your text" }],
      run: function (v) {
        var t = v.text;
        if (!t.trim()) return { note: "Type some text to count its characters." };
        var n = chars(t), LIMITS = [
          ["Title tag", 60, "Guide, Google cuts by pixel width"], ["Meta description", 160, "Guide, about 120 on mobile"], ["Google Ads headline", 30, "Hard limit"], ["Google Ads description", 90, "Hard limit"],
          ["X (Twitter) post", 280, "Standard accounts"], ["SMS (single message)", 160, "GSM alphabet only"], ["Pinterest pin description", 500, "Hard limit"], ["YouTube title", 100, "Hard limit"],
          ["Instagram caption", 2200, "Hard limit"], ["LinkedIn post", 3000, "Hard limit"], ["YouTube description", 5000, "Hard limit"],
        ];
        return [
          { stats: [["Characters", fmt(n)], ["Without spaces", fmt(chars(t.replace(/\s/g, "")))], ["Words", fmt(PA.words(t).length)], ["Lines", fmt(t.split(/\r?\n/).length)], ["Size in UTF-8", PA.bytes(utf8Bytes(t))]] },
          { title: "Common limits", table: { head: ["Where", "Limit", "Left", "Fits", "Kind of limit"], rows: LIMITS.map(function (l) { var left = l[1] - n; return [l[0], fmt(l[1]), fmt(left), { badge: left >= 0 ? "ok" : "bad", text: left >= 0 ? "Fits" : "Over by " + fmt(-left) }, l[2]]; }) } },
          { note: "Most letters and emoji count as one character here, but flags and joined emoji, such as a family, count as several. Some platforms count differently: X counts every link as 23 characters and every emoji as 2, and an SMS with emoji or non-Latin letters holds 70 characters, not 160. Limits change, so check the platform when a few characters matter." },
        ];
      },
      checkedOn: "2026-12-20",
      guideUpdated: "December 2026 against Google Search Central, Google Ads Help, YouTube Help, the X developer documentation and Twilio's SMS documentation",
      guideSources: [
        { name: "Google Search Central: Influencing title links in Google Search", url: "https://developers.google.com/search/docs/appearance/title-link" },
        { name: "Google Search Central: How to write meta descriptions", url: "https://developers.google.com/search/docs/appearance/snippet" },
        { name: "Google Ads Help: About text ads", url: "https://support.google.com/google-ads/answer/1704389?hl=en" },
        { name: "YouTube Help: Edit video settings", url: "https://support.google.com/youtube/answer/57404?hl=en" },
        { name: "X Developer Platform: Counting characters", url: "https://docs.x.com/resources/fundamentals/counting-characters" },
        { name: "Twilio: How long can a message be?", url: "https://www.twilio.com/docs/glossary/what-sms-character-limit" },
      ],
      guide: {
        about: [
          "A character counter measures text in letters, digits, spaces and symbols rather than words, which is how most length limits are set. Paste or type into the box and this tool shows the total with and without spaces, plus words, lines and the size of the text in UTF-8 bytes, all updating as you type.",
          "Under the totals, a table checks your count against 11 limits: a title tag, a meta description, a Google Ads headline and description, an X post, a single SMS, a Pinterest pin description, a YouTube title and description, an Instagram caption and a LinkedIn post. Each row says how many characters you have left, or how many to cut.",
          "Counting happens in your browser, so nothing you type is sent anywhere.",
        ],
        how: [
          "Paste your text into the Your text box. It opens with a 137 character sample sentence so you can see the table working; clear it first.",
          "Read Characters for the figure almost every limit uses. Use Without spaces only when a brief asks for that number.",
          "Find your platform in the Common limits table. Fits means you are within the limit, and Over by tells you how many characters to remove.",
          "Check the last column before you cut. A hard limit is enforced by the platform, while a guide is a convention that text can run slightly past.",
          "Edit in the box until the row you care about says Fits, then copy the text back to wherever it is going.",
        ],
        sections: [
          {
            h: "Which character limits are hard and which are only guides?",
            p: [
              "Google Ads and YouTube state their limits outright. [Google Ads Help](https://support.google.com/google-ads/answer/1704389?hl=en) allows 30 characters for each headline, 90 for each description and 15 for each display path, and counts every character in a double width language such as Korean, Japanese or Chinese as two. [YouTube Help](https://support.google.com/youtube/answer/57404?hl=en) caps a video title at 100 characters and a description at 5,000.",
              "Title tags and meta descriptions work differently. Google's page on [title links](https://developers.google.com/search/docs/appearance/title-link) says there is no limit on how long a title element can be, and its page on [meta descriptions](https://developers.google.com/search/docs/appearance/snippet) says the same of descriptions: both are cut in search results as needed, typically to fit the width of the device. The 60 and 160 in this tool are working guides for what usually shows in full. A 64 character title is not an error; it only risks losing its last few words on a narrow screen.",
            ],
            table: {
              head: ["Where", "Limit used here", "Kind", "Source"],
              rows: [
                ["Title tag", "60", "Guide", "Google truncates to fit the device width"],
                ["Meta description", "160", "Guide", "Google truncates to fit the device width"],
                ["Google Ads headline", "30", "Hard", "Google Ads Help"],
                ["Google Ads description", "90", "Hard", "Google Ads Help"],
                ["X post", "280, weighted", "Hard", "X developer documentation"],
                ["Single SMS", "160, or 70 with emoji", "Longer text is split", "Twilio, after GSM 03.38"],
                ["YouTube title", "100", "Hard", "YouTube Help"],
                ["YouTube description", "5,000", "Hard", "YouTube Help"],
              ],
            },
          },
          {
            h: "Why does X or my phone count differently from this tool?",
            p: [
              "This tool counts Unicode code points, the same way for every row. Most letters, digits and common emoji are one code point, so they count as one. A national flag is two code points, a family emoji built from four people and three invisible joiners is seven, and an accented letter typed as a plain letter plus a separate accent mark is two. Apps that count what you see rather than what is stored show lower numbers for these.",
              "X has its own weighted count, set out in its [developer documentation](https://docs.x.com/resources/fundamentals/counting-characters). Latin letters and punctuation weigh 1, every emoji weighs 2 however it is built, and every link counts as 23 because X shortens it. Take the post New guide on title tags, then a pointing emoji, then the 53 character address of this page. This tool counts 79 characters. X counts 27 for the words and emoji plus 23 for the link, 50 in all, leaving 230 of its 280.",
              "SMS is limited by encoding. According to [Twilio](https://www.twilio.com/docs/glossary/what-sms-character-limit), a message written only in the GSM-7 alphabet holds 160 characters, but a single character outside it, such as an emoji, switches the whole message to UCS-2, which holds 70. Longer messages travel in parts of 153 or 67 characters. A 100 character appointment reminder goes as one text; add a smiley and it goes as two.",
            ],
          },
          {
            h: "What does Size in UTF-8 mean?",
            p: [
              "Size in UTF-8 is the number of bytes the text takes when it is saved or sent in UTF-8, the encoding used by most of the web. Plain English letters, digits and punctuation take 1 byte each, accented Latin letters such as é take 2, most Chinese, Japanese and Korean characters take 3, and emoji take 4. A 50 character line of English is 50 bytes; a 50 character line of Japanese is about 150.",
              "Bytes matter where a system reserves a fixed amount of space rather than a fixed number of characters, as some database columns, push notification services and older APIs do. If a field rejects text that looks short enough, compare its limit with the byte figure instead of the character count.",
            ],
          },
        ],
        faq: [
          ["Is a space a character?", "Yes. Spaces, line breaks and punctuation count on nearly every platform. The Without spaces figure leaves all white space out, for the occasional brief that asks for it."],
          ["How many characters can a Google Ads headline have?", "30 characters for each headline and 90 for each description, according to Google Ads Help. Characters in Korean, Japanese and Chinese count as two there, which this tool does not do, so halve your allowance in those languages."],
          ["Why does X show a different count from this tool?", "X weights characters. Every link counts as 23 and every emoji as 2, while this tool counts each code point once. A post with a long link can be well over 280 here and still fit on X."],
          ["How many characters is a meta description?", "Google sets no limit and cuts snippets to fit the screen. Around 150 to 160 characters usually shows in full on a desktop result and fewer on a phone, so put the words that matter first."],
          ["Are emoji counted as one character?", "Most are, here. Flags count as 2 because each is built from two letter symbols, and joined emoji such as a family count every part plus the joiners between them. X counts any emoji as 2, and one emoji in an SMS cuts the single message limit from 160 to 70."],
        ],
      },
    },
    {
      slug: "reading-time-calculator", name: "Reading Time Calculator", kind: "C",
      lead: "Work out how long a piece of text takes to read silently and to say out loud, at speeds you can change.",
      fields: [
        { id: "text", label: "Your text", type: "textarea", rows: 8, value: SAMPLE, placeholder: "Paste an article, script or speech" },
        { id: "read", label: "Reading speed", hint: "words a minute", type: "number", half: true, value: 230, min: 50, max: 1000 },
        { id: "speak", label: "Speaking speed", hint: "words a minute", type: "number", half: true, value: 130, min: 50, max: 400 },
      ],
      run: function (v) {
        if (!v.text.trim()) return { note: "Paste some text to time it." };
        var n = PA.words(v.text).length, r = PA.clamp(PA.num(v.read, 230), 50, 1000), sp = PA.clamp(PA.num(v.speak, 130), 50, 400);
        var row = function (label, wpm) { return [label, wpm + " wpm", dur(n / wpm * 60)]; };
        return [
          { stats: [["Words", fmt(n)], ["Reading time", dur(n / r * 60), "at " + r + " words a minute"], ["Speaking time", dur(n / sp * 60), "at " + sp + " words a minute"], ["Label for a blog post", Math.max(1, Math.round(n / r)) + " min read"]] },
          { title: "At other speeds", table: { head: ["Pace", "Speed", "Time"], rows: [row("Slow or careful reading", 150), row("Average silent reading", 230), row("Fast reading or skimming", 350), row("Slow speech, presentation", 110), row("Conversational speech", 130), row("Fast speech, podcast or video", 160)] } },
          { note: "These are estimates. Images, tables, code and unfamiliar terms slow readers down, and pauses add time to speech." },
        ];
      },
      guide: {
        about: [
          "This calculator counts the words in your text and divides by a reading speed to estimate how long it takes to read, and by a speaking speed to estimate how long it takes to deliver aloud. The defaults are 230 words a minute for silent reading and 130 for speech. Change either to match your audience or your own pace.",
          "Use the reading figure for the \"5 min read\" label on an article, and the speaking figure to check that a video script, podcast intro or talk fits its slot. The table shows the same text at slower and faster paces so you can see the likely range.",
        ],
        faq: [
          ["What is the average reading speed?", "Published estimates for adults reading plain English silently mostly fall between 200 and 260 words a minute. Technical material is read more slowly."],
          ["How many words is a five minute speech?", "At a conversational 130 words a minute, about 650 words. A slower, more formal delivery at 110 words a minute needs about 550."],
          ["Does reading time affect SEO?", "Not directly. A reading time label is a courtesy to readers. It is not something search engines are known to rank on."],
        ],
      },
    },
    {
      slug: "sentence-length-checker", name: "Sentence Length Checker", kind: "C",
      lead: "Find the long sentences and long paragraphs in your text, with the average length and a breakdown by size.",
      fields: [
        { id: "text", label: "Your text", type: "textarea", rows: 10, value: SAMPLE + "\n\nSome writers try to fit every idea they have about a subject into one sentence, joining clause after clause with commas and conjunctions until the reader, who only wanted a simple answer, has forgotten how the sentence began and has to go back to the start.", placeholder: "Paste your text" },
        { id: "max", label: "Long sentence is over", hint: "words", type: "number", half: true, value: 20, min: 5, max: 100 },
        { id: "pmax", label: "Long paragraph is over", hint: "words", type: "number", half: true, value: 150, min: 20, max: 1000 },
      ],
      run: function (v) {
        if (!v.text.trim()) return { note: "Paste some text to check its sentences." };
        var max = PA.clamp(PA.num(v.max, 20), 5, 100), pmax = PA.clamp(PA.num(v.pmax, 150), 20, 1000);
        var ps = paras(v.text), sents = [];
        ps.forEach(function (p) { PA.sentences(p).forEach(function (s) { sents.push({ text: s, n: PA.words(s).length }); }); });
        if (!sents.length) return { note: "No sentences found in that text." };
        var long = sents.filter(function (s) { return s.n > max; }), total = sents.reduce(function (a, s) { return a + s.n; }, 0), share = long.length / sents.length * 100;
        var longP = ps.map(function (p, i) { return { i: i + 1, n: PA.words(p).length, text: p }; }).filter(function (p) { return p.n > pmax; });
        var b = function (lo, hi) { return sents.filter(function (s) { return s.n >= lo && s.n <= hi; }).length; };
        return [
          { stats: [["Sentences", sents.length], ["Average length", round1(total / sents.length) + " words"], ["Longest", Math.max.apply(null, sents.map(function (s) { return s.n; })) + " words"], ["Over " + max + " words", long.length, PA.pct(long.length, sents.length) + " of sentences"], ["Long paragraphs", longP.length]] },
          { verdict: share > 25 ? ["warn", "Many long sentences", round1(share) + "% of sentences are over " + max + " words. A common readability guideline is to keep that under 25%."] : ["ok", "Readable", round1(share) + "% of sentences are over " + max + " words, under the common 25% guideline."] },
          { title: "Sentences by length", bars: [["1 to 10 words", b(1, 10)], ["11 to 20 words", b(11, 20)], ["21 to 30 words", b(21, 30)], ["31 to 40 words", b(31, 40)], ["Over 40 words", b(41, 1e9)]] },
          { title: "Long sentences", csv: "long-sentences.csv", table: { head: ["Words", "Sentence"], rows: long.sort(function (a, c) { return c.n - a.n; }).map(function (s) { return [s.n, s.text]; }) }, empty: "No sentence is over " + max + " words." },
          longP.length ? { title: "Long paragraphs", table: { head: ["Paragraph", "Words", "Starts with"], rows: longP.map(function (p) { return [p.i, p.n, short(p.text, 110)]; }) } } : null,
        ];
      },
      guide: {
        about: [
          "Long sentences are the most common reason text feels hard to read. This checker splits your text into sentences, counts the words in each, and lists every sentence over the limit you set, longest first. It also flags paragraphs that run past a word limit and shows how your sentences are spread across length bands.",
          "The defaults, 20 words for a sentence and 150 for a paragraph, are widely used readability conventions and not rules from any search engine. Good writing mixes lengths, so the aim is to keep long sentences occasional, not to remove them all.",
        ],
        faq: [
          ["How long should a sentence be?", "An average of 15 to 20 words suits most web writing. Individual sentences can be longer if they are easy to follow, and a few very short ones help the rhythm."],
          ["How does the tool split sentences?", "It splits at a full stop, question mark or exclamation mark followed by a space and a capital letter or digit. Abbreviations such as \"Dr. Smith\" can cause a false split."],
          ["Do long sentences hurt rankings?", "There is no known direct effect. Clearer text is easier for readers, and easier for systems that pull short answers out of a page."],
        ],
      },
    },
    {
      slug: "passive-voice-checker", name: "Passive Voice Checker", kind: "C",
      lead: "Find sentences written in the passive voice and see what share of your text they make up.",
      fields: [{ id: "text", label: "Your text", type: "textarea", rows: 10, value: SAMPLE, placeholder: "Paste your text" }],
      run: function (v) {
        if (!v.text.trim()) return { note: "Paste some text to check it for passive voice." };
        var sents = PA.sentences(v.text);
        if (!sents.length) return { note: "No sentences found in that text." };
        var rows = [], hits = 0;
        sents.forEach(function (s) { var h = passiveIn(s); if (h.length) { hits += h.length; rows.push([h.join(", "), s]); } });
        var share = rows.length / sents.length * 100;
        return [
          { stats: [["Sentences", sents.length], ["With passive voice", rows.length], ["Share", round1(share) + "%"], ["Passive phrases", hits]] },
          { verdict: share > 10 ? ["warn", "Above the usual guideline", round1(share) + "% of sentences contain a passive construction. A common style guideline is 10% or less."] : ["ok", "Mostly active", round1(share) + "% of sentences contain a passive construction, within the common 10% guideline."] },
          { title: "Sentences flagged", csv: "passive-voice.csv", table: { head: ["Passive phrase", "Sentence"], rows: rows }, empty: "No passive constructions found." },
          { note: "This check is rule based: it looks for a form of \"to be\" followed by a past participle. It will miss some passives, such as those formed with \"get\", and will flag some adjectives, such as \"the shop is closed\". Treat each flag as a prompt to look, not a mistake." },
        ];
      },
      checkedOn: "2026-12-20",
      guideUpdated: "December 2026 against the Google developer documentation style guide's page on active voice and this tool's own detection rules",
      guideSources: [
        { name: "Google developer documentation style guide: Active voice", url: "https://developers.google.com/style/voice" },
      ],
      guide: {
        about: [
          "In a passive sentence the thing acted on comes first and the actor is pushed to the end or left out: \"the report was written by the team\" instead of \"the team wrote the report\". This checker finds likely passive constructions, lists the sentences that contain them, and reports the share of sentences affected.",
          "It works by rule, not by understanding grammar. It looks for a form of \"to be\" (is, are, was, were, been, being) followed by a past participle, either a word ending in -ed or one from a list of irregular participles such as written, made and given. That catches most passives but not all, and it sometimes flags a description that is not passive.",
        ],
        how: [
          "Paste your text. The sample is a short passage about writing web content with four passive sentences in it.",
          "Read the stats: sentences, how many contain a passive construction, their share, and the number of passive phrases.",
          "Work through Sentences flagged. For each one decide whether the passive is a choice or an accident, and rewrite only the accidents.",
          "Paste the revised text back in to check the share again, and download the flagged sentences as a CSV if someone else is editing with you.",
        ],
        sections: [
          {
            h: "How does the checker spot passive voice?",
            p: [
              "It reads each sentence word by word. When it meets a form of to be, including am, is, are, was, were, be, been, being and contractions such as it's and they're, it skips up to two small words such as not, yet, often or any word ending in ly, then tests the next word. The phrase counts as passive if that word is an irregular past participle from a built in list, such as written, given or made, or one of those with re, mis, over or under in front, such as rewritten or misled. A word of four letters or more ending in ed also counts, unless it is on a list of common adjectives and look alikes such as tired, bored, need and hundred.",
              "On the built in sample, 4 of 11 sentences are flagged, a share of 36.4 percent. Each can be made active:",
            ],
            table: {
              head: ["Phrase found", "Sentence", "Active rewrite"],
              rows: [
                ["be given", "The answer should be given in the first paragraph, because most readers scan before they commit.", "Give the answer in the first paragraph, because most readers scan before they commit."],
                ["are often skipped", "Long introductions are often skipped.", "Readers often skip long introductions."],
                ["were invented", "Headings were invented to break a topic into parts, so use them to label each section honestly.", "Headings exist to break a topic into parts, so use them to label each section honestly."],
                ["was written", "A page that was written carefully will still be useful a year from now.", "A carefully written page will still be useful a year from now."],
              ],
            },
            after: ["The last rewrite keeps written as an adjective in front of the noun, which is not passive and is not flagged."],
          },
          {
            h: "When is passive voice the right choice?",
            p: [
              "Style guides prefer the active voice but do not ban the passive. The [Google developer documentation style guide](https://developers.google.com/style/voice) asks writers to prioritize active voice so that it is clear who is performing the action, and says passive voice can be acceptable when emphasizing the object, de-emphasizing the subject, or when the actor is irrelevant.",
              "That covers sentences such as the bridge was built in 1890, where nobody needs the builder's name, and messages such as the file was not saved, where the reader cares about the file. It does not cover sentences that hide who is responsible. Mistakes were made leaves the reader asking by whom, which is the confusion the Google guide warns about when it says passive voice can make it difficult to understand who is responsible for an action.",
              "The 10 percent figure in the verdict is a convention used by readability tools, not a search engine rule. Use it as a prompt to reread, not as a limit to hit: a legal notice or a lab method may need more passives, and a sales page usually needs far fewer.",
            ],
          },
          {
            h: "What does a rule based check get wrong?",
            p: [
              "A participle after to be is often an adjective that describes a state rather than an action done to someone, so some flags are false. Common adjectives such as tired, excited and married are on an exclusion list, but no list can be complete. Some real passives are missed as well: those built with get, those with more than two words between the verb and the participle, and those whose irregular participle is not on the list. These test sentences show both kinds of error:",
            ],
            list: [
              "Flagged and passive: mistakes were made; it is said that links matter; the report was written by Sam and was then sent to the client, which counts as two phrases.",
              "Flagged but not passive: the shop is closed on Sundays; I am used to long reports.",
              "Correctly ignored: she was tired after the launch; the team has finished the audit; the cause is unknown.",
              "Missed: the post got shared a thousand times.",
            ],
          },
        ],
        faq: [
          ["Is passive voice wrong?", "No. It is the right choice when the actor is unknown or unimportant, as in \"the bridge was built in 1890\". Overuse makes text vague and wordy, which is why style guides suggest keeping it low."],
          ["How much passive voice is too much?", "A common guideline is no more than 10 percent of sentences. It comes from readability tools, not from search engines, so treat it as a reason to reread rather than a hard limit."],
          ["Why was a sentence flagged that is not passive?", "A word ending in ed after is or was is often an adjective. The shop is closed matches the pattern but describes a state, not an action. A rule based check cannot always tell these apart, so judge each flag yourself."],
          ["Does passive voice affect SEO?", "Treat it as a readability question. The advice on passive voice comes from writing style guides, such as Google's developer documentation style guide, which favour the active voice for clarity. Clearer sentences help readers, and that is the reason to fix them."],
          ["Does it work for languages other than English?", "No. The rules and word lists are English only, so text in other languages gives meaningless results."],
        ],
      },
    },
    {
      slug: "transition-word-checker", name: "Transition Word Checker", kind: "C",
      lead: "See what share of your sentences use transition words such as however, because and for example, and which ones do not.",
      fields: [{ id: "text", label: "Your text", type: "textarea", rows: 10, value: SAMPLE, placeholder: "Paste your text" }],
      run: function (v) {
        if (!v.text.trim()) return { note: "Paste some text to check its transition words." };
        var sents = PA.sentences(v.text);
        if (!sents.length) return { note: "No sentences found in that text." };
        var found = sents.map(function (s) { return [transitionIn(s), s]; }), withT = found.filter(function (f) { return f[0]; }), share = withT.length / sents.length * 100;
        var used = PA.count(withT.map(function (f) { return f[0]; }));
        return [
          { stats: [["Sentences", sents.length], ["With a transition", withT.length], ["Share", round1(share) + "%"], ["Different transitions", used.length]] },
          { verdict: share < 30 ? ["warn", "Few transitions", round1(share) + "% of sentences contain a transition word. A common readability guideline is 30% or more."] : ["ok", "Well connected", round1(share) + "% of sentences contain a transition word, above the common 30% guideline."] },
          used.length ? { title: "Transitions used", bars: used.slice(0, 15).map(function (u) { return [u[0], u[1]]; }) } : null,
          { title: "Sentence by sentence", csv: "transition-words.csv", table: { head: ["Transition", "Sentence"], rows: found.map(function (f) { return [f[0] ? { badge: "ok", text: f[0] } : { badge: "warn", text: "None" }, f[1]]; }) } },
          { note: "This check is rule based: it matches each sentence against a list of about 90 English transition words and phrases, and reports the first one it finds. Short words such as \"so\", \"but\" and \"if\" are on the list, so the share can run high. It cannot judge whether a transition is used well." },
        ];
      },
      guide: {
        about: [
          "Transition words show how one idea relates to the next: cause (because, therefore), contrast (however, although), sequence (first, then, finally) and example (for instance). This checker tests every sentence against a list of English transition words and phrases, then reports the share of sentences that contain one and lists each sentence with the transition found.",
          "Readability tools often suggest that about 30% of sentences should contain a transition. That figure is a convention, not a search engine rule. Use the sentence list to spot runs of unconnected statements, where a linking word would help the reader follow the argument.",
        ],
        faq: [
          ["What counts as a transition word?", "Words and short phrases that link ideas, such as however, because, in addition, for example and as a result. The tool uses a fixed list of about 90, including common short ones such as so, but and if."],
          ["Do transition words help SEO?", "Not as a ranking signal that anyone can point to. They make text easier to follow, which helps readers stay with it."],
          ["Can I use too many?", "Yes. A transition in every sentence reads as stiff. Use them where the link between two ideas would otherwise be unclear."],
        ],
      },
    },
  ]);

  /* ---------------------------------------------------------------- batch 2 helpers: case, headline, snippet, diff, similarity */
  function sentenceCase(t) {
    return t.toLowerCase().replace(/(^\s*|[.!?…]\s+|\n\s*)(["“'(\[]?)(\p{L})/gu, function (m, a, q, c) { return a + q + c.toUpperCase(); }).replace(/\bi\b(?=$|[\s'’,.!?;:])/g, "I");
  }
  function capWords(t) { return t.toLowerCase().replace(/(^|[\s\-"“(\[])(\p{L})/gu, function (m, a, c) { return a + c.toUpperCase(); }); }
  function altCase(t) { var i = 0; return t.replace(/\p{L}/gu, function (c) { return i++ % 2 ? c.toUpperCase() : c.toLowerCase(); }); }
  function swapCase(t) { return t.replace(/\p{L}/gu, function (c) { return c === c.toUpperCase() ? c.toLowerCase() : c.toUpperCase(); }); }
  function perLine(t, fn) { return t.split(/\r?\n/).map(function (l) { return fn(l); }).join("\n"); }
  function codeWords(l) { return PA.words(l.replace(/([\p{Ll}\p{N}])(\p{Lu})/gu, "$1 $2").replace(/[_\-]+/g, " ")).map(lc); }

  var H_POWER = setOf("free new proven secret secrets instant instantly now guaranteed ultimate essential complete exclusive limited powerful quick quickly fast easy simple best top save boost discover unlock master effortless definitive official step-by-step tested trusted bonus win never always stop avoid warning must");
  var H_EMOTION = setOf("amazing surprising shocking incredible unbelievable heartbreaking inspiring beautiful terrible awful love hate fear afraid happy sad angry joy worry worried hope brilliant stunning delightful painful embarrassing proud guilty lonely dangerous safe scary thrilling exciting frustrating confident grateful stress stressful calm regret wonderful worst mistake mistakes fail failure struggle success hard costly smart crazy weird honest");
  var H_UNCOMMON = setOf("actually awesome social world year years happen heart reason reasons guide checklist template templates example examples beginner beginners expert experts strategy strategies tips ways ideas lessons facts myths steps rules tools habits questions answers truth story science data research study review comparison versus alternatives explained practical detailed real plan framework method system formula blueprint roadmap tutorial walkthrough case signs trends things people today work works home money time life");
  function headlineClass(w) { return H_POWER[w] ? "power" : H_EMOTION[w] ? "emotional" : H_UNCOMMON[w] ? "uncommon" : PA.STOP[w] ? "common" : "other"; }

  /* LCS diff over two arrays of comparison keys. Returns ops [type, indexInA, indexInB], type 0 same, -1 removed, 1 added. */
  function diffSeq(a, b) {
    var s = 0, ea = a.length, eb = b.length, ops = [], i, j;
    while (s < ea && s < eb && a[s] === b[s]) s++;
    while (ea > s && eb > s && a[ea - 1] === b[eb - 1]) { ea--; eb--; }
    for (i = 0; i < s; i++) ops.push([0, i, i]);
    var n = ea - s, m = eb - s, w = m + 1, t = new Uint16Array((n + 1) * w);
    for (i = n - 1; i >= 0; i--) for (j = m - 1; j >= 0; j--) t[i * w + j] = a[s + i] === b[s + j] ? t[(i + 1) * w + j + 1] + 1 : Math.max(t[(i + 1) * w + j], t[i * w + j + 1]);
    i = 0; j = 0;
    while (i < n && j < m) {
      if (a[s + i] === b[s + j]) { ops.push([0, s + i, s + j]); i++; j++; }
      else if (t[(i + 1) * w + j] >= t[i * w + j + 1]) { ops.push([-1, s + i, -1]); i++; }
      else { ops.push([1, -1, s + j]); j++; }
    }
    while (i < n) ops.push([-1, s + i++, -1]);
    while (j < m) ops.push([1, -1, s + j++]);
    for (i = 0; i < a.length - ea; i++) ops.push([0, ea + i, eb + i]);
    return ops;
  }
  var D_ADD = "background:rgba(46,160,67,.22)", D_DEL = "background:rgba(248,81,73,.22)", D_ADD2 = "background:rgba(46,160,67,.5);border-radius:2px", D_DEL2 = "background:rgba(248,81,73,.5);border-radius:2px;text-decoration:line-through";
  function diffRow(sign, style, inner) { return '<div style="padding:1px 8px;white-space:pre-wrap;word-break:break-word;' + style + '"><span style="display:inline-block;width:1.2em;opacity:.6">' + sign + "</span>" + (inner || " ") + "</div>"; }
  /* Word level diff of two lines. Returns { same (share of tokens kept), del (html), add (html) } */
  function wordDiff(x, y, key) {
    var ta = x.split(/(\s+)/).filter(Boolean).slice(0, 600), tb = y.split(/(\s+)/).filter(Boolean).slice(0, 600);
    var ops = diffSeq(ta.map(key), tb.map(key)), del = "", add = "", same = 0, real = 0;
    ops.forEach(function (o) {
      if (o[0] === 0) { del += esc(ta[o[1]]); add += esc(tb[o[2]]); if (/\S/.test(ta[o[1]])) same++; }
      else if (o[0] < 0) del += /\S/.test(ta[o[1]]) ? '<span style="' + D_DEL2 + '">' + esc(ta[o[1]]) + "</span>" : esc(ta[o[1]]);
      else add += /\S/.test(tb[o[2]]) ? '<span style="' + D_ADD2 + '">' + esc(tb[o[2]]) + "</span>" : esc(tb[o[2]]);
    });
    real = Math.max(ta.filter(function (z) { return /\S/.test(z); }).length, tb.filter(function (z) { return /\S/.test(z); }).length);
    return { same: real ? same / real : 1, del: del, add: add };
  }
  function shingles(words, n) { var o = {}, c = 0; for (var i = 0; i + n <= words.length; i++) { var k = words.slice(i, i + n).join(" "); if (!o[k]) { o[k] = 1; c++; } } return { set: o, size: c }; }
  /* Longest runs of consecutive words that appear in both lists (runs of at least min words). */
  function sharedPassages(a, b, min) {
    var idx = {}, out = [], seen = {}, i, k;
    for (i = 0; i + min <= b.length; i++) { k = b.slice(i, i + min).join(" "); (idx[k] = idx[k] || []).push(i); }
    for (i = 0; i + min <= a.length; i++) {
      var pos = idx[a.slice(i, i + min).join(" ")];
      if (!pos) continue;
      var best = 0;
      pos.slice(0, 20).forEach(function (j) { var len = min; while (i + len < a.length && j + len < b.length && a[i + len] === b[j + len]) len++; if (len > best) best = len; });
      var text = a.slice(i, i + best).join(" ");
      if (!seen[text]) { seen[text] = 1; out.push({ n: best, text: text }); }
      i += best - 1;
    }
    return out.sort(function (x, y) { return y.n - x.n; });
  }

  PA.add("content", [
    {
      slug: "case-converter", name: "Case Converter", kind: "C",
      lead: "Convert text to sentence case, title case, upper case, lower case and more, ready to copy.",
      fields: [
        { id: "text", label: "Your text", type: "textarea", rows: 6, value: "the QUICK guide to writing page titles. keep it short and put the topic first.\nwhy does case matter? because readers notice.", placeholder: "Paste or type your text" },
        { id: "mode", label: "Convert to", type: "select", value: "sentence", options: [["sentence", "Sentence case"], ["title", "Title Case"], ["upper", "UPPER CASE"], ["lower", "lower case"], ["cap", "Capitalise Each Word"], ["alt", "aLtErNaTiNg cAsE"], ["swap", "Swap case"], ["kebab", "kebab-case (URL slug)"], ["snake", "snake_case"], ["camel", "camelCase"]] },
      ],
      run: function (v) {
        var t = v.text;
        if (!t.trim()) return { note: "Type or paste text to convert it." };
        var fns = {
          sentence: sentenceCase, title: function (x) { return perLine(x, PA.titleCase); }, upper: function (x) { return x.toUpperCase(); }, lower: function (x) { return x.toLowerCase(); }, cap: capWords, alt: altCase, swap: swapCase,
          kebab: function (x) { return perLine(x, PA.slugify); }, snake: function (x) { return perLine(x, function (l) { return codeWords(l).join("_"); }); },
          camel: function (x) { return perLine(x, function (l) { return codeWords(l).map(function (w, i) { return i ? w.charAt(0).toUpperCase() + w.slice(1) : w; }).join(""); }); },
        };
        var labels = { sentence: "Sentence case", title: "Title Case", upper: "UPPER CASE", lower: "lower case", cap: "Capitalise Each Word", alt: "aLtErNaTiNg cAsE", swap: "Swap case", kebab: "kebab-case", snake: "snake_case", camel: "camelCase" };
        var mode = fns[v.mode] ? v.mode : "sentence", out = fns[mode](t), letters = t.match(/\p{L}/gu) || [];
        var up = letters.filter(function (c) { return c !== c.toLowerCase(); }).length;
        var notes = { sentence: "Sentence case lowers everything first, so names and acronyms such as London or SEO lose their capitals. Check those by hand.", title: "Title case keeps short words such as a, and, of and to in lower case unless they start or end the line. It lowers every word before capitalising it, so acronyms such as SEO come out as Seo. Style guides differ on the details.", kebab: "Each line becomes a lower-case slug: accents are removed and anything that is not a letter or digit becomes a hyphen." };
        return [
          { title: labels[mode], code: out, download: "converted.txt" },
          { stats: [["Characters", fmt(chars(t))], ["Words", fmt(PA.words(t).length)], ["Capital letters before", fmt(up)], ["Capital letters after", fmt((out.match(/\p{L}/gu) || []).filter(function (c) { return c !== c.toLowerCase(); }).length)]] },
          notes[mode] ? { note: notes[mode] } : null,
        ];
      },
      checkedOn: "2026-12-20",
      guideUpdated: "December 2026 against the Google developer documentation style guide, the Microsoft Writing Style Guide and Google Search Central's guidance on URL structure",
      guideSources: [
        { name: "Google developer documentation style guide: Capitalization", url: "https://developers.google.com/style/capitalization" },
        { name: "Microsoft Writing Style Guide: Capitalization", url: "https://learn.microsoft.com/en-us/style-guide/capitalization" },
        { name: "Google Search Central: URL structure best practices", url: "https://developers.google.com/search/docs/crawling-indexing/url-structure" },
      ],
      guide: {
        about: [
          "A case converter changes the capital letters in a piece of text without retyping it. Paste text, choose one of ten cases, and copy the result. Four are everyday writing cases: sentence case, Title Case, UPPER CASE and lower case. Three are for effect or repair: Capitalise Each Word, alternating case and swap case. The last three turn words into identifiers for addresses and code: kebab-case, snake_case and camelCase.",
          "The conversion is mechanical and runs in your browser. It works line by line, so a list of headings stays a list, and it does not know which words are names. Only swap case keeps any trace of the capitals you typed. Every other mode sets each letter by rule, so London, iPhone and SEO lose their capitals in sentence case, title case and Capitalise Each Word, and need a quick check afterwards.",
        ],
        how: [
          "Paste or type into Your text. The sample is a short passage typed with stray capitals; replace it with your own.",
          "Choose a case from Convert to. The result appears under the name of the case you picked.",
          "Compare Capital letters before and after in the stats row. A big drop in sentence case is normal, but look for names and acronyms you expected to keep.",
          "Restore proper nouns by hand, then copy the result or download it as a text file.",
        ],
        sections: [
          {
            h: "Should headings use sentence case or title case?",
            p: [
              "Both are correct, and search engines do not reward either. The choice is a house style, and two of the most widely used technical style guides have both picked sentence case. The [Google developer documentation style guide](https://developers.google.com/style/capitalization) says: \"In document titles and headings, use sentence case.\" The [Microsoft Writing Style Guide](https://learn.microsoft.com/en-us/style-guide/capitalization) tells writers to use sentence style capitalization in most titles and headings, and names blog posts, documentation articles and press releases among them.",
              "Sentence case is easier to apply consistently because there is no rule to remember about which small words stay low. Title case suits publications that already use it, such as many news sites and book titles. Whichever you choose, use it on every page: a mix of styles across a site's titles looks careless when they appear together in search results or a blog index.",
              "On the sample text, the three writing styles give these first lines:",
            ],
            table: {
              head: ["Case", "First sentence of the sample"],
              rows: [
                ["Sentence case", "The quick guide to writing page titles."],
                ["Title Case", "The Quick Guide to Writing Page Titles."],
                ["Capitalise Each Word", "The Quick Guide To Writing Page Titles."],
              ],
            },
            after: ["Title case leaves the word to in lower case and Capitalise Each Word does not. On this line that is the only difference between them."],
          },
          {
            h: "Which words stay lower case in title case?",
            p: [
              "The converter keeps seventeen short words in lower case unless they open or close the line: a, an, and, as, at, but, by, for, in, nor, of, on, or, the, to, vs and via. Every other word gets a capital first letter, including longer prepositions such as with, from and about. Style guides disagree about those longer words, so compare the result with the guide your publication follows.",
              "Like sentence case, title case lowers each word before capitalising it, so text with acronyms comes out wrong. Converting seo tips for iPhone apps with SEO to title case gives Seo Tips for Iphone Apps With Seo, which needs three fixes by hand. Capitalise Each Word behaves the same way, so convert first and retype brand names and acronyms afterwards.",
            ],
          },
          {
            h: "Which case should a URL slug use?",
            p: [
              "Use kebab-case. Google Search Central's [URL structure guidance](https://developers.google.com/search/docs/crawling-indexing/url-structure) recommends hyphens to separate words in an address and says it does not recommend underscores, because hyphens clearly signal a word boundary. That rules out snake_case for page addresses, even though it is common in code.",
              "The kebab-case mode makes one slug from each line. It removes accents, turns an ampersand into the word and, lowers every letter, and replaces any run of other characters with a single hyphen. Café & Bar: Top 10 Ideas (2026) becomes cafe-and-bar-top-10-ideas-2026. Keep slugs short and descriptive, and do not change the slug of a published page unless you also redirect the old address to the new one.",
              "snake_case joins words with underscores, and camelCase joins them with a capital at the start of each new word, as in pageTitleLength. Both belong in code, such as variable names, database columns and JSON keys, where a hyphen could be read as a minus sign.",
            ],
          },
        ],
        faq: [
          ["What is the difference between title case and sentence case?", "Title case capitalises the main words of a heading: How to Write a Page Title. Sentence case capitalises only the first word and proper nouns: How to write a page title. Google and Microsoft both use sentence case for headings in their documentation."],
          ["Does title case or sentence case help SEO?", "Neither. Search engines read the words, not the capitals. Choose one style for readability and brand consistency, and apply it to every title on the site."],
          ["How do I fix text typed with caps lock on?", "Choose sentence case to turn shouting into normal text, then restore names and acronyms. If only the capitals and small letters are reversed, as in hELLO wORLD, swap case turns it back into Hello World in one step."],
          ["Why did my acronyms turn into ordinary words?", "Sentence case, title case and Capitalise Each Word set each letter by rule and ignore the capitals you typed, so SEO becomes Seo or seo. Convert first, then retype acronyms and brand names such as iPhone by hand."],
          ["Is my text sent anywhere?", "No. The conversion runs in your browser, and nothing you paste is uploaded or stored."],
        ],
      },
    },
    {
      slug: "headline-analyzer", name: "Headline Analyzer", kind: "C",
      lead: "Score a headline against visible rules: length, word count, numbers, question format and the balance of common, emotional and power words.",
      fields: [{ id: "h", label: "Headline", type: "text", value: "7 Simple Ways to Write Headlines That People Actually Read", placeholder: "Type a headline or blog post title" }],
      run: function (v) {
        var h = v.h.replace(/\s+/g, " ").trim();
        if (!h) return { note: "Type a headline to score it." };
        var w = PA.words(h).map(lc), n = w.length, len = chars(h), cls = w.map(headlineClass), checks = [], score = 0;
        if (!n) return { note: "Type a headline with at least one word." };
        var cnt = function (k) { return cls.filter(function (c) { return c === k; }).length; };
        var list = function (k) { return PA.uniq(w.filter(function (x, i) { return cls[i] === k; })).join(", "); };
        var add = function (max, got, text) { score += got; checks.push([got === max ? "pass" : got > 0 ? "warn" : "fail", text + " (" + got + " of " + max + " points)"]); };
        add(20, len >= 40 && len <= 60 ? 20 : (len >= 30 && len < 40) || (len > 60 && len <= 70) ? 10 : 0, "Length is " + len + " characters. Full points for 40 to 60, which usually fits a search result title.");
        add(15, n >= 6 && n <= 12 ? 15 : n === 5 || n === 13 || n === 14 ? 8 : 0, "It has " + n + " words. Full points for 6 to 12.");
        add(10, /\d/.test(h) ? 10 : 0, /\d/.test(h) ? "Contains a number, which makes the promise specific." : "No number. A figure, such as a count of tips or a year, makes a headline more specific.");
        var q = /\?\s*$/.test(h), fmtWord = /^(how|why|what|when|where|which|who|can|should|is|are|do|does)\b/i.test(h) || /\b(guide|checklist|ways|tips|steps|examples|reasons|mistakes|vs|versus)\b/i.test(h);
        add(10, q || fmtWord ? 10 : 0, q ? "It is a question." : fmtWord ? "It uses a clear format: a how or why opening, a list, a guide or a comparison." : "No clear format. Question, how-to, list and comparison headlines tell readers what kind of page to expect.");
        var pc = cnt("common") / n * 100, pu = cnt("uncommon") / n * 100;
        add(10, pc >= 20 && pc <= 30 ? 10 : pc >= 10 && pc <= 40 ? 5 : 0, "Common words: " + Math.round(pc) + "%" + (cnt("common") ? " (" + list("common") + ")" : "") + ". Full points for 20% to 30%.");
        add(10, pu >= 10 && pu <= 20 ? 10 : pu > 0 ? 5 : 0, "Uncommon words: " + Math.round(pu) + "%" + (cnt("uncommon") ? " (" + list("uncommon") + ")" : "") + ". Full points for 10% to 20%.");
        add(10, cnt("emotional") ? 10 : 0, cnt("emotional") ? "Emotional words: " + list("emotional") + "." : "No emotional word from the list, for example mistakes, surprising or worst.");
        add(10, cnt("power") ? 10 : 0, cnt("power") ? "Power words: " + list("power") + "." : "No power word from the list, for example proven, free, simple or essential.");
        var shout = (h === h.toUpperCase() && /\p{L}/u.test(h)) || /[!?]{2,}/.test(h);
        add(5, shout ? 0 : 5, shout ? "All capitals or repeated punctuation reads as shouting." : "Normal capitalisation and punctuation.");
        return [
          { stats: [["Score", score + " / 100"], ["Characters", len], ["Words", n], ["Pixel width", Math.round(PA.pixelWidth(h, 20)), "about 600 fits Google desktop"]] },
          { verdict: score >= 70 ? ["ok", "Strong on these rules", "The headline meets most of the rules below."] : score >= 45 ? ["warn", "Room to improve", "Look at the rules marked with a warning or a cross."] : ["bad", "Weak on these rules", "The headline misses most of the rules below."] },
          { title: "How the score is made", checks: checks },
          { title: "Word balance", bars: [["Common", cnt("common")], ["Uncommon", cnt("uncommon")], ["Emotional", cnt("emotional")], ["Power", cnt("power")], ["Other", cnt("other")]] },
          { note: "The score only adds up the rules shown. It does not predict clicks or rankings. Word types come from short fixed lists, so a word that is not on a list counts as other. The balance targets are conventions used by headline tools, not research findings." },
        ];
      },
      checkedOn: "2026-12-20",
      guideUpdated: "December 2026 against Google Search Central documentation on helpful content, title links and Google Discover, and this tool's own scoring code",
      guideSources: [
        { name: "Google Search Central: Creating helpful, reliable, people-first content", url: "https://developers.google.com/search/docs/fundamentals/creating-helpful-content" },
        { name: "Google Search Central: Influencing title links in Google Search", url: "https://developers.google.com/search/docs/appearance/title-link" },
        { name: "Google Search Central: Google Discover", url: "https://developers.google.com/search/docs/appearance/google-discover" },
      ],
      guide: {
        about: [
          "A headline analyzer scores a title against fixed rules so you can compare drafts quickly. This one adds up nine rules to a score out of 100 and shows the points won on each, so nothing about the number is hidden. Two rules look at length, in characters and in words. Two reward a number and a clear format such as a question, a how to or a list. Four look at vocabulary using short word lists built into the tool, and the last checks that the headline is not shouting.",
          "It also estimates how wide the headline would be in pixels at a typical search result font size. Treat the score as a checklist for drafts, not a forecast. It cannot tell whether a headline is true, whether it matches the page, or whether your readers care about the topic, and it does not predict clicks or rankings.",
        ],
        how: [
          "Type or paste a headline. The sample, 7 Simple Ways to Write Headlines That People Actually Read, scores 85.",
          "Read the score and the verdict, then the list under How the score is made. Each line shows the points won out of the points available.",
          "Rewrite to fix rules marked with a warning or a cross, but only where the change stays honest. Do not add a number or a power word that the page cannot back up.",
          "Score two or three versions and keep the one that describes the page most accurately, even if another scores a little higher.",
        ],
        sections: [
          {
            h: "How is the headline score calculated?",
            p: [
              "The nine rules and their points are fixed in the tool's code. Length earns 20 points for 40 to 60 characters, or 10 for 30 to 39 and 61 to 70. Word count earns 15 points for 6 to 12 words, or 8 for 5, 13 or 14. Any digit earns 10. A closing question mark, an opening word such as how, why or what, or a format word such as guide, tips, steps or vs earns 10.",
              "The vocabulary rules use the word lists. Common words such as the, to and that earn 10 points when they make up 20 to 30 percent of the headline, or 5 between 10 and 40 percent. Uncommon words earn 10 at 10 to 20 percent, or 5 at any other share above zero. One word from the emotional list earns 10, one from the power list earns 10, and normal capitalisation without repeated punctuation earns the last 5. This is how the sample reaches 85:",
            ],
            table: {
              head: ["Rule", "Sample headline", "Points"],
              rows: [
                ["Length", "58 characters", "20 of 20"],
                ["Word count", "10 words", "15 of 15"],
                ["Number", "7", "10 of 10"],
                ["Format", "ways, a list", "10 of 10"],
                ["Common words", "20 percent: to, that", "10 of 10"],
                ["Uncommon words", "30 percent: ways, people, actually", "5 of 10"],
                ["Emotional word", "none", "0 of 10"],
                ["Power word", "simple", "10 of 10"],
                ["No shouting", "normal capitals", "5 of 5"],
              ],
            },
            after: ["The targets for common and uncommon words are conventions shared by headline tools, not research findings. The lists are short, so a strong word that is not on one simply counts as other."],
          },
          {
            h: "What does a headline score miss?",
            p: [
              "Vocabulary rules are easy to satisfy without making a headline better. Changing the sample to 7 Simple Mistakes to Avoid When Writing Headlines adds a word from the emotional list and lifts the score to 90, yet that is only an improvement if the page really is about mistakes. In the other direction, How to Write Headlines scores 15 because it is short, has no number and uses none of the listed words, even though it is a clear and accurate title for a beginner's guide.",
              "Google's own advice is about accuracy rather than word choice. Its guidance on [helpful, people-first content](https://developers.google.com/search/docs/fundamentals/creating-helpful-content) asks whether the main heading or page title provides a descriptive, helpful summary of the content, and whether it avoids exaggerating or being shocking in nature. The [Google Discover guidance](https://developers.google.com/search/docs/appearance/google-discover) warns against clickbait and asks for page titles and headlines that capture the essence of the content. A high score here never outweighs those questions.",
            ],
          },
          {
            h: "How long should a headline be for search results?",
            p: [
              "Google does not set a character limit. Its documentation on [title links](https://developers.google.com/search/docs/appearance/title-link) says there is no limit on how long a title element can be, but title links are truncated to fit the width of the device. It also asks for descriptive and concise titles without keyword stuffing or repeated boilerplate. The 40 to 60 character band in this tool is a rule of thumb that usually stays clear of the cut on desktop.",
              "Because truncation depends on width rather than letter count, the tool also estimates the headline's width in pixels. The sample measures about 547. Treat roughly 600 pixels as a soft guide for desktop results: it is an approximation, not a published figure, and narrow letters such as i and l let a long headline fit where wide letters such as W and M would not.",
              "Other places have other limits. The H1 on the page can be longer than the title element, and social posts and email subject lines follow their own conventions. Write the title element for search first, then adapt it.",
            ],
          },
        ],
        faq: [
          ["What is a good headline score?", "Seventy or more means the headline meets most of the nine rules. Do not chase 100: a clear, accurate headline that scores 60 serves readers better than a contorted one that scores 90."],
          ["Does a higher score mean more clicks?", "No. The score only adds up the rules on the page. It has not been tested against click data, and it cannot see your audience, the other results on the page, or whether your article delivers what the headline promises."],
          ["Are power words clickbait?", "They can be. Words such as proven, ultimate or free set an expectation the page must meet. Google's Discover guidance warns against clickbait and exaggerated preview text, so use these words only when they are literally true."],
          ["Why does a headline with a number score higher?", "A number makes the promise specific, such as 7 ways or a 2026 checklist, and specific headlines are easier to judge before clicking. The rule gives points for any digit, so a year counts too; it does not check that the number means anything."],
          ["Should the headline match the page title?", "They can differ. The title element is what search results usually show, and the H1 is what readers see on the page. Keep both about the same topic, so a reader who clicks finds what the result promised."],
        ],
      },
    },
    {
      slug: "featured-snippet-checker", name: "Featured Snippet Checker", kind: "C",
      lead: "Paste a question and your answer block to check whether it is shaped like a paragraph, list or table featured snippet.",
      fields: [
        { id: "q", label: "Question you want to answer", type: "text", value: "What is a featured snippet?", placeholder: "e.g. how long does it take to learn SEO" },
        { id: "a", label: "Your answer block", hint: "paragraph, list (one item per line) or table (cells separated by | or tabs)", type: "textarea", rows: 7, value: "A featured snippet is a short answer that Google shows at the top of some search results, taken from one of the pages that rank for the query. It appears in a box above the normal listings and can be a paragraph, a list or a table, with a link to the source page.", placeholder: "Paste the passage from your page that answers the question" },
        { id: "fmt", label: "Format", type: "select", half: true, value: "auto", options: [["auto", "Detect automatically"], ["paragraph", "Paragraph"], ["list", "List"], ["table", "Table"]] },
      ],
      run: function (v) {
        var q = v.q.trim(), a = v.a.trim();
        if (!a) return { note: "Paste the answer block from your page to check it." };
        var ls = PA.lines(a), bullet = /^(?:[-*•·]|\d+[.)]|step\s+\d+[:.]?)\s+/i;
        var nBullet = ls.filter(function (l) { return bullet.test(l); }).length, nTab = ls.filter(function (l) { return /\t|\|/.test(l); }).length;
        var kind = v.fmt !== "auto" ? v.fmt : ls.length >= 2 && nTab >= ls.length * 0.6 ? "table" : ls.length >= 3 && (nBullet >= ls.length * 0.6 || ls.every(function (l) { return PA.words(l).length <= 18; })) ? "list" : "paragraph";
        var checks = [], qWords = PA.uniq(PA.words(lc(q)).filter(function (w) { return !PA.STOP[w] && w.length > 2; }));
        var cover = function (text) { var t = " " + PA.words(lc(text)).join(" ") + " "; return qWords.filter(function (w) { return t.indexOf(" " + w) > -1; }).length; };
        var stats;
        if (kind === "paragraph") {
          var n = PA.words(a).length, sents = PA.sentences(a), first = sents[0] || a, fw = PA.words(first).length;
          checks.push(n >= 40 && n <= 60 ? ["pass", "The answer is " + n + " words. Paragraph snippets are commonly about 40 to 60 words."] : n >= 30 && n <= 75 ? ["warn", "The answer is " + n + " words. That can work, but 40 to 60 is the range most often seen."] : ["fail", "The answer is " + n + " words. " + (n < 30 ? "It is probably too short to stand alone as an answer." : "It is long for a snippet box."), "Aim for one tight paragraph of about 40 to 60 words."]);
          checks.push(ls.length === 1 ? ["pass", "It is a single paragraph."] : ["warn", "It spans " + ls.length + " paragraphs or lines.", "Put the whole answer in one paragraph directly under the question heading."]);
          checks.push(/^(well|so|basically|in this (article|post|guide)|when it comes to|there are (many|several|a lot)|it depends|have you ever|if you('re| are) (wondering|looking)|as we all know|many people|in today's)\b/i.test(first) ? ["fail", "The first sentence opens with a lead-in instead of the answer.", "Start with the answer itself, for example \"A featured snippet is...\"."] : ["pass", "The first sentence does not open with a lead-in phrase."]);
          if (qWords.length) { var c = cover(first); checks.push(c >= Math.ceil(qWords.length / 2) ? ["pass", "The first sentence repeats the key words of the question (" + c + " of " + qWords.length + "), so it reads as a direct answer."] : ["warn", "The first sentence uses " + c + " of the " + qWords.length + " key words in the question.", "Restate the subject of the question in the opening sentence so the answer makes sense on its own."]); }
          checks.push(fw <= 30 ? ["pass", "The first sentence is " + fw + " words."] : ["warn", "The first sentence is " + fw + " words.", "Shorten it so the core answer lands quickly."]);
          checks.push(/\b(we|our|us|click|buy|sign up|contact us|subscribe)\b/i.test(a) ? ["warn", "The answer mentions the business or asks for an action.", "Snippet answers read like a neutral definition. Keep promotion outside the answer block."] : ["pass", "The wording is neutral, with no promotion."]);
          checks.push(/\b(this|above|below|as mentioned|see the)\b/i.test(first) && !/^this\s+(is|means)\b/i.test(first) ? ["warn", "The opening refers to other text on the page (this, above, below).", "The block should make sense when lifted out of the page."] : ["pass", "The opening makes sense without the rest of the page."]);
          stats = [["Format", "Paragraph"], ["Words", n], ["Sentences", sents.length], ["Characters", chars(a)]];
        } else if (kind === "list") {
          var items = ls.filter(function (l, i) { return !(i === 0 && !bullet.test(l) && nBullet && /:$/.test(l)); }).map(function (l) { return l.replace(bullet, ""); });
          var lens = items.map(function (x) { return PA.words(x).length; }), longItems = lens.filter(function (x) { return x > 15; }).length, numbered = ls.filter(function (l) { return /^(?:\d+[.)]|step\s+\d+)/i.test(l); }).length;
          checks.push(items.length >= 3 && items.length <= 8 ? ["pass", items.length + " items. Lists of about 3 to 8 items usually show in full."] : items.length > 8 ? ["info", items.length + " items. Google commonly shows about 8 and then a \"more items\" link, which can encourage the click."] : ["fail", "Only " + items.length + " item(s).", "A list needs at least 3 items to be worth showing as a list."]);
          checks.push(longItems ? ["warn", longItems + " item(s) are over 15 words and are likely to be cut off.", "Lead each item with a short label and move the detail after it."] : ["pass", "Every item is 15 words or fewer."]);
          checks.push(nBullet >= items.length * 0.6 ? ["pass", "Items are marked as a list (" + (numbered ? "numbered" : "bulleted") + ")."] : ["info", "Items are plain lines. On the page, use real list markup (ol or ul), or make each item a subheading."]);
          if (/^how\b|steps?\b|process|install|set up|make\b/i.test(q)) checks.push(numbered ? ["pass", "The question asks for a process and the list is numbered."] : ["warn", "The question asks for a process, but the list is not numbered.", "Use an ordered list so the steps keep their order."]);
          var starts = PA.count(items.map(function (x) { return (PA.words(lc(x))[0] || ""); }));
          checks.push(["info", "On the page, put the question, or a heading that restates it, directly above the list."]);
          if (starts.length && starts[0][1] >= Math.max(3, items.length * 0.6)) checks.push(["info", "Most items start with \"" + starts[0][0] + "\". Varied, specific openings are easier to scan."]);
          stats = [["Format", "List"], ["Items", items.length], ["Longest item", Math.max.apply(null, lens.concat(0)) + " words"], ["Average item", round1(lens.reduce(function (x, y) { return x + y; }, 0) / Math.max(1, lens.length)) + " words"]];
        } else {
          var rows = ls.filter(function (l) { return !/^[\s|:\-]+$/.test(l); }).map(function (l) { return l.replace(/^\||\|$/g, "").split(/\t|\|/).map(function (c) { return c.trim(); }); });
          var cols = rows.map(function (r) { return r.length; }), maxC = Math.max.apply(null, cols.concat(0)), even = cols.every(function (c) { return c === cols[0]; });
          var cells = [].concat.apply([], rows.slice(1)), longCells = cells.filter(function (c) { return PA.words(c).length > 6; }).length;
          checks.push(rows.length >= 3 ? ["pass", (rows.length - 1) + " data rows plus a header row."] : ["fail", "Only " + rows.length + " row(s).", "A table needs a header row and at least two rows of data."]);
          checks.push(maxC >= 2 && maxC <= 4 ? ["pass", maxC + " columns. Snippet tables commonly show 2 to 4."] : maxC > 4 ? ["warn", maxC + " columns. Wide tables are usually cropped.", "Put the columns that answer the question first."] : ["fail", "Only one column was found.", "Separate cells with a | character or a tab."]);
          checks.push(even ? ["pass", "Every row has the same number of cells."] : ["warn", "Rows have different numbers of cells.", "Uneven rows usually mean a missing cell or a merged cell, which makes a table harder to extract."]);
          checks.push(longCells ? ["warn", longCells + " cell(s) hold more than 6 words.", "Tables suit short values such as names, numbers and dates."] : ["pass", "Cells are short values."]);
          checks.push(rows.length - 1 > 9 ? ["info", "Long tables are commonly cropped to the first rows with a link to see more."] : ["info", "On the page, use a real table element with th header cells, not a layout made of divs or an image."]);
          stats = [["Format", "Table"], ["Rows", rows.length], ["Columns", maxC], ["Cells", cells.length + (rows[0] ? rows[0].length : 0)]];
        }
        if (!q) checks.push(["info", "Add the question to check that the answer restates it."]);
        else if (kind !== "paragraph" && qWords.length && !cover(a)) checks.push(["warn", "None of the key words from the question appear in the answer block."]);
        var fails = checks.filter(function (c) { return c[0] === "fail"; }).length, warns = checks.filter(function (c) { return c[0] === "warn"; }).length;
        return [
          { stats: stats },
          { verdict: fails ? ["bad", "Not snippet shaped yet", "Fix the items marked with a cross first."] : warns ? ["warn", "Close", "The format is right. The warnings below would tighten it."] : ["ok", "Snippet shaped", "The block matches the usual shape of a " + kind + " snippet."] },
          { title: "Checks for a " + kind + " snippet", checks: checks },
          { note: "The word and item counts are common practice drawn from snippets people have observed, not rules published by Google. A well shaped answer does not earn a snippet on its own: the page normally has to rank on the first page for the query already." },
        ];
      },
      guide: {
        about: [
          "A featured snippet is the boxed answer Google shows above the normal results for some searches. It is lifted from a page that already ranks, and it usually takes one of three shapes: a short paragraph, a list or a table. This checker looks at the answer block you paste and tests whether it has the shape that suits its format.",
          "For a paragraph it checks the length, whether the first sentence answers directly and repeats the subject of the question, and whether the wording is neutral. For a list it checks the number and length of items, and for a table the rows, columns and cell length. The ranges used are common practice from observed snippets. Google publishes no word count, and it decides by itself whether to show a snippet at all.",
        ],
        faq: [
          ["How long should a featured snippet answer be?", "Paragraph snippets are most often around 40 to 60 words. That is an observation, not a rule from Google, so treat it as a target for a tight, complete answer."],
          ["How do I get a featured snippet?", "Rank on the first page for the question first. Then place a direct answer under a heading that states the question, in the format the current snippet uses. There is no markup that requests a snippet."],
          ["Can I stop Google using my text as a snippet?", "Yes. The nosnippet robots directive, the max-snippet directive and the data-nosnippet attribute limit or block snippets. They also affect your normal search listing."],
        ],
      },
    },
    {
      slug: "text-diff-checker", name: "Text Diff Checker", kind: "C",
      lead: "Compare two versions of a text and see the lines and words that were added, removed or changed.",
      fields: [
        { id: "a", label: "Original text", type: "textarea", rows: 8, half: true, value: "How to write a meta description\nA meta description is a short summary of a page.\nKeep it under 160 characters.\nUse the main keyword once.\nEvery page needs its own description.", placeholder: "Paste the old version" },
        { id: "b", label: "Changed text", type: "textarea", rows: 8, half: true, value: "How to write a meta description\nA meta description is a short summary of a page, shown under the title in search results.\nKeep it under 160 characters.\nEvery page needs its own description.\nEnd with a reason to click.", placeholder: "Paste the new version" },
        { id: "ws", label: "Ignore differences in spacing", type: "checkbox", value: true },
        { id: "cs", label: "Ignore upper and lower case", type: "checkbox", value: false },
      ],
      run: function (v) {
        if (!v.a.trim() && !v.b.trim()) return { note: "Paste the two versions of your text to compare them." };
        var MAXC = 200000, MAXL = 2000;
        if (v.a.length > MAXC || v.b.length > MAXC) throw new Error("Each text can be up to 200,000 characters. Compare the document in sections.");
        var A = v.a.replace(/\r\n?/g, "\n").split("\n"), B = v.b.replace(/\r\n?/g, "\n").split("\n");
        if (A.length > MAXL || B.length > MAXL) throw new Error("Each text can be up to 2,000 lines. Compare the document in sections.");
        var key = function (s) { if (v.ws) s = s.replace(/\s+/g, " ").trim(); return v.cs ? s.toLowerCase() : s; };
        var ops = diffSeq(A.map(key), B.map(key)), html = [], st = { add: 0, del: 0, chg: 0, same: 0 }, dels = [], adds = [], sameRun = [];
        var flushSame = function (last) {
          var n = sameRun.length, head = html.length ? 2 : 0, tail = last ? 0 : 2;
          if (n > head + tail + 3) {
            sameRun.slice(0, head).forEach(function (l) { html.push(diffRow(" ", "", esc(l))); });
            html.push('<div style="padding:2px 8px;opacity:.6;font-style:italic">' + (n - head - tail) + " unchanged lines</div>");
            if (tail) sameRun.slice(n - tail).forEach(function (l) { html.push(diffRow(" ", "", esc(l))); });
          } else sameRun.forEach(function (l) { html.push(diffRow(" ", "", esc(l))); });
          sameRun = [];
        };
        var flush = function () {
          if (!dels.length && !adds.length) return;
          flushSame(false);
          var k = Math.min(dels.length, adds.length), tailDel = [], tailAdd = [];
          for (var i = 0; i < k; i++) {
            var wd = wordDiff(dels[i], adds[i], key);
            if (wd.same >= 0.4) { st.chg++; html.push(diffRow("-", D_DEL, wd.del)); html.push(diffRow("+", D_ADD, wd.add)); }
            else { tailDel.push(dels[i]); tailAdd.push(adds[i]); }
          }
          tailDel.concat(dels.slice(k)).forEach(function (l) { st.del++; html.push(diffRow("-", D_DEL, esc(l))); });
          tailAdd.concat(adds.slice(k)).forEach(function (l) { st.add++; html.push(diffRow("+", D_ADD, esc(l))); });
          dels = []; adds = [];
        };
        ops.forEach(function (o) {
          if (o[0] === 0) { flush(); st.same++; sameRun.push(B[o[2]]); }
          else if (o[0] < 0) dels.push(A[o[1]]);
          else adds.push(B[o[2]]);
        });
        flush(); flushSame(true);
        var wa = PA.words(v.a).length, wb = PA.words(v.b).length, total = st.same + st.chg + st.add + st.del, identical = !st.add && !st.del && !st.chg;
        return [
          { stats: [["Lines added", st.add], ["Lines removed", st.del], ["Lines changed", st.chg], ["Lines unchanged", st.same], ["Words", fmt(wa) + " to " + fmt(wb), (wb - wa >= 0 ? "+" : "") + fmt(wb - wa)]] },
          { verdict: identical ? ["ok", "No differences", "The two texts match" + (v.ws || v.cs ? " with the ignore options you ticked." : " exactly.")] : ["warn", "Texts differ", PA.pct(st.same, total) + " of lines are unchanged."] },
          identical ? null : { title: "Differences", html: '<div style="font-family:ui-monospace,SFMono-Regular,Menlo,Consolas,monospace;font-size:13px;line-height:1.55;border:1px solid rgba(128,128,128,.3);border-radius:8px;padding:6px 0;overflow-x:auto">' + html.join("") + "</div>" },
          { note: "Green lines marked + were added, red lines marked - were removed. When a line was edited, the words that changed are highlighted inside it. Runs of unchanged lines are folded. The comparison runs in your browser, with a limit of 2,000 lines and 200,000 characters per side to keep it fast." },
        ];
      },
      guide: {
        about: [
          "Paste an original text on the left and a changed version on the right. The tool finds the longest run of lines the two share, then marks everything else as added or removed. When a removed line and an added line are mostly the same, it treats them as one edited line and highlights the individual words that changed.",
          "It is useful for checking what an editor or client altered, comparing two drafts of a page, or confirming what changed between two copies of a robots.txt file or a block of code. Nothing is uploaded: the comparison runs in your browser. Each side is limited to 2,000 lines and 200,000 characters.",
        ],
        faq: [
          ["What do the ignore options do?", "Ignoring spacing treats lines as equal when they differ only in spaces, tabs or trailing white space. Ignoring case treats capital and small letters as the same."],
          ["Why is a small edit shown as a removed line and an added line?", "The comparison is line based. If fewer than 40% of the words in a line survive the edit, it is shown as a full removal and addition instead of an edited line."],
          ["Can it compare two web pages?", "Not directly. Paste the text of each page, or use the page similarity checker, which fetches two URLs and measures how much text they share."],
        ],
      },
    },
    {
      slug: "page-similarity-checker", name: "Page Similarity Checker", kind: "F", button: "Compare pages",
      lead: "Fetch two URLs and measure how much of their main text is the same, with the longest passages they share.",
      fields: [
        { id: "a", label: "First page", type: "url", half: true, placeholder: "https://example.com/page-a/" },
        { id: "b", label: "Second page", type: "url", half: true, placeholder: "https://example.com/page-b/" },
        { id: "n", label: "Match on runs of", type: "select", half: true, value: "4", options: [["3", "3 words (stricter)"], ["4", "4 words"], ["6", "6 words (looser)"]] },
      ],
      test: { a: TEST_URL, b: "https://passivearray.com/pricing/" },
      run: function (v, ctx) {
        var n = +v.n === 3 || +v.n === 6 ? +v.n : 4;
        return Promise.all([PA.getPage(ctx, v.a), PA.getPage(ctx, v.b)]).then(function (pgs) {
          var wa = PA.words(lc(P.mainText(pgs[0].doc))), wb = PA.words(lc(P.mainText(pgs[1].doc)));
          if (wa.length < n || wb.length < n) throw new Error("One of the pages has almost no text in its HTML, so there is nothing to compare. It may load its content with JavaScript.");
          var sa = shingles(wa, n), sb = shingles(wb, n), inter = 0;
          Object.keys(sa.set).forEach(function (k) { if (sb.set[k]) inter++; });
          var union = sa.size + sb.size - inter, jac = union ? inter / union * 100 : 0, pas = sharedPassages(wa, wb, Math.max(n, 5)).slice(0, 12);
          var ta = P.title(pgs[0].doc), tb = P.title(pgs[1].doc);
          return [
            { stats: [["Similarity", round1(jac) + "%", "shared " + n + " word runs, Jaccard"], ["Of first page found in second", PA.pct(inter, sa.size)], ["Of second page found in first", PA.pct(inter, sb.size)], ["Words", fmt(wa.length) + " and " + fmt(wb.length)]] },
            { verdict: jac >= 80 ? ["bad", "Near duplicates", "The two pages share almost all of their main text. Search engines are likely to treat them as the same content and show only one."] : jac >= 40 ? ["warn", "Heavy overlap", "A large part of the main text is shared. Check that each page has a distinct purpose, or point one at the other with a canonical tag."] : jac >= 15 ? ["warn", "Some overlap", "The pages share noticeable blocks of text, often boilerplate such as intros, calls to action or shared sections."] : ["ok", "Distinct", "The pages share little of their main text."] },
            { title: "Pages compared", table: { head: ["Page", "Title", "Status", "Words in main content"], rows: [[{ href: pgs[0].url, text: short(pgs[0].url, 60) }, ta || "(no title)", pgs[0].status, fmt(wa.length)], [{ href: pgs[1].url, text: short(pgs[1].url, 60) }, tb || "(no title)", pgs[1].status, fmt(wb.length)]] } },
            { title: "Longest shared passages", table: { head: ["Words", "Passage"], rows: pas.map(function (p) { return [p.n, short(p.text, 400)]; }) }, empty: "No run of 5 or more words appears on both pages." },
            { note: "Main text is the content of the main or article element when there is one, without navigation, header, footer and forms. Text is lower-cased and punctuation is dropped before comparing. Content added by JavaScript is not seen." },
          ];
        });
      },
      guide: {
        about: [
          "This tool fetches two pages, extracts the main text of each and measures how much they have in common. It breaks both texts into overlapping runs of a few words, called shingles, and reports the Jaccard similarity: the number of runs found on both pages divided by the number found on either. It also shows what share of each page appears on the other, and lists the longest passages they share word for word.",
          "Use it to check two of your own pages that target similar searches, to compare location or product pages built from one template, or to see how closely another site has copied a page. The percentage is a text measure. It does not tell you how a search engine will treat the pages, although pages that are close to identical are commonly folded into one result.",
        ],
        faq: [
          ["What similarity percentage counts as duplicate content?", "There is no published threshold. As a working guide, above about 80% the pages are near duplicates, and between 40% and 80% they overlap enough to be worth a look."],
          ["Is duplicate content penalised?", "Google has said there is no penalty for ordinary duplication. It picks one version to show and filters the others, so the cost is that the wrong page may be chosen, or neither ranks well."],
          ["Why is the score low for two pages that look alike?", "The comparison covers main content only, so shared menus and footers are ignored. If the pages load their text with JavaScript, the tool sees little of it."],
        ],
      },
    },
    {
      slug: "thin-content-checker", name: "Thin Content Checker", kind: "F", button: "Check pages",
      lead: "Count the words of main content on up to 30 URLs at once and flag the pages that fall under a threshold you set.",
      fields: [
        { id: "urls", label: "Page URLs", hint: "one per line, up to 30", type: "textarea", rows: 6, placeholder: "https://example.com/\nhttps://example.com/blog/post/" },
        { id: "min", label: "Flag pages under", hint: "words", type: "number", half: true, value: 300, min: 1, max: 10000 },
      ],
      test: { urls: TEST_URL + "\nhttps://passivearray.com/pricing/\nhttps://passivearray.com/about/" },
      run: function (v, ctx) {
        var urls = PA.urlList(v.urls, 30), min = PA.clamp(Math.round(PA.num(v.min, 300)), 1, 10000), done = 0;
        return PA.pool(urls, 4, function (u) {
          return PA.getPage(ctx, u).then(function (pg) {
            ctx.progress("Checked " + (++done) + " of " + urls.length);
            var main = PA.words(P.mainText(pg.doc)).length;
            return { url: pg.url, status: pg.status, title: P.title(pg.doc), main: main, full: PA.words(P.text(pg.doc)).length, noindex: P.robots(pg.doc, pg.headers).noindex };
          });
        }).then(function (rows) {
          var ok = rows.filter(function (r) { return !r.error; }), thin = ok.filter(function (r) { return r.main < min; });
          var counts = ok.map(function (r) { return r.main; }).sort(function (a, b) { return a - b; }), median = counts.length ? (counts.length % 2 ? counts[(counts.length - 1) / 2] : Math.round((counts[counts.length / 2 - 1] + counts[counts.length / 2]) / 2)) : 0;
          var order = rows.map(function (r, i) { return { r: r, i: i }; }).sort(function (a, b) { return (a.r.error ? -1 : a.r.main) - (b.r.error ? -1 : b.r.main); });
          return [
            { stats: [["Pages checked", ok.length], ["Under " + fmt(min) + " words", thin.length], ["Median words", fmt(median)], ["Shortest", counts.length ? fmt(counts[0]) : 0], ["Longest", counts.length ? fmt(counts[counts.length - 1]) : 0]] },
            { verdict: !ok.length ? ["bad", "Nothing loaded", "None of the pages could be fetched."] : thin.length ? ["warn", thin.length + " short page" + (thin.length > 1 ? "s" : ""), "These pages have under " + fmt(min) + " words of main content. Short is not always a problem: judge each page by whether it does its job."] : ["ok", "None flagged", "Every page has at least " + fmt(min) + " words of main content."] },
            { title: "Word counts by page", csv: "thin-content.csv", table: { head: ["URL", "Result", "Main content words", "Whole page words", "Status", "Title"], rows: order.map(function (o) {
              var r = o.r;
              if (r.error) return [{ href: urls[o.i], text: short(urls[o.i], 70) }, { badge: "bad", text: "Error" }, "", "", "", r.error];
              return [{ href: r.url, text: short(r.url, 70) }, r.main < min ? { badge: "warn", text: "Thin" } : { badge: "ok", text: "OK" }, r.main, r.full, r.status + (r.noindex ? ", noindex" : ""), r.title || "(no title)"];
            }) } },
            { note: "Main content is the text inside the main or article element when one exists, without navigation, header, footer and forms. Pages that build their content with JavaScript show a low count here because only the HTML the server sends is read." },
          ];
        });
      },
      guide: {
        about: [
          "Thin content is a page with too little substance to be useful to the person who lands on it. Word count is a rough first filter for finding such pages. This tool fetches up to 30 URLs, counts the words in the main content of each, leaving out menus and footers, and flags every page under the threshold you choose. Results are sorted shortest first and can be downloaded as a CSV.",
          "The default threshold of 300 words is a convention, not a rule. A contact page or a product page can be short and perfectly good, while a 1,500 word article can still be thin if it says nothing. Use the flags as a list of pages to look at: improve them, merge them into a stronger page, or leave them alone if they already do their job.",
        ],
        faq: [
          ["How many words is thin content?", "There is no fixed number. Google describes thin content in terms of value to the reader, not length. Many audits use 300 words as a starting filter because very short pages are the quickest to review."],
          ["What should I do with a thin page?", "Decide whether it has a purpose. If it does, add what a visitor would need to act. If several short pages cover one topic, merge them and redirect. If a page has no purpose, remove it or set it to noindex."],
          ["Why is the count lower than the text I can see?", "The tool reads the HTML the server sends. Text that JavaScript adds after the page loads is not included, which is common on single page apps."],
        ],
      },
    },
  ]);

  /* ---------------------------------------------------------------- batch 3 helpers: dates, contents list, HTML walker */
  function parseDate(raw) {
    raw = String(raw || "").trim().replace(/^(\d{4})(\d{2})(\d{2})$/, "$1-$2-$3");
    if (!raw || /^\d{1,3}$/.test(raw)) return null;
    var d = new Date(raw);
    return isNaN(d.getTime()) || d.getUTCFullYear() < 1990 || d.getUTCFullYear() > 2100 ? null : d;
  }
  function showDate(d, raw) { var iso = d.toISOString(); return /\d:\d/.test(String(raw)) ? iso.slice(0, 16).replace("T", " ") + " UTC" : iso.slice(0, 10); }
  function ago(d) {
    var days = Math.floor((Date.now() - d.getTime()) / 864e5);
    if (days < 0) return "in the future";
    if (days === 0) return "today";
    if (days < 60) return days + (days === 1 ? " day ago" : " days ago");
    if (days < 730) return Math.round(days / 30.44) + " months ago";
    return round1(days / 365.25) + " years ago";
  }
  function uniqueId(text, used) { var base = PA.slugify(text) || "section", id = base, n = 2; while (used[id]) id = base + "-" + n++; used[id] = 1; return id; }
  /* GitHub's heading anchors: lower case, spaces become hyphens, other punctuation is dropped, repeats get -1, -2. */
  function githubId(text, used) { var base = String(text).toLowerCase().replace(/[^\p{L}\p{M}\p{N} _-]/gu, "").replace(/ /g, "-"), id = base, n = 1; while (used[id]) id = base + "-" + n++; used[id] = 1; return id; }
  function pad(n) { return new Array(n + 1).join("  "); }

  var SKIP_TAGS = setOf("script style noscript template head svg iframe canvas object select button input textarea");
  var BLOCK_TAGS = setOf("p div section article header footer main aside nav figure figcaption form address details summary dl dd dt fieldset center body html");
  var IND = "\uE000", NL = "\uE001";
  function tidy(s) { return s.replace(/[ \t]+\n/g, "\n").replace(/\n[ \t]+/g, "\n").replace(/\n{3,}/g, "\n\n").replace(/[ \t]{2,}/g, " ").trim(); }
  function unmark(s) { return s.replace(/\uE000/g, " ").replace(/\uE001/g, "\n"); }
  /* Converts a DOM node to plain text (o.md false) or Markdown (o.md true). Options: links, images. */
  function htmlWalk(n, o) {
    if (n.nodeType === 3) { var t = String(n.nodeValue || "").replace(/\s+/g, " "); return o.md ? t.replace(/([\\*_`])/g, "\\$1") : t; }
    if (n.nodeType !== 1) return "";
    var tag = n.tagName.toLowerCase(), kids = function () { var s = ""; for (var c = n.firstChild; c; c = c.nextSibling) s += htmlWalk(c, o); return s; };
    if (SKIP_TAGS[tag]) return "";
    var inline = function () { return tidy(kids()).replace(/\n+/g, " "); }, inner;
    if (tag === "br") return o.md ? "\\\n" : "\n";
    if (tag === "hr") return "\n\n" + (o.md ? "---" : "----------") + "\n\n";
    if (/^h[1-6]$/.test(tag)) { inner = inline(); return inner ? "\n\n" + (o.md ? new Array(+tag.charAt(1) + 1).join("#") + " " : "") + inner + "\n\n" : ""; }
    if (tag === "strong" || tag === "b") { inner = kids(); return o.md && inner.trim() ? inner.replace(/^(\s*)([\s\S]*?)(\s*)$/, "$1**$2**$3") : inner; }
    if (tag === "em" || tag === "i") { inner = kids(); return o.md && inner.trim() ? inner.replace(/^(\s*)([\s\S]*?)(\s*)$/, "$1*$2*$3") : inner; }
    if (tag === "del" || tag === "s") { inner = kids(); return o.md && inner.trim() ? "~~" + inner.trim() + "~~" : inner; }
    if (tag === "code" || tag === "kbd") { inner = String(n.textContent || ""); return o.md && inner.trim() ? "`" + inner.replace(/\s+/g, " ").trim() + "`" : inner.replace(/\s+/g, " "); }
    if (tag === "a") {
      inner = inline(); var href = (n.getAttribute("href") || "").trim();
      if (!href || /^(#|javascript:)/i.test(href) || !inner) return inner;
      if (o.md) return "[" + inner + "](" + href.replace(/ /g, "%20") + ")";
      return o.links && inner !== href ? inner + " (" + href + ")" : inner;
    }
    if (tag === "img") {
      var alt = (n.getAttribute("alt") || "").trim(), src = (n.getAttribute("src") || "").trim();
      if (o.md) return src ? "![" + alt + "](" + src.replace(/ /g, "%20") + ")" : "";
      return o.images && alt ? "[Image: " + alt + "]" : "";
    }
    if (tag === "ul" || tag === "ol") {
      var start = parseInt(n.getAttribute("start"), 10) || 1, lines = [], k = 0;
      for (var c = n.firstChild; c; c = c.nextSibling) {
        if (c.nodeType !== 1 || c.tagName.toLowerCase() !== "li") continue;
        var mark = tag === "ol" ? (start + k++) + ". " : "- ", body = tidy(htmlWalk(c, o)).replace(/\n{2,}/g, "\n");
        if (!body) continue;
        lines.push(mark + body.split("\n").join("\n" + new Array(mark.length + 1).join(IND)));
      }
      return lines.length ? "\n\n" + lines.join("\n") + "\n\n" : "";
    }
    if (tag === "blockquote") { inner = tidy(kids()); return inner ? "\n\n" + inner.split("\n").map(function (l) { return ">" + IND + l; }).join("\n") + "\n\n" : ""; }
    if (tag === "pre") {
      inner = String(n.textContent || "").replace(/\r/g, "").replace(/^\n+|\s+$/g, "");
      if (!inner) return "";
      inner = inner.replace(/ /g, IND).replace(/\t/g, IND + IND).replace(/\n/g, NL);
      var lang = ((n.querySelector("code") || n).getAttribute("class") || "").match(/(?:language|lang)-([\w+#-]+)/);
      return "\n\n" + (o.md ? "```" + (lang ? lang[1] : "") + NL + inner + NL + "```" : inner) + "\n\n";
    }
    if (tag === "table") {
      var rows = Array.prototype.slice.call(n.querySelectorAll("tr")).map(function (tr) {
        var cells = [];
        for (var c = tr.firstChild; c; c = c.nextSibling) if (c.nodeType === 1 && /^t[dh]$/i.test(c.tagName)) cells.push(tidy(htmlWalk(c, o)).replace(/\n+/g, " ").replace(/\|/g, o.md ? "\\|" : "/"));
        return cells;
      }).filter(function (r) { return r.length; });
      if (!rows.length) return "";
      if (!o.md) return "\n\n" + rows.map(function (r) { return r.join(" | "); }).join("\n") + "\n\n";
      var w = Math.max.apply(null, rows.map(function (r) { return r.length; })), line = function (r) { var x = r.slice(); while (x.length < w) x.push(""); return "| " + x.join(" | ") + " |"; };
      return "\n\n" + [line(rows[0]), "| " + new Array(w + 1).join("--- |").replace(/\|(?=-)/g, "| ").trim()].concat(rows.slice(1).map(line)).join("\n") + "\n\n";
    }
    if (tag === "li" || tag === "td" || tag === "th") return kids();
    inner = kids();
    return BLOCK_TAGS[tag] ? "\n\n" + inner + "\n\n" : inner;
  }
  function htmlTo(doc, o) { var root = doc.body || doc.documentElement; return root ? unmark(tidy(htmlWalk(root, o))) : ""; }
  var HTML_SAMPLE = '<h1>How to brew pour-over coffee</h1>\n<p>Pour-over is a <strong>simple</strong> way to make a clean cup. You need a <a href="https://example.com/drippers/">dripper</a>, a paper filter and a kettle.</p>\n<h2>What you need</h2>\n<ul>\n  <li>20 g of medium-ground coffee</li>\n  <li>320 ml of water just off the boil</li>\n  <li>A dripper and a paper filter</li>\n</ul>\n<h2>Steps</h2>\n<ol>\n  <li>Rinse the filter with hot water.</li>\n  <li>Add the coffee and pour 40 ml of water. <em>Wait 30 seconds.</em></li>\n  <li>Pour the rest slowly in circles.</li>\n</ol>\n<blockquote>A slower pour gives a stronger cup.</blockquote>\n<table>\n  <tr><th>Cups</th><th>Coffee</th><th>Water</th></tr>\n  <tr><td>1</td><td>20 g</td><td>320 ml</td></tr>\n  <tr><td>2</td><td>40 g</td><td>640 ml</td></tr>\n</table>\n<hr>\n<p><img src="https://example.com/pour-over.jpg" alt="Water poured over coffee in a dripper"></p>';

  PA.add("content", [
    {
      slug: "publish-date-finder", name: "Publish Date Finder", kind: "F", button: "Find dates",
      lead: "Find when a web page was published and last modified, from its structured data, meta tags, time elements and HTTP headers.",
      fields: [{ id: "url", label: "Page URL", type: "url", placeholder: "https://example.com/blog/post/" }],
      test: [{ url: "https://passivearray.com/blog/" }, { url: TEST_URL }],
      run: function (v, ctx) {
        return PA.getPage(ctx, v.url).then(function (pg) {
          var d = pg.doc, rows = [], seen = {};
          var add = function (kind, where, field, raw, weight) {
            raw = String(raw == null ? "" : raw).trim();
            var key = where + "|" + field + "|" + raw;
            if (!raw || seen[key]) return;
            seen[key] = 1; rows.push({ kind: kind, where: where, field: field, raw: raw, date: parseDate(raw), weight: weight });
          };
          var LD = { datePublished: "Published", dateCreated: "Published", uploadDate: "Published", dateModified: "Modified" };
          (function walk(o, type, depth) {
            if (!o || typeof o !== "object" || depth > 6) return;
            if (Array.isArray(o)) return o.forEach(function (x) { walk(x, type, depth + 1); });
            var t = P.types(o)[0] || type;
            Object.keys(o).forEach(function (k) {
              if (LD[k] && (typeof o[k] === "string" || typeof o[k] === "number")) add(LD[k], "JSON-LD" + (t ? " (" + t + ")" : ""), k, o[k], k === "datePublished" || k === "dateModified" ? 10 : 6);
              else if (k !== "@graph" && typeof o[k] === "object") walk(o[k], t, depth + 1);
            });
          })(P.jsonld(d).items, "", 0);
          [["article:published_time", "Published", 9], ["article:modified_time", "Modified", 9], ["og:updated_time", "Modified", 8], ["og:article:published_time", "Published", 8], ["og:article:modified_time", "Modified", 8], ["date", "Published", 6], ["dc.date", "Published", 6], ["dc.date.issued", "Published", 6], ["dcterms.created", "Published", 6], ["dc.date.modified", "Modified", 6], ["dcterms.modified", "Modified", 6], ["pubdate", "Published", 6], ["publishdate", "Published", 6], ["publish-date", "Published", 6], ["parsely-pub-date", "Published", 6], ["sailthru.date", "Published", 6], ["lastmod", "Modified", 5], ["revised", "Modified", 5], ["last-modified", "Modified", 5]].forEach(function (m) {
            var c = P.meta(d, m[0]); if (c) add(m[1], "Meta tag", m[0], c, m[2]);
          });
          P.all(d, "[itemprop]").forEach(function (el) {
            var ip = el.getAttribute("itemprop"); if (!LD[ip]) return;
            add(LD[ip], "Microdata", ip, el.getAttribute("content") || el.getAttribute("datetime") || P.txt(el), 7);
          });
          P.all(d, "time[datetime]").slice(0, 15).forEach(function (el) {
            if (LD[el.getAttribute("itemprop") || ""]) return;
            var cls = lc((el.getAttribute("class") || "") + " " + (el.parentNode && el.parentNode.getAttribute ? el.parentNode.getAttribute("class") || "" : ""));
            add(/updat|modif/.test(cls) ? "Modified" : el.hasAttribute("pubdate") || /publish|posted|entry-date/.test(cls) ? "Published" : "Unlabelled", "Time element", P.txt(el) ? "\"" + short(P.txt(el), 40) + "\"" : "datetime", el.getAttribute("datetime"), 4);
          });
          if (pg.headers["last-modified"]) add("Modified", "HTTP header", "Last-Modified", pg.headers["last-modified"], 2);
          var inUrl = pg.url.match(/\/((?:19|20)\d{2})\/(\d{1,2})(?:\/(\d{1,2}))?(?=\/)/);
          if (inUrl && +inUrl[2] >= 1 && +inUrl[2] <= 12) add("Published", "URL path", "date in address", inUrl[1] + "-" + ("0" + inUrl[2]).slice(-2) + (inUrl[3] ? "-" + ("0" + inUrl[3]).slice(-2) : "-01"), 3);
          var best = function (kind) { return rows.filter(function (r) { return r.kind === kind && r.date; }).sort(function (a, b) { return b.weight - a.weight; })[0] || null; };
          var pub = best("Published"), mod = best("Modified"), checks = [], day = function (r) { return r.date.toISOString().slice(0, 10); };
          var strong = function (kind) { return PA.uniq(rows.filter(function (r) { return r.kind === kind && r.date && r.weight >= 5; }).map(day)); };
          if (!rows.length) checks.push(["warn", "No date was found in the HTML or the headers.", "If this is an article, add datePublished and dateModified in Article structured data, and show the date on the page."]);
          if (pub) checks.push(["pass", "Published date: " + showDate(pub.date, pub.raw) + " (" + ago(pub.date) + "), from " + pub.where + " " + pub.field + "."]);
          else if (rows.length) checks.push(["info", "No source states a published date."]);
          if (mod) checks.push([mod.weight >= 5 ? "pass" : "info", "Modified date: " + showDate(mod.date, mod.raw) + " (" + ago(mod.date) + "), from " + mod.where + " " + mod.field + "." + (mod.weight < 5 ? " This is the only modified date and it is a weak source." : "")]);
          if (strong("Published").length > 1) checks.push(["warn", "Sources disagree on the published date: " + strong("Published").join(", ") + ".", "Make the structured data, meta tags and visible date say the same thing."]);
          if (strong("Modified").length > 1) checks.push(["warn", "Sources disagree on the modified date: " + strong("Modified").join(", ") + "."]);
          if (pub && mod && mod.weight >= 5 && mod.date.getTime() < pub.date.getTime() - 864e5) checks.push(["warn", "The modified date is earlier than the published date."]);
          if (rows.some(function (r) { return r.date && r.date.getTime() > Date.now() + 864e5; })) checks.push(["warn", "At least one date is in the future."]);
          if (rows.some(function (r) { return !r.date; })) checks.push(["info", "Some values could not be read as dates. ISO 8601, for example 2025-03-14T09:00:00+00:00, is the safest format."]);
          if (pg.headers["last-modified"]) checks.push(["info", "The Last-Modified header describes the file or response the server sent. On many sites it changes with every deploy or request, so it is weak evidence of when the content changed."]);
          return [
            { stats: [["Published", pub ? showDate(pub.date, "") : "Not found", pub ? ago(pub.date) : ""], ["Last modified", mod ? showDate(mod.date, "") : "Not found", mod ? ago(mod.date) : ""], ["Date sources found", rows.length]] },
            { title: "Every date found", csv: "page-dates.csv", table: { head: ["Type", "Source", "Field", "Value on the page", "Read as"], rows: rows.sort(function (a, b) { return b.weight - a.weight; }).map(function (r) { return [{ badge: r.kind === "Unlabelled" ? "warn" : "ok", text: r.kind }, r.where, r.field, r.raw, r.date ? showDate(r.date, r.raw) : "Not a readable date"]; }) }, empty: "No dates found in JSON-LD, meta tags, time elements, the URL or the Last-Modified header." },
            { title: "Reading the result", checks: checks },
            { note: "Dates are whatever the page declares, and a site can set them to anything. Dates shown only as visible text without markup, or added by JavaScript, are not found." },
          ];
        });
      },
      guide: {
        about: [
          "Pages state their dates in several places, and they do not always agree. This tool fetches a page and lists every date it can find: datePublished and dateModified in JSON-LD structured data, article and Open Graph meta tags, Dublin Core and other date meta tags, microdata, time elements, a date in the URL path, and the Last-Modified HTTP header.",
          "It then picks the most reliable published and modified dates, preferring structured data and article meta tags over weaker sources, and warns when sources disagree. Remember that these are declared dates. A publisher can change them without touching the content, and the Last-Modified header often reflects a deploy and not an edit.",
        ],
        faq: [
          ["How does Google decide the date of a page?", "Google says it uses several signals, including a date shown prominently on the page and datePublished and dateModified in structured data. It recommends keeping them consistent and including a time zone."],
          ["Why is no date found on a page that shows one?", "The date may be plain text with no markup, or added by JavaScript after load. This tool reads the HTML the server sends and looks for marked up dates."],
          ["Does changing the date improve rankings?", "Changing a date without changing the content is not a real update, and Google advises against it. Update the modified date when the content has meaningfully changed."],
        ],
      },
    },
    {
      slug: "table-of-contents-generator", name: "Table of Contents Generator", kind: "C",
      lead: "Turn the headings in your HTML or Markdown into a linked table of contents, with matching ids for each heading.",
      fields: [
        { id: "src", label: "Your article", hint: "HTML or Markdown", type: "textarea", rows: 10, value: "# How to start a vegetable garden\n\n## Choose a site\n### Sunlight\n### Soil and drainage\n\n## Plan your beds\n### Raised beds\n### Rows\n\n## What to plant first\n\n## Watering and care\n### How often to water\n### Mulch\n\n## Common questions", placeholder: "Paste the HTML or Markdown of your article" },
        { id: "levels", label: "Include", type: "select", half: true, value: "2-3", options: [["2-2", "H2 only"], ["2-3", "H2 and H3"], ["2-4", "H2 to H4"], ["1-6", "All headings"]] },
        { id: "out", label: "Output", type: "select", half: true, value: "html", options: [["html", "HTML list"], ["md", "Markdown list"]] },
        { id: "ordered", label: "Numbered list", type: "checkbox", value: false },
      ],
      run: function (v, ctx) {
        var src = v.src;
        if (!src.trim()) return { note: "Paste an article in HTML or Markdown to build its table of contents." };
        var isHtml = /<h[1-6][\s>]/i.test(src), hs = [], fence = false;
        if (isHtml) P.all(ctx.parse(src), "h1,h2,h3,h4,h5,h6").forEach(function (h) { var t = P.txt(h); if (t) hs.push({ level: +h.tagName.charAt(1), text: t, id: h.getAttribute("id") || "" }); });
        else src.split(/\r?\n/).forEach(function (l, i, a) {
          if (/^\s*(```|~~~)/.test(l)) { fence = !fence; return; }
          if (fence) return;
          var m = l.match(/^ {0,3}(#{1,6})\s+(.+?)\s*#*\s*$/);
          if (m) return hs.push({ level: m[1].length, text: m[2].replace(/[*_`]|\[([^\]]*)\]\([^)]*\)/g, "$1").trim(), id: "" });
          if (i && /^\s*(=+|-{2,})\s*$/.test(l) && a[i - 1].trim() && !/^\s*([#>*+-]|\d+\.)\s/.test(a[i - 1]) && (i < 2 || !a[i - 2].trim())) hs.push({ level: /=/.test(l) ? 1 : 2, text: a[i - 1].trim(), id: "" });
        });
        if (!hs.length) return { note: "No headings found. Use h1 to h6 tags in HTML, or lines starting with # in Markdown." };
        var lv = v.levels.split("-"), lo = +lv[0] || 2, hi = +lv[1] || 3, used = {}, stack = [];
        hs.forEach(function (h) { if (h.id) used[h.id] = 1; });
        var gh = !isHtml && v.out === "md";
        hs.forEach(function (h) { if (!h.id) h.id = gh ? githubId(h.text, used) : uniqueId(h.text, used); });
        var items = hs.filter(function (h) { return h.level >= lo && h.level <= hi; });
        if (!items.length) return { note: "There are " + hs.length + " headings, but none at the levels you chose. Pick a wider range." };
        items.forEach(function (h) { while (stack.length && stack[stack.length - 1] >= h.level) stack.pop(); h.depth = stack.length; stack.push(h.level); });
        var toc, tagName = v.ordered ? "ol" : "ul";
        if (v.out === "md") toc = items.map(function (h) { return new Array(h.depth + 1).join(v.ordered ? "   " : "  ") + (v.ordered ? "1. " : "- ") + "[" + h.text.replace(/([\[\]])/g, "\\$1") + "](#" + h.id + ")"; }).join("\n");
        else {
          var L = ['<nav class="toc" aria-label="Table of contents">', "  <" + tagName + ">"];
          items.forEach(function (h, i) {
            var d = h.depth, nd = i + 1 < items.length ? items[i + 1].depth : 0, line = pad(2 * d + 2) + '<li><a href="#' + esc(h.id) + '">' + esc(h.text) + "</a>";
            if (nd > d) { L.push(line); L.push(pad(2 * d + 3) + "<" + tagName + ">"); }
            else { L.push(line + "</li>"); for (var k = d; k > nd; k--) { L.push(pad(2 * k + 1) + "</" + tagName + ">"); L.push(pad(2 * k) + "</li>"); } }
          });
          L.push("  </" + tagName + ">", "</nav>");
          toc = L.join("\n");
        }
        var idBlock = isHtml || v.out === "html" ? items.map(function (h) { return "<h" + h.level + ' id="' + esc(h.id) + '">' + esc(h.text) + "</h" + h.level + ">"; }).join("\n") : items.map(function (h) { return new Array(h.level + 1).join("#") + " " + h.text + " {#" + h.id + "}"; }).join("\n");
        var skipped = 0, prev = 0;
        items.forEach(function (h) { if (prev && h.level > prev + 1) skipped++; prev = h.level; });
        return [
          { stats: [["Headings found", hs.length], ["In the contents list", items.length], ["Source read as", isHtml ? "HTML" : "Markdown"], ["Deepest level", "H" + Math.max.apply(null, items.map(function (h) { return h.level; }))]] },
          { title: "Table of contents", code: toc, download: v.out === "md" ? "contents.md" : "contents.html" },
          { title: "Headings with matching ids", code: idBlock },
          skipped ? { verdict: ["warn", "Skipped levels", skipped + " heading(s) jump more than one level, for example an H2 followed by an H4. The list still works, but the outline is uneven."] } : null,
          { note: "Each link points to an id made from the heading text. The links only work if the headings on your page carry the same ids, so copy the second block too, or check that your editor creates ids in the same way. " + (isHtml ? "Ids already present in your HTML are kept." : v.out === "md" ? "The links follow GitHub's rules for heading anchors: lower case, spaces become hyphens, other punctuation is dropped, and a repeated heading gets -1, -2 and so on. Other Markdown renderers make ids their own way; the {#id} form sets them explicitly where it is supported." : "") },
        ];
      },
      checkedOn: "2026-12-20",
      guideUpdated: "December 2026 against GitHub's documentation on section links, the WHATWG HTML standard and Google Search Central's snippet documentation",
      guideSources: [
        { name: "GitHub Docs: Basic writing and formatting syntax, section links", url: "https://docs.github.com/en/get-started/writing-on-github/getting-started-with-writing-and-formatting-on-github/basic-writing-and-formatting-syntax" },
        { name: "WHATWG HTML Living Standard: the id attribute", url: "https://html.spec.whatwg.org/multipage/dom.html#the-id-attribute" },
        { name: "Google Search Central: Read more deep links in snippets", url: "https://developers.google.com/search/docs/appearance/snippet" },
      ],
      guide: {
        about: [
          "A table of contents generator reads the headings of an article and builds a nested list of links to its sections. Paste HTML or Markdown, choose which heading levels to include, and get the list back as HTML or as Markdown, with plain bullets or numbers.",
          "Each link needs a target on the page, so the tool also gives every heading an id and prints the headings again with those ids attached. Ids already in your HTML are kept. For an HTML list, new ids are lower case slugs with accents removed, and a repeated heading gets -2, -3 and so on. For a Markdown list made from Markdown, the links follow the rules GitHub uses for heading anchors, so they work when the file is viewed on GitHub.",
        ],
        how: [
          "Paste the article into Your article. HTML is read from its h1 to h6 tags, and Markdown from lines that start with hash marks or are underlined with = or - signs. Headings inside fenced code blocks are ignored.",
          "Choose which levels to Include. H2 and H3 is the default and suits most articles; the H1 is usually the page title and does not belong in its own contents list.",
          "Pick HTML list or Markdown list as the Output, and tick Numbered list for an ordered list.",
          "Copy the contents list into the page, then replace your headings with the second block, Headings with matching ids, so every link has a target.",
          "If the tool warns about skipped levels, fix the heading order in the article rather than editing the list.",
        ],
        sections: [
          {
            h: "How does the generator make heading ids?",
            p: [
              "An id is the name a link uses to jump to an element, written after a hash at the end of the address. The [HTML standard](https://html.spec.whatwg.org/multipage/dom.html#the-id-attribute) says the value must be unique amongst all the IDs in the element's tree, so two headings with the same text cannot share one. The generator solves this in two ways, because the two most common destinations disagree.",
              "For an HTML list it slugifies the heading text: lower case, accents removed, an ampersand turned into the word and, and any other run of punctuation or spaces turned into one hyphen. A second heading with the same text gets -2. For a Markdown list it follows [GitHub's section link rules](https://docs.github.com/en/get-started/writing-on-github/getting-started-with-writing-and-formatting-on-github/basic-writing-and-formatting-syntax): letters are converted to lower case, spaces are replaced by hyphens, other punctuation is removed, and a repeated heading gets a hyphen and a number counting from 1. Accented letters and letters from other alphabets are kept.",
              "This example has four headings, two of them identical:",
            ],
            table: {
              head: ["Heading", "Id in an HTML list", "Link in a Markdown list"],
              rows: [
                ["Setup", "setup", "setup"],
                ["FAQ: Pricing & plans", "faq-pricing-and-plans", "faq-pricing--plans"],
                ["Setup, a second time", "setup-2", "setup-1"],
                ["Café menu", "cafe-menu", "café-menu"],
              ],
            },
            after: ["The double hyphen in faq-pricing--plans is what GitHub produces: the ampersand is removed, and the spaces on either side of it each become a hyphen."],
          },
          {
            h: "Which headings belong in a table of contents?",
            p: [
              "Include the levels a reader would scan for. For a typical article that means the H2 sections and their H3 subsections. Going down to H4 makes the list nearly as long as the article itself, while H2 only suits long guides that have many short subsections.",
              "The list mirrors the outline, so the outline has to be sound. Headings should step down one level at a time; an H2 followed directly by an H4 is a skipped level, and the tool warns about each one. The list still works, but a jump usually means a heading was chosen for its size rather than its place in the structure, which also makes the page harder to browse for people who move through it heading by heading with a screen reader.",
              "On the built in sample, a Markdown article on starting a vegetable garden, the tool finds 12 headings and lists 11. The H1 title is left out at the default H2 and H3 setting, leaving five sections with their subsections.",
            ],
          },
          {
            h: "Does a table of contents help a page in search?",
            p: [
              "Its main job is to help readers move around a long page, but it also gives each section a clear address. Google sometimes adds links inside a snippet that jump to a section of the page, and its [snippet documentation](https://developers.google.com/search/docs/appearance/snippet) lists ways to make these Read more deep links more likely, starting with making sure content is immediately visible to a human and not hidden behind an expandable section or tabbed interface. The documentation is about visible content, not about having a contents list, and the links are never guaranteed.",
              "Keep the list itself visible and short, place it after the introduction so the first screen still answers the reader's question, and make every entry match its heading word for word. A contents list whose links do not jump anywhere is worse than none, so click a few of them after publishing.",
            ],
          },
        ],
        faq: [
          ["Does a table of contents help SEO?", "Indirectly. It helps readers reach the section they want, and headings with ids give Google clear targets for links into parts of a page. Google decides when to show those links, so treat them as a bonus rather than a goal."],
          ["Which headings should a table of contents include?", "H2 and H3 are enough for most articles. Leave out the H1, which is the page title, and add H4 only for long reference pages."],
          ["Why do my contents links not jump anywhere?", "The id in each link must match an id on a heading. Paste the second block, Headings with matching ids, into your page, or check what ids your CMS creates and make the links match those."],
          ["Will the Markdown links work on GitHub?", "Yes, when the source is Markdown: the tool makes anchors the way GitHub documents them, including -1 and -2 on repeated headings and accented letters kept as they are. Other Markdown renderers make ids their own way, so test a link or two there."],
          ["Is my article uploaded?", "No. The headings are read in your browser, and nothing you paste leaves the page."],
        ],
      },
    },
    {
      slug: "text-summarizer", name: "Text Summarizer", kind: "C",
      lead: "Shorten a text to its key sentences. An extractive summarizer that picks existing sentences and runs in your browser.",
      fields: [
        { id: "text", label: "Text to summarise", type: "textarea", rows: 10, value: "Search engines discover pages by following links. A crawler starts from pages it already knows and requests every link it finds on them. Each new page is then added to a queue. Pages that many other pages link to are usually found sooner than pages with few links.\n\nAfter a page is crawled, the search engine tries to understand it. It reads the text, the headings and the title, and it notes which other pages the page links to. This step is called indexing. A page that is not in the index cannot appear in search results at all.\n\nWhen someone searches, the engine looks through its index for pages that match. It then ranks those pages using many signals, such as how well the content answers the search and how trusted the site is. The weather on the day of the search has no effect. Good internal links help at every stage, because they help crawlers find pages, help the engine understand how pages relate, and pass value between them.", placeholder: "Paste an article or a long passage" },
        { id: "n", label: "Sentences to keep", type: "number", half: true, value: 3, min: 1, max: 30 },
      ],
      run: function (v) {
        if (!v.text.trim()) return { note: "Paste a text to summarise it." };
        if (v.text.length > 300000) throw new Error("That text is over 300,000 characters. Summarise it in sections.");
        var sents = [];
        paras(v.text).forEach(function (p) { PA.sentences(p).forEach(function (s) { sents.push(s); }); });
        if (sents.length < 2) return { note: "The text needs at least two sentences to summarise." };
        var content = function (s) { return PA.words(lc(s)).filter(function (w) { return w.length > 2 && !PA.STOP[w] && !/^\d+$/.test(w); }); };
        var tf = {}, toks = sents.map(content);
        toks.forEach(function (t) { t.forEach(function (w) { tf[w] = (tf[w] || 0) + 1; }); });
        var scored = sents.map(function (s, i) {
          var u = PA.uniq(toks[i]), sum = u.reduce(function (a, w) { return a + (tf[w] > 1 ? tf[w] : 0); }, 0), n = PA.words(s).length;
          return { i: i, text: s, n: n, score: n < 5 ? 0 : sum / Math.sqrt(Math.max(u.length, 1)) };
        });
        var keep = PA.clamp(Math.round(PA.num(v.n, 3)), 1, Math.min(30, sents.length - 1));
        var ranked = scored.slice().sort(function (a, b) { return b.score - a.score || a.i - b.i; }), chosen = ranked.slice(0, keep).sort(function (a, b) { return a.i - b.i; });
        var summary = chosen.map(function (s) { return s.text; }).join(" "), w0 = PA.words(v.text).length, w1 = PA.words(summary).length, top = ranked[0].score || 1, picked = {};
        chosen.forEach(function (s) { picked[s.i] = 1; });
        var terms = Object.keys(tf).map(function (w) { return [w, tf[w]]; }).sort(function (a, b) { return b[1] - a[1] || (a[0] < b[0] ? -1 : 1); }).slice(0, 10);
        return [
          { title: "Summary", code: summary, download: "summary.txt" },
          { stats: [["Sentences", chosen.length + " of " + sents.length], ["Words", fmt(w1) + " of " + fmt(w0)], ["Shortened by", PA.pct(w0 - w1, w0, 0)]] },
          { title: "Terms that drive the scores", bars: terms.map(function (t) { return [t[0], t[1]]; }) },
          { title: "Every sentence, scored", table: { head: ["Position", "Score", "Kept", "Sentence"], rows: scored.map(function (s) { return [s.i + 1, Math.round(s.score / top * 100), picked[s.i] ? { badge: "ok", text: "Kept" } : "", s.text]; }) } },
          { note: "This is an extractive summary. It selects sentences that already exist in your text and shows them in their original order. It does not rewrite, merge or shorten sentences, so a kept sentence may refer to something that was left out. No AI model is used." },
        ];
      },
      checkedOn: "2026-12-20",
      guideUpdated: "December 2026 against H. P. Luhn's 1958 IBM Journal paper on automatic abstracts and this tool's own scoring code",
      guideSources: [
        { name: "H. P. Luhn: The Automatic Creation of Literature Abstracts, IBM Journal, April 1958", url: "https://courses.ischool.berkeley.edu/i256/f06/papers/luhn58.pdf" },
      ],
      guide: {
        about: [
          "A text summarizer shortens a piece of writing to its main points. This one is extractive: it picks the most representative sentences from your text and returns them unchanged, in their original order, so it never adds a word or a fact that was not already there.",
          "The method goes back to [H. P. Luhn's 1958 paper](https://courses.ischool.berkeley.edu/i256/f06/papers/luhn58.pdf) in the IBM Journal, which used word frequency to compute a relative measure of significance, first for individual words and then for sentences, and printed the highest scoring sentences as an auto-abstract. This tool follows the same idea with a simple, visible scoring rule, and it runs entirely in your browser.",
          "Alongside the summary you get the share of words removed, the ten terms that drive the scores, and a table of every sentence with its score, so you can see why each one was kept or dropped.",
        ],
        how: [
          "Paste the text into Text to summarise. The box opens with a 12 sentence sample about how search engines work; replace it with your own.",
          "Set Sentences to keep. Three suits a short article; for a long report, start at about one sentence in ten.",
          "Read the Summary, then the stats row, which shows how many sentences and words were kept.",
          "Open Every sentence, scored to check nothing essential was dropped, and raise the count if an important sentence sits just below the cut.",
          "Copy or download the summary, then fix any pronoun that now points at a sentence that is no longer there.",
        ],
        sections: [
          {
            h: "How does the summarizer score sentences?",
            p: [
              "It works in four steps. First it splits the text into paragraphs and sentences. Second it lists each sentence's content words: words of three letters or more that are not common words such as the, of or and, and are not plain numbers. Third it counts how often each content word appears across the whole text. Fourth it scores each sentence by adding up the counts of its words that appear more than once, then dividing by the square root of how many different content words the sentence has, so a long sentence cannot win on length alone. Sentences of fewer than five words score zero.",
              "The highest scoring sentences are kept, up to the number you ask for and always at least one fewer than the text contains, then put back in their original order. Scores in the table run from 0 to 100, relative to the top sentence.",
              "On the built in sample with three sentences kept, the summary is 48 of 171 words, 72% shorter. These six rows from the scored table show how the choice was made.",
            ],
            table: {
              head: ["Sentence", "Score", "Result"],
              rows: [
                ["1. Search engines discover pages by following links.", "100", "Kept"],
                ["4. Pages that many other pages link to are usually found sooner than pages with few links.", "88", "Kept"],
                ["12. Good internal links help at every stage, because they help crawlers find pages, help the engine understand how pages relate, and pass value between them.", "83", "Kept"],
                ["6. It reads the text, the headings and the title, and it notes which other pages the page links to.", "82", "Dropped, just below the cut"],
                ["11. The weather on the day of the search has no effect.", "32", "Dropped"],
                ["7. This step is called indexing.", "0", "Dropped"],
              ],
            },
            after: [
              "Sentence 7 scores zero because none of its content words, step, called and indexing, appears anywhere else in the text, even though it names the key idea of its paragraph. Sentence 11 is a deliberate distraction in the sample: search is its only repeated word, so it scores low and is left out, which is what you want.",
            ],
          },
          {
            h: "Extractive or abstractive: which summary do you need?",
            p: [
              "An extractive summary copies whole sentences from the source, as Luhn's method and this tool do. An abstractive summary writes new sentences, the way a person or a large language model would. Abstractive summaries read more smoothly and can merge two points into one sentence, but they can also state something the source never said.",
              "Use this tool when accuracy matters more than polish: pulling the key lines from a report, a policy or a set of meeting notes, or seeing what an article covers before you read it in full. Every sentence in the result appears word for word in the original, so you can quote it.",
              "Write the summary yourself, or use an abstractive tool and check it, when the result will be published as it is, such as an abstract or a social post. Even then, the scored table is a quick way to find the sentences that matter most before you start.",
            ],
          },
          {
            h: "Limits of an extractive summary",
            p: [
              "A kept sentence that starts with It, This or They can lose its subject when the sentence before it is dropped. Read the summary once and replace such words with the noun they stand for.",
              "Frequency is a sign of importance, not a measure of it. A conclusion stated in fresh words, a definition, or a sentence built around a single number can score low. Bulleted lists, headings without full stops and very short paragraphs also confuse the sentence splitter, so tidy pasted text first.",
              "The tool accepts up to 300,000 characters, but on a long document, summarise each section separately so one dominant topic does not crowd out the rest. No AI model is used and nothing is uploaded, so the same text and count always give the same result.",
            ],
          },
        ],
        faq: [
          ["What is the difference between extractive and abstractive summaries?", "An extractive summary copies whole sentences from the source. An abstractive summary writes new sentences, which reads more smoothly but needs a language model and can introduce errors."],
          ["How many sentences should I keep?", "Enough to cover each main point once. Three to five suits a blog post. For a report, start at about one sentence in ten and check the scored table for important sentences just below the cut."],
          ["Why was an important sentence left out?", "Its content words did not repeat elsewhere in the text, so it scored low. That often happens to conclusions, definitions and sentences built around one number. Raise Sentences to keep, or add the sentence back by hand."],
          ["Can I use the summary as a meta description?", "Only as a starting point. A meta description is written for searchers and should fit in about 150 to 160 characters, while an extracted sentence was written for readers of the full text. Take the top sentence and rework it with the meta description generator in this toolkit."],
          ["Is my text sent anywhere?", "No. The summary is worked out in your browser and the text is not uploaded."],
        ],
      },
    },
    {
      slug: "stop-word-remover", name: "Stop Word Remover", kind: "C",
      lead: "Strip common filler words such as the, and, of and to from a text, leaving the words that carry meaning.",
      fields: [
        { id: "text", label: "Your text", type: "textarea", rows: 7, value: "This is a guide to the best ways of growing tomatoes in a small garden, and it is written for people who have never grown them before.", placeholder: "Paste your text" },
        { id: "extra", label: "Also remove these words", hint: "optional, separated by commas or spaces", type: "text", placeholder: "e.g. best, guide" },
        { id: "clean", label: "Also remove punctuation and use lower case", type: "checkbox", value: false },
      ],
      run: function (v) {
        if (!v.text.trim()) return { note: "Paste some text to remove its stop words." };
        var extra = setOf(lc(v.extra).replace(/[,;]+/g, " ")), removed = [], total = 0;
        var out = v.text.replace(/[\p{L}\p{N}]+(?:['’\-][\p{L}\p{N}]+)*/gu, function (w) {
          total++;
          var k = lc(w).replace(/’/g, "'");
          if (PA.STOP[k] || extra[k]) { removed.push(k); return ""; }
          return w;
        });
        if (v.clean) out = lc(out).replace(/[^\p{L}\p{N}\s'’\-]/gu, " ");
        out = out.split(/\r?\n/).map(function (l) { return l.replace(/[ \t]+/g, " ").replace(/ ([,.;:!?])/g, "$1").replace(/^[\s,.;:!?]+/, "").replace(/([,;:])(?:\s*[,;:])+/g, "$1").trim(); }).join("\n").replace(/\n{3,}/g, "\n\n").trim();
        var top = PA.count(removed).slice(0, 12);
        return [
          { title: "Text without stop words", code: out || "(nothing left: every word was a stop word)", download: "no-stop-words.txt" },
          { stats: [["Words before", fmt(total)], ["Words after", fmt(total - removed.length)], ["Removed", fmt(removed.length), PA.pct(removed.length, total, 0) + " of words"], ["Different words removed", PA.uniq(removed).length]] },
          top.length ? { title: "Most removed", bars: top.map(function (t) { return [t[0], t[1]]; }) } : null,
          { note: "The list has about 170 English stop words, including contractions such as don't and it's. Other languages are not covered. Add your own words in the second field." },
        ];
      },
      guide: {
        about: [
          "Stop words are the very common words that hold a sentence together without carrying much meaning on their own: the, a, of, and, to, is. This tool removes them from your text using a list of about 170 English stop words, and you can add your own. What is left is the vocabulary that describes the topic.",
          "That is useful for seeing which terms a text really uses, preparing text for a word cloud or frequency count, and shortening URL slugs. It is not a way to write for search engines. Modern search engines read stop words and use them to understand meaning, so remove them from analysis, not from the page your visitors read.",
        ],
        faq: [
          ["Should I remove stop words from URLs?", "It is optional. Shorter slugs are easier to read and share, so dropping words such as a and the is common. Keep a stop word when removing it would change the meaning."],
          ["Do search engines ignore stop words?", "Not any more. Words such as to, for and without can change what a search means, and current search engines take them into account."],
          ["Which words are on the list?", "Common English articles, pronouns, prepositions, conjunctions and auxiliary verbs, plus their contractions. Negatives such as no and not are included, so check the result if the meaning matters."],
        ],
      },
    },
    {
      slug: "duplicate-line-remover", name: "Duplicate Line Remover", kind: "C",
      lead: "Remove repeated lines and blank lines from a list, with options to ignore case, trim spaces and sort the result.",
      fields: [
        { id: "text", label: "Your lines", type: "textarea", rows: 9, value: "seo tools\nkeyword research\nSEO Tools\n\nlink building\nkeyword research \ncontent audit\n\nlink building", placeholder: "Paste a list, one item per line" },
        { id: "cs", label: "Ignore upper and lower case", type: "checkbox", value: true },
        { id: "trim", label: "Trim spaces at the start and end of lines", type: "checkbox", value: true },
        { id: "blank", label: "Remove blank lines", type: "checkbox", value: true },
        { id: "sort", label: "Order", type: "select", half: true, value: "keep", options: [["keep", "Keep original order"], ["az", "Sort A to Z"], ["za", "Sort Z to A"], ["len", "Shortest first"]] },
      ],
      run: function (v) {
        if (!v.text.trim()) return { note: "Paste a list to remove its duplicate lines." };
        var lines = v.text.replace(/\r\n?/g, "\n").split("\n"), seen = {}, out = [], blanks = 0, dups = {};
        lines.forEach(function (l) {
          if (v.trim) l = l.trim();
          if (!l.trim()) { if (v.blank) { blanks++; return; } out.push(l); return; }
          var k = "k:" + (v.cs ? l.toLowerCase() : l);
          if (seen[k]) { seen[k].n++; dups[k] = seen[k]; return; }
          seen[k] = { text: l, n: 1 }; out.push(l);
        });
        if (v.sort === "az" || v.sort === "za") { out.sort(function (a, b) { return a.localeCompare(b, "en", { sensitivity: "base", numeric: true }); }); if (v.sort === "za") out.reverse(); }
        if (v.sort === "len") out.sort(function (a, b) { return a.length - b.length; });
        var dupRows = Object.keys(dups).map(function (k) { return [dups[k].text, dups[k].n]; }).sort(function (a, b) { return b[1] - a[1]; });
        var removed = dupRows.reduce(function (a, r) { return a + r[1] - 1; }, 0);
        return [
          { title: "Unique lines", code: out.join("\n"), download: "unique-lines.txt" },
          { stats: [["Lines in", fmt(lines.length)], ["Lines out", fmt(out.length)], ["Duplicates removed", fmt(removed)], ["Blank lines removed", fmt(blanks)]] },
          { title: "Lines that were repeated", csv: "repeated-lines.csv", table: { head: ["Line", "Times it appeared"], rows: dupRows.slice(0, 200) }, empty: "No line appeared more than once." },
          { note: "The first copy of each line is kept and later copies are dropped. Everything runs in your browser." },
        ];
      },
      guide: {
        about: [
          "Paste a list with one item per line and this tool returns it with the repeats removed. The first occurrence of each line is kept in place, later copies are dropped, and a table shows which lines were repeated and how many times.",
          "The options control what counts as the same line. Ignoring case treats \"SEO Tools\" and \"seo tools\" as one. Trimming removes stray spaces at the start and end, a frequent cause of duplicates that look different to a computer. You can also drop blank lines and sort the result. It suits keyword lists, URL lists, email lists and exported spreadsheet columns.",
        ],
        faq: [
          ["Which copy of a duplicate is kept?", "The first one, with its original capitalisation. Later copies are removed."],
          ["Why are two lines that look identical both kept?", "They probably differ in a way that is hard to see, such as a trailing space, a tab or a different kind of apostrophe. Turn on trimming and the ignore case option."],
          ["Is there a size limit?", "No fixed limit. Lists of tens of thousands of lines are handled quickly because the work is done in your browser."],
        ],
      },
    },
    {
      slug: "html-to-text-converter", name: "HTML to Text Converter", kind: "C",
      lead: "Strip the tags from HTML and get clean plain text that keeps its headings, paragraphs, lists and table rows.",
      fields: [
        { id: "html", label: "HTML", type: "textarea", rows: 10, value: HTML_SAMPLE, placeholder: "Paste HTML source" },
        { id: "links", label: "Keep link addresses in brackets", type: "checkbox", value: true },
        { id: "images", label: "Keep image alt text", type: "checkbox", value: false },
      ],
      run: function (v, ctx) {
        if (!v.html.trim()) return { note: "Paste some HTML to convert it to text." };
        if (v.html.length > 1500000) throw new Error("That HTML is over 1.5 MB. Convert it in sections.");
        var out = htmlTo(ctx.parse(v.html), { md: false, links: v.links, images: v.images });
        if (!out) return { note: "No visible text found in that HTML. Scripts, styles and form controls are left out." };
        return [
          { title: "Plain text", code: out, download: "page.txt" },
          { stats: [["HTML size", PA.bytes(utf8Bytes(v.html))], ["Text size", PA.bytes(utf8Bytes(out))], ["Words", fmt(PA.words(out).length)], ["Lines", fmt(out.split("\n").length)], ["Text share of HTML", PA.pct(out.length, v.html.length, 0)]] },
          { note: "Scripts, styles, forms and hidden templates are removed. Lists keep their bullets or numbers, table cells are joined with a | character, and quotes are marked with >. HTML entities such as &amp; are decoded." },
        ];
      },
      checkedOn: "2026-12-20",
      guideUpdated: "December 2026 against Google Search Central documentation on JavaScript SEO and image alt text, and this tool's own conversion code",
      guideSources: [
        { name: "Google Search Central: Understand JavaScript SEO basics", url: "https://developers.google.com/search/docs/crawling-indexing/javascript/javascript-seo-basics" },
        { name: "Google Search Central: Image SEO best practices", url: "https://developers.google.com/search/docs/appearance/google-images" },
      ],
      guide: {
        about: [
          "This converter turns HTML source into readable plain text. It parses the markup the way a browser does, drops scripts, styles and form controls, decodes entities, and writes out the text that a visitor would read.",
          "Unlike a simple tag stripper, it keeps the shape of the content. Headings and paragraphs are separated by blank lines, list items keep their bullets or numbers, each table row sits on its own line, and block quotes are marked. Tick the options to keep link addresses or image alt text. It is handy for pulling copy out of a page for editing, for plain text emails, and for checking what text a page really contains.",
        ],
        how: [
          "Paste the HTML into the box. A whole page source works, and so does a fragment copied from a CMS editor's code view. The sample is a short recipe for pour-over coffee.",
          "Leave Keep link addresses in brackets ticked if the text should show where links go, as in a plain text email. Untick it for clean reading copy.",
          "Tick Keep image alt text to add each image's description as a bracketed line, which helps when you check what a page says without its pictures.",
          "Copy the plain text or download it as page.txt, and read the stats for the word count and the text share of the HTML.",
        ],
        sections: [
          {
            h: "What does the converter keep and what does it drop?",
            p: [
              "It drops elements that never show readable content: script, style, noscript, template, head, svg, iframe, canvas and object, plus form controls such as select, button, input and textarea. Everything else is walked in document order and written out as text. Nothing in the pasted HTML runs, and nothing is uploaded.",
              "On the built in sample with the default options, 885 bytes of HTML become 521 bytes of text: 99 words on 23 lines, a text share of 59 percent. This is how each part of the sample comes out:",
            ],
            table: {
              head: ["In the HTML", "In the plain text"],
              rows: [
                ["h1 and h2 headings", "Their own lines, with a blank line before and after"],
                ["A link to example.com/drippers/", "dripper (https://example.com/drippers/)"],
                ["An unordered list of three items", "Three lines that start with a dash"],
                ["An ordered list", "Lines numbered 1. 2. 3."],
                ["Strong and emphasis tags", "Plain words with the tags removed"],
                ["A blockquote", "The quote on its own line, marked as a quote"],
                ["A table with three rows", "Cups | Coffee | Water, then one line per row"],
                ["A horizontal rule", "A line of ten dashes"],
                ["An image", "Nothing, or a bracketed Image line when alt text is kept"],
              ],
            },
            after: ["With link addresses off and alt text on, the same sample gives 103 words on 25 lines, ending with [Image: Water poured over coffee in a dripper]."],
          },
          {
            h: "Why is text missing from the converted page?",
            p: [
              "The converter only sees the HTML you paste. Many sites build part of their content with JavaScript after the page loads, and that text is not in the source a browser's view source window shows. Google's [JavaScript SEO basics](https://developers.google.com/search/docs/crawling-indexing/javascript/javascript-seo-basics) describes the same split for its own crawler: it processes JavaScript web apps in three phases, crawling, rendering and indexing, and parsing the HTML response works well for classical websites or server side rendered pages where the HTML in the HTTP response contains all content.",
              "So if the text here is much shorter than the page you see in the browser, the missing part is probably drawn by scripts. Copy the rendered HTML instead: open the browser's developer tools, select the html element and copy its outer HTML. Converting both versions is a quick way to see how much of a page depends on JavaScript.",
              "Text can also be missing on purpose. Words inside the dropped elements listed above are left out, so labels inside buttons, placeholder text in form fields and fallback messages in noscript tags do not appear.",
            ],
          },
          {
            h: "When should image alt text be kept?",
            p: [
              "Keep it when the text is meant to stand in for the whole page, for example when you check what a screen reader user or a search engine learns from the content. Google's [image SEO guidance](https://developers.google.com/search/docs/appearance/google-images) calls alt text the most important attribute for providing metadata about an image, and says Google uses alt text along with computer vision algorithms and the contents of the page to understand the subject matter of the image. Reading every alt text in sequence makes missing or keyword stuffed descriptions easy to spot.",
              "Leave it out when you only want the readable copy, such as text for editing, translation or a word count. An image with no alt attribute, or an empty one, produces nothing either way.",
            ],
          },
        ],
        faq: [
          ["Will it run scripts in the HTML I paste?", "No. The HTML is parsed as an inert document, script elements are discarded without running, and nothing is uploaded."],
          ["Can I convert a live web page?", "Paste its source: open the page, view the source, select all, copy and paste it here. For text that scripts add after loading, copy the rendered HTML from the browser's developer tools instead."],
          ["What does the text share of HTML mean?", "It is the length of the plain text divided by the length of the HTML, as a percentage. The sample scores 59 percent because it is almost all words. A full page with navigation, scripts and styles is usually far lower, which says more about the template than about the writing."],
          ["How are tables converted?", "Each row goes on its own line, and the cells are joined by a vertical bar with a space on each side. The table stays readable, and a spreadsheet can split it back into columns on the bar."],
          ["Is the output Markdown?", "Not quite. Lists, quotes and tables look like Markdown, but headings are plain lines without hash marks and link addresses sit in brackets after the link text, so treat the result as plain text."],
        ],
      },
    },
  ]);

  /* ---------------------------------------------------------------- batch 4 helpers: Markdown, lorem ipsum, E-E-A-T */
  var RE_FENCE = /^ {0,3}(`{3,}|~{3,})\s*([\w+#.\-]*)\s*$/, RE_H = /^ {0,3}(#{1,6})\s+(.*?)\s*#*\s*$/, RE_HR = /^ {0,3}([-*_])(?:\s*\1){2,}\s*$/, RE_LI = /^( {0,3})([-*+]|\d{1,9}[.)])( +|$)(.*)$/, RE_BQ = /^ {0,3}>/, RE_SEP = /^\s*\|?\s*:?-+:?\s*(?:\|\s*:?-+:?\s*)*\|?\s*$/;
  /* Link destinations may hold balanced parentheses, three levels deep as CommonMark asks: wiki/Python_(language). */
  var MD_PAREN = "\\((?:[^\\s()]|\\((?:[^\\s()]|\\([^\\s()]*\\))*\\))*\\)", MD_DEST = "\\(\\s*((?:[^\\s()]|" + MD_PAREN + ")+)(?:\\s+&quot;(.*?)&quot;)?\\s*\\)";
  var RE_MD_IMG = new RegExp("!\\[([^\\]]*)\\]" + MD_DEST, "g"), RE_MD_LINK = new RegExp("\\[([^\\]]+)\\]" + MD_DEST, "g");
  function safeUrl(u) { return /^[a-z][a-z0-9+.\-]*:/i.test(u) && !/^(https?|mailto|tel):/i.test(u) ? "#" : u; }
  function mdInline(s) {
    var hold = [], keep = function (h) { hold.push(h); return "" + (hold.length - 1) + ""; };
    s = String(s).replace(/(`+)([\s\S]*?[^`])\1(?!`)/g, function (m, t, c) { return keep("<code>" + esc(c.trim()) + "</code>"); });
    s = s.replace(/(?: {2,}|\\)\n/g, function () { return keep("<br>") + "\n"; }).replace(/[ \t]+$/, "");
    s = s.replace(/\\([\\`*_{}\[\]()#+\-.!|>~])/g, function (m, c) { return keep(esc(c)); });
    s = s.replace(/<((?:https?:\/\/|mailto:)[^\s<>]+)>/g, function (m, u) { return keep('<a href="' + esc(u) + '">' + esc(u.replace(/^mailto:/, "")) + "</a>"); });
    s = esc(s);
    s = s.replace(RE_MD_IMG, function (m, alt, u, t) { return keep('<img src="' + safeUrl(u) + '" alt="' + alt + '"' + (t ? ' title="' + t + '"' : "") + ">"); });
    s = s.replace(RE_MD_LINK, function (m, text, u, t) { return keep('<a href="' + safeUrl(u) + '"' + (t ? ' title="' + t + '"' : "") + ">") + text + keep("</a>"); });
    s = s.replace(/\*\*(?=\S)([\s\S]*?\S)\*\*/g, "<strong>$1</strong>").replace(/(^|[^\p{L}\p{N}])__(?=\S)([\s\S]*?\S)__(?![\p{L}\p{N}])/gu, "$1<strong>$2</strong>");
    s = s.replace(/\*(?=\S)([^*]*?\S)\*/g, "<em>$1</em>").replace(/(^|[^\p{L}\p{N}_])_(?=\S)([^_]*?\S)_(?![\p{L}\p{N}_])/gu, "$1<em>$2</em>");
    s = s.replace(/~~(?=\S)([\s\S]*?\S)~~/g, "<del>$1</del>");
    for (var k = 0; k < 5 && //.test(s); k++) s = s.replace(/(\d+)/g, function (m, n) { return hold[+n]; });
    return s;
  }
  function mdCells(l) { return l.trim().replace(/^\|/, "").replace(/\|$/, "").split(/(?<!\\)\|/).map(function (c) { return c.trim().replace(/\\\|/g, "|"); }); }
  function mdBlockStart(l) { return RE_FENCE.test(l) || RE_H.test(l) || RE_HR.test(l) || RE_BQ.test(l) || RE_LI.test(l); }
  function mdBlocks(lines, tight) {
    var out = [], i = 0, m;
    while (i < lines.length) {
      var l = lines[i];
      if (!l.trim()) { i++; continue; }
      if ((m = l.match(RE_FENCE))) {
        var body = [], close = new RegExp("^ {0,3}" + m[1].charAt(0) + "{" + m[1].length + ",}\\s*$"); i++;
        while (i < lines.length && !close.test(lines[i])) body.push(lines[i++]);
        i++;
        out.push("<pre><code" + (m[2] ? ' class="language-' + esc(m[2]) + '"' : "") + ">" + esc(body.join("\n")) + "</code></pre>");
        continue;
      }
      if ((m = l.match(RE_H))) { out.push("<h" + m[1].length + ">" + mdInline(m[2]) + "</h" + m[1].length + ">"); i++; continue; }
      if (RE_HR.test(l)) { out.push("<hr>"); i++; continue; }
      if (RE_BQ.test(l)) {
        var q = [];
        while (i < lines.length && lines[i].trim() && (RE_BQ.test(lines[i]) || !mdBlockStart(lines[i]))) q.push(lines[i++].replace(/^ {0,3}> ?/, ""));
        out.push("<blockquote>\n" + mdBlocks(q, false) + "\n</blockquote>");
        continue;
      }
      if (l.indexOf("|") > -1 && i + 1 < lines.length && RE_SEP.test(lines[i + 1]) && mdCells(lines[i + 1]).length === mdCells(l).length) {
        var head = mdCells(l), align = mdCells(lines[i + 1]).map(function (c) { return /^:.*:$/.test(c) ? "center" : /:$/.test(c) ? "right" : /^:/.test(c) ? "left" : ""; }), rows = [];
        i += 2;
        while (i < lines.length && lines[i].trim() && lines[i].indexOf("|") > -1) rows.push(mdCells(lines[i++]));
        var cell = function (t, c, k) { return "<" + t + (align[k] ? ' style="text-align:' + align[k] + '"' : "") + ">" + mdInline(c || "") + "</" + t + ">"; };
        out.push("<table>\n<thead>\n<tr>" + head.map(function (c, k) { return cell("th", c, k); }).join("") + "</tr>\n</thead>\n<tbody>\n" + rows.map(function (r) { return "<tr>" + head.map(function (_, k) { return cell("td", r[k], k); }).join("") + "</tr>"; }).join("\n") + "\n</tbody>\n</table>");
        continue;
      }
      if ((m = l.match(RE_LI))) {
        var ordered = /\d/.test(m[2]), items = [], cur = null, loose = false, start = ordered ? parseInt(m[2], 10) : 1, base = m[1].length;
        var sameList = function (x) { var mm = x.match(RE_LI); return mm && mm[1].length <= base + 1 && /\d/.test(mm[2]) === ordered && !RE_HR.test(x) ? mm : null; };
        while (i < lines.length) {
          var x = lines[i], mm = sameList(x);
          if (mm) { cur = { w: mm[1].length + mm[2].length + 1, lines: [mm[4]] }; items.push(cur); i++; continue; }
          if (!x.trim()) {
            var j = i + 1;
            while (j < lines.length && !lines[j].trim()) j++;
            if (j >= lines.length) break;
            if (/^(?: {2,}|\t)/.test(lines[j]) && lines[j].search(/\S/) > base) { cur.lines.push(""); i++; continue; }
            if (sameList(lines[j])) { loose = true; i = j; continue; }
            break;
          }
          if (/^(?: {2,}|\t)/.test(x) && x.search(/\S/) > base) { cur.lines.push(x.replace(/\t/g, "    ").replace(new RegExp("^ {0," + cur.w + "}"), "")); i++; continue; }
          if (mdBlockStart(x)) break;
          cur.lines.push(x.trim()); i++;
        }
        var tag = ordered ? "ol" : "ul";
        out.push("<" + tag + (ordered && start !== 1 ? ' start="' + start + '"' : "") + ">\n" + items.map(function (it) { return "<li>" + mdBlocks(it.lines, !loose && it.lines.indexOf("") < 0) + "</li>"; }).join("\n") + "\n</" + tag + ">");
        continue;
      }
      var p = [l.replace(/^\s+/, "")], setext = 0;
      i++;
      while (i < lines.length && lines[i].trim()) {
        if (/^ {0,3}=+\s*$/.test(lines[i])) { setext = 1; i++; break; }
        if (/^ {0,3}-{2,}\s*$/.test(lines[i])) { setext = 2; i++; break; }
        if (mdBlockStart(lines[i])) break;
        p.push(lines[i].replace(/^\s+/, "")); i++;
      }
      var inner = mdInline(p.join("\n"));
      out.push(setext ? "<h" + setext + ">" + inner + "</h" + setext + ">" : tight ? inner : "<p>" + inner + "</p>");
    }
    return out.join("\n");
  }
  function mdToHtml(src) { return mdBlocks(String(src).replace(/\r\n?/g, "\n").replace(/\t/g, "    ").split("\n"), false); }
  var MD_SAMPLE = "# Pour-over coffee guide\n\nPour-over is a **simple** way to make a *clean* cup. You need a [dripper](https://example.com/drippers/), a paper filter and a kettle.\n\n## What you need\n\n- 20 g of medium-ground coffee\n- 320 ml of water\n  - just off the boil\n- A dripper and a filter\n\n## Steps\n\n1. Rinse the filter.\n2. Add the coffee and pour `40 ml` of water.\n3. Pour the rest slowly.\n\n> A slower pour gives a stronger cup.\n\n| Cups | Coffee | Water |\n| --- | --- | ---: |\n| 1 | 20 g | 320 ml |\n| 2 | 40 g | 640 ml |\n\n---\n\n![Water poured over coffee](https://example.com/pour-over.jpg)\n\n```js\nconst ratio = 320 / 20;\n```";

  var LOREM = "lorem ipsum dolor sit amet consectetur adipiscing elit sed do eiusmod tempor incididunt ut labore et dolore magna aliqua enim ad minim veniam quis nostrud exercitation ullamco laboris nisi aliquip ex ea commodo consequat duis aute irure in reprehenderit voluptate velit esse cillum fugiat nulla pariatur excepteur sint occaecat cupidatat non proident sunt culpa qui officia deserunt mollit anim id est laborum at vero eos accusamus iusto odio dignissimos ducimus blanditiis praesentium voluptatum deleniti atque corrupti quos dolores quas molestias excepturi similique mollitia animi perspiciatis unde omnis iste natus error accusantium doloremque laudantium totam rem aperiam eaque ipsa quae ab illo inventore veritatis quasi architecto beatae vitae dicta explicabo nemo ipsam quia voluptas aspernatur aut odit fugit consequuntur magni ratione sequi nesciunt neque porro quisquam".split(" ");
  var LOREM_START = "Lorem ipsum dolor sit amet, consectetur adipiscing elit";
  function rng(seed) { var a = seed >>> 0; return function () { a = (a + 0x6D2B79F5) | 0; var t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
  function loremWords(r, n) { var out = [], last = ""; while (out.length < n) { var w = LOREM[Math.floor(r() * LOREM.length)]; if (w !== last) { out.push(w); last = w; } } return out; }
  function loremSentence(r) {
    var n = 6 + Math.floor(r() * 11), w = loremWords(r, n);
    if (n > 9 && r() < 0.6) { var c = 3 + Math.floor(r() * (n - 6)); w[c] = w[c] + ","; }
    var s = w.join(" ");
    return s.charAt(0).toUpperCase() + s.slice(1) + ".";
  }

  var EEAT = [
    ["x1", "Experience", "The content shows first-hand experience: the author has used the product, visited the place or done the task", "Add what you did, saw or measured yourself. First-hand detail is what separates the page from a rewrite of other sources.", true],
    ["x2", "Experience", "It includes original photos, screenshots, data or examples", "Replace stock images with your own photos, screenshots or figures.", false],
    ["x3", "Experience", "It gives specific details and outcomes, including what did not work", "Add concrete results, numbers and drawbacks instead of general statements.", true],
    ["x4", "Experience", "It explains how the information was gathered or tested", "Add a short note on your method: how long you tested, what you compared, where the data comes from.", false],
    ["p1", "Expertise", "A named author is shown on the page", "Add a byline with the author's real name.", true],
    ["p2", "Expertise", "The author has a bio that explains their relevant background", "Link the byline to an author page that states qualifications, experience and other work.", false],
    ["p3", "Expertise", "The content is accurate and complete for its purpose", "Fact-check the page and fill the gaps a knowledgeable reader would notice.", true],
    ["p4", "Expertise", "Specialist topics are written or reviewed by a qualified person who is named", "For health, money, legal or safety topics, have a qualified person write or review the page and name them.", false],
    ["p5", "Expertise", "Published and updated dates are shown, and the content is current", "Show the dates on the page and update the content when facts change.", true],
    ["a1", "Authoritativeness", "The site covers this subject in depth across several pages", "Build out related pages and link them together so the site is a real resource on the subject.", true],
    ["a2", "Authoritativeness", "Reputable sites, publications or experts mention or link to the site or author", "Earn mentions: publish original data, contribute to respected publications, and get listed where your field is discussed.", false],
    ["a3", "Authoritativeness", "The author or organisation can be verified elsewhere, for example professional profiles or publications", "Link to professional profiles and outside work so readers can check who you are.", false],
    ["a4", "Authoritativeness", "Independent reviews or references about the business exist", "Encourage genuine reviews on independent platforms and respond to them.", false],
    ["t1", "Trust", "Claims are backed by reliable sources, with links", "Cite primary sources for facts and figures and link to them.", true],
    ["t2", "Trust", "It is clear who runs the site: an about page and working contact details", "Add an about page and real contact details, such as an address, email or phone number.", true],
    ["t3", "Trust", "The site uses HTTPS, and payments and sign-ups are secure", "Serve every page over HTTPS and use a trusted payment provider.", true],
    ["t4", "Trust", "Privacy policy, terms and customer service information are easy to find", "Link the privacy policy, terms and, for shops, delivery and returns information from every page.", true],
    ["t5", "Trust", "Advertising, sponsorship and affiliate links are disclosed", "Label sponsored content and affiliate links clearly near the top of the page.", false],
    ["t6", "Trust", "The title and content are honest: nothing misleading or exaggerated, and errors get corrected", "Remove claims you cannot support and make the title match what the page delivers.", true],
  ];

  PA.add("content", [
    {
      slug: "markdown-to-html-converter", name: "Markdown to HTML Converter", kind: "C",
      lead: "Convert Markdown to clean HTML, or HTML back to Markdown, with headings, lists, links, images, code and tables.",
      fields: [
        { id: "dir", label: "Convert", type: "select", value: "md", options: [["md", "Markdown to HTML"], ["html", "HTML to Markdown"]] },
        { id: "src", label: "Your Markdown or HTML", type: "textarea", rows: 12, value: MD_SAMPLE, placeholder: "Paste Markdown or HTML" },
      ],
      test: [{}, { dir: "html", src: HTML_SAMPLE }],
      run: function (v, ctx) {
        var src = v.src;
        if (!src.trim()) return { note: "Paste Markdown or HTML to convert it." };
        if (src.length > 500000) throw new Error("That input is over 500,000 characters. Convert it in sections.");
        var looksHtml = /<(p|div|h[1-6]|ul|ol|table|a|span|br|img|strong|em)\b[^>]*>/i.test(src);
        if (v.dir === "html") {
          var md = htmlTo(ctx.parse(src), { md: true });
          if (!md) return { note: "No visible content found in that HTML." };
          return [
            looksHtml ? null : { verdict: ["warn", "That looks like Markdown", "The input has no HTML tags. Switch the direction to Markdown to HTML."] },
            { title: "Markdown", code: md, download: "converted.md" },
            { stats: [["HTML size", PA.bytes(utf8Bytes(src))], ["Markdown size", PA.bytes(utf8Bytes(md))], ["Words", fmt(PA.words(md).length)], ["Lines", fmt(md.split("\n").length)]] },
            { note: "Headings, paragraphs, bold, italic, links, images, lists, code, block quotes, rules and simple tables are converted. Scripts, styles, forms, classes and inline styles are dropped, and merged table cells are not preserved." },
          ];
        }
        var html = mdToHtml(src), n = function (re) { return (html.match(re) || []).length; };
        return [
          looksHtml && !/^\s*(#|[-*+] |\d+\. |>)/m.test(src) ? { verdict: ["warn", "That looks like HTML", "Switch the direction to HTML to Markdown. In this direction, HTML tags are shown as text."] } : null,
          { title: "HTML", code: html, download: "converted.html", mime: "text/html" },
          { stats: [["Headings", n(/<h[1-6]>/g)], ["Paragraphs", n(/<p>/g)], ["Links", n(/<a /g)], ["Images", n(/<img /g)], ["List items", n(/<li>/g)], ["Tables", n(/<table>/g)]] },
          { title: "Preview", html: '<div style="border:1px solid rgba(128,128,128,.3);border-radius:8px;padding:12px 16px;overflow-x:auto">' + html.replace(/<img /g, '<img style="max-width:100%;height:auto" loading="lazy" ').replace(/<a /g, '<a rel="nofollow noopener" target="_blank" ').replace(/<(th|td)(?: style="([^"]*)")?>/g, '<$1 style="border:1px solid rgba(128,128,128,.35);padding:4px 8px;$2">') + "</div>" },
          { note: "Supports headings, paragraphs, bold, italic, strikethrough, links, images, nested lists, inline and fenced code, block quotes, horizontal rules and pipe tables. Raw HTML inside the Markdown is escaped and shown as text. Footnotes, task lists, definition lists and indented code blocks are not supported." },
        ];
      },
      checkedOn: "2026-12-20",
      guideUpdated: "December 2026 against the CommonMark specification (version 0.31.2), the GitHub Flavored Markdown specification and this tool's own converter",
      guideSources: [
        { name: "CommonMark Spec, version 0.31.2", url: "https://spec.commonmark.org/0.31.2/" },
        { name: "GitHub Flavored Markdown Spec", url: "https://github.github.com/gfm/" },
      ],
      guide: {
        about: [
          "Markdown is a plain text way to write formatted content: a # for a heading, asterisks for emphasis, hyphens for a list. This converter turns it into clean HTML you can paste into a CMS or template, and shows a preview. Switch the direction and it does the reverse, turning HTML into Markdown.",
          "Both converters are small and run in your browser, so nothing is uploaded. They cover the syntax most documents use: headings, paragraphs, bold and italic, links, images, ordered and unordered lists, code, block quotes, horizontal rules and simple tables. Raw HTML inside Markdown is escaped instead of passed through, and less common extensions such as footnotes are not supported, so check complex documents after converting.",
        ],
        how: [
          "Choose the direction under Convert: Markdown to HTML, or HTML to Markdown.",
          "Paste your text. The sample is a short pour-over coffee guide that uses headings, emphasis, a link, a nested list, a numbered list, a quote, a table, an image and a code block.",
          "Check the result. In the Markdown to HTML direction a preview shows how the HTML renders, and the stats count headings, paragraphs, links, images, list items and tables.",
          "Copy the output or download it as an HTML or Markdown file. If a warning says the input looks like the other format, switch the direction.",
        ],
        sections: [
          {
            h: "Which Markdown syntax does the converter support?",
            p: [
              "The core follows the [CommonMark specification](https://spec.commonmark.org/0.31.2/): ATX headings with hash marks and setext headings underlined with = or -, emphasis with asterisks or underscores, links and images with optional titles, nested bullet and numbered lists, block quotes, inline code, fenced code blocks with a language name, horizontal rules and hard line breaks made with two trailing spaces.",
              "Two extensions come from [GitHub Flavored Markdown](https://github.github.com/gfm/): pipe tables, including left, centre and right alignment from the colons in the delimiter row, and strikethrough with double tildes. The GFM spec also allows a single tilde, task list items and bare web addresses as autolinks; this converter does not support those, nor footnotes, definition lists or indented code blocks.",
              "On the built in sample, 612 bytes of Markdown become 1,018 bytes of HTML:",
            ],
            table: {
              head: ["Markdown", "HTML produced"],
              rows: [
                ["# Pour-over coffee guide", "An h1 heading"],
                ["**simple** and *clean*", "strong and em elements"],
                ["[dripper](https://example.com/drippers/)", "A link with that address"],
                ["A bullet list with an indented item", "A ul list with a nested ul inside the second item"],
                ["1. 2. 3.", "An ol list with three items"],
                ["A table with ---: under Water", "A table whose Water column is aligned right"],
                ["A fenced block marked js", "pre and code, with the class language-js"],
              ],
            },
            after: ["The stats for the sample count 3 headings, 3 paragraphs, 1 link, 1 image, 7 list items and 1 table."],
          },
          {
            h: "How does it handle links, parentheses and unsafe input?",
            p: [
              "CommonMark allows parentheses inside a link address only if they are backslash escaped or part of a balanced pair, and says implementations should support at least three levels of nesting. The converter follows that, so a Wikipedia address such as https://en.wikipedia.org/wiki/Python_(programming_language) keeps its closing parenthesis instead of ending the link early.",
              "It also treats every input as untrusted, because the preview renders the HTML on this page. Raw HTML in the Markdown is escaped and shown as text, so a script tag appears as words rather than running. Link and image addresses that use a scheme other than http, https, mailto or tel, such as javascript or data, are replaced with a harmless # address. Titles and alt text are escaped too.",
              "If you need raw HTML in the output, for an embed or a custom element, add it to the converted HTML afterwards rather than in the Markdown source.",
            ],
          },
          {
            h: "What happens in the HTML to Markdown direction?",
            p: [
              "The HTML is parsed as an inert document in your browser, scripts, styles and form controls are dropped, and the structure is written back as Markdown: hash marks for headings, asterisks for bold and italic, bracketed links, dashes and numbers for lists, a greater than sign for quotes, pipe tables and three dashes for a rule.",
              "Markdown has fewer features than HTML, so some things cannot survive the trip. Classes, ids and inline styles are dropped, merged table cells are not preserved, and table alignment is not carried back. Converting the HTML sample turns 885 bytes of HTML into 638 bytes of Markdown, 111 words on 26 lines, with every heading, link, list, quote, table and image kept.",
            ],
          },
        ],
        faq: [
          ["Which Markdown flavour does it follow?", "The common core of CommonMark plus pipe tables and strikethrough from GitHub Flavored Markdown. Edge cases can differ from a full parser."],
          ["Why are my HTML tags shown as text?", "In the Markdown to HTML direction, raw HTML is escaped for safety. If your input is HTML, switch the direction to HTML to Markdown."],
          ["Does HTML to Markdown keep my classes and styles?", "No. Markdown has no way to express them, so classes, ids and inline styles are dropped. The structure and text are kept."],
          ["Why did my link stop at a parenthesis?", "It should not, as long as the parentheses in the address are balanced, up to three levels deep. An unbalanced parenthesis has to be escaped with a backslash, or encoded as %28 or %29, as CommonMark requires."],
          ["Is my text uploaded?", "No. Both directions run in your browser, and nothing you paste leaves the page."],
        ],
      },
    },
    {
      slug: "lorem-ipsum-generator", name: "Lorem Ipsum Generator", kind: "C",
      lead: "Generate lorem ipsum placeholder text by paragraphs, sentences or words, as plain text or wrapped in HTML paragraph tags.",
      fields: [
        { id: "n", label: "How many", type: "number", half: true, value: 3, min: 1, max: 5000 },
        { id: "unit", label: "Of", type: "select", half: true, value: "p", options: [["p", "Paragraphs"], ["s", "Sentences"], ["w", "Words"]] },
        { id: "seed", label: "Variation", hint: "change the number for different text", type: "number", half: true, value: 1, min: 1, max: 9999 },
        { id: "classic", label: "Start with \"Lorem ipsum dolor sit amet\"", type: "checkbox", value: true },
        { id: "tags", label: "Wrap paragraphs in <p> tags", type: "checkbox", value: false },
      ],
      run: function (v) {
        var unit = v.unit === "s" || v.unit === "w" ? v.unit : "p", max = unit === "p" ? 100 : unit === "s" ? 500 : 5000;
        var n = PA.clamp(Math.round(PA.num(v.n, 3)), 1, max), r = rng(Math.round(PA.num(v.seed, 1)) * 7919 + n), parasOut = [];
        if (unit === "w") {
          var w = v.classic ? LOREM_START.toLowerCase().replace(/,/g, "").split(" ").slice(0, n) : [];
          w = w.concat(loremWords(r, n - w.length));
          var s = w.join(" ");
          parasOut = [s.charAt(0).toUpperCase() + s.slice(1) + "."];
        } else {
          var total = unit === "s" ? n : 0, sizes = [];
          if (unit === "p") for (var i = 0; i < n; i++) sizes.push(3 + Math.floor(r() * 4));
          else while (total > 0) { var take = Math.min(total, 5); sizes.push(take); total -= take; }
          sizes.forEach(function (size, pi) {
            var ss = [];
            for (var k = 0; k < size; k++) ss.push(pi === 0 && k === 0 && v.classic ? LOREM_START + "." : loremSentence(r));
            parasOut.push(ss.join(" "));
          });
        }
        var text = v.tags ? parasOut.map(function (p) { return "<p>" + p + "</p>"; }).join("\n") : parasOut.join("\n\n"), plain = parasOut.join(" ");
        return [
          { title: "Placeholder text", code: text, download: v.tags ? "lorem-ipsum.html" : "lorem-ipsum.txt" },
          { stats: [["Paragraphs", parasOut.length], ["Sentences", PA.sentences(plain).length], ["Words", fmt(PA.words(plain).length)], ["Characters", fmt(plain.length)]] },
          PA.num(v.n, 3) > max ? { note: "Limited to " + fmt(max) + " " + (unit === "p" ? "paragraphs" : unit === "s" ? "sentences" : "words") + " per run." } : null,
        ];
      },
      checkedOn: "2026-12-20",
      guideUpdated: "December 2026 against Cicero's De finibus bonorum et malorum, book 1, in The Latin Library edition, and this tool's own generator code",
      guideSources: [
        { name: "Cicero: De finibus bonorum et malorum, book 1 (The Latin Library)", url: "https://www.thelatinlibrary.com/cicero/fin1.shtml" },
      ],
      guide: {
        about: [
          "Lorem ipsum is placeholder text: words that look like Latin but carry no meaning, used so a layout can be judged on its type and spacing before the real copy exists. This generator makes it by paragraphs, sentences or an exact number of words, as plain text or with each paragraph wrapped in HTML paragraph tags.",
          "The output is repeatable. The same count, unit, variation number and options always produce the same text, so a mock-up does not change every time it is regenerated, and a different variation number gives a different passage of the same size. The first sentence can be the familiar Lorem ipsum dolor sit amet, consectetur adipiscing elit, or random words from the start.",
        ],
        how: [
          "Enter How many and choose paragraphs, sentences or words under Of. One run gives up to 100 paragraphs, 500 sentences or 5,000 words.",
          "Change Variation for a different passage with the same settings; the same number always returns the same text.",
          "Untick the classic start if you do not want the familiar opening, and tick the option to wrap paragraphs in tags if you will paste straight into HTML.",
          "Copy the text or download it as a text or HTML file, and check the stats row for the exact word and character counts.",
        ],
        sections: [
          {
            h: "Where does lorem ipsum come from?",
            p: [
              "It is adapted from De finibus bonorum et malorum, On the ends of good and evil, a philosophical dialogue by Cicero. In section 32 of book 1, in [The Latin Library's text](https://www.thelatinlibrary.com/cicero/fin1.shtml), one sentence contains the words neque porro quisquam est, qui dolorem ipsum, quia dolor sit, amet, consectetur, adipisci velit. Roughly translated, nor is there anyone who loves, pursues or wants pain itself, because it is pain.",
              "The familiar opening takes dolorem ipsum, drops the first syllable to leave lorem ipsum, and carries on with dolor sit amet, consectetur. The rest of the traditional text keeps cutting and altering words from the same work, which is why it looks like Latin but cannot be read as Latin. This generator follows that tradition: after the optional classic opening, it builds sentences at random from a fixed list of words drawn from the traditional lorem ipsum vocabulary.",
            ],
          },
          {
            h: "How much text do the settings produce?",
            p: [
              "Paragraph mode gives each paragraph three to six sentences, chosen at random. Sentence mode groups sentences in fives, so 12 sentences come out as paragraphs of five, five and two. Word mode returns exactly the number of words you ask for as a single paragraph ending in a full stop. With the classic start ticked, the first sentence, or in word mode the first eight words, is always the classic opening.",
              "These are the outputs at variation 1 with the classic start:",
            ],
            table: {
              head: ["Setting", "Paragraphs", "Sentences", "Words", "Characters"],
              rows: [
                ["3 paragraphs, the default", "3", "16", "147", "1,043"],
                ["12 sentences", "3", "12", "121", "855"],
                ["50 words", "1", "1", "50", "346"],
              ],
            },
            after: ["Running the default again returns exactly the same 147 words, and changing the variation to 2 gives a different passage."],
          },
          {
            h: "Is placeholder text bad for SEO?",
            p: [
              "Only if it is published. Lorem ipsum on a live page is text without meaning, and search engines can crawl and index it like any other words, so a template or product page that goes live with placeholder copy offers visitors nothing and can show nonsense in its search snippet. It also tells anyone who lands on it that the site is unfinished.",
              "Before launch, search the site and the CMS for lorem, ipsum and dolor sit amet, including places that are easy to miss: meta descriptions, image alt text, footer columns, empty blog categories and the default text in page builder blocks. On a site that is already live, a Google search for a distinctive placeholder phrase restricted to your domain can reveal pages published by mistake.",
              "Placeholder text can also hide design problems. Real headings and product names are often longer than lorem ipsum words, so test the layout with the longest real copy you expect before you sign it off.",
            ],
          },
        ],
        faq: [
          ["What does lorem ipsum mean?", "Nothing as it stands. It comes from a passage about pleasure and pain in Cicero's De finibus bonorum et malorum, with words cut and altered, so it is not readable Latin. The opening word lorem is the end of the Latin word dolorem."],
          ["Why use lorem ipsum instead of real text?", "Readable text pulls reviewers into its meaning. Placeholder text has a natural spread of word and sentence lengths without any meaning, so attention stays on the layout, type and spacing."],
          ["Can I get the same text again later?", "Yes. Use the same count, unit, variation number and options and the generator returns identical text, because it draws from a seeded random sequence rather than a fresh one each time."],
          ["How do I get HTML paragraphs?", "Tick the option to wrap paragraphs in tags. Each paragraph then sits on its own line inside paragraph tags, ready to paste into HTML, and the download is saved as an HTML file."],
          ["Is there a limit on how much text I can make?", "Each run gives up to 100 paragraphs, 500 sentences or 5,000 words. For more, run it again with a different variation number and join the results."],
        ],
      },
    },
    {
      slug: "eeat-checklist", name: "E-E-A-T Checklist", kind: "C",
      lead: "Tick off the experience, expertise, authoritativeness and trust signals on a page and get a to-do list of what is missing.",
      fields: EEAT.map(function (e) { return { id: e[0], label: e[1] + ": " + e[2], type: "checkbox", value: e[4] }; }).concat([
        { id: "ymyl", label: "Topic", type: "select", value: "no", options: [["no", "General topic"], ["yes", "Health, money, legal or safety (Your Money or Your Life)"]] },
      ]),
      run: function (v) {
        var groups = ["Experience", "Expertise", "Authoritativeness", "Trust"], done = EEAT.filter(function (e) { return v[e[0]]; }), todo = EEAT.filter(function (e) { return !v[e[0]]; });
        var per = groups.map(function (g) { var all = EEAT.filter(function (e) { return e[1] === g; }), ok = all.filter(function (e) { return v[e[0]]; }); return { g: g, ok: ok.length, all: all.length }; });
        var score = Math.round(done.length / EEAT.length * 100), trust = per[3], ymyl = v.ymyl === "yes";
        var weakest = per.slice().sort(function (a, b) { return a.ok / a.all - b.ok / b.all; })[0];
        return [
          { stats: [["Checklist score", score + "%", done.length + " of " + EEAT.length + " items"]].concat(per.map(function (p) { return [p.g, p.ok + " of " + p.all]; })) },
          { verdict: trust.ok < trust.all && (ymyl || trust.ok <= trust.all / 2) ? ["bad", "Trust gaps first", "Trust items are unticked. The rater guidelines treat trust as the most important part of E-E-A-T" + (ymyl ? ", and apply the highest standard to health, money, legal and safety topics." : ".")] : score >= 80 ? ["ok", "Most signals in place", todo.length ? "Work through the remaining items below." : "Every item on this checklist is ticked."] : ["warn", "Gaps to close", "The weakest area is " + weakest.g.toLowerCase() + ", with " + weakest.ok + " of " + weakest.all + " items ticked."] },
          { title: "By area", bars: per.map(function (p) { return [p.g, Math.round(p.ok / p.all * 100), p.ok + " of " + p.all]; }) },
          todo.length ? { title: "To do", checks: todo.sort(function (a, b) { return (b[1] === "Trust") - (a[1] === "Trust"); }).map(function (e) { return [e[1] === "Trust" || (ymyl && e[0] === "p4") ? "fail" : "warn", e[1] + ": " + e[2].charAt(0).toLowerCase() + e[2].slice(1) + ".", e[3]]; }) } : null,
          done.length ? { title: "In place", checks: done.map(function (e) { return ["pass", e[1] + ": " + e[2].charAt(0).toLowerCase() + e[2].slice(1) + "."]; }) } : null,
          { note: "This score only counts the boxes you ticked. E-E-A-T is a concept from Google's Search Quality Rater Guidelines, used by human raters to assess results. It is not a score Google calculates for your page and not a direct ranking factor." },
        ];
      },
      guide: {
        about: [
          "E-E-A-T stands for experience, expertise, authoritativeness and trust. It comes from Google's Search Quality Rater Guidelines, the handbook used by the human raters who evaluate search results. Raters do not change rankings directly: their assessments help Google judge whether its systems are surfacing helpful, reliable pages. The guidelines call trust the most important of the four, and they ask for the highest standards on topics that can affect health, finances or safety.",
          "There is no E-E-A-T score inside Google and no tag that sets it. This checklist is a self-assessment: it turns the ideas in the guidelines into concrete things you can see on a page, such as a named author, cited sources, first-hand detail and clear contact information. Tick what is true for your page, and the unticked items become a to-do list with trust items first.",
        ],
        faq: [
          ["Is E-E-A-T a ranking factor?", "Not directly. Google has said there is no single E-E-A-T signal or score. Its ranking systems aim to reward the kind of content the concept describes, using many signals."],
          ["What is the extra E in E-E-A-T?", "Experience. Google added it to the guidelines in December 2022, to recognise content produced by someone who has actually used a product, visited a place or lived through something."],
          ["Does every page need an author bio?", "No. It matters most where readers need to know who is speaking, such as advice, reviews and news. A product page or a tool mainly needs clear information about the business behind it."],
        ],
      },
    },
    {
      slug: "grammar-checker", name: "Grammar Checker", kind: "A", button: "Check text",
      lead: "Check up to 10,000 characters for spelling, grammar and punctuation mistakes, with suggested corrections for each one.",
      fields: [
        { id: "text", label: "Your text", hint: "up to 10,000 characters", type: "textarea", rows: 9, placeholder: "Paste the text you want to check" },
        { id: "language", label: "Language", type: "select", half: true, value: "en-US", options: [["en-US", "English (US)"], ["en-GB", "English (UK)"], ["en-AU", "English (Australia)"], ["en-CA", "English (Canada)"], ["auto", "Detect automatically"], ["de-DE", "German"], ["fr", "French"], ["es", "Spanish"], ["pt-BR", "Portuguese (Brazil)"], ["it", "Italian"], ["nl", "Dutch"]] },
      ],
      test: { text: "This are a sentence with some erors. I has went to the store yesterday and buyed three apple. Their going to love it, its a great oportunity." },
      privacy: "Your text is sent to the LanguageTool public API to be checked. Do not paste confidential text.",
      run: function (v, ctx) {
        var text = v.text.replace(/\r\n?/g, "\n");
        if (!text.trim()) throw new Error("Paste some text to check first.");
        if (text.length > 10000) throw new Error("That is " + fmt(text.length) + " characters. This tool checks up to 10,000 at a time, so split the text.");
        return ctx.up("grammar", {}, { text: text, language: v.language || "en-US" }).then(function (r) {
          if (!r || r.ok === false) return { verdict: ["warn", "Not available", (r && r.error) || "The grammar service did not answer. Try again in a minute."] };
          var ms = r.matches || [], words = PA.words(text).length;
          var kind = function (m) { return m.type === "misspelling" ? "Spelling" : m.type === "typographical" ? "Typography" : m.type === "style" || m.type === "register" || m.type === "locale-violation" ? "Style" : /punctuation/i.test(m.category) ? "Punctuation" : "Grammar"; };
          var byKind = PA.count(ms.map(kind)), byCat = PA.count(ms.map(function (m) { return m.category || "Other"; }));
          var num = function (k) { return ms.filter(function (m) { return kind(m) === k; }).length; };
          var fixed = text, applied = 0;
          ms.slice().sort(function (a, b) { return b.offset - a.offset; }).forEach(function (m, i, a) {
            if (!m.replacements.length || (i && m.offset + m.length > a[i - 1].offset)) return;
            fixed = fixed.slice(0, m.offset) + m.replacements[0] + fixed.slice(m.offset + m.length); applied++;
          });
          var badge = { Spelling: "bad", Grammar: "bad", Punctuation: "warn", Typography: "warn", Style: "warn" };
          return [
            { stats: [["Issues", ms.length], ["Spelling", num("Spelling")], ["Grammar", num("Grammar")], ["Punctuation and typography", num("Punctuation") + num("Typography")], ["Style", num("Style")], ["Words checked", fmt(words)]] },
            { verdict: !ms.length ? ["ok", "No issues found", "The checker found nothing to flag. It cannot judge meaning or facts, so still read the text once."] : ["warn", ms.length + " issue" + (ms.length > 1 ? "s" : "") + " to review", "About " + round1(ms.length / Math.max(words, 1) * 100) + " per 100 words. Each one is a suggestion: accept the ones that are right for your text."] },
            { title: "Issues", csv: "grammar-issues.csv", table: { head: ["Type", "Flagged", "Issue", "Suggestions", "Context"], rows: ms.map(function (m) {
              return [{ badge: badge[kind(m)], text: kind(m) }, text.substr(m.offset, m.length) || "(missing)", m.message, m.replacements.length ? m.replacements.join(" | ") : "No suggestion", m.context];
            }) }, empty: "Nothing was flagged." },
            byCat.length > 1 ? { title: "Issues by category", bars: byCat.map(function (c) { return [c[0], c[1]]; }) } : null,
            applied ? { title: "Text with the first suggestion applied to each issue", code: fixed, download: "corrected.txt" } : null,
            { note: "Checked as " + (r.language || v.language) + " by LanguageTool, an open source grammar checker, through its free public API. The first suggestion is not always the right one, so review the corrected text before using it. The free service has rate limits and may refuse requests at busy times." },
          ];
        });
      },
      checkedOn: "2026-12-20",
      guideUpdated: "December 2026 against LanguageTool's public API documentation and Google Search Central's guidance on helpful content",
      guideSources: [
        { name: "LanguageTool: Public HTTP Proofreading API", url: "https://dev.languagetool.org/public-http-api" },
        { name: "LanguageTool on GitHub", url: "https://github.com/languagetool-org/languagetool" },
        { name: "Google Search Central: Creating helpful, reliable, people-first content", url: "https://developers.google.com/search/docs/fundamentals/creating-helpful-content" },
      ],
      guide: {
        about: [
          "Paste up to 10,000 characters and this tool lists the spelling, grammar, punctuation and style issues it finds. Each row shows the flagged words, an explanation, suggested replacements and the surrounding context. You also get counts by type and category, and a copy of the text with the first suggestion applied to every issue, to review and edit.",
          "The checking is done by [LanguageTool](https://github.com/languagetool-org/languagetool), an open source proofreading engine for more than 25 languages whose core is released under the LGPL, through its free public API. Your text is sent from this site's server to LanguageTool for the check, so do not paste anything confidential.",
          "A rule based checker is strong on typos, agreement errors and commonly confused words. It does not understand what you mean, so it will miss some mistakes and flag some correct sentences.",
        ],
        how: [
          "Paste up to 10,000 characters into Your text. Check a longer document one section at a time.",
          "Choose the Language. English (US) and English (UK) differ on spellings such as color and colour, so pick the variant your readers use.",
          "Press Check text and read the stats row for the number of issues by type.",
          "Work down the Issues table. Each row shows what was flagged, why, and the suggested replacements; accept only the ones that fit.",
          "Treat the corrected text at the bottom as a draft, since it applies the first suggestion to every issue.",
        ],
        sections: [
          {
            h: "What does the grammar checker catch, and what does it miss?",
            p: [
              "The tool's own test text shows both. Checked as US English on 20 December 2026, LanguageTool flagged 8 issues in This are a sentence with some erors. I has went to the store yesterday and buyed three apple. Their going to love it, its a great oportunity. Four were spelling and four grammar.",
            ],
            table: {
              head: ["Flagged", "Type", "First suggestion"],
              rows: [
                ["This", "Grammar", "These"], ["are", "Grammar", "is"], ["erors", "Spelling", "errors"], ["has", "Grammar", "have"],
                ["went", "Grammar", "gone"], ["buyed", "Spelling", "bought"], ["its", "Spelling", "it's"], ["oportunity", "Spelling", "opportunity"],
              ],
            },
            after: [
              "It missed two real mistakes: three apple should be three apples, and Their going should be They're going. Two of its first suggestions also work against each other. This and are were flagged separately, so applying both gives These is a sentence, which is still wrong; the right fix changes only one of them. Likewise, I have gone to the store yesterday swaps one error for an awkward tense, where the right fix is I went.",
              "That is the pattern to expect from any rule based checker: reliable on spelling and simple agreement, weaker when two errors interact or when the right word depends on meaning.",
            ],
          },
          {
            h: "Limits of the free LanguageTool API",
            p: [
              "LanguageTool's [public API documentation](https://dev.languagetool.org/public-http-api) limits each IP address to 20 requests and 75 KB of text a minute, and each request to 20 KB. It describes the service as free, with no guarantees about performance or availability, and says the limits may change at any time. This tool caps each check at 10,000 characters to stay inside the per request limit.",
              "Requests reach LanguageTool from this site's server rather than from your browser, so the per minute limits are shared by everyone using the tool at that moment. If a check comes back as Not available, wait a minute and try again.",
            ],
          },
          {
            h: "Do spelling and grammar mistakes affect SEO?",
            p: [
              "Google's guidance on [creating helpful, reliable, people-first content](https://developers.google.com/search/docs/fundamentals/creating-helpful-content) lists Does the content have any spelling or stylistic issues? among the questions it suggests asking about your own pages. Careless errors are one of the signs readers use to judge whether a page was made with care.",
              "Treat the checker as a proofreading pass before you publish, not as a quality score. A page with no flagged issues can still be thin, and a page with a couple of typos can still be the most useful result for a search.",
              "In SEO copy, watch for suggestions that change brand names, product terms or the exact keyword a page targets. A dictionary does not know them, so the checker may flag them as misspellings that are not wrong.",
            ],
          },
        ],
        faq: [
          ["Is the grammar checker free?", "Yes. It uses LanguageTool's free public API, which allows 20 requests and 75 KB of text a minute per IP address. Requests come from this site's server, so a busy minute can hit that limit; wait and try again."],
          ["Which languages does it support?", "Several English variants plus German, French, Spanish, Portuguese, Italian and Dutch are in the menu, and automatic detection handles other languages LanguageTool supports."],
          ["Is my text private?", "Your text is sent to LanguageTool's public API to be checked, as the note above the tool says. Do not paste confidential or personal information."],
          ["Why did it flag a correct sentence?", "Rules match patterns, not meaning. Names, technical terms, deliberate fragments and informal style are common false alarms. Ignore any suggestion that would change what you meant."],
          ["Should I use the corrected text?", "Only as a draft. It applies the first suggestion to every issue that has one, and on the test text that produced These is a sentence. Review each change before you use it."],
        ],
      },
    },
  ]);

  /* ---------------------------------------------------------------- batch 5 helpers: AI tools with template fallbacks */
  function clean(s, n) { return String(s == null ? "" : s).replace(/\s+/g, " ").trim().slice(0, n || 200); }
  function strs(x) { return Array.isArray(x) ? x.map(function (y) { return clean(y, 400); }).filter(Boolean) : []; }
  function up1(s) { s = String(s || ""); return s.charAt(0).toUpperCase() + s.slice(1); }
  var AI_NOTE = "Written by an AI model from your inputs. It can be wrong or generic, so check every fact and edit it to fit your page before you publish.";
  function guessIntent(kw) {
    kw = lc(kw);
    if (/\b(buy|price|prices|pricing|cheap|deal|discount|coupon|order|hire|quote|near me|for sale|booking|book)\b/.test(kw)) return "transactional";
    if (/\b(best|top|vs|versus|review|reviews|compare|comparison|alternative|alternatives)\b/.test(kw)) return "commercial";
    return "informational";
  }
  function outlineTemplate(topic, kw, aud) {
    var K = up1(kw), forA = aud ? " for " + aud : "";
    return { title: PA.titleCase(topic) + ": A Practical Guide" + (aud ? " for " + PA.titleCase(aud) : ""), sections: [
      { h2: "What is " + kw + "?", h3: ["A short definition", "Why it matters" + forA, "Who it is and is not for"], note: "Answer the main question directly in the first two sentences, then expand." },
      { h2: "How " + kw + " works", h3: ["The main parts", "A simple example", "Key terms explained"], note: "Explain the mechanics in plain words so a newcomer can follow the rest of the page." },
      { h2: "How to get started with " + kw, h3: ["What you need first", "Step by step", "How long it takes and what it costs"], note: "Give numbered steps a reader could follow today. Only state costs and timings you can support." },
      { h2: K + " best practices", h3: ["What works well", "What to prioritise" + forA, "A real example"], note: "Share what you have seen work, with specifics. First-hand detail belongs here." },
      { h2: "Common " + kw + " mistakes to avoid", h3: ["Mistakes beginners make", "How to spot them early", "How to fix them"], note: "Name each mistake, say why it happens and give the fix." },
      { h2: "Tools and resources for " + kw, h3: ["Free options", "Paid options", "How to choose"], note: "List only tools you can describe accurately, and say who each one suits." },
      { h2: "How to measure results", h3: ["What to track", "What good looks like", "When to change approach"], note: "Tell the reader how they will know it is working." },
      { h2: "Frequently asked questions", h3: ["Is " + kw + " worth it?", "How long does " + kw + " take?", "How much does " + kw + " cost?", "What is the best way to learn " + kw + "?"], note: "Short, direct answers of two or three sentences each." },
    ] };
  }
  function outlineMd(o) {
    var L = ["# " + o.title, ""];
    o.sections.forEach(function (s) { L.push("## " + s.h2); if (s.note) L.push("Cover: " + s.note); s.h3.forEach(function (h) { L.push("### " + h); }); L.push(""); });
    return L.join("\n").trim();
  }

  PA.add("content", [
    {
      slug: "blog-title-generator", name: "Blog Title Generator", kind: "AI", button: "Generate titles",
      lead: "Get 12 blog post title ideas for a keyword, across how-to, list, question, comparison and other angles.",
      fields: [
        { id: "keyword", label: "Keyword or topic", type: "text", placeholder: "e.g. container gardening" },
        { id: "audience", label: "Audience", hint: "optional", type: "text", placeholder: "e.g. apartment renters" },
      ],
      test: { keyword: "container gardening", audience: "apartment renters" },
      run: function (v, ctx) {
        var kw = clean(v.keyword, 120), aud = clean(v.audience, 120);
        if (!kw) throw new Error("Enter a keyword or topic first.");
        return ctx.ai("seo_blog_titles", { keyword: kw, audience: aud }).then(function (r) {
          var list = r && Array.isArray(r.titles) ? r.titles.map(function (t) { return t && typeof t === "object" ? { title: clean(t.title, 200), angle: clean(t.angle, 30) || "idea" } : { title: clean(t, 200), angle: "idea" }; }).filter(function (t) { return t.title; }) : [];
          var ai = list.length >= 3;
          if (!ai) {
            var K = PA.titleCase(kw), A = aud ? PA.titleCase(aud) : "";
            list = [
              ["how-to", "How to Get Started With " + K + (A ? ": A Guide for " + A : "")], ["list", "7 " + K + " Tips " + (A ? "for " + A : "That Are Worth Your Time")], ["mistakes", K + " Mistakes to Avoid (and What to Do Instead)"],
              ["comparison", K + " Options Compared: Which One Fits You?"], ["question", "Is " + K + " Worth It? An Honest Look"], ["beginner", K + " for " + (A || "Beginners") + ": Where to Start"],
              ["checklist", "The " + K + " Checklist: Everything to Cover"], ["opinion", "The Case for " + K + " (and When to Skip It)"], ["how-to", K + ": A Step by Step Guide"],
              ["question", "What Is " + K + " and How Does It Work?"], ["list", K + " Examples You Can Learn From"], ["beginner", "A Plain English Guide to " + K],
            ].map(function (t) { return { angle: t[0], title: t[1] }; });
          }
          var over = list.filter(function (t) { return chars(t.title) > 65; }).length;
          return [
            { stats: [["Titles", list.length], ["Angles", PA.uniq(list.map(function (t) { return t.angle; })).length], ["Over 65 characters", over], ["Source", ai ? "AI" : "Templates"]] },
            { title: "Title ideas for \"" + kw + "\"", csv: "blog-titles.csv", table: { head: ["Title", "Angle", "Characters", "Length"], rows: list.map(function (t) { var n = chars(t.title); return [t.title, up1(t.angle), n, { badge: n > 65 ? "warn" : "ok", text: n > 65 ? "Long for search" : "Fits" }]; }) } },
            { title: "Copy all", code: list.map(function (t) { return t.title; }).join("\n"), download: "blog-titles.txt" },
            { note: ai ? AI_NOTE : "These titles come from fixed templates filled in with your keyword, so some will need rewording to read naturally. Treat them as starting points. Numbers such as \"7\" are placeholders: use the real count of items in your post." },
          ];
        });
      },
      guide: {
        about: [
          "Enter the keyword or topic for a post, and optionally who it is for, and this tool returns 12 title ideas across different angles: how-to, list, mistakes to avoid, comparison, question, beginner guide, checklist and opinion. Each title is shown with its length, since titles over about 65 characters tend to be cut off in search results.",
          "When the AI writer is available it writes the titles from your inputs. When it is not, the tool fills proven title patterns with your keyword, and says so. Either way, treat the list as raw material. Pick the angle that matches what your post really delivers, then rewrite the title in your own voice. A title should never promise more than the article contains.",
        ],
        faq: [
          ["How long should a blog post title be?", "About 50 to 60 characters displays fully in most search results. Longer titles are allowed, but the end may be replaced with an ellipsis."],
          ["Should the keyword be in the title?", "Yes, when it reads naturally, and near the start if you can. It tells both readers and search engines what the post is about."],
          ["Is the blog title the same as the title tag?", "Not always. The on-page headline is usually the H1, and the title tag is what search results show. Many sites use the same text for both, but they can differ."],
        ],
      },
    },
    {
      slug: "blog-outline-generator", name: "Blog Outline Generator", kind: "AI", button: "Generate outline",
      lead: "Build a blog post outline for any topic: a working title with H2 sections, H3 subheadings and a note on what each part should cover.",
      fields: [
        { id: "topic", label: "Topic", type: "text", placeholder: "e.g. composting at home" },
        { id: "keyword", label: "Target keyword", hint: "optional", type: "text", half: true, placeholder: "e.g. home composting" },
        { id: "audience", label: "Audience", hint: "optional", type: "text", half: true, placeholder: "e.g. first-time gardeners" },
      ],
      test: { topic: "composting at home", keyword: "home composting", audience: "first-time gardeners" },
      run: function (v, ctx) {
        var topic = clean(v.topic, 150), kw = clean(v.keyword, 120) || topic, aud = clean(v.audience, 120);
        if (!topic) throw new Error("Enter the topic of the post first.");
        return ctx.ai("seo_outline", { topic: topic, keyword: kw, audience: aud }).then(function (r) {
          var o = null;
          if (r && Array.isArray(r.sections)) {
            var secs = r.sections.map(function (s) { return s && typeof s === "object" ? { h2: clean(s.h2, 200), h3: strs(s.h3), note: clean(s.note, 400) } : null; }).filter(function (s) { return s && s.h2; });
            if (secs.length >= 3) o = { title: clean(r.title, 200) || PA.titleCase(topic), sections: secs };
          }
          var ai = !!o;
          if (!o) o = outlineTemplate(topic, lc(kw), aud);
          var h3 = o.sections.reduce(function (a, s) { return a + s.h3.length; }, 0);
          return [
            { stats: [["H2 sections", o.sections.length], ["H3 subheadings", h3], ["Title length", chars(o.title) + " characters"], ["Source", ai ? "AI" : "Template"]] },
            ai ? null : { verdict: ["warn", "Template outline", "The AI writer is not available right now, so this is a standard structure filled in with your topic. Rename, reorder and delete sections until it fits what you want to say."] },
            { title: "Outline", code: outlineMd(o), download: "outline.md" },
            { title: "Section by section", table: { head: ["H2 section", "H3 subheadings", "What to cover"], rows: o.sections.map(function (s) { return [s.h2, s.h3.join(" | "), s.note]; }) } },
            { note: ai ? AI_NOTE : "A template cannot know your subject. Check that each heading makes sense for \"" + topic + "\", and compare the structure with the pages that already rank for your keyword before you write." },
          ];
        });
      },
      guide: {
        about: [
          "An outline is the list of headings a post will have, decided before any paragraphs are written. This tool builds one from your topic, target keyword and audience: a working title, a set of H2 sections in reading order, H3 subheadings under each, and a one line note on what the section needs to cover. It puts a direct answer near the top and a questions section at the end, and the outline downloads as Markdown.",
          "When the AI writer is available, it writes the outline for your inputs. When it is not, you get a standard article structure with your topic filled in, clearly labelled as a template. In both cases the outline is a draft plan. The value of the finished post comes from what you know that the outline cannot: your examples, your data and your experience.",
        ],
        faq: [
          ["How many sections should a blog post have?", "Enough to cover the topic and no more. Five to eight H2 sections suits most guides. A short answer post may need only two or three."],
          ["Why put the answer near the top?", "Most readers want the answer before the background. A direct answer early also gives search engines and AI answer tools a clear passage to quote."],
          ["Can I use the outline as it is?", "Use it as a starting point. Check it against what searchers want, remove sections you cannot write well, and add the angles only you can cover."],
        ],
      },
    },
    {
      slug: "faq-generator", name: "FAQ Generator", kind: "AI", button: "Generate FAQ",
      lead: "Generate frequently asked questions for a page topic, phrased the way people search, with answers to edit.",
      fields: [
        { id: "topic", label: "Page topic", type: "text", placeholder: "e.g. solar panel installation" },
        { id: "audience", label: "Audience", hint: "optional", type: "text", placeholder: "e.g. homeowners" },
      ],
      test: { topic: "solar panel installation", audience: "homeowners" },
      run: function (v, ctx) {
        var topic = clean(v.topic, 150), aud = clean(v.audience, 120);
        if (!topic) throw new Error("Enter the topic of the page first.");
        return ctx.ai("seo_faq", { topic: topic, audience: aud }).then(function (r) {
          var list = r && Array.isArray(r.faq) ? r.faq.map(function (f) { return f && typeof f === "object" ? { q: clean(f.q, 300), a: clean(f.a, 1200) } : null; }).filter(function (f) { return f && f.q && f.a; }) : [];
          var ai = list.length >= 3, t = lc(topic), who = aud ? " for " + lc(aud) : "";
          if (!ai) list = [
            ["What is " + t + "?", "Define " + t + " in one plain sentence, then say what it is used for."],
            ["How does " + t + " work?", "Describe the process in two or three steps, in the order they happen."],
            ["How much does " + t + " cost?", "Give your real price or price range and say what changes it. If you cannot give a figure, say what the cost depends on."],
            ["How long does " + t + " take?", "Give a typical time frame and the main things that make it shorter or longer."],
            ["Is " + t + " worth it" + who + "?", "Give a direct yes, no or it depends, then the one or two conditions that decide it."],
            ["What are the benefits of " + t + "?", "Name the two or three benefits that matter most" + who + ", with a specific example."],
            ["What are the downsides or risks of " + t + "?", "Be honest about limits and who it does not suit. This builds trust."],
            ["How do I get started with " + t + "?", "Give the first step a reader can take today and link to the page where they can take it."],
          ].map(function (f) { return { q: f[0], a: "[Write 2 to 3 sentences. " + f[1] + "]" }; });
          var blocks = [
            { stats: [["Questions", list.length], ["Average answer", ai ? Math.round(list.reduce(function (a, f) { return a + PA.words(f.a).length; }, 0) / list.length) + " words" : "Not written yet"], ["Source", ai ? "AI" : "Template"]] },
            ai ? null : { verdict: ["warn", "Template questions", "The AI writer is not available right now. These are common question patterns filled in with your topic, and each answer is a writing prompt in square brackets for you to replace."] },
            { title: "Questions and answers", csv: "faq.csv", table: { head: ["Question", ai ? "Answer" : "What to write"], rows: list.map(function (f) { return [f.q, f.a]; }) } },
            { title: "HTML", code: list.map(function (f) { return "<h3>" + esc(f.q) + "</h3>\n<p>" + esc(f.a) + "</p>"; }).join("\n\n"), download: "faq.html", mime: "text/html" },
          ];
          if (ai) blocks.push({ title: "FAQPage structured data", code: JSON.stringify({ "@context": "https://schema.org", "@type": "FAQPage", mainEntity: list.map(function (f) { return { "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } }; }) }, null, 2), download: "faq-schema.json", mime: "application/json" });
          blocks.push({ note: (ai ? AI_NOTE + " Add the structured data only if the same questions and answers are visible on the page. Google removed FAQ rich results from Google Search on May 7, 2026, so do not expect them; the markup is still valid schema.org vocabulary." : "Some of these patterns will not suit your topic: delete those and add the questions your customers really ask. Your support inbox, sales calls and the People also ask box in Google are better sources than any template.") });
          return blocks;
        });
      },
      checkedOn: "2026-12-20",
      guideUpdated: "December 2026 against Google Search Central's documentation updates and its general structured data guidelines",
      guideSources: [
        { name: "Google Search Central: Latest documentation updates (FAQ rich result, May and June 2026)", url: "https://developers.google.com/search/updates" },
        { name: "Google Search Central: General structured data guidelines", url: "https://developers.google.com/search/docs/appearance/structured-data/sd-policies" },
      ],
      guide: {
        about: [
          "A good FAQ section answers the questions people have just before they decide, in the words they would use to search. Enter your page topic and audience and this tool returns eight questions with answers, as a table, as HTML headings and paragraphs ready to paste, and, for AI written answers, as FAQPage structured data.",
          "When the AI writer is available it writes both questions and answers, and is told to say what a fact depends on instead of inventing figures. When it is not, the tool fills common question patterns with your topic and gives a writing prompt for each answer, labelled as a template. Either way you must check the answers: prices, timings and policies have to be yours and have to be true.",
        ],
        how: [
          "Enter the page topic, such as solar panel installation, and optionally the audience, such as homeowners.",
          "Press Generate FAQ. The stats row says whether the questions came from the AI writer or from the built in template.",
          "Edit every answer: replace each template prompt in square brackets with two or three sentences of your own, or check each AI answer against your real prices, timings and policies.",
          "Delete questions that do not fit, add the ones your customers really ask, then paste the HTML into the page.",
          "Add the FAQPage structured data only for answers you have checked, and only if the same questions and answers are visible on the page.",
        ],
        sections: [
          {
            h: "Where should FAQ questions come from?",
            p: [
              "A template or an AI can only guess at common question shapes. The questions worth answering are the ones real people ask, and the best sources are your own: the support inbox, sales calls, live chat logs, reviews and what customers ask in person. The People also ask box in Google results and the autocomplete suggestions for your topic show how people phrase those questions when they search.",
              "Use the generator as a checklist of question types you may have missed: what it is, how it works, cost, time, whether it is worth it, benefits, risks and how to start. Keep only the questions a reader of that page would really have. For the topic solar panel installation and the audience homeowners, the template returns these eight:",
            ],
            table: {
              head: ["Question", "What the template asks you to write"],
              rows: [
                ["What is solar panel installation?", "Define it in one plain sentence, then say what it is used for."],
                ["How does solar panel installation work?", "Describe the process in two or three steps, in the order they happen."],
                ["How much does solar panel installation cost?", "Give your real price or range and what changes it, or what the cost depends on."],
                ["How long does solar panel installation take?", "Give a typical time frame and what makes it shorter or longer."],
                ["Is solar panel installation worth it for homeowners?", "Give a direct yes, no or it depends, then the conditions that decide it."],
                ["What are the benefits of solar panel installation?", "Name the two or three benefits that matter most for homeowners, with an example."],
                ["What are the downsides or risks of solar panel installation?", "Be honest about limits and who it does not suit."],
                ["How do I get started with solar panel installation?", "Give the first step a reader can take today and link to where they can take it."],
              ],
            },
          },
          {
            h: "Does FAQ schema still produce rich results?",
            p: [
              "No. Google's [documentation updates page](https://developers.google.com/search/updates) recorded in May 2026 that the FAQ rich result would no longer appear in Google Search starting May 7, 2026. A June 2026 entry says the documentation for the feature was removed because it is no longer shown in Google Search results.",
              "FAQPage is still valid schema.org vocabulary, and it still describes a page's questions and answers to any system that reads structured data. If you add it, follow Google's [general structured data guidelines](https://developers.google.com/search/docs/appearance/structured-data/sd-policies), which say: \"Don't mark up content that is not visible to readers of the page.\" The questions and answers in the markup should match the ones on the page.",
              "That is why the tool offers structured data only for AI written answers and never for template prompts. Markup full of placeholder text would describe content that no reader can see.",
            ],
          },
          {
            h: "What makes a good FAQ answer?",
            p: [
              "Start with the answer itself: yes, no, a number or a short definition, then give the one or two facts that support it. Two or three sentences is enough for most questions. If an answer needs more, it probably deserves its own section of the page rather than a place in the FAQ.",
              "Never invent figures. Prices, timescales, guarantees and policies must be yours and must be current. Where the honest answer is that it depends, say what it depends on, as the template prompt for cost suggests, and link to the page where the reader can get a real quote or check the details.",
              "Keep the FAQ near the end of the page, after the main content, unless one question is the main reason people arrive. In that case answer it near the top, in the body of the page, and leave the follow up questions for the FAQ.",
            ],
          },
        ],
        faq: [
          ["How many questions should an FAQ have?", "Five to ten well chosen questions is plenty for most pages. Answer the ones that come up repeatedly and leave out filler."],
          ["Does FAQ schema still give rich results?", "No. Google stopped showing FAQ rich results in Google Search from May 7, 2026, for every site. The markup is still valid and can help machines read the page."],
          ["Where should the FAQ go on the page?", "Usually near the end, after the main content. If one question is the main reason people visit, answer it at the top instead of hiding it in the FAQ."],
          ["Why did I get template questions instead of AI answers?", "The AI writer is used only when it is available. When it is not, the tool fills eight common question patterns with your topic and gives a writing prompt in square brackets for each answer, and the stats row shows Template as the source."],
          ["Can I publish the AI answers as they are?", "No. Read every answer and check each fact against your own business. The AI is told to say what a fact depends on instead of inventing figures, but it does not know your prices, service area or policies."],
        ],
      },
    },
    {
      slug: "content-brief-generator", name: "Content Brief Generator", kind: "AI", button: "Generate brief",
      lead: "Create a content brief for a writer: search intent, audience, angle, headings, terms to cover, questions to answer and links to include.",
      fields: [
        { id: "topic", label: "Topic", type: "text", placeholder: "e.g. choosing a standing desk" },
        { id: "keyword", label: "Target keyword", type: "text", half: true, placeholder: "e.g. best standing desk" },
        { id: "audience", label: "Audience", hint: "optional", type: "text", half: true, placeholder: "e.g. remote workers" },
        { id: "goal", label: "Goal of the page", type: "select", half: true, value: "inform", options: [["inform", "Inform and build trust"], ["compare", "Help readers compare options"], ["leads", "Generate enquiries or sign-ups"], ["sell", "Sell a product or service"]] },
      ],
      test: { topic: "choosing a standing desk", keyword: "best standing desk", audience: "remote workers", goal: "compare" },
      run: function (v, ctx) {
        var topic = clean(v.topic, 150), kw = clean(v.keyword, 120) || topic, aud = clean(v.audience, 120);
        var goals = { inform: "inform readers and build trust", compare: "help readers compare options and choose", leads: "generate enquiries or sign-ups", sell: "sell a product or service" }, goal = goals[v.goal] || goals.inform;
        if (!topic) throw new Error("Enter the topic of the page first.");
        return ctx.ai("seo_brief", { topic: topic, keyword: kw, audience: aud, goal: goal }).then(function (r) {
          var b = null;
          if (r && typeof r === "object" && strs(r.headings).length >= 3) b = { intent: clean(r.intent, 400), audience: clean(r.audience, 400), angle: clean(r.angle, 500), title: clean(r.title, 200), headings: strs(r.headings), terms: strs(r.terms), questions: strs(r.questions), links: strs(r.links), wordCount: Math.round(PA.num(r.wordCount, 0)) };
          var ai = !!b;
          if (!b) {
            var k = lc(kw), t = lc(topic), kind = guessIntent(k), base = PA.uniq(PA.words(k).filter(function (w) { return !PA.STOP[w] && w.length > 2 && !/^(best|top|vs|versus|review|reviews|buy|cheap|price|pricing)$/.test(w); })).join(" ") || k;
            var o = outlineTemplate(topic, base, aud);
            b = {
              intent: kind === "transactional" ? "The searcher is ready to act and wants price, availability and a clear way to buy or book." : kind === "commercial" ? "The searcher is comparing options before deciding and wants criteria, honest pros and cons and a recommendation." : "The searcher wants to understand " + t + " and how to do it, explained clearly from the start.",
              audience: aud ? up1(aud) + ". Describe what they already know, what they are worried about and what they want to be able to do after reading." : "Not specified. Decide who the reader is before writing: their level of knowledge changes every section.",
              angle: "Open with a direct answer, then add what the ranking pages lack: first-hand experience, your own data or photos, and specific examples" + (aud ? " for " + lc(aud) : "") + ".",
              title: kind === "commercial" ? "Best " + PA.titleCase(base) + ": How to Choose" + (aud ? " for " + PA.titleCase(aud) : "") : kind === "transactional" ? PA.titleCase(base) + ": Prices, Options and How to Order" : o.title,
              headings: kind === "commercial" ? ["Our pick in brief", "How we compared the options", "What to look for in " + base, "The options compared", "Best " + base + " for different needs", "Costs and what affects them", "Common mistakes when choosing", "Frequently asked questions"] : kind === "transactional" ? ["What you get", "Prices and what affects them", "How it works, step by step", "Who it suits", "Proof: reviews, examples or results", "Guarantees, delivery and returns", "Frequently asked questions"] : o.sections.map(function (s) { return up1(s.h2); }),
              terms: PA.uniq([k, base, base + " examples", base + " cost", base + " benefits", "how to choose " + base, base + " for beginners", "types of " + base, base + " mistakes", base + " tips", base + " vs alternatives", "best " + base].concat(aud ? [base + " for " + lc(aud)] : [])),
              questions: ["What is " + base + "?", "How does " + base + " work?", "How much does " + base + " cost?", "Is " + base + " worth it" + (aud ? " for " + lc(aud) : "") + "?", "What should I look for in " + base + "?", "What are common " + base + " mistakes?"],
              links: ["Your main product, service or category page for " + base, "A related guide on your site that covers one subtopic in depth", "A primary source for any statistic or factual claim, such as an official body or original study", "A definition or reference page for specialist terms", kind === "informational" ? "A next-step page, such as a checklist, tool or contact page" : "Independent reviews or test results that support your recommendation"],
              wordCount: kind === "transactional" ? 800 : kind === "commercial" ? 1800 : 1500,
            };
          }
          var md = ["# Content brief: " + topic, "", "Target keyword: " + kw, "Goal: " + up1(goal), "Suggested length: about " + fmt(b.wordCount || 1500) + " words", "", "## Search intent", b.intent || "Not stated.", "", "## Reader", b.audience || "Not stated.", "", "## Angle", b.angle || "Not stated.", "", "## Working title", b.title || PA.titleCase(topic), "", "## Headings"].concat(b.headings.map(function (h, i) { return (i + 1) + ". " + h; }), ["", "## Terms and entities to cover"], b.terms.map(function (x) { return "- " + x; }), ["", "## Questions to answer"], b.questions.map(function (x) { return "- " + x; }), ["", "## Pages worth linking to"], b.links.map(function (x) { return "- " + x; })).join("\n");
          return [
            { stats: [["Suggested length", fmt(b.wordCount || 1500) + " words"], ["Headings", b.headings.length], ["Terms", b.terms.length], ["Questions", b.questions.length], ["Source", ai ? "AI" : "Template"]] },
            ai ? null : { verdict: ["warn", "Template brief", "The AI writer is not available right now, so this brief is built from patterns and your inputs. The intent is a guess from the wording of the keyword, and the terms are common modifiers, not researched keywords. Edit before you send it to a writer."] },
            { title: "Brief", code: md, download: "content-brief.md" },
            { title: "At a glance", checks: [["info", "Intent: " + (b.intent || "not stated")], ["info", "Reader: " + (b.audience || "not stated")], ["info", "Angle: " + (b.angle || "not stated")], ["info", "Working title: " + (b.title || PA.titleCase(topic))]] },
            { note: (ai ? AI_NOTE : "A template cannot see the search results.") + " Before writing, search the keyword yourself: confirm the intent from the pages that rank, note what they all cover, and adjust the length to match. The suggested word count is a starting point, not a target that search engines reward." },
          ];
        });
      },
      guide: {
        about: [
          "A content brief tells a writer what a page is for before they start: who will read it, what they are trying to do, the angle that makes the page worth publishing, the headings to cover, the terms and questions to include, and the kinds of pages to link to. This tool drafts one from your topic, keyword, audience and goal, and downloads it as Markdown.",
          "When the AI writer is available it writes the brief from your inputs. When it is not, the tool builds one from patterns: it guesses the intent from the wording of the keyword, picks a matching heading structure and lists common keyword modifiers, and labels the result as a template. Neither version looks at live search results or search volumes, so check the brief against the pages that rank today.",
        ],
        faq: [
          ["What should a content brief include?", "At minimum: the target keyword, search intent, the reader, the angle, a heading outline, questions to answer, sources or links to use and a rough length. Add tone and a deadline if you work with freelancers."],
          ["How is search intent decided?", "By looking at what ranks. If the results are guides, the intent is informational. If they are comparisons or product pages, people want to choose or buy. Wording such as best, vs or price is a useful first clue."],
          ["Is the suggested word count a rule?", "No. It is a rough starting point. The right length is whatever covers the topic for that reader, and the pages that already rank show what depth is expected."],
        ],
      },
    },
  ]);
})(typeof module === "object" && module.exports ? require("../kit.js") : window.PA);
