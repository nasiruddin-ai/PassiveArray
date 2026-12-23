// Guide and FAQ for /creator-tools/instagram-caption-analyzer/. Merged into tools.js by build-tools.js.
// Every check matches COMPUTE["instagram-caption-analyzer"] in public/shared.js: 2,200 limit (Long over 1,500),
// first line 125, hashtags: tip at 0, warning over 5, line-break tip when under 3 lines and over 40 words, emoji tip over 10
// (\p{Extended_Pictographic}: skin tone = 1, family = 3, flag = 0), CTA whole-word list, readability Easy at 12 words per
// sentence and 5 letters per word or fewer, Medium up to 20, Hard above. Worked example = the tool's own example caption,
// run through the real COMPUTE function. Outside facts: 2,200 characters (Meta Graph API IG User Media reference);
// five hashtags per reel or post caption (Instagram statement in Social Media Today, December 18, 2025).
module.exports = {
  seoTitle: "Instagram Caption Analyzer: Length, Hashtags, CTA | Passive Array",
  seoDescription: "Paste an Instagram caption to check its length, first line, hashtags, emoji, call to action and readability before you post. Free, no sign-up, in your browser.",
  guideUpdated: "December 2026",
  guide: [
    {
      h: "What does the Instagram Caption Analyzer check?",
      p: ["Instagram Caption Analyzer is a free Passive Array tool, with no sign-up, that checks an Instagram caption against Instagram's length and hashtag limits and against habits that make a caption easier to read and reply to. The checks run in your browser, and the caption is not sent anywhere. Paste the caption exactly as you will post it, hashtags included:"],
      table: {
        head: ["Check", "What it looks for"],
        rows: [
          ["Length", "Characters out of 2,200. Over 1,500 is marked Long; over 2,200 is Too long."],
          ["First line", "Characters before the first line break, out of 125, because only about that much shows before \"more\"."],
          ["Hashtags", "Every #tag, shown out of 5. A warning above 5; a tip to add 3 to 5 when there are none."],
          ["Mentions and emoji", "Counts @mentions and emoji. More than 10 emoji earns a tip."],
          ["Call to action", "Whole words such as comment, save, share, tag, DM, follow, join, swipe, book, shop, \"link in bio\" or \"tell me\"."],
          ["Question", "Whether the caption contains a question mark anywhere."],
          ["Line breaks", "A caption over 40 words in fewer than 3 lines gets a tip to break it up."],
          ["Readability", "Easy at 12 words per sentence or fewer with words averaging 5 letters or fewer; Medium up to 20 words per sentence; Hard above."],
        ],
      },
      after: ["Every check that fails becomes a tip under the results. When nothing fails, a single line says the caption follows every rule checked."],
    },
    {
      h: "How do you use the Instagram Caption Analyzer?",
      p: ["To check an Instagram caption before you post it:"],
      ordered: true,
      list: [
        "Write the caption in your notes app or in Instagram, then copy all of it, line breaks and hashtags included.",
        "Paste it into the Caption box. Press <b>Try an example</b> first if you want to see a sample caption checked.",
        "Read the tips under the results from top to bottom and fix each one.",
        "Paste the edited caption again until the tips you care about are gone, then post.",
      ],
    },
    {
      h: "Example: a 141-character coffee caption",
      p: ["The tool's own example caption is a short teaching post with a question and three hashtags:"],
      table: {
        head: ["Check", "Result"],
        rows: [
          ["Characters", "141 / 2,200 (OK)"],
          ["Words", "23"],
          ["First line", "83 / 125 characters"],
          ["Hashtags", "3 / 5"],
          ["Mentions and emoji", "0 and 0"],
          ["Line breaks", "4"],
          ["Call to action", "Yes (\"Save this for your next brew\")"],
          ["Question", "Yes (\"Which one surprised you?\")"],
          ["Readability", "Easy to read, 7.7 words per sentence"],
        ],
      },
      after: [
        "The example caption passes every check: the hook fits in the first line, it ends with a clear ask and a question, and it uses three specific hashtags. The 23 words include the hashtags, which is why 3 sentences give 7.7 words per sentence.",
      ],
    },
    {
      h: "How long should an Instagram caption be?",
      p: [
        "An Instagram caption can be up to 2,200 characters, the limit in Meta's Instagram API documentation as of December 2026. Only about the first 125 characters show in the feed before \"more\", a figure widely cited by social media guides, so the hook has to sit in that space.",
        "Long captions suit teaching posts, as long as the first line earns the tap on \"more\". Short captions suit reels, where the video does the talking. Either way, write the first line first, then decide how much you need after it. The article on <a href=\"../../blog/instagram-captions/\">Instagram captions</a> has examples by post type.",
      ],
    },
    {
      h: "How many hashtags should an Instagram caption have?",
      p: [
        "An Instagram caption should have no more than 5 hashtags. In December 2025, Instagram said it would gradually update the number of hashtags allowed in a caption for a reel or post to five, down from 30 (Instagram's statement, reported by Social Media Today on December 18, 2025).",
        "The analyzer counts the hashtags in the caption you paste and warns above 5. If you also add hashtags in a comment, keep the total to five. Pick the five that describe the post best; the <a href=\"../instagram-hashtag-generator/\">Instagram hashtag generator</a> suggests a balanced set, and the article <a href=\"../../blog/do-instagram-hashtags-still-work/\">do Instagram hashtags still work</a> covers what tags still do.",
      ],
    },
    {
      h: "How do you fix a caption the analyzer flags?",
      list: [
        "<b>No call to action:</b> end with one clear ask, such as \"Save this for later\" or \"Tell me in the comments\". The checker matches whole words, so \"comment\" counts but \"comments\" on its own does not.",
        "<b>No question:</b> ask something your audience can answer in a few words, which gives people an easy reason to comment.",
        "<b>First line over 125 characters:</b> move the hook up and press return after it, so the first line ends before the cut.",
        "<b>Hard to read:</b> split long sentences in two. Hashtags count toward the word total, so a long block of tags can also push the score down.",
        "<b>No line breaks:</b> a caption over 40 words in fewer than 3 lines reads as a wall of text; add a break after each idea.",
      ],
    },
    {
      h: "What are the limits of the Instagram Caption Analyzer?",
      list: [
        "<b>No reach prediction.</b> The checks cover length, limits and readability. Reach depends on much more, including the post itself.",
        "<b>A fixed word list.</b> A call to action phrased with words outside the list, such as \"comments\" or \"saved\", is not detected.",
        "<b>Emoji counting.</b> Each pictograph counts once, so a skin-toned emoji counts as 1, a family emoji made of three people counts as 3, and flags are not counted.",
        "<b>Instagram only.</b> The limits checked, 2,200 characters and about 125 before \"more\", are Instagram's. Other platforms use different limits.",
        "<b>Limits change.</b> Instagram changed its hashtag limit in December 2025. Confirm the current limits in the app before you post.",
      ],
    },
  ],
  faq: [
    ["How many hashtags can I use on Instagram?", "Instagram allows up to 5 hashtags in a caption for a reel or post, a limit it began rolling out in December 2025. The Instagram Caption Analyzer shows your count out of 5, warns above that, and suggests adding 3 to 5 specific ones when there are none."],
    ["What is the character limit for an Instagram caption?", "An Instagram caption can be up to 2,200 characters, as of December 2026. Only about the first 125 show before \"more\", so the analyzer checks the first line against 125 as well."],
    ["Does the Instagram Caption Analyzer save what I paste?", "No. The checks run in your browser, and the caption is not sent to a server."],
    ["Will a better caption score get my post more reach?", "No tool can promise that. The checks cover habits that make a caption easier to read and easier to reply to. Reach depends on much more, including the post itself."],
    ["Can I use the caption analyzer for TikTok or Facebook captions?", "You can paste any text, but the limits it checks, 2,200 characters and about 125 before \"more\", are Instagram's. Other platforms use different limits."],
  ],
};
