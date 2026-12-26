// Guide and FAQ for /creator-tools/instagram-audit/. Merged into tools.js by build-tools.js.
// Weights match COMPUTE["instagram-audit"], igFakeScore() and letter() in public/shared.js:
// engagement 35 = clamp(ER / (tier avg x 1.25), 0, 1); authenticity 25 = (100 - suspicion score) / 100;
// growth 20 = clamp((growth% + 2) / 7, 0, 1), 10 points when no 30-day figure; consistency 20 at 3-7 posts/week,
// 16 above 7, 12 at 1 to under 3, 6 above 0 and under 1, 0 at none. Grades A 85, B 70, C 55, D 40.
// Tier averages match IG_TIERS. Worked example recomputed with the real COMPUTE function: 23 + 25 + 18 + 12 = 78, grade B.
// Hidden like counts: Meta announcement of May 26, 2021 (same source as the instagram-account-comparison guide).
module.exports = {
  seoTitle: "Instagram Audit: Free Account Health Score | Passive Array",
  seoDescription: "Audit any Instagram account for free. Get a 0-100 audience quality score from engagement, authenticity, growth and posting pace, with every point explained.",
  guideUpdated: "December 2026",
  guide: [
    {
      h: "What does the Instagram Account Audit score?",
      p: ["Instagram Account Audit is a free Passive Array tool, with no sign-up, that gives an Instagram account one audience quality score out of 100 and a letter grade from A to F. The score is built from four parts, and each part has a bar on the result showing the raw figure behind it, so you can see exactly where points were lost."],
      table: {
        head: ["Part", "Points", "What is measured", "Full marks at"],
        rows: [
          ["Engagement", "35", "(Average likes + comments) / followers x 100, against the typical rate for the account's size", "1.25 times the tier's typical rate"],
          ["Authenticity", "25", "The suspicion score from the fake follower checks, turned around", "No red flags"],
          ["Growth", "20", "Follower change over the last 30 days", "5% or more"],
          ["Consistency", "20", "Posts per week", "3 to 7 a week"],
        ],
      },
      after: [
        "Instagram has no free public API for these numbers, so the audit works from what you type: the five profile numbers, the follower count 30 days ago and how often the account posts. Creators use it on their own account, and brands use it to check a creator before a deal.",
      ],
    },
    {
      h: "How is each part of the Instagram audit score worked out?",
      p: ["Each part of the Instagram audit score follows a fixed rule, shown here exactly as the tool applies it:"],
      list: [
        "<b>Engagement (35 points).</b> Points rise in a straight line up to 1.25 times the typical engagement rate for the account's follower tier, which is the line between Average and Good on the <a href=\"../instagram-engagement-rate-benchmark/\">Instagram engagement rate benchmark</a>.",
        "<b>Authenticity (25 points).</b> The <a href=\"../instagram-fake-follower-checker/\">Instagram fake follower checker</a> gives a suspicion score from 0 to 100. The audit gives the matching share of 25 points: a suspicion score of 0 earns all 25, and a score of 40 earns 15. Each flag that fired is listed under the bars.",
        "<b>Growth (20 points).</b> Growth of 5% or more in 30 days earns all 20 points. Points fall in a straight line to zero at a 2% loss, so flat growth (0%) earns about 6 points. If you leave the 30-day figure blank, growth scores a neutral 10.",
        "<b>Consistency (20 points).</b> 3 to 7 posts a week earns 20. More than 7 earns 16. 1 to under 3 earns 12. Under 1 a week earns 6. None earns 0.",
      ],
      table: {
        head: ["Follower tier", "Typical engagement rate", "Full engagement marks at"],
        rows: [
          ["Nano (under 10K)", "4.0%", "5.0%"],
          ["Micro (10K to 100K)", "2.0%", "2.5%"],
          ["Mid (100K to 500K)", "1.4%", "1.75%"],
          ["Macro (500K to 1M)", "1.1%", "1.375%"],
          ["Mega (over 1M)", "0.8%", "1.0%"],
        ],
      },
      after: ["The typical rates are the figures used across Passive Array's Instagram tools, not an Instagram statistic."],
    },
    {
      h: "Example: auditing a 25,000-follower Instagram account",
      p: ["The account follows 800 people, has 340 posts, and its recent posts average 400 likes and 10 comments. It had 24,000 followers 30 days ago and posts twice a week. The audit scores it like this:"],
      table: {
        head: ["Part", "Working", "Points"],
        rows: [
          ["Engagement", "410 / 25,000 = 1.64%; full marks need 1.25 x 2.0% = 2.5%; 1.64 / 2.5 x 35", "23 of 35"],
          ["Authenticity", "Engagement is above 70% of typical, comments are 2.5% of likes, following is low, posts are plenty: no flags", "25 of 25"],
          ["Growth", "24,000 to 25,000 is +4.2%; (4.2 + 2) / 7 x 20", "18 of 20"],
          ["Consistency", "2 posts a week", "12 of 20"],
          ["Total", "", "78, grade B"],
        ],
      },
      after: [
        "The quickest gain for this account is posting one more time a week, which would add 8 points and lift the score to 86, an A. The next is lifting engagement toward 2.5%. The article on <a href=\"../../blog/instagram-engagement-rate-by-follower-count/\">Instagram engagement rate by follower count</a> covers what tends to move the rate.",
      ],
    },
    {
      h: "How do you read an Instagram audit score?",
      p: ["Read the Instagram audit score as a letter grade first, then look at the lowest bar, because the lowest bar is where the next points are."],
      table: {
        head: ["Score", "Grade"],
        rows: [["85 to 100", "A"], ["70 to 84", "B"], ["55 to 69", "C"], ["40 to 54", "D"], ["Under 40", "F"]],
      },
      after: ["On the result, A and B grades are styled as good, C as neutral, D as a warning and F as poor. The grade says how much is wrong; the bars say where. To put two or three accounts side by side instead of scoring one, use <a href=\"../instagram-account-comparison/\">compare Instagram accounts</a>. For a ranked action plan from the same numbers, try the <a href=\"../instagram-growth-advisor/\">Instagram growth advisor</a>."],
    },
    {
      h: "Where do you find each number in the Instagram app?",
      p: ["Every number the Instagram audit needs is on the profile or in Instagram Insights:"],
      list: [
        "<b>Followers, following and posts:</b> at the top of the profile.",
        "<b>Average likes and comments:</b> add up the counts on the last 12 posts and divide by the number of posts. On your own professional account, each post's <b>View insights</b> shows them, including likes you have hidden.",
        "<b>Followers 30 days ago:</b> for your own account, Insights in the Professional dashboard shows follower change over recent periods. For someone else's account, use a figure you noted a month ago, or a third-party tracker if it covers the account.",
        "<b>Posts per week:</b> count the posts in the last four weeks on the profile grid and divide by four. Count reels and carousels; skip stories.",
      ],
      after: ["These locations were last checked in October 2026. Instagram moves menus from time to time, so check the app if a label has changed."],
    },
    {
      h: "What are the limits of an Instagram account audit from public numbers?",
      p: ["Instagram Account Audit scores only the numbers you type, so several things that drive results on Instagram are outside the score:"],
      list: [
        "<b>Hidden like counts.</b> Since Meta's announcement of May 26, 2021, anyone on Instagram can hide the like counts on their posts. For an account that does, ask the creator for average likes from Insights.",
        "<b>Reach, saves, shares and audience location.</b> Only the account owner sees them. A brand should ask for an Insights screenshot alongside the score.",
        "<b>Content quality and fit.</b> A high score says the audience is real and active. It does not say the audience matches your product.",
        "<b>Sources of growth.</b> A giveaway can push growth to full marks and then lower engagement for weeks. Read the growth bar next to the engagement bar.",
        "<b>Not Instagram's own score.</b> Instagram publishes no account score. The audit is Passive Array's formula, and every weight is shown on this page.",
      ],
    },
  ],
  faq: [
    ["How do I audit my Instagram account for free?", "Type your followers, following, posts, average likes and comments, your follower count 30 days ago and your posts per week into Instagram Account Audit. You get a score out of 100 with four bars showing where you gained and lost points. No login is needed."],
    ["What is a good Instagram audit score?", "A good Instagram audit score is 70 or more, a B, which means most parts are healthy. 85 or more is an A. Under 40 is an F and usually means weak engagement plus one or more fake follower flags."],
    ["How often should I post on Instagram to get full consistency points?", "3 to 7 posts a week earns all 20 consistency points. Posting more than 7 still earns 16 of 20. The audit counts feed posts, reels and carousels, not stories."],
    ["What if I do not know the follower count from 30 days ago?", "Leave it blank. Growth then scores a neutral 10 of 20, so the total is not skewed. Note today's count and run the audit again in a month for a real figure."],
    ["Can a brand use the Instagram audit to vet an influencer?", "Yes, as a first pass. Pair the score with the checklist in <a href=\"../../blog/how-to-vet-an-influencer-before-you-pay/\">how to vet an influencer before you pay</a>, and ask the creator for reach and audience screenshots from Insights."],
  ],
};
