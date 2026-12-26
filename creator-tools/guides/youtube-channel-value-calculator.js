// Guide and FAQ for /creator-tools/youtube-channel-value-calculator/. Merged into tools.js by build-tools.js.
// Facts checked against COMPUTE["youtube-channel-value-calculator"] and ytMonthlyViews in public/shared.js.
module.exports = {
  seoTitle: "YouTube Channel Value Calculator: How Much Is a Channel Worth? | Passive Array",
  seoDescription: "Estimate what a YouTube channel is worth from its ad earnings. Set the RPM and the years of earnings, see every input. Free, no sign-up.",
  guideUpdated: "December 2026",
  guide: [
    {
      h: "What does the YouTube channel value calculator show?",
      p: ["The Passive Array YouTube channel value calculator is a free tool, with no sign-up, that estimates what a YouTube channel could be worth as a range, based on the ad earnings its recent views suggest. For any public channel it shows:"],
      list: [
        "<b>Estimated channel value</b>, low to high.",
        "<b>Estimated yearly ad earnings</b> at your low and high RPM.",
        "<b>Estimated monthly views</b>, with the method used for that channel.",
        "<b>Subscribers, average views on recent uploads, uploads per month and channel age</b>, for context.",
        "<b>A warning</b> when over half of the recent uploads are Shorts, which pay far less per view.",
      ],
      after: [
        "The channel data comes live from the YouTube Data API, so you can value any channel, not only your own. The value is a planning estimate for creators thinking about selling and for buyers checking an asking price, not an appraisal. (Looking for what YouTube itself is worth? Read <a href=\"../../blog/how-much-is-youtube-worth/\">how much is YouTube worth</a>.)",
      ],
    },
    {
      h: "How is a YouTube channel's value calculated?",
      p: ["The YouTube channel value calculator multiplies estimated yearly ad earnings by a number of years of earnings, in three steps:"],
      ordered: true,
      list: [
        "<b>Monthly views</b> are the views on the channel's videos uploaded in the last 30 days, among its 10 most recent uploads. When fewer than two videos went up in that time, average views on the last 10 uploads times uploads a month (at least one) is used instead.",
        "<b>Yearly ad earnings</b> = monthly views / 1,000 x RPM x 12, shown as a range from your low and high RPM. The defaults are $0.50 and $4.",
        "<b>Value</b> = yearly ad earnings x the number of years of earnings you set, low and high. The defaults are 2 and 3 years. The low value uses the low RPM and the low years; the high value uses the high RPM and the high years.",
      ],
      after: ["RPM (revenue per mille) is what a creator keeps per 1,000 views after YouTube's share. AIR Media-Tech's 2026 study of 300 channels found a median RPM of about $2.30, and the guide to <a href=\"../../blog/how-much-does-youtube-pay-for-1000-views/\">how much YouTube pays per 1,000 views</a> explains why it varies so much by niche and audience country. If you have access to the channel's YouTube Studio, enter its real RPM as both the low and the high figure."],
    },
    {
      h: "Worked example: a channel with 300,000 monthly views",
      p: ["Take a YouTube channel that uploaded 3 videos in the last 30 days, with 300,000 views between them. At the default settings:"],
      table: {
        head: ["Step", "Low", "High"],
        rows: [
          ["Monthly views", "300,000", "300,000"],
          ["RPM", "$0.50", "$4"],
          ["Yearly ad earnings (300 x RPM x 12)", "$1,800", "$14,400"],
          ["Years of earnings", "2", "3"],
          ["Estimated channel value", "$3,600", "$43,200"],
        ],
      },
      after: ["The high end is 12 times the low end, because RPM and years both move. Entering the channel's real RPM, for example $2.30 for both, narrows the value to $16,560 to $24,840."],
    },
    {
      h: "How many years of earnings is a YouTube channel worth?",
      p: [
        "There is no official valuation method or public price list for YouTube channels, so the number of years of earnings is your judgement. Real sales point lower than many rules of thumb: Flippa's sales data for the first half of 2026, published on <a href=\"https://vidiq.com/youtube-channel-worth-calculator/\" target=\"_blank\" rel=\"noopener\">vidIQ's channel worth calculator page</a>, shows YouTube channels selling at a median of 0.92 times annual profit, an average of 1.26 times and 2.93 times or more for the top quarter.",
        "The calculator's default of 2 to 3 years is a starting assumption to adjust, not a market rate, and on that data it sits near the top quarter of sales. Two adjustments bring it closer to a realistic price:",
      ],
      list: [
        "<b>Lower the years for a typical channel.</b> A channel that depends on one presenter, one viral video or a niche at risk of policy changes deserves 1 year or less.",
        "<b>Keep the higher years only for strong channels:</b> steady views spread across many videos, several income sources and an owner who is not the face of every video.",
      ],
      after: ["Flippa's figures are multiples of profit, while the calculator uses ad revenue, so a channel with editing or staff costs is worth less than the same multiple of its ad earnings."],
    },
    {
      h: "What does the channel value estimate leave out?",
      p: ["The YouTube channel value calculator sees only public numbers and ad earnings, so these are left for you to adjust:"],
      list: [
        "<b>Sponsorships, memberships, Super Thanks and products.</b> These can be worth more than ads. Add them to yearly earnings yourself if you know the figures.",
        "<b>Shorts revenue.</b> Shorts pay far less per view than long videos; the calculator warns you when over half of the recent uploads are Shorts.",
        "<b>Costs.</b> Editing, staff and equipment come out of earnings. A careful valuation uses profit, not revenue.",
        "<b>Views on older videos.</b> Monthly views count only recent uploads, and only the views they have collected so far. A channel whose old videos keep getting search traffic earns more than the estimate, and so does a channel that uploads more than 10 videos a month.",
        "<b>Channels that stopped uploading.</b> When fewer than two videos went up in the last 30 days, the estimate assumes the channel keeps its old upload pace. Check the date of the latest upload before you trust the value of a quiet channel.",
        "<b>Whether the channel is monetized at all.</b> Check that first with the <a href=\"../youtube-monetization-checker/\">YouTube monetization checker</a>.",
      ],
      after: ["To see the monthly earnings behind the value on their own, use the <a href=\"../youtube-money-calculator/\">YouTube money calculator</a>, which uses the same monthly views and RPM."],
    },
  ],
  faq: [
    ["How much is a YouTube channel worth?", "A YouTube channel is worth what its earnings and their reliability justify. This calculator estimates yearly ad earnings from recent views and multiplies them by a number of years you choose (2 to 3 by default). Flippa's first-half 2026 sales data shows a median sale of 0.92 times annual profit, so treat the result as a planning range, not an appraisal."],
    ["Is subscriber count used in the value?", "No. Subscribers do not earn money on their own; views do. Subscribers are shown for context only."],
    ["Why is the range so wide?", "RPM varies several times over between niches and audience countries, and the number of years of earnings is a judgement call. At the defaults the high end is 12 times the low end. Narrow the range by entering the RPM the channel's own YouTube Studio shows."],
    ["Does this include sponsorship income?", "No. Only ad earnings are estimated from public data. Add sponsorship and other income yourself if you have the figures."],
    ["Is the estimate what a buyer would pay?", "Not necessarily. Buyers pay for profit, not revenue, and in Flippa's 2026 sales data the median channel sold for 0.92 times annual profit. Lower the years of earnings if the channel has costs, relies on one person or earns only from ads."],
  ],
};
