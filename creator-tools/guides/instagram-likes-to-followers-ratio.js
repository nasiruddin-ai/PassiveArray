// Guide and FAQ for /creator-tools/instagram-likes-to-followers-ratio/. Merged into tools.js by build-tools.js.
// Matches COMPUTE["instagram-likes-to-followers-ratio"], IG_TIERS, tier() and grade() in public/shared.js:
// like rate = likes / followers x 100; benchmark = tier engagement average x 0.92; grade bands 0.5 / 0.85 / 1.25 / 1.6.
module.exports = {
  seoTitle: "Instagram Likes to Followers Ratio Calculator | Passive Array",
  seoDescription: "Find what share of an Instagram account's followers like a typical post, graded against accounts of the same size. Free, no sign-up, from two numbers.",
  guideUpdated: "December 2026",
  guide: [
    {
      h: "How do you work out the Instagram likes to followers ratio?",
      p: [
        "The Instagram likes to followers ratio is the average likes per post divided by the follower count, times 100, also called the like rate. You need two numbers: the follower count and the average likes per post. Instagram has no free public API for these, so you type them in. For the average, add up the likes on the last 12 posts and divide by 12. Skip any post that was boosted with ads.",
        "The Passive Array calculator then works out <b>like rate = average likes / followers x 100</b>. An account with 40,000 followers averaging 1,200 likes has a like rate of 3%, which grades <b>Excellent</b> in the micro tier because 3% is 1.63 times the tier's typical 1.84%. The calculator also shows followers per like, which is the same figure turned around: 33.3 followers for every like.",
      ],
    },
    {
      h: "What is a good likes to followers ratio on Instagram?",
      p: [
        "A good Instagram like rate depends on account size: about 3.7% is typical under 10,000 followers, falling to about 0.7% above 1 million. Bigger accounts get a smaller share of their audience to like each post, so the calculator compares an account only with accounts in the same tier. The benchmark is the tier's typical engagement rate times 0.92, because likes usually make up about 92% of likes plus comments.",
      ],
      table: {
        head: ["Tier", "Followers", "Typical like rate"],
        rows: [
          ["Nano", "Under 10K", "3.7%"],
          ["Micro", "10K to 100K", "1.8%"],
          ["Mid", "100K to 500K", "1.3%"],
          ["Macro", "500K to 1M", "1.0%"],
          ["Mega", "Over 1M", "0.7%"],
        ],
      },
      after: [
        "Your grade comes from how your rate compares with that typical figure. Under half of it is <b>Low</b>. Half to 85% is <b>Below average</b>. 85% to 125% is <b>Average</b>. 125% to 160% is <b>Good</b>, and anything above is <b>Excellent</b>.",
        "These are Passive Array's working benchmarks, not figures Instagram publishes. The full reasoning is in <a href=\"../../blog/instagram-engagement-rate-by-follower-count/\">Instagram engagement rate by follower count</a>.",
      ],
    },
    {
      h: "When should you use like rate instead of engagement rate?",
      p: [
        "Use like rate as the quick check when you only have likes to go on, or when comments are turned off. When you have comments too, the <a href=\"../instagram-engagement-rate-calculator/\">engagement rate calculator</a> gives a fuller picture, and the <a href=\"../instagram-engagement-rate-benchmark/\">engagement rate benchmark</a> shows every tier at once.",
        "A very high like rate with almost no comments is worth a second look, because that pattern can mean bought likes. The Passive Array guide on <a href=\"../../blog/how-to-spot-fake-followers/\">spotting fake followers</a> covers that pattern.",
      ],
    },
  ],
  faq: [
    ["What is a good like rate for 10,000 followers?", "At exactly 10,000 followers an account moves into the micro tier, where the typical like rate is about 1.8%, or roughly 180 likes per post. Around 2.3% or more grades as Good."],
    ["Why is my like rate lower now that I have more followers?", "A lower like rate after growth is normal. As an account grows, a smaller share of the audience sees and likes each post, which is why the calculator grades each account against its own tier, not one fixed number."],
    ["What if the account hides its like counts?", "The like rate cannot be worked out from outside when an account hides its like counts. Instagram has let every user hide like counts on their own posts since 26 May 2021. If the account belongs to a creator you want to work with, ask for a screenshot of their post insights, which still show the likes."],
    ["Does this include reels?", "The calculator includes reels only if your average does: it uses whatever average likes you type in. If an account mixes reels and photos, average the last 12 posts of any kind, or work out each type on its own to compare them."],
  ],
};
