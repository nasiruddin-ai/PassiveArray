// Long-form guide for /creator-tools/youtube-tag-sorter/. Matches COMPUTE["youtube-tag-sorter"]:
// dedupe (case-insensitive), sort, trim to 500 characters counted as the YouTube Data API documents.
module.exports = {
  seoTitle: "YouTube Tag Sorter: Remove Duplicates, Fit 500 Characters | Passive Array",
  seoDescription: "Free YouTube tag sorter. Paste a tag list to remove duplicates, sort it, count characters the way YouTube does and trim it to the 500-character limit.",
  guideUpdated: "December 2026",
  guide: [
    {
      h: "What does the YouTube tag sorter do?",
      p: ["The Passive Array YouTube Tag Sorter is a free tool, with no sign-up, that turns a messy tag list into one that fits YouTube's 500-character tag limit. The sorting runs in your browser, and the result shows:"],
      table: {
        head: ["Result", "What it means"],
        rows: [
          ["Tags that fit", "The tags kept, and how many of the 500 characters they use"],
          ["Duplicates removed", "Repeated tags, matched without regard to capital letters; the first spelling is kept"],
          ["Dropped to fit 500", "Tags that did not fit, listed by name under \"Did not fit\""],
          ["Characters left", "500 minus the characters used"],
          ["Copy list", "The kept tags joined with commas, ready to paste into the Tags box"],
        ],
      },
      after: ["Use the sorter on a list from the <a href=\"../youtube-tag-generator/\">tag generator</a>, on tags from your notes, or on tags merged from several videos."],
    },
    {
      h: "How do you sort and clean YouTube tags?",
      ordered: true,
      list: [
        "Paste your tags, separated by commas or one per line. The sorter strips a leading #, quotation marks and extra spaces from each tag.",
        "Choose an order: as entered, most specific first, shortest first, or A to Z.",
        "Click <b>Sort tags</b> and check the \"Did not fit\" line, if there is one.",
        "Copy the cleaned list and paste it into the Tags box in YouTube Studio. For a new upload, the Tags box is under More options in the Details step. For a published video, open Content, choose the video and click Show more.",
      ],
    },
    {
      h: "How does YouTube count the 500-character tag limit?",
      p: ["YouTube allows 500 characters for the whole tag list, not 500 per tag, and the count is not a plain letter count. The <a href=\"https://developers.google.com/youtube/v3/docs/videos\" target=\"_blank\" rel=\"noopener\">YouTube Data API reference for videos</a> documents the rule, and the sorter follows it:"],
      table: {
        head: ["What", "How it counts"],
        rows: [
          ["Each tag", "Its own characters"],
          ["Each separator between two tags", "One character"],
          ["A tag that contains a space", "Two extra characters, as if it were wrapped in quotation marks"],
          ["The whole list", "500 characters at most"],
        ],
      },
      after: ["So \"budget travel\" has 13 characters but counts as 15, and the list \"budget travel, travel tips, vlog\" counts as 34: 15 + 13 + 4, plus 2 for the separators. A list of multi-word tags fills the field faster than a letter count suggests."],
    },
    {
      h: "Worked example: 10 travel tags",
      p: ["Paste the example list on this page, 10 travel tags with \"budget travel\" entered twice, and the YouTube Tag Sorter returns 9 tags using 154 of the 500 characters, with 1 duplicate removed and 346 characters left. All 9 tags contain a space, so the quotation-mark rule adds 18 characters and the 8 separators add 8 more. A plain letter count of the same 9 tags gives 128."],
      table: {
        head: ["Tag (most specific first)", "Letters", "Counts as"],
        rows: [
          ["how to travel cheap", "19", "21"],
          ["backpacking europe", "18", "20"],
          ["europe on a budget", "18", "20"],
          ["budget travel", "13", "15"],
          ["Europe travel", "13", "15"],
          ["cheap flights", "13", "15"],
          ["travel hacks", "12", "14"],
          ["travel tips", "11", "13"],
          ["travel vlog", "11", "13"],
          ["8 separators", "", "8"],
          ["<b>Total</b>", "<b>128</b>", "<b>154</b>"],
        ],
      },
    },
    {
      h: "Which tag order should you choose?",
      p: ["Choose the order by which tags you want to keep if the list is too long. YouTube does not document tag order as a ranking factor, so order matters in the sorter only because it decides which tags are dropped."],
      list: [
        "<b>Most specific first</b> sorts by length, longest first, so your long exact phrases are kept and the short broad tags are the first to go.",
        "<b>Shortest first</b> keeps the largest number of tags when the list has to be trimmed.",
        "<b>As entered</b> trusts the order you wrote, so put the tags that matter first.",
        "<b>A to Z</b> is for tidying a list you keep in a spreadsheet. It ignores capital letters.",
      ],
    },
    {
      h: "What happens when the tag list is over 500 characters?",
      p: ["When a tag list is over 500 characters, the YouTube Tag Sorter keeps tags in your chosen order until the next tag would not fit, and moves that tag to the \"Did not fit\" line. The sorter then carries on down the list, so a shorter tag further down can still fill the space that is left. No tag is cut in the middle, and the \"Characters left\" figure shows how much room remains for a tag you add by hand."],
    },
    {
      h: "Do YouTube tags still matter?",
      p: [
        "YouTube tags matter a little. <a href=\"https://support.google.com/youtube/answer/146402\" target=\"_blank\" rel=\"noopener\">YouTube Help's page on adding tags</a> says tags \"can be useful if the content of your video is commonly misspelled\" and otherwise \"play a minimal role in your video's discovery\"; the title, thumbnail and description are more important. Spend most of your time on those, and use tags for misspellings, alternate names and other-language versions of the topic. <a href=\"../../blog/do-youtube-tags-still-matter/\">Do YouTube tags still matter?</a> sets out a five-minute tag routine.",
        "To build a list from scratch, use the <a href=\"../youtube-tag-generator/\">tag generator</a>. To see the tags on any published video, use the <a href=\"../youtube-tag-extractor/\">tag extractor</a>.",
      ],
    },
    {
      h: "What does the YouTube tag sorter not check?",
      p: ["The YouTube Tag Sorter checks duplicates, order and length only. These checks are left to you:"],
      list: [
        "<b>Tags over 100 characters and single-character tags.</b> The YouTube Data API reference says tags longer than 100 characters and single-character tags in ASCII or Latin-1 are silently dropped, without an error. The sorter does not flag them, so keep each tag between 2 and 100 characters.",
        "<b>Near duplicates.</b> The sorter removes exact repeats only, ignoring capital letters. \"travel tip\" and \"travel tips\" are two different tags to the sorter.",
        "<b>Relevance.</b> The sorter does not know what your video is about. A tag that does not match the video is no use, however well it fits.",
        "<b>Spam rules.</b> YouTube Help warns that adding excessive tags to a video description is against YouTube's policies on spam, deceptive practices and scams. Tags belong in the Tags box, not the description.",
      ],
    },
  ],
  faq: [
    ["How many tags can a YouTube video have?", "YouTube sets no fixed number of tags. The limit is 500 characters for the whole list, with one character for each separator between tags and two extra characters for any tag that contains a space. Multi-word tags of about 15 characters fit roughly 25 to 30 to a list."],
    ["Why does YouTube say my tags are over 500 characters when I counted fewer?", "A plain letter count misses two things YouTube counts: one character for each separator between tags, and two extra characters for every tag with a space in it. Ten two-word tags cost 29 characters more than their letters (20 for quotation marks and 9 for separators). The sorter counts the way YouTube does."],
    ["Does the order of YouTube tags matter?", "YouTube does not document tag order as a ranking factor. In the YouTube Tag Sorter, the order decides which tags are kept when the list is over 500 characters."],
    ["Should I remove duplicate tags?", "Yes. A repeated tag uses characters and adds nothing. The YouTube Data API drops duplicates itself, but it checks the 500-character limit before that filtering, so a repeat can still push a list over the limit. The sorter treats Travel and travel as the same tag and keeps the first spelling."],
    ["Are tags the same as hashtags?", "No. Tags are hidden and go in the Tags box. Hashtags start with # and go in the title or description, where viewers can see and click them, and YouTube Help says that if a video has more than 60 hashtags, YouTube ignores all of them. The sorter removes a leading #, so a pasted hashtag becomes a tag. See <a href=\"../../blog/youtube-hashtags-vs-tags/\">YouTube hashtags vs tags</a>, or build hashtags with the <a href=\"../youtube-hashtag-generator/\">hashtag generator</a>."],
  ],
};
