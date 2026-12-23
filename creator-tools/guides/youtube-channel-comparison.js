// Guide and FAQ for /creator-tools/youtube-channel-comparison/. Merged into tools.js by build-tools.js.
// Rows, formulas and the leader rule match COMPUTE["youtube-channel-comparison"] and compareTable() in public/shared.js,
// summarizeRecent() in lib/youtube.js (averages from the last 10 uploads, uploads per month from their dates) and
// youtubeCompareWithGrowth() in lib/growth.js (30-day rows from daily records, nearest point within 2 days).
// Higher value leads on every row, ties get no leader, channel age is never marked.
module.exports = {
  seoTitle: "Compare YouTube Channels Side by Side: Free Tool | Passive Array",
  seoDescription: "Compare two or three YouTube channels side by side: subscribers, average views, views per subscriber, engagement, upload pace, 30-day growth. Free, no sign-up.",
  guideUpdated: "December 2026",
  guide: [
    {
      h: "What does the Compare YouTube Channels tool show?",
      p: ["The Passive Array Compare YouTube Channels tool is a free, no sign-up tool that puts two or three YouTube channels in one table, with a column for each channel and 12 rows. The channel counts and the recent figures come from the official YouTube Data API, and the recent figures use each channel's last 10 public uploads. The three 30-day rows come from Passive Array's daily records of each channel's public counts:"],
      table: {
        head: ["Row", "How it is worked out"],
        rows: [
          ["Subscribers", "The public subscriber count, which the YouTube Data API rounds down to three significant figures"],
          ["Total views", "Lifetime views across the whole channel"],
          ["Videos", "Public videos on the channel"],
          ["Average views (last 10)", "Total views on the last 10 uploads / 10"],
          ["Views per subscriber", "Average views on the last 10 uploads / subscribers, as a percentage"],
          ["Engagement by views", "(Average likes + average comments) / average views, on the last 10 uploads"],
          ["Average comments", "Comments per upload, on the last 10 uploads"],
          ["Uploads per month", "Measured from the dates of the last 10 uploads"],
          ["Channel age (years)", "Time since the channel was created"],
          ["Subscribers gained, 30 days", "Today's subscriber count minus the recorded count from about 30 days ago"],
          ["Subscriber growth, 30 days", "Subscribers gained / the subscriber count 30 days ago, as a percentage"],
          ["Views gained, 30 days", "Today's total views minus the recorded total from about 30 days ago"],
        ],
      },
      after: ["The highest value on each row is shown in green. If two channels tie for the top, no leader is marked. Channel age is never marked, because older is not better or worse on its own."],
    },
    {
      h: "How do you compare two YouTube channels?",
      ordered: true,
      list: [
        "Paste a link, @handle or channel name into <b>Channel A</b> and <b>Channel B</b>. A plain name uses the top YouTube search match, so a link or @handle is safer.",
        "Add a third channel in <b>Channel C</b> if you want one. It is optional.",
        "Press <b>Compare</b>. No login is needed.",
        "Read the green cells, then read the rows that matter for your goal. The section on which numbers matter most explains which ones those are.",
      ],
      after: [
        "If one channel cannot be found, the table still loads as long as two did, and a note names the one that failed. Use <b>Copy link to this result</b> to share the exact comparison with a colleague or client.",
        "On every row the higher number gets the green mark, including <b>Videos</b>. A channel with 2,000 uploads beats one with 200 on that row, but that says nothing about which is the better channel. Treat green as \"highest\", not as \"best\".",
      ],
    },
    {
      h: "How does the comparison measure 30-day growth?",
      p: [
        "The Compare YouTube Channels tool measures 30-day growth from Passive Array's own daily records of each channel's public subscriber and view counts, not from an estimate. Comparing a channel adds it to the daily tracking list (while the list has room), and the three 30-day rows fill in once about a month of daily points exists. Until then the cells read <b>tracking</b>, and a note under the table says since when each channel has been recorded.",
        "The tool compares today's counts with the stored point closest to 30 days ago, and that point must be no more than 2 days off. Nothing is backfilled or modelled, so a channel nobody has looked up before starts with no history. A channel that is already tracked, for example through the <a href=\"../youtube-channel-growth-tracker/\">YouTube channel growth tracker</a>, shows its 30-day change on the first comparison.",
        "Subscriber counts from the YouTube Data API are rounded down to three significant figures, so a big channel's subscriber gain moves in steps: a channel at 1.23 million can only show gains in steps of 10,000. Views gained, 30 days uses exact view totals and is the steadier growth row for large channels.",
      ],
    },
    {
      h: "Which numbers matter most when you compare YouTube channels?",
      p: ["Views per subscriber, average views and engagement by views matter most in almost every YouTube channel comparison, and subscribers tell you least, because a subscriber who stopped watching two years ago still counts. Which row to read first depends on why you are comparing:"],
      table: {
        head: ["You are", "Look at first", "Why"],
        rows: [
          ["A brand choosing a creator", "Average views, views per subscriber, engagement by views", "You pay for the people who watch the next video, not for the subscriber count"],
          ["A creator benchmarking a rival", "Views per subscriber, uploads per month, engagement by views, 30-day growth", "These are the parts you control, and they show how the other channel earns its reach"],
          ["Checking for a bought audience", "Views per subscriber and engagement together", "A big count with both figures low is the usual warning sign"],
          ["Sizing up a niche", "Average views and uploads per month across three peers", "Shows what a normal channel in that space gets and how often it posts"],
        ],
      },
      after: [
        "Views per subscriber is the single most useful row. Our article on <a href=\"../../blog/views-per-subscriber/\">views per subscriber</a> explains what a healthy figure looks like and why it falls as a channel grows. For engagement, see the <a href=\"../../blog/youtube-engagement-rate-benchmarks/\">YouTube engagement rate benchmarks</a>. For a full method to study a rival channel, see our <a href=\"../../blog/youtube-competitor-analysis/\">YouTube competitor analysis</a> guide.",
      ],
    },
    {
      h: "Is the YouTube channel with more subscribers the better sponsorship buy?",
      p: ["The YouTube channel with more subscribers is often not the better sponsorship buy, because brands pay for the views a video gets. Take two channels in the same niche. These numbers are made up to show how to read the table:"],
      table: {
        head: ["Row", "Channel A", "Channel B"],
        rows: [
          ["Subscribers", "800K", "120K"],
          ["Average views (last 10)", "40K", "30K"],
          ["Views per subscriber", "5.0%", "25.0%"],
          ["Engagement by views", "1.5%", "4.0%"],
          ["Uploads per month", "1.2", "4.3"],
        ],
      },
      after: [
        "Channel A wins on subscribers and on average views. Channel B wins on everything else. For a brand, Channel A delivers about a third more views per video, but only 1 in 20 of its subscribers watches a new upload, and its viewers react less. Channel B's audience turns up, comments, and gets a new video roughly every week.",
        "At $20 to $50 per 1,000 views, the <a href=\"../youtube-sponsorship-price-calculator/\">YouTube sponsorship price calculator</a> would price a 60-second integration at $800 to $2,000 on Channel A and $600 to $1,500 on Channel B. Neither channel crosses its engagement thresholds (above 4% or below 1.5%), so neither price is adjusted. If Channel A quotes far more than that because of its subscriber count, the comparison table gives you a reason to negotiate.",
      ],
    },
    {
      h: "What can a side-by-side YouTube channel comparison not see?",
      p: ["A side-by-side YouTube channel comparison uses only public data, so these things are missing or can mislead:"],
      list: [
        "<b>Watch time, retention and audience country</b> are private to the channel owner. Ask the creator for screenshots from YouTube Studio before a deal. Our guide on <a href=\"../../blog/how-to-vet-an-influencer-before-you-pay/\">vetting an influencer before you pay</a> lists what to ask for.",
        "<b>Only the last 10 uploads count.</b> One viral video in that window can lift average views, views per subscriber and engagement. Open the channel and check for an outlier.",
        "<b>Shorts and long videos are mixed.</b> The last 10 uploads include Shorts and long videos alike. A channel posting mostly Shorts will show a higher upload pace and different view numbers than a long-form channel, so compare like with like.",
        "<b>Hidden subscriber counts</b> leave nothing to divide by, so views per subscriber reads zero for that channel, and its 30-day subscriber rows show no real change.",
        "<b>Rounded subscriber counts.</b> The YouTube Data API rounds subscriber counts down to three significant figures, so views per subscriber and subscriber growth are approximate for large channels.",
        "<b>Data is cached for up to 6 hours</b>, so a video uploaded this morning may not be in the window yet.",
      ],
      after: [
        "For a single score instead of a table, use the <a href=\"../youtube-channel-quality-checker/\">channel quality checker</a>. To follow a comparison over weeks rather than once, add the channels to the free <a href=\"../../app/\">dashboard</a>: it keeps a watchlist, records each channel daily, and has a one-click \"You vs\" comparison against your own channel.",
      ],
    },
  ],
  faq: [
    ["How do I compare two YouTube channels for free?", "Paste both channels into the boxes above and press Compare. You get subscribers, total views, videos, average views, views per subscriber, engagement, average comments, uploads per month, channel age and 30-day growth side by side. No sign-up is needed."],
    ["Can I compare more than two channels?", "Yes, up to three at once. Channel C is optional. To compare a bigger set, run several comparisons or add the channels to the watchlist in the <a href=\"../../app/\">dashboard</a>."],
    ["What does the green highlight mean?", "The green highlight marks the highest value on that row. Ties get no highlight, and channel age is never highlighted. Higher is not always better: more videos, for example, just means a longer back catalogue."],
    ["What is views per subscriber?", "Views per subscriber is the average views on the last 10 uploads divided by the subscriber count, as a percentage. It shows how much of an audience still watches new videos. Read more in <a href=\"../../blog/views-per-subscriber/\">views per subscriber</a>."],
    ["How is engagement calculated in the comparison?", "Engagement by views is average likes plus average comments, divided by average views, on each channel's 10 most recent public uploads. It is the same figure the <a href=\"../youtube-engagement-rate-calculator/\">engagement rate calculator</a> shows as engagement by views."],
    ["Why does the 30-day growth row say \"tracking\"?", "The 30-day rows come from Passive Array's daily records, and a channel's change appears only once about a month of daily points exists. Comparing a channel starts tracking it. Nothing is estimated in the meantime."],
    ["Does the comparison include YouTube Shorts?", "Yes. The averages use each channel's last 10 public uploads, Shorts and long videos alike. Compare Shorts-first channels with other Shorts-first channels."],
    ["Can I compare my channel with a competitor?", "Yes. Put your own channel in Channel A and up to two competitors next to it. If you want to repeat that comparison over time, the dashboard's \"You vs\" view does it in one click."],
    ["Why are some numbers rounded?", "The YouTube Data API returns subscriber counts rounded down to three significant figures, so a channel with 1,234,567 subscribers shows as 1.23 million. Views, likes and comments on videos are exact."],
    ["Is the YouTube channel comparison tool free?", "Yes. No sign-up and no limit beyond a fair daily quota shared by all visitors."],
  ],
};
