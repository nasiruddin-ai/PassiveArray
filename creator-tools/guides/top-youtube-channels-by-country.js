// Guide and FAQ for /creator-tools/top-youtube-channels-by-country/. Merged into tools.js by build-tools.js.
// Matches lib/top-country.js: candidates from the stored pool (topcset:<CC>), the country's most popular charts
// (overall + 8 categories), the hand-checked SEEDS list and the worldwide top list; only channels whose
// snippet.country is the picked country count; hidden counts dropped; top 100 kept; cached a day.
// COMPUTE["top-youtube-channels-by-country"] in public/shared.js.
module.exports = {
  seoTitle: "Top YouTube Channels by Country: Live Subscriber Ranking | Passive Array",
  seoDescription: "The biggest YouTube channels in 40 countries, ranked by live subscriber count from the YouTube Data API. Sort by views or videos and download the list. Free.",
  guideUpdated: "December 2026",
  guide: [
    {
      h: "What does the Top YouTube Channels by Country ranking show?",
      p: ["Top YouTube Channels by Country is a free Passive Array tool, with no sign-up, that ranks the largest YouTube channels in any of 40 countries by subscriber count. Pick a country and the ranking lists up to 100 channels, each with its subscribers, total views, number of public videos and a link to the channel, read from the official YouTube Data API."],
      after: [
        "The top row names the country's most subscribed channel found so far and says how many channels the ranking was built from. Re-sort by total views or videos uploaded to reorder the same 100 channels; re-sorting does not bring in channels with fewer subscribers.",
        "Download the ranking as a CSV with each channel's rank, name, handle, channel ID, subscribers, total views, videos and creation date. Every count is a public YouTube figure. Nothing is estimated.",
      ],
    },
    {
      h: "Which countries does the ranking cover?",
      p: ["The ranking covers 40 countries as of December 2026: the United States, India, Brazil, Indonesia, Mexico, Japan, the United Kingdom, Germany, France, South Korea, the Philippines, Vietnam, Thailand, Turkey, Russia, Pakistan, Bangladesh, Egypt, Saudi Arabia, the United Arab Emirates, Nigeria, Spain, Italy, Canada, Australia, Argentina, Colombia, Poland, the Netherlands, Ukraine, Malaysia, Kenya, South Africa, Chile, Peru, Taiwan, Hong Kong, Singapore, Sweden and New Zealand."],
      after: ["The same 40 countries are in <a href=\"../youtube-trending-tags-by-country/\">YouTube trending tags by country</a>, which shows the tags behind each country's most popular videos."],
    },
    {
      h: "How is the ranking built when YouTube publishes no country ranking?",
      p: ["YouTube publishes no ranking of channels by country, and the YouTube Data API cannot list every channel in a country, so the Passive Array ranking is built from four sources of candidate channels:"],
      ordered: true,
      list: [
        "<b>Earlier finds.</b> Every channel already found for that country. Each lookup also files the channels it checks under their own countries, so every country's pool grows with use.",
        "<b>The country's most popular chart</b> from the YouTube Data API, overall and in eight categories where a chart exists: Music, Gaming, Entertainment, Sports, People & Blogs, Comedy, Education, and Science & Technology.",
        "<b>A hand-checked list</b> of large channels that the charts miss, added country by country when a ranking lacks an obvious channel.",
        "<b>The largest channels worldwide</b>, the same list behind the <a href=\"../youtube-most-subscribed-channels/\">most subscribed YouTube channels</a> ranking.",
      ],
      after: [
        "A candidate counts only if the country on the channel is the country you picked, and channels that hide their subscriber count are dropped. Each country's ranking is stored for 24 hours and rebuilt on the first visit after that.",
        "Treat the result as the biggest channels found in that country, not a census: the page says how many channels it ranked.",
      ],
    },
    {
      h: "How is a YouTube channel's country decided?",
      p: ["A YouTube channel's country is the country of residence its owner picks in YouTube Studio, under Settings, then Channel, then Basic info. The YouTube Data API returns that setting as the channel's country, and the ranking uses it as it is. YouTube Help notes that YouTube Partner Program eligibility is based on the same setting."],
      after: ["The country is self-declared. YouTube does not check it against where the creator lives, and it says nothing about where the channel's viewers are. A creator who lives in one country can list another, and a channel can leave the field blank."],
    },
    {
      h: "Why might a big channel be missing from a country's ranking?",
      list: [
        "<b>No country set.</b> Many channels leave the country blank, so they cannot be placed in any country ranking.",
        "<b>A different country.</b> A creator living in one country may list another on their channel.",
        "<b>Not found yet.</b> A large channel that has not appeared on the country's most popular charts and is not on the hand-checked list may not be in the pool yet. Since 21 July 2025 the YouTube Data API's most popular chart draws on YouTube's Trending Music, Movies and Gaming charts, so channels outside music, film and gaming turn up there less often.",
        "<b>Hidden subscriber count.</b> Channels that hide their count are left out, because they cannot be ranked.",
      ],
      after: ["For the biggest channels worldwide, see the <a href=\"../youtube-most-subscribed-channels/\">most subscribed YouTube channels</a>. To find smaller creators in a country, use <a href=\"../search-youtube-influencers-by-location/\">search YouTube influencers by location</a>."],
    },
    {
      h: "How accurate are the subscriber counts in the ranking?",
      p: ["The subscriber counts are YouTube's public figures, which the YouTube Data API rounds down to three significant figures, so a channel with 12,345,678 subscribers shows as 12.3M. Channels within that rounding of each other can swap places as the exact numbers move, and only the channel owner sees the exact count, in YouTube Studio."],
      after: ["Total views are the sum of the views on all of a channel's videos in every format. The video count includes public videos only: private and unlisted videos are not counted."],
    },
  ],
  faq: [
    ["Which YouTube channel has the most subscribers in my country?", "Pick your country above. The top row is the most subscribed channel found so far that has your country set as its country, read from the YouTube Data API."],
    ["Does YouTube publish an official ranking by country?", "No. YouTube publishes no subscriber ranking by country. This list is built from public channel data, and the page says how many channels it ranked."],
    ["How is a channel's country decided?", "By the country of residence the owner sets in YouTube Studio, which the YouTube Data API returns as the channel's country. Channels that leave it blank are not included in any country."],
    ["How often does the ranking update?", "Each country's ranking is stored for 24 hours and rebuilt on the first visit after that, and the pool of channels grows with each rebuild."],
    ["Why are the subscriber counts rounded?", "The YouTube Data API rounds public subscriber counts down to three significant figures, for example 12.3M. Channels very close together may swap places as the exact numbers move."],
    ["Can I download the ranking?", "Yes. The CSV lists up to 100 channels with rank, channel name, handle, channel ID, subscribers, total views, videos and the date each channel was created."],
    ["Is it free?", "Yes. No account and no sign-up."],
  ],
};
