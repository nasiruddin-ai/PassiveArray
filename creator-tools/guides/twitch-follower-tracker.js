// Guide and FAQ for /creator-tools/twitch-follower-tracker/. Merged into tools.js by build-tools.js.
// Facts checked against lib/growth.js (helix channels/followers total; snapshotTwitch runs in /api/watch-cron, 05:45 UTC)
// and lib/history.js (kept 400 days; changeOver needs a stored point within 2 days of the target date).
module.exports = {
  seoTitle: "Twitch Follower Tracker: Free Daily Follower History | Passive Array",
  seoDescription: "Track any Twitch streamer's followers day by day. Free follower chart, gains per day, 7, 30 and 90-day change and a CSV download. No sign-up.",
  guideUpdated: "December 2026",
  guide: [
    {
      h: "What does the Twitch follower tracker show?",
      p: ["The Passive Array Twitch follower tracker shows a streamer's exact follower total and a day-by-day follower history, with 7, 30 and 90-day change:"],
      list: [
        "<b>The current follower total</b>, read live from the official Twitch Helix API.",
        "<b>A follower chart</b> with one point per day, and <b>followers gained per day</b> as bars.",
        "<b>7, 30 and 90-day change</b>, each labelled with the date it is measured from.",
        "<b>A daily table</b> and a <b>CSV download</b> of every stored point.",
      ],
    },
    {
      h: "How is the Twitch follower history built?",
      p: [
        "The Twitch follower history is built by reading each tracked streamer's follower total from the Twitch Helix API once a day and storing it for 400 days. Twitch shows a follower total but no public history. The first time a streamer is looked up on Passive Array, the channel joins a daily tracking list; the daily read runs at about 05:45 UTC, and a lookup also records that day's point if it is missing.",
        "History starts on that first day. Nothing earlier is backfilled or estimated. Twitch's API returns exact follower totals, while YouTube's API rounds subscriber counts to three significant figures, so every change on a Twitch chart is real, down to a single follower.",
        "Each 7, 30 or 90-day change compares the latest point with the stored point closest to that many days earlier. The change appears only once a stored point exists within 2 days of that date, so a newly tracked channel shows the 7-day change after about a week and the 90-day change after about three months.",
      ],
    },
    {
      h: "How do you read the Twitch follower chart?",
      p: [
        "Read the Twitch follower chart for bursts and for the trend between them. Follower growth on Twitch tends to come in bursts: a raid, a big collaboration, a clip that spreads or a first stream in a new category. Daily bars make those days easy to spot, and the 30 and 90-day figures show whether a channel is growing between bursts.",
        "A drop is possible too. Followers can unfollow at any time, and the total can also fall when follower accounts are closed. For a one-off snapshot without history, use the <a href=\"../twitch-follower-count-checker/\">Twitch follower count checker</a>; to put two streamers side by side, use the <a href=\"../twitch-channel-comparison/\">Twitch channel comparison</a>.",
      ],
    },
  ],
  faq: [
    ["Can I see follower history from before I tracked a streamer?", "No. The Twitch follower history starts on the day Passive Array first recorded the channel. No public source publishes earlier daily follower totals, so Passive Array does not invent them."],
    ["How often is the Twitch follower tracker updated?", "The Twitch follower tracker updates once a day, at about 05:45 UTC. Looking a channel up also records that day's point if it is not stored yet."],
    ["Are the Twitch follower counts exact?", "Yes. The Twitch API returns the exact follower total, so daily changes are exact as well."],
    ["Does the tracker show viewer or subscriber history?", "No. The tracker records followers only: Twitch keeps paid subscriber counts private and viewer counts only exist while a stream is live."],
  ],
};
