// Long-form guide for /creator-tools/youtube-video-seo-checker/. Matches COMPUTE["youtube-video-seo-checker"]
// in public/shared.js: weighted checklist over title (title analyzer), description, keyword placement, chapters,
// hashtags, tags, uploaded captions and language, read from videos.list (action "videodetails").
// Weights: title 25, description length 15, keyword in description 10 and keyword in tags 5 (only with a keyword),
// chapters 10, captions 10, hashtags 5, tags 5, language 5. Grades: 80 Strong, 60 Good, 40 Needs work, below Weak.
module.exports = {
  seoTitle: "YouTube Video SEO Checker: Free Score for Any Video | Passive Array",
  seoDescription: "Free YouTube video SEO checker. Paste any video to score its title, description, tags, hashtags, chapters and captions against YouTube's own rules, with fixes.",
  guideUpdated: "December 2026",
  guide: [
    {
      h: "What does the YouTube video SEO checker score?",
      p: ["The Passive Array YouTube video SEO checker is a free tool, with no sign-up, that scores the metadata of any public YouTube video out of 100 and lists the fixes. YouTube's \"How YouTube search works\" page says search prioritizes three elements, relevance, engagement and quality, and that relevance looks at \"how well the title, tags, description, and video content match your search query.\" Metadata is the part of relevance you write, so the checker scores that and says nothing about what it cannot see, such as watch time or click-through rate."],
      table: {
        head: ["Check", "Weight", "What scores full marks", "YouTube's rule behind it"],
        rows: [
          ["Title", "25", "A high score on the title analyzer (the title check uses that 0 to 100 score directly)", "Titles can be up to 100 characters; the title is a relevance match"],
          ["Description length", "15", "1,000 characters or more (200 to 999 scores 70, under 200 scores 30, none scores 0)", "Descriptions can be up to 5,000 characters"],
          ["Keyword in description", "10, only with a keyword", "The keyword in the first 160 characters (60 if it is lower down)", "YouTube says the first few lines are what viewers see first"],
          ["Keyword in tags", "5, only with a keyword", "A tag that contains the keyword", "Tags are part of the relevance match, but a minimal one"],
          ["Chapters", "10", "At least three timestamps, the first at 0:00, each at least 10 seconds after the one before (40 if timestamps break a rule)", "YouTube's own rules for showing chapters"],
          ["Uploaded captions", "10", "Captions uploaded to the video (30 if none)", "Captions reach more viewers and give YouTube the spoken words"],
          ["Hashtags", "5", "1 to 15 hashtags (16 to 60 scores 70, none scores 40, over 60 scores 0)", "Over 60 hashtags and YouTube ignores every one of them"],
          ["Tags", "5", "Tags within 500 characters (over 500 scores 60, no tags scores 30)", "The YouTube Data API caps tags at 500 characters in total"],
          ["Language set", "5", "Video language or audio language set (40 if not)", "Tells YouTube which language the video and its text are in"],
        ],
      },
    },
    {
      h: "How is the video SEO score calculated?",
      p: [
        "The video SEO score is a weighted average: each check gets a score from 0 to 100, is multiplied by its weight, and the total is divided by the sum of the weights and rounded.",
        "<b>Video SEO score = sum of (weight x check score) / sum of weights</b>",
        "With a keyword entered, the weights add up to 90. Without one, the two keyword checks drop out and the weights add up to 75, so the score is still out of 100.",
        "The title check is the title analyzer's score. With a keyword, that score is 25% length, 25% keyword position, 30% click appeal and 20% trust. Without a keyword, it is 38% length, 42% click appeal and 20% trust. Keyword placement in the title is therefore tested inside the title check: front third of the title is best, the end is weakest.",
      ],
      table: {
        head: ["Score", "Grade"],
        rows: [
          ["80 to 100", "Strong"],
          ["60 to 79", "Good"],
          ["40 to 59", "Needs work"],
          ["Below 40", "Weak"],
        ],
      },
      after: ["The fix list shows every check that scores below 70, with the setting to change, plus up to three tips from the title analyzer."],
    },
    {
      h: "How do you check a video's SEO?",
      ordered: true,
      list: [
        "Paste the video's link. A watch link, a youtu.be link, a Shorts link or the 11-character video ID all work. Your own video or a competitor's both work, because everything checked is public.",
        "Add the keyword you want the video to be found for. The keyword is optional, but without it the checker cannot test keyword placement in the title, description or tags.",
        "Read the score, then the list of fixes. Each fix names the setting to change in YouTube Studio.",
      ],
    },
    {
      h: "Worked example: a 12-minute video that scores 74",
      p: ["Take a 12-minute video checked with a keyword. The title scores 72 on the title analyzer, the description is 650 characters with the keyword in its first line, the description has five valid chapters and three hashtags, the video has 12 tags (310 characters) but none contains the keyword, no captions are uploaded, and the video language is set."],
      table: {
        head: ["Check", "Weight", "Check score"],
        rows: [
          ["Title", "25", "72"],
          ["Description length (650 characters)", "15", "70"],
          ["Keyword in description (first line)", "10", "100"],
          ["Keyword in tags", "5", "0"],
          ["Chapters (5, starting at 0:00)", "10", "100"],
          ["Hashtags (3)", "5", "100"],
          ["Tags (310 of 500 characters)", "5", "100"],
          ["Uploaded captions", "10", "30"],
          ["Language set", "5", "100"],
        ],
      },
      after: ["The weighted total is 6,650 out of a possible 9,000, so the video SEO score is 74, graded Good. The fix list names the two checks under 70: uploaded captions and keyword in tags. Uploading captions alone lifts the score to 82 (Strong). Adding the keyword as a tag as well lifts it to 87. Lengthening the description past 1,000 characters is the next step after that."],
    },
    {
      h: "How do you read the result?",
      list: [
        "<b>80 or above (Strong)</b>: the metadata is doing its job. Improve the thumbnail and the first 30 seconds next, because the checker cannot see either.",
        "<b>60 to 79 (Good)</b>: one or two fixes, usually the description, chapters or captions, will lift it.",
        "<b>40 to 59 (Needs work)</b>: start with the title and the first two lines of the description, which carry the most weight.",
        "<b>Below 40 (Weak)</b>: the video is missing basics, such as a description or a keyword anywhere in the text. Work down the fix list from the top.",
      ],
      after: ["The score is Passive Array's checklist, not a number YouTube uses. A video can score 100 and still struggle if viewers leave early, because YouTube weighs engagement and quality separately."],
    },
    {
      h: "How do you use the checker on competitors' videos?",
      p: ["Check the three videos ranking above yours for the same search. If their descriptions are longer, carry chapters or put the keyword earlier, that is the gap to close. The <a href=\"../youtube-tag-extractor/\">tag extractor</a> shows their tags, the <a href=\"../youtube-title-analyzer/\">title analyzer</a> scores title ideas before you publish, and the <a href=\"../youtube-chapters-checker/\">chapters checker</a> shows exactly which timestamp breaks a chapter list. For how the pieces fit together, read <a href=\"../../blog/how-youtube-seo-works/\">how YouTube SEO works</a>."],
    },
    {
      h: "What does the YouTube video SEO checker not measure?",
      p: ["The YouTube video SEO checker reads only a video's public metadata, so these are left for you to judge:"],
      list: [
        "<b>Engagement and quality.</b> Watch time, click-through rate, likes and the thumbnail are not in the score. YouTube weighs them, and they often decide which of two well-tagged videos ranks higher.",
        "<b>Description quality.</b> The description check counts characters. A long description written for keywords instead of viewers still scores 100 here.",
        "<b>Keyword variants.</b> The keyword match is an exact phrase, ignoring capital letters. \"budget travel tips\" does not match \"tips for budget travel\".",
        "<b>Short videos and Shorts.</b> A video of 3 minutes or less with no chapters is told that is fine, but the chapters check still scores 0, which costs up to 11 points with a keyword (13 without).",
        "<b>The exact tag count.</b> The checker counts tag characters plus commas. The YouTube Data API also counts 2 extra characters for each tag that contains a space, so a tag list close to 500 can pass here and still be too long in YouTube Studio.",
        "<b>Automatic captions.</b> Only uploaded captions count. Automatic captions do not.",
      ],
    },
  ],
  faq: [
    ["Does this tool use my YouTube account?", "No. The YouTube video SEO checker reads a video's public details from the YouTube Data API, the same information anyone can see. Nothing is changed on the video and no sign-in is needed."],
    ["Can a video rank with a low score?", "Yes. The score covers metadata only. YouTube also weighs engagement and quality, so a video people watch to the end can outrank a perfectly tagged one."],
    ["How long should a YouTube description be?", "YouTube allows up to 5,000 characters. There is no official ideal length. The checker gives full marks at 1,000 characters or more because a fuller description gives YouTube more to understand the topic, as long as it is written for viewers. YouTube suggests using the first few lines to describe the video, because viewers see them first."],
    ["Why does it say my chapters will not show?", "YouTube only shows chapters when the first timestamp is 0:00, there are at least three timestamps in ascending order, and each chapter is at least 10 seconds long. The checker tests the same rules, and the <a href=\"../youtube-chapters-checker/\">chapters checker</a> shows which line breaks them."],
    ["Do tags still matter for YouTube SEO?", "Very little. YouTube says tags play a minimal role in a video's discovery and are mostly useful when the topic is commonly misspelled, which is why tags carry a weight of 5 in the score. More in <a href=\"../../blog/do-youtube-tags-still-matter/\">do YouTube tags still matter</a>."],
    ["How many hashtags should a YouTube video have?", "The checker gives full marks for 1 to 15 hashtags. YouTube ignores every hashtag on a video that has more than 60, and shows up to three of the hashtags it considers most engaging by the video title. The difference between hashtags and tags is covered in <a href=\"../../blog/youtube-hashtags-vs-tags/\">YouTube hashtags vs tags</a>."],
    ["Does the checker work on YouTube Shorts?", "Yes. Paste a Shorts link and the checker scores it like any other video. Shorts rarely need chapters, so expect the chapters check to pull a Short's score down by up to 11 points."],
    ["Is the video SEO score a YouTube ranking factor?", "No. The video SEO score is Passive Array's checklist of what YouTube documents about titles, descriptions, chapters, hashtags, tags and captions. YouTube does not publish a score like it."],
  ],
};
