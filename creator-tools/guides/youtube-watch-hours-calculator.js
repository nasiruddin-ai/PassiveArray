// Long-form guide for /creator-tools/youtube-watch-hours-calculator/. Matches COMPUTE["youtube-watch-hours-calculator"]:
// watchEstimate() in lib/youtube.js (action "watchhours"), the same estimate as the monetization checker.
module.exports = {
  seoTitle: "YouTube Watch Hours Calculator: Estimate 4,000 Hours | Passive Array",
  seoDescription: "Free YouTube watch hours calculator. Estimate any channel's public watch hours a year from its views and video lengths, and see how close it is to 4,000.",
  guideUpdated: "December 2026",
  guide: [
    {
      h: "What does the YouTube watch hours calculator show?",
      p: ["The Passive Array YouTube Watch Hours Calculator is a free tool, with no sign-up, that estimates how many public watch hours a YouTube channel earns in a year and how close that is to the YouTube Partner Program thresholds. It works on any public channel, not only your own. The result shows:"],
      table: {
        head: ["Result", "What it means"],
        rows: [
          ["Estimated public watch hours a year", "A low-to-high range, or \"Well over 40,000\" for big channels"],
          ["Status", "\"Above 4,000\" when even the low end clears 4,000, \"Below 3,000\" when even the high end is under 3,000, otherwise \"Near the line\""],
          ["Toward 4,000 hours", "The midpoint of the range as a share of 4,000 (ads and the full Partner Program)"],
          ["Toward 3,000 hours", "The midpoint as a share of 3,000 (the fan funding and Shopping tier)"],
          ["Subscribers", "1,000 are needed with the 4,000 hours, 500 for the lower tier"],
          ["Typical long video", "The median length of the channel's recent long videos"],
          ["Shorts route", "Whether 10 million public Shorts views in 90 days looks possible instead"],
          ["Estimate based on", "Measured daily views, or recent uploads"],
        ],
      },
    },
    {
      h: "How do you estimate a channel's watch hours?",
      ordered: true,
      list: [
        "Paste the channel's link or @handle.",
        "Read the estimated range of public watch hours a year, and how close it is to the 4,000-hour and 3,000-hour thresholds.",
        "For your own channel, check the real number in YouTube Studio as well: this is an estimate from public data.",
      ],
    },
    {
      h: "How does the calculator turn views into watch hours?",
      p: [
        "The calculator multiplies the channel's long-form views a year by the minutes a viewer is assumed to watch, which is 30 to 50 percent of the channel's typical long video:",
        "<b>Watch hours a year = long-form views a year x minutes watched per view / 60</b>",
      ],
      list: [
        "<b>Long videos:</b> the calculator reads the channel's 10 most recent uploads and treats videos over 60 seconds as long-form. The typical length is the median of those long videos.",
        "<b>Minutes watched per view:</b> 30 percent of the typical length for the low end, 50 percent for the high end, capped at 8 and 15 minutes so a 2-hour stream does not count as 1 hour per view.",
        "<b>Views a year:</b> taken from one of two bases, below.",
      ],
      table: {
        head: ["Basis", "When it is used", "How yearly views are worked out"],
        rows: [
          ["Measured", "Passive Array has recorded the channel's total views every day for at least 14 days", "Measured views per day, times the share of recent views that go to long videos, times 365, from 15 percent under to 15 percent over"],
          ["Estimated", "Fewer than 14 days of measured views", "Views on the recent long uploads divided by the days since the oldest of them was posted (14 at least), times 365, then 1.5 to 3 times that as an allowance for older videos that keep getting watched"],
        ],
      },
      after: ["The 30 to 50 percent watch share is the calculator's assumption, not a YouTube figure. A channel's own average view duration in YouTube Studio is the real number."],
    },
    {
      h: "Worked example: 10-minute videos with 6,000 views in 120 days",
      p: ["Take a channel whose recent long uploads are about 10 minutes long and have 6,000 views between them, the oldest posted 120 days ago. Passive Array has not measured its daily views yet, so the calculator uses the estimated basis."],
      table: {
        head: ["Step", "Low end", "High end"],
        rows: [
          ["Views per day on new uploads", "6,000 / 120 = 50", "50"],
          ["Views a year, with the allowance for older videos", "50 x 365 x 1.5 = 27,375", "50 x 365 x 3 = 54,750"],
          ["Minutes watched per view (30% and 50% of 10 minutes)", "3", "5"],
          ["Public watch hours a year", "27,375 x 3 / 60 = 1,369", "54,750 x 5 / 60 = 4,563"],
        ],
      },
      after: ["The result is 1,369 to 4,563 watch hours a year, marked \"Near the line\". The midpoint, about 2,966 hours, is 74% of the way to 4,000 and 99% of the way to 3,000. The channel owner should check the exact figure in YouTube Studio before applying."],
    },
    {
      h: "How many views make 4,000 watch hours?",
      p: ["The views a YouTube channel needs for 4,000 public watch hours depend on video length: at the calculator's 30 to 50 percent watch share, 10-minute videos need about 48,000 to 80,000 long-form views in 12 months."],
      table: {
        head: ["Typical video length", "Minutes watched per view", "Views in 12 months for 4,000 hours", "Views in 12 months for 8,000 hours"],
        rows: [
          ["5 minutes", "1.5 to 2.5", "96,000 to 160,000", "192,000 to 320,000"],
          ["10 minutes", "3 to 5", "48,000 to 80,000", "96,000 to 160,000"],
          ["20 minutes", "6 to 10", "24,000 to 40,000", "48,000 to 80,000"],
          ["30 minutes or longer", "8 to 15 (capped)", "16,000 to 30,000", "32,000 to 60,000"],
        ],
      },
      after: ["Longer videos reach the threshold with fewer views only if viewers keep watching. A 30-minute video that people leave after 2 minutes earns no more watch time than a short one."],
    },
    {
      h: "Why is the result a range?",
      p: [
        "The YouTube Watch Hours Calculator shows a range because watch hours are private: only the channel owner sees them, in YouTube Studio. What is public is how many views videos get and how long they are, so the calculator turns views into hours with a low and a high watch share.",
        "Where Passive Array has recorded the channel's daily views for at least two weeks, the calculator uses those measured views and the range is narrower, about 2.3 times from low to high. Otherwise it estimates yearly views from recent uploads plus an allowance for older videos, and the range is about 3.3 times from low to high. The caps on long videos narrow both.",
      ],
    },
    {
      h: "What are the YouTube watch hour thresholds?",
      p: ["As of December 2026, YouTube Help sets two watch hour thresholds for the YouTube Partner Program, both counted over the last 12 months, and YouTube raises the top one for new applicants from 1 February 2027:"],
      table: {
        head: ["Tier", "Watch hours", "Other conditions"],
        rows: [
          ["Full Partner Program (ad revenue), until 31 January 2027", "4,000 public watch hours in the last 12 months", "1,000 subscribers; or 10 million public Shorts views in 90 days instead of the hours"],
          ["Full Partner Program, new applicants from 1 February 2027", "8,000 qualified watch hours in the last 365 days", "Or 20 million qualified Shorts views in 90 days; subscriber count [SOURCE NEEDED: subscriber requirement for new applicants from 1 February 2027, not restated in YouTube's 10 August 2026 announcement]"],
          ["Expanded Partner Program (fan funding, Shopping)", "3,000 public watch hours in the last 12 months", "500 subscribers and 3 public uploads in the last 90 days; or 3 million Shorts views. Unchanged in 2027"],
        ],
      },
      after: ["YouTube's 10 August 2026 announcement says the 2027 change does not affect channels already in the Partner Program, and YouTube Help asks existing members to accept the updated terms in YouTube Studio by 31 January 2027. The expanded tier is offered only in some countries and regions. The calculator's bars compare with 4,000 and 3,000; a channel applying from 1 February 2027 should compare its range with 8,000. The <a href=\"../../blog/youtube-monetization-requirements/\">monetization requirements guide</a> has the full detail."],
    },
    {
      h: "What does not count toward watch hours?",
      p: ["YouTube Help counts only watch time on public long-form videos toward the 4,000 hours. These do not count:"],
      list: [
        "Views on Shorts, including watch time in the Shorts Feed. Shorts have their own route, counted in views over 90 days.",
        "Private, unlisted and deleted videos.",
        "Views from ad campaigns.",
        "Livestreams that are unlisted, deleted or not kept as a video afterwards. A public stream that stays up as a video does count.",
        "Hours older than 12 months, which drop off as time passes.",
      ],
    },
    {
      h: "What does the watch hours calculator not account for?",
      p: ["The YouTube Watch Hours Calculator sees only public views and video lengths, so these can push a channel's real number outside the range:"],
      list: [
        "<b>Real retention.</b> Viewers on one channel may watch far more or less than 30 to 50 percent. Very long videos and very loyal audiences differ most.",
        "<b>Shorts up to 3 minutes.</b> Since 15 October 2024, YouTube counts square or vertical videos up to 3 minutes long as Shorts. The calculator treats any video over 60 seconds as long-form, so a channel posting 1- to 3-minute Shorts gets an estimate that is too high.",
        "<b>Ad campaign views.</b> Paid views raise a video's public view count but earn no watch hours, so a channel that runs ads on its videos gets an estimate that is too high.",
        "<b>Older uploads.</b> The calculator reads the 10 most recent uploads. A channel whose views come mostly from an old hit video is estimated from its newer videos plus a fixed allowance.",
      ],
      after: ["To check whether another channel has already joined the Partner Program, use the <a href=\"../youtube-monetization-checker/\">YouTube monetization checker</a>, which runs the same watch hour estimate alongside its other signals."],
    },
  ],
  faq: [
    ["How do I see my real watch hours?", "In YouTube Studio, open the Earn section. It shows your public watch hours for the last 12 months against the requirement, and \"Get notified\" sends an email when you reach a threshold. That number is exact; this calculator is for estimates and for checking other channels."],
    ["Why is my estimate different from YouTube Studio?", "Your viewers may watch more or less than the 30 to 50 percent assumed here, and the calculator cannot see ad campaign views, Shorts between 1 and 3 minutes long or deleted videos. Channels with very long videos or very loyal viewers often differ most."],
    ["Do Shorts views count toward 4,000 hours?", "No. Shorts views count toward the separate Shorts route, measured in views over 90 days, not toward watch hours. YouTube Help excludes watch time in the Shorts Feed from the 4,000 hours."],
    ["How many watch hours do I need in 2027?", "A channel that applies to the YouTube Partner Program from 1 February 2027 needs 8,000 qualified watch hours in the last 365 days, or 20 million qualified Shorts views in 90 days, according to YouTube's 10 August 2026 announcement. Channels already in the program are not affected, and the 3,000-hour fan funding tier stays the same."],
    ["Do livestreams count toward watch hours?", "Yes, if the stream is public and stays on the channel as a video afterwards. YouTube Help excludes livestreams that are unlisted, deleted or not kept as a video."],
    ["Can I check another channel's watch hours?", "Only as an estimate. Watch hours are private to the channel owner, so this calculator works out a range from the channel's public views and video lengths. The exact figure is visible only in the owner's YouTube Studio."],
    ["Is it safe to buy watch hours?", "No. YouTube's fake engagement policy says YouTube \"doesn't allow anything that artificially increases the number of views, likes, comments, or other metrics\". Artificial views are not counted, the content can be removed, and three strikes in 90 days can end in channel termination, even when a hired service did the buying."],
  ],
};
