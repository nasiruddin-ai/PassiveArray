// Long-form guide for /creator-tools/youtube-money-calculator/. Merged into tools.js by build-tools.js.
// Every number here matches COMPUTE["youtube-money-calculator"] and ytMonthlyViews() in public/shared.js.
// Shorts warning: shortsShare >= 0.5, where summarizeRecent() in lib/youtube.js counts uploads of 1 to 60 seconds as Shorts.
// Money figures match the blog posts how-much-does-youtube-pay-for-1000-views and how-much-does-youtube-pay-per-view
// (AIR Media-Tech 2026 median RPM $2.30, vidIQ Shorts $0.03 to $0.10, 55% / 45% shares). Keep them in step.
module.exports = {
  seoTitle: "YouTube Money Calculator: How Much YouTubers Make | Passive Array",
  seoDescription: "Estimate how much a YouTube channel earns from ads. Free, no sign-up: paste a link or @handle for monthly and yearly earnings as a range, with an editable RPM.",
  guideUpdated: "December 2026",
  guide: [
    {
      h: "What does the YouTube money calculator show?",
      p: ["The Passive Array YouTube money calculator is a free tool, with no sign-up, that estimates any public channel's ad earnings from its recent view counts, always as a range from a low to a high figure:"],
      list: [
        "<b>Estimated monthly earnings</b>, with the monthly view count it is based on and where that count came from.",
        "<b>Estimated yearly earnings</b>, which is the monthly range times 12.",
        "<b>Estimated earnings per video</b>, based on average views on the channel's last 10 uploads.",
        "<b>The RPM range used</b>, so you can see exactly which assumption produced the result.",
        "<b>Uploads per month</b>, worked out from the dates of recent uploads.",
      ],
      after: ["The defaults are a low RPM of $0.50 and a high RPM of $4 per 1,000 views. Change either box and the estimate updates. If half or more of the last 10 uploads are 60 seconds or shorter, the result carries a Shorts warning, because Shorts pay far less per view."],
    },
    {
      h: "How much does YouTube pay per 1,000 views?",
      p: [
        "YouTube pays most monetized channels about $0.50 to $4 per 1,000 long-form views, the calculator's default RPM range, and AIR Media-Tech's 2026 study of 300 channels found a median of about $2.30. YouTube publishes no fixed rate per view, so every money calculator uses the same formula with an assumed RPM:",
        "<b>Earnings = views / 1,000 x RPM</b>",
      ],
      table: {
        head: ["Views", "At $0.50 RPM", "At the 2026 median ($2.30)", "At $4 RPM"],
        rows: [
          ["1,000", "$0.50", "$2.30", "$4"],
          ["10,000", "$5", "$23", "$40"],
          ["100,000", "$50", "$230", "$400"],
          ["1,000,000", "$500", "$2,300", "$4,000"],
        ],
      },
      after: ["The median comes from AIR Media-Tech's study of 300 channels with 10,000 to 50 million subscribers, May 2025 to May 2026; it is creator data, not a rate YouTube publishes. A channel outside the YouTube Partner Program earns nothing from views. The guide to <a href=\"../../blog/how-much-does-youtube-pay-for-1000-views/\">how much YouTube pays for 1,000 views</a> walks through why the range is this wide."],
    },
    {
      h: "What is the difference between RPM and CPM, and which should you enter?",
      p: [
        "Enter RPM, because RPM is what the creator keeps per 1,000 views, while CPM is what advertisers pay per 1,000 ad impressions before YouTube's share. YouTube Help describes CPM as \"the cost per 1000 ad impressions before YouTube revenue share\" and RPM as \"how much money you've earned per 1,000 video views\".",
        "RPM is always lower than CPM, for two reasons. First, YouTube keeps a share: creators receive 55% of net ad revenue from long-form videos and 45% of the revenue allocated to them from the Shorts Creator Pool (YouTube partner earnings overview). Second, not every view shows a paid ad, because of ad blockers, skipped ads and auctions with no winning ad.",
        "YouTube Studio's RPM also includes revenue from channel memberships, YouTube Premium, Super Chat and Super Stickers, so entering your own Studio RPM puts those in the estimate too. More detail is in <a href=\"../../blog/how-much-does-youtube-pay-per-view/\">how much YouTube pays per view</a>.",
      ],
    },
    {
      h: "Which RPM should you enter for your niche?",
      p: ["Enter an RPM that matches the channel's niche and audience country, because those two factors move RPM more than anything else. Measured 2026 medians from AIR Media-Tech's 300-channel study show how far apart niches sit:"],
      table: {
        head: ["Channel type", "Where to set the RPM boxes", "Evidence"],
        rows: [
          ["Kids and teens", "Below the $0.50 low default", "AIR Media-Tech 2026 median RPM: $0.33. Videos set as made for kids get no personalized ads."],
          ["Business and finance", "Around the middle of the default range; single channels vary widely", "AIR Media-Tech 2026 median RPM: $2.01, from only three channels"],
          ["Education and science", "Above the $4 high default", "AIR Media-Tech 2026 median RPM: $10.22"],
          ["Mostly Shorts", "Far below the long-form range", "vidIQ (December 1, 2026): most creators earn $0.03 to $0.10 per 1,000 Shorts views"],
        ],
      },
      after: [
        "Other things move RPM too. Viewers in countries with large ad markets earn more per view. YouTube Help says \"On monetized videos that are 8 minutes or longer, you can turn on ads during the middle of the video\", which adds ad impressions. The guide to <a href=\"../../blog/youtube-cpm-by-niche/\">YouTube CPM by niche</a> lists more niches.",
        "If it is your own channel, replace the defaults after a month or two. YouTube Studio shows your real RPM on the Revenue tab of Insights (the page YouTube called Analytics until its 2026 redesign). Put that number in both boxes for a much tighter forecast.",
      ],
    },
    {
      h: "How does the calculator estimate monthly views?",
      p: ["The calculator estimates monthly views from the channel's last 10 uploads, read through the official YouTube Data API:"],
      ordered: true,
      list: [
        "If 2 or more of the last 10 uploads were published in the last 30 days, it adds up the views those videos have had so far. That sum is the monthly view count.",
        "If fewer than 2 were, it multiplies average views on the last 10 uploads by uploads per month, counting at least one upload a month.",
        "Uploads per month comes from the spacing between the publish dates of those 10 uploads.",
        "It multiplies the monthly view count by your low and high RPM, and by 12 for the yearly figure.",
      ],
      after: ["The result line says which method was used, for example \"Based on 200K monthly views (4 videos uploaded in the last 30 days)\"."],
    },
    {
      h: "Worked example: 4 uploads in the last 30 days",
      p: ["A channel that published 4 videos in the last 30 days, each with 50,000 views so far, has 200,000 monthly views in the calculator. At the default RPM range, that is:"],
      table: {
        head: ["Figure", "Low ($0.50 RPM)", "High ($4 RPM)"],
        rows: [
          ["Monthly ad earnings", "$100", "$800"],
          ["Yearly ad earnings", "$1,200", "$9,600"],
          ["Earnings per video (50,000 views)", "$25", "$200"],
        ],
      },
      after: ["At AIR Media-Tech's 2026 median RPM of $2.30, the same 200,000 views earn about $460 a month. Put $2.30 in both boxes to see the median on its own."],
    },
    {
      h: "How does the YouTube money calculator handle Shorts?",
      p: [
        "The YouTube money calculator does not estimate Shorts earnings: it applies your long-form RPM to every view it counts, and warns you when half or more of the last 10 uploads are 60 seconds or shorter. Shorts are paid from a shared Creator Pool, not from ads on each video, and YouTube Help says monetizing creators keep \"45% of their allocated revenue\".",
        "Two limits to know:",
      ],
      list: [
        "<b>Shorts length.</b> YouTube has classed square or vertical videos up to 3 minutes as Shorts since October 15, 2024, but the calculator counts only uploads of 60 seconds or less as Shorts. A channel posting 1 to 3 minute Shorts can get no warning while its estimate is far too high.",
        "<b>Shorts rate.</b> The warning says Shorts pay \"around $0.05 to $0.10 per 1,000 views\". vidIQ's 2026 Shorts guide puts most creators at $0.03 to $0.10, so the real figure can be lower still.",
      ],
      after: ["For a Shorts-first channel, multiply Shorts views by $0.03 to $0.10 per 1,000 instead. <a href=\"../../blog/how-much-does-youtube-pay-for-shorts/\">How much YouTube pays for Shorts</a> explains the Creator Pool."],
    },
    {
      h: "Why can the estimate be too low or too high?",
      p: ["The estimate comes from public view counts on recent uploads only, so it runs low for channels with a strong back catalogue and can run high for channels whose views do not earn:"],
      list: [
        "<b>Too low: older videos.</b> Views on videos older than 30 days are not counted, which undercounts channels whose old videos keep getting search traffic.",
        "<b>Too low: busy channels.</b> Only the last 10 uploads are read, so a channel posting more than 10 videos a month is undercounted.",
        "<b>Too high: not monetized.</b> The calculator cannot see whether a channel is in the YouTube Partner Program at all. Check that first with the <a href=\"../youtube-monetization-checker/\">YouTube monetization checker</a>.",
        "<b>Too high: public views.</b> Since August 24, 2026, YouTube counts a public view from the first frame of playback, and from November 2026 public view counts include estimated TV co-viewers. YouTube Help says Partner Program earnings stay based on engaged views and engaged watch hours, so public counts on new uploads can overstate the views that earn. See <a href=\"../../blog/how-youtube-counts-views/\">how YouTube counts views</a>.",
      ],
    },
    {
      h: "What income does the YouTube money calculator leave out?",
      p: ["The YouTube money calculator estimates ad revenue only, so sponsorships, channel memberships, Super Thanks, merchandise and affiliate income are not included. For many mid-sized channels one sponsorship pays more than a month of ads: the Passive Array <a href=\"../youtube-sponsorship-price-calculator/\">sponsorship price calculator</a> starts from $20 to $50 per 1,000 average views for a 60-second integration, against the $0.50 to $4 RPM range for ads. Run the same channel through both to compare."],
    },
  ],
  faq: [
    ["Is this YouTube money calculator accurate?", "The YouTube money calculator gives a realistic range, not an exact figure. The view count comes from YouTube's public data, but RPM is private to each creator, and only YouTube Studio knows a channel's real earnings. If you enter your own RPM from Studio, the estimate gets much closer."],
    ["How much does a YouTuber with 100,000 views a month make?", "At the default RPM range of $0.50 to $4, 100,000 monthly long-form views earn roughly $50 to $400 a month from ads, and about $230 at AIR Media-Tech's 2026 median RPM of $2.30. Education channels can earn more; kids channels usually earn less."],
    ["How much does YouTube pay for 1 million views?", "At $0.50 to $4 RPM, 1 million long-form views earn about $500 to $4,000, and about $2,300 at the 2026 median. The same number of Shorts views earns far less: about $30 to $100 at vidIQ's $0.03 to $0.10 per 1,000."],
    ["How much does YouTube pay after 1,000 subscribers?", "Subscribers do not earn money on their own. A channel earns from ads only after it joins the YouTube Partner Program, and then it earns per view, not per subscriber. As of December 2026, YouTube Help lists two ways in: 1,000 subscribers with 4,000 qualified watch hours in the last 12 months, or 1,000 subscribers with 10 million qualified Shorts views in the last 90 days. From February 1, 2027, new applicants need 8,000 watch hours in the last 365 days or 20 million Shorts views in the last 90 days, per YouTube's announcement of August 10, 2026. The <a href=\"../youtube-monetization-checker/\">monetization checker</a> estimates whether a channel is monetized."],
    ["Does the calculator include Shorts earnings?", "No. The calculator applies a long-form RPM to the views it counts, and shows a warning when half or more of the last 10 uploads are 60 seconds or shorter. Shorts up to 3 minutes long are counted as long-form videos, so check a Shorts-heavy channel by hand. See <a href=\"../../blog/how-much-does-youtube-pay-for-shorts/\">how much YouTube pays for Shorts</a>."],
    ["Can I see how much any YouTuber makes?", "You can estimate it. The calculator works on any public channel, but no outside tool can see real earnings, and it cannot confirm the channel is monetized. Treat the result as a bracket, not a payslip."],
    ["What RPM should I use for my niche?", "Start with the defaults of $0.50 to $4. Lower the low figure for kids content, where AIR Media-Tech's 2026 median RPM was $0.33, and raise the high figure for education and science, where it was $10.22. Once you are monetized, use the RPM YouTube Studio shows you."],
    ["Is this YouTube money calculator free?", "Yes. There is no sign-up and no limit beyond a daily YouTube API quota shared by all visitors, which resets at midnight Pacific time."],
  ],
};
