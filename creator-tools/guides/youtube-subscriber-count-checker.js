// Guide and FAQ for /creator-tools/youtube-subscriber-count-checker/. Merged into tools.js by build-tools.js.
// Facts checked against lib/youtube.js (channels.list statistics, last 10 uploads, 6-hour cache)
// and COMPUTE["youtube-subscriber-count-checker"] in public/shared.js.
// Rounding: YouTube Data API revision history, September 10, 2019: subscriber counts are "rounded down to three
// significant figures". Owner's exact count and spam removal: YouTube Help 6051134.
module.exports = {
  seoTitle: "YouTube Subscriber Count Checker for Any Channel | Passive Array",
  seoDescription: "Check any YouTube channel's subscriber count free, with no sign-up. See total views, videos, average views on recent uploads and why the count is rounded.",
  guideUpdated: "December 2026",
  guide: [
    {
      h: "What does the YouTube Subscriber Count Checker show?",
      p: ["The Passive Array YouTube Subscriber Count Checker is a free tool, with no sign-up, that looks up any public YouTube channel's subscriber count, total views and video count from the official YouTube Data API, then works out averages from the channel's recent uploads. Paste a channel and you get:"],
      list: [
        "<b>Subscribers</b>, as YouTube publishes them: rounded down to three significant figures above 1,000. If the channel has hidden its count, you see <b>Hidden by channel</b> instead of a guess.",
        "<b>Total views and video count</b> for the whole channel. These are not rounded.",
        "<b>Average views, likes and comments</b> across the channel's 10 most recent public uploads, with a table of each video.",
        "<b>Views per subscriber</b>: average views divided by subscribers. It shows how much of the audience still watches new uploads. Our <a href=\"../../blog/views-per-subscriber/\">views per subscriber guide</a> explains what a healthy figure looks like.",
        "<b>Uploads per month</b>, measured from the dates of those 10 uploads, and the date the channel was created.",
      ],
    },
    {
      h: "How do you check a YouTube channel's subscriber count?",
      p: ["To check any YouTube channel's subscriber count, paste its link, @handle or channel ID into the checker. No login and no access to the channel are needed:"],
      ordered: true,
      list: [
        "Copy the channel link, its @handle or its channel ID (the one that starts with UC).",
        "Paste it into the box above and press <b>Check</b>.",
        "Read the subscriber figure at the top, then the averages and the recent video table below it.",
      ],
      after: [
        "A plain channel name also works, but the checker then uses the top search match, so a link or @handle is safer when two channels share a name.",
        "You can also see the count by hand under the channel name on YouTube. It is the same rounded figure. For your own channel, YouTube Studio shows the exact number: YouTube Help says the Realtime card on the Overview tab has a <b>See live count</b> option.",
      ],
    },
    {
      h: "Why is the YouTube subscriber count rounded?",
      p: [
        "The YouTube subscriber count is rounded because YouTube stopped publishing exact counts in September 2019: since September 10, 2019, the YouTube Data API, which every outside tool uses, returns subscriber counts above 1,000 \"rounded down to three significant figures\". A channel with 1,234,567 subscribers is reported as 1,230,000, here and on every other site. The exact figure is visible only to the channel owner in YouTube Studio.",
        "The public number therefore moves in steps, and the steps get bigger as a channel grows. YouTube Help gives the example that channels with 1,000 to 9,999 subscribers update every 10 new subscribers:",
      ],
      table: {
        head: ["Real subscribers", "What the API returns", "Gain needed before it moves"],
        rows: [
          ["2,341", "2,340", "Up to 10"],
          ["45,612", "45,600", "Up to 100"],
          ["1,234,567", "1,230,000", "Up to 10,000"],
        ],
      },
      after: [
        "Total views and video counts are not rounded, so they are the better numbers for spotting change on a large channel.",
      ],
    },
    {
      h: "How up to date is the subscriber count?",
      p: [
        "The subscriber count in the checker is a recent snapshot, not a live reading. Each channel's results are cached for up to 6 hours to stay inside YouTube's daily API quota, and YouTube itself updates public counts with some delay.",
        "YouTube also corrects counts after the fact. YouTube Help says \"Closed accounts and subscribers that are identified as spam won't count toward your total number of subscribers\", so a count can drop even when nobody unsubscribed. Our guide on <a href=\"../../blog/why-did-my-youtube-subscribers-go-down/\">why YouTube subscribers go down</a> covers the other causes.",
      ],
    },
    {
      h: "How do live subscriber counters work?",
      p: [
        "Live subscriber counters estimate. A live subscriber count site starts from the same rounded YouTube Data API figure this checker uses, because nobody outside YouTube can read the exact count of a channel they do not own.",
        "To make the number tick, most live counters take the channel's recent growth rate, spread it across the hours between real updates, and animate the digits. When YouTube's rounded number next changes, the estimate is corrected, sometimes with a visible jump.",
        "The animation can be fun to watch on a milestone day. Just do not quote the last few digits as fact. For comparing channels or tracking your own growth, a measured number taken at the same time each day tells you more than an estimated one taken every second. Our article on the <a href=\"../../blog/youtube-live-subscriber-count/\">YouTube live subscriber count</a> explains the estimates in more detail.",
      ],
    },
    {
      h: "How do you track subscriber growth over time?",
      p: ["The subscriber count checker shows where a channel stands today. To see how a channel changes, you need the same number recorded on a schedule."],
      list: [
        "<b>Your own channel:</b> sign in to the free <a href=\"../../app/\">dashboard</a> and add your channel. It is recorded daily and shows the change over 7 and 30 days, from the day you start tracking.",
        "<b>Other channels:</b> add them to your dashboard watchlist to see their daily movement in the same table.",
        "<b>By hand:</b> check the same channel weekly and note subscribers, total views and video count in a sheet. Use total views for big channels, since rounding hides small subscriber changes.",
      ],
      after: [
        "Subscribers alone can mislead. A channel can keep gaining subscribers while each new video reaches fewer of them. Pair the checker with the <a href=\"../youtube-engagement-rate-calculator/\">engagement rate calculator</a> and the <a href=\"../youtube-channel-quality-checker/\">channel quality checker</a>, or put two or three channels side by side with <a href=\"../youtube-channel-comparison/\">compare YouTube channels</a>. Our guide on <a href=\"../../blog/how-to-check-any-youtube-channel-stats/\">how to check any YouTube channel's stats</a> covers what the public data can and cannot show.",
      ],
    },
  ],
  faq: [
    ["Is this a live YouTube subscriber count?", "No. The checker shows the subscriber count YouTube publishes through its API, which is rounded down to three significant figures and can be a few hours old. Live counters start from the same rounded number and estimate the rest."],
    ["Why is the subscriber count different from what I see in YouTube Studio?", "YouTube Studio shows the owner the exact count. Everyone else, including this checker, sees the rounded public figure. A channel with 45,612 subscribers appears as 45,600."],
    ["Can I see the exact subscriber count of someone else's channel?", "No. YouTube has not published exact counts for channels with more than 1,000 subscribers since September 2019, so no outside tool can read them. Any site claiming an exact live figure for another channel is estimating."],
    ["Are total views and video counts rounded too?", "No. Total views and the number of public videos are exact in the API, which makes them more useful than subscribers for spotting small changes on a large channel."],
    ["Why did a channel's subscriber count go down?", "Usually because people unsubscribed, or because YouTube removed closed accounts and subscribers it identified as spam, which YouTube Help says do not count toward the total. On a large channel, rounding can also make a small loss look big: a channel that slips from 1,230,100 to 1,229,900 subscribers shows a drop from 1,230,000 to 1,220,000."],
    ["What happens if a channel hides its subscriber count?", "The checker shows <b>Hidden by channel</b> rather than guessing. Total views, video count and the averages from recent uploads still appear, but views per subscriber reads zero because there is nothing to divide by. See <a href=\"../../blog/how-to-hide-youtube-subscriber-count/\">how to hide your YouTube subscriber count</a> for the setting itself."],
    ["Can I see a channel's subscriber history?", "The checker shows the current figure only. To build a history, add the channel to the free <a href=\"../../app/\">dashboard</a>. It records the numbers daily from the day you add it and shows 7 and 30 day change."],
    ["How are average views calculated?", "Average views are the total views on the channel's 10 most recent public uploads divided by the number of those uploads. Shorts count if they are among the 10, so a channel that mixes Shorts and long videos can swing a lot."],
    ["Is the subscriber count checker free?", "Yes. No sign-up and no limit beyond a fair daily quota shared by all visitors, because every lookup uses YouTube's free API allowance."],
  ],
};
