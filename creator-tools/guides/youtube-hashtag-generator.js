// Guide and FAQ for /creator-tools/youtube-hashtag-generator/. Merged into tools.js by build-tools.js.
// Matches COMPUTE["youtube-hashtag-generator"] in public/shared.js: words from the topic, lowercased and stripped
// to a-z0-9; specific tier (joined, joined+tips, joined+current year, first two words, last word+tutorial), mid tier
// (last word, first word, first+guide, last+howto), broad tier (youtube, tutorial, howto, creator, shorts, learn, tips),
// filled in that order to 5/8/12/15, duplicates removed. Pattern-based in the browser: no AI, no live data.
// Worked example output checked in node for "home coffee brewing".
// YouTube Help 6390658 says up to three hashtags "considered most engaging" show by the title, not the first three.
// The hashtag count advice (two to five) matches the blog post youtube-hashtags-vs-tags.
module.exports = {
  seoTitle: "YouTube Hashtag Generator: Free Hashtags in Order | Passive Array",
  seoDescription: "Free YouTube hashtag generator. Type your topic and get 5 to 15 copy-ready hashtags, specific ones first so the right three show with your title. No sign-up.",
  guideUpdated: "December 2026",
  guide: [
    {
      h: "What does the YouTube hashtag generator build?",
      p: ["The Passive Array YouTube hashtag generator is a free tool, with no sign-up, that turns a video topic into 5, 8, 12 or 15 hashtags in a deliberate order:"],
      list: [
        "<b>Specific hashtags first.</b> Your whole topic as one tag, plus versions with <b>tips</b>, the current year, the first two words, and the last word with <b>tutorial</b>.",
        "<b>Mid-range hashtags next.</b> The single main words of your topic, plus <b>guide</b> and <b>howto</b> versions.",
        "<b>Broad hashtags last</b>, such as #youtube, #tutorial and #howto, only when you ask for a longer list.",
      ],
      after: [
        "The result also shows the first three hashtags, the total character count and YouTube's 60-hashtag limit. One button copies the whole set.",
        "The YouTube hashtag generator builds every hashtag from your own words by a fixed pattern, right in your browser. There is no AI and no live data, so the tool does not know how popular any hashtag is. If a topic has repeated words, duplicates are removed and you may get one or two fewer than you asked for.",
      ],
    },
    {
      h: "How do YouTube hashtags work?",
      p: ["YouTube hashtags are clickable topic labels that you add to a video's title or description. As of December 2026, YouTube's hashtag help page sets these rules:"],
      list: [
        "You add hashtags to the <b>title</b> or the <b>description</b>, when you upload a video or record a Short.",
        "\"Up to three hashtags that are considered most engaging will appear by your video title.\" The rest stay clickable in the description.",
        "Hashtags in the title and description \"link to a results page featuring other videos sharing the hashtag\", so a hashtag is a small doorway to your video, not a ranking boost.",
        "\"If a video or playlist has more than 60 hashtags, we'll ignore each hashtag on that content.\" YouTube also warns that over-tagging may remove a video from your uploads or from search.",
        "\"Hashtags don't contain any spaces.\" Join the words: #homecoffee or #HomeCoffee.",
        "Hashtags that are not directly related to the video can lead to its removal, and a plain list of keywords pasted into the description breaks the same policy.",
      ],
      after: ["YouTube changes these pages from time to time, so check YouTube Help before relying on a rule."],
    },
    {
      h: "Which three hashtags does YouTube show by the title?",
      p: [
        "YouTube shows up to three hashtags it \"considers most engaging\" by the video title, and its help page does not promise that these will be the first three you type. The generator therefore cannot decide which three appear. What it does is put the specific hashtags first and label the first three in the result, so the tags you would most want by the title lead the list.",
        "A specific hashtag is the better candidate for that spot. A narrow tag such as #homecoffeebrewing brings a viewer who wants exactly your video, while a broad one such as #youtube leads to a results page with millions of other videos. Keep only hashtags you would be happy to see by your title, because any of them could be picked.",
      ],
    },
    {
      h: "Worked example: hashtags for \"home coffee brewing\"",
      p: ["Type <b>home coffee brewing</b> and ask for 8. The generator returns (the year tag shows the current year, 2026 when this guide was written):"],
      table: {
        head: ["Order", "Hashtag", "Tier"],
        rows: [
          ["1", "#homecoffeebrewing", "Specific"],
          ["2", "#homecoffeebrewingtips", "Specific"],
          ["3", "#homecoffeebrewing2026", "Specific"],
          ["4", "#homecoffee", "Specific"],
          ["5", "#brewingtutorial", "Specific"],
          ["6", "#brewing", "Mid"],
          ["7", "#home", "Mid"],
          ["8", "#homeguide", "Mid"],
        ],
      },
      after: [
        "The first five are reasonable candidates. Read the list before you paste it: <b>#home</b> and <b>#homeguide</b> say nothing about coffee and should go. You might swap in a tag you know your audience uses, such as the brewing method you show.",
        "Longer lists, 15 here, include <b>#shorts</b>. Delete it if the video is not a Short. In general, cut any tag that would surprise someone who clicked it.",
      ],
    },
    {
      h: "How many hashtags should you use on a YouTube video?",
      p: [
        "Two to five hashtags per video is enough for most YouTube videos, a Passive Array suggestion rather than a YouTube rule. YouTube gives no ideal number, only the 60-hashtag limit and the warning against over-tagging. The generator's shortest list is 5, so ask for 5 or 8 and delete the weakest.",
        "A practical set covers the exact topic (#homecoffeebrewing), the wider subject (#coffee) and, if you have one, a series or channel tag. Two to five hashtags cover every useful hashtag page and keep the description readable.",
      ],
    },
    {
      h: "How do you add hashtags to a YouTube video?",
      ordered: true,
      list: [
        "Type your topic, pick how many hashtags you want, and press <b>Generate</b>.",
        "Delete any that do not describe the video, and put your best ones first.",
        "Press <b>Copy</b>.",
        "In YouTube Studio, open the video's <b>Details</b> and paste the hashtags at the end of the description. You can also type a hashtag into the title.",
        "Press <b>Save</b>. You can change hashtags at any time after publishing.",
      ],
      after: ["For a Short, add the hashtags to the title or description when you upload it in the YouTube app."],
    },
    {
      h: "What is the difference between YouTube hashtags and tags?",
      p: ["YouTube hashtags are visible, clickable labels in the title or description, while YouTube tags are hidden keywords in the video's settings that mainly help with misspellings:"],
      table: {
        head: ["", "Hashtags", "Tags"],
        rows: [
          ["Where they go", "In the description or title", "In the Tags field under Show more in YouTube Studio"],
          ["Who sees them", "Viewers; up to three show by the title", "Hidden from viewers on the watch page"],
          ["Limit", "Over 60 and all are ignored", "500 characters in total"],
          ["What they do", "Link to a page of videos with the same hashtag", "Play a \"minimal role\" in discovery, useful when your subject is commonly misspelled"],
        ],
      },
      after: [
        "Neither will rescue a weak title or thumbnail. The full comparison is in <a href=\"../../blog/youtube-hashtags-vs-tags/\">YouTube hashtags vs tags</a>. For tags, use the <a href=\"../youtube-tag-generator/\">YouTube tag generator</a> and read <a href=\"../../blog/do-youtube-tags-still-matter/\">do YouTube tags still matter</a>. For the description that holds your hashtags, the <a href=\"../youtube-description-generator/\">description generator</a> writes one around your keyword, and the <a href=\"../youtube-keyword-generator/\">keyword generator</a> helps you pick the phrase to build everything on.",
      ],
    },
  ],
  faq: [
    ["How many hashtags should I use on YouTube?", "Two to five is enough for most videos, a Passive Array suggestion. YouTube shows up to three by the title, and as of December 2026 it ignores every hashtag on a video that has more than 60."],
    ["Where do hashtags go on a YouTube video?", "In the description, usually at the end, or in the title. YouTube shows up to three hashtags by the title, choosing the ones it considers most engaging."],
    ["Do hashtags help YouTube videos get more views?", "A little. YouTube hashtags link to a results page of other videos with the same hashtag, so viewers browsing a hashtag can find your video. YouTube's search help names title, tags, description and video content as relevance inputs, not hashtags, so hashtags are a small extra compared with your title, thumbnail and how long people watch."],
    ["Will the first three hashtags show by my title?", "Not necessarily. YouTube shows up to three hashtags it considers most engaging, and its help page does not say it uses your order. Put your best hashtags first anyway, and delete any you would not want shown."],
    ["Does this generator know which hashtags are popular?", "No. The generator builds hashtags from your words using a fixed pattern and has no live data. Check a hashtag by clicking it on YouTube and seeing what videos it leads to."],
    ["Should I use #shorts on a long video?", "No. Use #shorts only on Shorts, and delete it from the generator's longer lists if it does not apply. YouTube's Shorts help page classes an upload as a Short by its square or vertical shape and a length of up to three minutes (for uploads from October 15, 2024), and does not mention the hashtag."],
    ["Are hashtags the same as YouTube tags?", "No. Hashtags are visible and clickable; tags are hidden in YouTube Studio and mostly help with misspellings. Use the <a href=\"../youtube-tag-generator/\">tag generator</a> for those."],
  ],
};
