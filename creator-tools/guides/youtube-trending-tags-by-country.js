// Guide and FAQ for /creator-tools/youtube-trending-tags-by-country/. Merged into tools.js by build-tools.js.
// Matches getTrending in lib/youtube.js (videos.list chart=mostPopular, up to 200 videos, cached 6 hours,
// tags capped at 40 and hashtags at 15 per video) and COMPUTE["youtube-trending-tags-by-country"] in
// public/shared.js (each tag counted once per video, shown when used by 2+ videos, top 30, copy box of 15).
// The worked example is a dated snapshot of the US chart (2026-12-22 10:28 UTC); replace it at each refresh.
module.exports = {
  seoTitle: "YouTube Trending Tags by Country: Live Tags & Hashtags | Passive Array",
  seoDescription: "See the tags and hashtags used by YouTube's trending videos in 40 countries, counted live from YouTube's own chart. Filter by category, copy the top tags, download CSV.",
  guideUpdated: "December 2026",
  guide: [
    {
      h: "What does the YouTube trending tags by country tool show?",
      p: ["The Passive Array YouTube Trending Tags by Country tool is a free tool, with no sign-up, that reads YouTube's most popular videos chart for one of 40 countries and counts the tags and hashtags those trending videos have in common:"],
      table: {
        head: ["Result", "What it shows"],
        rows: [
          ["<b>Top tags</b>", "Up to 30 tags used by two or more trending videos, each counted once per video, with the total views of the videos that use it"],
          ["<b>Top hashtags</b>", "Up to 30 #hashtags from titles and descriptions used by two or more trending videos, counted the same way"],
          ["<b>Summary</b>", "Trending videos read, share of videos with tags, median views, number of different channels and share of videos 3 minutes or shorter"],
          ["<b>Categories on the chart</b>", "How many trending videos are Music, Gaming, Entertainment and so on (shown for All categories)"],
          ["<b>The trending videos</b>", "The first 50 videos in chart order, with channel, views and age"],
          ["<b>Copy box and CSV</b>", "The 15 most used tags, ready to copy, and a CSV of every video on the chart with its tags, hashtags, views, likes, comments, length and publish date"],
        ],
      },
      after: ["Pick one of the 13 categories to narrow the chart down. Gaming in Brazil and Education in India trend on very different tags."],
    },
    {
      h: "Where does the trending tag data come from?",
      p: ["The trending videos come from YouTube's own most popular chart, read through the official YouTube Data API v3. The API's documentation says the chart returns \"the most popular videos for the specified regionCode and videoCategoryId\", so each country and category has its own chart."],
      list: [
        "<b>Size:</b> up to 200 videos per chart, for All categories or for one category, read in pages of 50.",
        "<b>Freshness:</b> each chart is read again every six hours, and the result shows the date and time it was read.",
        "<b>Tags:</b> the tags uploaders typed into YouTube Studio, up to 40 per video.",
        "<b>Hashtags:</b> words starting with # in the video's title and description, up to 15 per video.",
        "<b>Missing charts:</b> not every category has a chart in every country. If one is missing, the tool says so; try All categories.",
        "<b>Empty tag boxes:</b> many uploaders leave the tag box empty, so the summary shows what share of trending videos have tags at all.",
      ],
    },
    {
      h: "Is this the same as YouTube's Trending page?",
      p: [
        "No. YouTube removed its public Trending page and Trending Now list in July 2025 and replaced them with category charts on YouTube Charts, starting with Trending Music Videos, Weekly Top Podcast Shows and Trending Movie Trailers (TechCrunch, Aisha Malik, July 10, 2025). The most popular chart in the YouTube Data API is a separate list that YouTube still provides, and it is what this tool reads; it returned a full US chart on December 22, 2026.",
        "YouTube does not publish how it ranks the most popular chart. Treat it as YouTube's own list of popular videos in a country right now, not a ranking of every video on YouTube.",
      ],
    },
    {
      h: "Worked example: the US chart on December 22, 2026",
      p: ["On December 22, 2026 at 10:28 UTC, the tool read 194 videos from YouTube's most popular chart for the United States, all categories:"],
      table: {
        head: ["Measure", "Result"],
        rows: [
          ["Videos with tags", "143 of 194 (74%)"],
          ["Gaming videos", "131 of 194 (68%); Music 27, Entertainment 14"],
          ["Median views", "about 220,000"],
          ["3 minutes or shorter", "29 of 194 (15%)"],
          ["Different channels", "194"],
          ["Top tags", "gaming (21 videos), roblox (13), minecraft (12), funny (12), gta 6 (10)"],
          ["Top hashtags", "#roblox (13), #minecraft (13), #gaming (8)"],
        ],
      },
      after: ["On that day the US chart was mostly gaming, so the all-categories tags described gaming topics: Roblox, Minecraft and GTA 6. A music or education channel would learn more by picking its own category. The chart changes every six hours, so your numbers will differ."],
    },
    {
      h: "How should you use trending YouTube tags?",
      p: ["Use trending tags to find topics, not to rank. YouTube's help page on tags says \"tags play a minimal role in your video's discovery\" and that a video's \"title, thumbnail, and description are more important pieces of metadata\", adding that tags are mainly useful when a video's content is commonly misspelled. So use the tool for what it is good at:"],
      ordered: true,
      list: [
        "<b>Spot topics, not magic words.</b> When the same tag appears on many trending videos, it names a topic people are watching right now. That is a video idea, not a tag to paste.",
        "<b>Read the hashtags.</b> YouTube shows up to three hashtags by a video's title, and they work like clickable links to a page of related videos. The hashtags trending creators use tell you which hashtag pages are active. A video with more than 60 hashtags has all of them ignored.",
        "<b>Compare countries.</b> The same category can trend on different topics in neighbouring countries, which is useful if you make videos in more than one language.",
        "<b>Spend your effort on titles and thumbnails.</b> Titles and thumbnails decide whether people click, which matters far more than tags.",
      ],
      after: ["For tags on your own video, use the <a href=\"../youtube-tag-generator/\">YouTube tag generator</a>. To see the tags on one specific video, use the <a href=\"../youtube-tag-extractor/\">tag extractor</a>. For the difference between the two, read <a href=\"../../blog/youtube-hashtags-vs-tags/\">YouTube hashtags vs tags</a>."],
    },
    {
      h: "What does the trending tags tool not show?",
      p: ["The YouTube Trending Tags by Country tool counts what trending uploaders typed, so some questions are left open:"],
      list: [
        "<b>Why a video trends.</b> Tags show what trending creators target, not why the videos trend. YouTube does not publish what puts a video on the chart.",
        "<b>Search volume.</b> A tag on ten trending videos is not a measure of how many people search for it. For search demand, use the <a href=\"../youtube-keyword-generator/\">YouTube keyword generator</a>.",
        "<b>Videos without tags.</b> About a quarter of the US chart on December 22, 2026 had no tags, so those videos add nothing to the tag counts.",
        "<b>History.</b> Each result is one reading of the chart. The tool does not keep a record of how a tag rose or fell over days.",
        "<b>Every video on YouTube.</b> The chart holds up to 200 videos per country and category, a small sample of what people watch.",
      ],
    },
  ],
  faq: [
    ["What are the trending YouTube tags right now?", "Trending YouTube tags change every few hours and differ by country, so pick a country above. The tool reads YouTube's current most popular chart for it and lists the tags used by two or more of those videos, most used first. On the US chart read on December 22, 2026, the top tags were gaming, roblox and minecraft."],
    ["Do tags help a YouTube video trend?", "Barely. YouTube says tags play a minimal role in discovery. Videos trend because people click and keep watching. Treat trending tags as a list of topics people are watching, not as words that will push your video up."],
    ["Can I see trending tags for a specific category?", "Yes. Choose one of 13 categories, such as Gaming, Music or Education. Some categories have no chart in some countries; the tool tells you when that happens."],
    ["Which countries can I check?", "40 countries, including the United States, India, Brazil, Indonesia, Mexico, Japan, the United Kingdom, Germany, France, South Korea, Pakistan, Bangladesh, Nigeria, Canada and Australia. The same 40 countries are in <a href=\"../top-youtube-channels-by-country/\">top YouTube channels by country</a>, which ranks each country's biggest channels."],
    ["How often is the data updated?", "Every six hours. The result shows the date and time YouTube's chart was read."],
    ["Is this the same as YouTube's Trending page?", "No. YouTube removed its public Trending page in July 2025. The tool reads the most popular chart in the official YouTube Data API, which YouTube still provides, so the list can differ from what YouTube Charts shows."],
    ["Is it free?", "Yes. No account and no sign-up."],
  ],
};
