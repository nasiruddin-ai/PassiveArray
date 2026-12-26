// Long-form guide for /heading-analyzer/.
// Describes only what the tool does (creator-tools/public/seo-tools.js, "Heading structure & readability checker"):
// runs in the browser, HTML mode when the text contains an <h1>-<h6> tag, otherwise Markdown # lines; one-H1 check,
// skipped-level check against the previous heading, Flesch Reading Ease (pass 60+, info 40 to 59, warning under 40).
module.exports = {
  seoTitle: "Heading Checker: H1-H6 Outline & Readability | Passive Array",
  seoDescription: "Free heading checker: paste HTML or Markdown to see your H1-H6 outline, flag a missing H1, extra H1s or skipped levels, and get a Flesch reading score.",
  guideUpdated: "December 2026",
  guide: [
    {
      h: "What does the Heading Structure & Readability Checker do?",
      p: [
        "The Heading Structure & Readability Checker is a free Passive Array tool that reads pasted HTML or Markdown, draws the page's H1 to H6 heading outline, and flags a missing H1, more than one H1 and skipped heading levels. It also scores the body text with the Flesch Reading Ease formula. The tool runs in your browser, needs no sign-up and sends nothing you paste to a server.",
        "Every result updates as you type. The checker shows four numbers and up to three checks:",
      ],
      table: {
        head: ["Result", "What it shows"],
        rows: [
          ["Headings found", "The number of H1 to H6 headings in the text"],
          ["Body words", "Words outside the headings in Markdown; every word in the page body in HTML (see below)"],
          ["Words / sentence", "Body words divided by sentences, where a sentence ends at a full stop, question mark or exclamation mark"],
          ["Flesch Reading Ease", "A score from 0 to 100; higher means easier to read"],
          ["H1 check", "Pass for exactly one H1, a warning for two or more, a fail for none"],
          ["Skipped levels check", "A warning that lists each jump, such as H2 → H4"],
          ["Readability check", "Pass, note or warning, based on the Flesch score"],
        ],
      },
      after: ["Under the checks, the <b>Heading Outline (H1–H6)</b> card lists every heading in page order, indented 20 pixels per level, so a heading that sits at the wrong depth stands out."],
    },
    {
      h: "How does the heading checker read HTML and Markdown?",
      p: [
        "The Heading Structure & Readability Checker picks one of two modes from what you paste. If the text contains an HTML heading tag (&lt;h1&gt; to &lt;h6&gt;), the checker parses it as HTML and reads the heading elements. If it contains none, the checker reads it as Markdown, where a line that starts with one to six # characters and a space is a heading: # is an H1, ## an H2, down to ###### for an H6.",
        "The two modes count body words differently. In Markdown mode, heading lines are left out of the word count. In HTML mode, the checker counts all the text in the page body, headings included, so the same draft gives a slightly higher word count as HTML.",
        "The Flesch Reading Ease score uses Rudolf Flesch's 1948 formula: 206.835 − 1.015 × (words ÷ sentences) − 84.6 × (syllables ÷ words). The checker estimates syllables by counting vowel groups in each word, rounds the score and keeps it between 0 and 100.",
      ],
    },
    {
      h: "How do you check the heading structure of a page?",
      p: ["To check a draft's headings with the Heading Structure & Readability Checker:"],
      ordered: true,
      list: [
        "Copy the draft as Markdown, or copy the HTML of the article body. A whole page's source also works, but its menu, sidebar and footer headings will appear in the outline too.",
        "Paste it into the box, replacing the sample text. The results update straight away; there is no button to press.",
        "Read the checks first: fix a missing H1, then extra H1s, then any skipped levels.",
        "Scan the outline. Each section should sit one level under the heading it belongs to, and the headings alone should read like a table of contents.",
        "Check the Flesch score and words per sentence last, and shorten the longest sentences if the score is under 60.",
      ],
      after: ["To check a page that is already live, paste its URL into the <a href=\"/heading-extractor/\">Heading Outline Extractor</a>, which fetches the page and pulls its H1 to H6 outline."],
    },
    {
      h: "What do the heading checker's results mean?",
      p: ["The Heading Structure & Readability Checker grades each check against fixed rules in its code:"],
      table: {
        head: ["Check", "Pass", "Warning or note", "Fail"],
        rows: [
          ["Headings", "At least one heading found", "Never", "No headings at all"],
          ["H1", "Exactly one H1", "Warning: two or more H1s", "No H1 (when other headings exist)"],
          ["Skipped levels", "Every heading is at most one level deeper than the heading before it", "Warning: a heading two or more levels deeper than the one before, such as H2 then H4", "Never"],
          ["Readability", "Flesch score 60 or higher", "Note at 40 to 59; warning under 40", "Never"],
        ],
      },
      after: [
        "Only moving down counts as a skip. Going back up, from an H4 to an H2 for the next section, is normal and is not flagged.",
        "The skipped-level check compares each heading with the one just before it, so it does not flag a draft that starts at H2 or H3 with no H1. The H1 check catches that case as a fail.",
      ],
    },
    {
      h: "Example: two drafts run through the heading checker",
      p: ["Two Markdown drafts were run through the Heading Structure & Readability Checker's own code on 23 December 2026. The first is the sample text the tool loads with; the second is a short draft with two H1s and a jump from H1 to H4."],
      table: {
        head: ["Result", "Sample draft (YouTube guide)", "Draft with errors"],
        rows: [
          ["Headings found", "4 (one H1, two H2s, one H3)", "4 (two H1s, one H2, one H4)"],
          ["Body words", "47", "26"],
          ["Words / sentence", "11.8", "5.2"],
          ["Flesch Reading Ease", "42/100: note, moderate difficulty", "78/100: pass"],
          ["H1 check", "Pass: exactly one H1", "Warning: 2 H1 headings found"],
          ["Skipped levels", "Pass: sequential", "Warning: H1 → H4"],
        ],
      },
      after: ["The sample draft has a clean outline but long words such as \"multilingual\" and \"competition\" pull its score under 60. The second draft reads easily but has a broken outline: the fix is to make the H4 an H2 and turn the second H1 into an H2."],
    },
    {
      h: "Does Google penalise multiple H1s or skipped heading levels?",
      p: [
        "No. Google's SEO Starter Guide lists the number and order of headings among the things not to focus on: \"Having your headings in semantic order is fantastic for screen readers, but from Google Search perspective, it doesn't matter if you're using them out of order.\" The same guide says there is \"no magical, ideal amount of headings a given page should have.\"",
        "Heading order still matters for people. The W3C Web Accessibility Initiative's headings tutorial says \"skipping heading ranks can be confusing and should be avoided where possible\", because screen reader users move around a page by its headings. The tutorial adds that it is fine to skip ranks when closing subsections.",
        "The Heading Structure & Readability Checker therefore marks two H1s and skipped levels as warnings, not failures: they are worth fixing for readers and accessibility, not a ranking penalty.",
      ],
    },
    {
      h: "What is a good Flesch Reading Ease score for web content?",
      p: [
        "A Flesch Reading Ease score of 60 or higher reads as plain English, and that is where the Heading Structure & Readability Checker gives a pass. On the standard Flesch scale, 60 to 70 is plain English that 13 to 15 year olds can follow, 70 to 80 is fairly easy, and 80 to 90 is easy, conversational English. Scores of 30 to 50 are rated difficult, college-level text.",
        "For comparison, Reader's Digest scores about 65, Time magazine about 52, and the Harvard Law Review in the low 30s, according to the Wikipedia summary of the Flesch tests.",
      ],
      list: [
        "<b>Shorter sentences</b> raise the score the most. The words per sentence figure shows where to start.",
        "<b>Shorter words</b> raise it too: \"use\" scores better than \"utilise\".",
        "<b>Technical topics score lower.</b> A guide that must use terms such as \"canonicalization\" can be clear and still score under 60.",
      ],
    },
    {
      h: "What can't the heading checker do?",
      list: [
        "<b>It does not fetch URLs.</b> The checker reads only what you paste. Use the <a href=\"/heading-extractor/\">Heading Outline Extractor</a> or the <a href=\"/meta-tag-checker/\">Meta Tag Checker</a> for a live page.",
        "<b>The Flesch score is for English.</b> The formula and the syllable estimate are built for English words, so scores for other languages are not meaningful.",
        "<b>Lists without full stops count as one sentence.</b> Sentences end only at . ! or ?, so a bullet list with no punctuation becomes one long sentence and lowers the score.",
        "<b>Underlined Markdown headings are not read.</b> Only # headings count; a title underlined with === or --- is treated as body text.",
        "<b>Empty headings are shown, not flagged.</b> An empty HTML heading appears in the outline as \"(empty heading)\" but does not trigger a warning. In Markdown, a # with no text after it is not read as a heading at all.",
        "<b>HTML without heading tags is read as Markdown.</b> Paste HTML that contains at least one &lt;h1&gt; to &lt;h6&gt; tag, or the tags themselves are counted as words.",
      ],
    },
  ],
  faq: [
    ["Can I paste Markdown instead of HTML?", "Yes. The Heading Structure & Readability Checker reads Markdown headings written with # to ###### followed by a space. If the text contains an HTML heading tag, the checker switches to HTML mode and reads the &lt;h1&gt; to &lt;h6&gt; elements instead."],
    ["Is it bad to have more than one H1 on a page?", "Not for Google: its SEO Starter Guide says there is no ideal number of headings and that heading order does not matter to Google Search. One H1 that names the page's topic is still the clearest outline for readers and screen readers, so the checker gives a warning, not a fail."],
    ["What is a good Flesch Reading Ease score for a blog post?", "Aim for 60 or higher, which the Flesch scale rates as plain English. The checker passes 60 and above, adds a note from 40 to 59 and warns under 40."],
    ["Why is my Flesch score lower than in another tool?", "Readability tools estimate syllables and sentence breaks in different ways. The Heading Structure & Readability Checker counts vowel groups as syllables and ends sentences only at . ! or ?, so a list without punctuation or a word with many vowel groups can lower its score compared with other tools."],
    ["Does the checker store or send my text?", "No. The Heading Structure & Readability Checker runs entirely in your browser, and nothing you paste is sent anywhere."],
    ["How do I check the headings on a live web page?", "Paste the page's URL into the Heading Outline Extractor, which fetches the page and lists its H1 to H6 outline with the same kinds of checks. The Heading Structure & Readability Checker works on drafts you paste."],
  ],
};
