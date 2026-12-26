// Guide and FAQ for /creator-tools/instagram-follower-to-following-ratio/. Merged into tools.js by build-tools.js.
// Labels match ratioLabel() and COMPUTE["instagram-follower-to-following-ratio"] in public/shared.js:
// ratio = followers / following; 10+ Established creator, 2 to 10 Growing account, 1 to 2 Balanced, under 1 Follow-back pattern.
module.exports = {
  seoTitle: "Instagram Follower to Following Ratio Calculator | Passive Array",
  seoDescription: "Work out any Instagram account's follower to following ratio and what it says about how the account grew. Free, no sign-up, from two numbers you type in.",
  guideUpdated: "December 2026",
  guide: [
    {
      h: "How do you calculate the Instagram follower to following ratio?",
      p: [
        "Calculate the Instagram follower to following ratio by dividing the account's followers by the number of accounts it follows. In the free Passive Array calculator, open the profile and copy the two numbers under the name: <b>Followers</b> and <b>Following</b>. Type them in above. Instagram has no free public API for these figures, so the calculator works only from what you enter. Nothing is looked up, nothing is stored, and no account is needed.",
        "The formula is one division: <b>ratio = followers / following</b>. An account with 12,000 followers that follows 600 people has a ratio of 20 : 1: the account has 20 followers for every account it follows.",
        "If the following count is 0, there is nothing to divide by, so the ratio shows n/a and the reading says the account follows no one.",
      ],
    },
    {
      h: "What is a good follower to following ratio?",
      p: ["A follower to following ratio of 10 or more reads as an established creator, 2 to 10 as a growing account, 1 to 2 as balanced, and under 1 as a follow-back pattern. The calculator puts every result into one of these four bands:"],
      table: {
        head: ["Ratio", "Label", "What it usually means"],
        rows: [
          ["10 or more", "Established creator", "People follow the account for its content, not because it followed them first."],
          ["2 to under 10", "Growing account", "Healthy for an account still building an audience."],
          ["1 to under 2", "Balanced", "Normal for a personal account that follows friends back."],
          ["Under 1", "Follow-back pattern", "Follows more accounts than follow it. Common for new accounts and for follow-for-follow growth."],
        ],
      },
      after: [
        "No single ratio is \"good\" for every account: a personal account at 1 : 1 is perfectly normal. The ratio matters most when you are judging a creator for a brand deal, where a low ratio on a large account is worth a closer look.",
      ],
    },
    {
      h: "What can the follower to following ratio not tell you?",
      p: ["The follower to following ratio cannot prove fake followers, measure engagement or show past mass unfollowing:"],
      list: [
        "<b>The ratio is not proof of fake followers.</b> Bought followers do not follow anyone back, so they can push the ratio up, not down. Use the <a href=\"../instagram-fake-follower-checker/\">fake follower checker</a> for a fuller check, and read <a href=\"../../blog/how-to-spot-fake-followers/\">how to spot fake followers</a>.",
        "<b>The ratio says nothing about engagement.</b> An account with a ratio of 50 can still have an audience that never likes or comments. Pair the ratio with the <a href=\"../instagram-engagement-rate-calculator/\">engagement rate calculator</a>.",
        "<b>Accounts unfollow in waves.</b> Someone who followed thousands of accounts to grow, then unfollowed them, can show a high ratio today. Watch for a high ratio alongside very low likes.",
      ],
      after: ["To see the ratio next to engagement and like rate for several accounts at once, use <a href=\"../instagram-account-comparison/\">compare Instagram accounts</a>."],
    },
  ],
  faq: [
    ["What does a follower to following ratio under 1 mean?", "A ratio under 1 means the account follows more people than follow it. That is normal for a new account. On an account with tens of thousands of followers, it often points to follow-for-follow growth, where accounts follow others hoping to be followed back."],
    ["Does following a lot of people hurt my Instagram account?", "Instagram does not publish the follower to following ratio as a ranking signal, so there is no evidence that following many people hurts reach. The ratio matters more to people: brands and visitors read a low ratio as a sign the audience was traded rather than earned."],
    ["Can I check someone else's ratio?", "You can check anyone's follower to following ratio, because both numbers are public on any profile you can view. Type them in and the calculator does the rest; it does not log in to Instagram or contact the account."],
    ["How many accounts can you follow on Instagram?", "Instagram limits the number of accounts you can follow to 7,500, a cap its Help Center says exists to help reduce spam. The limit applies to accounts you follow, not to your followers, so an account with more than 75,000 followers has a ratio above 10 : 1 unless it followed more than 7,500 accounts before the cap was introduced."],
    ["Does this tool work for X (Twitter) too?", "The same formula and bands are used on the <a href=\"../x-follower-to-following-ratio/\">X follower to following ratio</a> tool."],
  ],
};
