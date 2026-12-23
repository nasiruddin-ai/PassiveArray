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
  var FILLER = setOf("not never also always often usually already just still really very quite rarely sometimes now then even only ever being been");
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
      if (IRREG[c] || (/ed$/.test(c) && c.length > 3 && !NOT_PART[c])) { hits.push(w.slice(i, j + 1).join(" ")); i = j; }
    }
    return hits;
  }
  var TRANSITIONS = ("accordingly|additionally|afterwards|all in all|also|although|as a result|as long as|as soon as|as well as|at first|at last|at the same time|because|before long|besides|but|by contrast|consequently|conversely|despite|due to|especially|even if|even so|even though|eventually|finally|first of all|firstly|for example|for instance|for this reason|furthermore|hence|however|if|in addition|in brief|in conclusion|in contrast|in fact|in general|in other words|in particular|in short|in summary|in the end|in the meantime|indeed|instead|lastly|likewise|meanwhile|moreover|namely|nevertheless|nonetheless|on the contrary|on the other hand|on the whole|otherwise|overall|secondly|similarly|since|so|specifically|subsequently|such as|that is|then|therefore|thirdly|though|thus|to begin with|to conclude|to sum up|to summarise|to summarize|ultimately|unless|until|whereas|while|yet").split("|").sort(function (a, b) { return b.length - a.length; });
  var TRANS_RE = new RegExp("(?:^|[^\\p{L}\\p{N}'’])(" + TRANSITIONS.map(function (t) { return t.replace(/ /g, "\\s+"); }).join("|") + ")(?![\\p{L}\\p{N}'’])", "iu");
  function transitionIn(sentence) { var m = String(sentence).match(TRANS_RE); return m ? m[1].toLowerCase().replace(/\s+/g, " ") : ""; }

  PA.add("content", [
    {
      slug: "word-counter", name: "Word Counter", kind: "C",
      lead: "Count words, characters, sentences and paragraphs as you type, with reading and speaking time and the most used words. Free, private, no sign-up.",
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
      guideUpdated: "December 2026 against Google Search Central documentation on creating helpful, reliable, people-first content and Brysbaert's 2019 meta-analysis of reading rate",
      guide: {
        about: [
          "The Word Counter is a free Passive Array tool, with no sign-up, that counts the words, characters, sentences and paragraphs in any text you paste or type. The totals update as you type, with no button to press. Counting runs in your browser, so drafts, client copy and anything under embargo never leave your device.",
          "The first row of results gives the totals most briefs ask for: Words, Characters, Characters without spaces, Sentences and Paragraphs. A second row adds unique words, average words per sentence, average word length, a reading time at 230 words a minute and a speaking time at 130 words a minute, so a 1,000-word text shows 4 min 21 sec to read and 7 min 42 sec to say aloud.",
          "Under the totals, a bar chart ranks up to 12 of the most used words, leaving out everyday words such as the, and or of, words of one or two letters, and plain numbers. A closing note names the five longest words in the text.",
        ],
        how: [
          "Paste your text into the Your text box or type straight into it. The box opens with sample text so you can see the results; select it all and delete it first.",
          "Read the first row for the totals: Words, Characters, Characters without spaces, Sentences and Paragraphs.",
          "Use the second row for pace and rhythm. A high Words per sentence figure suggests some sentences need splitting, and the reading and speaking times tell you whether a script fits its slot.",
          "Scan Most used words for terms you have leaned on too often, or for a key term you meant to use and did not.",
          "Edit in the box, watch the counts change, then copy the text back to your editor once it is the length you need.",
        ],
        sections: [
          {
            h: "How does the Word Counter count words, sentences and paragraphs?",
            p: [
              "The Word Counter counts a word as an unbroken run of letters or digits. Hyphenated words and contractions count once, so well-known and don't are one word each. Numbers count as words too, but a decimal such as 3.5 splits at the point and counts as two, and a web address such as example.com/page counts as three. Letters in any script are recognised, because the tool matches Unicode letters rather than only A to Z. Languages written without spaces between words, such as Chinese and Japanese, are not split into words, though: each unbroken run of characters counts as one.",
              "The Word Counter counts characters by Unicode code point, so spaces, line breaks and punctuation all add to the total. Characters without spaces drops every kind of white space, tabs and line breaks included. Most letters and symbols are a single code point, but some emoji, such as flags, are built from several and add more than one each.",
              "A new sentence starts after a full stop, question mark, exclamation mark or ellipsis when the next word begins with a capital letter, a digit, a quotation mark or a bracket. An abbreviation such as e.g. followed by a lower-case word therefore does not split a sentence, while Dr. followed by a name does, so the sentence count can run slightly high in text full of titles. Line breaks do not end a sentence, so a heading or list item without a full stop is joined to the sentence after it, and the count runs low in text full of headings.",
              "A paragraph is any line that contains text. Blank lines are ignored, but a single line break starts a new paragraph, so text pasted from a PDF with a break at the end of every line shows far more paragraphs than it really has. Join those lines first if the paragraph count matters.",
            ],
          },
          {
            h: "Does word count matter for SEO?",
            p: [
              "No. Google's Search Central guidance on creating helpful content says Google has no preferred word count, and it lists writing to a particular word count, because you have heard Google prefers one, among the signs of content made for search engines rather than people. No number of words earns a page a better position in search. Write until the reader's question is answered, then stop.",
              "Word limits still matter in plenty of places: essays and coursework, journal abstracts, grant applications, press releases, ad copy and form fields. Check which count a brief means, since some limits are set in characters, with or without spaces, which is why both figures are shown here.",
              "On your own site, treat the count as a check rather than a goal. A page much shorter than others covering the same topic may be missing something readers need; one much longer may be padded. To compare live pages across a site, the Thin Content Checker counts the main-content words on up to 30 URLs and flags those under a threshold you choose.",
            ],
          },
          {
            h: "When should you use another tool instead of the Word Counter?",
            p: [
              "Use the Word Counter for the overall shape of a text you can paste: how long it is, how it divides into sentences and paragraphs, and which words dominate. The Word Counter does not estimate a page count, because the words on a page depend on font, size, spacing and margins, and it does not check spelling or grammar.",
              "Switch to another free Passive Array tool when the job is narrower:",
            ],
            list: [
              "Character Counter, for short text that has to fit a limit. It compares your count with the limits for title tags, meta descriptions, ads, social posts and SMS.",
              "Reading Time Calculator, when 230 and 130 words a minute do not suit your audience. It lets you set both speeds yourself and times the same text at slower and faster paces, from careful reading to fast speech.",
              "Web Page Word Counter, for a page that is already live. It counts the words at a URL, with main content and full page totals, so you do not have to copy and paste.",
            ],
          },
        ],
        faq: [
          ["Do spaces count as characters?", "Yes, in the Characters figure, which counts every space and line break. The Word Counter also shows Characters without spaces, which leaves out all white space, for briefs that set a limit that way."],
          ["How is reading time worked out?", "The Word Counter divides the word count by 230 words a minute for reading time and by 130 words a minute for speaking time. The 230 figure sits just under the 238 words a minute that Marc Brysbaert's 2019 meta-analysis of 190 studies found for adults silently reading English non-fiction, and 260 for fiction. At these speeds, 500 words take about 2 min 10 sec to read and 3 min 51 sec to say, and 2,000 words about 8 min 42 sec and 15 min 23 sec. Both are estimates, and the Reading Time Calculator lets you change the speeds."],
          ["Is there a best word count for SEO?", "No. Google's Search Central guidance on helpful content says Google does not have a preferred word count. The right length is whatever answers the question fully without padding."],
          ["Why is my count different from my word processor?", "Every program decides for itself what a word is, and the differences usually come from hyphens, slashes, numbers, web addresses and symbols. The Word Counter counts hyphenated words and contractions as one and splits at any other character that is not a letter or digit, so example.com counts as two words here. When a limit is strict, check with the program the person setting it will use."],
          ["Why are some words missing from Most used words?", "The Most used words list skips common words such as the, and, of and is, words shorter than three letters, and numbers on their own. It shows at most 12 words and counts them in lower case, so Search and search are treated as the same word."],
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
          { note: "Each emoji or accented letter is counted as one character. Some platforms count differently: X counts every link as 23 characters and most emoji as 2, and an SMS with emoji or non-Latin letters holds 70 characters, not 160. Limits change, so check the platform when a few characters matter." },
        ];
      },
      guideUpdated: "December 2026 against Google Search Central's title link and snippet documentation and each platform's own help or developer pages",
      guide: {
        about: [
          "The Character Counter is a free Passive Array tool, with no sign-up, that counts the characters in any text you paste or type and checks the count against 11 common limits, from title tags and meta descriptions to Google Ads, X posts, SMS, Instagram captions and YouTube descriptions. The counts update as you type, with no button to press, and everything runs in your browser, so nothing you type is sent anywhere.",
          "The first row of results gives five figures: Characters, Without spaces, Words, Lines and Size in UTF-8, the number of bytes the text takes up when saved or sent as UTF-8. Below it, the Common limits table lists each limit with the characters left, a Fits or Over by badge, and the kind of limit.",
          "The Common limits table mixes two kinds of limit and labels them. A hard limit is enforced by the platform, which refuses or cuts longer text: Google Ads headlines and descriptions, YouTube titles and descriptions, Instagram captions, LinkedIn posts and Pinterest pin descriptions. A guide is a convention rather than a rule: 60 characters for a title tag and 160 for a meta description, because Google truncates both to fit the screen rather than at a fixed count. The X post row applies to standard accounts and the SMS row to a single message in the GSM alphabet.",
        ],
        how: [
          "Paste or type your text into the Your text box. The box opens with a sample sentence; select it all and delete it first.",
          "Read Characters for the total, or Without spaces if a brief sets its limit that way.",
          "Find your platform in the Common limits table. Left shows how many characters remain, and a red Over by badge shows how many to cut.",
          "Check the Kind of limit column: cut text that is over a hard limit, and treat a guide as a target for search snippets rather than a rule.",
          "Edit in the box until the row you need shows Fits, then copy the text back to where it will be published.",
        ],
        sections: [
          {
            h: "What does the Character Counter show for its sample text?",
            p: ["The Character Counter's sample sentence, Count characters as you type and see at a glance whether your text fits a title tag, a meta description, a social post or an ad headline., gives 137 characters, 111 without spaces, 27 words, 1 line and 137 B in UTF-8. Against the Common limits table:"],
            list: [
              "Over: title tag by 77, Google Ads headline by 107, Google Ads description by 47 and YouTube title by 37.",
              "Fits: meta description with 23 left, X post with 143 left, a single SMS with 23 left, Pinterest pin description with 363 left, and the Instagram caption, LinkedIn post and YouTube description with thousands left.",
            ],
          },
          {
            h: "How does the Character Counter count characters?",
            p: [
              "The Character Counter counts Unicode code points, so every letter, digit, space, line break and punctuation mark adds one. An accented letter typed as one character, such as é, counts as one. Some emoji are built from several code points and count as more: a flag counts as 2, and an emoji with a skin tone, such as a thumbs up, counts as 2 as well.",
              "Without spaces leaves out every kind of white space, tabs and line breaks included. Words counts unbroken runs of letters or digits, with hyphenated words and contractions such as well-known and don't counted once. Lines counts every line, blank ones too, so a line break at the very end adds a line.",
              "Size in UTF-8 counts bytes: 1 for each basic Latin letter, digit or space, 2 for most accented letters, 3 for most Chinese, Japanese and Korean characters and symbols such as the euro sign, and 4 for most emoji. Sizes from 1,024 bytes up are shown in KB.",
            ],
          },
          {
            h: "Why do X, Google Ads and SMS count differently from the Character Counter?",
            p: [
              "Some platforms weight characters instead of counting each one once, so their counter can disagree with the Character Counter even when both are right.",
            ],
            list: [
              "X: X's developer documentation says posts can contain up to 280 characters, every link counts as 23 characters whatever its length, every emoji counts as 2, and Chinese, Japanese and Korean characters count as 2.",
              "Google Ads: Google Ads Help gives responsive search ads up to 30 characters per headline and 90 per description, and each character in double-width languages such as Chinese, Japanese and Korean counts as 2 toward those limits.",
              "SMS: a single message holds 160 characters only when every character is in the GSM-7 alphabet. One emoji, smart quote or non-Latin letter switches the message to UCS-2, which holds 70 characters, and longer messages are split into parts of 153 or 67 characters (Twilio documentation).",
            ],
          },
          {
            h: "Are the character limits in the table current?",
            p: [
              "Most limits in the Character Counter's table match the platforms' own documentation as of December 2026. YouTube Help gives video titles up to 100 characters and descriptions up to 5,000. LinkedIn Help says posts can contain up to 3,000 characters. Meta's Instagram Graph API reference sets a 2,200 character maximum for captions. The Google Ads and X figures are covered in the section above.",
              "The Pinterest row is stricter than Pinterest itself. The table uses 500 characters for a pin description, while Pinterest's Pin specs page says a description can be up to 800 characters, so text between 501 and 800 characters is marked Over but Pinterest accepts it.",
              "The title tag and meta description rows are guides. Google Search Central says there is no limit on how long a title element or a meta description can be, and that Google truncates title links and snippets as needed, typically to fit the device width. Google also writes snippets mainly from the page content and uses the meta description only sometimes, so a description that fits is not always the one shown.",
            ],
          },
          {
            h: "What are the limits of the Character Counter?",
            p: ["The Character Counter counts text exactly as typed. Its limits:"],
            list: [
              "One count for every platform. The table compares the same plain count with every limit, so a post full of links or emoji can fit here and still be over on X, and Chinese, Japanese or Korean ad text uses Google Ads limits twice as fast.",
              "No SMS encoding check. The SMS row assumes the GSM alphabet; if the text has an emoji or a non-Latin letter, the real single-message limit is 70.",
              "Characters, not pixels. Title tags and meta descriptions are cut by width, so for search snippets use the Title Tag Length Checker and the Meta Description Length Checker, which estimate pixel width.",
              "Limits change. Platforms raise and lower limits, and paid tiers can differ, so check the platform when a few characters matter.",
            ],
          },
        ],
        faq: [
          ["Is a space a character?", "Yes. Spaces, line breaks and punctuation all count as characters on nearly every platform, and the Character Counter includes them in Characters. Without spaces leaves out all white space, for briefs that set a limit that way."],
          ["How many characters should a meta description be?", "Google sets no limit: Google Search Central says there is no limit on how long a meta description can be, but snippets are truncated to fit the device width. The Character Counter uses 160 characters as its guide, with about 120 on mobile, and Google often writes its own snippet from the page content anyway."],
          ["How many characters fit in one text message?", "160 characters, if every character is in the GSM-7 alphabet. One emoji or non-Latin letter switches the whole message to UCS-2, which holds 70, and longer messages are split into parts of 153 or 67 characters, each counted as a message."],
          ["Why does X show a different count from the Character Counter?", "X weights characters. X's documentation says every link counts as 23 characters, and every emoji and every Chinese, Japanese or Korean character counts as 2. The Character Counter counts each code point once, so a flag shows as 2 in both, but a link or a single-code-point emoji does not."],
          ["Is my text stored or sent anywhere?", "No. The Character Counter runs entirely in your browser, and nothing you type or paste is sent to a server or stored."],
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
      guideUpdated: "December 2026 against the tool's word count and speeds and Brysbaert's 2019 reading rate meta-analysis",
      guide: {
        about: [
          "The Reading Time Calculator is a free Passive Array tool, with no sign-up, that estimates how long a text takes to read silently and how long it takes to say out loud. It counts the words in the text you paste and divides the count by a reading speed and by a speaking speed, both in words per minute (wpm). The default speeds are 230 wpm for silent reading and 130 wpm for speech, and you can change both. The calculation runs in your browser, so the text is not uploaded.",
          "The Reading Time Calculator's formula is: time in seconds equals the word count divided by the speed, times 60, rounded to the nearest second. A 1,000 word article takes 4 min 21 sec to read at 230 wpm and 7 min 42 sec to say aloud at 130 wpm.",
          "A word is any run of letters or digits, and words joined by an apostrophe or a hyphen count as one, so don't and well-known are one word each. Any other character splits a word, so 3.5, 2,000 and example.com count as two words each.",
          "The result shows four figures: Words; Reading time, at your reading speed; Speaking time, at your speaking speed; and Label for a blog post, the reading time rounded to the nearest whole minute with a minimum of 1 min read. An At other speeds table then times the same text at six fixed paces: 150, 230 and 350 wpm for reading, and 110, 130 and 160 wpm for speech.",
        ],
        how: [
          "Paste your article, script or speech into the box. The box opens with a 137 word sample text; select it all and delete it first.",
          "Set the Reading speed, from 50 to 1,000 wpm, and the Speaking speed, from 50 to 400 wpm, or keep the defaults of 230 and 130.",
          "Read the Reading time and Speaking time figures, which update as you type, and copy the Label for a blog post if your articles show a min read line.",
          "Check the At other speeds table to see the likely range for slower and faster readers and speakers.",
        ],
        sections: [
          {
            h: "What reading speed does the Reading Time Calculator use, and where does it come from?",
            p: [
              "The Reading Time Calculator's default reading speed is 230 words a minute, a figure the tool chose itself: its code cites no source. The 230 figure sits just under the 238 wpm that Marc Brysbaert's 2019 review in the Journal of Memory and Language found as the average silent reading rate of adults reading non-fiction in English, based on 190 studies with 18,573 participants. The same review found 260 wpm for fiction and 183 wpm for reading aloud.",
              "The default speaking speed of 130 wpm is also the tool's own choice, with no source in the code. It is slower than the 183 wpm Brysbaert found for reading a text aloud, which leaves room for the pauses of a talk, a video or a podcast. Brysbaert's review also questions the often quoted 300 wpm reading speed and says a target of 300 wpm is unrealistic for the majority of people.",
            ],
          },
          {
            h: "How long does it take to read 1,000 words?",
            p: ["At the Reading Time Calculator's default 230 wpm, 1,000 words take 4 min 21 sec to read silently, and 7 min 42 sec to say aloud at 130 wpm. Other common lengths at the default speeds, worked out with the tool's formula, with the blog label in brackets:"],
            list: [
              "300 words: 1 min 18 sec to read (1 min read), 2 min 18 sec to say.",
              "500 words: 2 min 10 sec to read (2 min read), 3 min 51 sec to say.",
              "1,500 words: 6 min 31 sec to read (7 min read), 11 min 32 sec to say.",
              "2,000 words: 8 min 42 sec to read (9 min read), 15 min 23 sec to say.",
              "3,000 words: 13 min 3 sec to read (13 min read), 23 min 5 sec to say.",
            ],
          },
          {
            h: "What do the six paces in the At other speeds table mean?",
            p: ["The At other speeds table applies the same word count to six fixed speeds, whatever you enter in the speed fields. The labels and speeds come from the Reading Time Calculator's code and are rough guides, not measured averages:"],
            list: [
              "Slow or careful reading, 150 wpm: dense, technical or unfamiliar material, or reading to study.",
              "Average silent reading, 230 wpm: the default, for general articles.",
              "Fast reading or skimming, 350 wpm: readers who scan for the main points.",
              "Slow speech, presentation, 110 wpm: a formal talk with pauses for slides.",
              "Conversational speech, 130 wpm: the default speaking speed.",
              "Fast speech, podcast or video, 160 wpm: a brisk, scripted delivery.",
            ],
          },
          {
            h: "How do I time a speech, video script or podcast?",
            p: [
              "Paste the script into the Reading Time Calculator and read the Speaking time figure. At the default 130 wpm, a 60 second video holds about 130 words, a 5 minute slot about 650 words and a 10 minute talk about 1,300 words.",
              "The most reliable speaking speed is your own. Read one paragraph aloud at your normal pace, count its words, time it, divide the words by the minutes taken, and enter the result as the Speaking speed. Slides, demonstrations and audience questions add time that a word count cannot see.",
            ],
          },
          {
            h: "What can the Reading Time Calculator not measure?",
            p: ["The Reading Time Calculator's figures are estimates from the word count alone. Its limits:"],
            list: [
              "Images, tables, charts and code take extra time to read, and the tool counts only words.",
              "Difficulty is ignored. Technical terms, long words and unfamiliar topics slow readers down, so lower the reading speed for them.",
              "Numbers and web addresses inflate the count, because 2,000 and example.com count as two words each.",
              "Languages written without spaces, such as Chinese and Japanese, are counted badly, because a run of characters with no space counts as one word. Brysbaert's reading rates are for English.",
              "Pauses in speech, such as slide changes and audience questions, are not added.",
            ],
          },
        ],
        faq: [
          ["What is the average reading speed?", "For adults reading English silently, Marc Brysbaert's 2019 meta-analysis of 190 studies found an average of 238 words a minute for non-fiction and 260 for fiction. The Reading Time Calculator uses 230 wpm by default, and technical material is read more slowly."],
          ["How many words is a 5 minute speech?", "About 650 words at a conversational 130 words a minute, the Reading Time Calculator's default speaking speed. A slower, formal delivery at 110 wpm needs about 550 words, and a fast 160 wpm about 800."],
          ["How is the min read label worked out?", "The Reading Time Calculator divides the word count by the reading speed and rounds to the nearest whole minute, with a minimum of 1. At 230 wpm, 600 words shows 3 min read and 100 words shows 1 min read."],
          ["Does reading time affect SEO?", "No direct effect is known. A min read label is a courtesy to readers, and Google's guidance on creating helpful content says Google does not have a preferred word count. Let the text be as long as the question needs and use the label to set expectations."],
          ["How is the Reading Time Calculator different from the Word Counter?", "The Word Counter shows reading and speaking time at fixed speeds of 230 and 130 words a minute alongside its other counts. The Reading Time Calculator lets you set both speeds and times the same text at six paces, from careful reading to fast speech."],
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
      guideUpdated: "December 2026 against the tool's sentence rule and the Yoast SEO guideline of 25% of sentences over 20 words",
      guide: {
        about: [
          "The Sentence Length Checker is a free Passive Array tool, with no sign-up, that splits English text into sentences, counts the words in each, and lists every sentence over a word limit you set, longest first. It also flags paragraphs over a second limit, gives the average and the longest sentence length, and shows how the sentences spread across five length bands. The check runs in your browser, so the text you paste is not uploaded.",
          "The Sentence Length Checker first splits the text into paragraphs at every line break, so each line that is not empty counts as a paragraph. It then splits each paragraph into sentences wherever a full stop, question mark, exclamation mark or ellipsis is followed by a space and then a capital letter, a digit, a quote mark or an opening bracket. A word is a run of letters or digits, and words joined by an apostrophe or a hyphen count as one.",
          "The result shows five figures: Sentences; Average length, in words; Longest; Over 20 words, or whatever limit you set, with the number and share of sentences above it; and Long paragraphs. A verdict follows, then a Sentences by length chart with five fixed bands (1 to 10, 11 to 20, 21 to 30, 31 to 40 and over 40 words), a Long sentences table that downloads as long-sentences.csv, and, when a paragraph is too long, a Long paragraphs table with each paragraph's number, word count and opening words.",
        ],
        how: [
          "Paste your text into the box. The box opens with a 12 sentence sample about writing good content that ends with one 46 word sentence; select it all and delete it first.",
          "Set Long sentence is over, from 5 to 100 words with a default of 20, and Long paragraph is over, from 20 to 1,000 words with a default of 150.",
          "Read the verdict. When more than 25% of sentences are over your limit, it says Many long sentences; otherwise it says Readable.",
          "Work down the Long sentences table from the top, splitting or trimming the longest sentences first, then check the new share.",
        ],
        sections: [
          {
            h: "What counts as a long sentence in the Sentence Length Checker?",
            p: [
              "A sentence is long in the Sentence Length Checker when it has more words than the Long sentence is over setting, 20 by default, so a sentence of exactly 20 words is not long. A paragraph is long when it has more words than the Long paragraph is over setting, 150 by default. The verdict changes to Many long sentences when long sentences are more than 25% of all sentences, and the 25% figure is fixed in the tool's code.",
              "The defaults match the readability analysis of the Yoast SEO plugin, which advises shortening when more than 25% of sentences exceed 20 words and says the 25% figure is not absolute and may differ by language and content type. In Yoast's published readability scoring criteria, a paragraph of up to 150 words scores well, 150 to 200 words is borderline, and over 200 words is too long. Both are style conventions, not search engine rules.",
            ],
          },
          {
            h: "How does the Sentence Length Checker split sentences, and where does it go wrong?",
            p: ["The Sentence Length Checker splits sentences by rule, not by understanding grammar, and the rule has known false splits and missed splits, tested against its code in December 2026:"],
            list: [
              "An abbreviation followed by a capital letter splits a sentence. \"Use a tool, e.g. Google Docs, to check it.\" becomes two sentences after e.g., and \"She moved to the U.S. Army base.\" splits after U.S. The same happens after Dr., Mr. and Mrs. before a name.",
              "An abbreviation followed by a lower case word does not split, so \"e.g. a word processor\" and \"the U.S. in 2020\" stay in one sentence.",
              "A full stop inside closing quote marks does not split. In He said \"Stop.\" Then he left, the quote mark sits between the full stop and the space, so the two sentences count as one.",
              "A sentence that starts with a lower case letter is joined to the one before it, as in \"Is it done? yes it is.\"",
              "A line with no end punctuation, such as a heading or a list item, counts as a sentence of its own, because every line break starts a new paragraph.",
              "Decimal numbers do not split a sentence, but they count as two words, so 3.5 is read as 3 and 5.",
            ],
          },
          {
            h: "How long should a sentence be?",
            p: [
              "No single sentence length is correct, but plain English guides commonly aim for an average of about 15 to 20 words a sentence, the range the University of Kent's plain English guide gives. The Yoast SEO plugin adds a cap on the share of long ones: no more than 25% of sentences over 20 words.",
              "Variety matters as much as the average. A few short sentences add rhythm, and a long sentence is fine when it is a clear list or sequence. The Sentence Length Checker's Sentences by length chart shows whether a text leans too heavily on one band.",
            ],
          },
          {
            h: "Example: what does the Sentence Length Checker report for its sample text?",
            p: [
              "The Sentence Length Checker's sample text has 12 sentences in four paragraphs, with an average of 15.3 words and a longest sentence of 46 words. At the default limit of 20 words, 1 sentence is long, 8.3% of the total, so the verdict is Readable. The bands hold 4 sentences of 1 to 10 words, 7 of 11 to 20 words and 1 of over 40 words, and no paragraph is over 150 words.",
              "The long sentence is the last one, which starts \"Some writers try to fit every idea they have about a subject into one sentence\". Rewritten as three sentences, \"Some writers try to fit every idea they have about a subject into one sentence. They join clause after clause with commas and conjunctions. By the end, the reader, who only wanted a simple answer, has forgotten how the sentence began.\", the text has 14 sentences, an average of 12.7 words, a longest sentence of 18 words and no long sentences.",
            ],
          },
          {
            h: "Do long sentences hurt SEO?",
            p: [
              "There is no evidence that sentence length is a Google ranking factor, and Google publishes no sentence length rule. The Sentence Length Checker measures readability, not rankings.",
              "Shorter sentences make a passage easier to follow and easier to quote on its own. Use the share of long sentences as a prompt to split tangled sentences, not as a score to push to zero.",
            ],
          },
        ],
        faq: [
          ["How many words make a long sentence?", "Most readability tools treat a sentence of more than 20 words as long, and the Sentence Length Checker uses 20 as its default. The Yoast SEO plugin uses the same limit for English and advises shortening when more than 25% of sentences are over it. You can set any limit from 5 to 100 words."],
          ["Why does the Sentence Length Checker count a different number of sentences from my editor?", "Each tool splits sentences by its own rule. The Sentence Length Checker splits at a full stop, question mark, exclamation mark or ellipsis followed by a space and a capital letter, digit, quote mark or bracket, and starts a new paragraph at every line break, so abbreviations such as e.g. and U.S. before a capital, and headings on their own line, add sentences."],
          ["How long should a paragraph be?", "The Sentence Length Checker flags paragraphs of more than 150 words by default, the point at which Yoast SEO's published scoring stops rating a paragraph as fine; Yoast treats more than 200 words as too long. Shorter paragraphs are easier to scan, so 150 words is a ceiling, not a target."],
          ["Does the Sentence Length Checker work in other languages?", "Partly. The splitting rule works for languages that end sentences with a full stop, question mark, exclamation mark or ellipsis and start them with a capital letter, but the 20 and 150 word defaults are English conventions. Languages without capital letters or without spaces between sentences, such as Chinese, Japanese and Arabic, are not split correctly."],
          ["How is the Sentence Length Checker different from the Passive Voice Checker?", "The Sentence Length Checker measures how long sentences and paragraphs are. The Passive Voice Checker finds passive constructions and uses the same sentence splitting rule, the Transition Word Checker measures linking words, and the Grammar Checker checks spelling and grammar."],
        ],
      },
    },
    {
      slug: "passive-voice-checker", name: "Passive Voice Checker", kind: "C",
      lead: "Find the sentences written in the passive voice, see the phrase that triggered each flag, and check what share of your text they make up.",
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
      guideUpdated: "December 2026 against the tool's detection rule and the Yoast SEO passive voice guideline of 10% of sentences",
      guide: {
        about: [
          "The Passive Voice Checker is a free Passive Array tool, with no sign-up, that finds likely passive constructions in English text, lists each sentence that contains one together with the phrase that triggered the flag, and reports the share of sentences affected. In a passive sentence the thing acted on becomes the subject and the actor moves to the end or disappears: \"the report was written by the team\" instead of \"the team wrote the report\". The check runs in your browser, so the text you paste is not uploaded.",
          "The Passive Voice Checker works by rule, not by understanding grammar. It splits the text into sentences at a full stop, question mark, exclamation mark or ellipsis followed by a capital letter, a digit, a quote mark or a bracket, then looks in each sentence for a form of \"to be\" followed by a past participle.",
          "The forms of \"to be\" it looks for are am, is, are, was, were, be, been and being, the negatives isn't, aren't, wasn't and weren't, and the contractions it's, he's, she's, that's, there's, what's, who's, they're, we're and you're. Up to two words in between are skipped if they end in -ly or come from a short list such as not, never, also, often, already, just and very. The next word counts as a past participle if it is one of 108 irregular participles, such as written, made, given, taken and shown, or if it ends in -ed, has more than 3 letters and is not one of 34 exceptions, such as tired, interested, bored, worried, married, need and hundred.",
          "The result shows four figures: Sentences; With passive voice, the sentences with at least one flag; Share, that number as a percentage of all sentences; and Passive phrases, every flag, so a sentence with two passives counts twice. Under them come a verdict and a Sentences flagged table with the triggering phrase and the full sentence, which downloads as passive-voice.csv.",
        ],
        how: [
          "Paste your text into the box. The box opens with a sample text about writing good content; select it all and delete it first.",
          "Read the Share figure and the verdict, which update as you type. Above 10% the verdict is Above the usual guideline, and 10% or less is Mostly active.",
          "Go through the Sentences flagged table. For each flag, decide whether the sentence really is passive and whether the actor matters.",
          "Rewrite the sentences where an active verb is clearer: name the actor and make it the subject. Then check the new share.",
        ],
        sections: [
          {
            h: "What does the Passive Voice Checker get wrong?",
            p: ["The Passive Voice Checker's rule catches the common pattern, but it has known false positives and false negatives, tested against its code in December 2026. Treat each flag as a prompt to look, not as a mistake:"],
            list: [
              "Adjectives that look like participles are flagged. \"The shop is closed\", \"the office is based in London\" and \"she was surprised\" are all reported, although closed and surprised describe a state here.",
              "Contractions of has are flagged. \"He's finished the draft\" and \"she's gone home\" are reported as passive, because 's is read as is, not has.",
              "Common emotion adjectives are skipped on purpose. \"She was tired\", \"he was bored\" and \"she is interested in art\" are not flagged, because tired, bored and interested are on the exceptions list.",
              "Passives with get are missed. \"He got fired\" is not flagged, because get is not a form of \"to be\".",
              "I'm is missed. \"I'm told it works\" is not flagged, while \"I am told it works\" is.",
              "Irregular participles that are not on the list are missed, such as flown in \"the letter was flown to Paris\".",
              "More than two words between the verb and the participle hide the passive. \"The report was not always clearly explained\" is not flagged.",
              "Passives with no form of \"to be\" are missed, such as \"the figures quoted above\".",
            ],
          },
          {
            h: "How much passive voice is too much?",
            p: [
              "The Passive Voice Checker uses 10% of sentences as its guideline, the same maximum that the Yoast SEO plugin recommends in its readability analysis. Yoast describes the 10% figure as a guideline rather than a hard rule, and allows some passive sentences because certain sentences become awkward in the active voice.",
              "The 10% figure is a style convention, not a search engine rule, and Google publishes no passive voice threshold. Some kinds of writing use more passive voice for good reasons, such as the method section of a scientific paper (\"the samples were heated to 60 degrees\") or technical and legal text where the actor is obvious or unknown.",
            ],
          },
          {
            h: "When is the passive voice the right choice?",
            p: [
              "The passive voice is the right choice when the actor is unknown, unimportant or obvious, or when the thing acted on is the topic of the passage: \"the bridge was built in 1890\", \"the data is encrypted in transit\". Rewriting those sentences in the active voice adds an actor nobody needs.",
              "The passive voice works against the reader when it hides who is responsible or makes the sentence longer. \"Mistakes were made\" says less than \"the editor made mistakes\", and \"the decision was taken by the board to raise prices\" is longer than \"the board decided to raise prices\".",
            ],
          },
          {
            h: "Example: what does the Passive Voice Checker find in the sample text?",
            p: [
              "The Passive Voice Checker's sample text has 11 sentences about writing good content. It flags 4 of them, a share of 36.4%, so the verdict is Above the usual guideline. The four phrases are be given (\"the answer should be given in the first paragraph\"), are often skipped (\"long introductions are often skipped\"), were invented (\"headings were invented to break a topic into parts\") and was written (\"a page that was written carefully\").",
              "Rewriting the first sentence as \"put the answer in the first paragraph\" and the second as \"readers often skip long introductions\" brings the share down to 18.2%, 2 sentences out of 11. The other two can stay: who invented headings does not matter, and \"written carefully\" describes the page, not a writer.",
            ],
          },
          {
            h: "Does passive voice affect SEO?",
            p: [
              "There is no evidence that passive voice is a ranking factor, and Google publishes no rule about it. The Passive Voice Checker measures readability, not rankings.",
              "Active sentences are usually shorter and say who does what, which makes a passage easier for readers to follow and easier to quote on its own. Use the share as a prompt to tighten vague sentences, not as a score to push to zero.",
            ],
          },
        ],
        faq: [
          ["Is passive voice wrong?", "No. The passive voice is the right choice when the actor is unknown or unimportant, as in \"the bridge was built in 1890\". Overuse makes text vague and wordy, which is why style guides and readability tools suggest keeping it low."],
          ["Why was a sentence flagged that is not passive?", "Some words ending in -ed are adjectives. \"The shop is closed\" matches the pattern of a form of \"to be\" plus a past participle but describes a state, so the Passive Voice Checker flags it. Common emotion adjectives such as tired, bored and interested are on an exceptions list and are not flagged."],
          ["Does the Passive Voice Checker find passives with get?", "No. The Passive Voice Checker looks only for forms of \"to be\", so sentences such as \"he got fired\" or \"the post gets shared\" are not flagged. Check those by eye."],
          ["Does the Passive Voice Checker work in other languages?", "No. The Passive Voice Checker's word lists are English, so the check is meant for English text only, and text in other languages gives meaningless results."],
          ["How is the Passive Voice Checker different from a grammar checker?", "The Passive Voice Checker only finds passive constructions and measures their share. For spelling, grammar and punctuation, use the Grammar Checker, for long sentences the Sentence Length Checker, and for linking words the Transition Word Checker."],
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
      guideUpdated: "December 2026 against the tool's word list and the Yoast SEO transition words guideline of 30% of sentences",
      guide: {
        about: [
          "The Transition Word Checker is a free Passive Array tool, with no sign-up, that finds the transition words in English text and reports the share of sentences that contain one. Transition words and phrases show how one idea relates to the next: cause (because, therefore), contrast (however, although), sequence (first of all, then, finally), addition (in addition, moreover) and example (for example, such as). The check runs in your browser, so the text you paste is not uploaded.",
          "The Transition Word Checker splits the text into sentences at a full stop, question mark, exclamation mark or ellipsis followed by a capital letter, a digit, a quote mark or a bracket. It then looks in each sentence for any of 87 English transition words and phrases: 47 single words and 40 phrases of two or more words. A match must be a whole word or phrase, in any letter case, and the words of a phrase may be separated by any spaces or line breaks. Each sentence counts once, and the transition reported is the first one in the sentence.",
          "The word list is built into the tool. Besides linking words such as however, therefore, consequently, nevertheless and as a result, it includes short words that often do other jobs, such as so, but, if, since, while, then, yet, also and until. It does not include first, second, next or after on their own, only firstly, secondly, thirdly, first of all and afterwards.",
          "The result shows four figures: Sentences, With a transition, Share (that number as a percentage of all sentences) and Different transitions. Under them come a verdict, a Transitions used chart of up to 15 transitions with how often each was found, and a Sentence by sentence table that shows the transition found in each sentence, or None, and downloads as transition-words.csv.",
        ],
        how: [
          "Paste your text into the box, replacing the sample text about writing good content.",
          "Read the Share figure and the verdict, which update as you type. Below 30% the verdict is Few transitions, and 30% or more is Well connected.",
          "Scan the Sentence by sentence table for runs of None, where several sentences in a row have nothing linking them.",
          "Add a transition where the relationship between two ideas is unclear, such as because for a cause or however for a contrast, and check that each flagged word really links two ideas.",
        ],
        sections: [
          {
            h: "Is 30% of sentences the right amount of transition words?",
            p: [
              "The Transition Word Checker's 30% threshold matches the green light in the Yoast SEO plugin's transition words check, which asks for at least 30% of sentences to contain a transition word, gives an orange light between 20% and 30% and a red light below 20%. The Transition Word Checker has only two bands: under 30% is Few transitions, and 30% or more is Well connected.",
              "The 30% figure is a readability heuristic, not a Google signal, and Google publishes no rule about transition words. Treat it as a prompt to look at runs of unconnected sentences, not as a score to push as high as possible.",
            ],
          },
          {
            h: "What does the Transition Word Checker get wrong?",
            p: ["The Transition Word Checker matches words, not meaning, so it has known false positives and misses, tested against its code in December 2026:"],
            list: [
              "Short words count even when they link nothing. \"It was so big\" counts so, \"ask if you like\" counts if, and \"since 2020 the site grew\" counts since.",
              "Common sequence words are missed. \"First, open the file\", \"Next, save it\" and \"Second, close it\" count no transition, because first, next and second are not on the list on their own.",
              "Only the first transition in a sentence is reported, so \"In addition, keep paragraphs short, because a wall of text is hard to read\" is counted once, for in addition.",
              "Sentence splitting needs a capital letter or a digit after the full stop, so an abbreviation such as Dr. Smith splits a sentence in two, and lines without end punctuation, such as headings and list items, are joined to the next sentence.",
              "English only. Text in other languages gives meaningless results.",
              "Quality is not judged. The check cannot tell whether a transition is the right one or whether it is used well.",
            ],
          },
          {
            h: "Example: what does the Transition Word Checker find in the sample text?",
            p: [
              "The Transition Word Checker's sample text has 11 sentences about writing good content. It finds a transition in 6 of them, a share of 54.5%, so the verdict is Well connected. The six transitions, each found once, are because, finally, for example, however, in addition and so.",
              "The so comes from \"Headings were invented to break a topic into parts, so use them to label each section honestly\", where it does mark a result. The five sentences without a transition include \"Before you write a single line, decide who the page is for\": before is not on the list, only before long.",
            ],
          },
          {
            h: "Do transition words help SEO?",
            p: [
              "There is no evidence that transition words are a ranking factor, and Google publishes no rule about them. The Transition Word Checker measures a readability habit, not rankings.",
              "Transition words help readers follow an argument, because they say how each sentence relates to the one before, which can make a passage easier to understand and easier to quote on its own. A transition in every sentence reads as stiff, so add them where a link is missing rather than to raise the share.",
            ],
          },
        ],
        faq: [
          ["What counts as a transition word?", "A word or short phrase that links one idea to the next, such as however, because, in addition, for example and as a result. The Transition Word Checker uses a fixed list of 87 English words and phrases, including short ones such as so, but and if."],
          ["Can I use too many transition words?", "Yes. A transition at the start of every sentence reads as stiff and mechanical. Use one where the relationship between two ideas would otherwise be unclear; a share of 30% already passes the Transition Word Checker's guideline."],
          ["Is the Transition Word Checker's list the same as Yoast's?", "No. The Transition Word Checker uses its own list of 87 English words and phrases, and Yoast SEO uses its own word lists, so the two tools can give different shares for the same text. Yoast's help page on transition words shows examples rather than its full list."],
          ["Does the Transition Word Checker work in other languages?", "No. The Transition Word Checker's list is English only, so it is meant for English text, and text in other languages gives meaningless results."],
          ["How is the Transition Word Checker different from the Passive Voice Checker and the Sentence Length Checker?", "Each checks one readability habit. The Transition Word Checker measures how often sentences are linked, the Passive Voice Checker finds passive constructions, and the Sentence Length Checker flags long sentences. For spelling and grammar, use the Grammar Checker."],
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
      lead: "Convert text to sentence case, title case, UPPER CASE, lower case, kebab-case, snake_case, camelCase and more, ready to copy.",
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
        var notes = { sentence: "Sentence case lowers everything first, so names and acronyms such as London or SEO lose their capitals. Check those by hand.", title: "Title case keeps short words such as a, and, of and to in lower case unless they start or end the line. Style guides differ on the details.", kebab: "Each line becomes a lower-case slug: accents are removed and anything that is not a letter or digit becomes a hyphen." };
        return [
          { title: labels[mode], code: out, download: "converted.txt" },
          { stats: [["Characters", fmt(chars(t))], ["Words", fmt(PA.words(t).length)], ["Capital letters before", fmt(up)], ["Capital letters after", fmt((out.match(/\p{L}/gu) || []).filter(function (c) { return c !== c.toLowerCase(); }).length)]] },
          notes[mode] ? { note: notes[mode] } : null,
        ];
      },
      guideUpdated: "December 2026 against Google Search Central's title link and URL structure documentation",
      guide: {
        about: [
          "The Case Converter is a free Passive Array tool, with no sign-up, that changes the capitalisation of any text you paste or type and gives back the result ready to copy. It offers ten conversions: Sentence case, Title Case, UPPER CASE, lower case, Capitalise Each Word, aLtErNaTiNg cAsE, Swap case, and three formats used in web addresses and code: kebab-case, snake_case and camelCase. The conversion runs in your browser as you type, so nothing you paste is sent anywhere.",
          "Each conversion follows a fixed rule rather than a dictionary. Sentence case lowers everything, then capitalises the first letter of the text, of each line and of each word after a full stop, question mark, exclamation mark or ellipsis, and turns a lone i into I. Title Case lowers everything, then capitalises every word except a, an, and, as, at, but, by, for, in, nor, of, on, or, the, to, vs and via, which stay lower case unless they start or end the line. Capitalise Each Word capitalises every word with no exceptions, including the second part of a hyphenated word.",
          "The result box shows the converted text, which downloads as converted.txt. Under it come four figures: Characters, Words, Capital letters before and Capital letters after, which show how much the case changed. Sentence case, Title Case and kebab-case also add a short note on what to check by hand.",
        ],
        how: [
          "Paste or type your text into the Your text box. The box opens with a sample sentence; select it all and delete it first.",
          "Choose a case in Convert to. The result updates straight away, with no button to press.",
          "Read the result for names and acronyms, such as London or SEO, that a mechanical conversion lowers, and fix them.",
          "Copy the result or download converted.txt.",
          "To try another case, change Convert to. Your original text stays in the box, so each conversion starts from it.",
        ],
        sections: [
          {
            h: "What does each case in the Case Converter do?",
            p: [
              "The list below shows each conversion of the first line of the Case Converter's sample text, the QUICK guide to writing page titles. keep it short and put the topic first. For the whole two-line sample, Capital letters before is 5, and Capital letters after is 4 in Sentence case, 19 in Title Case and 99 in UPPER CASE.",
            ],
            list: [
              "Sentence case: The quick guide to writing page titles. Keep it short and put the topic first.",
              "Title Case: The Quick Guide to Writing Page Titles. Keep It Short and Put the Topic First.",
              "UPPER CASE: THE QUICK GUIDE TO WRITING PAGE TITLES. KEEP IT SHORT AND PUT THE TOPIC FIRST.",
              "lower case: the quick guide to writing page titles. keep it short and put the topic first.",
              "Capitalise Each Word: The Quick Guide To Writing Page Titles. Keep It Short And Put The Topic First.",
              "aLtErNaTiNg cAsE: tHe QuIcK gUiDe To WrItInG pAgE tItLeS. kEeP iT sHoRt AnD pUt ThE tOpIc FiRsT. The pattern starts lower case and counts letters across the whole text, skipping spaces and punctuation.",
              "Swap case: THE quick GUIDE TO WRITING PAGE TITLES. KEEP IT SHORT AND PUT THE TOPIC FIRST.",
              "kebab-case: the-quick-guide-to-writing-page-titles-keep-it-short-and-put-the-topic-first",
              "snake_case: the_quick_guide_to_writing_page_titles_keep_it_short_and_put_the_topic_first",
              "camelCase: theQuickGuideToWritingPageTitlesKeepItShortAndPutTheTopicFirst",
            ],
          },
          {
            h: "What is the difference between title case and sentence case?",
            p: [
              "Title case capitalises the main words of a heading, as in How to Write a Page Title. Sentence case capitalises only the first word and proper nouns, as in How to write a page title. Style guides such as AP, Chicago and APA disagree on the details of title case, especially on which prepositions and conjunctions stay lower case, so the Case Converter uses one fixed list of 17 short words. Check its output against your house style.",
              "Sentence case is easier to apply consistently, because the only judgement is which words are proper nouns. Title case looks more formal and suits book titles and some brand styles. Both are correct on the web, as long as a site uses one of them throughout.",
            ],
          },
          {
            h: "Should page titles and headings use title case or sentence case?",
            p: [
              "Either style works for page titles and headings. Google's title link documentation asks for descriptive and concise title elements and says nothing about capitalisation, so neither style ranks better. Pick one style for the site and use it for every title tag and heading, so pages look consistent in search results and in menus.",
              "Avoid whole titles in UPPER CASE. Capital letters are wider than lower-case ones, so an all-capitals title runs out of room sooner in a title link that Google truncates to fit the device width, and it is harder to read.",
            ],
          },
          {
            h: "Which case should you use for URLs, file names and code?",
            p: [
              "Use lower-case kebab-case for URL slugs. Google's URL structure guidance recommends hyphens rather than underscores to separate words in URLs, because hyphens clearly signal a word boundary. The same guidance says Google treats URLs as case sensitive, so /APPLE and /apple are different addresses, and lower-case slugs avoid that duplication.",
              "The Case Converter's kebab-case turns each line into a slug: accents are stripped, so café becomes cafe, an ampersand becomes and, and every run of characters other than a to z and 0 to 9 becomes one hyphen. Letters outside the basic Latin alphabet, such as Cyrillic, Greek or Chinese, are removed, and a German ß becomes a hyphen, so straße becomes stra-e. Google's guidance says non-ASCII characters in a URL should be percent encoded, so write a non-English slug by hand.",
              "snake_case joins lower-case words with underscores, and camelCase joins them with every word after the first capitalised, two naming styles used for variables and files in code. Both split an existing camelCase word at each change from a lower-case letter to a capital, so getPageTitle becomes get_page_title, but a run of capitals stays together, so getHTTPResponse becomes get_httpresponse. Accented letters and apostrophes are kept, so remove apostrophes before using the result as an identifier.",
            ],
          },
          {
            h: "What are the limits of the Case Converter?",
            p: ["The Case Converter applies rules to characters. It does not know what the words mean. Its limits:"],
            list: [
              "No dictionary of names. Sentence case and Title Case lower every word first, so names, brands and acronyms such as London, iPhone or SEO lose their capitals and need fixing by hand.",
              "Abbreviations end sentences. Sentence case capitalises the word after any full stop and space, so e.g. the becomes e.g. The.",
              "Title Case works line by line, not sentence by sentence, and leaves a word that starts with a quotation mark or bracket in lower case.",
              "Hyphenated words: Title Case capitalises only the first part, as in First-time, while Capitalise Each Word capitalises both, as in First-Time.",
              "UPPER CASE follows Unicode rules, so a German ß becomes SS and the text gets longer, and there are no language-specific rules, such as the Turkish dotted and dotless i.",
            ],
          },
        ],
        faq: [
          ["How do I fix text typed with caps lock on?", "Choose Sentence case in the Case Converter to turn the text back into normal sentences, then restore the capitals of names. If only the capitals and small letters are reversed, as in hELLO wORLD, Swap case turns it into Hello World."],
          ["Does the Case Converter change anything other than letters?", "Only in the slug and code formats. Sentence case, Title Case, UPPER CASE, lower case, Capitalise Each Word, alternating and swapped case change letters only and keep every space, line break and punctuation mark. kebab-case, snake_case and camelCase rebuild each line from its words, so spaces and punctuation are replaced or removed."],
          ["Is my text sent anywhere?", "No. The Case Converter runs entirely in your browser, and nothing you type or paste is sent to a server or stored."],
          ["Does capitalisation affect SEO?", "Not in titles and headings: Google's title link documentation does not mention capitalisation. URLs are different, because Google treats them as case sensitive, so the same page reachable at an upper-case and a lower-case address has two URLs. Lower-case kebab-case slugs avoid that."],
          ["What is the difference between kebab-case, snake_case and camelCase?", "All three join words without spaces. kebab-case uses hyphens (page-title), snake_case uses underscores (page_title) and camelCase capitalises each word after the first (pageTitle). kebab-case suits URLs, while snake_case and camelCase are naming styles for variables and files in code."],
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
      guideUpdated: "December 2026 against Google Search Central's title link documentation and its guidance on creating helpful, reliable, people-first content",
      guide: {
        about: [
          "The Headline Analyzer is a free Passive Array tool, with no sign-up, that scores a headline or blog post title out of 100 against nine stated rules and shows the points for each rule, so every point in the score can be traced. The rules cover length in characters, length in words, a number, a question or other clear format, the share of common words, the share of uncommon words, an emotional word, a power word and shouting. The score updates in your browser as you type, and nothing you type is sent anywhere.",
          "The Headline Analyzer puts each word of the headline in one of five groups, using short word lists built into the tool. Power words include free, new, proven, simple, best, quick, ultimate and essential. Emotional words include surprising, mistakes, worst, fail, success, honest and costly. Uncommon words are a list of typical headline nouns and verbs, such as guide, tips, ways, examples, people, money and time. Common words are everyday function words such as the, to, how and that. Any other word counts as other.",
          "The result shows four figures (Score, Characters, Words and Pixel width), a verdict, the nine rules with the points each one earned under How the score is made, and a Word balance chart with the number of words in each group. Pixel width estimates how wide the headline is in 20 px Arial, and the tool's hint says about 600 px fits a Google desktop title.",
        ],
        how: [
          "Type or paste the headline into the Headline box. The box opens with a sample headline; select it and type over it.",
          "Read the Score and the verdict: 70 or more is Strong on these rules, 45 to 69 is Room to improve, and under 45 is Weak on these rules.",
          "Open How the score is made and look at the rules marked with a warning or a cross. Each line says how many points it earned out of how many.",
          "Edit the headline and watch the score change. Try two or three versions and keep the one that is clearest and accurate, not simply the highest.",
        ],
        sections: [
          {
            h: "How does the Headline Analyzer calculate the score?",
            p: ["The Headline Analyzer adds up points from nine rules, for a maximum of 100:"],
            list: [
              "Length in characters, 20 points: 40 to 60 characters earns 20, 30 to 39 or 61 to 70 characters earns 10, and anything else earns 0.",
              "Length in words, 15 points: 6 to 12 words earns 15, 5, 13 or 14 words earns 8, and anything else earns 0.",
              "Number, 10 points: any digit, such as a count of tips or a year, earns 10.",
              "Format, 10 points: a question mark at the end, a first word such as how, why, what, can, should or does, or a word such as guide, checklist, ways, tips, steps, examples, reasons, mistakes or vs earns 10.",
              "Common words, 10 points: 20% to 30% of the words earns 10, and 10% to 40% earns 5.",
              "Uncommon words, 10 points: 10% to 20% of the words earns 10, and any other share above 0 earns 5.",
              "Emotional word, 10 points: at least one word from the emotional list earns 10.",
              "Power word, 10 points: at least one word from the power list earns 10.",
              "No shouting, 5 points: a headline in all capitals, or with repeated punctuation such as !! or ?!, earns 0, and any other headline earns 5.",
            ],
          },
          {
            h: "What do Headline Analyzer scores look like for real headlines?",
            p: ["These five headlines were scored by the Headline Analyzer on December 23, 2026:"],
            list: [
              "7 Simple Ways to Write Headlines That People Actually Read, the tool's sample: 85 out of 100, Strong on these rules. It has 58 characters, 10 words, a number, a list format, 20% common words and the power word simple. It earns only 5 of 10 points because uncommon words (ways, people, actually) make up 30%, and 0 of 10 for having no emotional word.",
              "How to Write a Meta Description: 9 Proven Tips for 2026: 80, Strong on these rules. Common words make up 36% and uncommon words 9%, so each of those rules earns 5 of 10, and there is no emotional word.",
              "Why Your Blog Posts Fail and the Simple Fix That Works: 75, Strong on these rules. It has no number, and common words make up 45%, which earns 0 of 10.",
              "THE BEST SEO GUIDE EVER!!: 48, Room to improve. It is 25 characters and 5 words long, has no number and no emotional word, and loses the 5 shouting points for its capitals and !!.",
              "SEO Tips: 20, Weak on these rules. Only the format rule (tips), the uncommon word rule (5 points) and the capitalisation rule earn points.",
            ],
          },
          {
            h: "How long should a headline or page title be?",
            p: [
              "A page title of about 40 to 60 characters usually shows in Google results without being cut, which is why the Headline Analyzer gives full length points for that range. Google Search Central's title link documentation says there is no limit on how long a title element can be, but that the title link is truncated in Google Search results as needed, typically to fit the device width. Google publishes no character or pixel limit, so 40 to 60 characters and the 600 px desktop hint are rules of thumb.",
              "Google can also write its own title link. The same documentation lists the sources Google uses, including the title element, the main visual title on the page, h1 headings, og:title and anchor text, so keep the title element and the main headline on the page saying the same thing.",
              "Email subject lines, social posts and headings inside a page have different amounts of space, so a lower length score for those is not a problem in itself.",
            ],
          },
          {
            h: "Are power words and emotional words clickbait?",
            p: [
              "Power words and emotional words become clickbait when the page does not deliver what they promise. Google Search Central's guidance on creating helpful, reliable, people-first content asks whether the main heading or page title provides a descriptive, helpful summary of the content, and whether it avoids exaggerating or being shocking in nature. A word such as proven or ultimate is fine when it is true. The Headline Analyzer gives the same 10 points for one power word as for three, so there is no reason to stack them.",
              "The common and uncommon word targets, 20% to 30% common and 10% to 20% uncommon, follow the word balance conventions popularised by CoSchedule's headline analyzer. The Headline Analyzer's own result note says these targets are conventions used by headline tools, not research findings.",
            ],
          },
          {
            h: "What are the limits of the Headline Analyzer?",
            p: ["The Headline Analyzer scores the form of a headline, not its meaning. Its limits:"],
            list: [
              "No click or ranking prediction. The score only adds up the nine rules; it knows nothing about your audience, your topic or the results you compete with.",
              "Fixed word lists. A word that is not on a list counts as other, and only the exact form counts, so fail is an emotional word but failed and fails are not.",
              "English only. The word lists and the question openings are English.",
              "A rough pixel width. The pixel figure is an estimate in 20 px Arial: in a browser it is measured with a canvas, and elsewhere it comes from a table of average character widths.",
              "Accuracy is not checked. A headline that promises more than the page delivers can still score 100.",
            ],
          },
        ],
        faq: [
          ["What is a good headline score?", "A score of 70 or more is rated Strong on these rules by the Headline Analyzer. Do not chase 100: a clear, accurate headline that scores 60 is better than a contorted one that scores 90, because the score cannot judge whether a headline is true or interesting."],
          ["How many words should a headline have?", "The Headline Analyzer gives full points to headlines of 6 to 12 words and partial points to 5, 13 or 14 words. For a page title, length in characters matters more than the word count, because Google truncates title links to fit the device width."],
          ["Should a headline include a number?", "A number makes the promise specific, such as 7 ways or a year, and the Headline Analyzer gives 10 points for any digit. Use a number only when the page really is a list or the year matters, because a padded count disappoints readers."],
          ["Does the headline have to match the title tag?", "No, but the two should agree. The headline is the visible h1 on the page, and the title tag is what Google usually shows as the title link. Google's title link documentation lists both the title element and h1 headings among its sources, so a title and headline that say the same thing give Google one clear message."],
          ["Is my headline sent anywhere?", "No. The Headline Analyzer runs in your browser, and the headline you type is not sent to a server or stored."],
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
      guideUpdated: "December 2026 against Google Search Central's featured snippets documentation and Ahrefs' July 2025 study of SERP features",
      guide: {
        about: [
          "The Featured Snippet Checker is a free Passive Array tool, with no sign-up, that tests whether an answer block from your page has the shape Google commonly uses for a paragraph, list or table featured snippet. A featured snippet is a special box in Google Search that reverses the usual result format, showing the descriptive snippet first and the page link after it, according to Google Search Central's featured snippets documentation. The check runs in your browser as you type, so nothing you paste is sent anywhere.",
          "The Featured Snippet Checker first decides the format. With Format set to Detect automatically, a block of 2 or more lines where at least 60% of the lines contain a | character or a tab is read as a table. A block of 3 or more lines where at least 60% of the lines start with a bullet, a number or Step 1, or where every line is 18 words or fewer, is read as a list. Anything else is read as a paragraph. Choose Paragraph, List or Table in the Format menu to override the detection.",
          "The result shows four figures for the format found (for a paragraph: words, sentences and characters; for a list: items, the longest item and the average item; for a table: rows, columns and cells), a verdict and a list of checks. Each check is marked as a pass, a warning, a failure or a note, and most warnings and failures come with a suggested fix.",
        ],
        how: [
          "Type the question you want the page to answer in Question you want to answer, the way a searcher would type it, for example how long does it take to learn SEO.",
          "Paste the passage from your page that answers it into Your answer block: one paragraph, a list with one item per line, or a table with cells separated by | or tabs.",
          "Leave Format on Detect automatically, or choose Paragraph, List or Table if the detected format is wrong.",
          "Read the verdict and fix the checks marked with a cross first, then the warnings. The result updates as you edit.",
          "Copy the improved block back into the page, directly under a heading that states the question.",
        ],
        sections: [
          {
            h: "What does the Featured Snippet Checker test for each format?",
            p: ["The Featured Snippet Checker applies a different set of checks to each format. The ranges come from snippets people have observed in Google results, not from rules Google publishes."],
            list: [
              "Paragraph length: 40 to 60 words passes, 30 to 75 words gets a warning, and anything shorter or longer fails.",
              "One paragraph: an answer spread over more than one line or paragraph gets a warning.",
              "Answer first: a first sentence that opens with a lead-in such as well, basically, in this article, it depends or have you ever fails, because the answer should come first.",
              "Question words: the first sentence should repeat at least half of the question's key words, which are the words longer than 2 letters that are not common function words such as how, is or the.",
              "Short opening: a first sentence of 30 words or fewer passes.",
              "Neutral and self-contained: the words we, our, us, click, buy, sign up, contact us or subscribe anywhere in a paragraph answer get a warning, and so does a first sentence that points to this, above, below or see the, unless it starts with This is or This means.",
              "Lists: 3 to 8 items passes, more than 8 gets a note because Google commonly shows about 8 items and a more items link, and fewer than 3 fails. Items over 15 words get a warning, and when the question starts with how or contains step, steps, process, install, set up or make, a list that is not numbered gets a warning.",
              "Tables: a header row plus at least 2 data rows passes, 2 to 4 columns passes, more than 4 columns gets a warning, rows with different numbers of cells get a warning, and data cells over 6 words get a warning.",
              "Lists and tables also get a warning when none of the question's key words appear anywhere in the block.",
            ],
          },
          {
            h: "What do the Featured Snippet Checker's verdicts mean?",
            p: [
              "The Featured Snippet Checker gives one of three verdicts. Not snippet shaped yet means at least one check failed. Close means nothing failed but at least one check has a warning. Snippet shaped means no check failed or warned; notes, such as the reminder to put the question heading directly above a list, do not change the verdict.",
              "The tool's own sample, the question What is a featured snippet? with a 54-word, 2-sentence definition, is rated Snippet shaped: the first sentence is 28 words long and repeats both key words of the question. An answer that reads In this article we will explain featured snippets. They are boxes. is rated Not snippet shaped yet. It fails on length, at 11 words, and on the lead-in opening, and it gets warnings for the word we and for the word this in its first sentence.",
              "Four meta description tips pasted as plain lines under the question How to write a meta description are rated Close, because a how question expects numbered steps. Numbering the same lines 1 to 4 makes the block Snippet shaped.",
            ],
          },
          {
            h: "Do featured snippets still appear in Google, and how do you win one?",
            p: [
              "Featured snippets still appear in Google Search, but on far fewer results pages since AI Overviews spread. Ahrefs' study of 1,000,000 US desktop results pages, published July 22, 2025, found featured snippets on 15.41% of the pages in January 2025 and on 5.53% in June 2025, a fall of 64% that closely tracked the growth of AI Overviews. Shaping an answer block still costs little, but a featured snippet is a smaller prize than it was.",
              "Google Search Central's documentation says Google's systems determine whether a page would make a good featured snippet for a search and, if so, elevate it, and it offers no way for site owners to mark a page as a featured snippet. The page normally has to rank on the first page for the query already, which is why the Featured Snippet Checker's result note says a well shaped answer does not earn a snippet on its own.",
              "To give a page its best chance, pick a query where a featured snippet already shows and your page ranks on the first page, match the format of the current snippet, and put a direct answer of the right shape under a heading that restates the question.",
            ],
          },
          {
            h: "What are the limits of the Featured Snippet Checker?",
            p: ["The Featured Snippet Checker checks the shape of an answer, not its quality or its rankings. Its limits:"],
            list: [
              "No search data. The tool does not look up whether a query shows a featured snippet, which page holds it or where your page ranks.",
              "Observed ranges, not rules. Google publishes no word count, item count or column count for featured snippets.",
              "Simple word matching. Question key words are matched by the start of each word, so snippet matches snippets, but a synonym such as box for snippet does not count.",
              "A blunt promotion check. The words us and click are flagged anywhere in a paragraph answer, so a neutral answer that mentions US prices or click-through rate gets a warning. Ignore that warning when the wording really is neutral.",
              "Pasted text only. The tool cannot see the page's HTML, so it cannot confirm that a list uses ol or ul markup or that a table uses th header cells.",
              "Other result types are not checked, including video snippets, People Also Ask answers and AI Overviews.",
            ],
          },
        ],
        faq: [
          ["How long should a featured snippet answer be?", "A paragraph answer of about 40 to 60 words is the range most often seen in featured snippets, and the Featured Snippet Checker passes answers in that range. Google publishes no word count, so treat the range as a target for a tight, complete answer, not a rule. Lists usually show in full at 3 to 8 short items."],
          ["How do I get a featured snippet?", "Rank on the first page for the question first, because Google's systems choose featured snippets from pages in the results. Then put a direct answer under a heading that states the question, in the format the current snippet uses. Google Search Central offers no way to mark a page as a featured snippet."],
          ["Can I stop Google using my text as a featured snippet?", "Yes. The nosnippet rule blocks both featured snippets and regular snippets for a page, and the data-nosnippet attribute keeps the text it marks out of both. Google Search Central says a lower max-snippet value can reduce the chance of a featured snippet while keeping regular snippets, but only nosnippet is guaranteed to stop one."],
          ["Is there structured data for featured snippets?", "No. Google Search Central's featured snippets documentation names no markup for them. Google takes the passage from the page's visible text, so the wording of the answer and its HTML structure, a paragraph, an ol or ul list, or a table with th header cells, are what you control."],
          ["Is my text sent anywhere?", "No. The Featured Snippet Checker runs entirely in your browser, and the question and answer you paste are not sent to a server or stored."],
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
      guideUpdated: "December 2026 against the tool's line and word comparison code",
      guide: {
        about: [
          "The Text Diff Checker is a free Passive Array tool, with no sign-up, that compares two versions of a text and shows which lines were added, removed or changed, with the changed words highlighted inside each edited line. It suits checking what an editor or client changed in a draft, or comparing two versions of a page's copy, a robots.txt file or a block of code. The comparison runs in your browser, so neither text is uploaded.",
          "The Text Diff Checker compares line by line first. It splits both texts into lines, sets aside the lines that match at the start and at the end, and finds the longest common subsequence of the lines in between: the largest set of lines that appear in both texts in the same order. Those lines are unchanged, every other line of the original counts as removed, and every other line of the changed text counts as added. The longest common subsequence is worked out with a full dynamic programming table, the textbook method, not the Myers algorithm that Git uses by default, so on texts with many similar lines the grouping can differ slightly from git diff.",
          "Removed and added lines that sit together form a block. Within a block, the Text Diff Checker pairs the first removed line with the first added line, the second with the second, and so on, and compares each pair word by word with the same longest common subsequence method, on words split at spaces. If at least 40% of the words are kept, measured against the longer of the two lines, the pair is shown as one changed line, with the removed words struck through in red and the new words highlighted in green. Otherwise the pair is shown as a removed line and an added line. Words are compared whole, with their punctuation attached, so a change from page. to page, marks the whole word; there is no character level comparison.",
          "The result shows five figures: Lines added, Lines removed, Lines changed, Lines unchanged, and Words, the word count of the original and of the changed text with the difference. The verdict is No differences when the texts match, or Texts differ with the share of lines that are unchanged, out of all unchanged, changed, added and removed lines. The Differences panel marks added lines with a + on green, removed lines with a - on red and unchanged lines with a blank margin, and folds long runs of unchanged lines into a single line such as 12 unchanged lines, keeping up to two lines of context next to each change.",
        ],
        how: [
          "Paste the original text into the Original text box, replacing the sample note about meta descriptions.",
          "Paste the new version into the Changed text box.",
          "Leave Ignore differences in spacing ticked to treat lines as equal when they differ only in spaces, tabs or white space at the start or end. Tick Ignore upper and lower case to treat capital and small letters as the same.",
          "Read the figures and the verdict, which update as you type, then go through the Differences panel from top to bottom.",
        ],
        sections: [
          {
            h: "Example: what does the Text Diff Checker show for the sample?",
            p: [
              "The sample compares two versions of a five-line note on writing meta descriptions. The Text Diff Checker reports 1 line added, 1 removed, 1 changed and 3 unchanged, Words 32 to 40 (+8), and the verdict Texts differ, 50.0% of lines are unchanged.",
              "The changed line is the second. \"A meta description is a short summary of a page.\" became \"A meta description is a short summary of a page, shown under the title in search results.\" Nine of the original ten words are kept, which is 56% of the sixteen words in the longer line, above the 40% rule, so the line is shown as changed: page. is struck through and the eight new words are highlighted. The line Use the main keyword once. was removed, and End with a reason to click. was added at the end.",
            ],
          },
          {
            h: "Why is an edited line shown as removed and added?",
            p: ["The Text Diff Checker shows an edit as a separate removed line and added line in these cases, tested against its code in December 2026:"],
            list: [
              "Fewer than 40% of the words were kept, measured against the longer line. A rewritten sentence fails the test, and so does a short line that grew to more than two and a half times its length, even with no words removed.",
              "Pairing is by position within a block. If a line was deleted just before an edited line, the deleted line is paired with the edited one, the pair fails the test, and the result shows two removed lines and one added line.",
              "A line was split in two or two lines were joined. The comparison works on lines, so new line breaks count as changes.",
              "Ignore differences in spacing is off, so an extra space or a tab makes two lines different.",
            ],
          },
          {
            h: "What are the Text Diff Checker's limits?",
            p: ["The Text Diff Checker compares plain text in the browser, with these limits:"],
            list: [
              "Each text can be up to 2,000 lines and 200,000 characters. A longer text gives an error asking you to compare the document in sections.",
              "Moved text is not detected. A paragraph moved to another place shows as removed in one place and added in the other.",
              "Word highlighting reads the first 600 pieces of a line, counting words and the spaces between them separately, which is about 300 words. In a changed line longer than that, the rest of the line is not shown, so split very long paragraphs into sentences before you compare them.",
              "Formatting such as bold text, links and fonts is not compared. To compare markup, paste the HTML source as text.",
              "There is no download or share link for the result. Copy what you need from the Differences panel.",
            ],
          },
          {
            h: "Can the Text Diff Checker compare two web pages?",
            p: [
              "Not directly: the Text Diff Checker compares pasted text only. Copy the text or the HTML source of each page into the two boxes to see the exact lines that differ.",
              "To measure how much wording two live pages share without copying them, use the Page Similarity Checker, which fetches two URLs and gives a similarity score and the longest shared passages. To compare a page with an earlier copy of itself, paste the old version from your editor's revision history or from a saved file.",
            ],
          },
        ],
        faq: [
          ["What does diff mean?", "Diff is short for difference. A diff lists the changes needed to turn one text into another: the lines removed from the original and the lines added in the new version. The name comes from the Unix diff command of the 1970s, and the Text Diff Checker shows its result in the same + and - style."],
          ["Why does the Text Diff Checker say No differences when I can see a change?", "An ignore option is on. With Ignore differences in spacing ticked, the default, lines that differ only in spaces or tabs count as equal, and with Ignore upper and lower case ticked, Page and page count as equal. Untick both options to compare the texts exactly."],
          ["Does the Text Diff Checker work for code?", "Yes, for a quick comparison. Code is compared line by line like any text, and Ignore differences in spacing hides changes in indentation. There is no syntax highlighting, and for whole projects a version control tool such as Git is a better fit."],
          ["How is the Text Diff Checker different from the Duplicate Line Remover?", "The Text Diff Checker compares two texts and shows what changed between them. The Duplicate Line Remover works on one list and removes the lines that repeat inside it."],
          ["Is my text uploaded?", "No. The Text Diff Checker runs in your browser; neither text is sent to a server or stored."],
        ],
      },
    },
    {
      slug: "page-similarity-checker", name: "Page Similarity Checker", kind: "F", button: "Compare pages",
      lead: "Fetch two URLs and measure how much of their main text is the same, with a Jaccard similarity score and the longest passages they share.",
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
      guideUpdated: "December 2026 against the tool's comparison code, Google Search Central's documentation on duplicate URLs and Google's spam policies",
      guide: {
        about: [
          "The Page Similarity Checker is a free Passive Array tool, with no sign-up, that fetches two web pages, extracts the main text of each and measures how much of that text the two pages share. Passive Array's server fetches both addresses when you press Compare pages and stores nothing. Use it to compare location pages or product pages built from one template, two blog posts that target similar searches, or a page and a suspected copy on another site.",
          "The Page Similarity Checker compares shingles: overlapping runs of words. With runs of 4 words, the text the quick brown fox jumps gives two shingles, the quick brown fox and quick brown fox jumps. Before comparing, both texts are lower-cased and split into words, so punctuation and spacing are ignored, and each distinct run is counted once. The Similarity score is the Jaccard index: the number of runs found on both pages divided by the number of distinct runs found on either page, as a percentage. It is not cosine similarity and it does not compare meaning, only exact runs of words.",
          "Main text means the text of the page's main element, or of its article element when there is no main element, or else of the body, with navigation, header, footer, aside, form, script and style elements removed. If 80 characters or fewer are left, the Page Similarity Checker uses the whole body text instead, menus and footer included.",
          "The result shows four figures: Similarity, the Jaccard score; Of first page found in second and Of second page found in first, the share of each page's runs that also appear on the other page; and Words, the length of each main text. Under them come a verdict, a Pages compared table with each page's final address, title, HTTP status and word count, and up to 12 Longest shared passages: runs of at least 5 words (6 with 6 word runs) that appear on both pages, longest first.",
        ],
        how: [
          "Enter the full address of the First page, such as https://example.com/page-a/.",
          "Enter the Second page. It can be on the same site or on another site.",
          "Choose Match on runs of: 3, 4 or 6 words. Leave it at 4 words for a general check.",
          "Press Compare pages and read the Similarity score, the verdict and the Longest shared passages.",
          "Rewrite or remove the shared passages that do not need to be on both pages, or choose one page as the canonical version, then compare the pages again.",
        ],
        sections: [
          {
            h: "What do the Page Similarity Checker's scores mean?",
            p: [
              "The Page Similarity Checker gives one of four verdicts from the Similarity score. The bands are the tool's own working guide, not numbers published by Google.",
              "The two one way figures matter when the pages differ in length. If a short page is copied in full inside a long one, Of first page found in second can be close to 100% while the Similarity score stays low, because the long page has many runs of its own.",
            ],
            list: [
              "80% or more: Near duplicates. The pages share almost all of their main text, and search engines are likely to show only one of them.",
              "40% to under 80%: Heavy overlap. Check that each page has a distinct purpose, or point one at the other with a canonical tag.",
              "15% to under 40%: Some overlap, often boilerplate such as intros, calls to action or shared sections.",
              "Under 15%: Distinct. The pages share little of their main text.",
            ],
          },
          {
            h: "What percentage of similarity counts as duplicate content for Google?",
            p: [
              "Google publishes no duplicate content percentage. Google Search Central's documentation on duplicate URLs says Google decides which pages, if any, are duplicates based on the similarity of their content, and it gives no threshold. The Page Similarity Checker's 15%, 40% and 80% bands are therefore a working guide set by the tool, not Google's numbers.",
              "Duplicate content is not a penalty in itself. Google's September 2008 Search Central blog post on the duplicate content penalty says duplication is filtered rather than punished unless it is meant to deceive, and Google groups duplicate URLs and shows the one it picks as canonical. The cost is that Google may show a different page from the one you want. Copying from other sites is a separate matter: Google's spam policies count republishing other sites' content without adding original content or value as scraping.",
            ],
          },
          {
            h: "Which run length should I choose: 3, 4 or 6 words?",
            p: [
              "Shorter runs give higher scores. With 3 word runs, common phrases such as one of the match by chance, so two pages on the same subject share more runs. With 6 word runs, only longer copied passages count, so scores fall. In a test with two 73-word location pages that differ only in the city name, the Page Similarity Checker scored 84.4% with 3 word runs, 84.2% with 4 and 83.8% with 6.",
              "Use 6 word runs to find copied passages, 3 word runs to find pages that reuse the same phrasing, and the default 4 for a general check. Keep the same run length when you compare several pairs of pages, because scores from different run lengths are not comparable.",
            ],
          },
          {
            h: "Example: how similar are two location pages built from one template?",
            p: [
              "In a test, two location pages for a plumber, one for London and one for Leeds, each had a heading and a 73-word main text that differed only in the city name, inside the same menu and footer. With 4 word runs, the Page Similarity Checker reported 84.2% Similarity, 91.4% of each page found in the other, and the verdict Near duplicates. The longest shared passage ran to 67 words. The menu and footer were not counted, because both pages put their content in a main element.",
              "Swapping the place name is not enough to make pages like these distinct. Give each location page facts that apply only there, such as the areas served, local prices, staff, opening hours or reviews, then compare the pages again.",
            ],
          },
          {
            h: "What can the Page Similarity Checker not see?",
            p: ["The Page Similarity Checker measures shared wording in the HTML the server sends. Its limits:"],
            list: [
              "Content added by JavaScript. A page that builds its text in the browser can show few words, or the error that one of the pages has almost no text in its HTML.",
              "Meaning. Two pages that say the same thing in different words score low, because the tool compares exact runs of words, not paraphrases or translations.",
              "Position. Shingles ignore where a passage sits, so moving paragraphs around does not change the score.",
              "Boilerplate inside the main content, such as a repeated call to action, is counted, while boilerplate outside it is ignored.",
              "Titles, meta descriptions, images and structured data are not compared. The title is shown only to confirm which page was fetched.",
              "One fetch per page. A page that blocks automated requests, needs a login or answers differently by location may fail or return different text, and HTML beyond the first 1,500 KB is not read.",
            ],
          },
        ],
        faq: [
          ["What similarity percentage counts as duplicate content?", "Google publishes no percentage. The Page Similarity Checker calls pages near duplicates at 80% or more and heavy overlap from 40%, but those bands are the tool's own working guide. Google decides which pages are duplicates from the similarity of their content, with no published threshold."],
          ["Is duplicate content penalised by Google?", "Not in itself. Google filters duplicates and shows the version it picks as canonical, so the cost is that the wrong page may be shown. Copying other sites' content without adding original content or value can break Google's spam policy on scraping."],
          ["Why is the score low for two pages that look alike?", "The Page Similarity Checker compares main content only, so shared menus, headers and footers are ignored, and it compares exact runs of words, so reworded text does not match. If the pages load their text with JavaScript, the tool sees little of it."],
          ["How do I fix two pages that are near duplicates?", "Decide whether both pages need to exist. If they serve the same search, merge them and 301 redirect the weaker address to the stronger one. If both must stay, add a rel=canonical link from the copy to the main page. If they serve different searches, rewrite the shared passages so each page answers its own question."],
          ["Can I compare two pasted texts instead of two URLs?", "Not in the Page Similarity Checker, which fetches URLs. To compare two pasted texts line by line, use the Text Diff Checker, and to check whether pages have enough main text of their own, use the Thin Content Checker."],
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
      guideUpdated: "December 2026 against the tool's word count rules and Google's helpful content guidance",
      guide: {
        about: [
          "The Thin Content Checker is a free Passive Array tool, with no sign-up, that fetches up to 30 web pages, counts the words of main content on each and flags every page under a word threshold you set, 300 by default. Word count is only a first filter: it finds the shortest pages on a site so you can review them, but it does not measure whether a page is helpful, and Google publishes no minimum word count.",
          "The Thin Content Checker's server fetches the URLs 4 at a time, follows up to 8 redirects with a limit of 9 seconds per request, and reads up to the first 1,500 KB of HTML. Main content is the text inside the page's main element, or else its article element, or else the whole body, after removing nav, header, footer, aside and form elements, scripts, styles and embedded frames. If that leaves 80 characters or fewer, the tool counts the whole page's visible text instead. Nothing is stored.",
          "A word is a run of letters or digits, with apostrophes and hyphens allowed inside it, so don't and e-mail each count as one word and 2026 counts as a word. The Thin Content Checker counts two figures per page: main content words, which are compared with the threshold, and whole page words, which include the menus and footer.",
          "The result shows five figures: Pages checked, the number of pages under the threshold, Median words, Shortest and Longest. The verdict is None flagged, the number of short pages, or Nothing loaded when no page could be fetched. The Word counts by page table lists each URL with Thin, OK or Error, both word counts, the HTTP status, with noindex added when a robots, googlebot or bingbot meta tag or an X-Robots-Tag header says noindex or none, and the page title. Errors come first, then pages from shortest to longest, and the table downloads as thin-content.csv.",
        ],
        how: [
          "Paste up to 30 page URLs, one per line. Only the first address on each line is read, repeated URLs are removed, and lines that are not valid URLs are skipped.",
          "Set Flag pages under to the word count you want to check against, from 1 to 10,000. The default is 300.",
          "Press Check pages and wait for the progress count to finish.",
          "Open each flagged page and decide whether it does its job as it is, needs more content, should be merged with a stronger page, or should be removed or set to noindex.",
          "Download the CSV to keep a record, and run the check again after you change the pages.",
        ],
        sections: [
          {
            h: "How many words does a page need to avoid thin content?",
            p: [
              "There is no number. Google's guidance on creating helpful, reliable, people-first content asks whether you are writing to a particular word count because you have heard that Google has a preferred word count, and answers: \"No, we don't.\" Google's Search Console Help describes the manual action Thin content with little or no added value in terms of low-quality or shallow pages, such as thin affiliate pages, scraped content, low-quality guest blog posts and doorways, and gives no word count.",
              "The Thin Content Checker's default of 300 words is a starting filter chosen by the tool, not a Google rule. A contact page, a product page with a clear photo, price and specification, or a short definition can be complete with far fewer words, while a 1,500 word article that repeats itself can still be thin. Set the threshold to fit the page type: lower for product pages, higher for guides.",
            ],
          },
          {
            h: "Example: what does the Thin Content Checker report for three pages?",
            p: [
              "On 23 December 2026, the Thin Content Checker's own test checked three Passive Array pages, the home page, the Pricing page and the About page, with the default threshold of 300 words. It reported 3 pages checked, 0 under 300 words, a median of 1,141 words, a shortest page of 418 words and a longest of 2,560, and the verdict None flagged.",
              "The About page had 418 main content words against 671 on the whole page, the Pricing page 1,141 against 1,394, and the home page 2,560 against 2,847. The gap of about 250 to 290 words per page is the menu, header and footer, which the main content count leaves out.",
            ],
          },
          {
            h: "Why is the word count lower or higher than expected?",
            p: ["The Thin Content Checker reads the HTML the server sends, with fixed rules, tested against its code in December 2026. The count can be off for these reasons:"],
            list: [
              "Content added by JavaScript is not counted. Single page apps and some page builders show very low counts.",
              "A page with no main or article element is counted from the whole body minus nav, header, footer, aside and form elements, so menus and sidebars built from plain div elements are counted as main content.",
              "Header elements inside the main content, such as an article header holding the title and byline, are removed too.",
              "If the main content has 80 characters or fewer, the whole page is counted, so a near-empty page with a large footer can look longer than it is.",
              "Languages written without spaces between words, such as Chinese, Japanese and Thai, count each unbroken run of characters as one word, so their counts are far too low.",
              "Text inside images, videos, PDF files and embedded frames is not counted.",
            ],
          },
          {
            h: "What are the Thin Content Checker's other limits?",
            p: ["Beyond the word count rules, the Thin Content Checker has these limits:"],
            list: [
              "Up to 30 URLs per run. Split longer lists into batches.",
              "An error page that returns HTML, such as a 404 page, is counted like any other page and shows its status, so check the Status column. An address that returns something other than HTML is shown as an error.",
              "Some servers block automated requests, need a login or answer differently by location, so a page can fail or return different content.",
              "HTML beyond the first 1,500 KB is not read.",
              "Word count says nothing about quality or duplication. To find pages that repeat each other, compare them in the Page Similarity Checker.",
            ],
          },
          {
            h: "What should I do with a thin page?",
            p: [
              "Decide what the page is for before adding words. If the page answers a real need, add what a visitor needs to act, such as prices, steps, examples or answers to common questions. If several short pages cover one topic, merge them into one page and 301 redirect the others to it. If a page has no purpose, remove it or keep it out of search with a noindex tag.",
              "Adding filler to reach a word count does not make a page more helpful, and Google's guidance treats writing to a word count as a warning sign. Run the Thin Content Checker again after the changes to confirm the new counts.",
            ],
          },
        ],
        faq: [
          ["Does Google penalise thin content?", "Google can apply the manual action Thin content with little or no added value, which Search Console Help describes as low-quality or shallow pages such as thin affiliate pages, scraped content and doorways. Short pages that serve their purpose are not the target; the problem is pages that add little original value."],
          ["Why does a page show Error?", "The fetch failed: the server did not answer within 9 seconds, refused the request, redirected more than 8 times, or returned something other than an HTML page. The Thin Content Checker puts the error message in the Title column."],
          ["Can I check a whole sitemap?", "Not in one run, because the Thin Content Checker takes 30 URLs at a time. Extract the URLs with the Sitemap URL Extractor, then paste them in batches of 30."],
          ["What is the difference between the Thin Content Checker and the Web Page Word Counter?", "The Web Page Word Counter looks at one page in detail, with characters, sentences, reading time and the most used terms. The Thin Content Checker counts main content words on up to 30 pages at once and flags the short ones."],
          ["Should I noindex short pages?", "Only pages with no search value, such as near-empty tag archives or internal search results. A short page that answers a real search, such as a contact page or a product page, should stay indexed."],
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
      lead: "Find when a web page was published and last modified, from its structured data, meta tags, time elements, URL and Last-Modified header.",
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
      guideUpdated: "December 2026 against the tool's date rules and Google Search Central's Influence your byline dates page",
      guide: {
        about: [
          "The Publish Date Finder is a free Passive Array tool, with no sign-up, that fetches a web page and lists every published and modified date the page declares in its HTML and its HTTP headers, then picks the most reliable published date and the most reliable last modified date. Pages often state their dates in several places that do not agree, so the Publish Date Finder shows every source side by side and warns when strong sources conflict. Passive Array's server fetches the page at the moment you check it, and nothing is stored.",
          "The Publish Date Finder reads six kinds of date signal: JSON-LD structured data, meta tags, microdata, HTML time elements, a date in the URL path and the Last-Modified HTTP header. Each source has a fixed weight in the tool's code, from 10 for datePublished and dateModified in JSON-LD down to 2 for the Last-Modified header. The published and last modified dates in the result are the readable dates with the highest weight.",
          "The result shows three figures: Published, Last modified and Date sources found. The Every date found table lists each date with its type (Published, Modified or Unlabelled), its source, the field, the value exactly as the page states it and the date as the tool read it, and downloads as page-dates.csv. Values that include a time are shown in UTC. The Reading the result panel names the source of each chosen date and lists any warnings.",
        ],
        how: [
          "Enter the full address of the page, such as an article or a blog post, and press Find dates. The Publish Date Finder checks one URL at a time and reads the final page after any redirects.",
          "Read the Published and Last modified figures, then the lines in Reading the result that name the source of each date.",
          "Scan the Every date found table for dates that differ between sources, and for rows marked Unlabelled or Not a readable date.",
          "If you own the page, make the structured data, the meta tags and the visible date agree, then check the page again.",
        ],
        sections: [
          {
            h: "Which date signals does the Publish Date Finder read, and in what order?",
            p: [
              "The Publish Date Finder ranks every date it finds by a fixed weight, and the date with the highest weight wins. When two dates have the same weight, the one found first wins, and the tool searches in this order: JSON-LD, meta tags, microdata, time elements, the Last-Modified header, then the URL. The weights, from strongest to weakest, as set in the tool's code in December 2026:",
            ],
            list: [
              "10: datePublished and dateModified in JSON-LD structured data, including items inside an @graph and objects nested inside other items.",
              "9: the article:published_time and article:modified_time meta tags.",
              "8: the og:updated_time, og:article:published_time and og:article:modified_time meta tags.",
              "7: microdata, meaning an element with itemprop set to datePublished, dateCreated, uploadDate or dateModified, read from its content attribute, then its datetime attribute, then its text.",
              "6: dateCreated and uploadDate in JSON-LD, read as published dates; the meta tags date, dc.date, dc.date.issued, dcterms.created, pubdate, publishdate, publish-date, parsely-pub-date and sailthru.date for the published date; and dc.date.modified and dcterms.modified for the modified date.",
              "5: the meta tags lastmod, revised and last-modified, read as modified dates.",
              "4: HTML time elements with a datetime attribute, the first 15 on the page. A time element counts as Modified when its class, or its parent's class, contains updat or modif, as Published when it has the pubdate attribute or a class containing publish, posted or entry-date, and otherwise as Unlabelled, which is listed but never chosen.",
              "3: a date in the URL path, such as /2025/03/ or /2025/03/14/, read as the published date. When the path has no day, the first of the month is used.",
              "2: the Last-Modified HTTP header, read as a modified date.",
            ],
          },
          {
            h: "What do the warnings in the Publish Date Finder mean?",
            p: [
              "The Publish Date Finder adds a warning or a note to Reading the result when the dates look wrong. Only sources with a weight of 5 or more, which are JSON-LD, microdata and date meta tags, count in the checks for disagreeing dates:",
            ],
            list: [
              "No date was found in the HTML or the headers: the page declares no date anywhere the tool looks. For an article, add datePublished and dateModified in Article structured data and show the date on the page.",
              "Sources disagree on the published date, or on the modified date: two or more strong sources give different days, and the tool lists the days so you can find the wrong one.",
              "The modified date is earlier than the published date: the strongest modified date is more than a day before the published date.",
              "At least one date is in the future: a date is more than a day after the moment of the check.",
              "Some values could not be read as dates: a field holds text the tool cannot parse, or a year before 1990 or after 2100. ISO 8601, for example 2025-03-14T09:00:00+00:00, is the safest format.",
              "This is the only modified date and it is a weak source: the last modified date comes only from a time element or the Last-Modified header.",
              "The Last-Modified header note: the header describes the response the server sent, and on many sites it changes with every deploy, so it is weak evidence of when the content changed.",
            ],
          },
          {
            h: "How does Google decide which date to show for a page?",
            p: [
              "Google does not rely on one date signal. Google Search Central's page Influence your byline dates in Google Search says Google doesn't depend on a single date factor because all factors can be prone to issues, and that Google does not guarantee a byline date will be shown in search results, whether the date is visible or in structured data.",
              "Google's page recommends a user-visible date, featured prominently and labelled with text such as Published or Last updated, plus structured data on a CreativeWork type such as Article, BlogPosting or VideoObject with the datePublished and dateModified fields. Its best practices are to keep the visible and structured dates consistent, to give the correct time zone, allowing for daylight saving time, when a time zone is used, not to use future dates or the date of an event the page describes, and to remove other dates from the page if Google picks the wrong one.",
              "Google's Article structured data documentation asks for datePublished and dateModified in ISO 8601 format and recommends adding time zone information; without it, Google uses the time zone of Googlebot. The Publish Date Finder checks the structured data and meta tag side of this advice. It cannot see a visible date that has no markup, so compare its result with what the page shows, and use the Schema Validator to check the rest of the structured data.",
            ],
          },
          {
            h: "Example: what does the Publish Date Finder report when dates disagree?",
            p: [
              "A test page at https://example.com/2025/03/pour-over-coffee/ declares seven dates: BlogPosting JSON-LD with datePublished 2025-03-14T09:00:00+00:00 and dateModified 2025-06-02T10:30:00+00:00, an article:published_time meta tag of 2025-03-12T08:00:00+00:00, two time elements with the classes published (2025-03-14) and updated (2025-06-02), the /2025/03/ path in the URL, and a Last-Modified header of Mon, 15 Dec 2025 04:00:00 GMT.",
              "Run through the Publish Date Finder's code in December 2026, the test page gives Published 2025-03-14 and Last modified 2025-06-02, both from the JSON-LD, because a weight of 10 beats every other source. The tool warns that sources disagree on the published date, 2025-03-14 against 2025-03-12, because the meta tag is two days earlier than the structured data. The time elements, the URL date, read as 2025-03-01, and the Last-Modified header, 2025-12-15, are listed in the table but do not count in the disagreement check, because their weights are below 5.",
            ],
          },
          {
            h: "What can the Publish Date Finder not tell you?",
            p: ["The Publish Date Finder reports the dates a page declares, not the date the content was really written or changed. Its limits:"],
            list: [
              "Declared dates can be wrong. A site can put any date in its markup, and some themes update dateModified on every save or every deploy.",
              "Plain text dates are missed. A date shown only as text, such as 14 March 2025 with no time element or other markup, is not found.",
              "JavaScript is not run. The tool reads the HTML the server sends, so dates added by scripts after the page loads are not found.",
              "A visible date that disagrees is not flagged. Time elements have a weight of 4, below the threshold of 5 for the disagreement checks, so a time element that differs from the structured data is listed in the table but raises no warning.",
              "Only the page itself is read. XML sitemaps, RSS feeds and web archives such as the Internet Archive's Wayback Machine are not checked.",
            ],
          },
        ],
        faq: [
          ["How can I find out when a web page was published?", "Enter the URL in the Publish Date Finder, which reads the dates in the page's structured data, meta tags, time elements, URL and Last-Modified header. If the page declares no date, look for one in the visible text, the site's XML sitemap or the earliest snapshot in the Internet Archive's Wayback Machine, which shows that the page existed by that date."],
          ["Why does the Publish Date Finder find no date on a page that shows one?", "The visible date is probably plain text with no markup, or it is added by JavaScript after the page loads. The Publish Date Finder reads the HTML the server sends and looks only for marked up dates, the URL and the Last-Modified header."],
          ["Which date does Google show in search results?", "Google chooses the date itself from several signals and does not guarantee to show one. Google Search Central recommends a prominent visible date plus datePublished and dateModified in structured data, kept consistent with each other, and no future dates."],
          ["Does changing the date improve rankings?", "Changing a date without changing the content is not a real update. Google's guidance on creating helpful content lists changing the date of pages to make them seem fresh when the content has not substantially changed as a warning sign. Change dateModified when the content has meaningfully changed."],
          ["Is the Last-Modified header the date the page was edited?", "Not necessarily. The Last-Modified HTTP header, defined in RFC 9110, gives the date the server believes the response it sent was last modified. On many sites it changes with every deploy or cache refresh, so the Publish Date Finder gives it the lowest weight, 2, and uses it only when no better modified date exists."],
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
        hs.forEach(function (h) { if (!h.id) h.id = uniqueId(h.text, used); });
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
          { note: "Each link points to an id made from the heading text. The links only work if the headings on your page carry the same ids, so copy the second block too, or check that your editor creates ids in the same way. " + (isHtml ? "Ids already present in your HTML are kept." : v.out === "md" ? "Many Markdown renderers, GitHub included, create ids like these automatically. The {#id} form is an extension that only some renderers support." : "") },
        ];
      },
      guideUpdated: "December 2026 against the tool's heading and id rules and Google's guidance on Read more deep links",
      guide: {
        about: [
          "The Table of Contents Generator is a free Passive Array tool, with no sign-up, that reads the headings of an article written in HTML or Markdown and builds a linked table of contents: a nested list in which each entry jumps to its section. It also gives every heading an id, the anchor a contents link points to, and prints the headings with those ids so the links work once they are in the page. Everything runs in your browser, so the article you paste is not uploaded.",
          "The Table of Contents Generator first decides the format. If the text contains an HTML heading tag, h1 to h6, it is read as HTML, and every heading tag that has text is used in page order. Otherwise it is read as Markdown: a heading is a line that starts with one to six # signs and a space (up to three leading spaces are allowed and closing # signs are dropped), or an underlined heading, a line of = signs for level 1 or of two or more - signs for level 2, under a line of text that has a blank line before it. Lines inside fenced code blocks, opened with three backticks or three tildes, are skipped. In Markdown headings, asterisks, underscores and backticks are removed and a link keeps only its text.",
          "Each id is made from the heading text by one rule: accents are removed (Café becomes cafe), letters are lower-cased, an ampersand becomes the word and, and every run of characters other than the letters a to z and the digits 0 to 9 becomes one hyphen, with hyphens trimmed from both ends. \"Café & Bar\" becomes cafe-and-bar and \"C# tips\" becomes c-tips. A heading with no Latin letters or digits, such as one written in Russian, Arabic or Chinese, gets the id section. When an id is already taken, by an earlier heading or by an id already in your HTML, a number is added: two headings called FAQ get faq and faq-2, and two Chinese headings get section and section-2. Ids already present in pasted HTML are kept as they are.",
          "The result shows four figures: Headings found, In the contents list (the headings within the levels you chose), Source read as (HTML or Markdown) and Deepest level. Below them come the table of contents, which downloads as contents.html or contents.md, and a Headings with matching ids block. A Skipped levels warning appears when a heading in the list jumps more than one level, such as an H2 followed by an H4.",
        ],
        how: [
          "Paste the HTML or Markdown of your article into the box, replacing the sample outline about starting a vegetable garden.",
          "Choose which headings to include: H2 only, H2 and H3 (the default), H2 to H4, or All headings.",
          "Choose the output, an HTML list or a Markdown list, and tick Numbered list if you want numbers instead of bullets. The result updates as you change the text or the options.",
          "Copy or download the table of contents and paste it into the article, usually after the introduction.",
          "Copy the Headings with matching ids block and use it to replace the headings in your page, or check that your editor gives headings the same ids, then click every contents link to test it.",
        ],
        sections: [
          {
            h: "What does the Table of Contents Generator output?",
            p: [
              "The HTML list is a nav element labelled Table of contents for screen readers, holding a nested bulleted list, or a numbered list when Numbered list is ticked, in which each sub-level sits inside its parent entry. The Markdown list indents each level by two spaces, or three for a numbered list, and writes every entry as a link such as [Raised beds](#raised-beds).",
              "The Headings with matching ids block is HTML when the source is HTML or the output is an HTML list: each heading written as a heading tag with an id attribute, ready to paste over the old one. When both the source and the output are Markdown, the block uses the {#id} form, as in ## Raised beds {#raised-beds}. That form is an extension supported by some Markdown processors, such as Pandoc and PHP Markdown Extra, but not by standard CommonMark or by GitHub.",
            ],
          },
          {
            h: "Why do table of contents links not jump to the right section?",
            p: ["A contents link jumps only when the page has an element with exactly the same id. The Table of Contents Generator cannot change your page, so links fail when the headings never received the ids from the second block, or when your editor makes its own ids by different rules:"],
            list: [
              "GitHub keeps accented and non-Latin letters, drops an ampersand instead of writing and, and numbers repeats -1, -2, so a second FAQ heading becomes faq-1 on GitHub but faq-2 here.",
              "WordPress blocks, page builders and other editors may add their own ids or none at all. Check the id of a heading with your browser's inspect tool before you publish.",
              "Ids are case sensitive, so a link to #Setup does not jump to a heading with the id setup.",
              "Ids already in pasted HTML are kept even when two headings share one, so fix duplicate ids in the source first.",
            ],
          },
          {
            h: "Example: what does the Table of Contents Generator build from the sample?",
            p: [
              "The sample is a Markdown outline for an article on starting a vegetable garden, with one H1, five H2 and six H3 headings. With the default settings, H2 and H3 as an HTML list, the Table of Contents Generator reports 12 headings found and 11 in the contents list, because the H1 title is outside the chosen levels, with the source read as Markdown and H3 as the deepest level.",
              "The list has five top-level entries, Choose a site, Plan your beds, What to plant first, Watering and care and Common questions, with Sunlight and Soil and drainage nested under the first. Their ids are choose-a-site, sunlight, soil-and-drainage and so on, and no Skipped levels warning appears, because every H3 follows an H2.",
            ],
          },
          {
            h: "Does a table of contents help SEO?",
            p: [
              "A table of contents is not a ranking factor that Google documents. Its value is navigation: readers of a long page can see what it covers and jump to the section they need. Google can show links to sections of a page in a search result, which its snippet documentation calls Read more deep links, but Google publishes no guarantee that they appear.",
              "Google's snippet documentation, checked in December 2026, lists three practices that increase the likelihood of Read more deep links: keep content immediately visible rather than hidden in tabs or expandable sections, avoid JavaScript that controls the scroll position when the page loads, and keep the hash fragment in the URL if the page uses the history API or changes the hash on load. Headings with matching ids give each section an address such a link can point to.",
            ],
          },
          {
            h: "What are the Table of Contents Generator's limits?",
            p: ["The Table of Contents Generator reads only the text you paste, with simple rules. Its limits, tested against its code in December 2026:"],
            list: [
              "One HTML heading tag anywhere makes the whole text read as HTML, so Markdown # headings around it are ignored.",
              "Markdown heading text loses every asterisk, underscore and backtick, so a heading written as snake_case_name is listed as snakecasename. Edit such entries by hand.",
              "An underlined Markdown heading is found only when a blank line comes before its line of text.",
              "Headings with no Latin letters or digits all get the ids section, section-2 and so on. The links work, but you may prefer to write your own ids for them.",
              "No URL is fetched. To see the heading outline of a live page, use the Heading Outline Extractor.",
            ],
          },
        ],
        faq: [
          ["Which headings should a table of contents include?", "H2 and H3 suit most articles, which is why the Table of Contents Generator uses them by default. H2 only keeps the contents of a long guide short, and H2 to H4 suits reference pages with deep sections. The H1 is the page title, so it is usually left out."],
          ["Where should a table of contents go on a page?", "Usually after the introduction and before the first section, so readers get the summary first and the map of the page next. The Table of Contents Generator wraps its HTML list in a nav element labelled Table of contents, so screen readers announce it as navigation."],
          ["Does the Table of Contents Generator change my headings?", "No. The Table of Contents Generator reads your headings and prints them again with ids added. You paste the new headings into your page yourself, or keep the ids your editor makes and change the links to match."],
          ["Can the Table of Contents Generator build a table of contents from a URL?", "No. The Table of Contents Generator works on pasted HTML or Markdown only. Copy the article from your editor's HTML or Markdown view and paste it in; the Markdown to HTML Converter can turn a Markdown draft into HTML first if your site needs HTML."],
          ["Is my article uploaded?", "No. The Table of Contents Generator runs in your browser, and the text you paste is not sent to a server or stored."],
        ],
      },
    },
    {
      slug: "text-summarizer", name: "Text Summarizer", kind: "C",
      lead: "Shorten a text to its key sentences. The extractive summarizer keeps the highest scoring sentences unchanged and runs in your browser, with no AI.",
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
      guideUpdated: "December 2026 against the tool's sentence scoring code",
      guide: {
        about: [
          "The Text Summarizer is a free Passive Array tool, with no sign-up, that shortens a text to its key sentences. It is an extractive summarizer: it scores every sentence of your text, keeps the highest scoring ones unchanged and shows them in their original order. No AI model is used and no server is called. The scoring runs in your browser, so the text you paste is not uploaded or stored.",
          "The Text Summarizer first splits the text into paragraphs at line breaks, then into sentences at a full stop, question mark, exclamation mark or ellipsis followed by a space and a capital letter, a digit, a quote mark or a bracket. It then lists the content words of each sentence: words of three or more characters, lower-cased, leaving out numbers and a list of 176 common English stop words such as the, and, which and would.",
          "Each content word gets a frequency, the number of times it appears in the whole text. A sentence's score is the sum of the frequencies of the distinct content words it contains, counting only words that appear more than once in the text, divided by the square root of the number of distinct content words in the sentence. The square root stops long sentences from winning on length alone. Sentences of fewer than 5 words score 0, and when two sentences tie, the earlier one wins.",
          "The result shows the summary, which downloads as summary.txt, and three figures: Sentences (kept out of the total), Words (in the summary out of the original) and Shortened by, the share of words removed. Below them, Terms that drive the scores charts the 10 most frequent content words, and Every sentence, scored lists each sentence with its position, a score from 0 to 100 relative to the top sentence, and a Kept badge.",
        ],
        how: [
          "Paste an article, report or long passage into the box, replacing the sample about how search engines crawl, index and rank pages. Keep the paragraph breaks.",
          "Set Sentences to keep, from 1 to 30. The default is 3, and the Text Summarizer always keeps at least one sentence fewer than the text has.",
          "Read the summary, which updates as you type, and check that each kept sentence makes sense without the sentences around it.",
          "Use the Every sentence, scored table to see why a sentence was dropped, and change Sentences to keep until the summary covers the main points.",
          "Edit the summary by hand before you use it, especially pronouns such as it or they that point back to a sentence that was left out.",
        ],
        sections: [
          {
            h: "Does the Text Summarizer use AI?",
            p: [
              "No. The Text Summarizer uses word frequency scoring written into its code, not a language model, and it sends nothing to a server. The same text and the same number of sentences always give the same summary.",
              "Because the Text Summarizer only selects existing sentences, it never adds facts or wording that are not in the source. The trade off is polish: it cannot paraphrase, merge two sentences into one or smooth a summary that reads abruptly.",
            ],
          },
          {
            h: "Example: what does the Text Summarizer keep from the sample?",
            p: [
              "The sample has 3 paragraphs, 12 sentences and 171 words on how search engines crawl, index and rank pages. With 3 sentences to keep, the Text Summarizer keeps sentences 1, 4 and 12: \"Search engines discover pages by following links\", \"Pages that many other pages link to are usually found sooner than pages with few links\" and the closing sentence that starts \"Good internal links help at every stage\", which together make a 48-word summary, 72% shorter. The most frequent content word is pages, with 10 uses, followed by search with 5 and links and page with 4 each.",
              "The sample also hides an off-topic sentence, \"The weather on the day of the search has no effect\". It scores 32 out of 100 and is dropped, because search is its only content word repeated elsewhere. \"This step is called indexing\" scores 0, because none of its content words, step, called and indexing, appears anywhere else, although the sentence carries a key definition. That shows the method's main weakness: it rewards repetition, not importance.",
            ],
          },
          {
            h: "When does an extractive summary work, and when does it fail?",
            p: ["An extractive summary works best on factual, well organised text in which the key terms repeat, such as news reports, how-to articles, reports and meeting notes. It works poorly on text that makes its main point only once, on dialogue and on lists without full sentences. The Text Summarizer's known weaknesses, tested against its code in December 2026:"],
            list: [
              "Dangling references. A kept sentence that starts with It or This can point back to a sentence that was dropped.",
              "No check for repetition. Two sentences that say nearly the same thing can both be kept, because both score highly on the same words.",
              "No position weighting. The first sentence or the conclusion gets no bonus for where it sits.",
              "No word stemming. Words are matched exactly after lower-casing, so page and pages, or index and indexing, count as different words.",
              "Abbreviations break sentences. Dr. Smith or U.S. Army followed by a capital letter is split as if the sentence ended, and paragraph breaks are lost, because the kept sentences are joined with spaces.",
              "English only. The stop word list is English, so in other languages common words are counted as content words and the scores mean little.",
              "Size. A run takes up to 300,000 characters, so summarise longer texts in sections, and the text needs at least two sentences.",
            ],
          },
          {
            h: "Can I use the Text Summarizer to write a meta description?",
            p: [
              "As a starting point only. Set Sentences to keep to 1 or 2, then rewrite the result so it describes the whole page in one or two sentences and stands alone without the article around it. Google's snippet documentation says identical descriptions across a site are not helpful, and that Google builds snippets mainly from the page content, using the meta description when it describes the page more accurately.",
              "Check the length of the rewritten description with the Character Counter before you publish it, because an extracted sentence is often longer than the space a search result shows.",
            ],
          },
        ],
        faq: [
          ["What is the difference between extractive and abstractive summaries?", "An extractive summary copies whole sentences from the source, as the Text Summarizer does. An abstractive summary writes new sentences, which reads more smoothly but needs a language model and can introduce statements that are not in the source."],
          ["Why did the Text Summarizer drop an important sentence?", "The score rewards content words that repeat across the text. A sentence that makes a key point in words used nowhere else, or that has fewer than 5 words, scores low. Raise Sentences to keep, or add the sentence back by hand."],
          ["How many sentences should a summary keep?", "There is no fixed rule. Start with the default of 3 for a text of a few hundred words and raise the number for longer texts, checking that each main point appears once. The Text Summarizer keeps at most 30 sentences, and always one fewer than the text has."],
          ["Can the Text Summarizer summarise a web page from its URL?", "No. The Text Summarizer works on pasted text only. To get clean text from a page's HTML first, use the HTML to Text Converter, then paste the result in."],
          ["Is my text sent anywhere?", "No. The Text Summarizer works out the summary in your browser, and the text you paste is not uploaded or stored."],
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
      guideUpdated: "December 2026 against the tool's 176 word English stop list and Google's 2019 BERT announcement",
      guide: {
        about: [
          "The Stop Word Remover is a free Passive Array tool, with no sign-up, that deletes common English function words, such as the, and, of, to and is, from a text and returns what is left: the words that carry the topic. It also counts the words it removed and shows which stop words it removed most often. The tool runs in your browser, so the text you paste is not uploaded.",
          "The Stop Word Remover uses a fixed list of 176 English stop words: articles, pronouns, prepositions, conjunctions, forms of be, have and do, some modal verbs such as can, could, should and would, and their contractions, such as don't, it's and won't. The list is the 174 word default English stop list published by Ranks NL, which is the same as the original Snowball English stop list, plus can and will. The list covers English only.",
          "Words are matched whole and in any letter case, so The and THE are removed like the, and a curly apostrophe is treated as a straight one. A hyphenated word counts as one word, so off-site stays although off is on the list, and numbers are never removed. Line breaks are kept.",
          "The result shows the text without stop words, which you can copy or download as no-stop-words.txt; four figures, Words before, Words after, Removed with its share of all words, and Different words removed; and a Most removed chart of up to 12 stop words with their counts.",
        ],
        how: [
          "Paste your text into the box. The box opens with a one sentence sample about growing tomatoes; select it all and delete it first.",
          "Optionally, type extra words to remove in Also remove these words, separated by commas or spaces, such as a brand name or words like best and guide. Each extra word is matched on its own, so phrases are not supported.",
          "Tick Also remove punctuation and use lower case if you need plain words for a word cloud or a frequency count.",
          "Copy the result or download it as a text file, and check the Most removed chart to see which words went.",
        ],
        sections: [
          {
            h: "Which words does the Stop Word Remover remove?",
            p: ["The Stop Word Remover removes the 176 words on its built-in English list and any words you add. The list falls into these groups, with their contractions where English has them:"],
            list: [
              "Articles and determiners: a, an, the, this, that, these, those, each, any, all, both, few, more, most, other, some, such, same and own.",
              "Pronouns and question words: I, me, my, myself, you, he, she, it, we, they and their other forms, plus who, whom, what, which, when, where, why and how.",
              "Prepositions: about, above, after, against, at, before, below, between, by, down, during, for, from, in, into, of, off, on, out, over, through, to, under, until, up and with.",
              "Conjunctions: and, but, or, nor, if, because, as, than, so, while and once.",
              "Verbs: am, is, are, was, were, be, been and being; the forms of have and do; and can, cannot, could, should, would, will and ought. May, might, must and shall are not on the list.",
              "Adverbs and negatives: again, further, here, there, then, very, too, only, no and not.",
            ],
          },
          {
            h: "When should you remove stop words?",
            p: [
              "Remove stop words when the text is data, not reading matter: to see which topic words a text really uses, to build a word cloud or a keyword frequency count, or to prepare text for simple text analysis where function words would swamp the counts. For a quick list of the most used topic words, the Word Counter's Most used words list already skips common words.",
              "Keep stop words in the copy people read, in titles and in headings. Removing them makes text ungrammatical and can change its meaning, because the list includes no, not and nor, and words such as against, over and under that change what a phrase says.",
            ],
          },
          {
            h: "Does Google ignore stop words?",
            p: [
              "No. Google reads stop words in search queries and uses them to work out what a query means. When Google brought BERT into Search in October 2019, the announcement by Pandu Nayak, Google Fellow and Vice President of Search, said BERT helps with searches where prepositions like for and to matter a lot to the meaning. Its example was the query 2019 brazil traveler to usa need a visa, where the very common word to shows the traveller is going from Brazil to the US. The same post admits that Google's older systems ignored the word no in a query about parking on a hill with no curb.",
              "Google's John Mueller gave site owners the same message in February 2021, writing that he would not worry about stop words at all, that you should write naturally, and that search engines look at much more than individual words. So remove stop words from analysis, not from the page your visitors read.",
            ],
          },
          {
            h: "Should I remove stop words from URL slugs?",
            p: [
              "Removing stop words from a URL slug is optional. Google's URL structure guidelines ask for readable words rather than long ID numbers and recommend hyphens between words, and they do not mention stop words at all.",
              "Dropping a and the shortens a slug, but keep a stop word when the slug reads wrongly without it, as in how-to-tie-a-tie, or when removing no or not would reverse the meaning.",
            ],
          },
          {
            h: "Example: what does the Stop Word Remover do to its sample text?",
            p: [
              "The Stop Word Remover's sample sentence is \"This is a guide to the best ways of growing tomatoes in a small garden, and it is written for people who have never grown them before.\" With the default settings, the result is \"guide best ways growing tomatoes small garden, written people never grown.\" The text goes from 27 words to 11, with 16 removed (59%), 14 of them different; a and is were removed twice each.",
              "Adding best, guide to Also remove these words shortens the result to \"ways growing tomatoes small garden, written people never grown.\" A sentence that starts with a stop word loses its capital letter, because the tool does not capitalise the new first word.",
            ],
          },
          {
            h: "What can the Stop Word Remover not do?",
            p: ["The Stop Word Remover applies a fixed list word by word, with no sense of context. Its limits:"],
            list: [
              "English only. Words in other languages are kept unless they happen to match the English list, such as a in Spanish, which is removed.",
              "No phrases. Extra words are matched one at a time, so entering best guide removes every best and every guide.",
              "Negatives go too. \"This product is not recommended for children under three.\" becomes \"product recommended children three.\", which says the opposite.",
              "The built-in list cannot be shortened, so a word on it, such as will in free will, is always removed.",
              "Hyphenated words and numbers always stay, even when part of a hyphenated word is a stop word.",
            ],
          },
        ],
        faq: [
          ["What are stop words?", "Stop words are very common words, such as the, a, of, and, to and is, that hold a sentence together but carry little meaning on their own. Text analysis and search tools have long filtered them out to save space or to make word counts more useful, and the Stop Word Remover uses a 176 word English list."],
          ["Do search engines ignore stop words?", "Google does not. Google's 2019 BERT announcement says prepositions like for and to can matter a lot to the meaning of a query, and Google's John Mueller advised in 2021 not to worry about stop words and to write naturally."],
          ["Should I remove stop words from my content for SEO?", "No. Removing stop words from the copy makes it ungrammatical and can reverse its meaning, and Google reads stop words. Use the Stop Word Remover for analysis, such as seeing which topic words a text uses, not for the published page."],
          ["Why are no and not removed?", "No, not and nor are on the standard English stop list the Stop Word Remover uses, because they are very common. Removing them can reverse the meaning, so \"not recommended for children\" becomes \"recommended children\". Check the result when the meaning matters."],
          ["Can I add my own stop words?", "Yes. Type them in Also remove these words, separated by commas or spaces. Each word is removed wherever it appears as a whole word, in any letter case. The built-in list cannot be shortened."],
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
      guideUpdated: "December 2026 against the GNU coreutils manual (uniq invocation) and RFC 3986 (URI generic syntax)",
      guide: {
        about: [
          "The Duplicate Line Remover is a free Passive Array tool, with no sign-up, that removes repeated lines from a list pasted one item per line. The Duplicate Line Remover keeps the first copy of each line where it was, drops every later copy, and lists which lines were repeated and how many times. Everything runs in your browser, so nothing you paste is sent anywhere, and the tool suits keyword lists, URL lists, email lists and spreadsheet columns.",
          "Four settings decide what counts as the same line. Ignore upper and lower case treats SEO Tools and seo tools as one line. Trim spaces at the start and end of lines removes stray spaces and tabs at either end, so keyword research with a trailing space matches keyword research. Remove blank lines drops empty lines and lines of only spaces. Order keeps the original order or sorts the result A to Z, Z to A or shortest first. The first three settings are on by default.",
          "The result updates as you type, with no button to press. It shows the unique lines in a box that copies or downloads as unique-lines.txt, four figures (Lines in, Lines out, Duplicates removed and Blank lines removed), and a table of Lines that were repeated with the number of times each one appeared, which downloads as repeated-lines.csv. The table lists the most repeated lines first and shows up to 200 of them.",
        ],
        how: [
          "Paste the list into Your lines, one item per line, replacing the sample list. A column copied from a spreadsheet pastes as one cell per line.",
          "Leave Ignore upper and lower case on unless capital letters matter, as they can in the path of a URL or in case-sensitive codes.",
          "Leave Trim spaces on to match lines that differ only by spaces at the ends, and Remove blank lines on to drop empty lines.",
          "Choose the Order: Keep original order, Sort A to Z, Sort Z to A or Shortest first.",
          "Copy the unique lines or download unique-lines.txt, and check the Lines that were repeated table to see which entries were doubled.",
        ],
        sections: [
          {
            h: "What does the Duplicate Line Remover return for an example list?",
            p: ["The Duplicate Line Remover's sample list has 9 lines: seo tools, keyword research, SEO Tools, a blank line, link building, keyword research with a trailing space, content audit, a blank line and link building. With the three default settings on and the original order kept, the result is:"],
            list: [
              "Unique lines: seo tools, keyword research, link building, content audit.",
              "Figures: Lines in 9, Lines out 4, Duplicates removed 3, Blank lines removed 2.",
              "Lines that were repeated: seo tools 2 times, keyword research 2 times, link building 2 times.",
              "With Ignore upper and lower case off, SEO Tools stays as a separate line and Lines out becomes 5.",
              "With Trim spaces off, keyword research with a trailing space stays as a separate line and Lines out also becomes 5.",
            ],
          },
          {
            h: "What counts as a duplicate line?",
            p: [
              "A duplicate line is a line that matches an earlier line exactly, character for character, after the settings are applied. With the defaults, the Duplicate Line Remover compares lines with the spaces at their ends removed and all letters in lower case, so SEO Tools, seo tools and seo tools followed by a space are one line. The copy kept is the first one, with its original capitals.",
              "Some differences still make two lines distinct: a double space inside a line, a curly apostrophe against a straight one, a trailing slash on a URL, http against https, or a hyphen against a dash. The Duplicate Line Remover does not change the inside of a line, so tidy those first. The Keyword List Cleaner removes extra spaces and symbols as well as duplicates, and the Text Diff Checker shows the lines and words that differ between two versions of a list.",
            ],
          },
          {
            h: "How does sorting work in the Duplicate Line Remover?",
            p: [
              "Sorting happens after duplicates are removed, so it changes only the order of the unique lines. Sort A to Z compares lines in English alphabetical order, ignoring capitals and accents, and reads numbers inside lines by value, so item 2 comes before item 10. Sort Z to A is the exact reverse. Shortest first orders lines by their number of characters and keeps lines of equal length in their original order.",
              "Keep original order when the order carries meaning, such as a ranked keyword list or a sitemap export, because the first copy of each line stays where it was. When Remove blank lines is off, the blank lines that are kept are sorted too, and they move to the top under Sort A to Z and Shortest first.",
            ],
          },
          {
            h: "When is the Duplicate Line Remover useful for SEO work?",
            p: ["The Duplicate Line Remover is useful whenever lists from several sources are merged. Common cases:"],
            list: [
              "Keyword research: combine suggestions from several keyword tools, remove the repeats, then cluster what is left with the Keyword Grouper.",
              "URL lists: merge sitemap, crawl and analytics exports so each address is checked once, for example in the HTTP Status Code Checker. Turn Ignore upper and lower case off for URLs: RFC 3986 treats only the scheme and the host of a URL as case-insensitive, so the path can be case-sensitive.",
              "Disavow and outreach lists: remove repeated domains and URLs before building a file with the Disavow File Generator or an outreach sheet.",
              "Email and contact lists: remove repeated addresses before importing them into a mailing tool.",
            ],
          },
          {
            h: "How is the Duplicate Line Remover different from uniq and sort -u?",
            p: [
              "The Duplicate Line Remover finds repeats anywhere in a list and keeps the original order, which the classic command line tools do not do in one step. The GNU coreutils manual says uniq detects repeated lines only if they are adjacent, so a list is usually sorted first, and it suggests sort -u to discard non-adjacent duplicates, which also sorts the output.",
              "With Ignore upper and lower case on, the Duplicate Line Remover compares lines the way uniq -i does, disregarding capitals. Its Lines that were repeated table gives the count for each repeated line, much as uniq -c counts adjacent copies, without sorting the list first.",
            ],
          },
          {
            h: "What are the limits of the Duplicate Line Remover?",
            p: ["The Duplicate Line Remover compares whole lines. Its limits:"],
            list: [
              "Exact matches only. Lines that mean the same but are written differently, such as running shoes and shoes for running, are kept, so it does not find near-duplicates.",
              "Only the ends of a line are trimmed. Double spaces and punctuation inside a line are left as they are.",
              "Ignore upper and lower case does not ignore accents, so cafe and café stay separate lines, even though Sort A to Z places them side by side.",
              "Blank lines are not deduplicated. With Remove blank lines off, every blank line is kept, and kept blank lines count in Lines out.",
              "A line break at the very end of the pasted text counts as one more line in Lines in, and as a blank line removed when Remove blank lines is on.",
              "The Lines that were repeated table shows the 200 most repeated lines. Every duplicate is still removed from the result.",
            ],
          },
        ],
        faq: [
          ["Which copy of a duplicate line is kept?", "The first copy is kept, in its original position and with its original capitals, and later copies are removed. With Trim spaces on, the kept copy also loses the spaces at its ends."],
          ["Why are two lines that look identical both kept?", "The two lines differ in a character that is hard to see, such as a space or tab at the end, a double space inside the line, or a curly apostrophe against a straight one. Turn on Trim spaces and Ignore upper and lower case; differences inside a line have to be fixed by hand or with the Keyword List Cleaner."],
          ["Does the Duplicate Line Remover upload my list?", "No. The Duplicate Line Remover runs entirely in your browser, and nothing you paste is sent to a server. The page says so under the title: Runs in your browser. Nothing you type is sent anywhere."],
          ["Can I remove duplicate rows from a spreadsheet?", "Yes, for a single column: paste the column and each cell becomes one line. For whole rows, the Duplicate Line Remover compares the full line, so two rows count as duplicates only when every cell matches, including the tabs between cells."],
          ["Is there a size limit?", "The Duplicate Line Remover has no fixed limit on the number of lines. The work happens in your browser, so the practical limit is your device's memory, and the repeated-lines table shows up to 200 entries."],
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
      guideUpdated: "December 2026 against the tool's conversion rules and Google's February 2022 comments on code to text ratio, as reported by Search Engine Roundtable",
      guide: {
        about: [
          "The HTML to Text Converter is a free Passive Array tool, with no sign-up, that turns HTML source into clean plain text while keeping the shape of the content: headings, paragraphs, list items, table rows and quotes. The conversion runs in your browser as you type, so the HTML you paste is not uploaded.",
          "The HTML to Text Converter reads the markup with the browser's own HTML parser (DOMParser), which builds an inert document: scripts do not run and images are not loaded. Entities such as &amp; and &nbsp; are decoded into the characters they stand for. Text inside script, style, noscript, template, svg, iframe, canvas and object elements, and inside the form controls select, button, input and textarea, is left out.",
          "The result is the plain text, ready to copy or to download as page.txt, followed by five figures: HTML size and Text size (both in bytes, counted as UTF-8), Words, Lines, and Text share of HTML, which is the length of the text as a percentage of the length of the HTML in characters.",
        ],
        how: [
          "Open the page in a browser, view its source (Ctrl+U in Chrome, Edge and Firefox on Windows) and copy the HTML, or copy the HTML from your content management system's code view.",
          "Paste it into the HTML box. The box opens with a sample recipe page; select it all and delete it first.",
          "Tick Keep link addresses in brackets to write each link as its text followed by its address, or untick it to keep the link text only. Tick Keep image alt text to add each image's alt text as [Image: alt text].",
          "Read the plain text, then copy it or download page.txt. The text updates as you paste or change an option.",
        ],
        sections: [
          {
            h: "How does the HTML to Text Converter format each HTML element?",
            p: ["The HTML to Text Converter writes each element in a plain text form that keeps its role visible:"],
            list: [
              "Headings (h1 to h6) and block elements such as p, div, section and article are separated by a blank line. Heading levels are not marked in plain text.",
              "Lists: ul items start with a hyphen and ol items with a number, counting from the list's start attribute. Nested lists are indented under their parent item.",
              "Tables: each row sits on its own line, with its cells joined by a | character with a space on each side. A | inside a cell becomes /, merged cells are not expanded, and a table caption is dropped.",
              "Block quotes: each line starts with a > character.",
              "Line breaks (br) become new lines, a horizontal rule (hr) becomes a line of 10 hyphens, and pre blocks keep their spaces and line breaks.",
              "Links: with Keep link addresses in brackets ticked, a link is written as its text followed by its href in brackets, exactly as written in the source. Links to a #anchor or to javascript:, and links whose text is the address itself, keep the text only.",
              "Images are dropped unless Keep image alt text is ticked, and images with no alt text are always dropped.",
              "Bold, italic, code and other inline tags are removed and their text is kept.",
            ],
          },
          {
            h: "What does the HTML to Text Converter produce from the sample page?",
            p: [
              "The sample HTML is an 885-byte pour-over coffee recipe with three headings, a paragraph with a link, a bullet list, a numbered list, a block quote, a 3-column table, a horizontal rule and an image. With the default options, link addresses kept and alt text not kept, the HTML to Text Converter returns 521 bytes of text: 99 words on 23 lines, a text share of 59%.",
              "In the result, the link becomes dripper (https://example.com/drippers/), the list items keep their hyphens and the numbers 1 to 3, the table becomes three lines such as 1 | 20 g | 320 ml, the quote starts with a > character, and the horizontal rule becomes ----------. The image is left out; ticking Keep image alt text adds [Image: Water poured over coffee in a dripper] at the end.",
            ],
          },
          {
            h: "What is the HTML to Text Converter used for?",
            p: ["Plain text from HTML is useful wherever the words matter more than the markup:"],
            list: [
              "Editing copy: pull the text of a page into a document, or into the Grammar Checker, without tags.",
              "Plain text emails: write the plain text part of an HTML email from the same source.",
              "Content reviews: read the text in a page's source in reading order, and count its words, lines and size.",
              "Moving content between systems: get clean text to paste into a content management system or a spreadsheet. To keep headings, bold text and links as Markdown instead, use the HTML to Markdown direction of the Markdown to HTML Converter.",
            ],
          },
          {
            h: "Does the text share of HTML matter for SEO?",
            p: [
              "No. The Text share of HTML figure shows how much of the source is text, and it is not a ranking signal. Google's John Mueller said in February 2022 that the code to text ratio is not, and never has been, a factor in SEO, and Gary Illyes added that it does not matter, according to Search Engine Roundtable.",
              "A low text share usually means a page carries a lot of markup, inline scripts or styles. That can matter for page weight and speed, which is a separate question for a speed test. To measure the ratio of a live page by its URL, use the Text to HTML Ratio Checker.",
            ],
          },
          {
            h: "What are the limits of the HTML to Text Converter?",
            p: ["The HTML to Text Converter reads the HTML you paste, not the page a visitor sees. Its limits:"],
            list: [
              "Hidden text is kept. The tool does not apply CSS, so text hidden with CSS, the hidden attribute or aria-hidden is converted like any other text.",
              "No JavaScript. Text that a page adds with JavaScript after it loads is not in the source you copied. To include it, copy the rendered HTML from the browser's developer tools instead.",
              "Links are not resolved. Relative addresses such as /about/ are kept as written, not turned into full URLs.",
              "Tables are flattened. Merged cells, captions and column alignment are lost, and the rows of a nested table are listed with the rows of the outer table.",
              "A size limit. HTML over 1,500,000 characters is refused, so convert a very large page in sections.",
              "Form controls are skipped. Text in buttons, select menus and input fields is left out, while label text is kept.",
            ],
          },
        ],
        faq: [
          ["Will the HTML to Text Converter run scripts in the HTML I paste?", "No. The HTML to Text Converter parses the HTML as an inert document with the browser's DOMParser, so scripts do not run, and script elements are discarded. Nothing you paste is uploaded."],
          ["Can I convert a live web page by its URL?", "Not directly. Paste the page's source instead: open the page, view its source, then copy and paste it. To count the words on a live page by its URL, use the Web Page Word Counter, and to measure how much of a live page is text, use the Text to HTML Ratio Checker."],
          ["Why is some text missing from the result?", "Text inside script, style, noscript, template, svg, iframe and form control elements is left out on purpose, images are dropped unless Keep image alt text is ticked, and table captions are not kept. Text that a page adds with JavaScript is not in the source you copied."],
          ["How is this different from converting HTML to Markdown?", "The HTML to Text Converter writes plain text with no formatting marks except list bullets and numbers, table separators and quote marks. To keep headings, bold text, links and images as Markdown syntax, use the HTML to Markdown direction of the Markdown to HTML Converter, which uses the same HTML reader."],
          ["Does the HTML to Text Converter keep line breaks and spacing?", "It keeps the structure, not the exact spacing. Runs of spaces and line breaks in the source collapse into one space, as they do in a browser, and the converter adds its own blank lines between blocks. Only pre blocks keep their original spaces and line breaks."],
        ],
      },
    },
  ]);

  /* ---------------------------------------------------------------- batch 4 helpers: Markdown, lorem ipsum, E-E-A-T */
  var RE_FENCE = /^ {0,3}(`{3,}|~{3,})\s*([\w+#.\-]*)\s*$/, RE_H = /^ {0,3}(#{1,6})\s+(.*?)\s*#*\s*$/, RE_HR = /^ {0,3}([-*_])(?:\s*\1){2,}\s*$/, RE_LI = /^( {0,3})([-*+]|\d{1,9}[.)])( +|$)(.*)$/, RE_BQ = /^ {0,3}>/, RE_SEP = /^\s*\|?\s*:?-+:?\s*(?:\|\s*:?-+:?\s*)*\|?\s*$/;
  function safeUrl(u) { return /^[a-z][a-z0-9+.\-]*:/i.test(u) && !/^(https?|mailto|tel):/i.test(u) ? "#" : u; }
  function mdInline(s) {
    var hold = [], keep = function (h) { hold.push(h); return "" + (hold.length - 1) + ""; };
    s = String(s).replace(/(`+)([\s\S]*?[^`])\1(?!`)/g, function (m, t, c) { return keep("<code>" + esc(c.trim()) + "</code>"); });
    s = s.replace(/(?: {2,}|\\)\n/g, function () { return keep("<br>") + "\n"; }).replace(/[ \t]+$/, "");
    s = s.replace(/\\([\\`*_{}\[\]()#+\-.!|>~])/g, function (m, c) { return keep(esc(c)); });
    s = s.replace(/<((?:https?:\/\/|mailto:)[^\s<>]+)>/g, function (m, u) { return keep('<a href="' + esc(u) + '">' + esc(u.replace(/^mailto:/, "")) + "</a>"); });
    s = esc(s);
    s = s.replace(/!\[([^\]]*)\]\(\s*([^\s)]+)(?:\s+&quot;(.*?)&quot;)?\s*\)/g, function (m, alt, u, t) { return keep('<img src="' + safeUrl(u) + '" alt="' + alt + '"' + (t ? ' title="' + t + '"' : "") + ">"); });
    s = s.replace(/\[([^\]]+)\]\(\s*([^\s)]+)(?:\s+&quot;(.*?)&quot;)?\s*\)/g, function (m, text, u, t) { return keep('<a href="' + safeUrl(u) + '"' + (t ? ' title="' + t + '"' : "") + ">") + text + keep("</a>"); });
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
      guideUpdated: "December 2026 against the tool's converter code, the CommonMark spec 0.31.2 and the GitHub Flavored Markdown spec 0.29-gfm",
      guide: {
        about: [
          "The Markdown to HTML Converter is a free Passive Array tool, with no sign-up, that turns Markdown into HTML you can paste into a content management system, an email template or a web page, and shows a preview of the result. Switch the direction and it turns HTML back into Markdown. Both conversions run in your browser, so nothing you paste is uploaded.",
          "Markdown is a plain text formatting syntax that John Gruber released in 2004: a # starts a heading, asterisks mark emphasis and a hyphen starts a list item. CommonMark (latest version 0.31.2, January 2024) is the strict specification most Markdown parsers now follow, and GitHub Flavored Markdown (GFM, version 0.29-gfm, April 2019) adds tables, task lists, strikethrough, extended autolinks and a filter for some raw HTML tags on top of it. The Markdown to HTML Converter is a small parser of its own, not a full CommonMark or GFM implementation: it covers the common core of CommonMark plus GFM tables and strikethrough, and edge cases can come out differently.",
          "In the Markdown to HTML direction the result is the HTML code, ready to copy or to download as converted.html, then six counts (Headings, Paragraphs, Links, Images, List items and Tables) and a Preview of the rendered HTML. In the HTML to Markdown direction the result is the Markdown, ready to copy or to download as converted.md, then four figures: HTML size and Markdown size in bytes, Words and Lines.",
        ],
        how: [
          "Choose the direction in Convert: Markdown to HTML, or HTML to Markdown.",
          "Paste your Markdown or HTML into the box. The box opens with a sample Markdown coffee guide; select it all and delete it first.",
          "Read the result, which updates as you type: the converted code, the counts and, for Markdown to HTML, the Preview. If the tool says That looks like HTML or That looks like Markdown, switch the direction.",
          "Copy the code or download converted.html or converted.md, then check the result in your editor, especially tables, nested lists and anything on the list of unsupported syntax below.",
        ],
        sections: [
          {
            h: "Which Markdown syntax does the Markdown to HTML Converter support?",
            p: ["The Markdown to HTML Converter supports this syntax, checked against its code in December 2026:"],
            list: [
              "Headings: # to ###### at the start of a line, with any closing # characters dropped, and Setext headings underlined with = for level 1 or with two or more hyphens for level 2.",
              "Paragraphs and line breaks: a blank line starts a new paragraph, and two spaces or a backslash at the end of a line give a line break (a br tag).",
              "Emphasis: **bold** or __bold__, *italic* or _italic_, and ~~strikethrough~~ from GFM. An underscore inside a word, as in snake_case, is left alone.",
              "Code: inline code between backticks, and fenced code blocks between lines of ``` or ~~~. A language name after the opening fence becomes a class such as language-js on the code tag.",
              "Links and images: [text](address \"title\") and ![alt text](address \"title\"), plus autolinks in angle brackets such as <https://example.com> or <mailto:name@example.com>.",
              "Lists: bullets with -, * or +, numbered items with 1. or 1), a start number other than 1 kept as a start attribute, nested lists by indentation, and loose lists, where a blank line between items wraps each item in a paragraph.",
              "Block quotes with >, including nested quotes and lists or code inside a quote.",
              "Horizontal rules: three or more -, * or _ characters alone on a line.",
              "GFM pipe tables with a header row and a separator row, and column alignment set with colons (:---, :---: and ---:). The separator row must have the same number of cells as the header row.",
              "Backslash escapes, such as \\* for a literal asterisk.",
            ],
          },
          {
            h: "What Markdown does the Markdown to HTML Converter not support?",
            p: ["These parts of CommonMark and GFM are not converted, and come out as plain text or as an ordinary paragraph:"],
            list: [
              "Raw HTML. Tags typed inside the Markdown, such as a div or an iframe, are escaped and shown as text, not passed through. CommonMark passes raw HTML through, so a document that relies on it needs a full parser.",
              "HTML entities. &copy; and &amp; are shown as typed, not turned into the characters they stand for.",
              "Indented code blocks. Lines indented by four spaces become an ordinary paragraph, so use a fenced code block instead.",
              "Reference links. A [text][1] link with a [1]: address line elsewhere in the document is not resolved.",
              "GFM task lists. - [ ] and - [x] stay as text inside the list item, with no check box.",
              "GFM extended autolinks. A bare address such as https://example.com without angle brackets is not turned into a link.",
              "Footnotes, definition lists, heading ids, emoji shortcodes and front matter.",
              "Bold italic with three asterisks. ***text*** produces the strong and em tags in the wrong nesting order, so write **_text_** instead.",
            ],
          },
          {
            h: "Is the HTML from the Markdown to HTML Converter safe to paste into a website?",
            p: [
              "The Markdown to HTML Converter escapes raw HTML, so a script tag typed into the Markdown comes out as text. It also replaces any link or image address that starts with a scheme other than http, https, mailto or tel with #, so javascript: and data: addresses are dropped, while relative addresses such as /about/ are kept.",
              "The Markdown to HTML Converter is not a full HTML sanitizer, though. Treat Markdown from people you do not trust as you would treat their HTML, and let your content management system or a dedicated sanitizer filter the output before you publish it.",
            ],
          },
          {
            h: "How does the HTML to Markdown direction work?",
            p: ["In the HTML to Markdown direction, the Markdown to HTML Converter reads the HTML with the browser's own HTML parser, the same reader the HTML to Text Converter uses, and writes each element as Markdown:"],
            list: [
              "Headings h1 to h6 become # to ######. Strong and b become **, em and i become *, del and s become ~~, and code and kbd become inline code.",
              "Links become [text](address) and images become ![alt text](address). Links to a #anchor or to javascript: keep their text only.",
              "Lists become - bullets or numbered items, counting from the list's start attribute, with nested items indented. Block quotes become lines starting with >, and a br tag becomes a backslash line break.",
              "Pre blocks become fenced code blocks, with a language-name class kept as the fence language.",
              "Tables become pipe tables with the first row as the header. Merged cells are not preserved, and a | inside a cell is escaped.",
              "Scripts, styles, forms, iframes and svg elements are dropped, and classes, ids and inline styles are lost, because Markdown has no syntax for them.",
            ],
          },
          {
            h: "What are the limits of the Markdown to HTML Converter?",
            p: ["The Markdown to HTML Converter is built for articles and documentation pages, not whole sites. Its limits:"],
            list: [
              "Input is limited to 500,000 characters. Convert a longer document in sections.",
              "The HTML is a fragment, with no html, head or body tags and no CSS, ready to paste into an editor's code view or a template.",
              "Preview only extras. The Preview opens links in a new tab with rel nofollow noopener and shrinks images to fit, but those attributes are not added to the HTML you copy.",
              "Headings get no id attributes. To add ids and a linked contents list, use the Table of Contents Generator.",
              "Edge cases differ from CommonMark, for example some emphasis rules and list indentation, so check long or complex documents after converting.",
            ],
          },
        ],
        faq: [
          ["Which Markdown flavour does the Markdown to HTML Converter follow?", "The common core of CommonMark plus two GitHub Flavored Markdown extensions, pipe tables and strikethrough. The Markdown to HTML Converter is a small parser written for this page, not a full CommonMark 0.31.2 or GFM implementation, so raw HTML, reference links, task lists and footnotes are not supported."],
          ["Why are my HTML tags shown as text?", "In the Markdown to HTML direction, the Markdown to HTML Converter escapes raw HTML inside the Markdown on purpose, so it appears as text. If the whole input is HTML, switch Convert to HTML to Markdown."],
          ["Does HTML to Markdown keep my classes and styles?", "No. Markdown has no syntax for classes, ids or inline styles, so the Markdown to HTML Converter drops them and keeps the structure and the text."],
          ["Is my Markdown uploaded anywhere?", "No. Both directions of the Markdown to HTML Converter run in your browser, and the text you paste is not sent to Passive Array or anyone else."],
          ["How do I make a table in Markdown?", "Write a header row with cells separated by | characters, then a separator row such as | --- | --- |, then one row per line. Add colons to the separator to align a column: :--- left, :---: centre and ---: right. The Markdown to HTML Converter turns it into a table with a header, and needs the header and separator rows to have the same number of cells."],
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
      guideUpdated: "December 2026 against the tool's generator code",
      guide: {
        about: [
          "The Lorem Ipsum Generator is a free Passive Array tool, with no sign-up, that makes lorem ipsum placeholder text by paragraphs, sentences or an exact number of words, as plain text or wrapped in HTML paragraph tags. Lorem ipsum is scrambled Latin used as dummy copy, so a layout, font or template can be judged without real words drawing the eye. The text is generated in your browser, so nothing is sent anywhere.",
          "The Lorem Ipsum Generator builds every sentence from a fixed list of 125 Latin and Latin-looking words, such as dolor, consectetur, tempor and laborum, and never puts the same word twice in a row. Each sentence has 6 to 16 words, starts with a capital letter and ends with a full stop, and a sentence of 10 words or more gets a comma about 6 times in 10. In Paragraphs mode each paragraph has 3 to 6 sentences. In Sentences mode the sentences are grouped into paragraphs of up to 5. In Words mode the exact number of words comes back as one paragraph ending with a full stop.",
          "The words are picked by a seeded random number generator, so the same settings always give the same text, which keeps mock-ups stable between edits. The seed is made from the Variation number and the count, so changing either one gives a different passage. The result shows four figures: Paragraphs, Sentences, Words and Characters, where Characters counts letters, spaces and punctuation with one space between paragraphs.",
        ],
        how: [
          "Enter How many: the number of paragraphs, sentences or words you need. The box opens at 3.",
          "Choose Of: Paragraphs, Sentences or Words.",
          "Leave Start with \"Lorem ipsum dolor sit amet\" ticked to open with the classic line, or untick it for text that starts with a random sentence.",
          "Tick Wrap paragraphs in <p> tags to get HTML, with each paragraph in its own paragraph element on its own line, or leave it unticked for plain text with a blank line between paragraphs.",
          "Change the Variation number for a different passage with the same settings, then copy the text or download it as lorem-ipsum.txt, or as lorem-ipsum.html when the HTML option is ticked.",
        ],
        sections: [
          {
            h: "What does the Lorem Ipsum Generator give with the default settings?",
            p: [
              "With the default settings, 3 paragraphs, Variation 1, the classic opening ticked and no HTML tags, the Lorem Ipsum Generator returns 3 paragraphs with 16 sentences, 147 words and 1,043 characters. The first paragraph starts: Lorem ipsum dolor sit amet, consectetur adipiscing elit. Corrupti amet qui beatae accusantium inventore odio voluptas vitae est.",
              "Asking for 20 words instead returns one sentence of exactly 20 words that starts Lorem ipsum dolor sit amet consectetur adipiscing elit and ends with a full stop. Asking for 12 sentences with the classic opening unticked returns 3 paragraphs of 5, 5 and 2 sentences.",
            ],
          },
          {
            h: "What are the limits of the Lorem Ipsum Generator?",
            p: ["The Lorem Ipsum Generator caps each run so the page stays fast, and it writes only one kind of text:"],
            list: [
              "Paragraphs: up to 100 per run.",
              "Sentences: up to 500 per run.",
              "Words: up to 5,000 per run, all in one paragraph.",
              "A larger number is cut to the cap, and the result says so, for example Limited to 100 paragraphs per run. Run the tool again with another Variation number for more text.",
              "Latin only. The word list is the classic lorem ipsum vocabulary, with no option for English, other languages or the real text of Cicero.",
              "No structure. The output is paragraphs only, with no headings, lists or links.",
              "In Words mode with the classic opening ticked, the first 8 words are always lorem ipsum dolor sit amet consectetur adipiscing elit, so a count under 8 returns only the start of that line.",
            ],
          },
          {
            h: "Where does lorem ipsum come from?",
            p: [
              "Lorem ipsum comes from sections 1.10.32 and 1.10.33 of De finibus bonorum et malorum (On the Ends of Good and Evil), a work of philosophy that Marcus Tullius Cicero wrote in 45 BC. The words are cut, altered and mixed, so the text is not readable Latin. Lorem itself is the end of the word dolorem, from the phrase dolorem ipsum, pain itself.",
              "Richard McClintock, a Latin scholar at Hampden-Sydney College, published the first known explanation of the source in 1994. The often repeated claim that printers have used the text since the 1500s has no documentary evidence. The earliest documented uses are Letraset dry transfer lettering sheets from the 1960s and, from 1985, the Aldus PageMaker desktop publishing program. The 1914 Loeb Classical Library edition of De finibus splits dolorem across a page break as do- and lorem, which suggests it was the printed source.",
            ],
          },
          {
            h: "Why use lorem ipsum instead of real text?",
            p: [
              "Lorem ipsum keeps reviewers looking at the design rather than reading the words. Its words have a natural looking spread of lengths, so lines, paragraphs and text blocks wrap much as real copy would, which makes it useful for mock-ups, website templates, font tests and print layouts before the copy is written.",
              "The counterargument is that placeholder text hides real content problems. A heading that fits as two lorem ipsum words may not fit the real title, and a layout tested with even paragraphs may break with real copy. When the real copy or a close draft exists, test the design with it, and check its length with the Word Counter or the Character Counter.",
            ],
          },
          {
            h: "Is lorem ipsum bad for SEO?",
            p: [
              "Lorem ipsum is a problem for SEO only if it is published. Search engines can crawl and index placeholder text like any other text, and a page that goes live with lorem ipsum gives searchers nothing useful, so it is unlikely to rank and it looks unfinished to visitors.",
              "Before launch, search the site and its templates for the words lorem ipsum, including image alt text, meta descriptions and template parts that rarely show, such as empty states and error messages, and replace every placeholder with real copy. If a staging site full of placeholder text has to stay online, keep it out of search with password protection.",
            ],
          },
        ],
        faq: [
          ["Is the text from the Lorem Ipsum Generator random?", "Not fully. The Lorem Ipsum Generator uses a seeded random number generator, so the same count, unit, Variation number and options always give the same text. Change the Variation number, from 1 to 9,999, for a different passage."],
          ["What does lorem ipsum mean?", "Lorem ipsum means nothing as it stands. It is a scrambled extract from De finibus bonorum et malorum, which Cicero wrote in 45 BC, with words cut, altered and added. Lorem is a fragment of dolorem, the Latin for pain."],
          ["Can I get lorem ipsum as HTML?", "Yes. Tick Wrap paragraphs in <p> tags and the Lorem Ipsum Generator puts each paragraph inside a paragraph element, one per line, ready to paste into a template. The download is then named lorem-ipsum.html. Headings, lists and links are not generated."],
          ["How many words are in a paragraph of lorem ipsum?", "In the Lorem Ipsum Generator, a paragraph has 3 to 6 sentences of 6 to 16 words each, so a paragraph runs from 18 to 96 words, about 50 on average. The default 3 paragraphs come to 147 words."],
          ["Can the Lorem Ipsum Generator make placeholder text in English?", "No. The Lorem Ipsum Generator uses only its list of 125 Latin-looking words. For a mock-up that needs readable copy, write a rough draft instead, because real sentences show how headings and paragraphs will really fit."],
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
      guideUpdated: "December 2026 against Google Search Central's guidance on creating helpful, reliable, people-first content and its December 15, 2022 post on E-E-A-T in the rater guidelines",
      guide: {
        about: [
          "The E-E-A-T Checklist is a free Passive Array tool, with no sign-up, for checking one page against the four parts of E-E-A-T: experience, expertise, authoritativeness and trust. E-E-A-T comes from Google's Search Quality Rater Guidelines, the handbook for the people who rate the quality of Google's search results. The E-E-A-T Checklist turns those ideas into 19 things you can see on a page, such as a named author, cited sources, first-hand detail and working contact details, and the items you leave unticked become a to-do list with trust items first.",
          "The 19 items are split into four areas: 4 for experience, 5 for expertise, 4 for authoritativeness and 6 for trust. Eleven items are ticked when the page opens, so untick anything that is not true for your page. A Topic menu sets whether the page is a general topic or a Your Money or Your Life topic (health, money, legal or safety), which raises the standard for trust and for specialist review. The result updates as you tick, with no button to press, and nothing you enter is sent anywhere.",
          "The result shows a Checklist score in percent with the number of items ticked, a figure for each area such as Trust 5 of 6, and a verdict: Trust gaps first, Gaps to close or Most signals in place. Under the verdict come bars for each area, a To do list in which every unticked item carries a one-line fix, and an In place list of the items already ticked.",
        ],
        how: [
          "Open the page you want to assess in another tab, and read it as a first-time visitor would.",
          "Go through the 19 items and tick only the ones that are true for that page now. Untick any of the eleven ticked defaults that the page does not meet.",
          "Set the Topic to Health, money, legal or safety if the page could affect a reader's health, finances or safety; otherwise leave it on General topic.",
          "Read the verdict and the To do list, which puts trust items first, and fix the items marked as failures before the warnings.",
          "Run the E-E-A-T Checklist again after the changes, and again whenever the page is updated.",
        ],
        sections: [
          {
            h: "What does the E-E-A-T Checklist return for an example page?",
            p: ["With the eleven default items ticked and the Topic left on General topic, the E-E-A-T Checklist returns:"],
            list: [
              "Checklist score: 58%, 11 of 19 items. Experience 2 of 4, Expertise 3 of 5, Authoritativeness 1 of 4, Trust 5 of 6.",
              "Verdict: Gaps to close. The weakest area is authoritativeness, with 1 of 4 items ticked.",
              "To do: 8 items. The first is the only unticked trust item, disclosing advertising, sponsorship and affiliate links, marked as a failure; the other 7 are warnings.",
              "With the Topic switched to Health, money, legal or safety and nothing else changed, the verdict becomes Trust gaps first, and the item for specialist review by a named, qualified person also becomes a failure.",
            ],
          },
          {
            h: "What do experience, expertise, authoritativeness and trust mean on a page?",
            p: ["Each part of E-E-A-T is a question about who made the page and whether a reader can rely on it. The E-E-A-T Checklist asks it through concrete items:"],
            list: [
              "Experience (4 items): first-hand use of the product, place or task, original photos, screenshots or data, specific outcomes including what did not work, and a note on how the information was gathered or tested.",
              "Expertise (5 items): a named author, an author bio with relevant background, accurate and complete content, specialist topics written or reviewed by a named, qualified person, and published and updated dates with current content.",
              "Authoritativeness (4 items): in-depth coverage of the subject across several pages of the site, mentions or links from reputable sites, an author or organisation that can be verified elsewhere, and independent reviews of the business.",
              "Trust (6 items): claims backed by linked, reliable sources, a clear about page with working contact details, HTTPS with secure payments and sign-ups, an easy-to-find privacy policy and terms, disclosed advertising and affiliate links, and an honest title with errors corrected.",
            ],
          },
          {
            h: "How does the E-E-A-T Checklist decide the score and the verdict?",
            p: [
              "The Checklist score is the share of the 19 items ticked, rounded to a whole percent, with every item counting the same. The verdict follows three rules, checked in this order.",
              "Trust gaps first appears when at least one trust item is unticked and either the Topic is set to health, money, legal or safety, or 3 or fewer of the 6 trust items are ticked. Most signals in place appears when the score is 80% or more, which takes at least 16 of 19 items. Gaps to close appears otherwise, and names the area with the lowest share of items ticked.",
              "The trust rule comes first, so a page can score 84%, with 16 of 19 items ticked, and still get Trust gaps first if three trust items are missing. In the To do list, every unticked trust item is marked as a failure, as is specialist review on a health, money, legal or safety topic; the rest are warnings.",
            ],
          },
          {
            h: "Is E-E-A-T a Google ranking factor?",
            p: [
              "No, not as a single factor. Google Search Central's guidance on helpful content says that E-E-A-T itself is not a specific ranking factor, but that Google's systems use a mix of factors that can identify content with good E-E-A-T, and that trust is the most important of the four aspects.",
              "The same guidance says search raters have no control over how pages rank, and rater data is not used directly in Google's ranking algorithms; the ratings help Google check whether its systems seem to be working. There is no E-E-A-T score inside Google and no tag that sets one, so the E-E-A-T Checklist score is a self-assessment, not a number Google calculates.",
            ],
          },
          {
            h: "Which pages need the highest E-E-A-T standard?",
            p: [
              "Pages on Your Money or Your Life topics need the highest standard. Google Search Central's guidance on helpful content says Google's systems give even more weight to content with strong E-E-A-T on topics that could significantly impact the health, financial stability or safety of people, and it calls these Your Money or Your Life topics, or YMYL for short.",
              "Medical advice, investment and tax guidance, legal information and safety instructions are typical examples. On such a page, readers need to know who wrote or reviewed the content and why that person is qualified, which is why the E-E-A-T Checklist treats a missing specialist review as a failure when the Topic is set to health, money, legal or safety.",
            ],
          },
          {
            h: "What are the limits of the E-E-A-T Checklist?",
            p: ["The E-E-A-T Checklist records your own judgement. It does not inspect the page. Its limits:"],
            list: [
              "Self-assessment only. The score counts the boxes you tick, so it is only as honest as the person ticking them.",
              "Equal weights. Every item counts the same in the score, while a real reader may care far more about one missing item, such as contact details on a shop, than another.",
              "No page fetch. The E-E-A-T Checklist does not read the URL, check the byline, follow the sources or test HTTPS; tools such as the On-Page SEO Checker, the Publish Date Finder and the SSL Certificate Checker check some of those signals on a live page.",
              "Not every item fits every page. A tool page or a product page may not need an author bio or a method note, so a lower score there is not a problem in itself.",
              "Not a ranking prediction. Ticking all 19 items does not guarantee rankings, because Google ranks pages with many signals, and E-E-A-T is not one of them on its own.",
            ],
          },
        ],
        faq: [
          ["What is the extra E in E-E-A-T?", "The extra E is experience. Google added it to the Search Quality Rater Guidelines on December 15, 2022, turning E-A-T into E-E-A-T, to recognise content made by someone who has actually used the product, visited the place or done the task. The E-E-A-T Checklist has 4 experience items."],
          ["Does every page need an author bio?", "No. Google Search Central's guidance on helpful content asks whether pages carry a byline where one might be expected, so an author bio matters most where readers need to know who is speaking, such as advice, reviews and news. A product page or a tool mainly needs clear information about the business behind it."],
          ["Does AI-written content fail E-E-A-T?", "Not by itself. Google Search Central's guidance on helpful content asks whether the use of automation, including AI generation, is self-evident to visitors through disclosures or in other ways, and says AI or automation disclosures are useful where someone might ask how the content was created. Content still needs the experience, accuracy and sources the checklist asks for, whoever or whatever drafted it."],
          ["Can the E-E-A-T Checklist check a URL automatically?", "No. The E-E-A-T Checklist is a self-assessment with no URL field, because most E-E-A-T signals, such as first-hand experience or an author's real background, need human judgement. Open the page in another tab and tick the items as you read it."],
          ["How often should I re-check a page with the E-E-A-T Checklist?", "Re-check a page whenever its content, author or business details change, and at least when you review the page's facts. Google's rater guidelines are revised from time to time; the latest version is dated December 10, 2026, according to Search Engine Roundtable."],
        ],
      },
    },
    {
      slug: "grammar-checker", name: "Grammar Checker", kind: "A", button: "Check text",
      lead: "Check up to 10,000 characters for spelling, grammar and punctuation mistakes with LanguageTool, and get suggested corrections for each one.",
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
      guideUpdated: "December 2026 against LanguageTool's public HTTP API documentation, LanguageTool's privacy policy (updated August 17, 2026) and Google Search Central's guidance on creating helpful, reliable, people-first content",
      guide: {
        about: [
          "The Grammar Checker is a free Passive Array tool, with no sign-up, that checks up to 10,000 characters of text for spelling, grammar, punctuation, typography and style issues and suggests a correction for each one. The checking is done by LanguageTool, an open source proofreading engine, through LanguageTool's free public API. English (US, UK, Australia and Canada), German, French, Spanish, Portuguese (Brazil), Italian and Dutch are in the Language menu, and Detect automatically lets LanguageTool choose the language.",
          "Unlike the Passive Array tools that run only in your browser, the Grammar Checker sends your text over the internet. When you press Check text, your browser sends the text and the chosen language to Passive Array's server, which forwards them to LanguageTool's API at api.languagetool.org and passes LanguageTool's list of issues back. Passive Array's server uses no LanguageTool account or key and does not store or cache the text, but LanguageTool receives all of it, so do not paste confidential text.",
          "The result shows six figures (Issues, Spelling, Grammar, Punctuation and typography, Style and Words checked) and a verdict with the number of issues per 100 words. Below them come a table of every issue with its type, the flagged words, LanguageTool's explanation, up to 4 suggestions and the surrounding context, a chart of issues by LanguageTool category when there is more than one category, and a copy of the text with the first suggestion applied to each issue. The table downloads as grammar-issues.csv and the corrected text as corrected.txt.",
        ],
        how: [
          "Paste up to 10,000 characters into Your text. Check a longer document section by section.",
          "Choose the Language, for example English (UK) for British spelling, or Detect automatically.",
          "Press Check text, or press Try an example to check a sample paragraph full of mistakes.",
          "Go through the Issues table and decide on each suggestion. The Type column shows whether an issue is spelling, grammar, punctuation, typography or style.",
          "Copy or download the corrected text only after reading it, because the first suggestion is not always the right one.",
        ],
        sections: [
          {
            h: "How does the Grammar Checker sort the issues it finds?",
            p: ["LanguageTool tags each issue with an issue type and a category, and the Grammar Checker turns those into five types:"],
            list: [
              "Spelling: LanguageTool's misspelling issue type, such as erors for errors. Marked in red.",
              "Grammar: any issue that does not fit one of the other four types, such as This are or I has went. Marked in red.",
              "Punctuation: an issue in a LanguageTool category whose name contains the word punctuation. Marked in amber.",
              "Typography: LanguageTool's typographical issue type, such as spacing and quotation mark problems. Marked in amber.",
              "Style: LanguageTool's style, register and locale-violation issue types, such as a US spelling in text checked as English (UK). Marked in amber.",
            ],
          },
          {
            h: "What does the Grammar Checker find in the sample text?",
            p: [
              "The Grammar Checker's sample is a 27-word paragraph: This are a sentence with some erors. I has went to the store yesterday and buyed three apple. Their going to love it, its a great oportunity. Checked as English (US) on December 23, 2026, LanguageTool flagged 8 issues, about 29.6 per 100 words: 4 grammar issues (This, are, has and went) and 4 spelling issues (erors, buyed, its and oportunity).",
              "LanguageTool missed two real mistakes in the sample: three apple should be three apples, and Their going should be They're going. The corrected text also shows why every suggestion needs a human check: applying the first suggestion to both This and are turns This are into These is, which is still wrong.",
              "LanguageTool updates its rules, so the same text can get a different list of issues on another day.",
            ],
          },
          {
            h: "Is my text private when I use the Grammar Checker?",
            p: [
              "No. Text pasted into the Grammar Checker leaves your browser: it passes through Passive Array's server, which does not store it, to LanguageTool's public API. LanguageTool's privacy policy, updated August 17, 2026, says that inputs from LanguageTool users are not used to train its language models, but it does not say how long text sent to the free API is kept.",
              "Treat anything you paste as shared with LanguageTool, and keep contracts, personal data, passwords and unpublished business figures out of the box. For confidential text, a LanguageTool server run on your own computer, which LanguageTool's API documentation describes as an option, or the checker built into your word processor keeps the text on your side.",
            ],
          },
          {
            h: "What are the limits of the Grammar Checker?",
            p: ["The Grammar Checker is only as good as LanguageTool's rules and the free service behind it. Its limits:"],
            list: [
              "Rules, not understanding. LanguageTool matches patterns, so it misses some mistakes, such as three apple in the sample, and flags some correct sentences, names and technical terms.",
              "10,000 characters per check. Longer text is refused with a message, so split it into parts.",
              "Limits at LanguageTool. LanguageTool's public API documentation allows 20 requests and 75 KB of text per minute from one IP address, 20 KB of text per request and suggestions for up to 30 misspelled words, and says these limits may change at any time. Every check reaches LanguageTool from Passive Array's server, so at busy times a check can be refused; wait a minute and try again.",
              "Limits at Passive Array. Passive Array's server accepts up to 40 checks an hour from one connection, a limit shared with its other tools that call slower outside services.",
              "Up to 300 issues per check and up to 4 suggestions per issue are shown.",
              "The corrected text applies the first suggestion to every issue that has one and skips issues that overlap, so it can introduce new errors.",
              "No meaning or facts. The Grammar Checker cannot tell whether a statement is true or whether the tone suits the reader.",
            ],
          },
        ],
        faq: [
          ["Is the Grammar Checker free?", "Yes. The Grammar Checker is free with no sign-up and uses LanguageTool's free public API, which limits how many requests and how much text it accepts per minute. If a check is refused, wait a minute and try again."],
          ["Which languages does the Grammar Checker support?", "The Language menu lists English (US), English (UK), English (Australia), English (Canada), German, French, Spanish, Portuguese (Brazil), Italian and Dutch. Detect automatically lets LanguageTool identify the language, which can include other languages LanguageTool supports."],
          ["Do spelling and grammar mistakes affect SEO?", "Google Search Central's guidance on creating helpful, reliable, people-first content lists the question Does the content have any spelling or stylistic issues? among its content and quality questions, so careless errors count against a page when you judge it the way Google suggests. Mistakes also cost reader trust, and trusted pages are the ones that get read, shared and linked."],
          ["Should I accept every suggestion?", "No. Each suggestion is LanguageTool's best guess from a rule. Check names, brand terms, technical words and quotations, which spelling rules often flag, and read the corrected text before using it, because applying every first suggestion can create new errors."],
          ["Does the Grammar Checker store my text?", "Passive Array's server does not store or cache the text; it forwards it to LanguageTool and returns the result. LanguageTool receives the full text, and its privacy policy does not say how long API text is kept, so do not paste confidential text."],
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
      guideUpdated: "December 2026 against Google Search Central's title link documentation and its guidance on creating helpful, reliable, people-first content",
      guide: {
        about: [
          "The Blog Title Generator is a free Passive Array tool, with no sign-up, that suggests 12 blog post title ideas for a keyword or topic, spread across different angles: how-to, list, mistakes, comparison, question, beginner, checklist and opinion. Add an audience, such as apartment renters, and some of the titles name that reader. Each title is shown with its length in characters, so you can see at a glance which ones may be cut short in search results.",
          "The Blog Title Generator works in two modes. With AI writing switched off, which the page shows as a premium card above the button, it fills 12 fixed title patterns with your keyword in title case. With AI writing on, the keyword and audience are sent to Anthropic's Claude, which is asked for 12 specific, non-clickbait titles under 65 characters, each containing the keyword or a close variant and tagged with one of the same eight angles. If the AI reply has fewer than three usable titles, the tool uses the patterns instead.",
          "The result shows four figures: Titles, Angles, Over 65 characters, and Source, which reads AI or Templates. Under them, a table lists each title with its angle, its character count and a Length badge, Fits or Long for search, and downloads as blog-titles.csv. A Copy all box holds the titles one per line and downloads as blog-titles.txt.",
        ],
        how: [
          "Type the keyword or topic of the post into Keyword or topic, such as container gardening, or press Try an example to fill in both fields.",
          "Add the Audience if the post is written for a particular reader, such as apartment renters. Leave it empty for a general audience.",
          "Press Generate titles, then check the Source figure to see whether AI or the templates wrote the list.",
          "Shortlist the titles whose angle matches what the post really delivers, and drop any marked Long for search unless the extra words earn their place.",
          "Rewrite your favourite in your own words, replace any placeholder number with the real count of items in the post, and use Copy all or the CSV to keep the rest for later posts.",
        ],
        sections: [
          {
            h: "What does the Blog Title Generator return for an example keyword?",
            p: ["With the keyword container gardening, the audience apartment renters and AI writing off, the Blog Title Generator returns 12 titles in 8 angles, 1 of them over 65 characters:"],
            list: [
              "How-to: How to Get Started With Container Gardening: A Guide for Apartment Renters (74 characters, Long for search).",
              "List: 7 Container Gardening Tips for Apartment Renters (48).",
              "Mistakes: Container Gardening Mistakes to Avoid (and What to Do Instead) (62).",
              "Comparison: Container Gardening Options Compared: Which One Fits You? (57).",
              "Question: Is Container Gardening Worth It? An Honest Look (47).",
              "Beginner: Container Gardening for Apartment Renters: Where to Start (57).",
              "Checklist: The Container Gardening Checklist: Everything to Cover (54).",
              "Opinion: The Case for Container Gardening (and When to Skip It) (54).",
              "How-to: Container Gardening: A Step by Step Guide (41).",
              "Question: What Is Container Gardening and How Does It Work? (49).",
              "List: Container Gardening Examples You Can Learn From (47).",
              "Beginner: A Plain English Guide to Container Gardening (44).",
            ],
          },
          {
            h: "How long should a blog post title be?",
            p: [
              "A blog post title has no fixed maximum, but a short one is safer in search results. Google's title link documentation says there is no limit on how long a title element can be, and that title links are truncated as needed, typically to fit the device width. Because the cut-off depends on width, a title full of wide letters such as W and M is cut sooner than one of the same length full of narrow letters such as i and l.",
              "The Blog Title Generator marks any title over 65 characters as Long for search. That is a rule of thumb, not a Google limit, so check a shortlisted title in the Title Tag Length Checker, which measures pixel width as well as characters. A long title is still fine as the on-page headline if the title tag is a shorter version of it.",
            ],
          },
          {
            h: "Is the blog post title the same as the title tag?",
            p: [
              "Not always. The blog post title readers see on the page is usually the H1 heading, while the title tag is the title element in the page's HTML, which browsers show in the tab and Google uses first for the title link in search results. Many blogs use the same text for both, but they can differ, for example a longer headline on the page and a shorter title tag.",
              "Google's title link documentation lists both among the sources it uses for title links, along with the main visual title, og:title, anchor text and other prominent text, and it suggests putting the title text in the first visible H1 on the page. Google may also rewrite a title link that is half empty, out of date, inaccurate or repeated boilerplate, so a title tag that matches the headline and the content is the one most likely to be shown as written.",
            ],
          },
          {
            h: "How do you choose the best title from the list?",
            p: [
              "Choose the title whose angle matches what the post really delivers, then make it specific. A checklist title suits a post that is a checklist, and a comparison title suits a post that compares named options. Google's Search Central guidance on helpful content asks whether the main heading or page title gives a descriptive, helpful summary of the content and whether it avoids exaggerating or being shocking, so a title should never promise more than the article contains.",
              "Put the keyword, or the phrase people search, near the start where it reads naturally, and keep every title unique on your site: Google's documentation asks for distinct text that describes each page. To compare two finalists, the Headline Analyzer scores a headline on length, word count, numbers, question format and word balance.",
            ],
          },
          {
            h: "What are the limits of the Blog Title Generator?",
            p: ["The Blog Title Generator suggests wording. It does not check what ranks or whether the post can deliver the title. Its limits:"],
            list: [
              "Template titles are fixed patterns, so some read awkwardly with some keywords, and the number 7 in the list title is a placeholder, not a recommendation.",
              "The keyword is put into title case, which lowers everything first: SEO becomes Seo and iPhone becomes Iphone. Fix names and acronyms by hand.",
              "AI titles can be generic or wrong. The note under an AI result says to check every fact and edit the title to fit your page.",
              "No search data. The Blog Title Generator does not look at search volume, click-through rates or the titles that already rank for the keyword.",
              "Length is counted in characters, not pixels, and only the first 120 characters of the keyword and of the audience are used.",
            ],
          },
        ],
        faq: [
          ["Should the keyword be in the blog title?", "Yes, when it reads naturally, and near the start if you can. The keyword tells readers and search engines what the post is about. The AI mode of the Blog Title Generator is asked to include the keyword or a close variant in every title, and every template title contains the keyword in title case."],
          ["Should a blog title include a number?", "Use a number only when the post really has that many items, steps or examples. The Blog Title Generator's list template always says 7, so change it to the real count; a title that promises more than the post delivers fails Google's helpful content question about exaggerated titles."],
          ["Can Google change my blog post title in search results?", "Yes. Google's title link documentation says title link generation is completely automated and takes into account both the content of a page and references to it on the web. Google may use the H1, other prominent text or anchor text instead of the title element, especially when the title tag is missing, out of date or inaccurate."],
          ["Is the Blog Title Generator free?", "Yes. The Blog Title Generator is free, with no sign-up, and template titles have no usage limit. AI writing is shown as a premium feature; while it is switched off, every list comes from the built-in patterns."],
          ["What is the difference between the Blog Title Generator and the Title Tag Generator?", "The Blog Title Generator suggests headlines for a blog post across eight angles. The Title Tag Generator writes title tags for any kind of page, such as a product, service or local business page, from a keyword, brand and page type, and measures each one in characters and pixels."],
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
      guideUpdated: "December 2026 against Google Search Central's guidance on creating helpful, reliable, people-first content",
      guide: {
        about: [
          "The Blog Outline Generator is a free Passive Array tool, with no sign-up, that plans a blog post before it is written. Enter a topic, and optionally a target keyword and an audience, and the Blog Outline Generator returns a working title, H2 sections in reading order, H3 subheadings under each H2, and a one-line note on what each section has to cover. A blog post outline is the list of headings a post will have, so writing one first shows gaps and repeats while they are still cheap to fix.",
          "The Blog Outline Generator works in two modes. With AI writing switched off, which the page shows as a premium card above the button, it fills a fixed eight-section article structure with your keyword: a definition, how it works, how to get started, best practices, common mistakes, tools and resources, how to measure results, and frequently asked questions, with 25 H3 subheadings in all. With AI writing on, your three inputs are sent to Anthropic's Claude, which is asked for a working title and 5 to 8 H2 sections, each with 2 to 4 H3 subheadings and a one-sentence note, with a section near the top that answers the main question directly and a FAQ section last. If the AI reply has fewer than three usable sections, the tool uses the template instead.",
          "The result shows four figures: H2 sections, H3 subheadings, Title length in characters, and Source, which reads AI or Template. Under them come the outline as Markdown, which downloads as outline.md, and a Section by section table listing each H2 with its H3 subheadings and what to cover. A template outline also carries a Template outline warning above the Markdown.",
        ],
        how: [
          "Type the subject of the post into Topic, such as composting at home, or press Try an example to fill in all three fields.",
          "Add the Target keyword if the phrase people search differs from the topic, such as home composting. Left empty, the topic is used in the headings.",
          "Add the Audience, such as first-time gardeners, so the title and some subheadings name the reader.",
          "Press Generate outline, then check the Source figure to see whether AI or the template wrote the outline.",
          "Copy the Markdown or download outline.md, then rename, reorder and delete sections until every heading is one you can answer well.",
        ],
        sections: [
          {
            h: "What does the Blog Outline Generator return for an example topic?",
            p: [
              "With the topic composting at home, the keyword home composting, the audience first-time gardeners and AI writing off, the Blog Outline Generator returns the working title Composting at Home: A Practical Guide for First-time Gardeners (62 characters), 8 H2 sections and 25 H3 subheadings. Each H2 also carries a Cover note; the first one reads: Answer the main question directly in the first two sentences, then expand.",
            ],
            list: [
              "H2: What is home composting? H3: A short definition; Why it matters for first-time gardeners; Who it is and is not for.",
              "H2: How home composting works. H3: The main parts; A simple example; Key terms explained.",
              "H2: How to get started with home composting. H3: What you need first; Step by step; How long it takes and what it costs.",
              "H2: Home composting best practices. H3: What works well; What to prioritise for first-time gardeners; A real example.",
              "H2: Common home composting mistakes to avoid. H3: Mistakes beginners make; How to spot them early; How to fix them.",
              "H2: Tools and resources for home composting. H3: Free options; Paid options; How to choose.",
              "H2: How to measure results. H3: What to track; What good looks like; When to change approach.",
              "H2: Frequently asked questions. H3: Is home composting worth it?; How long does home composting take?; How much does home composting cost?; What is the best way to learn home composting?",
            ],
          },
          {
            h: "How do you turn a blog outline into a post worth reading?",
            p: [
              "Treat the outline from the Blog Outline Generator as a draft plan, and test every heading against two questions: does a searcher want this answered, and can you answer it from your own knowledge? Delete any section that fails either test. The template in particular includes sections, such as Paid options or How to measure results, that do not suit every topic.",
              "Compare the plan with the pages that already rank for your keyword. Add the angles they cover that your outline misses, and keep at least one angle they lack, such as your own test, numbers or examples. Google's Search Central guidance on helpful content asks whether content provides original information, reporting, research or analysis, and no outline can supply that part.",
              "Phrase headings as the questions readers ask where that reads naturally, and answer each one in the first sentence under it. A section that opens with its answer still makes sense when it is read alone, which suits readers who scan and the search engines and AI answer tools that quote single passages.",
            ],
          },
          {
            h: "What is the difference between a blog outline and a content brief?",
            p: [
              "A blog outline is the heading structure of one post: the title, the H2 and H3 headings and what each section covers. A content brief is the wider instruction for a writer: the search intent, the reader, the angle, the terms and questions to cover and the links to include, usually with an outline inside it.",
              "Use the Blog Outline Generator when you will write the post yourself and need a structure. Use the Content Brief Generator when you are handing the post to another writer. To choose a headline for the finished outline, the Blog Title Generator suggests 12 title ideas for the same keyword.",
            ],
          },
          {
            h: "What are the limits of the Blog Outline Generator?",
            p: ["The Blog Outline Generator plans headings. It does not research the topic or write the post. Its limits:"],
            list: [
              "The template does not know your subject. It fills the same eight sections for every topic, so a recipe, a software review and a travel guide get the same structure until you edit it.",
              "The template writes the keyword in lower case inside headings, so WordPress becomes wordpress, and writes the working title in title case, which turns WordPress into Wordpress and first-time into First-time. Fix names by hand.",
              "AI outlines can be generic or wrong. The note under an AI result says to check every fact and edit the outline to fit your page. The AI model is told not to invent facts, but it does not see search results or your site.",
              "No search data. The Blog Outline Generator does not look at the pages that rank, at search volume or at the questions people ask, so the outline is a plan to check, not proof of what searchers want.",
              "Only the first 150 characters of the topic, and the first 120 of the keyword and of the audience, are used.",
            ],
          },
        ],
        faq: [
          ["How many sections should a blog post have?", "There is no correct number: a section belongs in a post only if a reader needs it. The Blog Outline Generator asks the AI for 5 to 8 H2 sections and its template has 8, which suits a full guide. A post that answers one narrow question may need only two or three, and Google's Search Central guidance on helpful content says Google has no preferred word count either."],
          ["Why does the outline put the answer near the top?", "Most readers want the answer before the background, and a direct answer in the first section gives search engines and AI answer tools a clear passage to quote. The Blog Outline Generator's template opens with a What is section whose note says to answer the main question in the first two sentences, and the AI prompt asks for a section near the top that answers the main question directly."],
          ["Can I use the outline as it is?", "Use it as a starting point. Check each heading against what searchers want, remove the sections you cannot write well, and add the angles only you can cover: your own examples, data and experience."],
          ["Is the Blog Outline Generator free?", "Yes. The Blog Outline Generator is free, with no sign-up, and template outlines have no usage limit. AI writing is shown as a premium feature; while it is switched off, every outline comes from the built-in template."],
          ["Does an AI-written outline hurt SEO?", "Not by itself. Google's guidance on helpful content says content can be created with automation, AI generation or AI assistance, and that using automation mainly to manipulate search rankings breaks Google's spam policies. An outline only shapes the post; what matters is whether the finished page is original and useful to the reader."],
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
            { stats: [["Questions", list.length], ["Average answer", Math.round(list.reduce(function (a, f) { return a + PA.words(f.a).length; }, 0) / list.length) + " words"], ["Source", ai ? "AI" : "Template"]] },
            ai ? null : { verdict: ["warn", "Template questions", "The AI writer is not available right now. These are common question patterns filled in with your topic, and each answer is a writing prompt in square brackets for you to replace."] },
            { title: "Questions and answers", csv: "faq.csv", table: { head: ["Question", ai ? "Answer" : "What to write"], rows: list.map(function (f) { return [f.q, f.a]; }) } },
            { title: "HTML", code: list.map(function (f) { return "<h3>" + esc(f.q) + "</h3>\n<p>" + esc(f.a) + "</p>"; }).join("\n\n"), download: "faq.html", mime: "text/html" },
          ];
          if (ai) blocks.push({ title: "FAQPage structured data", code: JSON.stringify({ "@context": "https://schema.org", "@type": "FAQPage", mainEntity: list.map(function (f) { return { "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } }; }) }, null, 2), download: "faq-schema.json", mime: "application/json" });
          blocks.push({ note: (ai ? AI_NOTE + " Add the structured data only if the same questions and answers are visible on the page. Google removed FAQ rich results from Google Search on May 7, 2026, so do not expect them; the markup is still valid schema.org vocabulary." : "Some of these patterns will not suit your topic: delete those and add the questions your customers really ask. Your support inbox, sales calls and the People also ask box in Google are better sources than any template.") });
          return blocks;
        });
      },
      guideUpdated: "December 2026 against the changelog of Google Search Central's FAQ structured data documentation (May 8 and June 15, 2026) and Google's general structured data guidelines",
      guide: {
        about: [
          "The FAQ Generator is a free Passive Array tool, with no sign-up, that drafts eight frequently asked questions with answers for a page topic, phrased the way people search. Enter the topic of the page, and optionally who it is for, and the FAQ Generator returns the questions and answers as a table, as HTML ready to paste into a page and, for AI-written answers, as FAQPage structured data in JSON-LD.",
          "The FAQ Generator works in two modes. With AI writing switched off, which the page shows as a premium card above the button, it fills eight common question patterns with your topic: what it is, how it works, what it costs, how long it takes, whether it is worth it, its benefits, its downsides or risks, and how to get started. Each answer is a writing prompt in square brackets for you to replace with your own words. With AI writing on, the topic and audience are sent to Anthropic's Claude, which is asked for 8 questions phrased the way people search, with answers of 2 to 3 sentences that start with the answer itself, and to say what a fact depends on instead of inventing a figure. If the AI reply has fewer than three usable question and answer pairs, the tool uses the patterns instead.",
          "The result shows three figures: Questions, Average answer length in words, and Source, which reads AI or Template. Under them come a Questions and answers table, which downloads as faq.csv, and the HTML, with each question as an H3 heading and each answer as a paragraph, which downloads as faq.html. AI results add a FAQPage structured data block that downloads as faq-schema.json; template results carry a Template questions warning instead.",
        ],
        how: [
          "Type the subject of the page into Page topic, such as solar panel installation, or press Try an example to fill in both fields.",
          "Add the Audience, such as homeowners, so the worth-it and benefits questions name the reader. Leave it empty for a general audience.",
          "Press Generate FAQ, then check the Source figure to see whether AI or the template wrote the questions.",
          "Delete the questions that do not suit the page, add the ones your customers really ask, and write or correct every answer with your own prices, timings and policies.",
          "Copy the HTML or download faq.html to paste the FAQ into the page, and add FAQPage markup only for questions and answers that are visible on the page.",
        ],
        sections: [
          {
            h: "What does the FAQ Generator return for an example topic?",
            p: ["With the topic solar panel installation, the audience homeowners and AI writing off, the FAQ Generator returns 8 questions, an average answer of 21 words and the Source Template. Each answer is a writing prompt, such as: Write 2 to 3 sentences. Give a typical time frame and the main things that make it shorter or longer. The questions are:"],
            list: [
              "What is solar panel installation?",
              "How does solar panel installation work?",
              "How much does solar panel installation cost?",
              "How long does solar panel installation take?",
              "Is solar panel installation worth it for homeowners?",
              "What are the benefits of solar panel installation?",
              "What are the downsides or risks of solar panel installation?",
              "How do I get started with solar panel installation?",
            ],
          },
          {
            h: "Do FAQ rich results still show in Google?",
            p: [
              "No. Google stopped showing FAQ rich results in Google Search on May 7, 2026, for every site, according to the changelog of Google Search Central's FAQ structured data documentation, and Google removed that documentation on June 15, 2026. A FAQ section on a page still shows to readers and can still be read by search engines and AI answer tools as ordinary page text.",
              "FAQPage is still valid schema.org vocabulary, so the FAQ Generator still writes it for AI results. Google's general structured data guidelines say not to mark up content that is not visible to readers of the page, so add the markup, inside a script element of type application/ld+json, only when the same questions and answers appear on the page. The FAQ Schema Generator turns your final, edited questions and answers into FAQPage JSON-LD, including for template FAQs, which get no markup from the FAQ Generator.",
            ],
          },
          {
            h: "How do you write FAQ answers that readers and AI search tools can use?",
            p: [
              "Start each answer with the answer itself, in a full sentence that names the subject, then add the condition or detail that decides it. An answer that opens with yes, no or a figure, and names the topic instead of saying it, still makes sense when it is quoted on its own, which suits readers who scan and the AI answer tools that quote single passages.",
              "Use your own facts. Prices, timings, guarantees and policies have to be yours and true today: the template prompts ask for your real price or price range, and the AI is told to say what a figure depends on rather than invent one. Keep answers short, as the AI is asked for 2 to 3 sentences, and give a longer explanation its own section of the page.",
              "Take the questions from real sources. The note under a template result names your support inbox, sales calls and the People also ask box in Google as better sources than any template, and the Question Keyword Generator lists the questions people ask about a topic from Google's suggestions.",
            ],
          },
          {
            h: "Where should a FAQ section go on a page?",
            p: [
              "A FAQ section usually goes near the end of a page, after the main content, for the follow-up questions a reader has before deciding. If one question is the main reason people visit, answer it at the top of the page instead of hiding it in the FAQ.",
              "Give any question that needs more than a short answer its own section with the question as the heading, and keep the FAQ for short, separate questions. Each question should appear once on a site: two pages answering the same question compete with each other.",
            ],
          },
          {
            h: "What are the limits of the FAQ Generator?",
            p: ["The FAQ Generator drafts questions and answers. It does not research what people ask. Its limits:"],
            list: [
              "Template questions are generic. The same eight patterns are used for every topic, so a cost or a how long question may not fit, and the answers are prompts to replace, not answers.",
              "The template writes the topic and audience in lower case inside the questions, so WordPress hosting becomes wordpress hosting and SEO becomes seo. Fix names by hand.",
              "No FAQPage markup for template results. Only AI results include the structured data block.",
              "No search data. Neither mode sees search results, the People also ask box or the questions your customers really send.",
              "AI answers can be generic or wrong. The note under an AI result says to check every fact and edit the text to fit your page before you publish.",
              "Only the first 150 characters of the topic and the first 120 of the audience are used, and AI questions are cut at 300 characters and AI answers at 1,200.",
            ],
          },
        ],
        faq: [
          ["How many questions should a FAQ section have?", "Five to ten well-chosen questions suit most pages: enough to cover the questions that come up repeatedly, without filler. The FAQ Generator returns eight, so delete the ones your readers do not ask and add any it missed."],
          ["Does FAQ schema still give rich results?", "No. Google stopped showing FAQ rich results in Google Search on May 7, 2026, for every site. The markup is still valid and can help machines read the page. Google's general structured data guidelines say not to mark up content that is not visible to readers of the page, so add FAQPage markup only for questions shown on the page."],
          ["Can I use the AI-written answers as they are?", "Check them first. The FAQ Generator's AI is told to start with the answer and not to invent figures, but it does not know your prices, timings or policies, and the note under every AI result says to check every fact and edit the text before you publish."],
          ["Is the FAQ Generator free?", "Yes. The FAQ Generator is free, with no sign-up, and template FAQs have no usage limit. AI writing is shown as a premium feature; while it is switched off, every FAQ comes from the built-in question patterns."],
          ["What is the difference between the FAQ Generator and the FAQ Schema Generator?", "The FAQ Generator drafts the questions and answers for a page topic. The FAQ Schema Generator turns questions and answers you already have into FAQPage JSON-LD to paste into the page. Write and edit the FAQ first, then mark it up."],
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
      guideUpdated: "December 2026 against Google Search Central's guidance on creating helpful, reliable, people-first content",
      guide: {
        about: [
          "The Content Brief Generator is a free Passive Array tool, with no sign-up, that drafts a content brief for a writer from a topic, a target keyword, an optional audience and the goal of the page. A content brief is the instruction a writer gets before writing a page: the search intent, the reader, the angle, a working title, the headings, the terms and questions to cover, the kinds of pages to link to and a suggested length. The Content Brief Generator puts all eight parts in one Markdown file, content-brief.md, ready to send.",
          "The Content Brief Generator works in two modes. With AI writing switched off, which the page shows as a premium card above the button, it builds the brief from patterns: it guesses the search intent from words in the keyword, picks a heading structure for that intent and lists common keyword modifiers as terms. With AI writing on, the four inputs are sent to Anthropic's Claude, which is asked for the search intent in one sentence, the reader, the angle, a working title, 6 to 9 headings, 12 to 18 related terms and entities, 5 to 8 reader questions, 3 to 5 kinds of pages worth linking to and a word count. If the AI reply has fewer than three headings, the tool uses the patterns instead.",
          "The result shows five figures: Suggested length in words, Headings, Terms, Questions, and Source, which reads AI or Template. Under them come the brief as Markdown, which downloads as content-brief.md, and an At a glance list with the intent, the reader, the angle and the working title. A template brief also carries a Template brief warning, because its intent is a guess and its terms are not researched keywords.",
        ],
        how: [
          "Type the subject of the page into Topic, such as choosing a standing desk, or press Try an example to fill in all four fields.",
          "Enter the Target keyword, the phrase people search, such as best standing desk. Left empty, the topic is used as the keyword.",
          "Add the Audience, such as remote workers, and choose the Goal of the page: inform and build trust, help readers compare options, generate enquiries or sign-ups, or sell a product or service.",
          "Press Generate brief, then check the Source figure to see whether AI or the template wrote the brief.",
          "Search the keyword yourself, correct the intent, headings and length against the pages that rank, then download content-brief.md and send it to the writer.",
        ],
        sections: [
          {
            h: "What does the Content Brief Generator return for an example keyword?",
            p: ["With the topic choosing a standing desk, the keyword best standing desk, the audience remote workers, the goal Help readers compare options and AI writing off, the Content Brief Generator reads the word best as a sign of a comparison search and returns a brief with a suggested length of about 1,800 words, 8 headings, 12 terms and 6 questions:"],
            list: [
              "Search intent: The searcher is comparing options before deciding and wants criteria, honest pros and cons and a recommendation.",
              "Reader: Remote workers, with a prompt to describe what they already know, what they are worried about and what they want to be able to do after reading.",
              "Angle: Open with a direct answer, then add what the ranking pages lack: first-hand experience, your own data or photos, and specific examples for remote workers.",
              "Working title: Best Standing Desk: How to Choose for Remote Workers.",
              "Headings: Our pick in brief; How we compared the options; What to look for in standing desk; The options compared; Best standing desk for different needs; Costs and what affects them; Common mistakes when choosing; Frequently asked questions.",
              "Terms: best standing desk and standing desk, plus modifiers such as standing desk cost, types of standing desk and standing desk for remote workers.",
              "Pages worth linking to: your main product, service or category page, a related guide that covers one subtopic in depth, a primary source for any statistic, a reference page for specialist terms, and independent reviews or test results.",
            ],
          },
          {
            h: "How does the Content Brief Generator decide the search intent?",
            p: [
              "In template mode, the Content Brief Generator decides the search intent from the words in the target keyword alone. A keyword containing buy, price, prices, pricing, cheap, deal, discount, coupon, order, hire, quote, near me, for sale, booking or book is treated as transactional. A keyword containing best, top, vs, versus, review, reviews, compare, comparison, alternative or alternatives is treated as commercial. Every other keyword is treated as informational, and the transactional words are checked first.",
              "Keyword wording is only a first clue. Search intent is confirmed by the pages that rank: if the results for a keyword are guides, the intent is informational even when the keyword contains best. To sort a whole keyword list before you brief each page, the Keyword Intent Classifier labels every keyword and shows which word decided it.",
              "The intent then sets the length and headings of a template brief:",
            ],
            list: [
              "Informational: about 1,500 words, with the eight-section guide structure that the Blog Outline Generator also uses, from a definition to frequently asked questions.",
              "Commercial: about 1,800 words, with 8 comparison headings, from Our pick in brief to Frequently asked questions.",
              "Transactional: about 800 words, with 7 headings, from What you get and Prices and what affects them to Guarantees, delivery and returns.",
            ],
          },
          {
            h: "What makes a content brief worth sending to a writer?",
            p: [
              "A content brief is worth sending when it tells the writer what only you know: who the reader is, what the page must achieve, which sources to trust and what the page will add that the ranking pages lack. The Content Brief Generator drafts the structure, but the template cannot see search results, your site or your customers.",
              "Before sending the brief, search the keyword and note what every ranking page covers, then add your own angle: a test, data, photos or examples. Google Search Central's guidance on helpful content asks whether content provides original information, reporting, research or analysis, and whether it provides substantial value when compared to other pages in search results.",
              "Add what the template leaves out: the tone of voice, the sources the writer must use, the internal pages to link by their real addresses, the call to action that matches the goal, and a deadline when you work with freelancers. Delete headings that do not fit: How we compared the options belongs in a brief only if someone really compared the options.",
            ],
          },
          {
            h: "What is the difference between a content brief and a blog outline?",
            p: [
              "A content brief is the full instruction for a writer, and a blog outline is only the heading structure inside it. The Content Brief Generator adds the search intent, the reader, the angle, terms, questions, link targets and a word count to the headings.",
              "Use the Blog Outline Generator when you will write the post yourself and need H2 and H3 headings with a note for each section. Use the Content Brief Generator when another writer needs to know what the page is for. To draft answers for the questions in a brief, the FAQ Generator returns eight questions with answers for a page topic.",
            ],
          },
          {
            h: "What are the limits of the Content Brief Generator?",
            p: ["The Content Brief Generator drafts a plan. It does not research the keyword. Its limits:"],
            list: [
              "No search data. Neither mode looks at live search results, search volume or the pages that rank, so the intent, headings and word count are a starting point to check.",
              "The goal does not change a template brief. The goal is printed in the brief and sent to the AI, but in template mode the intent, headings and length come from the keyword alone.",
              "Template wording can be clumsy. To find the base term, the template drops common stop words and words such as best, top, vs, review and price, so questions read What is standing desk? and terms read how to choose standing desk. Add articles and fix capitals by hand.",
              "Template terms are common modifiers such as cost, benefits, tips and mistakes, not researched keywords or entities.",
              "AI briefs can be generic or wrong. The note under an AI result says to check every fact and edit the brief to fit your page.",
              "Only the first 150 characters of the topic, and the first 120 of the keyword and of the audience, are used.",
            ],
          },
        ],
        faq: [
          ["What should a content brief include?", "At minimum, a content brief includes the target keyword, the search intent, the reader, the angle, a heading outline, the questions to answer, the sources or pages to link and a rough length. The Content Brief Generator covers all of these; add the tone of voice, the call to action and a deadline when you work with freelancers."],
          ["Is the suggested word count a rule?", "No. The suggested word count is a starting point, not a target. Google Search Central's guidance on helpful content says Google has no preferred word count, so the right length is whatever covers the topic for that reader, and the pages that already rank show the depth searchers expect. The template suggests about 800, 1,500 or 1,800 words, depending on the intent it guesses."],
          ["Can I send the brief to a writer as it is?", "Edit it first. Check the intent against the pages that rank, delete headings that do not fit, replace the described link targets with real pages and add your own angle. A template brief says so in its warning, because its intent is guessed from the wording of the keyword and its terms are not researched keywords."],
          ["Does the Content Brief Generator work for keywords in other languages?", "The AI mode receives your inputs as you typed them, but the template is English. The intent words and stop words the template recognises are English, so in template mode a keyword in another language is almost always treated as informational, and the headings come out in English."],
          ["Is the Content Brief Generator free?", "Yes. The Content Brief Generator is free, with no sign-up, and template briefs have no usage limit. AI writing is shown as a premium feature; while it is switched off, every brief comes from the built-in patterns."],
        ],
      },
    },
  ]);
})(typeof module === "object" && module.exports ? require("../kit.js") : window.PA);
