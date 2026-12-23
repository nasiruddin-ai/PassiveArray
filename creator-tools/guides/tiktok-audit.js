// Guide and FAQ for /creator-tools/tiktok-audit/. Merged into tools.js by build-tools.js.
// Numbers match COMPUTE["tiktok-audit"], ttFakeScore() and letter() in public/shared.js:
// engagement 30 (full at 9% by views), reach 25 (full at views = 50% of followers), authenticity 25 x (100 - suspicion) / 100,
// growth 10 (full at +8% in 30 days, zero at -2%, 5 if no figure), consistency 10 (3+/week 10, 1+ 6, under 1 3, 0 none).
module.exports = {
  seoTitle: "TikTok Account Audit: Free Audience Quality Score | Passive Array",
  seoDescription: "Audit any TikTok account with a 0 to 100 audience quality score covering engagement, reach, authenticity and growth. Free, no sign-up, every point shown.",
  guideUpdated: "December 2026",
  guide: [
    {
      h: "What does the TikTok account audit score?",
      p: [
        "The Passive Array TikTok Account Audit scores an account from 0 to 100 on engagement, reach, authenticity, growth and posting consistency, using numbers anyone can read off the profile. TikTok has no free public API for these numbers, so you type in what the profile shows: followers, total likes, and average views, likes, comments and shares from the last 12 videos. Add the follower count from 30 days ago and how many videos a week the account posts. The audit adds up four parts:",
      ],
      table: {
        head: ["Part", "Points", "Full marks at"],
        rows: [
          ["Engagement: (likes + comments + shares) / views", "30", "9% or more"],
          ["Reach: average views / followers", "25", "50% or more"],
          ["Authenticity: 100 minus the fake follower suspicion score", "25", "No red flags"],
          ["Growth in 30 days", "10", "+8% or more"],
          ["Consistency: videos a week", "10", "3 or more"],
        ],
      },
      after: [
        "Engagement and reach grow in a straight line up to their cap. Growth scores zero at a 2% loss or worse. If you leave the 30-day figure blank, growth gets 5 of 10. Consistency gives 6 points for 1 to 3 videos a week, 3 for fewer than 1, and 0 if the field is blank or zero. Grades: A from 85, B from 70, C from 55, D from 40, F below.",
      ],
    },
    {
      h: "How is a TikTok audit score worked out?",
      p: [
        "A TikTok account with 100,000 followers, 6% engagement by views and views at 30% of followers scores 71 of 100, a B. Here are the numbers: the account has 100,000 followers and 2.5 million total likes. The videos average 30,000 views, 1,600 likes, 40 comments and 160 shares. The account grew 3% in 30 days and posts twice a week.",
      ],
      list: [
        "<b>Engagement:</b> 1,800 / 30,000 is 6%, two thirds of 9%, so 20 of 30.",
        "<b>Reach:</b> views are 30% of followers, 60% of the target, so 15 of 25.",
        "<b>Authenticity:</b> no flags (views are 30% of followers, total likes are 25 per follower, comments are 2.5% of likes and likes are 5.3% of views), so 25 of 25.",
        "<b>Growth:</b> +3% is halfway from -2% to +8%, so 5 of 10. <b>Consistency:</b> 2 a week, so 6 of 10.",
      ],
      after: [
        "Total: 71, a B. The quickest gains are reach and posting a third video each week. The authenticity flags come from the <a href=\"../tiktok-fake-follower-checker/\">TikTok fake follower estimator</a>, and any that fire are listed under the score.",
      ],
    },
    {
      h: "What can a TikTok audit from public numbers not tell you?",
      p: [
        "A TikTok audit from public numbers cannot see watch time, audience countries or who the followers are. One viral video in the last 12 can lift engagement and reach, so average a full set of recent videos. Before a deal, ask the creator for analytics screenshots. To weigh two creators against each other, use <a href=\"../tiktok-account-comparison/\">compare TikTok accounts</a>. For how typical rates change with account size, see <a href=\"../../blog/tiktok-engagement-rate-benchmarks/\">TikTok engagement rate benchmarks</a>.",
      ],
    },
  ],
  faq: [
    ["What is a good TikTok audit score?", "A good TikTok audit score is 70 or more (grade B), which means the account is strong on most parts. 85 or more is an A. Under 40 means several parts are weak. The bars show which."],
    ["Why does growth count for only 10 points?", "Growth counts for only 10 points because follower growth can be bought or come from one lucky video. Engagement, reach and authenticity say more about what a brand gets, so they carry 80 of the 100 points."],
    ["Where do I find the follower count from 30 days ago?", "For your own account, the follower count from 30 days ago is in the follower figures of your TikTok analytics. For someone else's, note the count today and check again later. If you leave it blank, the audit gives a neutral 5 of 10 for growth."],
    ["Why does the audit measure engagement by views, not followers?", "The TikTok audit divides likes, comments and shares by views because TikTok's For You feed shows videos to people who do not follow the account, so views are the audience that actually saw each video. Engagement by views shows how viewers responded; reach (views per follower) is scored separately."],
    ["How is the audit different from the TikTok fake follower estimator?", "The TikTok fake follower estimator gives only a suspicion score for bought followers or likes. The audit uses that score as its 25-point authenticity part and adds engagement, reach, growth and consistency for a full health check."],
  ],
};
