// Long-form guide for /creator-tools/twitch-channel-comparison/. Merged into tools.js by build-tools.js.
// Matches COMPUTE["twitch-channel-comparison"] and compareTable() in public/shared.js and getChannel()/cleanLogin() in lib/twitch.js:
// 2 or 3 channels, at least 2 must load; leader in green on followers, live viewers (offline counts as 0), average VOD views and
// followers per year (no leader on ties, account age or status). 10 most recent videos. Server cache 30 minutes.
// followersPerYear = followers / account age in years; a missing follower total shows "n/a".
module.exports = {
  seoTitle: "Compare Twitch Channels: Free Side-by-Side Stats | Passive Array",
  seoDescription: "Compare two or three Twitch streamers side by side for free. See followers, live viewers, average VOD views, growth pace and account age in one table.",
  guideUpdated: "December 2026",
  guide: [
    {
      h: "What does the Compare Twitch Channels tool show?",
      p: ["Compare Twitch Channels is a free Passive Array tool, with no sign-up, that looks up two or three Twitch channels through Twitch's official Helix API and puts them side by side in one table of six rows:"],
      table: {
        head: ["Row", "What it is", "Leader marked?"],
        rows: [
          ["Followers", "Twitch's total follower count for the channel", "Yes"],
          ["Live viewers now", "Current viewers if the channel is streaming, otherwise \"offline\"", "Yes"],
          ["Average VOD views", "Average views on the channel's 10 most recent videos", "Yes"],
          ["Followers per year", "Followers / account age in years", "Yes"],
          ["Account age (years)", "Time since the Twitch account was created", "No"],
          ["Status", "Partner, Affiliate or regular", "No"],
        ],
      },
      after: [
        "The highest value on each marked row is shown in green. If two channels tie for the top, neither is marked. Account age and status are shown for context only, because an older account or Partner status does not make a channel better. Every number is what Twitch reports, or simple arithmetic on it; nothing is estimated.",
      ],
    },
    {
      h: "How do you compare two Twitch streamers?",
      p: ["To compare two Twitch streamers, type their usernames into the tool and press the button. No Twitch account is needed."],
      ordered: true,
      list: [
        "Type or paste the first two usernames. A twitch.tv link or an @handle works too; the tool keeps only the username.",
        "Add a third channel if you want one. The third box is optional.",
        "Press the button.",
        "Read across each row to see who leads, then read down each column to see the whole picture for one channel.",
      ],
      after: [
        "At least two channels must load for a comparison. If one name is misspelled or the channel does not exist, the others still show, with a note naming the one that did not load. Results are kept for up to 30 minutes, so the site stays within Twitch's rate limits; a channel that went live a few minutes ago can still show as offline.",
        "Compare channels that are close to each other. A new streamer next to one of the biggest names on Twitch loses on every row, which teaches you very little. Two or three channels of a similar size, in the same category, show where the real differences are: one may have more followers, while another keeps more viewers live or gets more views on its videos.",
      ],
    },
    {
      h: "Example: how followers per year changes the picture",
      p: ["Followers per year divides a channel's total followers by the age of its Twitch account, so a young channel can lead an older one on pace while trailing it on total:"],
      table: {
        head: ["Row", "Channel A", "Channel B"],
        rows: [
          ["Followers", "<b>150,000</b>", "60,000"],
          ["Account age (years)", "6.0", "1.5"],
          ["Followers per year", "25,000", "<b>40,000</b>"],
        ],
      },
      after: ["Channel A has two and a half times as many followers, but Channel B is gaining them faster. The pace counts from the day the account was created, not from the first stream, so an account that sat unused for years before streaming will look slower than it is."],
    },
    {
      h: "Which Twitch numbers matter most when comparing channels?",
      p: ["The Twitch number that matters most depends on why you are comparing. Use the row that answers your question:"],
      table: {
        head: ["You want to know...", "Look at", "Be careful of"],
        rows: [
          ["Who reaches the most people live", "Live viewers now", "It is one moment. Check at the times each channel usually streams"],
          ["Whose audience watches after the stream", "Average VOD views", "Channels that do not save broadcasts show zero"],
          ["Who is growing fastest", "Followers per year", "It uses account age, not streaming age"],
          ["Who has the biggest audience overall", "Followers", "Followers pile up over years and rarely drop"],
        ],
      },
      after: [
        "Live viewers are the hardest row to compare fairly. A channel that is offline shows \"offline\" and cannot lead the row, however big its streams usually are. For a fair read, run the comparison while all the channels are live, or run it on several days. Live counts can also move for reasons outside the channel: after Twitch CEO Dan Clancy announced steps against view bots at the end of July 2025, Notebookcheck reported sharp drops in the average viewers of several large channels.",
      ],
    },
    {
      h: "Who uses a Twitch channel comparison?",
      p: ["Streamers, brands and collaborators use a Twitch channel comparison for different reasons:"],
      list: [
        "<b>Streamers</b> compare themselves with channels their size in the same category, to see whether the gap is followers, live audience or VOD views.",
        "<b>Brands and agencies</b> shortlist creators for a campaign. Live viewers and VOD views say more about reach than followers do. The <a href=\"../../blog/how-to-vet-an-influencer-before-you-pay/\">checklist for vetting a creator</a> covers what to ask next.",
        "<b>Teams and collaborators</b> check whether a raid, co-stream or event partner reaches a similar audience.",
      ],
      after: [
        "A channel with many more followers than its rivals but far fewer live viewers and VOD views deserves a closer look. The gap can mean an audience that has drifted away, or followers that were not real. See <a href=\"../../blog/how-to-spot-fake-followers/\">how to spot fake followers</a>.",
      ],
    },
    {
      h: "What can't the Twitch channel comparison show?",
      p: ["Compare Twitch Channels shows only what Twitch's public API returns, so several numbers that decide a channel's value are missing:"],
      list: [
        "<b>Subscribers, Bits and earnings.</b> Twitch keeps them private, so no outside tool can compare them.",
        "<b>Viewer history.</b> Twitch's API gives current viewers only. The tool does not store past streams, so there is no average or peak viewer count.",
        "<b>Chat activity and watch time.</b> These are not in the public data at all.",
        "<b>Like-for-like videos.</b> The last 10 videos can be past broadcasts, highlights or uploads, so one channel's average may cover full streams and another's short clips. Past broadcasts exist only if the streamer saves them, and Twitch deletes them after a limited period.",
        "<b>A missing follower total.</b> If Twitch does not return a follower count for a channel, the followers and followers per year rows show \"n/a\" for it.",
      ],
      after: [
        "For one channel in more detail, including its list of recent videos, use the <a href=\"../twitch-follower-count-checker/\">Twitch follower count checker</a>. To see how a channel's followers change day by day, use the <a href=\"../twitch-follower-tracker/\">Twitch follower tracker</a>. If the creators also post on YouTube, compare that side with <a href=\"../youtube-channel-comparison/\">compare YouTube channels</a>.",
      ],
    },
  ],
  faq: [
    ["How many Twitch channels can I compare at once?", "Compare Twitch Channels takes two or three channels at once. At least two must load for the table to appear."],
    ["Why does a Twitch channel show as offline?", "A Twitch channel shows as offline when it is not streaming at the moment of the check. Results are kept for up to 30 minutes, so a channel that went live in the last few minutes can still show offline."],
    ["What does the green highlight mean?", "The green highlight marks the highest value on that row. Account age and status are never marked, and when two channels tie for the top, neither is marked."],
    ["Can I compare Twitch subscriber counts?", "No. Paid subscriber numbers are private to each streamer. Compare Twitch Channels compares followers, which Twitch does make public."],
    ["What is followers per year on Twitch?", "Followers per year is a channel's total followers divided by its account age in years. It lets a two-year-old channel and a ten-year-old channel be compared on pace rather than total. It counts from account creation, not the first stream."],
    ["Why is one channel's average VOD views zero?", "A Twitch channel shows zero average VOD views when it has no saved videos. Some streamers turn off saving past broadcasts, and Twitch deletes past broadcasts after a limited period. Zero VOD views does not mean nobody watches live."],
    ["Where does the data come from?", "The data comes from Twitch's official Helix API. Nothing is estimated: every number is what Twitch reports, or simple arithmetic on top of it, as shown above."],
  ],
};
