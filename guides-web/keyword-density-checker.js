// Long-form guide for /keyword-density-checker/.
// Describes only what the tool does (creator-tools/public/seo-tools.js, "Keyword density checker"): runs in the browser,
// words = [a-z0-9'] runs of 2+ characters (or any digit), reading time = words / 200 rounded up, target keyword density =
// hits x keyword words / total words, "High" above 3.5 %, top 20 phrases, 105 stop words. Google quotes read 2026-12-23.
module.exports = {
  seoTitle: "Keyword Density Checker: Words & Top Phrases | Passive Array",
  seoDescription: "Free keyword density checker: paste text to count words and reading time, check a target keyword's density, and see the top 1, 2 and 3 word phrases.",
  guideUpdated: "December 2026",
  guide: [
    {
      h: "What does the Keyword Density Checker do?",
      p: [
        "The Keyword Density Checker is a free Passive Array tool that counts the words in pasted text, works out how often a target keyword appears as a share of all words, and lists the 20 most frequent one, two and three word phrases with their density. The tool runs in your browser, needs no sign-up and sends nothing you paste to a server.",
        "Keyword density is the number of times a keyword appears, multiplied by the number of words in it, divided by the total word count, as a percentage. A two word keyword used 5 times in a 1,000 word article has a density of 1%.",
      ],
      table: {
        head: ["Result", "What it shows"],
        rows: [
          ["Total words", "Every word in the text, stop words included"],
          ["Unique words", "The number of different words"],
          ["Characters", "Every character, spaces and line breaks included"],
          ["Reading time", "Total words divided by 200, rounded up to the next minute"],
          ["Target keyword", "How many times the keyword appears, its density and a label: Natural, High (>3.5%) or Missing"],
          ["Top Keywords &amp; Phrases", "The 20 most frequent 1-word, 2-word or 3-word phrases, each with its count, density and an OK or High badge"],
        ],
      },
    },
    {
      h: "How does the Keyword Density Checker count words and phrases?",
      p: [
        "The Keyword Density Checker lowercases the text and splits it into words made of the letters a to z, digits and apostrophes. One-letter words such as \"a\" and \"I\" are dropped, but numbers such as 4 are kept. A hyphenated word becomes two words, so \"click-through\" counts as \"click\" and \"through\".",
        "For the target keyword, the checker searches the original text for the keyword as a whole word or phrase, ignoring case. \"youtube seo\" matches \"YouTube SEO\" but not \"YouTube SEOs\", and a two word keyword split across a line break is not matched.",
        "For the phrase table, the checker slides along the word list and counts every run of 1, 2 or 3 words. Phrases are sorted by count, then alphabetically, and the top 20 are shown. The density of a phrase is its count multiplied by its length in words, divided by the total word count.",
      ],
    },
    {
      h: "How do you check keyword density in an article?",
      p: ["To check an article with the Keyword Density Checker:"],
      ordered: true,
      list: [
        "Copy the body text of the article, script or product description. Leave out the menu, footer and comments, which inflate the word count.",
        "Paste it into the <b>Paste your text</b> box, replacing the sample.",
        "Type your main keyword into <b>Target keyword</b>, such as youtube seo, to see its count and density.",
        "Read the <b>1-Word</b> table, then switch to <b>2-Word</b> and <b>3-Word</b>. The top phrases show what the text is really about.",
        "Look at any phrase marked High. If it reads as repetitive, swap some uses for a synonym or a pronoun, or cut the sentence.",
      ],
      after: ["Results update as you type, so you can edit in the box and watch the numbers change."],
    },
    {
      h: "What do the Keyword Density Checker's results mean?",
      p: ["The Keyword Density Checker labels each density against one fixed line in its code: 3.5%."],
      table: {
        head: ["Label", "When it shows", "What to do"],
        rows: [
          ["Natural (target keyword)", "The keyword appears at least once and its density is 3.5% or lower", "Nothing, unless the keyword reads awkwardly"],
          ["High (>3.5%) (target keyword)", "The keyword's density is above 3.5%", "Read the text aloud; cut repeats that sound unnatural"],
          ["Missing (target keyword)", "The keyword does not appear as a whole phrase", "Check spelling and plurals; use the exact phrase at least once if it names the topic"],
          ["OK (phrase table)", "The phrase's density is 3.5% or lower", "Nothing"],
          ["High (phrase table)", "The phrase's density is above 3.5%", "Check whether the repetition is needed"],
        ],
      },
      after: [
        "Next to the target keyword, the checker suggests aiming for about 0.5% to 2.5%. That range is the tool's own guideline, not a Google rule, and the checker has no low warning: a keyword used once in 2,000 words still shows Natural.",
        "Short texts produce high densities. In a 50 word paragraph, a word used twice is already at 4%, so judge short texts by how they read, not by the badge.",
      ],
    },
    {
      h: "Example: the sample paragraph run through the Keyword Density Checker",
      p: ["The Keyword Density Checker loads with a 47 word paragraph about YouTube SEO. Run through the tool's own code on 23 December 2026 with youtube seo as the target keyword and stop words ignored, it gives:"],
      table: {
        head: ["Result", "Value"],
        rows: [
          ["Total words / unique words / characters", "47 / 38 / 310"],
          ["Reading time", "1 min"],
          ["Target keyword youtube seo", "2 uses, 8.51% density: High (>3.5%)"],
          ["Top 1-word phrases", "youtube 4 (8.51%), search 2 (4.26%), seo 2 (4.26%), video 2 (4.26%)"],
          ["Top 2-word phrases", "your video 2 (8.51%), youtube seo 2 (8.51%)"],
        ],
      },
      after: ["The paragraph is not stuffed: it reads naturally, and the High labels come from its length. The same two uses of youtube seo in a 1,000 word article would be a 0.4% density."],
    },
    {
      h: "Is there an ideal keyword density for SEO?",
      p: [
        "No. Google's John Mueller said in January 2023 that \"Google does not have a notion of optimal keyword density\", adding that \"keyword density does not matter, but being explicit does matter\" (reported by Search Engine Roundtable). Using the words a searcher would use, clearly and at least once, matters more than hitting a percentage.",
        "What Google does act against is keyword stuffing. Google's spam policies define it as \"filling a web page with keywords or numbers in an attempt to manipulate rankings in Google Search results\", and give as one example \"repeating the same words or phrases so often that it sounds unnatural.\" The Keyword Density Checker is most useful for finding that kind of repetition, not for chasing a target number.",
      ],
    },
    {
      h: "What are stop words, and should you ignore them?",
      p: [
        "Stop words are very common words, such as the, and, is, of and your, that appear in almost any text and say little about its topic. The Keyword Density Checker's <b>Ignore common stop words</b> box, on by default, hides 105 of them from the phrase table so the topic words rise to the top.",
        "With the box ticked, one-word stop words are hidden, and 2 and 3 word phrases are hidden only when every word in them is a stop word. A phrase such as \"your video\" stays, because \"video\" is not a stop word. Untick the box to see phrases such as \"how to\" that you may want to count.",
        "Stop words are only hidden from the phrase table. They still count in the total word count, so every density figure is a share of all the words in the text.",
      ],
    },
    {
      h: "How long does it take to read an article?",
      p: [
        "The Keyword Density Checker estimates reading time at 200 words per minute, so a 1,000 word article shows 5 minutes. That is a conservative figure: a 2019 meta-analysis of 190 studies by Marc Brysbaert in the Journal of Memory and Language put average adult silent reading in English at 238 words per minute for non-fiction and 260 for fiction.",
        "The checker's estimate therefore runs a little long for most readers, which suits technical or skimmed web content. The count rounds up, so any text with at least one word shows at least 1 minute.",
      ],
    },
    {
      h: "What can't the Keyword Density Checker do?",
      list: [
        "<b>English letters only.</b> Words are built from a to z, so accented and non-Latin letters split or drop words: \"café\" counts as \"caf\". Results for Spanish, French, German or non-Latin scripts are not reliable.",
        "<b>No plurals or variants.</b> The target keyword is matched exactly, so \"youtube seo\" does not count \"youtube seos\" or \"seo for youtube\".",
        "<b>Phrases cross sentence breaks.</b> The phrase table ignores punctuation, so the last word of one sentence and the first of the next can form a 2-word phrase.",
        "<b>No URL fetch.</b> The checker reads only pasted text. The <a href=\"/meta-tag-checker/\">Meta Tag Checker</a> shows a live page's word count, title and headings.",
        "<b>Top 20 only.</b> The phrase table shows the 20 most frequent phrases for the chosen length.",
      ],
      after: ["For a keyword list rather than an article, the <a href=\"/ngram-analyzer/\">N-Gram Analyzer</a> finds the most common phrases across many search terms."],
    },
  ],
  faq: [
    ["Does Google still use keyword density?", "No. Google's John Mueller said in 2023 that Google does not have a notion of optimal keyword density. Google's spam policies do penalise keyword stuffing, which includes repeating words or phrases so often that the text sounds unnatural."],
    ["What is a good keyword density?", "There is no Google figure. The Keyword Density Checker suggests about 0.5% to 2.5% for a target keyword and labels anything above 3.5% as High, but those are the tool's own guidelines. Text that reads naturally and uses the keyword clearly matters more."],
    ["How is keyword density calculated?", "The Keyword Density Checker multiplies the number of times the keyword appears by the number of words in the keyword, divides by the total word count and multiplies by 100. A two word keyword used 5 times in 1,000 words is 1%."],
    ["What are 2-word and 3-word n-grams?", "N-grams are runs of words that appear next to each other, such as \"youtube seo\" (2 words) or \"keyword research tool\" (3 words). The Keyword Density Checker lists the 20 most frequent ones for each length, so you can see which phrases the text repeats most."],
    ["Does the checker work for languages other than English?", "Not reliably. The Keyword Density Checker builds words from the letters a to z, digits and apostrophes, so accented and non-Latin letters break words apart or drop them."],
    ["Is my text stored or sent anywhere?", "No. The Keyword Density Checker runs entirely in your browser, and nothing you paste is sent to a server."],
  ],
};
