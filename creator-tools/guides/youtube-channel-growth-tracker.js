// Guide and FAQ for /creator-tools/youtube-channel-growth-tracker/. Merged into tools.js by build-tools.js.
// Facts checked against lib/history.js (daily points kept 400 days, tracking cap MAX_TRACKED, changeOver = closest
// stored point within 2 days of 7/30 days earlier), lib/growth.js (lookup records today's point), lib/watch.js
// snapshotIds/snapshotAllWatched (channels.list statistics; snap: keys kept 45 days, also written by lib/outliers.js),
// vercel.json cron /api/watch-cron "45 5 * * *" (05:45 UTC), lib/pro.js (FREE_WATCH 3, PRO_WATCH 100) and
// COMPUTE["youtube-channel-growth-tracker"] in public/shared.js (3 charts, last 30 points in the table, CSV columns).
// Rounding: YouTube Data API channels resource, statistics.subscriberCount "rounded down to three significant figures".
// View counting: YouTube Help 2991785 (counted when a video starts to play; TV co-views from November 2026; counts can be
// slowed, frozen or changed and low-quality playbacks discarded).
module.exports = {
  seoTitle: "YouTube Channel Growth Tracker: Free Subscriber & View History | Passive Array",
  seoDescription: "Track any YouTube channel's subscribers and views day by day. Free growth charts, 7 and 30-day change and a CSV of the history. No sign-up.",
  guideUpdated: "December 2026",
  guide: [
    {
      h: "What does the YouTube Channel Growth Tracker show?",
      p: ["The YouTube Channel Growth Tracker is a free Passive Array tool, with no sign-up, that shows any public channel's live numbers plus every daily point Passive Array has stored for it:"],
      list: [
        "<b>A subscriber chart</b> and <b>a total views chart</b>, one point per day.",
        "<b>Views gained per day</b>, the difference between recorded days, as bars.",
        "<b>7 and 30-day change</b> in subscribers and views, and new uploads in the last 30 days, each labelled with the date it is measured from.",
        "<b>Average views gained per day</b> across all tracked days.",
        "<b>A daily table</b> of the last 30 points and a <b>CSV download</b> of the full history (date, subscribers, total views, videos) for your own spreadsheet.",
      ],
      after: ["Enter a channel link, an @handle or a channel name. The tracker reads the numbers from the official YouTube Data API, the same public figures every outside tool sees."],
    },
    {
      h: "How does the YouTube Channel Growth Tracker build a channel's history?",
      p: [
        "The YouTube Channel Growth Tracker builds a channel's history by recording its public numbers once a day, starting the first time anyone looks the channel up on Passive Array. YouTube does not publish a history of any channel's subscribers or views, so the only way to see growth over time is to record the numbers every day.",
        "The first lookup adds the channel to a daily tracking list. Every day at about 05:45 UTC the public subscriber count, total views and video count are read from the YouTube Data API and saved. Each lookup also records that day's point if none is stored yet. Points are kept for 400 days.",
        "The chart starts on the day the channel was first tracked. Nothing before that is backfilled, estimated or modelled. If the channel was already on someone's watchlist or in the channel index behind Passive Array's <a href=\"../../research/\">YouTube keyword research</a>, you may see up to 45 days of earlier points on your very first lookup.",
      ],
    },
    {
      h: "How are the 7 and 30-day changes worked out?",
      p: [
        "The 7 and 30-day changes compare the latest stored point with the stored point closest to 7 or 30 days earlier, as long as that point is no more than 2 days off. Each change shows the date it starts from and how many days it covers, so a gap in the record is visible instead of hidden.",
        "Until enough days are recorded, the change rows say \"Not enough days yet\". A channel tracked for 10 days has a 7-day change but no 30-day change.",
        "Average views gained per day is the difference between the first and the latest total views, divided by the days between them. For example, a channel that goes from 1,000,000 total views to 1,090,000 over 30 tracked days averages 3,000 views gained per day.",
      ],
    },
    {
      h: "Why are views gained per day a better growth signal than subscribers?",
      p: [
        "Views gained per day are a better growth signal than subscribers because YouTube rounds public subscriber counts and does not round total views. The YouTube Data API documentation says a channel's subscriber count is \"rounded down to three significant figures\", and YouTube's own pages show the same three figures. A channel with 1,234,567 subscribers is shown as 1,230,000 everywhere, and the number does not move until the channel reaches 1,240,000. On a big channel the subscriber line therefore moves in steps of thousands, and a flat day does not mean no one subscribed.",
        "Total views come back as an exact count. A steady or rising views-per-day bar means older videos keep getting found; a sudden spike usually means one upload took off. Our <a href=\"../../blog/how-to-check-any-youtube-channel-stats/\">guide to checking any channel's stats</a> explains the other public numbers.",
        "Views have limits too. As of December 2026, YouTube Help says views are counted the moment a video starts to play, public view counts include estimated TV co-viewers from November 2026, and YouTube may slow down, freeze or change a count and discard low-quality playbacks. A day when YouTube removes views, or a channel deletes videos, can show as a smaller or negative bar.",
      ],
    },
    {
      h: "How can you use a YouTube channel growth tracker?",
      p: ["Use the YouTube Channel Growth Tracker to measure your own channel, follow competitors and check creators before a deal:"],
      list: [
        "<b>Track your own channel</b> and see whether a change in upload schedule or format shows up in daily views.",
        "<b>Follow competitors</b> in your niche and spot when one of them starts growing faster.",
        "<b>Check a creator before a sponsorship</b>: a smooth line is a good sign, while a single overnight jump in subscribers deserves a closer look.",
        "<b>Save the CSV</b> each month to keep a record longer than the 400 days Passive Array stores.",
      ],
      after: ["Signed-in members can also keep a <a href=\"../../account/\">watchlist</a> with 7 and 30-day change for several channels on one page: 3 channels on a free account, and up to 100 with weekly email alerts on Pro."],
    },
    {
      h: "What can the YouTube Channel Growth Tracker not show?",
      list: [
        "<b>History before tracking.</b> No public source publishes past daily numbers, so the tracker does not estimate them.",
        "<b>Exact subscriber gains on large channels.</b> The rounding described above hides changes smaller than the rounding step.",
        "<b>Hidden subscriber counts.</b> If a channel hides its subscriber count, the subscriber chart stays empty; views and uploads still work.",
        "<b>Private metrics.</b> Watch time, revenue, impressions and traffic sources are only in the channel owner's YouTube Studio, not in public data.",
        "<b>Every channel every day.</b> The daily tracking list has a cap to stay within YouTube's free API quota. When it is full, a channel still gets a point each time someone looks it up, and the result says so.",
      ],
    },
  ],
  faq: [
    ["Can I see a channel's subscriber history from before I tracked it?", "Only if Passive Array already recorded it, for example because someone else looked the channel up or it was on a watchlist. The YouTube Channel Growth Tracker does not backfill or estimate past numbers, because no public source publishes them."],
    ["How often is the data updated?", "Once a day, at about 05:45 UTC. Looking a channel up also records that day's point if it is not stored yet."],
    ["Why does the subscriber count not change every day?", "YouTube rounds public subscriber counts down to three significant figures, so the number only moves when a channel crosses the next rounding step. Total views are exact, so use views gained per day for day-to-day growth."],
    ["Does the tracker work for channels with hidden subscribers?", "Yes for views and uploads. The subscriber chart stays empty because the channel hides that number from everyone, including the YouTube Data API."],
    ["How long is the history kept?", "Passive Array keeps each daily point for 400 days. Download the CSV regularly if you want a longer record."],
    ["Is there a limit to how many channels are tracked?", "The daily list has a cap to stay within YouTube's free API quota. If it is full, a channel still gets a point each time someone looks it up, and the page tells you so."],
  ],
};
