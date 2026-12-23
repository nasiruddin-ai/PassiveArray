// Long-form guide for /creator-tools/youtube-cpm-calculator/. Matches COMPUTE["youtube-cpm-calculator"]:
// CPM = cost / impressions x 1000 (and inverses), playback-based CPM, 55% long-form share (YouTube Help 72902, 9314357).
// Rewritten 22-23 Dec 2026 (GEO Step 4): YouTube Help 9314357 (definitions, $7 example, CPM reasons, RPM after
// revenue share, engaged views for Shorts) and 72902 (55% / 45%) re-checked 23 Dec 2026.
module.exports = {
  seoTitle: "YouTube CPM Calculator: CPM, Ad Cost and Impressions | Passive Array",
  seoDescription: "Free YouTube CPM calculator. Work out CPM from ad cost and impressions, or cost and impressions from a CPM, plus playback-based CPM and the creator's 55% share.",
  guideUpdated: "December 2026",
  guide: [
    {
      h: "What does the YouTube CPM calculator do?",
      p: ["The Passive Array YouTube CPM calculator is a free tool, with no sign-up, that works out CPM (cost per 1,000 ad impressions) from an ad cost and a number of impressions, or turns the same formula around. It has three modes:"],
      table: {
        head: ["Mode", "You enter", "You get"],
        rows: [
          ["CPM", "Ad cost and ad impressions", "The CPM, cost per impression, and playback-based CPM if you add monetized playbacks"],
          ["Ad cost", "A CPM and a number of ad impressions", "What those impressions cost"],
          ["Impressions", "A budget and a CPM", "How many ad impressions the budget buys"],
        ],
      },
      after: ["Every mode also shows the creator's 55% share for ads on long-form YouTube videos, and the cost at 1,000 to 10 million impressions. The calculator does the maths in your browser and does not connect to YouTube, so you copy the numbers from YouTube Studio or your ad account yourself."],
    },
    {
      h: "How do you calculate CPM?",
      ordered: true,
      p: ["CPM is the ad cost divided by the number of ad impressions, multiplied by 1,000: <b>CPM = ad cost / ad impressions x 1,000</b>. $7 spent on 2,000 ad impressions is a CPM of $3.50. The other two modes are the same formula turned around: <b>ad cost = CPM x impressions / 1,000</b>, and <b>impressions = budget / CPM x 1,000</b>. To use the calculator:"],
      list: [
        "Choose what you want to find: the CPM, the ad cost, or the number of impressions.",
        "Fill in the other two numbers. For CPM, that is what the ads cost and how many ad impressions they got.",
        "Optionally, add monetized playbacks to see the playback-based CPM that YouTube Analytics also reports.",
        "Press Calculate. The result shows the CPM, ad cost, impressions, cost per impression and the creator's 55% share.",
      ],
    },
    {
      h: "Worked example: YouTube Help's $7 campaign",
      p: ["YouTube Help explains CPM with a video that had 5,000 views: 1,000 views showed one ad and 500 showed two, so the video had 2,000 ad impressions and 1,500 monetized playbacks, and the advertiser paid $7 in total. The calculator's starting numbers are this example, so you can check the result against YouTube's own figures:"],
      table: {
        head: ["Result", "Value", "Worked out as"],
        rows: [
          ["CPM", "$3.50", "$7 / 2,000 x 1,000"],
          ["Playback-based CPM", "$4.67", "$7 / 1,500 x 1,000"],
          ["Cost per impression", "$0.0035", "$7 / 2,000"],
          ["Ads per monetized playback", "1.33", "2,000 / 1,500"],
          ["Creator's share, long-form", "$3.85", "55% of $7, an upper estimate"],
        ],
      },
      after: ["At a $3.50 CPM, 10,000 ad impressions cost $35.00, 100,000 cost $350 and 1 million cost $3,500. The calculator's table shows the same steps up to 10 million impressions, with the creator's 55% beside each."],
    },
    {
      h: "What is the difference between CPM and playback-based CPM?",
      p: [
        "CPM divides the ad cost by ad impressions, and playback-based CPM divides it by monetized playbacks. YouTube Help defines <b>CPM</b> as \"The cost an advertiser pays for 1,000 ad impressions\", and <b>playback-based CPM</b> as \"The cost an advertiser pays for 1,000 video playbacks where an ad is displayed.\"",
        "One view can show more than one ad, so a video has at least as many ad impressions as monetized playbacks. Playback-based CPM is therefore equal to or higher than CPM for the same spend. In YouTube Help's example, $7 over 2,000 impressions is a $3.50 CPM, and the same $7 over 1,500 playbacks is a $4.67 playback-based CPM.",
      ],
    },
    {
      h: "Why is CPM not what a YouTube creator earns?",
      p: ["CPM is what advertisers pay before YouTube's revenue share, so a creator receives only part of it. YouTube Help says RPM, the creator's figure, \"is calculated after YouTube's revenue share\" and \"includes all views, including ones that weren't monetized.\""],
      table: {
        head: ["Metric", "Who it is for", "What it measures"],
        rows: [
          ["CPM", "Advertisers", "Ad cost per 1,000 ad impressions, before YouTube's revenue share"],
          ["Playback-based CPM", "Advertisers", "Ad cost per 1,000 playbacks that showed at least one ad"],
          ["RPM", "Creators", "Total revenue per 1,000 views, after YouTube's share, across all views (engaged views for Shorts)"],
        ],
      },
      after: [
        "As of December 2026, YouTube's partner earnings overview says partners receive 55% of net revenues from ads on their public long-form videos, and 45% of the revenue allocated to them from the Shorts Creator Pool. The calculator applies 55% to the ad cost, which is gross spend, so the creator figure is an upper estimate.",
        "What a channel actually earns per 1,000 views is RPM, which is lower than CPM. Use the <a href=\"../youtube-rpm-calculator/\">YouTube RPM calculator</a> for that, and read <a href=\"../../blog/what-is-cpm-on-youtube/\">what CPM on YouTube means</a> for the full picture.",
      ],
    },
    {
      h: "Why does YouTube CPM go up and down?",
      p: ["YouTube CPM changes because advertisers bid for each ad slot, and what they bid moves with the season, the audience and the ads available. YouTube Help gives these reasons for a channel's CPM to change:"],
      list: [
        "<b>Time of year.</b> YouTube Help says \"many advertisers bid higher just before holidays.\"",
        "<b>Viewer geography.</b> Competition between advertisers differs by country, so a shift in where views come from changes CPM.",
        "<b>Ad format mix.</b> Different ad types have different CPMs. More available non-skippable ads can raise CPM.",
      ],
      after: ["The topic of the channel matters too, because some advertisers pay more to reach certain audiences. <a href=\"../../blog/youtube-cpm-by-niche/\">YouTube CPM by niche</a> compares published figures. For your own channel, compare your CPM month to month in YouTube Analytics rather than against an average."],
    },
    {
      h: "How do advertisers use the CPM calculator to plan a budget?",
      p: [
        "Advertisers use the Impressions mode to see what a budget buys and the Ad cost mode to price an impression target. A $500 budget at a $4 CPM buys 125,000 ad impressions. 200,000 impressions at a $5 CPM cost $1,000. The formula works for any ad campaign priced per 1,000 impressions, not only YouTube ads.",
        "Brands sometimes price creator sponsorships per 1,000 views too. A sponsorship is a different market from ad CPM, because the brand usually pays the creator directly rather than buying ad impressions through YouTube. The <a href=\"../youtube-sponsorship-price-calculator/\">YouTube sponsorship price calculator</a> works from a channel's real average views.",
      ],
    },
    {
      h: "What does the YouTube CPM calculator not account for?",
      p: ["The YouTube CPM calculator does exact arithmetic on the numbers you enter, so these limits come from the inputs, not the formula:"],
      list: [
        "<b>The creator figure is a ceiling.</b> YouTube's 55% is a share of net ad revenue, and the calculator applies it to the full ad cost.",
        "<b>Shorts are shared differently.</b> Shorts revenue comes from the Creator Pool at 45% of a partner's allocation, so the 55% figure does not apply to Shorts.",
        "<b>CPM is not fixed.</b> Cost and impression projections assume one CPM, while season, audience country and ad formats all move it.",
        "<b>Views without ads.</b> CPM counts only ad impressions. To estimate income from total views, use the <a href=\"../youtube-money-calculator/\">YouTube money calculator</a>.",
      ],
    },
  ],
  faq: [
    ["What does CPM stand for?", "CPM stands for cost per mille, which means cost per 1,000. On YouTube it is what advertisers pay for 1,000 ad impressions, before YouTube's revenue share."],
    ["How is CPM calculated?", "Divide the ad cost by the number of ad impressions and multiply by 1,000. For example, $7 for 2,000 impressions is $7 / 2,000 x 1,000 = $3.50 CPM."],
    ["What is the difference between CPM and RPM on YouTube?", "CPM is the cost per 1,000 ad impressions before YouTube's revenue share. RPM, as YouTube Help defines it, is your total revenue after the revenue share per 1,000 views, including views that showed no ad. RPM is the number that tells a creator what they earn."],
    ["How much of the CPM does a YouTuber get?", "For ads on long-form videos, YouTube's partner earnings overview says partners receive 55% of net ad revenue. Because RPM spreads that over every view, including views with no ad, what a creator earns per 1,000 views is lower than 55% of the CPM."],
    ["Does the 55% share apply to YouTube Shorts?", "No. For Shorts, YouTube's partner earnings overview says partners receive 45% of the revenue allocated to them from the Creator Pool, based on their share of views. The calculator's 55% figure is for ads on long-form videos."],
    ["Why is my playback-based CPM higher than my CPM?", "Playback-based CPM is higher because some playbacks show more than one ad. The same ad spend divided by fewer playbacks than impressions gives a higher figure."],
    ["What is a good CPM on YouTube?", "There is no single figure. YouTube Help says CPM changes with the time of year, viewer geography and the mix of ad formats, and the niche matters too. Compare your own CPM month to month in YouTube Analytics rather than against a published average."],
  ],
};
