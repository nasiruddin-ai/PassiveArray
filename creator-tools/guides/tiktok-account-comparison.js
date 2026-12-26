// Guide and FAQ for /creator-tools/tiktok-account-comparison/. Merged into tools.js by build-tools.js.
// Metrics match COMPUTE["tiktok-account-comparison"], manualCompare() and compareTable() in public/shared.js.
// Every row marks a leader (highest value); ties get no leader. Account C appears once any of its number fields is filled in.
// Benchmark bands match ttGradeViews(), COMPUTE["tiktok-likes-to-followers-ratio"], ttFakeScore() and COMPUTE["tiktok-audit"].
// Worked example (Accounts A, B, C) computed with the same formulas and fmt()/pct() rounding; prices from COMPUTE["tiktok-pricing-calculator"].
module.exports = {
  seoTitle: "Compare TikTok Accounts Side by Side, Free | Passive Array",
  seoDescription: "Compare two or three TikTok accounts on views per follower, engagement by views, share rate and likes per follower. Free, no sign-up, leader marked per row.",
  guideUpdated: "December 2026",
  guide: [
    {
      h: "What does the Compare TikTok Accounts tool show?",
      p: [
        "Compare TikTok Accounts is a free Passive Array tool, with no sign-up, that puts two or three TikTok accounts side by side in one table of seven rows, built from the numbers you copy off each profile and its recent videos. The highest value on each row is shown in green, so you can see at a glance which account reaches the most people per video and which one gets the strongest reaction.",
      ],
      table: {
        head: ["Row", "How it is worked out", "What it tells you"],
        rows: [
          ["Followers", "As typed", "Audience size, but not reach"],
          ["Total likes", "As typed, from the profile", "Lifetime popularity of all the account's videos"],
          ["Likes per follower", "Total likes / followers", "Whether the audience was earned by content"],
          ["Average views", "As typed", "What a typical video reaches"],
          ["Views per follower", "Average views / followers x 100", "How far videos travel compared with the follower count"],
          ["Engagement by views", "(Average likes + comments + shares) / average views x 100", "How strongly viewers react to a video"],
          ["Share rate", "Average shares / average views x 100, to three decimals", "How often viewers pass a video on"],
        ],
      },
      after: [
        "Every row marks the highest value as the leader, including followers. If two accounts tie for the top, no leader is marked on that row. The tool declares no overall winner, because on TikTok the For You feed decides who sees each video, so the follower count says less about a sponsored video's reach than average views and engagement by views do.",
      ],
    },
    {
      h: "How do you compare two TikTok accounts?",
      p: ["To compare two TikTok accounts, copy six numbers for each one into the tool:"],
      ordered: true,
      list: [
        "Open each profile and note the followers and the total likes shown at the top.",
        "Work out the average views, likes, comments and shares over the account's last 12 videos. Skip pinned videos, which can be months old.",
        "Type the numbers in for Account A and Account B. Account C is optional; it appears in the table once you fill in any of its number fields.",
        "Add each @username so the columns are labelled. If you leave it blank, the column is called Account A, B or C.",
        "Press compare. The leader on each row turns green.",
      ],
      after: ["TikTok offers no free public API that lets an outside website read another account's video stats, so the tool cannot fetch them. It compares exactly what you enter. The maths runs in your browser, and nothing is stored."],
    },
    {
      h: "Example: three TikTok accounts compared",
      p: ["Three accounts of different sizes, with averages taken over their last 12 videos, give this table (leaders in bold):"],
      table: {
        head: ["Row", "Account A", "Account B", "Account C"],
        rows: [
          ["Followers", "25,000", "140,000", "<b>600,000</b>"],
          ["Total likes", "900,000", "3,100,000", "<b>4,200,000</b>"],
          ["Likes per follower", "<b>36</b>", "22.1", "7"],
          ["Average views", "18,000", "<b>35,000</b>", "22,000"],
          ["Views per follower", "<b>72%</b>", "25%", "4%"],
          ["Engagement by views", "<b>9.44%</b>", "7.33%", "4.24%"],
          ["Share rate", "<b>0.333%</b>", "0.314%", "0.091%"],
        ],
      },
      after: [
        "Account C leads on size, but its videos reach views equal to only 4% of its followers. The <a href=\"../tiktok-fake-follower-checker/\">TikTok fake follower estimator</a> treats average views under 5% of followers as its strongest warning sign, and C's 4.24% engagement by views grades Below average. Account B leads on average views, which is what a brand buys with a sponsored video. Account A is the smallest, yet leads on four rows, and its 9.44% engagement by views grades Good.",
        "In the <a href=\"../tiktok-pricing-calculator/\">TikTok pricing calculator</a>, the same numbers price one sponsored video at $366 to $733 for Account B, $243 to $486 for Account A and $154 to $308 for Account C, even though C has more than four times B's followers.",
      ],
    },
    {
      h: "How do you read a TikTok account comparison fairly?",
      p: ["Read each row against a benchmark, not only against the other columns. Passive Array's TikTok tools share these working scales for creator accounts; TikTok itself publishes no benchmarks:"],
      table: {
        head: ["Row", "Low", "Typical", "Strong"],
        rows: [
          ["Engagement by views", "Under 3% is Low; 3% to 5% is Below average", "5% to 9% is Average", "9% to 12% is Good; over 12% is Excellent"],
          ["Likes per follower", "Under 5", "5 to 10 is Average; 10 to 40 is Healthy", "40 or more points to past viral videos"],
          ["Views per follower", "Under 5% is the strongest fake-follower signal; under 15% adds to the suspicion score", "15% to 50%", "50% or more earns full reach points in the TikTok account audit"],
        ],
      },
      list: [
        "<b>Brand accounts score lower than creators.</b> Socialinsider's TikTok benchmarks put the average engagement rate by views for brand accounts at 3.90% in Q3 2026, with saves included in the formula. Compare a brand account with other brands, not with creators.",
        "<b>Use the same window for everyone.</b> An average over the last 12 videos for one account and the last 3 for another is not comparable.",
        "<b>Check the extremes.</b> Total likes under 3 per follower also adds to the fake-follower score, so a large account with few likes per follower deserves a closer look.",
      ],
      after: ["To check one row on its own, use the <a href=\"../tiktok-engagement-rate-calculator/\">TikTok engagement rate calculator</a> or the <a href=\"../tiktok-likes-to-followers-ratio/\">TikTok likes to followers ratio</a> tool."],
    },
    {
      h: "Which TikTok account is the better pick for a sponsorship?",
      p: ["For a sponsorship, the better TikTok account is usually the one that leads on average views and engagement by views, not the one with the most followers. Average views show what a typical sponsored video is likely to reach, and engagement by views shows whether viewers react to it."],
      list: [
        "<b>An account that leads on views per follower and engagement</b> is reaching and moving people, even if it is smaller.",
        "<b>An account with the most followers but the lowest views per follower</b> needs checking with the <a href=\"../tiktok-fake-follower-checker/\">TikTok fake follower estimator</a> before any deal.",
        "<b>To score one account in depth</b>, run the <a href=\"../tiktok-audit/\">TikTok account audit</a>, which gives a 0 to 100 audience quality score.",
        "<b>To turn average views into a price</b>, use the <a href=\"../tiktok-pricing-calculator/\">TikTok pricing calculator</a>.",
      ],
      after: ["The guide on <a href=\"../../blog/how-to-vet-an-influencer-before-you-pay/\">how to vet an influencer before you pay</a> covers the checks a brand should run next, such as audience country and past brand work."],
    },
    {
      h: "What are the limits of comparing TikTok accounts from public numbers?",
      p: ["Compare TikTok Accounts only sees what you type, and a TikTok profile leaves out much of what decides a campaign's result:"],
      list: [
        "<b>No audience data.</b> Audience country, age and gender sit in the creator's own TikTok Analytics. Ask for screenshots before a deal.",
        "<b>No watch time or completion rate.</b> A view counts the moment a video starts, so two accounts with the same views can hold attention very differently.",
        "<b>Averages hide outliers.</b> One viral video can lift an average for months. The <a href=\"../tiktok-average-views-calculator/\">TikTok average views calculator</a> gives the median, which one hit cannot inflate.",
        "<b>Saves are left out.</b> Engagement by views counts likes, comments and shares. Studies that add saves, such as Socialinsider's, come out slightly higher.",
        "<b>A snapshot, not a trend.</b> The table compares the numbers on one day. For growth over time, note the same numbers on the same day each month.",
      ],
    },
  ],
  faq: [
    ["Can I compare more than three TikTok accounts?", "Not in one table. Compare TikTok Accounts takes two or three accounts. To shortlist more, compare in groups of three and carry the leaders forward."],
    ["Which number matters most when comparing TikTok creators?", "For sponsorships, average views and engagement by views matter most when comparing TikTok creators. Average views show what a typical video reaches, and engagement by views shows how people react. Followers matter less on TikTok than on Instagram, because the For You feed decides reach."],
    ["Why doesn't the tool fetch the numbers for me?", "TikTok offers no free public API that lets an outside website read another account's video stats. Rather than scrape profiles, the tool works from the numbers you copy in."],
    ["Why is the share rate shown with three decimals?", "Shares are usually a small fraction of views, so small differences matter. Three decimals keep two close accounts from looking identical: 0.333% and 0.314% would both round to 0.3%."],
    ["Can a smaller TikTok account beat a bigger one?", "Yes. A smaller TikTok account often leads on views per follower and engagement by views, and sometimes on average views too. In the worked example above, a 25,000-follower account leads on four of seven rows against accounts with 140,000 and 600,000 followers."],
    ["Does the tool save the accounts I compare?", "No. The maths runs in your browser and nothing is stored. Note your numbers if you want to compare again later."],
  ],
};
