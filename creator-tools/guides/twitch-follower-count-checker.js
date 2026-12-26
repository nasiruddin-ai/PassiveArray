// Long-form guide for /creator-tools/twitch-follower-count-checker/. Merged into tools.js by build-tools.js.
// Matches COMPUTE["twitch-follower-count-checker"] in public/shared.js and getChannel() in lib/twitch.js:
// Helix users + channels/followers (total) + streams + videos (first 10, sort time, all types) + channels.
// Followers per year = followers / account age in years (minimum 0.1). Server cache 30 minutes.
module.exports = {
  seoTitle: "Twitch Follower Count Checker: Free, Live Data | Passive Array",
  seoDescription: "Check any Twitch streamer's follower count for free, no sign-up. See live status, current viewers, average VOD views and account age from the official API.",
  guideUpdated: "December 2026",
  guide: [
    {
      h: "What does the Twitch follower count checker show?",
      p: ["The Passive Array Twitch follower count checker shows any streamer's follower total, live status, current viewers, average VOD views and account age, from Twitch's official Helix API. Type a Twitch username or paste a twitch.tv link, and you get:"],
      list: [
        "<b>Followers</b>: the channel's total follower count, as Twitch reports it.",
        "<b>Live now</b>: whether the channel is streaming, and if so, the current viewer count and the category.",
        "<b>Last category</b>: the game or category set on the channel.",
        "<b>Average VOD views</b>: the average views on the channel's 10 most recent videos.",
        "<b>Followers per year</b>: followers divided by the account's age in years.",
        "<b>Account created</b>: the date the Twitch account was made, and its age in years.",
        "<b>Status</b>: Partner, Affiliate, or Regular.",
      ],
      after: ["Below that is a table of the recent videos with their publish dates and views, each linking to the video on Twitch."],
    },
    {
      h: "How do you check someone's Twitch follower count?",
      p: ["To check someone's Twitch follower count, paste their username or twitch.tv link into the checker; no Twitch account is needed:"],
      ordered: true,
      list: [
        "Copy the streamer's username, or their full twitch.tv link. An @ at the start is fine.",
        "Paste it into the box above and press the button. You do not need a Twitch account.",
        "Read the follower count at the top, then the rows underneath for live status and recent video views.",
      ],
      after: [
        "Results are kept for up to 30 minutes so the site stays within Twitch's rate limits. Because of the 30-minute cache, a channel that has just gone live, or just gained a burst of followers, may take a little while to show it.",
      ],
    },
    {
      h: "What does each Twitch number tell you?",
      p: ["Each Twitch number answers a different question: followers show total size, live viewers show this moment, and average VOD views show what people watch after a stream:"],
      table: {
        head: ["Number", "How it is worked out", "What it is good for"],
        rows: [
          ["Followers", "Twitch's own follower total", "Overall size of the audience that has opted in"],
          ["Live viewers", "Current viewer count, only while live", "A snapshot of this stream right now"],
          ["Average VOD views", "Total views on the last 10 videos / number of videos", "How much people watch after the stream ends"],
          ["Followers per year", "Followers / account age in years", "Growth pace, so old and new accounts compare fairly"],
          ["Status", "Twitch's broadcaster type", "Whether the channel is a Partner or Affiliate"],
        ],
      },
      after: [
        "Followers per year uses the account's age, not how long the person has been streaming. An account made years before its first stream will show a slower pace than the channel really grew at.",
      ],
    },
    {
      h: "Why is Twitch follower count not the whole story?",
      p: [
        "Twitch follower count is not the whole story because followers add up over a channel's whole life and rarely fall much, so a big number can hide a channel whose viewers have moved on. For a brand or a fellow streamer, these matter more:",
      ],
      list: [
        "<b>Live viewers.</b> Live viewers are what sponsors and raids actually reach. But one check only shows one moment. Look at several streams before you judge.",
        "<b>Average VOD views.</b> Average VOD views show whether people come back to the content after the stream. The figure covers whatever the last 10 videos are, which can be past broadcasts, highlights or uploads.",
        "<b>Recent activity.</b> Check the dates in the recent video table. A large follower count with no videos for months says the channel has gone quiet.",
      ],
      after: [
        "A channel with many followers but very low live viewers and VOD views is worth a closer look. That pattern can mean an older audience that has drifted away, or followers that were bought. The Passive Array guide on <a href=\"../../blog/how-to-spot-fake-followers/\">spotting fake followers</a> and the Passive Array <a href=\"../../blog/how-to-vet-an-influencer-before-you-pay/\">checklist for vetting a creator</a> cover what else to check.",
      ],
    },
    {
      h: "What can the Twitch follower checker not see?",
      p: ["The Twitch follower checker cannot see subscriber counts, earnings or past viewer numbers, because Twitch's public API does not share them. The checker uses only what the API does share, so keep these limits in mind:"],
      list: [
        "<b>Subscriber counts, bits and earnings</b> are private to the streamer. No outside tool can see them.",
        "<b>Past viewer numbers</b> are not kept. Live viewers appear only while the channel is streaming at the moment you check.",
        "<b>Channels with no saved videos</b> show an average of zero. Some streamers turn off saved broadcasts, and Twitch only keeps past broadcasts for a limited time, so a zero does not always mean nobody watches.",
        "<b>The follower count may say \"Not available\"</b> if Twitch does not return it for that channel at that moment. Try again later.",
      ],
      after: [
        "To put two or three streamers side by side, use <a href=\"../twitch-channel-comparison/\">compare Twitch channels</a>. If the creator also posts on YouTube, check that side with the <a href=\"../youtube-subscriber-count-checker/\">YouTube subscriber count checker</a>.",
      ],
    },
  ],
  faq: [
    ["Where does the follower count come from?", "The follower count comes from Twitch's official Helix API, the same data Twitch shares with approved apps. Results are kept for up to 30 minutes, so very recent changes can take a little while to appear."],
    ["Can I see a streamer's subscriber count?", "No. Twitch keeps paid subscriber numbers private, so no outside tool can show them. The Passive Array checker shows followers, which is a different, free action."],
    ["Can I see how many viewers a streamer usually gets?", "You can see a streamer's usual viewers only partly. The checker shows live viewers if the channel is streaming when you check, plus average views on recent videos. The checker does not keep a history of past streams."],
    ["What does Partner or Affiliate mean?", "Partner and Affiliate are Twitch's two monetization levels. Affiliate is the first step and Partner the higher one. The checker shows whichever Twitch reports for the channel, or Regular if neither. Twitch has changed the Affiliate requirements more than once, so check the Twitch Help Center for the current thresholds (as of December 2026)."],
    ["Why are the average VOD views zero?", "Average VOD views are zero when the channel has no saved videos. Some streamers turn off saved broadcasts, and Twitch removes past broadcasts after a while. A zero does not always mean nobody watches the live streams."],
    ["How is followers per year worked out?", "Followers per year is total followers divided by the account's age in years, a rough growth pace. The figure uses the account's creation date, not the date of the first stream."],
    ["Can I track a Twitch channel's follower growth over time?", "Not with this page: each check is a snapshot. The Passive Array <a href=\"../twitch-follower-tracker/\">Twitch follower tracker</a> is the page for growth over time. Note the count each week, or compare a few channels at once with the Twitch channel comparison tool."],
  ],
};
