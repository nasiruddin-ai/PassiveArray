// Guide and FAQ for /creator-tools/x-follower-to-following-ratio/. Merged into tools.js by build-tools.js.
// Numbers match COMPUTE["x-follower-to-following-ratio"] (shared with Instagram) and ratioLabel() in public/shared.js:
// ratio = followers / following; 10+ established creator, 2-10 growing account, 1-2 balanced, under 1 follow-back pattern.
// X follow limits: help.x.com/en/using-x/x-follow-limit (400 follows a day; past 5,000 following, limits based on each
// account's follower to following ratio). TweepCred: twitter/the-algorithm (March 2023), tweepcred/Reputation.scala,
// adjustReputationsPostCalculation: following > 2,500 and (1 + following) / (1 + followers) > 0.6 reduces the score.
module.exports = {
  seoTitle: "X Follower to Following Ratio Calculator, Free | Passive Array",
  seoDescription: "Work out the follower to following ratio of any X (Twitter) account and see what it signals. Free, no sign-up: enter two numbers for a plain reading.",
  guideUpdated: "December 2026",
  guide: [
    {
      h: "How do you calculate the follower to following ratio on X?",
      p: [
        "Calculate the follower to following ratio on X (formerly Twitter) by dividing the account's followers by the number of accounts it follows. In the free Passive Array calculator, open the X profile, copy the two numbers under the bio, <b>Followers</b> and <b>Following</b>, and type them in above. The calculator does not connect to X, so it works on any public account, needs no sign-in, and stores nothing: the maths runs in your browser.",
        "<b>Ratio = followers / following</b>",
        "Example: an account with 18,000 followers that follows 900 accounts has a ratio of 20 : 1, which the calculator labels an established creator. If the following count is 0, there is nothing to divide by, so the ratio shows n/a and the reading says the account follows no one.",
      ],
    },
    {
      h: "What is a good follower to following ratio on X?",
      p: ["A follower to following ratio of 10 or more reads as an established creator on X, 2 to 10 as a growing account, 1 to 2 as balanced, and under 1 as a follow-back pattern. The calculator puts every result into one of these four bands:"],
      table: {
        head: ["Ratio", "Label", "Reading"],
        rows: [
          ["10 or more", "Established creator", "People follow this account for its content."],
          ["2 to under 10", "Growing account", "Healthy for an account still growing."],
          ["1 to under 2", "Balanced", "Normal for a personal account."],
          ["Under 1", "Follow-back pattern", "Follows more than it is followed. Common for new accounts or follow-for-follow growth."],
        ],
      },
      after: [
        "No single ratio is good for every X account. A personal account at 1 : 1 is normal, and someone who follows hundreds of accounts to read their feed will sit lower. The bands matter most when you judge a creator for a partnership, where a ratio under 1 on a large account is worth a closer look.",
      ],
    },
    {
      h: "Does X use the follower to following ratio?",
      p: [
        "X uses the follower to following ratio to limit following. As of December 2026, X's Help Center page \"About following on X\" says every account can follow up to 400 accounts a day, and that once an account follows 5,000 accounts, further follows are limited by a ratio calculated for each account from its followers and following. X does not publish that ratio, so an account with few followers can be stopped from following more until it gains followers.",
        "The ratio also appeared in ranking code. In the recommendation code Twitter published on GitHub in March 2023, the TweepCred reputation score is cut for accounts that follow more than 2,500 accounts and follow more than 0.6 times as many accounts as follow them, which is a follower to following ratio under about 1.7. By that rule, an account following 3,000 accounts with 4,000 followers (a ratio of 1.33) loses score, and one with 6,000 followers (a ratio of 2) does not.",
        "X has not said whether its current ranking still uses that 2023 rule. Treat the ratio as a signal X has used and people read on a profile, not as a confirmed ranking factor today.",
      ],
    },
    {
      h: "What can the follower to following ratio not tell you?",
      p: ["The follower to following ratio on X cannot prove fake followers, measure engagement or show past mass unfollowing:"],
      list: [
        "<b>The ratio is not proof of fake followers.</b> Bought followers do not need to be followed back, so they push the ratio up, not down. A high ratio can come from bought followers as easily as from strong posts. Our <a href=\"../../blog/how-to-spot-fake-followers/\">guide to spotting fake followers</a> covers the warning signs.",
        "<b>The ratio says nothing about engagement.</b> An account with a ratio of 50 can still have followers who never like, repost or reply. Average those numbers on recent posts, then put the account next to others in <a href=\"../x-account-comparison/\">compare X accounts</a>, which also shows engagement rate and reposts per 1,000 followers.",
        "<b>Accounts unfollow in waves.</b> An account that followed thousands of accounts to grow, then unfollowed them, can show a high ratio today. Watch for a high ratio alongside very low replies and reposts.",
      ],
      after: ["Checking Instagram as well? The <a href=\"../instagram-follower-to-following-ratio/\">Instagram follower to following ratio</a> uses the same formula and bands."],
    },
  ],
  faq: [
    ["How do I calculate my follower to following ratio on X?", "Divide your followers by the number of accounts you follow. 5,000 followers and 1,000 following is a ratio of 5, which the X follower to following ratio calculator labels a growing account."],
    ["Is a follower to following ratio under 1 bad on X?", "Not always. New accounts and people who follow widely to read their feed often sit under 1. A ratio under 1 becomes a warning sign on large accounts, where it suggests follow-for-follow growth, and once an account follows 5,000 accounts X limits further follows based on its ratio."],
    ["Does the follower to following ratio affect reach on X?", "X has not said that it does today. Twitter's 2023 open-source ranking code cut the TweepCred reputation score of accounts following more than 2,500 accounts with a ratio under about 1.7, but X has not confirmed whether current ranking still works that way."],
    ["How many accounts can you follow on X?", "X's Help Center says every account can follow up to 400 accounts a day. After an account follows 5,000 accounts, further follows are limited by a ratio X calculates for each account from its followers and following, so a smaller account may have to gain followers before it can follow more."],
    ["Should I unfollow accounts to improve my ratio?", "Only accounts you no longer want in your feed. Mass unfollowing lifts the ratio but not the quality of your audience, and people who check engagement will notice."],
    ["Does a high ratio mean an X account is influential?", "Not by itself. A high follower to following ratio shows that many people chose to follow the account, but not whether they still read or react to its posts. Check average likes, reposts and replies on recent posts before you judge influence."],
  ],
};
