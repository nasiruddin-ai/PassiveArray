// Guide and FAQ for /creator-tools/x-account-comparison/. Merged into tools.js by build-tools.js.
// Metrics match COMPUTE["x-account-comparison"], manualCompare() and compareTable() in public/shared.js.
// Following and Posts rows mark no leader (lead: false); every other row marks the highest value; ties get none.
// Account C appears once any of its number fields is filled in. Ratio labels match ratioLabel().
// Worked example (Accounts A, B, C) computed with the same formulas and fmt()/pct() rounding.
module.exports = {
  seoTitle: "Compare X (Twitter) Accounts Side by Side, Free | Passive Array",
  seoDescription: "Compare two or three X (Twitter) accounts on followers, ratio, engagement rate and reposts per 1,000 followers. Free, no sign-up, leader marked per row.",
  guideUpdated: "December 2026",
  guide: [
    {
      h: "What does the Compare X (Twitter) Accounts tool show?",
      p: ["Compare X (Twitter) Accounts is a free Passive Array tool, with no sign-up, that puts two or three X accounts side by side in one table of seven rows, built from the numbers you copy off each profile and its recent posts. The leader on each row is shown in green, so you can see at a glance whose posts get the strongest reaction for the size of the audience."],
      table: {
        head: ["Row", "How it is worked out", "Leader marked?"],
        rows: [
          ["Followers", "As typed", "Yes, highest"],
          ["Following", "As typed", "No"],
          ["Follower to following ratio", "Followers / following", "Yes, highest"],
          ["Posts", "As typed", "No"],
          ["Engagement rate", "(Average likes + reposts + replies per post) / followers x 100", "Yes, highest"],
          ["Reposts per 1,000 followers", "Average reposts / followers x 1,000", "Yes, highest"],
          ["Replies per 100 likes", "Average replies / average likes x 100", "Yes, highest"],
        ],
      },
      after: [
        "Following and post counts get no leader, because more is not better or worse on its own. When two accounts tie for the top of a row, no leader is marked. Reposts get their own row because reposting is how a post reaches people beyond the account's followers on X. Replies per 100 likes shows whether readers talk back or only tap like.",
      ],
    },
    {
      h: "How do you compare two X accounts?",
      p: ["To compare two X accounts, copy six numbers for each one into the tool:"],
      ordered: true,
      list: [
        "Open each profile and note the followers, following and post count.",
        "Work out the average likes, reposts and replies on the account's recent posts. Use the same number of posts for every account, and skip pinned posts and one-off viral hits.",
        "Type the numbers in for Account A and Account B. Account C is optional; it appears in the table once you fill in any of its number fields.",
        "Add each @username so the columns are labelled. If you leave it blank, the column is called Account A, B or C.",
        "Press compare. The leader on each row turns green.",
      ],
      after: ["X offers no free public API that lets an outside website read another account's post stats, so the tool cannot fetch them. It compares exactly what you enter. The maths runs in your browser, and nothing is stored."],
    },
    {
      h: "Example: three X accounts compared",
      p: ["Three accounts of different sizes, with averages taken over the same number of recent posts, give this table (leaders in bold):"],
      table: {
        head: ["Row", "Account A", "Account B", "Account C"],
        rows: [
          ["Followers", "4,200", "38,000", "<b>210,000</b>"],
          ["Following", "600", "1,100", "350"],
          ["Follower to following ratio", "7", "34.5", "<b>600</b>"],
          ["Posts", "1,900", "7,200", "15,000"],
          ["Engagement rate", "<b>2.43%</b>", "0.99%", "0.49%"],
          ["Reposts per 1,000 followers", "<b>2.14</b>", "0.74", "0.45"],
          ["Replies per 100 likes", "9.4", "<b>12.9</b>", "4.4"],
        ],
      },
      after: [
        "The averages behind the table are 85 likes, 9 reposts and 8 replies per post for Account A; 310, 28 and 40 for Account B; and 900, 95 and 40 for Account C. Account C leads on reach and ratio, but each post moves under half a percent of its followers. Account A, the smallest, leads on engagement rate and reposts. Account B starts the most conversation: almost 13 replies for every 100 likes.",
      ],
    },
    {
      h: "What is a good engagement rate on X?",
      p: [
        "A good engagement rate on X depends on the kind of account. Brand accounts sit far below individual creators: Rival IQ's 2026 Social Media Industry Benchmark Report (published by Quid, March 5, 2026) puts the median engagement rate for brands on X across all industries at 0.03%, with engagement divided by follower count.",
        "Individual creators with an active following usually run well above that. The 0.5% to 2% shown in the box above this guide is Passive Array's rough working range for creator accounts, not a published study, so use it as a guide rather than a pass mark. The fairest test is the one this tool runs: accounts of a similar size and type, measured with the same formula over the same number of posts.",
        "X also shows a view count under each post. X's Help Center says views count each time a logged-in person sees a post, a person can add more than one view, and embedded posts do not add views. This tool divides by followers, not views, so its rate is not the same as engagement by views.",
      ],
    },
    {
      h: "How do you read an X account comparison fairly?",
      p: ["Read an X account comparison against each account's size and habits, not only against the other columns:"],
      list: [
        "<b>Expect the biggest account to trail on engagement rate.</b> The rate is divided by followers, and a smaller share of a large audience sees and reacts to each post.",
        "<b>Look at reposts per 1,000 followers for reach.</b> An account that leads here is getting its posts in front of people who do not follow it.",
        "<b>Read the follower to following ratio with care.</b> The <a href=\"../x-follower-to-following-ratio/\">X follower to following ratio</a> tool labels 10 or more an established creator, 2 to 10 a growing account, 1 to 2 balanced and under 1 a follow-back pattern. X's Help Center says every account can follow up to 400 accounts a day, and that after following 5,000 accounts, further follows are limited by a ratio X sets for each account, so small accounts often sit near 1.",
        "<b>Question a high ratio with weak engagement.</b> Many followers who never like, repost or reply can point to bought followers. The guide to <a href=\"../../blog/how-to-spot-fake-followers/\">spotting fake followers</a> explains the signs.",
      ],
      after: ["Comparing creators across platforms? Use <a href=\"../tiktok-account-comparison/\">compare TikTok accounts</a> or <a href=\"../instagram-account-comparison/\">compare Instagram accounts</a>."],
    },
    {
      h: "What are the limits of comparing X accounts from public numbers?",
      p: ["Compare X (Twitter) Accounts only sees what you type, and an X profile leaves out much of what decides results:"],
      list: [
        "<b>No impressions, link clicks or profile visits.</b> Those sit in each account owner's own analytics.",
        "<b>Bookmarks and quotes are left out.</b> The engagement rate counts likes, reposts and replies only.",
        "<b>Averages hide outliers.</b> One viral post can lift an average for weeks. Leave it out, or look at the posts one by one.",
        "<b>The post count mixes formats.</b> The number on a profile is a lifetime total, so it says how active an account has been, not how well its posts do. That is why it gets no leader.",
        "<b>A snapshot, not a trend.</b> The table compares the numbers on one day. For growth over time, note the same numbers on the same day each month.",
      ],
    },
  ],
  faq: [
    ["How is engagement rate calculated on X?", "Compare X (Twitter) Accounts adds the average likes, reposts and replies per post, divides by followers and multiplies by 100. Views are not part of this formula."],
    ["Why does the bigger X account have a lower engagement rate?", "The engagement rate is divided by followers. As an X account grows, a smaller share of its followers sees and reacts to each post, so the rate usually falls."],
    ["Where do I find average likes, reposts and replies on X?", "Each X post shows its like, repost and reply counts underneath. Add up the counts on an account's recent posts, leaving out pinned posts and replies to others, then divide each total by the number of posts. Use the same number of posts for every account you compare."],
    ["What is a good engagement rate on X for a brand?", "For brand accounts, Rival IQ's 2026 benchmark puts the median engagement rate on X at 0.03% of followers across all industries. A brand above that is doing better than the typical brand; compare it with brands in its own industry for a closer read."],
    ["Can I compare more than three X accounts?", "Not in one table. Compare X (Twitter) Accounts takes two or three accounts. Compare in groups of three and carry the leaders forward."],
    ["Is comparing X accounts free, and is anything stored?", "Comparing X accounts is free, with no sign-up and no limit. The maths runs in your browser and nothing is saved."],
  ],
};
