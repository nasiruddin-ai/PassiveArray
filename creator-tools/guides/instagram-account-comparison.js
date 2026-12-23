// Guide and FAQ for /creator-tools/instagram-account-comparison/. Merged into tools.js by build-tools.js.
// Matches COMPUTE["instagram-account-comparison"], manualCompare(), compareTable() and igER() in public/shared.js:
// highest value leads on every row except Following (no leader); ties mark no leader; Account C appears only when filled in.
// Tier averages match IG_TIERS; the 0.3 comments-per-100-likes flag matches igFakeScore(); ratio labels match ratioLabel().
// Worked example (Accounts A, B, C) computed with the same formulas and fmt()/pct() rounding.
module.exports = {
  seoTitle: "Compare Instagram Accounts Side by Side | Passive Array",
  seoDescription: "Compare two or three Instagram accounts side by side on followers, ratio, engagement rate, like rate and comments. Free, no sign-up, from numbers you type.",
  guideUpdated: "December 2026",
  guide: [
    {
      h: "What does the Compare Instagram Accounts tool show?",
      p: [
        "Compare Instagram Accounts is a free Passive Array tool, with no sign-up, that puts two or three Instagram accounts side by side in one table of nine rows, built from the numbers you copy off each profile. The leader on each row is shown in green, so you can see at a glance which account has the most followers, the highest engagement rate or the most comments for its likes.",
      ],
      table: {
        head: ["Row", "How it is worked out", "What it tells you"],
        rows: [
          ["Followers, following, posts", "As typed", "Account size and how much it has posted"],
          ["Follower to following ratio", "Followers / following", "Whether the account grew by being followed or by following back"],
          ["Average likes, average comments", "As typed", "Typical response to one post"],
          ["Engagement rate", "(Average likes + average comments) / followers x 100", "How much of the audience reacts to a post"],
          ["Like rate", "Average likes / followers x 100", "Engagement rate without comments"],
          ["Comments per 100 likes", "Average comments / average likes x 100", "How many of the people who liked a post also wrote something"],
        ],
      },
      after: [
        "The highest value leads on every row except Following, which gets no leader, because following more people is not better or worse on its own. If two accounts tie for the top, no leader is marked on that row. The tool declares no overall winner: a brand that wants reach may care most about followers, while one that wants conversation may care most about comments per 100 likes.",
      ],
    },
    {
      h: "How do you compare two Instagram accounts?",
      p: ["To compare two Instagram accounts, copy five numbers from each profile into the tool:"],
      ordered: true,
      list: [
        "Open each profile and note the followers, following and post count shown under the name.",
        "Work out the average likes and average comments over the last 12 posts. Leave out any post that was clearly boosted.",
        "Type the numbers in for Account A and Account B. Add Account C only if you need it; it appears in the table once you fill in any of its fields.",
        "Add each @username so the columns are labelled. If you leave it blank, the column is called Account A, B or C.",
      ],
      after: ["Instagram has no free public API for these numbers, so the tool cannot fetch them. It compares exactly what you enter, and nothing leaves your browser."],
    },
    {
      h: "Example: three Instagram accounts compared",
      p: ["Three accounts of different sizes, with averages taken over their last 12 posts, give this table (leaders in bold):"],
      table: {
        head: ["Row", "Account A", "Account B", "Account C"],
        rows: [
          ["Followers", "8,000", "45,000", "<b>120,000</b>"],
          ["Following", "600", "1,200", "300"],
          ["Posts", "210", "520", "<b>900</b>"],
          ["Follower to following ratio", "13.3", "37.5", "<b>400</b>"],
          ["Average likes", "290", "1,050", "<b>1,400</b>"],
          ["Average comments", "14", "<b>38</b>", "3"],
          ["Engagement rate", "<b>3.8%</b>", "2.42%", "1.17%"],
          ["Like rate", "<b>3.62%</b>", "2.33%", "1.17%"],
          ["Comments per 100 likes", "<b>4.8</b>", "3.6", "0.2"],
        ],
      },
      after: [
        "Account A leads on engagement rate, but 3.8% is just under the 4.0% typical for an account under 10,000 followers. Account B's 2.42% is above the 2.0% typical for its tier, so it is the strongest performer for its size. Account C leads on reach, but its 1.17% engagement rate is below the 1.4% typical for its tier, and 0.2 comments per 100 likes is under the 0.3 that the <a href=\"../instagram-fake-follower-checker/\">Instagram fake follower checker</a> flags as a pattern seen with bought likes.",
      ],
    },
    {
      h: "How do you read an Instagram account comparison fairly?",
      p: ["Read each row against the account's size, not against the other columns alone. Engagement rate falls as accounts grow, so a 50,000-follower account will usually trail a 5,000-follower one. The typical engagement rate for each follower tier, as used across Passive Array's Instagram tools, is:"],
      table: {
        head: ["Follower tier", "Typical engagement rate"],
        rows: [
          ["Nano (under 10K)", "4.0%"],
          ["Micro (10K to 100K)", "2.0%"],
          ["Mid (100K to 500K)", "1.4%"],
          ["Macro (500K to 1M)", "1.1%"],
          ["Mega (over 1M)", "0.8%"],
        ],
      },
      list: [
        "<b>Check each account against its own tier</b> with the <a href=\"../instagram-engagement-rate-benchmark/\">Instagram engagement rate benchmark</a>.",
        "<b>Watch comments per 100 likes.</b> A figure under 0.3 can point to bought likes. Run a doubtful account through the fake follower checker.",
        "<b>Read the follower to following ratio with care.</b> Passive Array's <a href=\"../instagram-follower-to-following-ratio/\">follower to following ratio checker</a> labels 10 or more an established creator and under 1 a follow-back pattern.",
        "<b>Use the same window for everyone.</b> Averages over the last 12 posts for one account and the last 3 for another are not comparable.",
      ],
      after: ["For a single account in more depth, the <a href=\"../instagram-audit/\">Instagram audit</a> scores it from 0 to 100, and the guide on <a href=\"../../blog/how-to-vet-an-influencer-before-you-pay/\">how to vet an influencer before you pay</a> covers the checks a brand should run before a deal."],
    },
    {
      h: "What are the limits of comparing Instagram accounts from public numbers?",
      p: [
        "Compare Instagram Accounts only sees what you type, and the public numbers on a profile leave out much of what drives results.",
      ],
      list: [
        "<b>Hidden like counts.</b> Since Meta's announcement of May 26, 2021, anyone on Instagram can hide the like counts on their posts. For an account that does, you cannot work out average likes from the profile; ask the creator for screenshots from Instagram Insights instead.",
        "<b>No reach, views, saves or shares.</b> Those numbers are visible only to the account owner in Insights, so the comparison cannot show how far a post travelled beyond the followers.",
        "<b>A snapshot, not a trend.</b> The table compares the numbers on one day. For growth over time, note the same five numbers on the same day each month and compare the months.",
        "<b>Averages hide outliers.</b> One viral post can lift the average likes of a small account for months. Look at the last 12 posts one by one before drawing conclusions.",
      ],
    },
  ],
  faq: [
    ["Can I compare more than three Instagram accounts?", "Not in one table. Compare three, note the leader on the rows that matter to you, then swap the weaker accounts out."],
    ["Why doesn't the tool fetch the numbers for me?", "Instagram does not offer a free public API for follower counts and post stats. Rather than scrape profiles, the tool works from numbers you copy in."],
    ["Which row matters most when choosing an Instagram influencer?", "Engagement rate, checked against the account's follower tier, matters most when choosing an Instagram influencer. Followers alone tell you little. For pricing, the <a href=\"../instagram-pricing-calculator/\">Instagram pricing calculator</a> turns followers and engagement into a rate."],
    ["Is comments per 100 likes the same as comment rate?", "Yes. Comments per 100 likes is the number of comments for every 100 likes. A higher figure means more of the people who liked a post also wrote something."],
    ["Can I compare Instagram accounts with a competitor's numbers in Instagram Insights?", "No. Instagram Insights shows detailed numbers only for your own professional account. To compare yourself with a competitor, use the public numbers on both profiles in this tool."],
  ],
};
