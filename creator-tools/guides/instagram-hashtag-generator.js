// Guide and FAQ for /creator-tools/instagram-hashtag-generator/. Merged into tools.js by build-tools.js.
// Matches hashtagsLocal() / hashtagsOut() in public/shared.js and the "hashtags" prompt in api/creator-ai.js:
// set size 10, 15 (default) or 20; broad = max(2, round(count x 0.2)), niche = max(3, round(count x 0.3)), mid = rest;
// "Your 5" = 1 broad + 2 medium + 2 niche, topped up from the rest if a size is short; copy button copies only the 5;
// the remaining tags are spares. 20 niche pools (unknown niche falls back to lifestyle); AI only with a server key.
// Instagram's 5-hashtag limit for post and Reel captions took effect December 2025 (Social Media Today, 18 Dec 2025;
// Business Today, 19 Dec 2025). Whether comment hashtags count is not stated in those sources, so the page gives advice, not a rule.
module.exports = {
  seoTitle: "Instagram Hashtag Generator: Your Best 5 Tags | Passive Array",
  seoDescription: "Instagram now allows 5 hashtags per post. Get a balanced five for your topic, 1 broad, 2 medium and 2 niche, plus spare tags to rotate. Free, no sign-up.",
  guideUpdated: "December 2026",
  guide: [
    {
      h: "What does the Instagram Hashtag Generator give you?",
      p: [
        "The free Instagram Hashtag Generator from Passive Array gives you the five hashtags to use on a post (one broad, two medium and two niche) plus spare tags to rotate on later posts. Type the post topic, pick a niche from the list of 20 and choose how many spares you want. The result leads with <b>Your 5 for this post</b>: one broad tag, two medium and two niche. The copy button copies only those five, ready to paste into your caption.",
        "Under the five you get spare tags, colour-coded by size. The spares are not for this post. The spares are for your next posts, so you can rotate tags instead of pasting the same five every time.",
      ],
      table: {
        head: ["Option", "Whole set", "Broad", "Medium", "Niche"],
        rows: [
          ["5 to use + 5 spare", "10", "2", "5", "3"],
          ["5 to use + 10 spare (default)", "15", "3", "7", "5"],
          ["5 to use + 15 spare", "20", "4", "10", "6"],
        ],
      },
      after: ["The counts are for the whole set, your five included. If a size runs short, the five are topped up from the other tags, and the line above the tags shows the actual split."],
    },
    {
      h: "How many hashtags can you use on Instagram?",
      p: [
        "Instagram allows five hashtags per post or Reel. Instagram lowered the caption limit from 30 to 5 in December 2025, announced by Adam Mosseri and reported by Social Media Today (18 December 2025) and Business Today (19 December 2025). Instagram framed the cap as a way to curb spam, and Mosseri said a few specific tags perform better than a long list of generic ones.",
        "Those reports describe the limit for captions and do not say whether hashtags in comments count toward it. The safe course is to keep your total to five and not rely on adding more in the first comment. That is the rule as of December 2026; Instagram changes its limits from time to time, so if the app stops you at a different number, follow the app.",
        "With only five slots, every tag has to describe the post. The <a href=\"../instagram-caption-analyzer/\">caption analyzer</a> counts the hashtags in a caption before you post, so you can check you are within the limit.",
      ],
    },
    {
      h: "How do you choose your five Instagram hashtags?",
      p: ["Choose one broad, two medium and two niche hashtags that each describe the post exactly. That is the shape of the generator's default five; here is what each slot does, with fitness as the example:"],
      table: {
        head: ["Slot", "Example (fitness)", "What it does"],
        rows: [
          ["1 broad", "#fitness", "Huge and fast-moving. Tells Instagram the general topic. A post rarely stays visible there for long."],
          ["2 medium", "#homeworkout, #fitnessjourney", "Busy enough to bring new viewers, quiet enough to stay visible for a while."],
          ["2 niche", "#beginnerstrengthtraining, #runningforbeginners", "Small and specific. Fewer viewers, but the ones who search them are exactly your audience."],
        ],
      },
      after: [
        "Swap a tag out if it does not describe this exact post. A spare of the same size is usually the best replacement. Smaller accounts tend to get the most from the medium and niche slots, so if you change the shape, trade the broad tag for another specific one rather than the other way round.",
      ],
    },
    {
      h: "How does the generator build the hashtags?",
      p: ["The generator builds hashtags from your topic words, a curated pool for your niche and a fixed size mix, unless the site's AI writer is switched on:"],
      ordered: true,
      list: [
        "<b>Your topic words.</b> Short filler words such as \"the\", \"and\" and \"how\" are dropped. The rest become tags on their own, joined together, and with common endings such as tips, ideas, forbeginners and routine.",
        "<b>A curated pool for the niche.</b> Each of the 20 niches, from beauty to web design, has its own list of broad, medium and niche tags.",
        "<b>The mix.</b> The whole set is about 20% broad, 50% medium and 30% niche, with duplicates removed. Then the five are picked from it: one broad, two medium, two niche.",
      ],
      after: [
        "When the site has an AI key set up, AI writes the set instead. The AI is told that Instagram allows only 5 tags, so it keeps them specific to the topic. The note under the result says which version you got.",
        "Neither version checks live post counts. Instagram has no free public API for hashtag data, so the sizes are a guide, not a measurement. Tap a tag in the app to see how busy it is before you rely on it.",
      ],
    },
    {
      h: "Why should you rotate your spare hashtags?",
      p: ["Rotating spare hashtags lets each post carry the five tags that fit it, and shows you which tags bring viewers:"],
      list: [
        "<b>Each post gets tags that fit it.</b> Posts on the same theme still differ. Picking from spares lets you match the five to each post instead of reusing one block.",
        "<b>You learn which tags work.</b> Change one or two tags at a time and compare. On a professional account, each post's insights show how people found it. As of December 2026 you open them with <b>View insights</b> under the post.",
        "<b>You avoid a copy-paste pattern.</b> The same five tags on every post look automated and tell Instagram nothing new about each post.",
        "<b>Make the topic specific.</b> \"Morning skincare routine for oily skin\" gives better tags and better spares than \"skincare\".",
      ],
      after: ["Short of post ideas to tag? The <a href=\"../instagram-content-ideas-generator/\">Instagram content ideas generator</a> gives you twelve, and the <a href=\"../instagram-engagement-rate-calculator/\">engagement rate calculator</a> shows whether the posts are landing."],
    },
  ],
  faq: [
    ["How many hashtags are allowed on Instagram?", "Instagram allows five hashtags per post or Reel, down from 30, since December 2025. Reports of the change describe the caption limit; keep comment hashtags within the same five to be safe, and check the app if the limit changes again."],
    ["Can I put more hashtags in the first comment?", "Do not rely on extra hashtags in the first comment. The December 2025 reports describe a five-hashtag cap on captions and do not say whether comment hashtags count, and Instagram framed the cap as an anti-spam measure, so keep your total to five."],
    ["Which five hashtags should I use?", "Use a balanced five for most posts: one broad tag for the topic, two medium tags and two niche tags that describe the post exactly. That is the set the generator copies for you."],
    ["What are the spare hashtags for?", "Spare hashtags are for later posts. Swap them in so each post gets the five that fit it best, and so you can see which tags bring viewers."],
    ["Do hashtags still work on Instagram?", "Instagram hashtags still work for search and browsing: they help Instagram understand what a post is about and let people browse a topic, but Mosseri has said hashtags are mainly for search and do not boost reach. With only five slots, choose tags that describe the post exactly."],
    ["Are these hashtags banned or restricted?", "The generator does not check whether a hashtag is banned or restricted. Instagram restricts some tags from time to time. Tap a tag in the app before using it; if recent posts do not show, use a spare instead."],
    ["Is the generator AI?", "The generator uses AI only when the site has an AI key set up: the tags are written by AI. Otherwise it builds them from your topic and a curated list for your niche. The note under the result tells you which."],
  ],
};
