// Guide and FAQ for /creator-tools/tiktok-pricing-calculator/. Merged into tools.js by build-tools.js.
// Numbers match COMPUTE["tiktok-pricing-calculator"] and ttGradeViews() in public/shared.js:
// price = average views / 1,000 x $10 to $20 x adj, adj = clamp(er / 7, 0.7, 1.4); series of 3 = 2.5x; Spark Ads rights = +40%.
// Grades: under 3 Low, 3-5 Below average, 5-9 Average, 9-12 Good, 12 and over Excellent. Every price below recomputed with money()/range().
module.exports = {
  seoTitle: "TikTok Pricing Calculator: Sponsored Post Rates | Passive Array",
  seoDescription: "Work out what to charge for a sponsored TikTok from average views and engagement. Free, no sign-up, with prices for a 3-video series and Spark Ads rights.",
  guideUpdated: "December 2026",
  guide: [
    {
      h: "What does the TikTok influencer pricing calculator show?",
      p: [
        "The Passive Array TikTok influencer pricing calculator is a free tool, with no sign-up, that turns a creator's average views per video and engagement rate by views into a fair price range for a sponsored TikTok. You type three numbers from the creator's profile and recent videos: followers, average views per video and engagement rate by views. The calculator returns:",
      ],
      list: [
        "<b>Sponsored video</b>, a price range for one branded TikTok.",
        "<b>Series of 3 videos</b>, priced at 2.5 times a single video.",
        "<b>With Spark Ads rights</b>, the single video price plus 40%, for when the brand wants to boost the creator's post as an ad.",
        "<b>Engagement rate by views</b>, graded from Low to Excellent. The rate also sets the price adjustment.",
        "<b>Followers</b>, shown for reference. Followers do not change the price.",
      ],
      after: ["The calculator works for both sides of a deal: a creator setting a rate card, or a brand checking whether a quote is in a sensible range. TikTok offers no free public API that lets an outside website read another account's video stats, so you type the numbers in. Nothing is stored."],
    },
    {
      h: "How does the calculator price a sponsored TikTok?",
      p: [
        "The calculator prices a sponsored TikTok at $10 to $20 per 1,000 average views, multiplied by an engagement adjustment:",
        "<b>Price = average views / 1,000 x $10 to $20 x engagement adjustment</b>",
        "The engagement adjustment is the engagement rate by views divided by 7%, kept between <b>0.7x and 1.4x</b>. At 7% engagement the price stays as it is. At 4.9% or below the price is cut by 30%. At 9.8% or above it rises by 40%, and engagement above 9.8% adds nothing more.",
        "A creator averaging 40,000 views a video prices like this at three engagement levels:",
      ],
      table: {
        head: ["Engagement by views", "Adjustment", "One video", "Series of 3", "With Spark Ads"],
        rows: [
          ["3.5% (Below average)", "0.7x", "$280 to $560", "$700 to $1,400", "$392 to $784"],
          ["7% (Average)", "1.0x", "$400 to $800", "$1,000 to $2,000", "$560 to $1,120"],
          ["12% (Excellent)", "1.4x", "$560 to $1,120", "$1,400 to $2,800", "$784 to $1,568"],
        ],
      },
      after: ["The same reach doubles in price from the bottom row to the top. Engagement is the main number a creator can change in the short term."],
    },
    {
      h: "Why do views matter more than followers in TikTok pricing?",
      p: [
        "Views matter more than followers in TikTok pricing because TikTok's For You feed decides who sees each video, so the follower count says little about how many people a sponsored post will reach. The calculator shows followers but leaves them out of the price.",
        "A creator averaging 100,000 views can fairly charge more than one with 500,000 followers and 20,000 views. At 7% engagement by views, the first prices at $1,000 to $2,000 and the second at $200 to $400.",
        "Use typical views, not the best ones. Average the last 12 videos and leave out a single viral hit, or use the <a href=\"../tiktok-average-views-calculator/\">TikTok average views calculator</a>, which gives the median that one hit cannot inflate. A brand pays for what the next video is likely to do, and an inflated average leads to an awkward conversation after the campaign. The guide on <a href=\"../../blog/how-to-vet-an-influencer-before-you-pay/\">how to vet an influencer before you pay</a> covers what brands check first.",
      ],
    },
    {
      h: "What engagement grades does the TikTok pricing calculator use?",
      p: ["The TikTok pricing calculator grades engagement rate by views, which is (likes + comments + shares) / views x 100, on Passive Array's working scale for creator accounts:"],
      table: {
        head: ["Engagement by views", "Grade"],
        rows: [
          ["Under 3%", "Low"],
          ["3% to 5%", "Below average"],
          ["5% to 9%", "Average"],
          ["9% to 12%", "Good"],
          ["Over 12%", "Excellent"],
        ],
      },
      after: ["TikTok does not publish engagement benchmarks, and brand accounts run lower: Socialinsider's TikTok benchmarks put brand accounts at 3.90% by views in Q3 2026, with saves counted. If you do not know a creator's rate, work it out first with the <a href=\"../tiktok-engagement-rate-calculator/\">TikTok engagement rate calculator</a>, then copy the rate by views across."],
    },
    {
      h: "How do the calculator's prices compare with 2026 TikTok rate benchmarks?",
      p: ["The calculator's prices sit inside published 2026 benchmarks for typical creators, but those benchmarks are tiered by followers, not views. Influencer Marketing Hub's TikTok rates guide (Kalin Anastasov, last updated December 8, 2026) gives these typical rates per video:"],
      table: {
        head: ["Tier (followers)", "Influencer Marketing Hub, per video"],
        rows: [
          ["Nano (1,000 to 10,000)", "About $50 to $200"],
          ["Micro (10,000 to 100,000)", "About $200 to $800"],
          ["Macro (100,000 to 1M)", "About $800 to $5,000"],
          ["Celebrity or mega (1M+)", "About $5,000 to $50,000+"],
        ],
      },
      after: [
        "Influee's 2026 TikTok rates guide says \"Most TikTok micro-influencers (10K–100K followers) charge $200–$1,500 per in-feed video.\" A 50,000-follower creator averaging 40,000 views at 7% engagement prices at $400 to $800 in the calculator, inside both ranges.",
        "Neither source describes its method or sample, and a follower-tiered table cannot tell a 100,000-follower account averaging 10,000 views from one averaging 150,000. Use the tables as a cross-check and price from views. The guide on <a href=\"../../blog/how-much-to-charge-for-a-sponsored-tiktok/\">how much to charge for a sponsored TikTok</a> walks through a full quote.",
      ],
    },
    {
      h: "What should you add on top of the calculated TikTok price?",
      p: ["The calculated price covers one standard creator-made video. Quote rights, exclusivity and extra work as separate line items, or you give them away:"],
      list: [
        "<b>Spark Ads rights.</b> Spark Ads let a brand pay to promote the creator's own post as an ad from the creator's account. The creator generates an authorisation code, and TikTok's Ads Help Center lists authorisation periods from 7 to 365 days. The calculator adds 40% to the single video price; agree the period in writing.",
        "<b>Usage rights.</b> If the brand wants the video for its own ads, website or channels beyond Spark Ads, or for a long period, add more and name the channels and dates.",
        "<b>Exclusivity.</b> A clause that stops the creator working with competitors has a cost. Price it per month.",
        "<b>Production.</b> Travel, props, extra people or a script the brand writes all add time.",
        "<b>Niche.</b> The $10 to $20 per 1,000 views band is a general one. Creators whose audience is hard to reach, or close to buying, can ask for more.",
      ],
      after: [
        "Before a brand signs, check the audience is real. A large follower count with low views is the classic sign of bought followers, and the <a href=\"../tiktok-fake-follower-checker/\">TikTok fake follower estimator</a> tests for it. The <a href=\"../tiktok-money-calculator/\">TikTok money calculator</a> shows how the deal compares with what the creator earns from the Creator Rewards Program. Pricing Instagram too? See <a href=\"../../blog/how-much-to-charge-for-a-sponsored-instagram-post/\">how much to charge for a sponsored Instagram post</a>.",
      ],
    },
  ],
  faq: [
    ["How much do TikTok influencers charge per post?", "In the TikTok pricing calculator, one sponsored video costs $10 to $20 per 1,000 average views, adjusted from 0.7x to 1.4x by engagement rate by views. A creator averaging 40,000 views at 7% engagement prices at $400 to $800."],
    ["How much does a TikTok creator with 100K followers charge?", "A TikTok creator with 100,000 followers charges according to views, not followers. If the account averages 30,000 views at 7% engagement by views, the calculator's range is $300 to $600. If it averages 150,000 views, the range is $1,500 to $3,000."],
    ["What are Spark Ads rights?", "Spark Ads rights let a brand pay to promote the creator's own TikTok post, so it runs as an ad from the creator's account. The creator gives the brand an authorisation code for a set period. The calculator adds 40% to the single video price for those rights."],
    ["Why is a series of 3 TikTok videos not 3 times the price?", "A series of 3 TikTok videos is priced at 2.5 times one video, about 17% off per video, because a bundle saves the creator time on briefing and approvals. A modest discount for repeat work is normal."],
    ["Does a higher engagement rate always raise the price?", "Only up to 9.8% engagement by views. The calculator's adjustment tops out at 1.4x at that point. Above 9.8%, the price is set by views alone."],
    ["Should brands pay TikTok creators by followers or by views?", "Brands should pay TikTok creators by views. Followers do not decide who sees a video on TikTok. Ask the creator for recent video views from TikTok Analytics if the public averages look uneven."],
    ["Does a sponsored TikTok need a disclosure?", "Yes. TikTok's Branded Content Policy says: \"When posting branded content, you must enable the commercial content disclosure toggle.\" The US Federal Trade Commission also advises putting the disclosure in the video itself, not only in the description."],
  ],
};
