// Long-form guide for /creator-tools/youtube-most-subscribed-channels/. Merged into tools.js by build-tools.js.
// Matches action "top" in lib/youtube.js: a fixed list of 30 channel IDs (TOP_CHANNEL_IDS) read with one channels.list call,
// cached six hours, hidden counts dropped, sorted by public subscriber count. The table itself reads figures live;
// the only fixed figures here are the dated, sourced MrBeast / T-Series facts. Re-check them at each refresh.
module.exports = {
  seoTitle: "Most Subscribed YouTube Channels: Live Ranking | Passive Array",
  seoDescription: "The most subscribed YouTube channels ranked by live subscriber counts from the official YouTube API, with total views and videos. Free, updated every six hours.",
  guideUpdated: "December 2026",
  guide: [
    {
      h: "What does the most subscribed YouTube channels ranking show?",
      p: ["The Passive Array most subscribed YouTube channels ranking is a free page, with no sign-up, that ranks 30 of YouTube's largest channels by their current public subscriber counts. The table loads on its own and shows:"],
      list: [
        "<b>Rank and channel</b>, with the country the channel lists on YouTube where it sets one.",
        "<b>Subscribers</b>, <b>total views</b> and <b>videos uploaded</b>, read from the YouTube Data API.",
        "<b>The leader</b>, named above the table with its count and the date the numbers were read.",
        "<b>A Full stats link</b> for every channel, which opens it in the <a href=\"../youtube-subscriber-count-checker/\">subscriber count checker</a>.",
      ],
      after: ["Use the <b>Rank by</b> box to re-sort the same channels by total views or by videos uploaded."],
    },
    {
      h: "Which YouTube channel has the most subscribers?",
      p: [
        "MrBeast, Jimmy Donaldson's channel, has been the most subscribed YouTube channel since it overtook T-Series in June 2024 (PC Gamer, Rich Stanton, 4 June 2024). By 12 June 2026 MrBeast had passed 500 million subscribers, \"the first individual creator to ever hit that number\", according to Complex (Trace William Cowen), whose Social Blade ranking put T-Series second at 312 million.",
        "Those are dated third-party figures. The live table above reads the current counts straight from YouTube, so it shows whether the order has changed since.",
      ],
    },
    {
      h: "How does the most subscribed channels ranking work?",
      p: [
        "YouTube publishes no official ranking of its biggest channels, so this page keeps a fixed list of 30 channels known to sit at the top and reads their public counts from the YouTube Data API. All 30 are read in one request, and the result is cached for six hours, so the counts on the page are at most about six hours old.",
        "The table is sorted by subscriber count by default. Choosing total views or videos re-sorts the same 30 channels; it does not search for other channels that lead on those measures.",
      ],
    },
    {
      h: "Why do some subscriber counts look rounded?",
      p: [
        "Subscriber counts look rounded because the YouTube Data API returns them \"rounded down to three significant figures\" (YouTube Data API channels documentation). A channel with 312,456,789 subscribers is reported as 312,000,000, so two channels can show the same count while being up to a million subscribers apart at that size.",
        "Total views and video counts are not rounded in the same way. The table shortens big numbers for reading (312M, 1.23B), and the Full stats link shows each figure in full.",
      ],
    },
    {
      h: "What does the ranking leave out?",
      p: ["The ranking covers only the 30 channels on its list, and it leaves out three kinds of channel:"],
      list: [
        "<b>Topic channels.</b> YouTube generates channels such as Music, Gaming and Sports automatically. Nobody runs them, so they are not ranked here.",
        "<b>Hidden counts.</b> A channel that hides its subscriber count is skipped, because there is nothing public to rank.",
        "<b>Channels not on the list.</b> A fast-growing channel appears only after it is added to the list. If a channel belongs here and is missing, tell us through the <a href=\"../../contact/\">contact page</a> and we will add it.",
      ],
      after: ["The page shows today's counts only, not history. To follow a channel over time, use the <a href=\"../youtube-channel-growth-tracker/\">growth tracker</a>."],
    },
  ],
  faq: [
    ["Which YouTube channel has the most subscribers?", "MrBeast has been the most subscribed YouTube channel since June 2024, and passed 500 million subscribers by June 2026, with T-Series second. The table above reads the current counts live, so it stays correct when places change."],
    ["How often is the list updated?", "The counts are read from the YouTube Data API and cached for six hours, so each visit shows numbers at most about six hours old."],
    ["Are these subscriber counts exact?", "No. The YouTube Data API rounds public subscriber counts down to three significant figures. Total views and video counts are not rounded that way."],
    ["Why is a channel missing from the ranking?", "The ranking reads a fixed list of 30 channels. Topic channels that YouTube generates automatically and channels that hide their subscriber count are left out, and a channel that grew quickly may not be on the list yet. Use the <a href=\"../../contact/\">contact page</a> to suggest one."],
    ["How do I track a channel's growth?", "Add it to the <a href=\"../youtube-channel-growth-tracker/\">growth tracker</a>, which records the channel's subscribers, total views and uploads once a day and charts the change."],
    ["What do the biggest channels get from YouTube?", "YouTube sends Creator Awards at subscriber milestones: Silver at 100,000, Gold at 1 million, Diamond at 10 million and Red Diamond at 100 million. YouTube reviews each channel before it sends an award. See <a href=\"../../blog/youtube-play-button-levels/\">YouTube play button levels</a>."],
    ["Is this ranking free?", "Yes. There is no sign-up, and the ranking loads on its own when you open the page."],
  ],
};
