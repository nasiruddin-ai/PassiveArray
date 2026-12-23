// Guide and FAQ for /creator-tools/instagram-engagement-rate-benchmark/. Merged into tools.js by build-tools.js.
// Numbers match COMPUTE["instagram-engagement-rate-benchmark"], IG_TIERS, tier() and grade() in public/shared.js:
// tier averages 4.0 / 2.0 / 1.4 / 1.1 / 0.8; table columns Low < 0.5x, Average 1x, Good 1.25x+, Excellent 1.6x+.
// Tier boundaries use followers < max, so exactly 10,000 is micro, 100,000 mid, 500,000 macro, 1,000,000 mega.
module.exports = {
  seoTitle: "Instagram Engagement Rate Benchmark by Followers | Passive Array",
  seoDescription: "Is your Instagram engagement rate good for your size? Enter followers and a rate to see it on the nano to mega benchmark table, graded Low to Excellent. Free.",
  guideUpdated: "December 2026",
  guide: [
    {
      h: "What does the Instagram Engagement Rate Benchmark tool do?",
      p: [
        "The free Instagram Engagement Rate Benchmark from Passive Array tells you whether an engagement rate is good for the account's size. Enter the follower count and the rate. The tool finds the account's tier (nano, micro, mid, macro or mega), grades the rate from Low to Excellent against that tier's typical figure, and shows the full benchmark table with your tier in bold.",
        "If you do not have a rate yet, work it out first with the <a href=\"../instagram-engagement-rate-calculator/\">Instagram engagement rate calculator</a> from followers, likes and comments.",
        "Instagram has no free public API for these numbers, so nothing is fetched. The Instagram Engagement Rate Benchmark only compares the two numbers you type, and needs no account.",
      ],
    },
    {
      h: "What is the average Instagram engagement rate by follower count?",
      p: ["The typical Instagram engagement rate by followers falls from 4.0% for nano accounts under 10,000 followers to 0.8% for mega accounts over 1 million, in the Passive Array benchmark. These are the exact cut-offs the tool uses. Each column is a multiple of the tier's typical rate: Low is under half of it, Good is 1.25 times or more, Excellent is 1.6 times or more."],
      table: {
        head: ["Tier", "Followers", "Low", "Typical", "Good", "Excellent"],
        rows: [
          ["Nano", "Under 10K", "Under 2.0%", "4.0%", "5.0%+", "6.4%+"],
          ["Micro", "10K to 100K", "Under 1.0%", "2.0%", "2.5%+", "3.2%+"],
          ["Mid", "100K to 500K", "Under 0.7%", "1.4%", "1.75%+", "2.24%+"],
          ["Macro", "500K to 1M", "Under 0.55%", "1.1%", "1.375%+", "1.76%+"],
          ["Mega", "Over 1M", "Under 0.4%", "0.8%", "1.0%+", "1.28%+"],
        ],
      },
      after: [
        "In the tool's result, the table is rounded to one decimal, so the mid-tier Good line shows as 1.8%. The grade itself uses the exact figure.",
        "Between Low and Typical there is one more band. A rate from half to 85% of the typical rate is graded Below average. From 85% to 125% it is Average.",
        "Accounts on a boundary go into the larger tier. An account with exactly 10,000 followers is graded as micro, and one with exactly 1,000,000 as mega.",
      ],
    },
    {
      h: "Why do Instagram engagement rates fall as accounts grow?",
      p: [
        "Instagram engagement rates fall as accounts grow because a smaller share of a large audience sees and reacts to each post. A small account is followed mostly by people who chose it recently and still see its posts. A very large account is followed by many people who tapped follow years ago and now rarely see it in their feed. The share of followers who see a given post shrinks with size, and the share who like or comment shrinks with it.",
        "That is why a flat rule such as \"3% is good\" misleads. 3% is Below average for a nano account (0.75 times the 4.0% typical), Good for a micro account (1.5 times the 2.0% typical) and Excellent for a mega account. A brand comparing creators of different sizes should compare grades, not raw rates. The Passive Array article on <a href=\"../../blog/instagram-engagement-rate-by-follower-count/\">engagement rate by follower count</a> goes into the curve in more detail.",
      ],
    },
    {
      h: "How do you use the engagement rate benchmark? Three examples",
      p: ["The same engagement rate can grade differently by account size: 3.5% is Average at 6,000 followers but Excellent at 40,000."],
      table: {
        head: ["Account", "Rate", "Tier typical", "Ratio", "Grade"],
        rows: [
          ["6,000 followers", "3.5%", "4.0%", "0.88x", "Average"],
          ["40,000 followers", "3.5%", "2.0%", "1.75x", "Excellent"],
          ["80,000 followers", "1.5%", "2.0%", "0.75x", "Below average"],
        ],
      },
      after: [
        "For the small account, 3.5% is ordinary. For the 40,000-follower account it is a strong selling point worth quoting to brands, with the benchmark next to it. The Passive Array <a href=\"../../blog/how-to-make-a-creator-media-kit/\">media kit guide</a> shows how to put that on one page.",
        "The 80,000-follower account at 1.5% is not in trouble, but it is below its peers. Run its full numbers through the <a href=\"../instagram-audit/\">Instagram account audit</a> to see whether the gap comes from engagement alone or from authenticity, growth or posting pace too.",
      ],
    },
    {
      h: "How do these benchmarks compare with published Instagram studies?",
      p: [
        "Published Instagram engagement benchmarks differ widely because each study uses its own formula and sample. Instastatistics reports median engagement per post of 3.06% for accounts with 1,000 to 9,999 followers, 1.02% for 10,000 to 99,999 and 0.81% for 100,000 to 999,999. Studies of brand accounts report far lower averages: DashSocial's H1 2026 benchmark report gives an overall industry average of 0.4% by followers, based on its customers' data.",
        "The Passive Array tiers sit within that spread and follow the same downward curve. Compare a rate only with a benchmark calculated the same way: engagement by followers on recent posts, which is how the Passive Array calculator works it out.",
      ],
    },
    {
      h: "What can the engagement rate benchmark not tell you?",
      p: ["The engagement rate benchmark cannot tell you about niche, how a quoted rate was measured, or whether the engagement is real:"],
      list: [
        "<b>Niche.</b> The tiers are the same for every niche. Some topics, such as pets and comedy, tend to run high, and some, such as business, tend to run lower. Treat a grade one step either side of Average as normal variation.",
        "<b>How the rate was measured.</b> The benchmarks assume engagement by followers on recent posts. A rate calculated by reach, or from one viral post, will look better than it is. Ask how a quoted rate was worked out.",
        "<b>Where the engagement came from.</b> A high rate can come from bought likes. If the rate is far above typical but comments are almost absent, check it with the <a href=\"../instagram-fake-follower-checker/\">fake follower estimator</a>.",
      ],
    },
  ],
  faq: [
    ["What is the average engagement rate on Instagram?", "The average Instagram engagement rate depends on account size. The Passive Array benchmark uses typical rates of 4.0% under 10K followers, 2.0% from 10K to 100K, 1.4% from 100K to 500K, 1.1% from 500K to 1M, and 0.8% above 1M. There is no single average that fits every account."],
    ["Is a 1% engagement rate good on Instagram?", "A 1% engagement rate is good on Instagram only for very large accounts. For an account over 1M followers, 1% is 1.25 times the 0.8% typical, which grades as Good. For a micro account, 1% is exactly half the 2.0% typical, which grades as Below average, one step above Low."],
    ["Is a 5% engagement rate good?", "A 5% engagement rate is good for almost any Instagram account. Under 10K followers, 5% is 1.25 times the 4.0% typical, which grades Good. Above 10K followers, 5% is Excellent."],
    ["What engagement rate do brands look for?", "Brands usually look for an engagement rate at or above the typical rate for the creator's size. Most brands compare a creator with others of the same size rather than with one fixed number. A rate at or above the tier's typical figure, with comments that look real, is what this tool grades as Average or better."],
    ["Where do I find my engagement rate in the Instagram app?", "The Instagram app does not show a followers-based engagement rate: Insights count interactions, but do not divide them by followers. Take the likes and comments on your recent posts, which you can see under each post or in its insights, and use the <a href=\"../instagram-engagement-rate-calculator/\">engagement rate calculator</a>. Menus change, so as of December 2026 check the Professional dashboard if you have a creator or business account."],
    ["Do these benchmarks apply to TikTok?", "The Instagram benchmarks do not apply to TikTok. TikTok rates are calculated differently and run much higher. Use the <a href=\"../tiktok-engagement-rate-calculator/\">TikTok engagement rate calculator</a>, which has its own tiers."],
    ["Why do other sites show different Instagram engagement benchmarks?", "Other sites show different Instagram engagement benchmarks because they use different formulas (engagement by followers or by reach, mean or median) and different samples, such as brand accounts or creators. Compare a rate only with a benchmark worked out the same way."],
    ["How often are the benchmarks updated?", "The Instagram engagement benchmarks are typical ranges for 2025 to 2026 and are set in the tool's code. If they change, this page and the result will change together."],
  ],
};
