// Guide and FAQ for /creator-tools/find-youtube-influencers-by-niche/. Merged into tools.js by build-tools.js.
// Matches searchChannels() in lib/youtube.js and COMPUTE["find-youtube-influencers-by-niche"] / channelTable() in
// public/shared.js: YouTube channel search (50 by relevance, regionCode when a country is set), live stats, filter by
// declared country and subscriber range (a maximum of 0 means no upper limit), sort by subscribers, return up to 25.
// Views per video = lifetime views / videos, shown with compact(). Search results are cached for 6 hours (CACHE_TTL_MS).
// Example rows computed with fmt() and compact(). Outside facts: YouTube Data API channels resource (subscriberCount
// rounded down to three significant figures) and quota cost page (search.list has its own daily call limit), checked December 2026.
module.exports = {
  seoTitle: "Find YouTube Influencers by Niche: Free Search | Passive Array",
  seoDescription: "Find YouTube influencers in any niche for free. Search by topic, set a subscriber range and country, and get live subscribers, views and video counts.",
  guideUpdated: "December 2026",
  guide: [
    {
      h: "What does the Find YouTube Influencers in Your Niche tool show?",
      p: [
        "Find YouTube Influencers in Your Niche is a free Passive Array tool, with no sign-up, that searches YouTube for channels on a topic and returns up to 25 of them with live statistics from the official YouTube Data API. Brands use it to find creators to sponsor, and creators use it to find peers for collaborations.",
      ],
      table: {
        head: ["Column", "What it shows"],
        rows: [
          ["Channel", "The channel name and @handle, linked to the channel on YouTube"],
          ["Country", "The country the creator declared in the channel settings; blank when none is set"],
          ["Subscribers", "The public subscriber count"],
          ["Total views", "Views across the channel's lifetime"],
          ["Videos", "The number of public uploads"],
          ["Views per video", "Total views / videos, a lifetime average"],
        ],
      },
      after: [
        "Results are sorted by subscribers, biggest first, and the number of channels found is shown above the table. The default subscriber range is 10,000 to 1,000,000. Set the maximum to 0 to remove the upper limit.",
      ],
    },
    {
      h: "How does the YouTube niche search work?",
      p: ["The niche search runs four steps every time you press <b>Find channels</b>:"],
      ordered: true,
      list: [
        "The keyword goes through YouTube's own channel search, ordered by relevance, and the 50 most relevant channels are kept. If you pick a country, the search also asks YouTube for results as seen by viewers in that country.",
        "Live statistics for each of those channels come from the YouTube Data API.",
        "Channels outside your subscriber range are dropped. If you picked a country, every channel that has not declared that exact country is dropped too.",
        "What is left is sorted by subscribers, and the top 25 are shown.",
      ],
      after: [
        "Because the filters run after the first 50 matches, a tight range or a small country can leave only a handful of channels, or none. A short list does not mean the niche is empty: it means most of the 50 most relevant channels sat outside your filters. A search is cached for 6 hours, so repeating it is instant and uses no extra quota.",
      ],
    },
    {
      h: "How do you find YouTube influencers in your niche?",
      p: ["To find YouTube influencers in your niche, search the way creators describe their own channels, because YouTube matches the keyword against channel names and descriptions:"],
      table: {
        head: ["Instead of", "Try", "Why"],
        rows: [
          ["skincare brand", "skincare routine, skincare for acne", "Creators describe what they make, not who sponsors them"],
          ["fitness", "home workout, calisthenics, running coach", "A broad word returns the biggest channels first; a specific one returns the specialists"],
          ["software", "excel tutorial, notion setup", "Narrow topics surface smaller teaching channels with loyal audiences"],
        ],
      },
      after: [
        "Then set the subscriber range for your goal. A brand with a small budget can start at 10,000 to 100,000 subscribers, where creators often handle their own email. A brand that needs reach can raise the minimum. A creator looking for collaborators can set the range close to their own size.",
        "Run three or four searches with different phrasings and note the channels that appear in more than one. Those channels are the ones YouTube's search treats as central to the topic.",
      ],
    },
    {
      h: "Example: reading three result rows",
      p: ["Three channels from a search for a fitness topic, with the default range of 10,000 to 1,000,000 subscribers, would appear like this:"],
      table: {
        head: ["Channel", "Subscribers", "Total views", "Videos", "Views per video"],
        rows: [
          ["Channel A", "640,000", "212M", "385", "550.6K"],
          ["Channel B", "250,000", "48M", "600", "80K"],
          ["Channel C", "90,000", "3.15M", "1,400", "2,250"],
        ],
      },
      after: [
        "Channel A has the most subscribers and the highest views per video, so it leads on reach. Channel B is smaller but still averages 80,000 views a video. Channel C has posted 1,400 videos for an average of 2,250 views each, which points to a high upload rate with a modest audience per video. Raising the minimum to 100,000 subscribers would drop Channel C from the list. Views per video is a lifetime figure, so check recent uploads before you decide (see the next section).",
      ],
    },
    {
      h: "How do you turn the search list into a sponsorship shortlist?",
      p: ["The search list shows who exists in a niche, not who is worth paying. A brand can narrow it down in five steps:"],
      ordered: true,
      list: [
        "Open the five to ten channels whose topic fits best and check that they have posted recently.",
        "Run each one through the <a href=\"../youtube-channel-quality-checker/\">YouTube channel quality checker</a>, which scores engagement, reach and consistency from the last 10 uploads.",
        "Put the top three side by side with <a href=\"../youtube-channel-comparison/\">compare YouTube channels</a>. Look hardest at average views and views per subscriber.",
        "Work out a fair price range from each channel's average views with the <a href=\"../youtube-sponsorship-price-calculator/\">YouTube sponsorship price calculator</a> before you ask for a rate.",
        "Ask each creator for audience country and age from YouTube Studio. The guide on <a href=\"../../blog/how-to-vet-an-influencer-before-you-pay/\">vetting an influencer before you pay</a> covers what to request and which red flags to walk away from.",
      ],
      after: ["If you already found one creator you like and want more like them, the <a href=\"../youtube-lookalike-finder/\">YouTube lookalike finder</a> starts from that channel instead of a keyword. The guide to <a href=\"../../blog/free-influencer-marketing-tools/\">free influencer marketing tools for small brands</a> shows how the niche search fits with the other free tools in a campaign."],
    },
    {
      h: "What are the limits of finding YouTube influencers by niche?",
      p: ["Find YouTube Influencers in Your Niche shows public channel statistics only, so several things a sponsor needs are missing from the list:"],
      list: [
        "<b>Recent performance.</b> Views per video is a lifetime average, so one old hit can make a quiet channel look busy. Average views on recent uploads, which is what a sponsor actually buys, comes from the quality checker or the comparison.",
        "<b>Engagement.</b> Likes and comments belong to single videos, so they are not in the search list.",
        "<b>Every channel in the niche.</b> YouTube search returns the 50 most relevant matches, not a complete directory.",
        "<b>Exact subscriber counts.</b> As of December 2026, the YouTube Data API rounds public subscriber counts down to three significant figures, so 1,234,567 subscribers is shown as 1,230,000.",
        "<b>Hidden subscriber counts.</b> A channel that hides its count reads as zero, so it drops out whenever the minimum is above zero.",
        "<b>Where the audience lives.</b> The Country column is where the creator says they are, not where viewers are. Only the creator can see audience geography in YouTube Studio.",
        "<b>Contact details.</b> The YouTube Data API does not provide email addresses.",
      ],
      after: [
        "Searches also draw on a smaller daily allowance than single channel lookups: the YouTube Data API gives search calls their own daily limit, and every visitor to Passive Array shares the site's allowance. If the tool reports that the quota is used up, try again after midnight Pacific time, when the quota resets.",
      ],
    },
  ],
  faq: [
    ["How do I find YouTube influencers in my niche for free?", "Type the topic into Find YouTube Influencers in Your Niche, set the subscriber range you want and press <b>Find channels</b>. You get up to 25 matching channels with live subscribers, total views, video counts and views per video. No sign-up is needed."],
    ["Can I filter YouTube influencers by country?", "Yes. Pick a country and the list keeps only channels that declared that country in their settings. Many creators leave the country blank, so the list gets shorter. For a country-first search, use <a href=\"../search-youtube-influencers-by-location/\">search YouTube influencers by location</a>."],
    ["Why did my YouTube influencer search return only a few channels?", "The tool takes the 50 most relevant channels for the keyword, then removes the ones outside your subscriber range and country. Widen the range, remove the country, or try a different phrasing of the keyword."],
    ["How many subscribers should a YouTube influencer have?", "No subscriber count is right for every campaign. Smaller channels often charge less and have a closer audience; larger ones give reach. Judge each channel by average views on recent uploads, not by subscribers."],
    ["Can I get a YouTube influencer's email address?", "No. The YouTube Data API does not share contact details. Many creators list a business email on their channel's About page or in their video descriptions."],
  ],
};
