// Guide and FAQ for /creator-tools/tiktok-average-views-calculator/. Merged into tools.js by build-tools.js.
// Matches COMPUTE["tiktok-average-views-calculator"] in public/shared.js: average, median, median / followers,
// outliers above 3x the median, consistency from the coefficient of variation (<0.5 steady, <1 up and down).
// The result note warns when the average is more than 1.5x the median; at least 3 readable view counts are needed.
// Worked example recomputed with that code: 85,000 followers, 14.2K, 9,800, 1.2M, 15000, 11.3K, 8,900, 22.5K, 10.1K, 7,600, 13K.
module.exports = {
  seoTitle: "TikTok Average Views Calculator: Median Views & Viral Outliers | Passive Array",
  seoDescription: "Work out a TikTok account's average and median views from its recent videos, with views per follower, viral outliers and consistency. Free, no sign-up.",
  guideUpdated: "December 2026",
  guide: [
    {
      h: "What does the TikTok average views calculator show?",
      p: ["The Passive Array TikTok average views calculator is a free tool, with no sign-up, that turns the view counts of an account's recent TikTok videos into six results:"],
      table: {
        head: ["Result", "What it shows"],
        rows: [
          ["Median views", "The middle video when the videos are sorted by views. The headline result"],
          ["Average views", "All the views added up and divided by the number of videos"],
          ["Median views ÷ followers", "The share of the follower count that a typical video reaches (needs the follower count)"],
          ["Best video", "The highest view count in the list"],
          ["Viral outliers", "How many videos have more than 3 times the median views"],
          ["Consistency", "Steady, up and down, or hit-driven, from how widely views swing between videos"],
        ],
      },
      after: ["A bar chart under the result shows each video's views, newest first, with the outliers marked. The calculator does not connect to TikTok, so you type the view counts in from the profile. The calculation runs in your browser."],
    },
    {
      h: "How do you use the TikTok average views calculator?",
      ordered: true,
      list: [
        "<b>Note the follower count</b> from the TikTok profile. The follower count is optional, but without it the calculator cannot show median views as a share of followers.",
        "<b>Write down the view counts of the latest 10 to 30 videos, newest first.</b> The view count shows on each video in the profile grid. Skip pinned videos at the top, because they are usually older hits.",
        "<b>Paste the counts in</b>, one per line or separated by commas or semicolons. Short forms such as 12.4K, 1.2M and 1B are read, and a comma inside a number, as in 9,800, is read as a thousands separator.",
        "<b>Check the note under the result.</b> Anything the calculator could not read is listed there and left out. At least 3 readable view counts are needed.",
      ],
      after: ["Fewer than 10 videos makes the median jumpy, and videos older than the last few weeks describe an account that may have changed since."],
    },
    {
      h: "Why are median views more useful than average views on TikTok?",
      p: [
        "Median views are more useful than average views on TikTok because one viral video can multiply the average while leaving the median almost unchanged. TikTok view counts swing widely: one video can reach 2 million views and the next 8,000. Add those two up and divide, and the average says the account gets about a million views a video, which no brand will see on its sponsored post.",
        "The <b>median</b> is the middle video when the videos are lined up from fewest to most views, so a single hit cannot drag it up. When the average is more than 1.5 times the median, the calculator says so in its result note and tells you to price sponsorships on the median.",
        "Pricing works the same way. The Passive Array guide to <a href=\"../../blog/how-much-to-charge-for-a-sponsored-tiktok/\">how much to charge for a sponsored TikTok</a> prices a video on typical views and leaves single viral hits out.",
      ],
    },
    {
      h: "Worked example: 10 TikToks, one of them viral",
      p: ["An account with 85,000 followers posted 10 videos with these views, newest first: 14.2K, 9,800, 1.2M, 15,000, 11.3K, 8,900, 22.5K, 10.1K, 7,600 and 13K. The third video went viral."],
      table: {
        head: ["Result", "With the viral video", "If the viral video had got 12,000 views"],
        rows: [
          ["Median views", "12,150", "11,650"],
          ["Average views", "131,240", "12,440"],
          ["Median views ÷ followers", "14.3%", "13.7%"],
          ["Best video", "1.2M", "22,500"],
          ["Viral outliers", "1", "0"],
          ["Consistency", "Hit-driven", "Steady"],
        ],
      },
      after: ["One video multiplied the average more than tenfold, while the median moved by 500 views. A brand pricing a sponsored video from this account should work from about 12,000 views, not 131,000."],
    },
    {
      h: "What do the results mean?",
      p: ["Each result in the TikTok average views calculator answers a different question about the account:"],
      table: {
        head: ["Result", "What it tells you"],
        rows: [
          ["Median views", "What a typical new video gets. The fairest number for pricing a sponsored video"],
          ["Average views", "Pulled up by viral videos. Useful only next to the median; when the average is more than 1.5 times the median, the result note says so"],
          ["Median views ÷ followers", "How much of the following a typical video reaches. TikTok's For You feed shows videos to people who do not follow the account, so the figure can pass 100%"],
          ["Viral outliers", "Videos with more than 3 times the median views. Study what they did differently: the hook, the topic, the sound"],
          ["Consistency", "Compares the spread of views (the standard deviation) with the average. Steady when the spread is under half the average, up and down when it is between half and the full average, hit-driven when it is larger than the average"],
        ],
      },
      after: ["To turn the median into a price, use the <a href=\"../tiktok-pricing-calculator/\">TikTok pricing calculator</a>. For likes and comments, use the <a href=\"../tiktok-engagement-rate-calculator/\">TikTok engagement rate calculator</a>."],
    },
    {
      h: "How many views should a TikTok account get for its follower count?",
      p: ["Brand TikTok accounts averaged between 350 views per video (1,000 to 5,000 followers) and 34,900 views per video (100,000 to 1 million followers) in 2025, according to <a href=\"https://www.socialinsider.io/social-media-benchmarks/tiktok\" target=\"_blank\" rel=\"noopener\">Socialinsider's 2026 TikTok benchmarks</a>, which analysed 40.7 million organic videos from about 257,000 brand accounts (Elena Cucu, updated November 4, 2026):"],
      table: {
        head: ["Followers", "Average views per video, 2024", "Average views per video, 2025"],
        rows: [
          ["1K to 5K", "860", "350"],
          ["5K to 10K", "1,575", "945"],
          ["10K to 50K", "3,655", "3,240"],
          ["50K to 100K", "8,688", "9,900"],
          ["100K to 1M", "25,198", "34,900"],
        ],
      },
      after: [
        "Those averages sit well below 100% of followers. Views above the follower count are possible on TikTok, because the For You feed recommends videos to people who do not follow the account, and TikTok says that \"neither follower count nor whether the account has had previous high-performing videos are direct factors\" in its recommendations (<a href=\"https://newsroom.tiktok.com/en-us/how-tiktok-recommends-videos-for-you\" target=\"_blank\" rel=\"noopener\">TikTok newsroom</a>, June 18, 2020). Views above the follower count are not the norm for an established brand account.",
        "The Socialinsider figures are averages for brand accounts, not medians for creators, and averages usually run above medians when some videos go viral. Use the table as a rough reference, and compare creators with each other using the same number of recent videos.",
      ],
    },
    {
      h: "What does the TikTok average views calculator not account for?",
      p: ["The TikTok average views calculator sees only the view counts and the follower count you enter, so these factors are left to you:"],
      list: [
        "<b>Video age.</b> The newest videos may still be collecting views. If the newest one or two look low, leave them out or check again a week later.",
        "<b>Paid promotion.</b> A video boosted with paid promotion can show more views than organic reach alone would give. Leave out videos you know were promoted when you judge organic reach.",
        "<b>Bought or fake views.</b> The calculator trusts the numbers. When views look high next to likes, comments and followers, check the account with the <a href=\"../tiktok-fake-follower-checker/\">TikTok fake follower estimator</a>.",
        "<b>Rounded counts.</b> TikTok shows larger counts rounded, such as 12.4K, so results from rounded inputs are close, not exact.",
        "<b>Who watched.</b> A view count says nothing about the audience's country, age or interests. A brand that needs a specific audience should ask the creator for a screenshot of the account's analytics.",
      ],
    },
  ],
  faq: [
    ["How do I calculate average views on TikTok?", "Add up the views of an account's recent TikTok videos, usually the last 10 to 30, and divide by the number of videos. Paste the views into the calculator and it does the sum, along with the median, which is usually more useful for pricing."],
    ["What is the difference between average and median views?", "The average adds every video's views up and divides by the number of videos, so one viral video inflates it. The median is the middle video, so it shows what a typical video gets. In the worked example above, one viral video made the average 131,240 while the median stayed at 12,150."],
    ["How many videos should I use?", "Use 10 to 30 recent videos, skipping pinned ones. Fewer than 10 makes the numbers jumpy. The calculator needs at least 3."],
    ["Is it normal to get more views than followers on TikTok?", "Views above the follower count can happen on TikTok, because the For You feed recommends videos to people who do not follow the account, and TikTok says follower count is not a direct factor in its recommendations. Views above the follower count are not the norm for established accounts: in Socialinsider's 2025 data, brand accounts with 100,000 to 1 million followers averaged 34,900 views per video."],
    ["Should brands price a sponsored TikTok on median or average views?", "Brands should price a sponsored TikTok on median views, or on an average that leaves out viral hits, because the median shows what the next video is likely to get. The <a href=\"../tiktok-pricing-calculator/\">TikTok pricing calculator</a> turns that view count into a price range."],
    ["Is it free?", "Yes. The TikTok average views calculator is free, needs no account and runs in your browser."],
  ],
};
