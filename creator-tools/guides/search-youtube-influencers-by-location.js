// Guide and FAQ for /creator-tools/search-youtube-influencers-by-location/. Merged into tools.js by build-tools.js.
// Matches searchChannels() in lib/youtube.js: channel search with regionCode = country (the word "vlog" is used when
// no keyword is given), 50 results by relevance, keep only channels whose declared country matches, filter by the
// subscriber range (defaults 1,000 to 10,000,000), sort by subscribers, show up to 25. Cached 6 hours.
module.exports = {
  seoTitle: "Search YouTube Influencers by Location: Free Tool | Passive Array",
  seoDescription: "Search YouTube influencers by country for free. Pick a location, add a keyword and a subscriber range, and get local channels with live stats. No sign-up.",
  guideUpdated: "December 2026",
  guide: [
    {
      h: "What does the YouTube influencer location search show?",
      p: ["The Passive Array location search shows up to 25 YouTube channels that list the country you pick, with live subscribers, views and video counts. Pick a country, add a keyword if you have one, and for each channel you see:"],
      list: [
        "<b>Channel</b> name and @handle, linked to YouTube.",
        "<b>Country</b>, which always matches the one you picked.",
        "<b>Subscribers</b>, <b>total views</b> and <b>videos</b>, live from the official YouTube Data API.",
        "<b>Views per video</b>, which is lifetime views divided by videos.",
      ],
      after: ["The default subscriber range is 1,000 to 10,000,000, wide on purpose so small markets still return results. Results are sorted by subscribers, biggest first. Brands use the search to find local creators for a campaign in one market. Creators use it to find people nearby to collaborate or film with."],
    },
    {
      h: "How does the country filter work?",
      p: ["The country filter keeps only channels whose owner declared the country you picked, after a keyword search on the YouTube Data API:"],
      ordered: true,
      list: [
        "The tool runs a YouTube channel search with your keyword and the YouTube Data API's <b>regionCode</b> set to the country you picked. YouTube documents regionCode as limiting results to content viewable in that country, so the search alone does not find local channels. If you leave the keyword empty, the search still needs a term, so the tool searches for <b>vlog</b>. Add your own keyword for anything specific.",
        "The tool takes the 50 most relevant channels and pulls live statistics for each.",
        "The tool keeps only channels whose declared country is exactly the one you picked. This is the step that makes the list local. Channels that never set a country are dropped.",
        "The tool applies your subscriber range, sorts by subscribers and shows the top 25.",
      ],
      after: ["The country a channel shows is the one its owner chose in YouTube settings. The channel country is self-declared and not verified. The country says where the creator says they are based, not where their viewers are."],
    },
    {
      h: "Why do some countries return only a few channels?",
      p: ["Some countries return few channels because most of the 50 keyword matches never set a country, or set a different one. An empty or short list is common for smaller markets. These are the usual reasons and what to try:"],
      table: {
        head: ["What happened", "What to try"],
        rows: [
          ["Most of the 50 matches never set a country", "Use a more local keyword, such as a city, a dish or a word in the local language"],
          ["The keyword is in English but local creators post in another language", "Search in the language the creators use"],
          ["Your subscriber range is too tight", "Lower the minimum. In a small market, a good local creator can have a small subscriber count"],
          ["The keyword is too narrow for one country", "Broaden it, for example cooking instead of vegan baking"],
        ],
      },
      after: ["Run the same country with three or four keywords and combine the lists. Searches are cached on the server for 6 hours, so going back to an earlier one is usually instant."],
    },
    {
      h: "How do you find local YouTube influencers for a brand campaign?",
      p: ["To find local YouTube influencers for a campaign, build a list by country and keyword, then check activity, engagement and audience country before you pay:"],
      ordered: true,
      list: [
        "Search your country with two or three keywords that describe your product's world, not the product itself.",
        "Open the channels that fit and check they have posted in the last few weeks.",
        "Run the strongest candidates through the <a href=\"../youtube-channel-quality-checker/\">channel quality checker</a> to see engagement, reach and upload pace on recent videos.",
        "Compare your top three with <a href=\"../youtube-channel-comparison/\">compare YouTube channels</a>, paying most attention to average views and views per subscriber.",
        "Ask each creator for the audience country breakdown from YouTube Studio. A creator based in one country can have most of their viewers in another.",
      ],
      after: ["The Passive Array guide on <a href=\"../../blog/how-to-vet-an-influencer-before-you-pay/\">vetting an influencer before you pay</a> explains what else to ask for and which red flags matter. If the country is less important than the topic, start with <a href=\"../find-youtube-influencers-by-niche/\">find YouTube influencers by niche</a> instead, which has the country as an optional filter. The guide to <a href=\"../../blog/free-influencer-marketing-tools/\">free influencer marketing tools for small brands</a> shows how the location search fits with the other free tools in a campaign."],
    },
    {
      h: "What location data does YouTube make public?",
      p: ["YouTube makes only the channel country public, and only if the creator set it; audience country is private to the channel owner:"],
      table: {
        head: ["Data", "Public?", "Where it comes from"],
        rows: [
          ["Channel country", "Yes, if the creator set it", "Channel settings, chosen by the owner"],
          ["Audience country", "No", "YouTube Studio analytics, seen only by the owner"],
          ["Language of the videos", "Not as a filter here", "Read the titles, or search in that language"],
          ["City or region", "No", "Sometimes in the channel description or video titles"],
        ],
      },
      after: [
        "So the location search is a fast way to build a list of creators who say they are based in a market. It cannot prove the audience is there too. For a sponsorship where geography matters, always get the audience screenshot before you pay.",
        "Creators can use the same search the other way round: look up your own country and topic to see which local channels already serve your audience, then study what works for them with the Passive Array <a href=\"../../research/outliers/\">outlier videos</a> list.",
      ],
    },
  ],
  faq: [
    ["How do I find YouTube influencers in a specific country?", "To find YouTube influencers in a specific country, pick the country, add a keyword that describes the content you want, set a subscriber range and press <b>Find channels</b>. You get up to 25 channels that declared that country, with live subscribers, views and video counts."],
    ["Why are there so few results for my country?", "Few results usually mean few channels declared that country: only channels that set a country in their settings can match, and many creators leave it blank. The tool also starts from the 50 most relevant channels for your keyword. Try a local-language keyword, a lower subscriber minimum, or several keywords in turn."],
    ["Do I need a keyword?", "A keyword is optional but helps a lot. Without one, the tool searches for the word vlog in that country, which gives a general list of local vloggers rather than a niche."],
    ["Does the country mean the audience is in that country?", "No. The channel country is where the creator says they are based, not where the audience is. Audience geography is private to the channel owner in YouTube Studio, so ask for it before a deal."],
    ["Can I search by city?", "You cannot search by city directly, because YouTube only stores a country. Add the city name as your keyword, which matches creators who mention it in their channel name or description."],
    ["Which countries can I search?", "The location search menu lists 37 countries across North and South America, Europe, Africa, the Middle East, Asia and Oceania. Pick the closest market if yours is missing and filter by keyword."],
    ["Can I get contact details for local creators?", "No. The YouTube Data API does not share creators' contact details. Check the channel's About page and video descriptions for a business email."],
    ["Is the location search free?", "Yes. The Passive Array location search is free, with no sign-up and no limit beyond a fair daily YouTube API quota shared by all visitors."],
  ],
};
